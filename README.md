# Session 07 · Ex13 · Chuyển lịch đặt phòng

Ứng dụng dựa trên `starter-booking-app`, chạy tại máy với React, Vite và SQLite. Nam có thể chuyển trực tiếp một lịch còn hiệu lực cho Hà hoặc Linh. Nếu người nhận đã có lịch giao giờ cùng ngày, kể cả ở phòng khác, ứng dụng giữ cả hai lịch và báo trùng.

## Chạy và thử

Cần Node.js 22.13 trở lên. Mở terminal ở `app/` và cài gói theo lockfile.

```sh
npm ci
npm run server
```

Ở terminal thứ hai, cũng từ `app/`, chạy `npm run dev` rồi mở [http://localhost:5190](http://localhost:5190). Vào **Lịch của tôi**, mở **Chuyển lịch** trên thẻ **Họp nhóm tuần**, chọn **Hà** và xác nhận. Chọn **Hà** trong ô **Xem lịch của** để xem lịch đã nhận. Bản demo dùng danh tính cố định cho Nam và chế độ xem chỉ đọc cho Hà, Linh.

Từ `app/`, chạy `npm test` để kiểm tra API trên cơ sở dữ liệu tạm và `npm run build` để build giao diện.

## Hồ sơ nộp

- [Nhật ký giao việc và bảng nghiệm thu](ai-log.md)
- [Hỏi đáp và các thay đổi sau khi chốt](docs/trao-doi.md)
- [Spec](docs/spec.md) và [plan](docs/plan.md)
- [Ảnh minh chứng](evidence/)

Tên `TenLop_AIDD_Session07_Ex13` dùng tạm cho phần tên lớp. Repo Git nằm ngay trong thư mục này. Khi nộp, thay `TenLop` bằng tên lớp thật và đẩy lịch sử commit hiện có lên GitHub để giữ thứ tự tài liệu trước mã nguồn.
