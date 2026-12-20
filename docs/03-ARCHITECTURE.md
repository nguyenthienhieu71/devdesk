# 03. Kiến trúc và quyết định kỹ thuật

```mermaid
flowchart TD
    Browser["React trong trình duyệt"] -->|"JSON + cookie + CSRF"| API["Express API"]
    API --> Auth["Session và phân quyền"]
    Auth --> Rules["Validation và nghiệp vụ"]
    Rules --> DB[("SQLite trên ổ đĩa")]
    Rules -->|"Sau xác nhận"| AI["OpenAI Responses API tùy chọn"]
```

Development: Vite 5176 phục vụ React, proxy `/api` tới Express 3002. Cookie được trình duyệt giữ ở cùng origin phía người dùng. Production: Express phục vụ `dist` và `/api` cùng domain sau HTTPS reverse proxy. Không cấu hình CORS mở cho mọi website.

## Các lựa chọn

| Quyết định | Vì sao | Đánh đổi |
| --- | --- | --- |
| React + TypeScript frontend | Form, trạng thái và kiểu dữ liệu dễ theo dõi | App.tsx còn lớn; có thể tách feature khi mở rộng |
| Express JavaScript ESM | Backend chạy trực tiếp, ít bước setup cho người mới | Không có typecheck tĩnh server; dùng Zod và tests |
| SQLite SQL trực tiếp | Không cần cài dịch vụ DB, có giao dịch/khóa ngoại | Một tiến trình/ổ đĩa bền vững; chưa thích hợp đa replica |
| Node built-in SQLite | Không phải build native addon riêng | Yêu cầu Node 24+, API còn tùy trạng thái ổn định của phiên bản Node |
| Cookie session lưu DB | Logout/khóa user thu hồi được phiên | Mỗi request đọc DB; cần thiết kế store khác khi scale |
| AI chỉ đề xuất | Người dùng kiểm soát thay đổi | Tốn thêm thao tác xác nhận và duyệt kết quả |

## Một lần cập nhật ticket

Frontend gửi `PATCH` kèm version đã đọc. Backend kiểm tra session, role, schema, transition và assignee. Transaction cập nhật bằng `WHERE id=? AND version=?`, tăng version và ghi event. Nếu không khớp, trả 409. Frontend tải lại detail và danh sách khi thành công.

## Ranh giới

UI không quyết định ai được xem dữ liệu; middleware và truy vấn DB làm việc đó. Không dùng AI để thực thi lệnh hệ thống hoặc truy cập DB. DB không phải file gửi cho frontend. Khóa OpenAI chỉ ở biến môi trường máy chủ. Không triển khai trên GitHub Pages vì Pages không chạy Express.

## Nguồn chính thức

- https://nodejs.org/docs/latest-v24.x/api/sqlite.html
- https://expressjs.com/en/advanced/best-practice-security.html
- https://vite.dev/guide/backend-integration
- https://developers.openai.com/api/docs/guides/structured-outputs
