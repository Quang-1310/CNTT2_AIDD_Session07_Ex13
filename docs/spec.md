# Spec chuyển lịch đặt phòng · Bản chốt

Nam cần chuyển lịch đang giữ phòng cho đồng nghiệp khi không còn phụ trách cuộc họp. Bản demo dùng Nam làm người thao tác cố định. Hà và Linh là người nhận, có chế độ xem lịch chỉ đọc. Danh tính mô phỏng tại máy, không có đăng nhập. Mọi lịch còn hiệu lực đều chuyển được, kể cả lịch mẫu đã qua ngày.

| Mã | Tình huống | Kết quả yêu cầu |
|---|---|---|
| AC1 | Nam chọn Hà hoặc Linh và bấm **Xác nhận chuyển** | Phản hồi 200. Hiện thông báo có tên người nhận, lịch rời danh sách Nam, hiện ở danh sách người nhận và còn sau khi tải lại. Giữ nội dung, phòng, ngày và giờ. SQLite hủy mềm dòng cũ và tạo đúng một dòng hoạt động có ID mới. Khung phòng vẫn được giữ. |
| AC2 | Nam mở biểu mẫu rồi đóng hoặc chưa chọn người nhận | Đóng giữ nguyên lịch. Nút xác nhận bị vô hiệu hóa khi chưa chọn. API trả 400 cho dữ liệu trống, kiểu sai, tên ngoài danh sách hoặc chính Nam. |
| AC3 | Người nhận có lịch còn hiệu lực giao giờ cùng ngày, kể cả ở phòng khác | Trả 409, báo lý do trong biểu mẫu và giữ nguyên hai lịch. Hai ca chạm đầu giờ hoặc cuối giờ, lịch đã hủy và lịch khác ngày đều được phép. |
| AC4 | Chuyển lịch đã hủy, ID lạ hoặc lịch của Hà/Linh | Lịch đã hủy hoặc ID lạ trả 404. Lịch còn hiệu lực của người khác trả 403. Chế độ xem của Hà/Linh ẩn thao tác chuyển, đổi giờ và hủy. |
| AC5 | Gửi hai yêu cầu cùng chuyển một lịch hoặc lỗi tạo dòng mới | Chỉ một yêu cầu thành công. Yêu cầu lại bằng ID cũ trả 404. Nếu ghi dòng mới lỗi, trả 500 và rollback để giữ lịch cũ. |
| AC6 | Nam dùng các thao tác có sẵn | Vẫn đặt, đổi giờ và hủy lịch được. Hủy vẫn cần xác nhận. Thông báo tiếng Việt, ngày trên thẻ theo định dạng dự án, nút xác nhận màu chính và bo góc 8px. |

`PATCH /api/bookings/:id/transfer` nhận JSON `{"recipient":"Hà"}`. Mã 200 trả `{ok: true, booking}` theo định dạng lịch hiện tại. Lỗi trả `{error}` bằng tiếng Việt. Kiểm tra lịch nguồn, giao giờ và ghi dữ liệu trong cùng giao dịch SQLite.
