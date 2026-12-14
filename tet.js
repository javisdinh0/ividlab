// Giao diện Tết Đinh Mùi 2027, dùng chung cho trang chính (React) và trang tĩnh.
// Tự bật từ 3/1/2027 (ngay sau đợt Giáng sinh – năm mới) đến hết mùng 7 (12/2/2027); ngoài mùa không làm gì.
// Xem trước: thêm ?tet=1 vào địa chỉ (?tet=0 để thôi). Nạp đồng bộ trong <head>, trước noel.jsx / site-chrome.js.
// Mọi hình tự vẽ, không tải gì từ ngoài, không chặn bấm chuột. Chú dê và chữ "Đinh Mùi" chỉ đúng cho 2027:
// sang năm phải vẽ lại con giáp và đổi ngày.
(() => {
  const now = new Date();
  let preview = false;
  try {
    const q = new URLSearchParams(location.search).get('tet');
    if (q === '1') sessionStorage.setItem('ividlab-tet-preview', '1');
    if (q === '0') sessionStorage.removeItem('ividlab-tet-preview');
    preview = sessionStorage.getItem('ividlab-tet-preview') === '1';
  } catch { /* chế độ riêng tư: bỏ xem trước */ }
  if (!preview && !(now >= new Date(2027, 0, 3) && now < new Date(2027, 1, 13))) return;

  window.__ividlabTet = true; // Giáng sinh nhường chỗ (khi xem trước trong tháng 12)
  const root = document.documentElement;
  const KEY = 'ividlab-tet';
  let off = false;
  try { off = localStorage.getItem(KEY) === 'off'; } catch { /* chế độ riêng tư */ }
  root.toggleAttribute('data-tet', !off);

  /* ---------- Màu và kiểu ---------- */
  const style = document.createElement('style');
  style.textContent = `
html[data-tet], html[data-tet] .site-header, html[data-tet] .tet-toggle {
  --bg-cream:#f8e8cc; --bg-page:#f8e8cc; --bg-body:#f8e8cc; --header-bg:rgba(248,232,204,.94); --footer-bg:#f8e8cc;
  --bg-soft:#fdf5e4; --text-ink:#5c1c14; --text-primary:#5c1c14; --text-main:#5c1c14; --btn-text:#5c1c14;
  --text-muted:#8a4f3c; --border-rule:#d9ab62; --border-color:#d9ab62; --border-soft:#efd9ac;
  --accent-blue:#c4202c; --accent:#c4202c; --cta-bg:#c4202c; --cta-hover:#9e1721; --primary:#c4202c; --primary-hover:#9e1721;
  --accent-blue-light:#fbe7c2; --link-color:#a8261c; --link-hover:#7d1a12; --table-header:#8f1d1d;
}
html[data-tet][data-theme="dark"], html[data-tet][data-theme="dark"] .site-header, html[data-tet][data-theme="dark"] .tet-toggle {
  --bg-cream:#2a1316; --bg-page:#2a1316; --bg-body:#2a1316; --header-bg:rgba(42,19,22,.94); --footer-bg:#2a1316;
  --bg-card:#40201f; --bg-soft:#361a1b; --text-ink:#fdf0d8; --text-primary:#fdf0d8; --text-main:#fdf0d8; --btn-bg:#40201f; --btn-text:#fdf0d8;
  --text-body:#f6e3cc; --text-muted:#e0bb9c; --border-rule:#7a4432; --border-color:#7a4432; --border-soft:#5a3026;
  --accent-blue:#ff7468; --accent:#ff7468; --cta-bg:#c4202c; --cta-text:#ffe9a8; --cta-hover:#9e1721; --primary:#c4202c;
  --accent-blue-light:#5a2c26; --link-color:#ffab8f; --link-hover:#ffc7b3; --code-bg:#361a1b; --table-header:#1c0c0e;
}
html[data-tet], html[data-tet] body { background-color:#f8e8cc !important; }
html[data-tet][data-theme="dark"], html[data-tet][data-theme="dark"] body { background-color:#2a1316 !important; }
html[data-tet] .btn-primary { background:#c4202c; color:#ffe9a8; }
html[data-tet] .brand-lab { color:#c4202c !important; position:relative; display:inline-block; }
html[data-tet][data-theme="dark"] .brand-lab { color:#ff7468 !important; }
.tet-mai { position:absolute; width:1.15em; height:.85em; right:-.75em; top:-.35em; pointer-events:none; }
.tet-lanterns { position:absolute; left:0; right:0; top:100%; height:48px; pointer-events:none; }
.tet-lanterns svg { display:block; overflow:visible; }
.tet-swing { animation-name:tet-swing; animation-duration:3.2s !important; animation-iteration-count:infinite !important; animation-timing-function:ease-in-out; }
html[data-tet][data-tet-static] .site-header { margin-bottom:30px; }
@media (max-width:640px) { html[data-tet][data-tet-static] .site-header { margin-bottom:22px; } }
.tet-glow { opacity:.12; animation-name:tet-glow; animation-duration:2.4s !important; animation-iteration-count:infinite !important; }
@keyframes tet-swing { 0%,100% { transform:rotate(-4deg); } 50% { transform:rotate(4deg); } }
@keyframes tet-glow { 0%,100% { opacity:.1; } 50% { opacity:.34; } }
.tet-greet { display:inline-flex; align-items:center; gap:.55rem; margin:0 0 1.25rem; padding:.45rem 1.1rem; border-radius:999px;
  background:#c4202c; border:2px solid #f2b632; color:#ffe08a; font-weight:700; font-size:1rem; }
.tet-greet::before { content:''; flex-shrink:0; width:14px; height:19px; border-radius:2px; border:1px solid #ffd96a;
  background:radial-gradient(circle at 50% 42%,#f2b632 0 3.5px,transparent 4px),#e8434d; }
.tet-greet + br { display:block; }
html[data-tet] :is(.card,.article,.article-container,.related,.related-container,.auth-card) { position:relative; border-top:3px solid #e2a32c; }
.tet-branch { position:absolute; right:-12px; top:-22px; width:108px; height:48px; pointer-events:none; z-index:3;
  filter:drop-shadow(0 2px 2px rgba(80,30,10,.3)); }
.tet-skyline { margin-top:2rem; margin-bottom:-4rem; overflow:hidden; }
.tet-skyline.tet-static { margin-bottom:0; }
.page-wrap .tet-skyline { margin-inline:calc(50% - 50vw); }
.tet-skyline + footer { position:relative; }
.tet-skyline svg { display:block; width:100%; height:190px; overflow:visible; }
.tet-steel { stroke:#c4202c; fill:none; stroke-width:2.4; stroke-linejoin:round; stroke-linecap:round; }
html[data-theme="dark"] .tet-steel { stroke:#ff7468; }
.tet-thin { stroke-width:1.2; }
.tet-petals { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:90; }
.tet-toggle { position:fixed; left:12px; bottom:12px; z-index:95; cursor:pointer; padding:.35rem .8rem; border-radius:999px;
  border:1px solid #d9ab62; background:#fff; color:#5c1c14; font:600 .8rem 'Be Vietnam Pro',sans-serif; }
html[data-theme="dark"] .tet-toggle { background:#40201f; color:#fdf0d8; border-color:#7a4432; }
@media (max-width:640px) { .tet-skyline svg { height:auto; } }
@media print { .tet-lanterns,.tet-petals,.tet-skyline,.tet-toggle,.tet-branch { display:none !important; } }
`;
  document.head.append(style);

  /* ---------- Hình vẽ ---------- */
  // Ngẫu nhiên có hạt giống: cây hoa lần nào cũng ra một dáng
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const flower = (x, y, r, kind, rot = 0) => {
    const [petal, edge, core] = kind === 'mai' ? ['#ffd21f', '#e39b00', '#c25a00'] : ['#ff8fb1', '#e0507f', '#a3123f'];
    let p = '';
    for (let i = 0; i < 5; i++) {
      p += `<path transform="rotate(${i * 72})" d="M0 0C${-r * 0.75} ${-r * 0.35} ${-r * 0.62} ${-r * 1.15} 0 ${-r * 0.95}C${r * 0.62} ${-r * 1.15} ${r * 0.75} ${-r * 0.35} 0 0Z" fill="${petal}" stroke="${edge}" stroke-width="${r * 0.07}"/>`;
    }
    for (let i = 0; i < 5; i++) p += `<circle transform="rotate(${i * 72 + 36})" cy="${-r * 0.36}" r="${r * 0.09}" fill="${core}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${p}<circle r="${r * 0.18}" fill="${core}"/></g>`;
  };
  const bud = (x, y, r, kind) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${kind === 'mai' ? '#ffc21a' : '#ee6b96'}"/>`;

  const lantern = (x, y, s, i) => `<g transform="translate(${x} ${y})"><g class="tet-swing" style="animation-delay:${-(i % 5) * 0.55}s"><g transform="scale(${s})">`
    + '<path d="M0 -6V2" stroke="#8a5a14" stroke-width="1.4"/>'
    + `<circle cy="17" r="21" fill="#ffb020" class="tet-glow" style="animation-delay:${-(i % 4) * 0.6}s"/>`
    + '<ellipse cy="17" rx="14" ry="13" fill="#d7232f"/>'
    + '<path d="M0 4C-11 8-11 26 0 30M0 4C11 8 11 26 0 30M0 4V30" fill="none" stroke="#f7b733" stroke-width="1"/>'
    + '<rect x="-7" y="2" width="14" height="4" rx="1.5" fill="#f2b632"/><rect x="-7" y="28" width="14" height="4" rx="1.5" fill="#f2b632"/>'
    + '<path d="M-3 32v9M0 32v12M3 32v9" stroke="#f2b632" stroke-width="1.2" fill="none"/></g></g></g>';

  const lanterns = (width) => {
    const narrow = width < 640;
    const spans = Math.max(1, Math.ceil(width / (narrow ? 130 : 200)));
    const step = width / spans;
    let out = '';
    for (let i = 0; i < spans; i++) {
      const x = i * step;
      out += `<path d="M${x} 1Q${x + step / 2} 20 ${x + step} 1" fill="none" stroke="#a3701a" stroke-width="1.3"/>`
        + lantern(x + step * 0.5, 13, narrow ? 0.56 : 0.72, i)
        + flower(x + step * 0.14, 6, 5, i % 2 ? 'mai' : 'dao') + flower(x + step * 0.86, 6, 5, i % 2 ? 'dao' : 'mai');
    }
    return `<svg width="100%" height="48">${out}</svg>`;
  };

  // Cây hoa: phân nhánh đệ quy
  const tree = (x, y, len, kind) => {
    let wood = '', bloom = '';
    const grow = (px, py, ang, l, w, depth) => {
      const bend = (rnd() - 0.5) * 0.5;
      const mx = px + Math.cos(ang + bend) * l * 0.55, my = py + Math.sin(ang + bend) * l * 0.55;
      const ex = px + Math.cos(ang) * l, ey = py + Math.sin(ang) * l;
      wood += `<path d="M${px} ${py}Q${mx} ${my} ${ex} ${ey}" stroke-width="${w}"/>`;
      if (depth < 2) for (let i = 0; i < 3; i++) {
        const t = 0.45 + rnd() * 0.55;
        const fx = px + (ex - px) * t + (rnd() - 0.5) * 14, fy = py + (ey - py) * t + (rnd() - 0.5) * 14;
        bloom += rnd() < 0.75 ? flower(fx, fy, 4 + rnd() * 3.4, kind, rnd() * 72) : bud(fx, fy, 2.2, kind);
      }
      if (depth > 0) {
        grow(ex, ey, ang - 0.55 * (0.6 + rnd() * 0.6), l * 0.74, w * 0.66, depth - 1);
        grow(ex, ey, ang + 0.55 * (0.6 + rnd() * 0.6), l * 0.7, w * 0.66, depth - 1);
        if (depth > 1) grow(px + (ex - px) * 0.6, py + (ey - py) * 0.6, ang + (rnd() - 0.5) * 1.9, l * 0.55, w * 0.5, depth - 2);
      }
    };
    grow(x, y, -Math.PI / 2, len, len / 7, 3);
    return `<g fill="none" stroke="#6b3f2a" stroke-linecap="round">${wood}</g>${bloom}`;
  };
  const pot = (x, y, w) => `<path d="M${x - w / 2} ${y}h${w}l${-w * 0.14} 22h${-w * 0.72}z" fill="#b3202c"/><rect x="${x - w / 2 - 3}" y="${y - 5}" width="${w + 6}" height="7" rx="2" fill="#f2b632"/><path d="M${x - w * 0.22} ${y + 11}h${w * 0.44}" stroke="#f2b632" stroke-width="2.5"/>`;
  const banhChung = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="34" height="24" rx="2" fill="#2f7d45"/><path d="M0 0l8-6h34l-8 6z" fill="#3f9a57"/><path d="M34 0l8-6v24l-8 6z" fill="#225c33"/><path d="M11 0v24M23 0v24M0 8h34M0 16h34" stroke="#d9c58a" stroke-width="1.6" fill="none"/></g>`;
  const couplet = (x, y, words) => `<g transform="translate(${x} ${y})"><rect x="-11" width="22" height="${words.length * 9.6 + 6}" rx="2" fill="#c4202c" stroke="#f2b632" stroke-width="1.5"/>`
    + words.map((w, i) => `<text y="${11 + i * 9.6}" text-anchor="middle" font-size="7.4" font-weight="700" fill="#ffd96a" font-family="Arial,sans-serif">${w}</text>`).join('') + '</g>';

  const goat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <g stroke="#7a5a3a" stroke-width="1.6" fill="#fffaf0" stroke-linejoin="round">
      <path d="M-14 -6v14h5v-12M6 -4v12h5v-14"/><path d="M-22 -18q-8-2-6-10q3 5 8 4"/>
      <ellipse cx="-3" cy="-14" rx="21" ry="14"/><path d="M-2 -6v14h5v-14M14 -8v16h5v-18"/>
      <path d="M22 -42c-4-14-16-14-20-8c7-2 11 3 13 10" fill="#d9a441"/><path d="M32 -42c4-14 16-14 20-8c-7-2-11 3-13 10" fill="#d9a441"/>
      <path d="M13 -34q-12-3-15 6q9 4 17-1M41 -34q12-3 15 6q-9 4-17-1"/>
      <path d="M14 -40q13-10 26 0q3 17-7 27q-6 5-12 0q-10-10-7-27z"/><path d="M23 -10q4 10 9 0"/>
    </g>
    <circle cx="21" cy="-30" r="2.4" fill="#3a2a1c"/><circle cx="33" cy="-30" r="2.4" fill="#3a2a1c"/>
    <circle cx="17" cy="-23" r="3" fill="#ff9db5" opacity=".7"/><circle cx="37" cy="-23" r="3" fill="#ff9db5" opacity=".7"/>
    <ellipse cx="27" cy="-19" rx="5" ry="3.5" fill="#f3d9c4"/><path d="M27 -18v4m0 0q-3 2-5 0m5 0q3 2 5 0" stroke="#7a5a3a" stroke-width="1.2" fill="none"/>
    <path d="M13 -12q14 8 28 0l-2 6q-12 6-24 0z" fill="#c4202c"/><circle cx="27" cy="-4" r="3.6" fill="#f2b632"/></g>`;

  // Cuối trang: khung nhà thép hai nhịp, câu đối, đào, mai, cây nêu, bánh chưng, dê
  const roofY = (x) => (x <= 420 ? 80 - ((x - 292) * 38) / 128 : x <= 548 ? 42 + ((x - 420) * 38) / 128
    : x <= 676 ? 80 - ((x - 548) * 38) / 128 : 42 + ((x - 676) * 38) / 128);
  const scenery = () => {
    seed = 11;
    let o = '<path class="tet-steel" d="M300 150L292 80L420 42L548 80L540 150M304 150L310 86L420 54L530 86L536 150"/>'
      + '<path class="tet-steel" d="M548 80L676 42L804 80L796 150M560 150L566 86L676 54L786 86L792 150M536 150L540 80L566 86"/>'
      + '<path class="tet-steel tet-thin" d="M572 96L652 148M652 96L572 148M700 96L780 148M780 96L700 148"/>';
    for (let i = 0; i < 7; i++) o += lantern(358 + i * 68, roofY(358 + i * 68) + 9, 0.55, i);
    o += couplet(330, 81, ['Tết', 'đến', 'phúc', 'lộc', 'đầy', 'nhà']) + couplet(766, 81, ['Xuân', 'sang', 'vạn', 'sự', 'như', 'ý']);
    o += '<g transform="translate(420 98)"><rect x="-66" y="-11" width="132" height="20" rx="3" fill="#c4202c" stroke="#f2b632" stroke-width="1.5"/>'
      + '<text y="3.5" text-anchor="middle" font-size="9.6" font-weight="700" fill="#ffd96a" font-family="Arial,sans-serif">CUNG CHÚC TÂN XUÂN</text></g>';
    o += tree(215, 132, 40, 'dao') + pot(215, 128, 42);
    o += tree(912, 130, 42, 'mai') + pot(912, 126, 46);
    o += '<path d="M1012 152C1010 100 1006 52 1022 16" fill="none" stroke="#3f8f4a" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M1010 120h4M1008 90h5M1008 62h5" stroke="#2c6a36" stroke-width="2"/>'
      + '<path d="M1022 16c-10-12-24-8-28-2c10-2 20 0 28 2m0 0c2-14 14-16 22-12c-10 2-18 6-22 12" fill="#4fa95c"/>'
      + '<path d="M1020 22q22 6 46-2" fill="none" stroke="#8a5a14" stroke-width="1.4"/>'
      + '<path d="M1036 25l12-1-2 36-5-6-6 6z" fill="#d7232f"/>' + lantern(1062, 26, 0.5, 2);
    o += goat(660, 143, 0.85) + banhChung(455, 126, 0.95) + banhChung(496, 130, 0.8);
    o += '<path fill="#e9b45f" d="M-3000 152H0C120 142 230 155 380 150S640 144 800 150S1060 156 1200 147H4200V170H-3000Z"/>'
      + '<path fill="#d99a3f" d="M-3000 162H0C180 154 330 168 520 161S900 156 1200 164H4200V170H-3000Z"/>';
    for (let i = 0; i < 40; i++) o += flower(150 + rnd() * 930, 153 + rnd() * 13, 2.6, rnd() < 0.5 ? 'mai' : 'dao', rnd() * 72);
    return o;
  };

  // Cành hoa vắt góc phải khung bài
  const branch = (kind, s) => {
    seed = s;
    let o = '<g fill="none" stroke="#6b3f2a" stroke-linecap="round"><path d="M104 10C80 14 66 6 42 16S16 24 8 22" stroke-width="3.4"/><path d="M70 11q-8 10-2 24M42 16q-6-8-18-10M90 13q2 12-8 18" stroke-width="2"/></g>';
    [[64, 9, 8], [44, 18, 6.5], [68, 36, 6], [24, 7, 5.5], [84, 28, 7], [88, 9, 5]].forEach(([x, y, r]) => { o += flower(x, y, r, kind, rnd() * 72); });
    [[10, 23], [30, 22], [73, 27], [100, 20]].forEach(([x, y]) => { o += bud(x, y, 2.4, kind); });
    return o;
  };

  /* ---------- Gắn vào trang ---------- */
  const svgEl = (className, viewBox, inner) => {
    const host = document.createElement('div');
    host.innerHTML = `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true">${inner}</svg>`;
    return host.firstChild;
  };
  const div = (className) => {
    const el = document.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  const isEn = () => root.lang === 'en' || root.classList.contains('lang-en');
  const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };

  let button, petals, branches = 0;

  const startPetals = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'tet-petals';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const g = canvas.getContext('2d');
    const size = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    size();
    window.addEventListener('resize', size);
    const list = Array.from({ length: window.innerWidth < 640 ? 18 : 40 }, (_, i) => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, r: 4 + Math.random() * 4.5,
      v: 0.3 + Math.random() * 0.6, p: Math.random() * 6.3, a: Math.random() * 6.3, mai: i % 2 === 0,
    }));
    const draw = () => {
      if (!canvas.isConnected) { window.removeEventListener('resize', size); return; }
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of list) {
        f.y += f.v;
        f.p += 0.012;
        f.a += 0.008;
        f.x += Math.sin(f.p) * 0.5;
        if (f.y > canvas.height + 10) { f.y = -10; f.x = Math.random() * canvas.width; }
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.a);
        g.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(f.p)));
        g.beginPath();
        g.moveTo(0, f.r);
        g.bezierCurveTo(-f.r, f.r * 0.2, -f.r * 0.7, -f.r, 0, -f.r * 0.6);
        g.bezierCurveTo(f.r * 0.7, -f.r, f.r, f.r * 0.2, 0, f.r);
        g.fillStyle = f.mai ? '#ffd21f' : '#ff8fb1';
        g.strokeStyle = f.mai ? '#e39b00' : '#e0507f';
        g.lineWidth = 0.7;
        g.globalAlpha = 0.9;
        g.fill();
        g.stroke();
        g.restore();
      }
      requestAnimationFrame(draw);
    };
    draw();
    return canvas;
  };

  // Gọi lại được nhiều lần: chỉ thêm phần còn thiếu (React vẽ lại, đổi mục, đổi ngôn ngữ, đổi cỡ màn hình).
  const ensure = () => {
    if (!document.body) return;
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'tet-toggle';
      button.addEventListener('click', () => {
        off = !off;
        try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch { /* chế độ riêng tư */ }
        root.toggleAttribute('data-tet', !off);
        if (off) {
          document.querySelectorAll('.tet-lanterns,.tet-skyline,.tet-petals,.tet-mai,.tet-branch,.tet-greet,.tet-greet-br').forEach((el) => el.remove());
          petals = null;
        }
        ensure();
      });
    }
    if (!button.isConnected) document.body.append(button);
    setText(button, off ? (isEn() ? '🧧 Show decorations' : '🧧 Bật trang trí') : (isEn() ? 'Hide decorations' : 'Tắt trang trí'));

    // Màu thanh địa chỉ trên điện thoại
    const meta = document.querySelector('meta[name="theme-color"]');
    const dark = root.getAttribute('data-theme') === 'dark';
    if (meta && !off) meta.setAttribute('content', dark ? '#2a1316' : '#f8e8cc');
    else if (meta) meta.setAttribute('content', dark ? '#182B37' : '#A2BFC7');
    if (off) return;

    if (!document.getElementById('root')) root.setAttribute('data-tet-static', '');
    const width = root.clientWidth;
    const header = document.querySelector('.site-header');
    if (header) {
      let el = header.querySelector('.tet-lanterns');
      if (!el) { el = div('tet-lanterns'); header.append(el); }
      if (el.dataset.w !== String(width)) { el.dataset.w = String(width); el.innerHTML = lanterns(width); }
    }

    const footer = document.querySelector('footer');
    footer?.querySelectorAll('span:not([data-lang])').forEach((s) => {
      if (!s.classList.contains('brand-lab') && s.textContent.trim() === 'Lab') s.classList.add('brand-lab');
    });
    document.querySelectorAll('.brand-lab').forEach((el) => {
      if (!el.querySelector('.tet-mai')) el.append(svgEl('tet-mai', '0 0 30 22', flower(12, 11, 8.5, 'mai') + flower(23, 6, 5, 'mai', 30) + bud(24, 16, 2.4, 'mai')));
    });

    document.querySelectorAll('.card,.article,.article-container,.related,.related-container,.auth-card').forEach((el) => {
      if (el.querySelector(':scope > .tet-branch')) return;
      branches += 1;
      el.append(svgEl('tet-branch', '0 0 108 48', branch(branches % 2 ? 'dao' : 'mai', 23 + branches)));
    });

    let sky = document.querySelector('.tet-skyline');
    if (!sky) {
      sky = div(`tet-skyline${document.getElementById('root') ? '' : ' tet-static'}`);
      sky.innerHTML = `<svg preserveAspectRatio="xMidYMax meet">${scenery()}</svg>`;
      if (footer) footer.before(sky);
      else document.body.append(sky);
    }
    const box = width < 640 ? '160 0 940 170' : '0 0 1200 170';
    if (sky.firstChild.getAttribute('viewBox') !== box) sky.firstChild.setAttribute('viewBox', box);

    // Lời chúc trên tiêu đề lớn của trang chủ
    const title = document.querySelector('main section h1');
    if (title) {
      let greet = title.parentNode.querySelector('.tet-greet');
      if (!greet) {
        greet = document.createElement('p');
        greet.className = 'tet-greet';
        const br = document.createElement('br');
        br.className = 'tet-greet-br';
        title.before(greet, br);
      }
      setText(greet, isEn() ? 'Happy Lunar New Year 2027' : 'Chúc mừng năm mới Đinh Mùi 2027');
    }

    if (!petals?.isConnected) petals = startPetals();
  };

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; ensure(); }, 30); // không dùng rAF: tab nền sẽ không chạy
  };
  const start = () => {
    ensure();
    new MutationObserver(schedule).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang', 'class', 'data-theme'] });
    window.addEventListener('resize', schedule);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
