# DevDesk — IT Support Workspace

Ứng dụng full stack hỗ trợ kỹ thuật IT: từ ghi nhận vấn đề, phân công, trao đổi, xử lý đến đóng ticket. Dự án dành cho học tập và portfolio, gồm mã nguồn, dữ liệu demo, kiểm thử và tài liệu tiếng Việt từ đầu đến cuối.

## Bắt đầu trong 3 lệnh

Cài **Node.js 24 trở lên**. Giải nén sao cho `package.json` nằm ngay tại `D:\devdesk`.

```powershell
cd D:\devdesk
npm ci
npm run dev
```

Mở **http://127.0.0.1:5176/**. Đăng nhập demo bằng `admin@devdesk.local`, `agent@devdesk.local` hoặc `user@devdesk.local`, mật khẩu chung **`DevDeskDemo!2026`**. Demo chỉ chạy trên máy cá nhân. Database được tạo tự động tại `data/devdesk.sqlite`; dữ liệu vẫn còn khi khởi động lại. Không cần API key để dùng các chức năng chính.

## Đọc theo thứ tự

| Bước | Tài liệu | Bạn hiểu được gì? |
| --- | --- | --- |
| 1 | [START_HERE_VI.md](START_HERE_VI.md) | Cài đặt, chạy, đăng nhập, xử lý lỗi Windows |
| 2 | [01-PROJECT.md](docs/01-PROJECT.md) | Vấn đề, người dùng, mục tiêu, phạm vi, tiêu chí hoàn thành |
| 3 | [02-REQUIREMENTS.md](docs/02-REQUIREMENTS.md) | Phân quyền, user stories, quy trình và quy tắc nghiệp vụ |
| 4 | [03-ARCHITECTURE.md](docs/03-ARCHITECTURE.md) | Luồng dữ liệu, lựa chọn công nghệ, sơ đồ hệ thống |
| 5 | [04-DATABASE.md](docs/04-DATABASE.md) | ERD, cấu trúc bảng, khóa ngoại, giao dịch, phiên bản |
| 6 | [05-API.md](docs/05-API.md) | Endpoint, dữ liệu gửi/nhận, lỗi và ví dụ |
| 7 | [06-CODE-WALKTHROUGH.md](docs/06-CODE-WALKTHROUGH.md) | Đọc mã nguồn từ một thao tác giao diện xuống database |
| 8 | [07-TESTING.md](docs/07-TESTING.md) | Test tự động, kịch bản thủ công, giới hạn đã biết |
| 9 | [08-DEPLOYMENT.md](docs/08-DEPLOYMENT.md) | GitHub, Docker, Node hosting, database bền vững, sao lưu |
| 10 | [09-AI-SECURITY.md](docs/09-AI-SECURITY.md) | AI tùy chọn, xác thực, phiên, bảo vệ dữ liệu và giới hạn |
| 11 | [10-PORTFOLIO.md](docs/10-PORTFOLIO.md) | Kịch bản demo, mô tả CV, câu hỏi phỏng vấn |
| 12 | [11-LEARNING-ROADMAP.md](docs/11-LEARNING-ROADMAP.md) | Lộ trình tự học, bài tập sửa code, các phiên bản tiếp theo |

## Chức năng đã có

- Đăng nhập, đăng xuất, đổi mật khẩu; phiên HttpOnly cookie, dữ liệu phiên lưu SQLite.
- Requester chỉ xem ticket của mình; agent/admin xem hàng đợi chung.
- Tạo ticket, tìm kiếm, lọc trạng thái/ưu tiên, lọc việc của tôi, xuất CSV của danh sách đã lọc.
- Phân công, đổi nhóm và ưu tiên, workflow có kiểm tra ở backend.
- Phản hồi công khai, ghi chú nội bộ, lịch sử cập nhật nghiệp vụ.
- Kiểm tra phiên bản để tránh ghi đè cập nhật ticket đồng thời.
- Dashboard tính trực tiếp từ danh sách tối đa 500 ticket gần nhất trong quyền truy cập, không phải số liệu toàn hệ thống vô hạn.
- Admin tạo tài khoản, khóa/mở khóa; không cho tự khóa mình.
- AI gợi ý tóm tắt, phân loại, ưu tiên, bản nháp phản hồi. Có bước xem dữ liệu và đồng ý gửi; kết quả chỉ áp dụng khi người dùng bấm. **Chưa kiểm thử live OpenAI**; đã thử hợp đồng API bằng bộ sinh giả lập.

## Công nghệ và cấu trúc

Frontend: React + TypeScript + Vite. Backend: JavaScript ESM + Express. Database: `node:sqlite` tích hợp trong Node 24. Validation: Zod. Kiểm thử: Node test runner + Supertest + Playwright + axe. Không dùng ORM; câu lệnh SQL được bind tham số.

```text
src/                 Giao diện React, kiểu dữ liệu, API client, CSS
server/app.js        API factory, quyền, phiên, nghiệp vụ, tích hợp AI
server/db.js         Schema, password helpers, dữ liệu demo
server/index.js      Đọc môi trường, kiểm tra chế độ, khởi động server
scripts/backup.js    Sao lưu database nhất quán bằng SQLite backup API
tests/               Kiểm thử API và trình duyệt
docs/                Hồ sơ dự án và bài học
```

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run start` phục vụ cả frontend đã build khi `NODE_ENV=production`; xem tài liệu triển khai trước khi chạy. **DevDesk cần backend và ổ đĩa bền vững, không chạy chỉ bằng GitHub Pages.** Mã nguồn đưa lên GitHub; ứng dụng triển khai ở môi trường Node có HTTPS và volume SQLite.

## Trạng thái và giới hạn

Bản 1.0 cho một workspace, một tiến trình Node, quy mô demo/nhóm nhỏ. Chưa có SSO, email thông báo, tệp đính kèm, phân trang phía server, SLA, tìm kiếm toàn văn, phân quyền theo phòng ban hoặc reset mật khẩu qua email. Không có website live được tạo trong lần bàn giao này. Docker và cloud deployment là cấu hình/hướng dẫn, chưa được chạy trên nhà cung cấp thật. Đọc [kiểm thử](docs/07-TESTING.md) và [bảo mật](docs/09-AI-SECURITY.md) trước khi sử dụng dữ liệu thật.
