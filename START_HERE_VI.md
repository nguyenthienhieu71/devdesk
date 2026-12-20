# Bắt đầu từ số 0 trên Windows

## 1. Chuẩn bị

Mở PowerShell rồi nhập `node -v`, `npm -v`, `git --version`. Cần Node **24+** vì backend sử dụng SQLite tích hợp. Bạn đã có Git/Node ở các dự án trước; kiểm tra lại phiên bản trước khi chạy. Trình soạn thảo gợi ý: VS Code.

Giải nén ZIP vào `D:\devdesk`, kiểm tra bằng:

```powershell
cd D:\devdesk
dir package.json
```

Nếu báo không thấy tệp, kiểm tra xem có bị lồng `D:\devdesk\devdesk` không. Chỉ chạy npm trong thư mục chứa `package.json`.

## 2. Cài và chạy

```powershell
npm ci
npm run dev
```

Để PowerShell mở. Mở **http://127.0.0.1:5176/**, dùng đúng địa chỉ `127.0.0.1` để trùng cấu hình Origin. Web ở cổng 5176, API ở 3002. Ctrl+C dừng cả hai.

Lần đầu app tạo file database và tài khoản mẫu. Lần sau khởi động sẽ giữ nguyên các ticket bạn tạo. ZIP không chứa database cá nhân.

| Tài khoản | Vai trò | Mật khẩu demo |
| --- | --- | --- |
| admin@devdesk.local | Quản trị viên | DevDeskDemo!2026 |
| agent@devdesk.local | Kỹ thuật viên | DevDeskDemo!2026 |
| user@devdesk.local | Người gửi | DevDeskDemo!2026 |

## 3. Thử một vòng nghiệp vụ

1. Đăng nhập user, tạo ticket với tiêu đề ít nhất 5 ký tự và mô tả ít nhất 15 ký tự.
2. Ghi lại mã DD-xxxx. Đăng xuất, đăng nhập agent.
3. Mở ticket đó, chọn người phụ trách rồi chuyển Mới tiếp nhận → Đang xử lý.
4. Gửi phản hồi công khai, sau đó tích Ghi chú nội bộ và gửi ghi chú.
5. Đăng nhập lại user: thấy phản hồi công khai nhưng không thấy ghi chú nội bộ hoặc nút đổi trạng thái.
6. Agent chuyển Đang xử lý → Đã giải quyết → Đã đóng; vào Lịch sử xử lý kiểm tra.
7. Admin mở Thành viên, tạo tài khoản khác. Thử khóa tài khoản đó rồi kiểm tra không đăng nhập được.

## 4. Mở mã nguồn để học

Trong VS Code, File → Open Folder → `D:\devdesk`. Đọc `docs/06-CODE-WALKTHROUGH.md` trước khi sửa. Khi sửa React, Vite tự cập nhật. Khi sửa backend, Node watch tự khởi động lại; phiên và ticket nằm trong SQLite nên không biến mất.

## 5. Các lỗi hay gặp

| Lỗi | Cách xử lý |
| --- | --- |
| ENOENT package.json | Vào đúng thư mục gốc dự án |
| npm ci cần lockfile | ZIP có `package-lock.json`; kiểm tra bạn đã giải nén đủ và đang đúng thư mục |
| node:sqlite không tồn tại | Cập nhật Node 24+ rồi mở PowerShell mới |
| ExperimentalWarning SQLite | Có thể gặp ở một số bản Node 24; nếu server vẫn chạy, đây không phải lỗi khởi động |
| Cổng đã sử dụng | Dừng cửa sổ đang chạy dự án cũ bằng Ctrl+C, rồi chạy lại |
| Failed to fetch / proxy error | Kiểm tra cả dòng API 3002 và Vite 5176 trong terminal |
| 403 nguồn yêu cầu | Dùng `http://127.0.0.1:5176`, kiểm tra APP_ORIGIN trong `.env` |
| AI chưa cấu hình | Chức năng chính không cần AI; xem `docs/09-AI-SECURITY.md` nếu muốn bật |
| Đăng nhập demo không được | Có thể bạn đã đổi mật khẩu hoặc khóa user; dùng thông tin mới. Đừng xóa database nếu còn dữ liệu cần giữ |

Không gửi `.env`, API key, mật khẩu riêng hoặc database chứa dữ liệu thật vào chat/GitHub. Nếu gặp lỗi hãy gửi câu lệnh và thông báo lỗi đã che thông tin riêng.
