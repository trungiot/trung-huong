/**
 * THIỆP CƯỚI TRUNG & HƯỜNG — NỐI THIỆP VỚI GOOGLE SHEET "wedding_gaube&gaubeo"
 *
 * Việc script làm:
 *  - Khách bấm "Đồng ý tham dự" trên thiệp → tìm đúng người trong trang "Danh_Sach_Khach_Moi"
 *    (theo tên ghi trong link thiệp, ví dụ ?g=C-Lan → "C Lan") và đổi cột "Xác nhận (RSVP)" thành "Tham dự".
 *    Không tìm thấy tên thì tự thêm người đó vào dòng trống đầu tiên của danh sách.
 *    Mọi lượt xác nhận đều được ghi thêm vào trang "Xac_Nhan_Tu_Thiep" để đối chiếu.
 *  - Khách gửi lời chúc → lưu vào trang "Loi_Chuc" (tự tạo nếu chưa có) và hiện lại trên thiệp.
 *
 * Cài đặt (làm 1 lần):
 *  1. File đang là Excel (.xlsx) nên chưa gắn script được: mở file → Tệp → Lưu dưới dạng Google Trang tính.
 *     Từ giờ dùng file Google Trang tính mới này.
 *  2. Trong file mới: Tiện ích mở rộng → Apps Script → xoá code mẫu → dán toàn bộ file này → Lưu.
 *  3. Chọn hàm "taoBang" ở thanh trên cùng → Chạy → cấp quyền (Nâng cao → Đi tới… → Cho phép).
 *  4. Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *       Thực thi bằng: Tôi  ·  Ai có quyền truy cập: Bất kỳ ai → Triển khai.
 *  5. Copy link "Ứng dụng web" (kết thúc bằng /exec) gửi lại để dán vào googleSheet trong index.html.
 *
 * Gửi thiệp: tên trong link nên viết giống cột "Họ và tên khách mời", dấu cách thay bằng dấu gạch nối.
 *   Ví dụ khách "C Lan" (nhà gái)  → https://trungiot.github.io/trung-huong/?g=C-Lan
 *         khách "Anh Tú" (nhà trai) → https://trungiot.github.io/trung-huong/?k=Anh-Tú
 */

// ID của file Google Trang tính "wedding_gaube&gaubeo" (đoạn giữa /d/ và /edit). Để "" nếu dán script qua Tiện ích → Apps Script của chính file.
const SHEET_ID = "1tPxcAQmIf6iz0TfQKTXiVgShQsWKfEmnZ9QaLc79eM4";
function bang_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

const TEN = { ds: "Danh_Sach_Khach_Moi", loiChuc: "Loi_Chuc", nhatKy: "Xac_Nhan_Tu_Thiep" };
const COT_DS = { ten: "Họ và tên khách mời", rsvp: "Xác nhận (RSVP)", suKien: "Sự kiện tham dự", phia: "Phía mời", thiep: "Tình trạng thiệp", ghiChu: "Ghi chú", stt: "STT" };
const MUI_GIO = "Asia/Ho_Chi_Minh";
const MAU = { nau: "#7c6a60", kem: "#f8f2ea", trang: "#ffffff" };

/* ---------- Chạy tay 1 lần: tạo trang Lời chúc và Nhật ký xác nhận ---------- */
function taoBang() {
  const ss = bang_();
  ss.setSpreadsheetTimeZone(MUI_GIO);
  const lc = trang_(ss, TEN.loiChuc, ["STT", "Thời gian gửi", "Người chúc", "Lời chúc", "Hiện trên thiệp", "Mời qua link"], [60, 150, 200, 460, 120, 200]);
  lc.getRange("B2:B").setNumberFormat("HH:mm dd/MM/yyyy");
  lc.getRange("D2:D").setWrap(true).setVerticalAlignment("top");
  lc.getRange("E2:E").setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build()).setHorizontalAlignment("center");
  const nk = trang_(ss, TEN.nhatKy, ["STT", "Thời gian", "Tên trong link", "Bên", "Kết quả"], [60, 150, 220, 90, 360]);
  nk.getRange("B2:B").setNumberFormat("HH:mm dd/MM/yyyy");
  if (!ss.getSheetByName(TEN.ds)) throw new Error('Không thấy trang "' + TEN.ds + '"');
}

function trang_(ss, ten, cot, rong) {
  let sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, 1, cot.length).setValues([cot]).setBackground(MAU.nau).setFontColor(MAU.trang)
      .setFontWeight("bold").setHorizontalAlignment("center").setVerticalAlignment("middle");
    sh.setFrozenRows(1); sh.setRowHeight(1, 32);
    rong.forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.setTabColor(MAU.nau);
  }
  return sh;
}

/* ---------- So khớp tên: bỏ dấu, chữ thường, gộp dấu cách ---------- */
function chuan_(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/* Đọc trang danh sách: tìm dòng tiêu đề (có ô "Họ và tên khách mời") và vị trí các cột */
function docDs_(sh) {
  const v = sh.getDataRange().getValues();
  for (let r = 0; r < Math.min(v.length, 30); r++) {
    const dong = v[r].map(x => String(x).trim());
    const iTen = dong.indexOf(COT_DS.ten);
    if (iTen >= 0) {
      const tim = t => dong.findIndex(x => chuan_(x) === chuan_(t));
      return { v, dau: r, ten: iTen, rsvp: tim(COT_DS.rsvp), suKien: tim(COT_DS.suKien), phia: tim(COT_DS.phia),
               thiep: tim(COT_DS.thiep), ghiChu: tim(COT_DS.ghiChu), stt: tim(COT_DS.stt) >= 0 ? tim(COT_DS.stt) : 0 };
    }
  }
  throw new Error('Không thấy cột "' + COT_DS.ten + '" trong trang ' + TEN.ds);
}

/* Đánh dấu "Tham dự" cho khách; trả về mô tả kết quả */
function danhDau_(ss, tenLink, benGai) {
  const sh = ss.getSheetByName(TEN.ds);
  const ds = docDs_(sh), k = chuan_(tenLink);
  if (!k) return "Không có tên trong link, chưa đánh dấu";
  const ben = benGai ? "nha gai" : "nha trai";
  const ung = [];  // các dòng có thể khớp: [chỉ số dòng, độ khớp]
  for (let r = ds.dau + 1; r < ds.v.length; r++) {
    const t = chuan_(ds.v[r][ds.ten]);
    if (!t) continue;
    let diem = 0;
    if (t === k) diem = 100;
    else if (k.startsWith(t + " ")) diem = 50 + t.length;   // link "C Lan va gia dinh" khớp với "C Lan"
    if (!diem) continue;
    if (ds.suKien >= 0 && chuan_(ds.v[r][ds.suKien]).indexOf(ben) >= 0) diem += 5;
    if (ds.rsvp >= 0 && chuan_(ds.v[r][ds.rsvp]) !== "tham du") diem += 1;
    ung.push([r, diem]);
  }
  let r;
  if (ung.length) {
    ung.sort((a, b) => b[1] - a[1]);
    r = ung[0][0];
  } else {
    // Không có trong danh sách: điền vào dòng trống đầu tiên (giữ STT có sẵn), hết dòng trống thì thêm dòng mới
    r = -1;
    for (let i = ds.dau + 1; i < ds.v.length; i++) if (!String(ds.v[i][ds.ten]).trim()) { r = i; break; }
    if (r < 0) { r = ds.v.length; sh.getRange(r + 1, ds.stt + 1).setValue(r - ds.dau); }
    sh.getRange(r + 1, ds.ten + 1).setValue(tenLink);
    if (ds.suKien >= 0) sh.getRange(r + 1, ds.suKien + 1).setValue(benGai ? "Tiệc cưới Nhà gái" : "Tiệc cưới Nhà trai");
    if (ds.phia >= 0) sh.getRange(r + 1, ds.phia + 1).setValue(benGai ? "Nhà gái" : "Nhà trai");
    if (ds.ghiChu >= 0) sh.getRange(r + 1, ds.ghiChu + 1).setValue("Tự thêm khi xác nhận qua thiệp");
  }
  if (ds.rsvp >= 0) sh.getRange(r + 1, ds.rsvp + 1).setValue("Tham dự");
  if (ds.thiep >= 0 && chuan_(sh.getRange(r + 1, ds.thiep + 1).getValue()) !== "da gui") sh.getRange(r + 1, ds.thiep + 1).setValue("Đã gửi");
  const tenSheet = sh.getRange(r + 1, ds.ten + 1).getValue();
  return (ung.length ? "Đã đánh dấu Tham dự: " : "Không có trong danh sách, đã thêm mới: ") + tenSheet + " (dòng " + (r + 1) + ")";
}

function ghiCuoi_(sh, giaTri) {
  const v = sh.getRange(1, 3, Math.max(sh.getLastRow(), 1), 1).getValues();
  let cuoi = 1;
  for (let i = v.length - 1; i >= 0; i--) if (v[i][0] !== "") { cuoi = i + 1; break; }
  sh.getRange(cuoi + 1, 1, 1, giaTri.length + 1).setValues([[cuoi].concat(giaTri)]);
}

/* ---------- Nhận dữ liệu từ thiệp ---------- */
function doPost(e) {
  const khoa = LockService.getScriptLock();
  khoa.waitLock(20000);
  try {
    const ss = bang_();
    if (!ss.getSheetByName(TEN.loiChuc) || !ss.getSheetByName(TEN.nhatKy)) taoBang();
    const d = JSON.parse(e.postData.contents || "{}");
    const cat = (s, n) => String(s == null ? "" : s).replace(/^[=+\-@]/, "'$&").slice(0, n || 200);
    const benGai = d.ben === "gai";
    const bayGio = new Date();

    if (d.loai === "xacnhan") {
      const ten = cat(d.khach || d.ten, 80);
      const kq = danhDau_(ss, ten, benGai);
      ghiCuoi_(ss.getSheetByName(TEN.nhatKy), [bayGio, ten, benGai ? "Nhà gái" : "Nhà trai", kq]);
      return traVe_({ ok: true, kq: kq });
    }
    if (d.loai === "loichuc") {
      ghiCuoi_(ss.getSheetByName(TEN.loiChuc), [bayGio, cat(d.ten, 80), cat(d.loi, 600), true, cat(d.link, 80)]);
      return traVe_({ ok: true });
    }
    return traVe_({ ok: false, loi: "loai không hợp lệ" });
  } catch (err) {
    return traVe_({ ok: false, loi: String(err) });
  } finally {
    khoa.releaseLock();
  }
}

/* ---------- Thiệp lấy danh sách lời chúc để hiện cho mọi người ---------- */
function doGet() {
  const sh = bang_().getSheetByName(TEN.loiChuc);
  if (!sh || sh.getLastRow() < 2) return traVe_([]);
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues()
    .filter(r => r[2] && r[4] === true)
    .map(r => ({
      luc: r[1] instanceof Date ? Utilities.formatDate(r[1], MUI_GIO, "HH:mm dd/MM/yyyy") : String(r[1]),
      ten: String(r[2]), loi: String(r[3])
    }));
  return traVe_(rows.slice(-200));
}

function traVe_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
