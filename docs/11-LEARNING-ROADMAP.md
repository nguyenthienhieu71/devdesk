# 11. Lộ trình tự học qua DevDesk

Đừng học cả stack cùng một tối. Đi từng vòng nhỏ: chạy được → giải thích được → thay đổi được → kiểm chứng được.

## Chặng A — nền tảng web

Hiểu HTML form, label, input, CSS flex/grid, JavaScript object/array, fetch/async. Bài thực hành: đổi lời chào, thêm hướng dẫn ở form ticket; không làm thay đổi API. Tự giải thích được vì sao submit không reload trang.

## Chặng B — React và TypeScript

Đọc useState/useEffect, kiểu Ticket, dữ liệu tính từ filters. Bài thực hành: thêm bộ lọc category vào danh sách, xuất CSV vẫn dùng cùng tập filtered. Viết tiêu chí: chọn Mạng chỉ thấy ticket network, xóa filter trả về đầy đủ.

## Chặng C — backend

Đọc route handler, req/res, middleware, mã lỗi HTTP, Zod. Bài thực hành: bổ sung giới hạn comment tối thiểu 3 ký tự cả HTML và schema, thêm test sai/đúng. Trả lời vì sao chỉ sửa frontend không đủ.

## Chặng D — SQL

Đọc SELECT/JOIN/INSERT/UPDATE, PK/FK/index/transaction. Bài thực hành: làm trường `department` cho user bằng migration riêng có backup và version. Đừng chỉ thêm cột vào CREATE TABLE rồi tưởng DB cũ tự cập nhật.

## Chặng E — kiểm thử

Chạy tests trước sửa. Bài thực hành: thêm test agent không thể tự nâng role bằng một endpoint không tồn tại; thêm test status resolved → progress xóa resolved_at (test hiện có là ví dụ). Đọc kết quả fail để phân biệt lỗi test chọn sai phần tử với lỗi nghiệp vụ.

## Chặng F — nâng cấp có ý nghĩa

Chọn một mục, thiết kế và hoàn thành cùng test/tài liệu:

| Nâng cấp | Điều cần thiết kế |
| --- | --- |
| Pagination server | cursor/limit, search SQL, count dashboard riêng, quyền nhất quán |
| Knowledge base | Bài hướng dẫn có tiêu đề/nội dung, quyền xuất bản, tìm kiếm |
| SLA | Định nghĩa lịch làm việc, timezone, pause ở waiting, test thời gian |
| Email | Provider, hàng đợi, retry, idempotency, không gửi dữ liệu nhạy cảm |
| PostgreSQL | Migration, SQL dialect, session store, deployment và backup |
| Password reset | Token dùng một lần, hết hạn, gửi email, rate limit và thu hồi phiên |

## Nhật ký bạn nên tự viết

Mỗi thay đổi ghi vấn đề, cách tái hiện, quyết định, mã đã sửa, test và kết quả. Tạo commit nhỏ có ý nghĩa. Đến cuối, bạn có câu chuyện kỹ thuật thật để nói trong phỏng vấn, chứ không chỉ một ZIP chạy được.
