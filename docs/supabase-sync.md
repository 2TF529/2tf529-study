# Đồng bộ Supabase

Bản web sử dụng hai RPC hiện có. Lịch sử lấy theo trang 25 lượt với mốc `created_at, id`. Lượt mới được đưa vào hàng đợi cục bộ theo ID người dùng và UUID lượt thi trước khi báo đã lưu. Web thử lại tối đa sáu lần cho mỗi đợt gửi, tôn trọng `Retry-After` và giữ bản ghi lỗi để người học thử lại. Khi PostgREST báo xung đột, web chỉ xác nhận đồng bộ sau khi đọc lại được lượt thi cùng ID và mã đề dưới RLS của tài khoản hiện tại.

Lịch sử và nháp cũ không có chủ sở hữu vẫn ở phần khách của thiết bị. Supabase ghi `created_at` khi nhận lượt thi. Vì vậy lượt nộp ngoại tuyến có thể được tính vào ngày đồng bộ trong streak. Không ghi lùi ngày từ đồng hồ client. Các lượt đã đồng bộ vẫn là kết quả luyện tập chưa xác minh. Dashboard lấy tổng, điểm và streak từ RPC và giữ các giá trị quản trị viên ghi đè.

## Quyền và migration tùy chọn

- Giữ nguyên SQL 01/02, bảng baseline và các quyền điều hành hiện tại.
- [Kiểm tra quyền và EXPLAIN](../scripts/supabase_exam_sync_audit.sql) chỉ đọc định nghĩa RLS, grants, RPC và index. Chạy trên staging hoặc SQL Editor nếu muốn kiểm tra cấu hình đang triển khai. Hai file RPC cũ trong repo là bản lịch sử và không đại diện cho SQL production hiện tại.
- [Migration 03](../scripts/supabase_03_attempt_bounds.sql) bổ sung kiểm tra biên cho dòng mới và quyền SELECT giới hạn ba đường dẫn ảnh của chính người dùng để Storage có thể upsert. Storage hiện phục vụ ảnh công khai. Migration giữ dữ liệu cũ nhờ `NOT VALID`. Không dùng migration cho đến khi đã phát hành client mới và xác nhận mọi writer của `exam_history` đều gửi `attempt_id`. Writer cũ không gửi ID sẽ bị từ chối.
- [Rollback 03](../scripts/supabase_03_attempt_bounds_rollback.sql) bỏ hai thay đổi tùy chọn. Không gỡ chính sách đã có, không chạm dữ liệu.
- Kiểm tra OAuth callback `/tai-khoan.html` trong danh sách URL cho phép của Supabase. Discord và GitHub chạy PKCE trong tab bắt đầu đăng nhập. Email xác nhận vẫn có thể mở trên thiết bị khác rồi người dùng đăng nhập bằng email.

## Chấm điểm phía server

Khi cần số liệu đã xác minh, thêm endpoint riêng trên Cloudflare. Endpoint xác minh session qua Supabase Auth và lấy người dùng từ token. Nó cấp ID lượt thi và thời điểm bắt đầu ở server, chỉ nhận câu trả lời cho câu hỏi thuộc phiên bản đề được đăng ký trong catalog, và chấm bằng đáp án lưu bên server. Ghi kết quả vào kho xác minh riêng chỉ server được ghi qua secret của Worker, với unique user ID và attempt ID. Không nhận điểm, số câu đúng, thời gian hay danh tính do client khai. Giữ lịch sử luyện tập và admin override hiện tại. Bảng xếp hạng xác minh phải chỉ đọc kho xác minh; những điểm cũ không được chuyển thành đã xác minh. Đề có đáp án công khai vẫn có thể bị tra trước, kể cả khi phép chấm được thực hiện trên server.

Chưa cần daily aggregates nếu RPC đang đọc bảng tổng hợp theo người dùng. Khi lưu lượng lịch theo ngày tăng, dùng bảng tổng hợp theo `user_id, study_date` cho khung lịch và truy vấn kế hoạch trên dữ liệu staging trước khi thêm index.
