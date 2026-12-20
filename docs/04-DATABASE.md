# 04. Cơ sở dữ liệu

```mermaid
erDiagram
    users ||--o{ sessions : "có"
    users ||--o{ tickets : "gửi hoặc phụ trách"
    users ||--o{ comments : "viết"
    users ||--o{ events : "cập nhật"
    tickets ||--o{ comments : "trao đổi"
    tickets ||--o{ events : "lịch sử"
```

## Các bảng

| Bảng | Cột chính | Vai trò |
| --- | --- | --- |
| users | id, name, email UNIQUE, password, role, active, created_at | Danh tính; password chứa salt và hash, không plaintext |
| sessions | token_hash PK, user_id FK, csrf, expires | Hash token phiên, CSRF token và hạn 8 giờ |
| tickets | id, title, description, category, priority, status, requester_id FK, assignee_id FK nullable, created_at, updated_at, resolved_at, version | Dữ liệu nghiệp vụ |
| comments | id, ticket_id FK, author_id FK, body, internal, created_at | Phản hồi công khai/nội bộ |
| events | id, ticket_id FK, actor_id FK, message, created_at | Thay đổi metadata của ticket |
| meta | key PK, value | schema_version=1 và cờ database demo |

## Kiểu và ràng buộc

ID là INTEGER PRIMARY KEY; thời điểm lưu ISO UTC, giao diện chuyển sang múi giờ trình duyệt. Role/status/priority/category có CHECK. FK được bật rõ bằng PRAGMA. SQLite WAL và busy timeout 5 giây hỗ trợ đọc/ghi cho quy mô nhỏ. Session token 32 byte ngẫu nhiên; DB chỉ giữ SHA-256 token. CSRF token khác token phiên.

## Giao dịch và version

Khi cập nhật metadata: `BEGIN IMMEDIATE` → UPDATE kèm version → INSERT event → COMMIT. Nếu lỗi, ROLLBACK cả hai. Cách này ngăn trường hợp ticket đổi nhưng lịch sử không có. Thêm comment không thay đổi version ticket; version bảo vệ metadata, không phải khóa mọi hoạt động của ticket.

Ví dụ hai agent cùng mở version=3. Agent A lưu thành công, DB thành version=4. Agent B gửi version=3 sẽ nhận 409 và phải mở lại ticket. Không tự ghép dữ liệu để tránh suy đoán ý định người dùng.

## Quản lý schema

Schema khởi tạo nằm trong `server/db.js`, có version 1 trong meta. Chưa có migration runner nâng cấp tự động giữa nhiều phiên bản. Khi tự thêm cột, hãy sao lưu trước, viết migration có transaction và nâng schema_version; `CREATE TABLE IF NOT EXISTS` không tự thêm cột cho database cũ.

## Sao lưu

`npm run backup` sử dụng SQLite backup API tạo snapshot vào `backups/`. Không gửi backup lên GitHub vì có thông tin tài khoản và ticket. Khi phục hồi: dừng server, giữ bản cũ ở nơi an toàn, dùng đường dẫn DB_PATH trỏ vào bản sao đã phục hồi rồi khởi động. Kiểm tra quyền đăng nhập và ticket sau khi phục hồi. Xem hướng dẫn triển khai để có quy trình kiểm chứng.
