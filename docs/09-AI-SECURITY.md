# 09. AI tùy chọn và bảo vệ dữ liệu

## Bật AI local

Sao chép `.env.example` thành `.env`. Giữ APP_ORIGIN=http://127.0.0.1:5176. Điền OPENAI_API_KEY và OPENAI_MODEL ở máy của bạn, không trong mã React và không trong biến VITE_. Chọn model tài khoản của bạn được phép dùng và hỗ trợ Responses API + Structured Outputs theo tài liệu chính thức; dự án không cố định tên model vì quyền truy cập và danh mục có thể thay đổi.

Khởi động lại `npm run dev`, đăng nhập agent/admin, mở ticket giả lập. Bấm xem dữ liệu → đọc title/description → Đồng ý gửi cho AI → kiểm tra gợi ý. API có thể phát sinh chi phí riêng với ChatGPT. Tham khảo [quickstart](https://developers.openai.com/api/docs/quickstart) và [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

## Hợp đồng AI

Chỉ title và description được gửi, không tự kèm tên, comment, internal note hay lịch sử. Nếu người dùng đã tự ghi thông tin riêng trong title/description thì thông tin đó vẫn sẽ đi theo; preview nhằm để con người kiểm tra trước. Không có công cụ tự động scrub nội dung hoặc bảo đảm loại bỏ mọi bí mật.

Response gồm summary, category enum, priority enum, reply. Server đặt timeout 30 giây, không tự retry, giới hạn 1800 output tokens và một AI request toàn tiến trình tại một thời điểm; 12 lần/giờ/IP. `store:false` không có nghĩa cam kết không retention theo mọi chính sách nhà cung cấp. Cần đọc chính sách dữ liệu phù hợp trước khi gửi dữ liệu thật.

Mô hình được hướng dẫn coi nội dung ticket là dữ liệu không đáng tin, không thực thi chỉ dẫn và không yêu cầu mật khẩu. Không có tool thực thi lệnh, không có quyền đọc DB trực tiếp. Kết quả được parse/validate lại; refusal/incomplete/malformed lỗi 502, ticket không đổi. Schema đúng không bảo đảm thông tin hoặc đề xuất ưu tiên đúng. Chưa thực hiện eval chất lượng AI thực; chỉ đã thử hợp đồng bằng generator giả lập trong test.

## Xác thực và phiên

Mật khẩu được băm scrypt kèm salt ngẫu nhiên riêng. Session token có 32 byte ngẫu nhiên, chỉ hash token được lưu DB. Cookie HttpOnly, SameSite Strict, Secure trong production; hạn phiên cố định 8 giờ. Mọi lần request đọc active từ user; logout/khóa user/đổi password có cơ chế thu hồi. CSRF token được kiểm tra cho mutation sau login, cộng kiểm tra Origin cho browser request.

Không có đăng ký công khai. Chỉ admin tạo user. Vai trò không đọc từ client. Không cho admin tự khóa mình. Không có MFA, reset password qua email, kiểm tra mật khẩu đã lộ hoặc khóa đăng nhập theo tài khoản ở v1. Rate limit theo IP giảm spam nhưng không phải cơ chế phòng thủ đầy đủ ở quy mô production.

## Quyền và nội dung

API kiểm tra quyền trước trả dữ liệu; internal comment bị lọc ở SQL. React render text thông thường, không dùng dangerouslySetInnerHTML với ticket. SQL bind parameters thay vì nối chuỗi từ input. CSV thêm nháy trước ký tự mở đầu thường được spreadsheet coi là công thức; vẫn cần kiểm tra công cụ nhập CSV khi dùng dữ liệu không tin cậy.

Helmet thiết lập security headers, API no-store, body JSON tối đa 32KB. Rate limit và AI busy lưu RAM, không hỗ trợ đa tiến trình. Google Fonts tải từ bên ngoài; nếu cần offline/privacy nghiêm ngặt hãy bỏ import và dùng font hệ thống hoặc host font hợp lệ tại chỗ.

## Trước khi dùng dữ liệu thật

Đánh giá yêu cầu của tổ chức, HTTPS, quản lý secret, retention/backup, log và kiểm toán độc lập. Không coi dự án portfolio đã được chứng nhận an toàn. Đọc tài liệu Express security: https://expressjs.com/en/advanced/best-practice-security.html.
