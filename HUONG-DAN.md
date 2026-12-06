# ATRA GEMS – Hướng dẫn đưa website lên mạng (khoảng 30 phút)

Bạn cần 3 tài khoản miễn phí: GitHub, Supabase, Vercel. Chỉ bạn mới đăng nhập được, nên các bước dưới đây bạn tự bấm.
**Không bao giờ** dán khoá `service_role` hay mật khẩu vào đâu cả. Chỉ dùng khoá công khai (anon/publishable).

## Bước 1 – GitHub (lưu mã nguồn)
1. Vào github.com → Sign up. 2. Nút **New repository** → đặt tên `atra-gems` → **Create**.
3. Giải nén file zip này, rồi trên trang repo bấm **uploading an existing file** → kéo thả TOÀN BỘ thư mục/tệp vào → **Commit changes**.

## Bước 2 – Supabase (dữ liệu, ảnh, đăng nhập)
1. supabase.com → Sign up → **New project** (đặt mật khẩu database, ghi lại; chọn vùng Singapore).
2. Menu **SQL Editor** → New query → dán nội dung `supabase/01_schema.sql` → **Run**. Rồi dán `supabase/02_seed.sql` → **Run**.
3. Menu **Authentication → Users → Add user → Create new user**: nhập email + mật khẩu của bạn (tick Auto Confirm).
4. **Authentication → Sign In / Providers**: tắt **Allow new users to sign up** (để người lạ không tự đăng ký).
5. SQL Editor, chạy dòng này (thay email đúng email bước 3):
   `insert into public.admins (email) values ('email-cua-ban@gmail.com');`
6. Lấy khoá: **Project Settings → API**: copy **Project URL** và khoá **anon public** (hoặc *publishable*).

## Bước 3 – Vercel (đưa lên mạng)
1. vercel.com → Sign up bằng GitHub → **Add New → Project** → chọn repo `atra-gems` → Import.
2. Mở **Environment Variables**, thêm 2 biến (xem `.env.example`):
   `SUPABASE_URL` = Project URL, `SUPABASE_ANON_KEY` = khoá anon.
3. **Deploy**. Xong sẽ có link dạng `https://atra-gems.vercel.app` (nếu tên bị trùng, đổi ở Settings → Domains, ví dụ `atragems-studio`).
4. Nếu sau này đổi biến môi trường: Deployments → **Redeploy**.

## Dùng hằng ngày
- Khách vào: `https://<tên-của-bạn>.vercel.app`. Bạn vào quản trị: thêm `/admin`, đăng nhập bằng email ở Bước 2.
- **Thêm sản phẩm**: + Tải sản phẩm mới → chọn ảnh → tên, nhóm, kích thước (mm) → Lưu.
- **Thay ảnh / sửa tên / xoá**: bấm vào thẻ sản phẩm. **Ẩn/Hiện**: nút trên thẻ (ẩn không xoá).
- **Dây vòng tay**: tab "Dây vòng tay" để đổi tên, đổi ảnh đại diện.
- Không cần sửa code hay deploy lại. Khách thấy thay đổi khi tải lại trang.
- Ảnh hạt nên vuông, cắt sát viền, PNG nền trong suốt. Ảnh tự thu nhỏ còn tối đa 900px để tiết kiệm dung lượng.

## Giới hạn gói miễn phí
Supabase Free: ~1 GB ảnh, và dự án bị tạm dừng nếu 1 tuần không có truy cập (vào dashboard bấm Restore). Vercel Hobby: dùng cho mục đích cá nhân/không thương mại; nếu bán hàng chính thức, xem điều khoản gói Pro.

## Lưu ý kỹ thuật
- Chưa đặt SUPABASE_*: web vẫn chạy bằng dữ liệu mẫu trong `products.json`.
- Thêm kiểu dây mới: thêm một hàm vào bảng `CORD` trong `app.js` và một dòng vào bảng `cords`.
