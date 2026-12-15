# Plan chuyển lịch đặt phòng · Bản chốt

Chốt tài liệu trước khi sao chép bản gốc vào repo bài nộp. Thực hiện và tự kiểm từng task theo thứ tự.

| Task | Thực hiện | Tự kiểm trước khi sang task tiếp theo |
|---|---|---|
| 1 | Dùng chung danh sách nhân sự demo. Thêm API chuyển với kiểm tra quyền, giao giờ ở mọi phòng và giao dịch SQLite. | Kiểm HTTP trên SQLite tạm. Bao phủ các mã 200/400/403/404/409/500, gửi đồng thời, rollback, giữ nội dung lịch và khung phòng. |
| 2 | Thêm bộ lọc Nam, Hà, Linh vào **Lịch của tôi** và biểu mẫu chọn người nhận. | Build. Thử trên trình duyệt trạng thái chưa chọn, đóng, chuyển thành công, trùng giờ và chế độ chỉ đọc. |
| 3 | Hồi quy, đối chiếu AC1–AC6 và đóng gói. | Thử đặt/đổi giờ/hủy, tải lại sau chuyển, lưu ảnh PNG, điền bảng đối chiếu. Kiểm lịch sử và danh sách file Git. |

Bản chốt thay ô nhập tự do bằng danh sách chọn. Bổ sung kiểm thử tranh chấp và rollback vào task API trước khi làm giao diện. Bổ sung kiểm thử lỗi, hồi quy và ảnh minh chứng vào bước cuối.
