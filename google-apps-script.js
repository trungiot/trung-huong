/**
 * THIỆP CƯỚI — LƯU XÁC NHẬN THAM DỰ & LỜI CHÚC VÀO GOOGLE SHEET
 *
 * Cách dùng (làm 1 lần, khoảng 5 phút):
 *  1. Tạo một Google Sheet mới (đặt tên tuỳ ý, ví dụ "Thiệp cưới Trung & Hường").
 *  2. Tiện ích mở rộng → Apps Script → xoá code mẫu → dán toàn bộ file này → Lưu.
 *  3. Chọn hàm "taoBang" ở thanh trên cùng → bấm Chạy → cấp quyền.
 *     Sheet sẽ có 3 trang đã trình bày sẵn: Tổng hợp, Xác nhận tham dự, Lời chúc.
 *  4. Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *       Thực thi bằng: Tôi  ·  Ai có quyền truy cập: Bất kỳ ai → Triển khai.
 *  5. Copy link "Ứng dụng web" (kết thúc bằng /exec) dán vào googleSheet trong index.html.
 *
 * Khi khách gửi trên thiệp, một dòng mới tự thêm vào trang tương ứng.
 * Lời chúc: bỏ tích ô "Hiện trên thiệp" để ẩn lời chúc đó khỏi thiệp.
 */

// ID của Google Sheet (đoạn giữa /d/ và /edit trong link). Để "" nếu dán script qua Tiện ích → Apps Script của chính Sheet.
const SHEET_ID = "1mK0GFxaJw4ushsx1sxle6OnNs4zvz9KAgPYXHh3F_5Q";
function bang_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

const TEN = { tongHop: "Tổng hợp", xacNhan: "Xác nhận tham dự", loiChuc: "Lời chúc" };
const MAU = { do: "#8e0f14", doNhat: "#fbe9e7", kem: "#fdf5e8", vang: "#e2b254", chu: "#3b1a14", trang: "#ffffff" };
const MUI_GIO = "Asia/Ho_Chi_Minh";

const COT = {
  xacNhan: ["STT", "Thời gian gửi", "Họ tên khách", "Số người", "Mời qua link", "Ghi chú của gia đình"],
  loiChuc: ["STT", "Thời gian gửi", "Người chúc", "Lời chúc", "Hiện trên thiệp"]
};

/* ---------- Tạo / làm mới bố cục (chạy tay 1 lần, cũng tự chạy khi thiếu trang) ---------- */
function taoBang() {
  const ss = bang_();
  ss.setSpreadsheetTimeZone(MUI_GIO);
  const xn = trangDuLieu_(ss, TEN.xacNhan, COT.xacNhan, [70, 150, 220, 105, 180, 260]);
  xn.getRange("B2:B").setNumberFormat("HH:mm dd/MM/yyyy");
  xn.getRange("D2:D").setNumberFormat("0").setHorizontalAlignment("center");
  xn.getRange("A2:A").setHorizontalAlignment("center");

  const lc = trangDuLieu_(ss, TEN.loiChuc, COT.loiChuc, [70, 150, 200, 460, 135]);
  lc.getRange("B2:B").setNumberFormat("HH:mm dd/MM/yyyy");
  lc.getRange("D2:D").setWrap(true).setVerticalAlignment("top");
  lc.getRange("A2:A").setHorizontalAlignment("center");
  // Ô tích "Hiện trên thiệp": chỉ đặt kiểu ô tích, không điền sẵn giá trị (tránh làm "dòng cuối" nhảy xuống cuối trang)
  const cuoi = dongCuoi_(lc), toiDa = lc.getMaxRows();
  if (toiDa > cuoi) lc.getRange(cuoi + 1, 5, toiDa - cuoi, 1).clearContent();
  lc.getRange("E2:E").setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build()).setHorizontalAlignment("center");

  taoTongHop_(ss);
  // Bỏ trang trống mặc định nếu còn
  ["Sheet1", "Trang tính1"].forEach(t => { const s = ss.getSheetByName(t); if (s && ss.getSheets().length > 1 && s.getLastRow() === 0) ss.deleteSheet(s); });
  ss.setActiveSheet(ss.getSheetByName(TEN.tongHop));
}

function trangDuLieu_(ss, ten, cot, rong) {
  let sh = ss.getSheetByName(ten) || ss.insertSheet(ten);
  sh.setTabColor(MAU.do);
  const dau = sh.getRange(1, 1, 1, cot.length);
  dau.setValues([cot]).setBackground(MAU.do).setFontColor(MAU.trang).setFontWeight("bold")
     .setFontSize(11).setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
  sh.setRowHeight(1, 36);
  sh.setFrozenRows(1);
  rong.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(1, 1, sh.getMaxRows(), cot.length).setFontFamily("Arial").setVerticalAlignment("middle");
  // Sọc xen kẽ cho dễ đọc
  sh.getBandings().forEach(b => b.remove());
  sh.getRange(1, 1, sh.getMaxRows(), cot.length)
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
    .setHeaderRowColor(MAU.do).setFirstRowColor(MAU.trang).setSecondRowColor(MAU.kem);
  if (!sh.getFilter()) sh.getRange(1, 1, sh.getMaxRows(), cot.length).createFilter();
  return sh;
}

function taoTongHop_(ss) {
  let sh = ss.getSheetByName(TEN.tongHop) || ss.insertSheet(TEN.tongHop, 0);
  ss.setActiveSheet(sh); ss.moveActiveSheet(1);
  sh.clear(); sh.setTabColor(MAU.vang); sh.setHiddenGridlines(true);
  sh.setColumnWidth(1, 24); sh.setColumnWidth(2, 260); sh.setColumnWidth(3, 160); sh.setColumnWidth(4, 24);
  const xn = `'${TEN.xacNhan}'`, lc = `'${TEN.loiChuc}'`;
  // Dấu ngăn cách đối số theo ngôn ngữ của Sheet (tiếng Việt dùng ";")
  const sep = (1.5).toLocaleString(ss.getSpreadsheetLocale().replace("_", "-")).indexOf(",") >= 0 ? ";" : ",";

  sh.getRange("B2:C2").merge().setValue("TỔNG HỢP THIỆP CƯỚI")
    .setFontSize(18).setFontWeight("bold").setFontColor(MAU.trang).setBackground(MAU.do)
    .setHorizontalAlignment("center").setVerticalAlignment("middle");
  sh.setRowHeight(2, 48);
  sh.getRange("B3:C3").merge().setFormula(`="Cập nhật lúc " & TEXT(NOW()${sep} "HH:mm dd/MM/yyyy")`)
    .setFontColor("#7a5a50").setFontStyle("italic").setHorizontalAlignment("center");

  const dong = [
    ["Lượt xác nhận tham dự", `=COUNTA(${xn}!C2:C)`],
    ["Tổng số người sẽ đến", `=SUM(${xn}!D2:D)`],
    ["Số lời chúc nhận được", `=COUNTA(${lc}!C2:C)`],
    ["Lời chúc đang hiện trên thiệp", `=COUNTIF(${lc}!E2:E${sep} TRUE)`],
    ["Xác nhận gần nhất", `=IF(COUNTA(${xn}!C2:C)=0${sep} "—"${sep} INDEX(${xn}!C2:C${sep} COUNTA(${xn}!C2:C)))`],
    ["Lời chúc gần nhất từ", `=IF(COUNTA(${lc}!C2:C)=0${sep} "—"${sep} INDEX(${lc}!C2:C${sep} COUNTA(${lc}!C2:C)))`]
  ];
  dong.forEach(([nhan, ct], i) => {
    const r = 5 + i;
    sh.getRange(r, 2).setValue(nhan).setFontSize(12).setFontColor(MAU.chu);
    sh.getRange(r, 3).setFormula(ct).setFontSize(i < 4 ? 20 : 12).setFontWeight("bold")
      .setFontColor(MAU.do).setHorizontalAlignment("right");
    sh.getRange(r, 2, 1, 2).setBackground(i % 2 ? MAU.kem : MAU.trang)
      .setBorder(false, false, true, false, false, false, "#ecd8cb", SpreadsheetApp.BorderStyle.SOLID);
    sh.setRowHeight(r, 40);
  });
  sh.getRange("B5:C10").setBorder(true, true, true, true, null, null, MAU.vang, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  sh.getRange("B12:C12").merge()
    .setValue("Mẹo: bỏ tích \"Hiện trên thiệp\" ở trang Lời chúc để ẩn một lời chúc. Cột \"Ghi chú của gia đình\" dùng để ghi riêng (xếp bàn, đã gọi điện…).")
    .setWrap(true).setFontColor("#7a5a50").setFontSize(10);
  sh.setRowHeight(12, 44);
}

/* Dòng cuối cùng có tên người gửi (cột C) */
function dongCuoi_(sh) {
  const v = sh.getRange(1, 3, sh.getMaxRows(), 1).getValues();
  for (let i = v.length - 1; i >= 0; i--) if (v[i][0] !== "") return i + 1;
  return 1;
}
function ghiDong_(sh, giaTri) {
  const r = dongCuoi_(sh) + 1;
  if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
  sh.getRange(r, 1, 1, giaTri.length + 1).setValues([[r - 1].concat(giaTri)]);
  return r;
}

/* ---------- Nhận dữ liệu từ thiệp ---------- */
function doPost(e) {
  const khoa = LockService.getScriptLock();
  khoa.waitLock(20000);
  try {
    const ss = bang_();
    if (!ss.getSheetByName(TEN.xacNhan) || !ss.getSheetByName(TEN.loiChuc) || !ss.getSheetByName(TEN.tongHop)) taoBang();
    const d = JSON.parse(e.postData.contents || "{}");
    const cat = (s, n) => String(s == null ? "" : s).replace(/^[=+\-@]/, "'$&").slice(0, n || 200);
    const bayGio = new Date();

    if (d.loai === "xacnhan") {
      const so = Math.min(Math.max(parseInt(d.soNguoi, 10) || 1, 1), 50);
      ghiDong_(ss.getSheetByName(TEN.xacNhan), [bayGio, cat(d.ten, 80), so, cat(d.link, 80), ""]);
    } else if (d.loai === "loichuc") {
      ghiDong_(ss.getSheetByName(TEN.loiChuc), [bayGio, cat(d.ten, 80), cat(d.loi, 600), true]);
    }
    return traVe_({ ok: true });
  } catch (err) {
    return traVe_({ ok: false, loi: String(err) });
  } finally {
    khoa.releaseLock();
  }
}

/* ---------- Thiệp lấy danh sách lời chúc để hiện cho mọi người ---------- */
function doGet() {
  const sh = bang_().getSheetByName(TEN.loiChuc);
  const cuoi = sh ? dongCuoi_(sh) : 1;
  if (cuoi < 2) return traVe_([]);
  const rows = sh.getRange(2, 1, cuoi - 1, 5).getValues()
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
