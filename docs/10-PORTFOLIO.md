# 10. Trình bày trong portfolio và phỏng vấn

## Thông điệp dự án

DevDesk giải quyết bài toán tập trung yêu cầu IT với trách nhiệm xử lý rõ ràng. Điểm đáng giải thích là cách bảo vệ ghi chú nội bộ ở API, tránh ghi đè cập nhật và cho con người kiểm soát gợi ý AI. Không nên chỉ trình diễn dashboard.

## Kịch bản demo 5–7 phút

| Thời gian gợi ý | Thao tác | Điều cần giải thích |
| --- | --- | --- |
| Phút 1 | Requester tạo ticket VPN | Form validation và requester lấy từ session |
| Phút 2 | Agent phân công, xử lý | Workflow kiểm tra server |
| Phút 3 | Public reply và internal note | Dữ liệu nội bộ không trả về requester |
| Phút 4 | Hai tab cùng sửa ticket | Version cũ nhận 409; giữ được thay đổi trước |
| Phút 5 | Xem event, giải quyết/đóng | Transaction giữa update và event |
| Phút 6 | Admin khóa user | Session thu hồi ngay ở API |
| Phút 7 | Mở tests và tài liệu; AI nếu có cấu hình | Phân biệt mock test với AI live |

Chuẩn bị dữ liệu giả lập, không dùng tài khoản công ty thật. Nếu chưa cấu hình AI, trình bày thiết kế consent/schema và test mock, không nói đã demo AI thật.

## Nội dung CV gợi ý sau khi bạn hiểu và tự chỉnh dự án

> DevDesk — IT helpdesk application. Implemented ticket workflows, role based access, private notes, session authentication and optimistic concurrency using React, Express and SQLite. Added API/browser tests and documented deployment and data protection considerations.

Chỉ ghi “implemented” cho các phần bạn thực sự hiểu và đã làm/chỉnh sửa. Nói rõ bạn dùng AI hỗ trợ khởi tạo dự án nếu được hỏi; chỉ ra một tính năng bạn tự hoàn thiện, lý do lựa chọn và test chứng minh hành vi. Không tạo số liệu hiệu suất, số người dùng hoặc tỷ lệ tiết kiệm thời gian khi chưa đo.

## 10 câu bạn nên trả lời được

1. Vì sao ẩn nút ghi chú nội bộ chưa đủ? Chỉ ra SQL lọc dữ liệu.
2. Vì sao requester_id không nhận từ form?
3. Cookie phiên khác JWT ở điểm nào? Vì sao v1 chọn thu hồi phiên qua DB?
4. CSRF bảo vệ điều gì, HttpOnly bảo vệ điều gì?
5. Hai người cùng lưu ticket thì chuyện gì xảy ra?
6. Vì sao update ticket và event cần cùng transaction?
7. SQLite có giới hạn gì khi deploy nhiều replica?
8. API key có xuất hiện trong bundle frontend không?
9. AI schema đúng đã đủ để tin phản hồi chưa?
10. Dashboard tính trên bao nhiêu ticket, làm sao mở rộng đúng?

## Để repository chỉn chu

Thêm ảnh màn hình bạn tự chụp, link demo đã kiểm tra, đoạn giới thiệu ngắn, cách chạy và test. Giữ docs, .env.example, CI trong repo. Không commit database, backup hoặc token. Tạo issue cho các giới hạn thật, ghi changelog khi tự nâng phiên bản. Public demo nên dùng dữ liệu giả và tài khoản giới hạn, không để admin demo có quyền phá workspace public.
