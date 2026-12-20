# 05. API contract

Tất cả endpoint bắt đầu `/api`. JSON UTF-8. Session cookie tên `devdesk_session`, HttpOnly, SameSite=Strict; Secure khi production. Mọi mutation sau login yêu cầu header `x-csrf-token` lấy từ login hoặc `/auth/me`. Backend so sánh Origin với APP_ORIGIN nếu request có Origin. Browser client tại `src/api.ts` làm việc này tự động.

| Method | Path | Quyền | Nội dung/kết quả |
| --- | --- | --- | --- |
| GET | /health | Công khai | `{ok:true}` |
| POST | /auth/login | Công khai | `{email,password}` → `{user,csrf,aiEnabled,demo}` và cookie |
| GET | /auth/me | Đăng nhập | Như kết quả login |
| POST | /auth/logout | Đăng nhập + CSRF | Thu hồi phiên hiện tại |
| POST | /auth/password | Đăng nhập + CSRF | `{current,password}` → `{ok:true}`, thu hồi mọi phiên user |
| GET | /agents | Đăng nhập | `[{id,name}]` của agent/admin active |
| GET | /tickets | Đăng nhập | Tối đa 500 ticket mới nhất trong quyền xem |
| POST | /tickets | Đăng nhập + CSRF | Tạo ticket, trả 201 + ticket |
| GET | /tickets/:id | Quyền xem ticket | Ticket kèm comments đã lọc quyền và events |
| PATCH | /tickets/:id | Agent/admin + CSRF | `{version,status?,priority?,category?,assignee_id?}` → ticket |
| POST | /tickets/:id/comments | Quyền xem + CSRF | `{body,internal?}` → 201; internal cần staff |
| GET | /users | Admin | Danh sách an toàn không chứa password |
| POST | /users | Admin + CSRF | `{name,email,password,role}` → 201 + id |
| PATCH | /users/:id | Admin + CSRF | `{active:boolean}` |
| POST | /tickets/:id/assist | Staff + CSRF | `{consent:true}` → `{summary,category,priority,reply}` |

## Ví dụ tạo ticket

```json
{
  "title": "Không thể kết nối VPN công ty",
  "description": "Sau khi cập nhật máy, VPN báo lỗi kết nối. Tôi đã thử khởi động lại.",
  "category": "network",
  "priority": "high"
}
```

Response gồm `id`, các trường trên, `status:"open"`, `requester_id` từ session, `assignee_id:null`, timestamps, `version:1`, `requester_name`, `assignee_name`. Không tin requester_id gửi từ frontend.

## Ví dụ cập nhật

```json
{"version":1,"status":"progress","assignee_id":2}
```

Một PATCH có thể chứa nhiều thay đổi, chúng được lưu cùng transaction. Nếu version cũ, server trả `409` kèm `{error:"..."}` và không cập nhật.

## Mã lỗi

400: validation hoặc chuyển trạng thái sai. 401: chưa đăng nhập/phiên hết hạn. 403: thiếu quyền, sai CSRF hoặc Origin. 404: không tồn tại hoặc không có quyền xem ticket. 409: xung đột version/email. 413: body vượt 32KB. 429: rate limit/AI đang bận. 502: AI lỗi/kết quả không hợp lệ. 503: AI chưa cấu hình.

UI hiển thị thông báo lỗi để người dùng sửa hoặc tải lại. Không có endpoint xóa ticket, sửa nội dung gốc hoặc nâng quyền tự do trong v1.
