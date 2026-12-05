// Goi backend cap license (license.ividlab.com, repo asoft-license) - hop dong API o docs/payos/README.md.
// Trang tinh, khong giu bi mat: tao link payOS va kiem chu ky deu o backend.
const API_BASE = "https://license.ividlab.com";

// ?mock=1 chi co tac dung tren may dev: gia lap API de xem giao dien khi backend chua co.
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
export const MOCK = IS_LOCAL && new URLSearchParams(location.search).has("mock");

async function call(path, options) {
  const res = await fetch(API_BASE + path, options);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(body?.error || `Máy chủ báo lỗi (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return body;
}

const realApi = {
  plans: () => call("/api/payment/plans"),
  create: (payload) =>
    call("/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  status: (token) => call(`/api/payment/status?t=${encodeURIComponent(token)}`),
};

export const api = MOCK ? mockApi() : realApi;

export function formatVnd(amount) {
  return new Intl.NumberFormat("vi-VN").format(amount) + " đ";
}

// "2027-12-05" -> "05/12/2027"
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso || "";
}

// --- Gia lap (chi localhost + ?mock=1) ---
function mockApi() {
  const plans = (amounts) => [3, 6, 12].map((months, i) => ({ id: `${months}m`, months, amount: amounts[i] }));
  const config = {
    enabled: true,
    products: [
      { product: "Shear11A", label: "Shear (CC1)", prefix: "SH1-", plans: plans([2000, 2000, 2000]) },
      { product: "CC3", label: "PEB Bracket (CC3)", prefix: "CC3-", plans: plans([2000, 2000, 2000]) },
    ],
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  return {
    async plans() { await wait(300); return config; },
    async create({ productKeyRaw, email, planId }) {
      await wait(500);
      const p = config.products.find((x) => productKeyRaw.toUpperCase().startsWith(x.prefix));
      if (!p) throw new Error("Product Key này không thuộc sản phẩm bán trên trang.");
      const token = "mock:" + JSON.stringify({ product: p.product, planId, email });
      // index.html ghi ro vi Vite dev khong tra index cua thu muc trong public/.
      const resultUrl = `/mua-key/ket-qua/index.html?t=${encodeURIComponent(token)}&mock=1`;
      sessionStorage.setItem("mock-polls", "0");
      // That: checkoutUrl la trang payOS; gia lap: ve thang trang ket qua nhu payOS tra ve.
      return { orderCode: 123456789, checkoutUrl: `${resultUrl}&code=00&cancel=false&status=PENDING`, resultUrl };
    },
    async status(token) {
      await wait(400);
      let order = {};
      try { order = JSON.parse(token.slice(5)); } catch { /* token hong -> 404 ben duoi */ }
      const { product, planId, email } = order;
      const p = config.products.find((x) => x.product === product);
      if (!p) { const e = new Error("Không tìm thấy đơn hàng."); e.status = 404; throw e; }
      const plan = p.plans.find((x) => x.id === planId) || p.plans[0];
      const polls = Number(sessionStorage.getItem("mock-polls") || "0") + 1;
      sessionStorage.setItem("mock-polls", String(polls));
      const base = {
        orderCode: 123456789, product, productLabel: p.label, months: plan.months,
        amount: plan.amount, email: email || "",
      };
      if (polls < 3) return { ...base, status: "PENDING", checkoutUrl: "#" };
      if (polls === 3) return { ...base, status: "PAID", activeKeyText: null, issueError: false }; // dang cap key
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + plan.months);
      const expiryDate = expiry.toISOString().slice(0, 10);
      return {
        ...base, status: "PAID", expiryDate, issueError: false, emailSent: false,
        activeKeyText: [
          "HardwareId=MOCK-0000-0000",
          `UserName=${base.email}`,
          `IssuedDate=${new Date().toISOString().slice(0, 10)}`,
          `ExpiryDate=${expiryDate}`,
          "Signature=MOCK-KHONG-DUNG-DUOC",
        ].join("\n"),
      };
    },
  };
}
