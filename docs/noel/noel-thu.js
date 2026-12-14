// BẢN THỬ trang trí Giáng sinh cho ividlab.com, chưa gắn vào web. Chạy thử: mở `npm run dev`, dán vào Console
//   const s = document.createElement('script'); s.src = '/docs/noel/noel-thu.js?m=2'; document.head.append(s);
// m=1 điểm nhấn (dây đèn), m=2 vừa (thêm tuyết, khung thép và cây thông), m=3 đậm (thêm màu lễ và lời chúc).
// Mọi hình đều tự vẽ bằng SVG/canvas, không tải gì từ ngoài, không che nút bấm (pointer-events: none).
(() => {
  const MUC = Number(new URL(document.currentScript.src).searchParams.get('m')) || 2;
  const NS = 'http://www.w3.org/2000/svg';
  const MAU = ['#e5484d', '#f5b731', '#2fa36b', '#4cb3e6'];
  const root = document.documentElement;
  root.dataset.noel = MUC;

  const css = document.createElement('style');
  css.textContent = `
  .noel-day { position:absolute; left:0; right:0; top:100%; height:30px; pointer-events:none; }
  .noel-day svg { display:block; width:100%; height:100%; }
  .noel-bong { animation: noel-nhay 2.4s ease-in-out infinite; }
  @keyframes noel-nhay { 0%,100% { opacity:1 } 50% { opacity:.45 } }
  .noel-tuyet { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:90; }
  [data-noel="2"] .card, [data-noel="3"] .card { position:relative; }
  [data-noel="2"] .post-card::after, [data-noel="3"] .post-card::after {
    content:''; position:absolute; left:10px; right:10px; top:-7px; height:15px; pointer-events:none; z-index:2;
    background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 15' preserveAspectRatio='none'%3E%3Cpath fill='%23fff' d='M0 9C3 2 12 0 22 4S42 1 55 3s20 4 33 0 28-3 32 6c-4 3-8-1-12 1s-3 5-8 4-4-5-10-4-6 3-13 2-7-4-15-3-6 6-11 5-3-5-11-5-9 3-16 2-5-3-11-2-5 2-5 0z'/%3E%3C/svg%3E") center/100% 100% no-repeat;
    filter:drop-shadow(0 2px 2px rgba(20,50,70,.25)); }
  .noel-nen { display:block; width:100%; height:170px; margin-top:2rem; }
  .noel-thep { stroke:var(--accent-blue); fill:none; stroke-width:2.4; stroke-linejoin:round; stroke-linecap:round; }
  [data-noel="3"] { --accent-blue:#b23a48; --accent-blue-light:#f6e1e3; }
  [data-noel="3"][data-theme="dark"] { --accent-blue:#e0707c; --accent-blue-light:#4a2a35; }
  .noel-chuc { display:inline-flex; gap:.5rem; align-items:center; margin:0 0 1.25rem; padding:.35rem .9rem; border-radius:999px;
    border:1px solid var(--border-rule); background:var(--bg-card); font-weight:600; font-size:.95rem; }
  @media (max-width:640px) { .noel-nen { height:auto } }
  .noel-tat { position:fixed; left:12px; bottom:12px; z-index:95; cursor:pointer; padding:.35rem .8rem; border-radius:999px;
    border:1px solid var(--border-rule); background:var(--bg-card); color:var(--text-ink); font:600 .8rem var(--font-body); }
  [data-noel-tat] :is(.noel-day, .noel-tuyet, .noel-nen, .noel-chuc) { display:none }
  [data-noel-tat] .post-card::after { display:none }
  `;
  document.head.append(css);

  const el = (ten, thuocTinh = {}, cha) => {
    const e = document.createElementNS(NS, ten);
    for (const [k, v] of Object.entries(thuocTinh)) e.setAttribute(k, v);
    cha?.append(e);
    return e;
  };

  // Dây đèn treo dưới thanh đầu trang: các nhịp võng, mỗi nhịp vài bóng.
  function dayDen() {
    const header = document.querySelector('.site-header');
    const boc = document.createElement('div');
    boc.className = 'noel-day';
    header.append(boc);
    const ve = () => {
      const w = boc.clientWidth, nhip = w < 640 ? 110 : 170, n = Math.ceil(w / nhip), buoc = w / n;
      boc.replaceChildren();
      const svg = el('svg', { viewBox: `0 0 ${w} 30`, 'aria-hidden': 'true' }, boc);
      let so = 0;
      for (let i = 0; i < n; i++) {
        const x = i * buoc;
        el('path', { d: `M${x} 1 Q${x + buoc / 2} 22 ${x + buoc} 1`, fill: 'none', stroke: 'var(--text-ink)', 'stroke-width': 1.2, opacity: 0.7 }, svg);
        for (const t of [0.2, 0.4, 0.6, 0.8]) {
          const bx = x + buoc * t, by = 1 + 42 * t * (1 - t);
          const g = el('g', { class: 'noel-bong', style: `animation-delay:${(so % 4) * -0.6}s` }, svg);
          el('rect', { x: bx - 2, y: by, width: 4, height: 3, rx: 0.5, fill: 'var(--text-ink)' }, g);
          el('ellipse', { cx: bx, cy: by + 7, rx: 3.4, ry: 5, fill: MAU[so++ % 4] }, g);
        }
      }
    };
    ve();
    new ResizeObserver(ve).observe(boc);
  }

  // Tuyết rơi: ít hạt, dừng khi tab ẩn.
  function tuyet() {
    const c = document.createElement('canvas');
    c.className = 'noel-tuyet';
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
    const g = c.getContext('2d');
    const co = () => { c.width = innerWidth; c.height = innerHeight; };
    co();
    addEventListener('resize', co);
    const hat = Array.from({ length: innerWidth < 640 ? 30 : 70 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: 1 + Math.random() * 2.6, v: 0.25 + Math.random() * 0.6, p: Math.random() * 6.3,
    }));
    const khung = () => {
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = '#fff';
      g.shadowColor = 'rgba(30,70,100,.45)';
      g.shadowBlur = 3;
      for (const h of hat) {
        h.y += h.v;
        h.x += Math.sin((h.p += 0.01)) * 0.3;
        if (h.y > c.height + 4) { h.y = -4; h.x = Math.random() * c.width; }
        g.globalAlpha = 0.55 + h.r / 8;
        g.beginPath();
        g.arc(h.x, h.y, h.r, 0, 6.3);
        g.fill();
      }
      requestAnimationFrame(khung);
    };
    khung();
  }

  // Cuối trang: nền tuyết, khung nhà thép tiền chế treo đèn và cây thông ghép bằng thanh giằng.
  function nen() {
    const footer = document.querySelector('footer');
    const svg = el('svg', { class: 'noel-nen', viewBox: '0 0 1200 170', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true' });
    footer.before(svg);
    if (innerWidth < 640) svg.setAttribute('viewBox', '150 10 880 160'); // điện thoại: thu cả cụm cho đủ cây
    const net = (d, cha = svg) => el('path', { d, class: 'noel-thep' }, cha);
    // khung PEB hai nhịp: cột vát, kèo dốc, xà gồ, giằng chữ X
    net('M300 150 L292 80 L420 42 L548 80 L540 150 M304 150 L310 86 L420 54 L530 86 L536 150');
    net('M548 80 L676 42 L804 80 L796 150 M560 150 L566 86 L676 54 L786 86 L792 150 M536 150 L540 80 L566 86');
    for (let i = 0; i < 5; i++) net(`M${318 + i * 24} ${78 - i * 7.3} v-6 M${436 + i * 24} ${52 + i * 7.3} v-6`);
    net('M572 96 L652 148 M652 96 L572 148 M700 96 L780 148 M780 96 L700 148').setAttribute('stroke-width', 1.2);
    for (let i = 0; i <= 16; i++) {
      const x = 292 + i * 32, y = x <= 420 ? 80 - ((x - 292) * 38) / 128 : x <= 548 ? 42 + ((x - 420) * 38) / 128 : x <= 676 ? 80 - ((x - 548) * 38) / 128 : 42 + ((x - 676) * 38) / 128;
      el('circle', { cx: x, cy: y + 8, r: 3.6, fill: MAU[i % 4], class: 'noel-bong', style: `animation-delay:${(i % 4) * -0.6}s` }, svg);
    }
    // cây thông dạng giàn
    const cay = (x, cao, rong) => {
      const day = 150, dinh = day - cao;
      net(`M${x} ${dinh} L${x - rong / 2} ${day - 14} H${x + rong / 2} Z M${x} ${dinh} V${day}`);
      for (let i = 1; i <= 4; i++) {
        const y = dinh + ((cao - 14) * i) / 5, w = (rong / 2) * (i / 5), y2 = dinh + ((cao - 14) * (i + 1)) / 5, w2 = (rong / 2) * ((i + 1) / 5);
        net(`M${x - w} ${y} H${x + w} L${x - w2} ${y2} M${x + w} ${y} L${x} ${y2}`).setAttribute('stroke-width', 1.2);
        for (const s of [-1, 1]) el('circle', { cx: x + s * w, cy: y, r: 3.4, fill: MAU[(i + s + 4) % 4], class: 'noel-bong', style: `animation-delay:${i * -0.5}s` }, svg);
      }
      el('path', { d: `M${x} ${dinh - 13}l3.4 8.2 8.8 .7-6.7 5.7 2.1 8.6-7.6-4.6-7.6 4.6 2.1-8.6-6.7-5.7 8.8-.7z`, fill: '#f5b731' }, svg);
    };
    cay(905, 128, 100);
    cay(210, 92, 70);
    cay(985, 70, 54);
    el('path', { d: 'M0 152 C120 138 230 156 380 149 S640 140 800 150 S1060 160 1200 144 V170 H0 Z', fill: '#fff' }, svg);
    el('path', { d: 'M0 162 C180 150 330 170 520 160 S900 152 1200 164 V170 H0 Z', fill: '#e8f1f6' }, svg);
  }

  function loiChuc() {
    const nhan = document.querySelector('main section .section-label, section .section-label');
    if (!nhan) return;
    const p = document.createElement('p');
    p.className = 'noel-chuc';
    p.textContent = root.lang === 'en' ? '🎄 Merry Christmas and a happy 2027' : '🎄 Chúc Giáng sinh an lành và năm mới 2027';
    const boc = document.createElement('div');
    boc.append(p);
    nhan.before(boc);
  }

  // Nút tắt: người xem tự chọn, nhớ cho lần sau (bản thử theo yêu cầu "hình động luôn chạy" đã chốt ở trang kích hoạt).
  function nutTat() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'noel-tat';
    const dat = (tat) => {
      root.toggleAttribute('data-noel-tat', tat);
      b.textContent = tat ? '🎄 Bật trang trí' : 'Tắt trang trí';
    };
    dat(localStorage.getItem('ividlab-noel') === 'off');
    b.onclick = () => {
      const tat = !root.hasAttribute('data-noel-tat');
      localStorage.setItem('ividlab-noel', tat ? 'off' : 'on');
      dat(tat);
    };
    document.body.append(b);
  }

  nutTat();
  dayDen();
  if (MUC >= 2) { tuyet(); nen(); }
  if (MUC >= 3) loiChuc();
})();
