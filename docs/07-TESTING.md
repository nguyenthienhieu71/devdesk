# 07. Kiểm thử và kết quả bàn giao

## Chạy lại

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Dừng `npm run dev` trước E2E vì test tự khởi động cổng 3002/5176. Test API dùng SQLite RAM mới cho từng test; E2E dùng server database RAM riêng, không ghi vào dữ liệu demo của bạn. Trên CI, workflow cài Chromium cùng phụ thuộc. CHROMIUM_PATH là tùy chọn phục vụ môi trường có trình duyệt riêng; bình thường không cần đặt.

## Đã kiểm chứng

12 kiểm thử API/lưu trữ đạt:

| Nhóm | Điều được kiểm tra |
| --- | --- |
| Public/auth | Health công khai, API ticket yêu cầu đăng nhập |
| Phiên | CSRF sai/thiếu bị từ chối; Origin khác bị từ chối; logout thu hồi phiên |
| Ownership | Requester chỉ thấy ticket của mình; ticket khác trả 404 |
| Privacy | JSON requester không có ghi chú nội bộ |
| Validation | Tạo ticket sai trả 400; tạo đúng + comment thành công |
| Workflow | Không nhảy thẳng open → closed; không gán requester làm agent |
| Đồng thời | Version cũ trả 409; event chỉ ghi cho cập nhật thành công |
| Quản trị | Agent không tạo user; admin không tự khóa; khóa user thu hồi session |
| AI mock | Cần consent; chỉ nhận title/description; không tự sửa DB; kết quả sai trả 502 |
| Production cookie | Secure, HttpOnly và SameSite=Strict được đặt khi production |
| Lưu trữ | Database file mở lại giữ dữ liệu; backup phục hồi qua integrity_check |
| Mật khẩu | Mật khẩu cũ sai bị từ chối; đổi đúng kết thúc phiên và chỉ mật khẩu mới dùng được |

4 kiểm thử trình duyệt đạt:

- Tạo ticket, chuyển Đang xử lý/Đã giải quyết, thêm comment, xem event.
- Requester không có điều khiển staff, không có ghi chú nội bộ; viewport 390px không tràn ngang trang; đăng xuất trên mobile.
- AI giả lập trên trình duyệt: preview chưa gọi provider, xác nhận mới gọi, gợi ý chỉ đi vào ô soạn chưa gửi comment.
- Kiểm tra axe cho dashboard và ticket dialog; đóng dialog bằng Escape.

Ngoài ra đã chạy và nhìn ảnh bố cục desktop/mobile. `node scripts/production-smoke.js` sau build khởi động production với database tạm, kiểm tra HTML, asset và API cần xác thực; kiểm tra này đã đạt. `npm run build` kiểm tra TypeScript frontend và tạo dist thành công. Không có live OpenAI API key trong phiên kiểm thử, do đó chưa chứng minh chất lượng hoặc tương thích model cụ thể của phản hồi AI thực. Không tuyên bố đã kiểm thử tải, kiểm toán bảo mật độc lập hay kiểm thử cloud/Docker thật.

## Kiểm thử thủ công trước khi demo

1. Tạo một ticket, dừng server và chạy lại. Ticket phải vẫn còn với DB file.
2. Hai tab cùng mở một ticket. Tab A đổi ưu tiên, tab B lưu version cũ; phải nhận lỗi xung đột.
3. Trong requester, tìm một từ không tồn tại; thấy trạng thái rỗng, không lỗi trang.
4. Export CSV với các bộ lọc; số dòng phải tương ứng danh sách lọc, kể cả những dòng ngoài 5 dòng overview đang hiển thị.
5. Admin khóa user trong một trình duyệt, requester tải lại trong trình duyệt khác; phải mất quyền truy cập.
6. Chạy backup, phục hồi vào đường dẫn DB khác khi server đã dừng; đăng nhập và kiểm tra dữ liệu.
7. Nếu bật AI thật, chỉ dùng ticket giả lập, đọc object preview và kiểm tra kết quả trước khi áp dụng.

## Các rủi ro còn lại

Không có kiểm thử tải đồng thời nhiều người hoặc nhiều tiến trình. Rate limit lưu RAM, đồng bộ SQL và scrypt có thể chặn event loop ngắn khi tải cao. Không có phân trang server; số liệu bị giới hạn 500 ticket. Phần AI cần đánh giá riêng bằng bộ ticket có gán nhãn trước khi tin gợi ý ưu tiên/phân loại. Accessibility test tự động không thay thế thử với người dùng và screen reader thực.
