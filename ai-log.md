# Nhật ký giao việc

## 1. Lời giao đã dùng

Codex tự thực hiện các lượt theo yêu cầu tự đi trọn quy trình. Câu giao trên bản nháp được trích dưới đây. Các lượt tiếp theo dùng chỉ dẫn trong plan bản chốt.

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Thêm tính năng chuyển lịch đặt phòng của tôi cho đồng nghiệp trong bản nháp của ứng dụng đặt phòng. | Bản nháp spec và plan, 4 quy tắc tự đặt và 7 câu tự hỏi đáp. Mỗi tài liệu có ít nhất một sửa đổi sau hỏi đáp. | Đọc [hỏi đáp](docs/trao-doi.md) và so sánh hai phiên bản bằng `git diff 510bc12 419de33 -- docs/spec.md docs/plan.md`. |
| 2 | Dùng chung danh sách nhân sự demo. Thêm API chuyển với kiểm tra quyền, giao giờ ở mọi phòng và giao dịch SQLite. | Endpoint chuyển lịch và bộ kiểm thử HTTP với SQLite tạm. | Chạy bộ kiểm thử Node trước khi làm giao diện. Sáu nhóm kiểm thử đều đạt, gồm gửi đồng thời và gây lỗi ghi để kiểm rollback. |
| 3 | Thêm bộ lọc Nam, Hà, Linh vào **Lịch của tôi** và biểu mẫu chọn người nhận. | Bộ lọc, thao tác chuyển trực tiếp trên thẻ và thông báo tiếng Việt. | Chạy `npm run build`. Dùng Chrome qua Playwright để thử mở và đóng, nút chưa chọn, chuyển thành công, trùng giờ và danh sách chỉ đọc. |
| 4 | Hồi quy, đối chiếu AC1–AC6 và đóng gói. | Bảng nghiệm thu, năm ảnh PNG và hướng dẫn chạy. | Chạy lại `npm test`. Bấm thử tải lại, đặt, đổi giờ, giữ lịch và xác nhận hủy trên Chrome. Kiểm ảnh và file Git. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Ai có quyền chuyển và người nhận có cần phê duyệt không? | Nam xác nhận một lần để chuyển ngay. Hà và Linh có chế độ xem chỉ đọc. | Giữ mô hình danh tính demo của starter và kiểm được lịch ở phía nhận. |
| Tên người nhận trống, sai hoặc là Nam | Cho chọn Hà hoặc Linh, dữ liệu ngoài danh sách trả 400. | Chặn sai tên và tự chuyển ở cả UI và API. |
| Người nhận bận | Trùng giờ cùng ngày thì chặn, kể cả khác phòng. Cho phép sát giờ, đã hủy hoặc khác ngày. | Giữ nhất quán khi người nhận chỉ có thể tham gia một cuộc họp tại một thời điểm. |
| Ghi lịch sử và xử lý lỗi | Hủy mềm dòng cũ và thêm dòng mới trong một giao dịch. | Tuân theo cách dự án ghi lịch sử khi đổi giờ. Nếu ghi lỗi, lịch cũ vẫn được giữ. |
| Ngày và gửi lại | Cho chuyển mọi lịch còn hiệu lực. ID cũ sau chuyển trả 404. | Dùng được lịch mẫu và tránh nhân đôi khi gửi lại. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì · Bản spec nháp đoán cho nhập tên tự do và chỉ kiểm tra trùng phòng. Một lượt kiểm thử ban đầu cũng dừng do dùng URL tương đối trong request kiểm thử và một lượt hồi quy không tìm được ô chọn phòng bằng nhãn khớp tuyệt đối.
- Phát hiện bằng cách nào · Tự hỏi đáp cho thấy người nhận có thể bận ở phòng khác và tên nhập tự do có thể sai. Playwright báo lỗi URL và báo hết thời gian chờ bộ chọn.
- Đã xử lý và kiểm lại ra sao · Chốt danh sách Hà/Linh và kiểm theo người nhận ở mọi phòng trước khi viết mã. Đổi request của bộ kiểm sang URL đầy đủ và tìm ô chọn phòng trong biểu mẫu. Chạy lại các lượt trên Chrome với dữ liệu tạm, tất cả ca trong bảng đều đạt.

## 4. Đối chiếu sản phẩm với spec

| Tiêu chí trong spec | Đã bấm gì | Kết quả | Chỗ lệch và cách xử lý |
|---|---|---|---|
| AC1 · Chuyển thành công, giữ nội dung và khung phòng | **Lịch của tôi** → **Họp nhóm tuần** → **Chuyển lịch** → **Hà** → **Xác nhận chuyển**. Chọn **Hà** trong bộ lọc, tải lại rồi chọn lại. Kiểm thêm dòng SQLite, ID mới và API đặt trùng khung phòng. | Đạt. API 200, Nam mất thẻ, Hà có thẻ đúng phòng, ngày, giờ và tiêu đề cả sau tải lại. Dòng cũ có thời điểm hủy, khung phòng vẫn được giữ. [Thông báo](evidence/02-chuyen-thanh-cong.png) · [Lịch Hà](evidence/03-lich-nguoi-nhan.png). | Không ghi nhận. |
| AC2 · Đóng và dữ liệu người nhận sai | Mở **Chuyển lịch**, kiểm nút xác nhận khi chưa chọn, chọn **Hà** rồi bấm **Đóng**. Thử API với giá trị thiếu, trống, null, mảng, Mai và Nam. | Đạt. Nút khóa khi chưa chọn, đóng giữ nguyên lịch, mọi giá trị sai trả 400. [Ảnh biểu mẫu](evidence/01-chon-nguoi-nhan.png). | Không ghi nhận. |
| AC3 · Trùng giờ và các biên | Đặt Phòng Sen ngày 14/12/2026 lúc 13:00–14:00 rồi chuyển cho Hà, người có lịch tại Phòng Trúc lúc 13:30–14:30. Thử API với lịch sát hai đầu, đã hủy và khác ngày. | Đạt. Giao diện báo trùng, API 409 và hai lịch vẫn hoạt động. Ca biên được chấp nhận. [Ảnh báo trùng](evidence/04-trung-gio-khac-phong.png). | Không ghi nhận. |
| AC4 · Nguồn không hợp lệ và chế độ chỉ đọc | Chọn **Hà** trong bộ lọc, kiểm ba nút thao tác. Gửi API với lịch của Hà, ID không tồn tại và ID cũ đã hủy. | Đạt. Ẩn nút chuyển, đổi giờ và hủy. Lịch người khác trả 403, ID lạ và lịch đã hủy trả 404. [Ảnh chế độ xem](evidence/03-lich-nguoi-nhan.png). | Không ghi nhận. |
| AC5 · Gửi đồng thời và rollback | Chạy `npm test`. Gửi song song hai yêu cầu cho cùng ID. Tạo trigger thử nghiệm để SQLite từ chối lệnh INSERT, kiểm dòng cũ rồi bỏ trigger và thử lại. | Đạt. Một yêu cầu trả 200, một trả 404, có một dòng hoạt động. Lỗi ghi trả 500 và dòng gốc còn nguyên, lần thử lại thành công. | Không ghi nhận. |
| AC6 · Hồi quy và quy ước giao diện | Bấm **Đặt phòng**, **Đổi giờ**, **Lưu giờ**, **Hủy lịch**, **Giữ lại**, rồi **Hủy lịch** → **Chắc chắn hủy**. Kiểm định dạng ngày và CSS nút xác nhận. | Đạt. Đặt thành công, giờ cập nhật, giữ lại còn thẻ, xác nhận hủy làm thẻ biến mất. Ngày đúng định dạng, nút màu `#b3121b`, bo góc 8px. [Ảnh xác nhận hủy](evidence/05-hoi-xac-nhan-huy.png). | Bộ chọn ô phòng trong kịch bản đầu bị lỗi. Đã sửa bộ chọn và chạy lại đủ luồng hồi quy. |

Git cục bộ có spec và plan nháp ở `510bc12`, bản chốt ở `419de33` và tính năng ở `3d9f358`. Ứng dụng và kiểm thử chạy tại máy với công cụ miễn phí.
