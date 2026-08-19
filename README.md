# AFTEE FAQ / Trung tâm CSKH

FAQ / trung tâm hỗ trợ khách hàng cho AFTEE Trả sau. Next.js (App Router) +
SQLite (qua Prisma) + session auth tự viết (cookie httpOnly, không dùng thư
viện auth ngoài).

Dự án này bắt nguồn từ một bản thiết kế HTML tĩnh (`design_handoff_aftee_faq/`)
và được dựng lại thành ứng dụng thật theo 3 giai đoạn:

1. **UI** — giao diện React khớp thiết kế, dữ liệu tạm trong bộ nhớ.
2. **API/DB** — thay dữ liệu tạm bằng SQLite thật qua Prisma, có API CRUD.
3. **Auth** — đăng nhập bằng session cookie thật, phân quyền admin/user
   được **kiểm tra ở server**, không chỉ ẩn/hiện nút trên giao diện.

## Chạy local

```bash
npm install
cp .env.example .env      # chỉnh nếu cần
npm run db:migrate        # tạo/migrate SQLite DB (prisma/dev.db)
npm run db:seed           # tạo dữ liệu mẫu + tài khoản admin demo
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

**Tài khoản admin demo** (tạo bởi `db:seed`): SĐT `admin` / mật khẩu
`admin123`. **Đổi mật khẩu này trước khi đưa lên production** — dùng modal
"Quản lý user" sau khi đăng nhập, hoặc script reset (xem bên dưới).

## Biến môi trường

Xem `.env.example`. Tóm tắt:

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `DATABASE_URL` | có | Đường dẫn file SQLite, mặc định `file:./dev.db` |
| `WEBHOOK_URL` | không | Nếu set, server POST JSON events ra URL này (xem mục Webhook) |

## Database

Schema: `prisma/schema.prisma` — 4 bảng: `Category`, `Faq`, `User`, `Session`.

- **SQLite** được chọn thay vì Postgres vì quy mô dữ liệu nhỏ (vài chục FAQ,
  vài user) — không cần server DB riêng, chỉ cần Node.js là chạy được. Nếu
  sau này cần scale lên, đổi sang Postgres chỉ cần sửa `provider` trong
  `schema.prisma` + `DATABASE_URL`, code API/auth không đổi.
- Mật khẩu lưu dạng **bcrypt hash** (`passwordHash`), không bao giờ lưu
  plain text.
- `Session` là bảng riêng (không dùng JWT) — mỗi lần đăng nhập tạo 1 dòng,
  đăng xuất xoá dòng đó. Ưu điểm: **thu hồi được ngay lập tức** (xoá user →
  session của họ tự mất theo `onDelete: Cascade`), không phải đợi token hết
  hạn như JWT.

Lệnh hay dùng:

```bash
npm run db:migrate          # tạo migration mới sau khi sửa schema.prisma (dev)
npm run db:migrate:deploy   # áp migration khi deploy (production, không tạo migration mới)
npm run db:seed             # seed lại danh mục/FAQ mặc định + admin demo (an toàn để chạy lại nhiều lần)
npm run db:studio           # mở Prisma Studio — xem/sửa DB trực tiếp qua UI
```

## Quên mật khẩu admin

Không có form "Quên mật khẩu" tự phục vụ trên web — đây là quyết định có
chủ đích (xem lịch sử trao đổi trong dự án): với quy mô 1–2 tài khoản admin,
xây cả hệ thống OTP SMS/email tốn công sức không cần thiết. Thay vào đó,
người có quyền truy cập server chạy:

```bash
npm run reset-admin-password -- --phone=admin --password=<mật khẩu mới, tối thiểu 6 ký tự>
```

Script này chỉnh thẳng vào DB, không cần đăng nhập. Nếu sau này số lượng
admin tăng lên và cần họ tự khôi phục mật khẩu mà không nhờ ai, đó là lúc
đáng cân nhắc thêm email + luồng gửi link reset.

## Phân quyền

3 vai trò: **guest** (chưa đăng nhập), **user**, **admin**.

- Guest và user: chỉ đọc (xem FAQ, tìm kiếm).
- Admin: CRUD FAQ, CRUD nhóm câu hỏi, quản lý user (thêm/xoá/đổi
  quyền/đổi mật khẩu).

**Quan trọng:** mọi kiểm tra quyền đều nằm ở API route (`src/lib/api-auth.ts`
→ `requireAdmin()`), không chỉ ở việc ẩn nút trên giao diện. Gọi thẳng API
bằng `curl` mà không đăng nhập sẽ bị từ chối (401), đăng nhập bằng tài khoản
`user` gọi API ghi dữ liệu sẽ bị từ chối (403). Đã kiểm thử trực tiếp trong
quá trình phát triển.

## API

Tất cả dưới `src/app/api/`. Đọc (`GET`) công khai; ghi (`POST/PATCH/DELETE`)
yêu cầu đăng nhập + vai trò admin (trừ đăng nhập/đăng xuất).

| Route | Method | Ghi chú |
|---|---|---|
| `/api/faqs` | GET, POST | POST cần admin |
| `/api/faqs/:id` | PATCH, DELETE | Cần admin; PATCH nhận partial body (vd chỉ `{pinned}`) |
| `/api/categories` | GET, POST | POST cần admin |
| `/api/categories/:id` | PATCH, DELETE | Cần admin; DELETE bị chặn nếu nhóm còn FAQ |
| `/api/auth/login` | POST | `{phone, password}` → set cookie session |
| `/api/auth/logout` | POST | Xoá session |
| `/api/auth/me` | GET | Trả về user hiện tại (hoặc `null`) từ cookie |
| `/api/users` | GET, POST | Cần admin |
| `/api/users/:id` | PATCH, DELETE | Cần admin; không tự đổi quyền/tự xoá chính mình |

## Webhook

Nếu set `WEBHOOK_URL`, server POST JSON `{event, timestamp, payload}` khi có
thay đổi:

`faq.created` / `faq.updated` / `faq.deleted`,
`category.created` / `category.updated` / `category.deleted`,
`user.login` / `user.created` / `user.role_changed` / `user.deleted`.

Gọi từ server (`src/lib/webhook.ts`), không lộ URL ra client. Lỗi gọi webhook
bị nuốt (không làm fail request chính).

## Cấu trúc thư mục

```
prisma/schema.prisma       Schema DB
prisma/seed.ts              Script seed (danh mục + FAQ mẫu + admin demo)
scripts/reset-admin-password.ts   Script reset mật khẩu (xem trên)
src/app/api/                API routes
src/app/(pages)             Trang: / (trang chủ), /c/[catId] (trang danh mục)
src/context/AppContext.tsx  State client-side — gọi fetch() tới API, không tự lưu dữ liệu
src/lib/auth.ts             Session cookie, hash/verify mật khẩu
src/lib/api-auth.ts         Helper requireAdmin() dùng trong API routes
src/lib/db.ts               Prisma client singleton
src/lib/webhook.ts          Gửi webhook
src/components/             UI components
```

## Deploy

Đề xuất: **Railway** (hoặc host tương đương có ổ đĩa/volume cố định) +
persistent volume gắn vào thư mục chứa file SQLite.

Lý do không dùng Vercel: filesystem của Vercel là tạm thời (serverless) —
file SQLite sẽ mất sau mỗi lần deploy. Nếu bắt buộc phải dùng Vercel hoặc
host serverless khác, cần đổi sang SQLite hosted (Turso) hoặc Postgres
(Neon/Supabase) — chỉ cần đổi `provider` + `DATABASE_URL` trong
`prisma/schema.prisma`, không phải viết lại API.

Các bước deploy (Railway hoặc VPS có Node.js):

```bash
npm install
npm run build
npm run db:migrate:deploy   # áp migration lên DB production (không tạo migration mới)
npm run db:seed             # chỉ cần chạy lần đầu, script tự bỏ qua nếu đã có dữ liệu
npm start
```

Nhớ set `DATABASE_URL` trỏ vào đường dẫn trên volume cố định (không phải
ổ đĩa tạm của container), và đổi mật khẩu admin demo ngay sau lần deploy
đầu tiên.

## Giới hạn hiện tại / việc có thể làm tiếp

- Ảnh chèn trong câu trả lời FAQ được lưu dạng base64 trực tiếp trong DB
  (giới hạn 1.5MB/ảnh). Phù hợp quy mô hiện tại; nếu dùng nhiều ảnh lớn,
  nên chuyển sang lưu file thật (S3/local disk) + lưu URL thay vì base64.
- Chưa có rate-limiting trên API (vd giới hạn số lần thử đăng nhập sai).
  Với quy mô nội bộ hiện tại rủi ro thấp, nhưng nên thêm nếu link được
  chia sẻ công khai rộng rãi.
- Chưa có test tự động (unit/e2e) — mọi kiểm thử đến nay là thủ công qua
  trình duyệt + `curl`.
