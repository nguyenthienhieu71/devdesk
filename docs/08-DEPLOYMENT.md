# 08. GitHub, triển khai và sao lưu

## 1. Đưa mã nguồn lên GitHub

Tạo repo public `devdesk`, để trống tạo README/.gitignore/license trên GitHub. Chạy ở thư mục chứa package.json:

```powershell
cd D:\devdesk
git init -b main
git add .
git status --short
git commit -m "Build DevDesk IT support workspace"
git remote add origin https://github.com/nguyenthienhieu71/devdesk.git
git push -u origin main
```

Trước commit, kiểm tra không có `.env`, `data/`, `backups/`, node_modules hoặc mật khẩu riêng. `package-lock.json` và `.env.example` được commit. GitHub Actions chạy checks khi push/PR; workflow không tự triển khai cloud.

Description gợi ý: `Full stack IT helpdesk with role based access, ticket workflow, private notes and optional AI assistance.`

## 2. Chọn môi trường triển khai

Cần Node **24+**, một tiến trình ứng dụng, HTTPS và ổ đĩa bền vững cho SQLite. GitHub Pages không chạy backend. Nhà cung cấp nào đáp ứng các yêu cầu này đều có thể dùng; kiểm tra giá và hỗ trợ persistent disk tại thời điểm chọn. Không dùng filesystem tạm nếu muốn giữ dữ liệu sau redeploy. Không chia sẻ cùng file SQLite giữa nhiều replica qua network filesystem.

## 3. Biến môi trường production

| Biến | Giá trị |
| --- | --- |
| NODE_ENV | production |
| HOST | 0.0.0.0 |
| PORT | Cổng nhà cung cấp cấp cho ứng dụng, mặc định 3002 |
| APP_ORIGIN | URL HTTPS công khai chính xác, ví dụ https://devdesk.example.com, không dấu / cuối |
| DB_PATH | Đường dẫn trên persistent volume, ví dụ /data/devdesk.sqlite |
| ADMIN_EMAIL | Email admin khi database hoàn toàn mới |
| ADMIN_PASSWORD | Mật khẩu riêng 12–128 ký tự, dùng secret manager của host |
| OPENAI_API_KEY / OPENAI_MODEL | Tùy chọn; để trống nếu chưa dùng AI |

Build command: `npm ci && npm run build`. Start command: `npm start`. Health check: `/api/health`.

Lần khởi động production đầu tạo đúng một admin từ env; không có tài khoản demo. Nếu trỏ nhầm database đã seed demo, ứng dụng từ chối khởi động. Sau lần đầu, có thể bỏ ADMIN_PASSWORD khỏi biến môi trường vì nó không được dùng để reset password cho user đã có. Tạo agent/requester qua giao diện admin. Không đưa database demo local lên online.

Cookie Secure yêu cầu người dùng truy cập qua HTTPS. Reverse proxy kết thúc TLS và chuyển tiếp cùng path tới Express; backend không cần tin mọi X-Forwarded-For. Hiện app không bật trust proxy nên rate limit có thể đếm cả người dùng sau proxy dưới một IP. Nếu vận hành thật cần cấu hình trust proxy chính xác theo hạ tầng, không bật tùy tiện.

## 4. Docker (cấu hình cung cấp, chưa chạy thực tế)

Có Dockerfile hai giai đoạn, runtime dùng user node. Tạo volume bằng công cụ Docker, cấu hình env qua giao diện secret của host hoặc file private không commit. Ví dụ PowerShell, sau khi chuẩn bị file `.env.production` riêng:

```powershell
docker build -t devdesk .
docker volume create devdesk-data
docker run --name devdesk -p 3002:3002 --env-file .env.production -v devdesk-data:/data devdesk
```

Trong file env dùng NODE_ENV=production, HOST=0.0.0.0, DB_PATH=/data/devdesk.sqlite và origin HTTPS của bạn. Cần reverse proxy HTTPS ngoài container. Không kiểm thử login bằng HTTP public vì trình duyệt không gửi cookie Secure. Database giữ ở volume; xóa container không được xóa volume nếu cần dữ liệu.

## 5. Sao lưu và phục hồi

Trong môi trường có quyền ghi thư mục backups, chạy `npm run backup`. Script đọc DB_PATH và dùng SQLite backup API để có snapshot nhất quán, không sao chép riêng file chính trong khi WAL vẫn còn ghi. Đưa bản sao tới kho lưu trữ private có kiểm soát truy cập. Trong container mặc định backup thư mục /app không ghi được với user node; chạy script bằng job có working directory ghi được hoặc mount thêm volume /app/backups.

Phục hồi an toàn: dừng server; sao lưu hiện trạng; chép bản backup thành file database ở đường dẫn mới; đổi DB_PATH sang đó; đảm bảo quyền đọc/ghi cho user chạy Node; khởi động lại; kiểm tra đăng nhập, số ticket và comments. Không ghi đè database đang chạy. Thực hành phục hồi trước khi coi backup là đáng tin.

## 6. Checklist nghiệm thu online

Health trả ok; login đúng/sai; cookie có Secure/HttpOnly; requester không xem được ticket người khác; create/restart vẫn giữ dữ liệu; AI key không có trong dist hoặc response; thông báo lỗi không chứa stack/secret. Live deployment, tên miền và dịch vụ trả phí chưa được tạo trong gói bàn giao này.
