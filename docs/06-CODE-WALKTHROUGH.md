# 06. Đọc mã nguồn từng bước

## Trước khi đọc

Bạn cần hiểu biến/hàm, object/array, import, async/await và Promise trong JavaScript. Phần TypeScript thêm kiểu `User`, `Ticket`, `Auth`; kiểu chỉ giúp lúc viết/build, không bảo vệ dữ liệu HTTP lúc runtime. Vì vậy backend dùng Zod để kiểm tra lại.

## Luồng 1: đăng nhập

1. `Login` trong `src/App.tsx` giữ email/password bằng `useState`. Form `onSubmit` gọi `preventDefault()` để trình duyệt không điều hướng sang trang mới.
2. `api<Auth>('/auth/login','POST',...)` tại `src/api.ts` dùng fetch gửi JSON tới Vite. Vite proxy `/api` sang Express theo `vite.config.ts`.
3. `createApp` tại `server/app.js` nhận database từ bên ngoài. Cấu trúc factory này cho phép tests dùng database RAM độc lập.
4. Route login kiểm tra schema, đọc user theo email bằng truy vấn bind tham số. `verifyPassword` so sánh hash từ mật khẩu nhập với hash lưu trong DB.
5. Thành công: tạo session token ngẫu nhiên, lưu hash token/CSRF/hạn vào DB, đặt cookie HttpOnly. JSON trả về user an toàn và csrf, không chứa password hoặc session token.
6. `logged` giữ CSRF trong module API, lưu auth trong React. Reload gọi `/auth/me`, cookie được trình duyệt gửi, lấy lại CSRF cho phiên hiện tại.

Bài tập: đặt breakpoint ở login route, xem Request Payload trong DevTools Network. Chỉ dùng tài khoản demo. Tìm xem frontend có lưu mật khẩu vào localStorage hay không (không).

## Luồng 2: tạo ticket

`TicketForm` kiểm tra cơ bản bằng HTML (`minLength`, `required`), sau đó FormData thành object. POST `/tickets` được backend xác thực session + CSRF, parse schema và dùng `req.user.id` cho requester. Ticket mới có `open`, version=1, chưa được phân công. React tải lại danh sách và mở detail bằng GET.

Hai lớp validation không trùng mục đích: HTML giúp người dùng sửa nhanh; backend chặn dữ liệu sai khi client bị sửa hoặc gọi API trực tiếp.

## Luồng 3: cập nhật trạng thái

`TicketDetail` chỉ hiện select với staff, danh sách trạng thái từ `transitions` trong `api.ts`. `update` gửi version đang nhìn thấy. Backend có bảng transitions riêng và kiểm tra quyền riêng, nên sửa UI không thể bỏ qua điều kiện.

Sau validation, SQL cập nhật ticket trong transaction cùng event. Frontend reload detail + list. 409 sẽ hiện thông báo; đóng/mở lại ticket để lấy version mới. Đó là optimistic concurrency, không phải khóa màn hình mọi người trong lúc một agent xem ticket.

## Luồng 4: ghi chú nội bộ

Checkbox tạo `internal:true`. Backend chỉ cho staff gửi true. Khi đọc comments, SQL dùng điều kiện `(?=1 OR internal=0)` với tham số dựa trên role lấy từ session. Vì nội dung không có trong JSON của requester, người đó không thể mở DevTools để xem ghi chú bị ẩn.

## Luồng 5: AI

`preview` chỉ mở khung hiển thị chính xác object `{title,description}`; thao tác này chưa gọi API AI. Nút xác nhận POST `/assist` với consent. Server gọi OpenAI rồi kiểm tra result bằng Zod. Kết quả giữ trong React, chưa được lưu vào ticket. Nút áp dụng gợi ý mới gọi PATCH; nút đưa phản hồi vào ô soạn chỉ đổi textarea, chưa gửi comment.

## Cách dùng state cho đúng

`tickets` là bản chụp dữ liệu tải về; `filtered` là dữ liệu tính từ query/status/priority/mine, không phải bảng DB khác. `selected` là detail từ API. `busy` khóa thao tác lúc đang lưu; `error` và toast giúp phản hồi lỗi/thành công. Không tin dashboard là dữ liệu realtime: nó phản ánh lần tải gần nhất và tối đa 500 ticket.

## Khi muốn tách code

Đây là phiên bản nhỏ với App.tsx tương đối lớn để người học lần theo luồng. Bước refactor phù hợp: tách `features/auth`, `features/tickets`, `features/users`, `components/Dialog.tsx`; giữ API client và kiểu dùng chung. Chạy lại tests trước/sau để đảm bảo hành vi vẫn đúng.
