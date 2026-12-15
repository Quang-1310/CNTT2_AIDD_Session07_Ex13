import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {copyFile, cp, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';

test('API chuyển lịch với SQLite độc lập', {timeout: 15000}, async (suite) => {
  const directory = await mkdtemp(join(tmpdir(), 'booking-transfer-'));
  let server;
  let db;
  suite.after(async () => {
    db?.close();
    if (server && server.exitCode === null && server.signalCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
    await rm(directory, {recursive: true, force: true});
  });

  await cp(new URL('../server/', import.meta.url), join(directory, 'server'), {
    recursive: true,
    filter: (path) => !path.includes('data.db'),
  });
  await copyFile(new URL('../people.js', import.meta.url), join(directory, 'people.js'));
  await copyFile(new URL('../package.json', import.meta.url), join(directory, 'package.json'));
  server = spawn(process.execPath, ['server/index.js'], {
    cwd: directory,
    env: {...process.env, PORT: '0'},
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const port = await new Promise((resolve, reject) => {
    let output = '';
    server.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/API: http:\/\/localhost:(\d+)\r?\n/);
      if (match) resolve(match[1]);
    });
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`API đã thoát với mã ${code}`)));
  });
  db = new DatabaseSync(join(directory, 'server', 'data.db'));

  const request = async (path, method = 'GET', data) => {
    const response = await fetch(`http://localhost:${port}/api/${path}`, {
      method,
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(data),
    });
    return {status: response.status, body: await response.json()};
  };
  const transfer = (id, recipient) => request(`bookings/${id}/transfer`, 'PATCH', {recipient});
  const row = (id) => db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  const insert = db.prepare(`
    INSERT INTO bookings (owner, room_id, title, date, start_time, end_time, cancelled_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  await suite.test('200: giữ dữ liệu, khung phòng và đúng một dòng hoạt động', async () => {
    const [before] = (await request('bookings?owner=Nam')).body;
    const result = await transfer(before.id, 'Hà');
    assert.equal(result.status, 200);
    assert.equal(result.body.ok, true);
    const {booking} = result.body;
    assert.notEqual(booking.id, before.id);
    assert.deepEqual(booking, {...before, id: booking.id, owner: 'Hà'});
    assert.ok(row(before.id).cancelled_at);
    assert.equal(row(booking.id).cancelled_at, null);
    assert.equal((await request('bookings?owner=Nam')).body.some(({id}) => id === before.id), false);
    assert.ok((await request('bookings?owner=H%C3%A0')).body.some(({id}) => id === booking.id));
    const resultOfNewBooking = await request('bookings', 'POST', {...before, title: 'Đặt trùng'});
    assert.equal(resultOfNewBooking.status, 409);
    assert.equal((await transfer(before.id, 'Linh')).status, 404);
  });

  await suite.test('400/403/404: từ chối dữ liệu sai, người khác và ID lạ', async () => {
    for (const recipient of [undefined, '', null, ['Hà'], 'Mai', 'Nam']) {
      assert.equal((await transfer(2, recipient)).status, 400);
    }
    assert.equal((await transfer(3, 'Linh')).status, 403);
    assert.equal((await transfer(99999, 'Hà')).status, 404);
    assert.equal(row(2).cancelled_at, null);
  });

  await suite.test('409: chặn giao giờ khác phòng và giữ cả hai lịch', async () => {
    const {lastInsertRowid: source} = insert.run('Nam', 1, 'Giao giờ', '2026-12-14', '13:00', '14:00', null);
    const result = await transfer(source, 'Hà');
    assert.equal(result.status, 409);
    assert.match(result.body.error, /Hà đã có lịch trùng giờ/);
    assert.equal(row(source).cancelled_at, null);
    assert.equal(row(3).cancelled_at, null);
    assert.equal(row(source).owner, 'Nam');
    assert.equal(row(3).owner, 'Hà');
  });

  await suite.test('200: chấp nhận ca sát hai đầu, đã hủy và khác ngày', async () => {
    const {lastInsertRowid: source} = insert.run('Nam', 1, 'Ca giữa', '2026-12-18', '09:00', '10:00', null);
    insert.run('Linh', 2, 'Ca trước', '2026-12-18', '08:00', '09:00', null);
    insert.run('Linh', 2, 'Ca sau', '2026-12-18', '10:00', '11:00', null);
    insert.run('Linh', 2, 'Lịch đã hủy', '2026-12-18', '09:15', '09:45', '2026-12-15T00:00:00Z');
    insert.run('Linh', 2, 'Lịch khác ngày', '2026-12-19', '09:15', '09:45', null);
    assert.equal((await transfer(source, 'Linh')).status, 200);
  });

  await suite.test('200/404: chỉ một yêu cầu thắng khi gửi đồng thời', async () => {
    const results = await Promise.all([transfer(2, 'Hà'), transfer(2, 'Linh')]);
    assert.deepEqual(results.map(({status}) => status).sort(), [200, 404]);
    const count = db.prepare(`
      SELECT COUNT(*) AS total FROM bookings WHERE title = ? AND cancelled_at IS NULL
    `).get('Demo cho khách');
    assert.equal(count.total, 1);
  });

  await suite.test('500: lỗi ghi dòng mới hoàn tác việc hủy và cho thử lại', async () => {
    const {lastInsertRowid: source} = insert.run('Nam', 1, 'Thử rollback', '2026-12-20', '09:00', '10:00', null);
    db.exec(`
      CREATE TRIGGER fail_transfer BEFORE INSERT ON bookings
      WHEN NEW.title = 'Thử rollback' AND NEW.owner = 'Linh'
      BEGIN SELECT RAISE(ABORT, 'Lỗi thử nghiệm'); END;
    `);
    const original = row(source);
    assert.equal((await transfer(source, 'Linh')).status, 500);
    assert.deepEqual(row(source), original);
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM bookings WHERE title = ?').get(original.title).total, 1);
    db.exec('DROP TRIGGER fail_transfer');
    assert.equal((await transfer(source, 'Linh')).status, 200);
  });
});
