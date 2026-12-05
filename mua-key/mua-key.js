import { api, MOCK, formatVnd } from "/mua-key/api.js";

const $ = (id) => document.getElementById(id);
const form = $("buy-form");
const keyEl = $("product-key");
const hintEl = $("product-hint");
const plansEl = $("plans");
const emailEl = $("email");
const totalEl = $("total");
const submitBtn = $("submit-btn");
const errEl = $("form-err");

const LAST_ORDER = "ividlab-last-order";
const DEFAULT_HINT = hintEl.innerHTML;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let config = null; // { enabled, products: [{ product, label, prefix, plans: [{ id, months, amount }] }] }
let product = null; // san pham doan tu Product Key
let submitting = false;

if (MOCK) $("mock-banner").hidden = false;
showLastOrder();
loadPlans();

async function loadPlans() {
  try {
    config = await api.plans();
  } catch {
    return closeShop("Chức năng mua key chưa mở hoặc máy chủ đang bận. Thử lại sau ít phút, hoặc nhắn trong nhóm Zalo người dùng.");
  }
  if (!config?.enabled || !config.products?.length) {
    return closeShop("Tạm ngừng bán key qua trang này. Liên hệ nhóm Zalo người dùng để mua.");
  }
  onKeyChange();
}

function closeShop(message) {
  $("closed").textContent = message;
  $("closed").hidden = false;
  form.querySelectorAll("textarea, input, button").forEach((el) => { el.disabled = true; });
}

function detectProduct(raw) {
  const key = raw.trim().toUpperCase();
  if (!key || !config) return null;
  return config.products.find((p) => key.startsWith(p.prefix.toUpperCase())) || false;
}

function onKeyChange() {
  const detected = detectProduct(keyEl.value);
  const changed = (detected || null)?.product !== product?.product;
  product = detected || null;

  if (detected === null) {
    hintEl.className = "hint";
    hintEl.innerHTML = DEFAULT_HINT;
  } else if (detected === false) {
    hintEl.className = "hint err";
    hintEl.textContent = "Product Key này không thuộc sản phẩm bán trên trang. Kiểm tra đã chép đúng tab License của Shear (CC1) hoặc PEB Bracket (CC3).";
  } else {
    hintEl.className = "hint ok";
    hintEl.textContent = `✓ ${detected.label}`;
  }
  if (changed) renderPlans();
  update();
}

function renderPlans() {
  if (!product) {
    plansEl.innerHTML = '<div class="plan-empty">Dán Product Key để xem các gói.</div>';
    return;
  }
  const grid = document.createElement("div");
  grid.className = "plan-grid";
  product.plans.forEach((plan, i) => {
    const label = document.createElement("label");
    label.className = "plan";
    label.innerHTML = `
      <input type="radio" name="plan" value="${plan.id}">
      <span class="plan-body">
        <span class="plan-months">${plan.months} tháng</span>
        <span class="plan-price">${formatVnd(plan.amount)}</span>
      </span>`;
    // Mac dinh chon goi dai nhat (cuoi danh sach).
    if (i === product.plans.length - 1) label.querySelector("input").checked = true;
    grid.appendChild(label);
  });
  plansEl.replaceChildren(grid);
}

function selectedPlan() {
  const id = form.querySelector('input[name="plan"]:checked')?.value;
  return product?.plans.find((p) => p.id === id) || null;
}

function update() {
  const plan = selectedPlan();
  totalEl.textContent = plan ? formatVnd(plan.amount) : "—";
  submitBtn.disabled = submitting || !plan || !EMAIL_RE.test(emailEl.value.trim());
}

keyEl.addEventListener("input", () => { errEl.textContent = ""; onKeyChange(); });
emailEl.addEventListener("input", () => { errEl.textContent = ""; update(); });
plansEl.addEventListener("change", update);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const plan = selectedPlan();
  const email = emailEl.value.trim();
  if (!plan || !EMAIL_RE.test(email)) return;

  errEl.textContent = "";
  submitting = true;
  submitBtn.textContent = "Đang tạo đơn…";
  update();
  try {
    const order = await api.create({ productKeyRaw: keyEl.value.trim(), email, planId: plan.id });
    try {
      localStorage.setItem(LAST_ORDER, JSON.stringify({
        resultUrl: order.resultUrl,
        label: `${product.label}, ${plan.months} tháng`,
        createdAt: Date.now(),
      }));
    } catch { /* khong luu duoc thi thoi */ }
    location.assign(order.checkoutUrl);
  } catch (err) {
    errEl.textContent = err.message;
    submitting = false;
    submitBtn.textContent = "Thanh toán qua payOS";
    update();
  }
});

// Don tao trong 24 gio qua: hien link xem lai trang ket qua (khach dong tab payOS giua chung).
function showLastOrder() {
  let last = null;
  try { last = JSON.parse(localStorage.getItem(LAST_ORDER) || "null"); } catch { /* bo qua */ }
  if (!last?.resultUrl || Date.now() - last.createdAt > 24 * 3600 * 1000) return;
  $("last-order-label").textContent = last.label;
  $("last-order-link").href = last.resultUrl;
  $("last-order").hidden = false;
}
