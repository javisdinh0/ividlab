# Giao diện Giáng sinh — nghiên cứu (14/12/2026), CHƯA gắn vào web

Bản thử: `noel-thu.js` (cách chạy ghi ở đầu file). Chỉ đã thử trên trang chủ.

| Mức | Gồm |
|---|---|
| 1. Điểm nhấn | Dây đèn dưới thanh đầu trang |
| 2. Vừa (đề xuất) | Mức 1 + tuyết rơi, tuyết phủ mép thẻ bài, cuối trang: khung nhà thép treo đèn và cây thông dạng giàn |
| 3. Đậm | Mức 2 + đổi màu nhấn sang đỏ, thêm dòng lời chúc |

## Ràng buộc đã giữ
- Không tải gì từ ngoài (build có `check-no-tracking`), hình tự vẽ.
- Không chặn bấm chuột; có nút "Tắt trang trí", nhớ bằng `localStorage` `ividlab-noel`.
- Hình động chạy cả khi máy tắt hiệu ứng chuyển động (theo cách đã chốt ở trang kích hoạt; máy VIDPC đang tắt hiệu ứng).

## Khi đưa vào thật
- SPA: một component/module trong `src/`, bật theo ngày (đề xuất 15/12 đến hết 2/1), không để người phải nhớ gỡ.
- Trang tĩnh (`public/tekla/...`, `public/tai/...`): nếu muốn có, thêm một script chung; nên chỉ dùng mức 1 để không rối bài hướng dẫn.
- active.ividlab.com (repo asoft-license, CSP chặt, tài nguyên nhúng trong binary) phải làm và publish riêng.
- Thử lại: trang các tab khác, máy yếu/điện thoại thật.
