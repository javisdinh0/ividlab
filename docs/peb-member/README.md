# Chuyên mục PEB Member

Chuyên mục giới thiệu plugin **PEB Member** (gói `PEBToolsVN`) cho Tekla Structures.

| Link | Nguồn |
|---|---|
| `ividlab.com/tekla-component/` — trang chuyên mục (tab trong SPA) | `src/components/PebMemberSection.jsx` |
| `ividlab.com/tekla/peb-member/` — link gọn, tự chuyển về tab trên | `public/tekla/peb-member/index.html` |
| `ividlab.com/tekla/peb-member/<slug>.html` — từng bài viết | `public/tekla/peb-member/*.html` |

## Cấu trúc `public/tekla/peb-member/`

| File | Vai trò |
|---|---|
| `posts.json` | **Danh sách bài của chuyên mục** — tab PEB Member và mục "Bài viết khác" cuối mỗi bài đều đọc file này |
| `downloads.json` | Phiên bản plugin, gói `.tsep` theo từng bản Tekla, ghi chú "Có gì mới" — hộp Tải về đọc file này |
| `assets/article.css`, `assets/article.js` | Giao diện + hành vi dùng chung (theme, VN/EN, combobox tải về, khối tự kích hoạt, phóng to ảnh…) |
| `img/` | Ảnh PNG và GIF minh hoạ |
| `*.html` | Các bài viết (bài tổng quan: `gioi-thieu-peb-member.html`) |

Gói cài đặt nằm ở `public/fordownload/peb-member/` (chỉ giữ bản mới nhất).

## Viết bài mới

1. Chép `docs/peb-member/article-template.html` thành `public/tekla/peb-member/<slug>.html`
   (slug không dấu, nối gạch ngang, vd. `huong-dan-cai-dat-peb-member.html`). Sửa các chỗ `TODO`.
2. Ảnh/GIF để trong `public/tekla/peb-member/img/`, chèn bằng `<figure class="media">` như trong mẫu.
   Ảnh chưa có: chạy `npm run dev` sẽ thấy khung "Chưa có ảnh" ghi rõ tên file; trên site thật khung đó tự ẩn.
3. Thêm một mục vào **đầu** mảng `posts.json`:

   ```json
   {
     "id": "huong-dan-cai-dat-peb-member",
     "link": "/tekla/peb-member/huong-dan-cai-dat-peb-member.html",
     "title": { "vi": "…", "en": "…" },
     "description": { "vi": "…", "en": "…" },
     "tag": { "vi": "Hướng dẫn", "en": "Guide" },
     "date": "2026-10-01",
     "cover": "/tekla/peb-member/img/…png"
   }
   ```

   `title`/`description`/`tag` có thể là chuỗi thường nếu chỉ viết một ngôn ngữ; `cover` không bắt buộc.
   Bài có `"featured": true` được dùng làm ảnh lớn ở đầu trang chuyên mục.
4. Chỉ viết tiếng Việt: xoá khối `data-lang="en"` và bỏ `data-lang="vi"` ở khối nội dung (xem ghi chú trong mẫu).
5. `npm run optimize-media` — tạo bản `.webp` cho PNG/JPG (đổi `src` khi nhẹ hơn ≥10%) và đổi GIF trong
   `<figure class="media">` thành video `.mp4` + ảnh poster (nhẹ ~80%, chỉ phát khi cuộn tới). Ảnh gốc giữ lại
   để làm `og:image`. Chạy lại bao nhiêu lần cũng được; `-- --dry` để xem trước.
6. `npm run dev` → kiểm tra `http://localhost:5173/tekla-component/` và trang bài viết, rồi `npm run deploy`.

## Kích hoạt (active.ividlab.com)

File `downloads-*.json` có trường `activation` thì `article.js` vẽ khối kích hoạt ngay dưới hộp Tải về,
dẫn sang https://active.ividlab.com/ và bài `/tekla/component/kich-hoat.html` (anchor `#kich-hoat-web`):

```json
"activation": { "tag": "CC5", "days": 180, "free": true }
```

Khách dán Product Key vào trang, nhận Active Key. Máy chủ và quy tắc (thời hạn, gia hạn, hạn mức) nằm ở
repo A-Soft License (`Activation/WebActivation.cs`, `Program.cs`). Web chỉ cấp cho: Shear11A, CC2–CC8,
PEBToolsVN, Handrail. Không còn hướng dẫn kích hoạt qua email.

## Bài hướng dẫn tổng hợp + lịch sử phiên bản (link trong thư cấp key)

Mỗi sản phẩm cấp key qua email có **một bài hướng dẫn tổng hợp, URL cố định** (bài giới thiệu của sản phẩm), ghi
trong manifest bằng trường `"guide"` (đường dẫn bắt đầu bằng `/`). MailBot (repo A-Soft License, `MailBot/Code.gs`)
đọc trường này để đặt link trong thư cấp key và nối thêm `?lang=en`; thiếu `guide` thì bot dùng link cố định trong Code.gs.

| Tag | Bài (`guide`) | Manifest |
|---|---|---|
| SH1 | `/tekla/component/shear-cc1.html` | `downloads-shear-cc1.json` |
| CC2 | `/tekla/component/stay-hole.html` | `downloads-stay-hole.json` |
| CC3 | `/tekla/component/peb-bracket.html` | `downloads-peb-bracket.json` |
| CC4 | `/tekla/component/anti-sag-2v-cross.html` | `downloads-2v-cross.json` |
| CC5 | `/tekla/component/x-brace-stiff-to-stiff.html` | `downloads-x-brace-stiff.json` |
| CC6 | `/tekla/component/crane-surge.html` | `downloads-crane-surge.json` |
| CC7 | `/tekla/component/peb-rafter-base.html` | `downloads-peb-rafter-base.json` |
| PT1 | `/tekla/peb-member/gioi-thieu-peb-member.html` | `/tekla/peb-member/downloads.json` |

**Mỗi lần phát hành bản mới:** giữ nguyên `guide`, sửa số phiên bản ở `meta-row` đầu bài và thêm **một dòng lên đầu**
bảng "Lịch sử phiên bản" của bài đó (mục `#lich-su` bản vi và `#version-history` bản en; cột: phiên bản, ngày,
sửa lỗi/nâng cấp, link "Bài cập nhật →" nếu có bài `cap-nhat-*`). Đổi tên bài thì đổi cả `guide`.

**`?lang=en` / `?lang=vi`:** mọi trang bài (script đầu trang có `ividlab-lang`) và trang chủ SPA đọc tham số này, ghi vào
`localStorage['ividlab-lang']` như nút chuyển ngôn ngữ rồi bỏ nó khỏi URL. Trang mới phải chép nguyên script đầu trang
của một bài có sẵn.

## Video → GIF

Cần `ffmpeg` trên PATH (`winget install Gyan.FFmpeg`).

```powershell
.\scripts\video-to-gif.ps1 -In D:\rec\draw.mp4 -Out public\tekla\peb-member\img\06-draw.gif -Start 2 -Duration 15
```

Tham số hay dùng: `-Speed 1.5` (tua nhanh), `-Width 800`, `-Fps 10`, `-Colors 96` (giảm dung lượng).
Nên giữ mỗi GIF dưới ~3 MB; quay cửa sổ ở độ phân giải vừa phải (≈1280×800) thì chữ trong GIF vẫn đọc được.
GIF chỉ là file nguồn: `npm run optimize-media` đổi nó thành `.mp4` khi đăng (xem bước 5 ở trên).

## Phát hành bản plugin mới

1. Build plugin như thường lệ (`Build_All_TSEPs.ps1` trong repo PEB Tools VN) — ra đủ 6 gói
   `PEBToolsVN_{2016,2017,2018,2019,2020,2021_Higher}_v<phiên bản>.tsep` trong thư mục Publish.
2. Chép gói mới vào web và cập nhật `downloads.json` (phiên bản, tên file, dung lượng, ngày):

   ```powershell
   node scripts/update-peb-member-downloads.cjs "<thư mục PEB Tools VN Publish>"
   ```

   Mặc định lấy phiên bản cao nhất có đủ 6 gói; muốn chọn bản cụ thể thì thêm số phiên bản ở cuối.
3. Sửa tay trong `downloads.json`:
   - `notes` — mục "Có gì mới" (vi/en);
   - `tekla` — nếu thay đổi phạm vi hỗ trợ (vd. có gói cho Tekla 2025 thì thêm gói vào `packages`
     và trỏ mục `2027+` sang gói đó thay vì `null`).
4. Thêm một dòng lên đầu bảng "Lịch sử phiên bản" của `gioi-thieu-peb-member.html` (vi + en), sửa bản trong `meta-row`
   (xem mục "Bài hướng dẫn tổng hợp" ở trên).
5. Kiểm tra hộp Tải về trên `npm run dev`, rồi deploy.

Gói `2020_Under` (bản dùng chung 2017–2020 có Auto-Launcher) cố ý không đưa lên web: mỗi năm 2016–2020
đã có gói build riêng đúng Tekla Open API của năm đó.
