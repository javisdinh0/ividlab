# Website không thu thập dữ liệu khách (từ 2026-12-11)

ividlab.com chỉ để đăng và cho tải sản phẩm. Khi khách đọc bài hay tải file, website **không** gửi dữ liệu
nào của khách ra dịch vụ bên ngoài. Lý do: Luật Bảo vệ dữ liệu cá nhân 91/2025 và Nghị định 356/2025
(dữ liệu theo dõi hành vi trên mạng là dữ liệu nhạy cảm; chuyển dữ liệu ra nước ngoài phải có hồ sơ).

## Đã gỡ (commit "web khong thu thap du lieu")

| Thành phần | Thay bằng |
|---|---|
| Google AdSense (`adsbygoogle.js`, `ads-inarticle.js`, `ads.txt`) | không có quảng cáo |
| Google Fonts | font tự lưu `public/fonts/` + `/fonts/fonts.css` (tạo lại: `python -I scripts/fetch-fonts.py public/fonts`) |
| `traffic-track.js`, trang `/admin/`, đếm lượt tải | không thống kê phía trình duyệt (máy chủ chỉ cộng số lượt, xem cuối trang); trang chủ hiện "Công cụ nổi bật" theo thứ tự chọn tay (`TOOLS` trong `src/components/HomeHighlights.jsx`) |
| Hộp miễn trừ trước khi tải (trước đây do `traffic-track.js` nạp) | mỗi trang nhúng thẳng `<script src="/download-consent.js" defer></script>` |
| Form `/trial/` gửi email + Product Key lên máy chủ license | trang hướng dẫn: kích hoạt qua email hoặc nhắn Zalo |
| Proxy Cloudflare (mây cam) | chuyển sang "DNS only" (mây xám) trong Cloudflare dashboard, làm tay |

Dữ liệu cũ trong Firestore project `ividlab-rficonsole` (`trafficHits`, `siteStats`) và rule tương ứng trong
`firebase/rficonsole/firestore.rules` chưa xoá; xoá là việc riêng, làm trong Firebase Console.

## Khi thêm trang hay sửa trang

- Chép `<head>` từ `docs/peb-member/article-template.html`. Không chép `<head>` của bài cũ trên nhánh chưa cập nhật.
- Không nhúng script, ảnh, video, iframe, font hay CSS từ máy chủ khác. Liên kết thường (`<a href>`) tới Zalo,
  Facebook, Tekla… thì được.
- `npm run build` chạy `scripts/check-no-tracking.cjs` ở cuối: build **thất bại** nếu `dist/` có quảng cáo, công cụ
  thống kê, Google Fonts, SDK mạng xã hội hay tài nguyên tải từ ngoài. Sửa theo thông báo rồi build lại.
- Từ 13/12/2026 website chạy trên máy chủ đặt tại Việt Nam (mức 2), không ghi nhật ký truy cập; không còn phục vụ qua
  GitHub Pages.
- Từ 14/12/2026 máy chủ đếm số lượt xem/tải theo ngày (không lưu IP, header, nhật ký thô): mã ở repo `asoft-license`,
  `selfhost/web-count/`; xem tại `admin.ividlab.com/thong-ke`.
