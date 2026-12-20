# 02. Đặc tả chức năng và nghiệp vụ

## Ma trận phân quyền

| Hành động | Requester | Agent | Admin |
| --- | --- | --- | --- |
| Đăng nhập/đổi mật khẩu của mình | Có | Có | Có |
| Tạo ticket với mình là requester | Có | Có | Có |
| Xem ticket | Của mình | Tất cả | Tất cả |
| Phản hồi công khai | Ticket của mình | Tất cả | Tất cả |
| Xem/gửi ghi chú nội bộ | Không | Có | Có |
| Đổi trạng thái/ưu tiên/nhóm/phụ trách | Không | Có | Có |
| Danh sách người có thể phụ trách | Có, chỉ id và tên agent/admin | Có | Có |
| Tạo và khóa/mở khóa tài khoản | Không | Không | Có |
| Gọi AI | Không | Có nếu cấu hình | Có nếu cấu hình |

Ẩn một nút trong giao diện không đủ bảo vệ dữ liệu. Backend kiểm tra session, role và ownership từng request. Ticket không có quyền xem trả 404.

## User stories

US01: Là nhân viên, tôi muốn gửi vấn đề có mô tả rõ để IT tiếp nhận. Chấp nhận khi title 5–160, description 15–5000, category/priority thuộc danh sách; requester lấy từ session.

US02: Là kỹ thuật viên, tôi muốn lọc ticket của mình để ưu tiên công việc. Hiện lọc trên tập tối đa 500 ticket gần nhất, chưa phải tìm kiếm mọi bản ghi.

US03: Là kỹ thuật viên, tôi muốn ghi chú nội bộ để trao đổi nghiệp vụ không hiển thị với người gửi. Nội dung được tách bằng cột `internal`, backend lọc trước khi trả JSON.

US04: Là admin, tôi muốn khóa tài khoản nghỉ việc để chấm dứt truy cập. Không được tự khóa mình. User bị khóa bị xóa mọi session và không thể đăng nhập mới.

US05: Là kỹ thuật viên, tôi muốn xem trước gợi ý AI, tự quyết định áp dụng để tránh kết quả không phù hợp làm thay đổi nghiệp vụ.

## Trạng thái

```mermaid
stateDiagram-v2
    [*] --> open
    open --> progress
    progress --> waiting
    waiting --> progress
    progress --> resolved
    waiting --> resolved
    resolved --> closed
    resolved --> progress
    closed --> open
```

`open`: mới tiếp nhận; `progress`: đang xử lý; `waiting`: chờ phản hồi; `resolved`: đã xử lý, chờ xác nhận; `closed`: kết thúc. Requester không tự chuyển trạng thái trong v1. Khi quay lại trạng thái chưa hoàn tất, `resolved_at` được xóa. Lưu nguyên trạng thái hiện tại vẫn được chấp nhận, version tăng như một cập nhật.

## Quy tắc dữ liệu

- Phân công chỉ nhận user active có role agent/admin; cho phép chưa phân công.
- Bốn ưu tiên là nhãn thủ công, không có đồng hồ SLA hay cam kết thời hạn.
- Ticket không bị xóa hoặc sửa title/description trong v1; giúp tránh mất nội dung gốc và giữ phạm vi gọn.
- Phản hồi 1–3000 ký tự, append-only; không có tính năng xóa/sửa phản hồi.
- Lịch sử ghi các cập nhật metadata của ticket. Không phải hệ thống audit toàn bộ mọi hoạt động bảo mật; không ghi login hay mọi thay đổi user vào bảng events.
- Đếm hoàn tất là `resolved + closed`, không phải thời gian xử lý trung bình.
