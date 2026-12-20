# 01. Hồ sơ dự án

## Bối cảnh và vấn đề

Trong một đội nhỏ, yêu cầu hỗ trợ IT thường đến qua tin nhắn rời rạc. Người xử lý khó biết vấn đề nào đã được giao, người gửi không biết tiến độ và các trao đổi cũ bị mất dấu. DevDesk tập trung những thao tác này trong một workspace để theo dõi được trách nhiệm và diễn biến.

## Người dùng và mục tiêu

Requester là nhân viên gặp lỗi thiết bị, kết nối hoặc tài khoản. Agent là kỹ thuật viên xử lý. Admin là người tạo và kiểm soát tài khoản workspace. Đây là mô hình nghiệp vụ giả định cho portfolio, chưa được xác nhận bằng khảo sát doanh nghiệp thật.

Mục tiêu kỹ thuật: một ticket được ghi nhận vào database, chỉ người có quyền đọc được, cập nhật trạng thái theo workflow, lưu lại lịch sử và vẫn còn sau khi server khởi động lại. Mục tiêu học tập: hiểu luồng React → HTTP → Express → SQL → JSON → React; trình bày được vì sao backend phải kiểm tra quyền.

## Phạm vi phiên bản 1

Có: quản lý phiên đăng nhập; tạo/tìm/lọc/export ticket; phân công; phản hồi và ghi chú nội bộ; dashboard; tạo/khóa tài khoản; AI gợi ý có xác nhận. Phần AI không là điều kiện để sử dụng hệ thống.

Chưa có: nhiều công ty/tenant, email, tệp đính kèm, SSO, SLA, billing, realtime websocket, ORM/migration framework, đổi vai trò trực tiếp và đặt lại mật khẩu qua email. Việc chưa có được ghi rõ để tránh nhận định quá mức về độ sẵn sàng production.

## Tiêu chí hoàn thành

| Mã | Tiêu chí kiểm chứng |
| --- | --- |
| AC01 | Cài `npm ci`, chạy dev, đăng nhập ba vai trò |
| AC02 | User A không đọc được ticket của user B kể cả gọi trực tiếp API |
| AC03 | Ghi chú nội bộ không có trong JSON trả cho requester |
| AC04 | Chuyển trạng thái sai bị API từ chối |
| AC05 | Cập nhật version cũ trả 409 và không ghi đè dữ liệu |
| AC06 | Khóa user làm phiên hiện tại mất hiệu lực |
| AC07 | Ticket và lịch sử tồn tại sau restart server với database file |
| AC08 | Không cấu hình AI vẫn sử dụng các luồng chính |
| AC09 | AI không gửi dữ liệu cho tới khi xác nhận và không tự sửa ticket |
| AC10 | Build, test API, test trình duyệt đều có lệnh chạy lại |

## Các mốc triển khai đề xuất cho bạn

Đây là lịch tự học gợi ý, không phải nhật ký thời gian đã làm: tuần 1 đọc yêu cầu và chạy demo; tuần 2 học React/form; tuần 3 API/auth; tuần 4 SQL và nghiệp vụ; tuần 5 test, sửa lỗi; tuần 6 triển khai và tự làm một tính năng mở rộng. Chuyển mốc khi bạn giải thích được phần trước, không cần chạy theo số tuần.
