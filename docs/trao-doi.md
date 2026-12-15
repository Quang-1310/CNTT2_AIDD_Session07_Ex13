# Hỏi đáp trước khi chốt spec

Codex thực hiện phiên tự hỏi đáp để làm trọn quy trình. Các câu trả lời là quyết định giả định cho bản demo.

**Câu giao trên bản nháp** · “Thêm tính năng chuyển lịch đặt phòng của tôi cho đồng nghiệp trong bản nháp của ứng dụng đặt phòng.”

## Quy tắc agent tự đặt từ câu giao

1. Nam chuyển trực tiếp sang người nhận và phải bấm xác nhận.
2. Phòng, nội dung, ngày và giờ được giữ nguyên.
3. Bản nháp cho nhập tên tự do và dự kiến kiểm tra trùng phòng.
4. Sau khi chuyển, lịch đổi danh sách từ Nam sang người nhận.

## Hỏi đáp

| # | Câu hỏi | Phương án | Quyết định và lý do |
|---|---|---|---|
| 1 | Người nhận cần duyệt không? | Chuyển ngay / chờ duyệt | Chuyển ngay khi Nam xác nhận. Ứng dụng mẫu chưa có hộp thư hoặc trạng thái lời mời. |
| 2 | Chọn người nhận bằng cách nào? | Nhập tự do / chọn từ danh sách | Chọn Hà hoặc Linh. API kiểm tra danh sách và từ chối tự chuyển. |
| 3 | Người nhận bận ở phòng khác thì sao? | Cho phép / cảnh báo / chặn | Chặn lịch giao giờ còn hiệu lực cùng ngày. Lịch sát giờ, đã hủy hoặc khác ngày được phép. |
| 4 | Ghi lịch sử thế nào? | Sửa trực tiếp chủ lịch / hủy dòng cũ và tạo dòng mới | Dùng giao dịch hủy dòng cũ và tạo dòng mới, theo cách dự án xử lý đổi giờ. |
| 5 | Ai thao tác và kiểm tra phía người nhận thế nào? | Thêm đăng nhập / giữ Nam cố định và thêm bộ lọc | Nam thao tác trong bản demo. Bộ lọc Hà và Linh chỉ đọc để kiểm tra kết quả. |
| 6 | Hạn chế theo ngày và thử lại thế nào? | Chỉ lịch tương lai / mọi lịch còn hiệu lực | Cho chuyển mọi lịch còn hiệu lực để dùng dữ liệu mẫu. ID nguồn chỉ chuyển một lần để tránh nhân đôi. |
| 7 | Nếu tạo dòng mới thất bại thì sao? | Giữ dòng nguồn đã hủy / hoàn tác | Hoàn tác để lịch ban đầu vẫn còn và có thể thử lại. |

## Chỗ sửa sau hỏi đáp

- Spec đổi cách chọn người nhận và kiểm tra giao giờ theo người nhận ở mọi phòng.
- Plan tách kiểm tra API trước UI, thêm tranh chấp, rollback, hồi quy và ảnh minh chứng.
