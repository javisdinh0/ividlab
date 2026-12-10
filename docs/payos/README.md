# Mua Active Key qua payOS

Ghi 2026-12-05. Trạng thái:

> **2026-12-10: người dùng chọn không bán key qua website.** Đã gỡ `public/mua-key/` khỏi site
> (để website không có chức năng đặt hàng trực tuyến, không phải thông báo theo Nghị định 248/2026/NĐ-CP).
> Mã trang vẫn còn trong lịch sử git, commit `b4c6f8d`: khôi phục bằng `git checkout b4c6f8d -- public/mua-key`
> và thêm lại 3 file `/mua-key/...` vào `ASSETS` của `scripts/stamp-assets.cjs`. Mở lại thì phải thông báo website trước.

| Phần | Ở đâu | Trạng thái |
|---|---|---|
| Trang mua + trang kết quả | repo này, `public/mua-key/`, nhánh `feat/payos-mua-key` | đã gỡ khỏi site 2026-12-10 (xem ghi chú trên) |
| Backend | repo `vid84/asoft-license` (`A-Soft License\ASoft.LicenseTool.Api`), nhánh `feat/payos-payment` | xong, build đạt, chưa commit/deploy |
| Tài khoản payOS | my.payos.vn | **chưa có** — người dùng tự đăng ký |
| Thư gửi key (MailBot) | `A-Soft License\MailBot` | giai đoạn 2, chưa làm |

Repo này public: file này không chứa và không được chứa khoá payOS.

## Phạm vi đã chốt

| Mục | Giá trị |
|---|---|
| Sản phẩm bán | Shear (CC1) — backend `Shear11A`, Product Key `SH1-…`; PEB Bracket (CC3) — backend `CC3`, Product Key `CC3-…` |
| Gói | 3 / 6 / 12 tháng, mỗi gói một giá |
| Giá giai đoạn thử | 2.000 đ mọi gói — bảng `PaidPlansByProduct` trong `Program.cs` backend, đổi giá phải deploy lại backend |
| Key | Gắn một máy (Product Key) như hiện nay; mua khi còn hạn thì cộng nối tiếp |

## Luồng

```
ividlab.com/mua-key/            license.ividlab.com (Cloud Run)              payOS
  GET /api/payment/plans  ───►  bảng PaidPlansByProduct
  POST /api/payment/create ──►  kiểm Product Key, tạo paymentOrders/{orderCode}
                                POST /v2/payment-requests  ─────────────────►  checkoutUrl
  ◄── { checkoutUrl }
  chuyển sang checkoutUrl  ─────────────────────────────────────────────────►  khách quét QR, chuyển khoản
                                POST /api/payment/payos-webhook  ◄──────────  báo đã nhận tiền
                                kiểm chữ ký, ký license "paid"
ividlab.com/mua-key/ket-qua/?t=<token>  ◄──  payOS chuyển khách về returnUrl
  GET /api/payment/status?t= (3 s/lần) ►  PAID + activeKeyText
```

Webhook là nguồn chính. `status` tự hỏi lại payOS khi đơn còn PENDING (tối đa 1 lần/10 s), và tự cấp
lại key nếu lần cấp trước lỗi/dở dang (sau 30 s), nên trang kết quả vẫn ra key khi webhook trễ hoặc lỡ.

## API backend (đã làm)

Lỗi trả `{ "error": "<câu tiếng Việt>" }`, trang hiện nguyên câu. CORS chỉ cho `https://ividlab.com`
(chạy trang ở localhost thì gọi API thật bị chặn — dùng `?mock=1`). Không cần đăng nhập.

| Endpoint | Ghi chú |
|---|---|
| `GET /api/payment/plans` | `{ enabled, products: [{ product, label, prefix, plans: [{ id, months, amount }] }] }`. `enabled` = backend có đủ 3 khoá payOS. Giới hạn 60/phút/IP. |
| `POST /api/payment/create` | Vào `{ productKeyRaw, email, planId }`. Chỉ nhận key có tag của sản phẩm trong bảng; giá lấy từ bảng, không từ request. Ra `{ orderCode, checkoutUrl, resultUrl }`. Giới hạn 10 đơn/15 phút/IP. |
| `POST /api/payment/payos-webhook` | Kiểm chữ ký → ghi nhận tiền → cấp key. Đơn không tồn tại (webhook mẫu `orderCode` 123 khi lưu URL) vẫn trả 200. Chữ ký sai → 400. |
| `GET /api/payment/status?t=` | `{ status, orderCode, product, productLabel, months, amount, email, checkoutUrl, activeKeyText, expiryDate, issueError, emailSent }`. `Cache-Control: no-store`. |

`status`: `PENDING | PAID | UNDERPAID | CANCELLED | EXPIRED`. `PAID` chưa có `activeKeyText`:
`issueError=false` là đang cấp (trang hỏi tiếp), `true` là cấp lỗi (trang báo sẽ cấp tay).

Chi tiết cài đặt:

- Đơn: collection `paymentOrders`, ID = `orderCode` (ngẫu nhiên 9 chữ số). `token` 32 byte
  base64url nằm trong link trang kết quả.
- payOS: `description` = `CC1 12T` (≤ 9 ký tự), link hết hạn sau 15 phút,
  `returnUrl` = `cancelUrl` = `https://ividlab.com/mua-key/ket-qua/?t=<token>` (đổi bằng
  `PayOS__ResultUrl`).
- Chữ ký: `PayOs.cs`, theo SDK .NET chính thức (`payOSHQ/payos-lib-dotnet`). Đã khớp mẫu chữ ký
  webhook trong tài liệu payOS (`412e915d…`).
- Ghi nhận tiền trong transaction: đơn đã `PAID`/`UNDERPAID` thì bỏ qua (webhook lặp). Tiền thiếu →
  `UNDERPAID`, không cấp. Đơn đã huỷ/hết hạn mà vẫn nhận tiền → vẫn `PAID`.
- License: ID cố định `paid-<orderCode>` (cấp song song/cấp lại chỉ ra một key), `IssuanceType
  "paid"`, `UserName` = email, `IssuedByEmail "(payOS)"`, Notes `[payOS #<orderCode>] <n> thang, <giá> d`.
  Dashboard hiện cột Type = `paid`.
- Hạn: `base = max(hôm nay, hạn xa nhất của license còn hạn cùng máy + sản phẩm, không tính trial,
  Internal/QA/vĩnh viễn và bản đã chuyển máy)`; `hạn = base + n tháng`, tối đa 3650 ngày.

## Cấu hình và deploy (người dùng tự làm — không ghi khoá vào repo nào)

1. Đăng ký my.payos.vn, xác thực, liên kết tài khoản ngân hàng, tạo **kênh thanh toán** → lấy
   Client ID, API Key, Checksum Key.
2. Tạo 3 secret trong project `asoft-license` (gõ khoá từ bàn phím/clipboard, không lưu ra file):
   `payos-client-id`, `payos-api-key`, `payos-checksum-key`. Cấp quyền đọc cho service account của
   Cloud Run như các secret `license-privatekey-*`.
3. Deploy backend từ bản sạch (xem README backend), rồi gắn secret:
   `gcloud run services update asoft-license-api --region asia-southeast1 --update-secrets PayOS__ClientId=payos-client-id:latest,PayOS__ApiKey=payos-api-key:latest,PayOS__ChecksumKey=payos-checksum-key:latest`
4. Kiểm `https://license.ividlab.com/api/payment/plans` ra `"enabled": true`.
5. Trên my.payos.vn, đặt webhook của kênh: `https://license.ividlab.com/api/payment/payos-webhook`
   (payOS gửi webhook mẫu, backend trả 200 là lưu được).
6. Deploy web (`npm run deploy`). Trang vẫn `noindex` và chưa có link nào trỏ tới — mở thẳng
   `https://ividlab.com/mua-key/` để thử.

## Chạy thử

1. Không cần backend: `npm run dev`, mở `http://localhost:5173/mua-key/index.html?mock=1` (Vite dev
   không tự trả `index.html` của thư mục trong `public/`). `mock=1` chỉ có tác dụng trên localhost:
   giả lập plans/create/status (2 lần PENDING → PAID đang cấp key → PAID có key). Đã chạy 2026-12-05:
   tạo đơn → chờ → đang cấp → ra key; huỷ; key sai sản phẩm; máy chủ chưa có (báo chưa mở bán);
   điện thoại; nền tối.
2. Backend đã kiểm 2026-12-05: build không lỗi/cảnh báo; chữ ký webhook khớp mẫu tài liệu payOS; request
   tạo link (trường, header, chữ ký) và đọc trạng thái kiểm bằng HTTP giả. **Chưa chạy với Firestore
   và payOS thật** (máy không có emulator, chưa có tài khoản payOS).
3. Thật (sau bước cấu hình): giá 2.000 đ, dán Product Key thật của CC1 và CC3, trả bằng app ngân hàng,
   kiểm trang kết quả ra key, dán vào tab License → Activate. Thử thêm: huỷ trên trang payOS; để quá
   15 phút; mua lần hai khi còn hạn (hạn phải cộng nối tiếp); xoá webhook trên my.payos.vn rồi mua
   (trang kết quả vẫn ra key nhờ hỏi lại payOS); xem Dashboard có dòng `paid`.

## Việc còn lại

- Mở bán: bỏ `<meta name="robots" content="noindex">` ở `public/mua-key/index.html` (trang kết quả
  giữ noindex); thêm nút "Mua key" ở bài Shear (CC1), PEB Bracket (CC3), `kich-hoat-qua-email.html`
  và thẻ sản phẩm trên `/tekla-component/`; đổi giá thật trong `PaidPlansByProduct`.
- Cập nhật **bài master** của CC1 và CC3 (trường `guide` trong `downloads-shear-cc1.json`,
  `downloads-peb-bracket.json`): mục mua key.
- Giai đoạn 2 — gửi key qua thư: MailBot (đã gửi từ ividlab.com@gmail.com kèm link bài `guide`) lấy
  các đơn `PAID` đã có key mà `EmailSent=false` qua một endpoint dùng mã bí mật như `trial-mail`,
  gửi xong đặt `EmailSent=true`. Hiện trang kết quả hiện key ngay và link `?t=` xem lại được.

## Ghi chú trang

- File: `public/mua-key/index.html` + `mua-key.js`, `public/mua-key/ket-qua/index.html` +
  `ket-qua.js`, dùng chung `style.css` và `api.js` (địa chỉ backend, giả lập).
- `scripts/stamp-assets.cjs` gắn `?v=` cho `style.css`, `mua-key.js`, `ket-qua.js`. `api.js` nạp bằng
  `import` nên không được gắn: sửa `api.js` thì Cloudflare có thể trả bản cũ tới 4 giờ.
- Trang kết quả không gắn `/traffic-track.js` vì script này ghi cả query string, tức là token đơn.
- Trang nhớ đơn vừa tạo trong `localStorage` `ividlab-last-order` (24 giờ) để khách đóng tab payOS
  vẫn quay lại được trang kết quả.
