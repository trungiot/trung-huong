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
2. Kéo thả **cả thư mục thiệp** vào trang.
3. Nhận link dạng `https://ten-ngau-nhien.netlify.app` → *Site configuration → Change site name*
   để đổi thành ví dụ `https://khanh-quynhanh-wedding.netlify.app`.
4. Sửa thiệp xong: vào *Deploys* và kéo thả thư mục lần nữa.

Thiệp này đang chạy trên GitHub Pages: https://trungiot.github.io/trung-huong/

## 4. Gửi thiệp có tên từng khách
Dùng một mẫu link, gửi cho ai thì sửa tên ở cuối link. Dùng dấu gạch nối `-` thay cho dấu cách:
- Khách nhà trai: `https://trungiot.github.io/trung-huong/?k=Anh-Cường-và-gia-đình`
- Khách nhà gái: `https://trungiot.github.io/trung-huong/?g=Cô-Lan-và-gia-đình`
- Không ghi tên: `.../` (nhà trai) hoặc `.../?g` (nhà gái) → thiệp ghi "Quý khách".

Tên hiện ở dòng "Kính gửi" trên bìa và trên tấm thiệp mời khi mở thư.
`g=` tự chuyển sang bản nhà gái (Lễ Vu Quy, giờ và địa chỉ nhà gái).

## 5. Xác nhận tham dự & lời chúc vào Google Sheet
Thiệp gửi về file Google Trang tính "wedding_gaube&gaubeo":
https://docs.google.com/spreadsheets/d/1tPxcAQmIf6iz0TfQKTXiVgShQsWKfEmnZ9QaLc79eM4/edit

- Khách bấm **Đồng ý tham dự** → trang `Danh_Sach_Khach_Moi`: cột "Xác nhận (RSVP)" của đúng người
  (theo tên trong link `?k=` / `?g=`) đổi thành **Tham dự**, cột "Tình trạng thiệp" thành "Đã gửi".
  Tên không có trong danh sách thì được thêm vào dòng trống đầu tiên.
- Mọi lượt xác nhận được ghi thêm vào trang `Xac_Nhan_Tu_Thiep` để đối chiếu.
- Lời chúc lưu ở trang `Loi_Chuc`; bỏ tích "Hiện trên thiệp" để ẩn một lời chúc.

Script nằm trong dự án Apps Script của tài khoản trungnt.iot (code trong `google-apps-script.js`).
Sửa script xong phải *Triển khai → Quản lý các tùy chọn triển khai → Chỉnh sửa → Phiên bản mới* để áp dụng.

## 6. Vị trí nhà
- Vị trí tiệc: sửa `toaDo` (vĩ độ,kinh độ) và `linkMap` trong `tiec`. Ảnh nhà: `anh/nha.jpg`.
