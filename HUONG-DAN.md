# Hướng dẫn thiệp cưới online

## 1. Sửa thông tin
Mở `index.html` bằng Notepad / VS Code, tìm khối `window.THIEP = { ... }` ở đầu file và sửa:
tên cô dâu chú rể, bố mẹ hai bên, ngày giờ lễ và tiệc (dạng `NĂM-THÁNG-NGÀY`), địa chỉ,
lịch trình, số tài khoản mừng cưới, lời chúc mẫu.
Thứ trong tuần, lịch tháng, ngày âm lịch, bản đồ, nút "Chỉ đường" và "Thêm vào lịch" **tự tính** theo ngày và địa chỉ tiệc.

## 2. Ảnh và nhạc
Ảnh nằm trong thư mục `anh/` (đã nén ~50–380 KB/ảnh, xoá thông tin EXIF/GPS):
- `phong-2.jpg` ảnh lớn đầu thiệp, `studio-7.jpg` ảnh polaroid trên thiệp mời
- `cp*`, `studio-*` các ảnh đôi trong album; `qr-chu-re.png`, `qr-co-dau.png` mã QR hộp quà
- `mo-dau/`, `qua/`, `trang-tri/`: ảnh màn mở thiệp, hộp quà và hoa lá trang trí (tạo bằng Gemini)

Muốn đổi ảnh/bộ ảnh: sửa `anhBia`, `anhCuoi`, `chanDung`, `album` trong `window.THIEP`
(tên ảnh viết không cần `anh/` và `.jpg`, ví dụ `"cp1-3"`).
Nhạc nền: thêm file `nhac/nhac-nen.mp3` (phát khi khách bấm "Mở thiệp").

## 3. Đưa lên mạng miễn phí (truy cập bằng wifi / 4G)
**Cách nhanh nhất — Netlify Drop**
1. Vào https://app.netlify.com/drop, đăng ký tài khoản miễn phí.
2. Kéo thả **cả thư mục `thiep-cuoi-minimal`** vào trang.
3. Nhận link dạng `https://ten-ngau-nhien.netlify.app` → *Site configuration → Change site name*
   để đổi thành ví dụ `https://khanh-quynhanh-wedding.netlify.app`.
4. Sửa thiệp xong: vào *Deploys* và kéo thả thư mục lần nữa.

Thiệp này đang chạy trên GitHub Pages: https://trungiot.github.io/thiep-cuoi-minimal/

## 4. Gửi thiệp có tên từng khách
Dùng một mẫu link, gửi cho ai thì sửa tên ở cuối link. Dùng dấu gạch nối `-` thay cho dấu cách:
- Khách nhà trai: `https://trungiot.github.io/thiep-cuoi-minimal/?k=Anh-Cường-và-gia-đình`
- Khách nhà gái: `https://trungiot.github.io/thiep-cuoi-minimal/?g=Cô-Lan-và-gia-đình`
- Không ghi tên: `.../` (nhà trai) hoặc `.../?g` (nhà gái) → thiệp ghi "Quý khách".

Tên hiện ở dòng "Kính gửi" trên bìa và trên tấm thiệp mời khi mở thư.
`g=` tự chuyển sang bản nhà gái (Lễ Vu Quy, giờ và địa chỉ nhà gái).

## 5. Nhận xác nhận tham dự & lời chúc vào Google Sheet
Chưa làm bước này thì lời chúc/xác nhận **chỉ lưu trên máy của khách**, hai bạn không nhận được.

1. Tạo một Google Sheet mới (ví dụ "Thiệp cưới Trung & Hường").
2. *Tiện ích mở rộng → Apps Script*, xoá code mẫu, dán toàn bộ file `google-apps-script.js`, bấm **Lưu**.
3. Ở thanh trên cùng chọn hàm **taoBang** → bấm **Chạy** → cấp quyền cho tài khoản của bạn.
   (Google sẽ cảnh báo "ứng dụng chưa được xác minh" vì đây là script của chính bạn: chọn *Nâng cao → Đi tới… → Cho phép*.)
4. *Triển khai → Tùy chọn triển khai mới → Ứng dụng web*; Thực thi bằng: **Tôi**; Ai có quyền truy cập: **Bất kỳ ai** → Triển khai.
5. Copy link kết thúc bằng `/exec`, dán vào `googleSheet: "..."` trong `index.html`, rồi đưa thiệp lên mạng lại.

Sheet gồm 3 trang:
- **Tổng hợp**: số lượt xác nhận, tổng số người sẽ đến, số lời chúc, người gửi gần nhất.
- **Xác nhận tham dự**: STT · Thời gian · Họ tên · Số người · Mời qua link (tên trong `?k=` / `?g=`) · Ghi chú của gia đình (cột để bạn tự ghi: xếp bàn, đã gọi…).
- **Lời chúc**: STT · Thời gian · Người chúc · Lời chúc · ô tích **Hiện trên thiệp** (bỏ tích để ẩn lời chúc khỏi thiệp).

Mỗi khi khách bấm Gửi trên thiệp, một dòng mới tự thêm vào. Sửa script sau này thì phải *Triển khai → Quản lý → Chỉnh sửa → Phiên bản mới* để áp dụng.

## 6. Vị trí nhà
- Vị trí tiệc: sửa `toaDo` (vĩ độ,kinh độ) và `linkMap` trong `tiec`. Ảnh nhà: `anh/nha.jpg`.
