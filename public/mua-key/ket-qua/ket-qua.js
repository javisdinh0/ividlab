import { api, MOCK, formatVnd, formatDate } from "/mua-key/api.js";

// payOS chuyen khach ve day voi ?t=<token> (do backend dat) + code, id, cancel, status, orderCode.
// Cac tham so cua payOS khong co chu ky: chi dung "cancel" de doi chu, trang thai that hoi backend.
const params = new URLSearchParams(location.search);
const token = params.get("t");
const cancelledByUser = params.get("cancel") === "true";

const POLL_MS = 3000;
const SLOW_AFTER = 40; // ~2 phut

const $ = (id) => document.getElementById(id);
const STATES = ["st-loading", "st-pending", "st-paid", "st-paid-wait", "st-underpaid", "st-cancelled", "st-error"];
let polls = 0;
let timer = null;
let order = null;

if (MOCK) $("mock-banner").hidden = false;
$("retry-btn").addEventListener("click", () => { show("st-loading"); check(); });
$("recheck-btn").addEventListener("click", () => { $("recheck-btn").hidden = true; polls = 0; check(); });
$("copy-btn").addEventListener("click", copyKey);
$("download-btn").addEventListener("click", downloadKey);

if (!token) {
  showError("Link thiếu mã đơn. Mở lại link từ trang thanh toán, hoặc tạo đơn mới.");
} else {
  check();
}

function show(id) {
  STATES.forEach((s) => { $(s).hidden = s !== id; });
}

function showError(message) {
  $("error-text").textContent = message;
  show("st-error");
}

async function check() {
  clearTimeout(timer);
  try {
    order = await api.status(token);
  } catch (err) {
    if (err.status === 404) return showError("Không tìm thấy đơn hàng. Kiểm tra lại link, hoặc tạo đơn mới.");
    // Loi mang tam thoi khi dang cho: thu lai im lang, chi bao loi khi chua tung lay duoc don.
    if (order && polls < SLOW_AFTER) { polls++; timer = setTimeout(check, POLL_MS); return; }
    return showError(err.message || "Không kết nối được máy chủ.");
  }
  render();
}

function render() {
  fillSummary();
  document.querySelectorAll("[data-email]").forEach((el) => { el.textContent = order.email || "email của bạn"; });

  switch (order.status) {
    case "PAID":
      if (order.activeKeyText) return showPaid();
      // Chua co key: issueError = cap loi, cho cap tay; con lai la backend dang cap -> hoi tiep.
      if (order.issueError) return show("st-paid-wait");
      return showPending(true);
    case "UNDERPAID":
      return show("st-underpaid");
    case "CANCELLED":
      return showCancelled(false);
    case "EXPIRED":
      return showCancelled(true);
    default: // PENDING
      // Khach bam Huy tren trang payOS: backend co the chua kip ghi CANCELLED.
      if (cancelledByUser) return showCancelled(false);
      return showPending();
  }
}

function showPending(paidIssuing = false) {
  show("st-pending");
  const resume = $("resume-btn");
  resume.hidden = paidIssuing || !order.checkoutUrl;
  if (order.checkoutUrl) resume.href = order.checkoutUrl;
  $("pending-title").textContent = paidIssuing ? "Đã nhận thanh toán" : "Đang chờ xác nhận thanh toán";
  if (paidIssuing) $("pending-text").textContent = "Đang cấp Active Key, vài giây nữa key sẽ hiện ở đây.";

  polls++;
  if (polls >= SLOW_AFTER) {
    $("pending-text").textContent = paidIssuing
      ? "Key chưa cấp xong. Bấm Kiểm tra lại sau ít phút; link này mở lại được bất cứ lúc nào."
      : "Chưa nhận được xác nhận từ ngân hàng. Nếu đã chuyển khoản, bấm Kiểm tra lại sau ít phút; link này mở lại được bất cứ lúc nào.";
    $("recheck-btn").hidden = false;
    return;
  }
  timer = setTimeout(check, POLL_MS);
}

function showCancelled(expired) {
  $("cancelled-title").textContent = expired ? "Link thanh toán đã hết hạn" : "Đã huỷ thanh toán";
  $("cancelled-text").textContent = expired
    ? "Mỗi link thanh toán dùng được 15 phút. Tạo đơn mới để lấy mã QR khác."
    : "Đơn này không bị trừ tiền. Có thể chọn gói và thanh toán lại.";
  show("st-cancelled");
}

function showPaid() {
  $("key-text").value = order.activeKeyText;
  const note = $("email-note");
  note.hidden = !order.emailSent;
  if (order.emailSent) note.textContent = `Key cũng đã được gửi về ${order.email}.`;
  show("st-paid");
}

function fillSummary() {
  const rows = [
    ["Sản phẩm", order.productLabel || order.product],
    ["Gói", order.months ? `${order.months} tháng` : ""],
    ["Số tiền", order.amount != null ? formatVnd(order.amount) : ""],
    ["Hạn dùng đến", order.expiryDate ? formatDate(order.expiryDate) : ""],
    ["Mã đơn", order.orderCode ? String(order.orderCode) : ""],
  ].filter(([, v]) => v);

  document.querySelectorAll("[data-summary]").forEach((dl) => {
    dl.replaceChildren(...rows.map(([k, v]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = v;
      row.append(dt, dd);
      return row;
    }));
  });
}

async function copyKey() {
  const btn = $("copy-btn");
  try {
    await navigator.clipboard.writeText($("key-text").value);
    btn.textContent = "Đã copy!";
  } catch {
    $("key-text").select(); // trinh duyet chan clipboard: boi den de khach tu Ctrl+C
    btn.textContent = "Bấm Ctrl+C để copy";
  }
  setTimeout(() => { btn.textContent = "Copy Active Key"; }, 1800);
}

function downloadKey() {
  const name = `ActiveKey-${(order.product || "key").replace(/[^\w-]/g, "")}-${order.orderCode || ""}.txt`;
  const blob = new Blob([order.activeKeyText.replace(/\r?\n/g, "\r\n") + "\r\n"], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
