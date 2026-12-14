// Phần dùng chung của các trang tĩnh: nút đổi giao diện/ngôn ngữ trên menu và trang trí Giáng sinh.
// Bản React của cùng trang trí nằm ở src/noel.jsx — đổi hình hay mùa lễ thì đổi cả hai.
(() => {
  const root = document.documentElement;
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* chế độ riêng tư */ } },
  };
  const langListeners = [];
  const isEn = () => root.classList.contains('lang-en');

  /* ---------- Menu ---------- */
  // Trang dùng article.js đã tự lo hai nút; các trang còn lại xử lý ở đây.
  if (!document.querySelector('script[src*="article.js"]')) {
    const theme = document.getElementById('theme-toggle');
    const lang = document.getElementById('lang-toggle');
    if (!root.hasAttribute('data-theme')) root.setAttribute('data-theme', store.get('ividlab-theme') || 'light');
    const syncTheme = () => {
      const dark = root.getAttribute('data-theme') === 'dark';
      theme?.setAttribute('aria-checked', String(dark));
      const thumb = theme?.querySelector('.theme-switch-thumb');
      if (thumb) thumb.textContent = dark ? '🌙' : '☀️';
    };
    const setLang = (en) => {
      root.classList.toggle('lang-en', en);
      document.body.classList.toggle('lang-en', en);
      root.lang = en ? 'en' : 'vi';
      if (lang) lang.textContent = `🌐 ${en ? 'EN' : 'VI'}`;
      langListeners.forEach((render) => render());
    };
    theme?.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store.set('ividlab-theme', next);
      syncTheme();
    });
    lang?.addEventListener('click', () => {
      setLang(!isEn());
      store.set('ividlab-lang', isEn() ? 'en' : 'vi');
    });
    syncTheme();
    setLang(isEn() || store.get('ividlab-lang') === 'en');
  } else {
    document.getElementById('lang-toggle')?.addEventListener('click', () => setTimeout(() => langListeners.forEach((r) => r())));
  }

  // Mục "Latest Version" thêm ở đây để khỏi sửa header của từng trang (menu trang chính: Header.jsx).
  const tekla = document.querySelector('.site-header .site-nav a[href="/tekla-component/"]');
  if (tekla && !tekla.parentNode.querySelector('a[href="/latest/"]')) {
    const latest = document.createElement('a');
    latest.className = 'nav-link';
    latest.href = '/latest/';
    latest.textContent = '// LATEST VERSION';
    tekla.after(latest);
  }

  // Menu cuộn ngang trên điện thoại: kéo mục đang chọn vào tầm nhìn.
  const nav = document.querySelector('.site-header .site-nav');
  const current = nav?.querySelector('[aria-current]');
  if (current) nav.scrollLeft = current.offsetLeft - nav.offsetLeft - 8;

  /* ---------- Giáng sinh: 14/12 đến hết 2/1 ---------- */
  const now = new Date();
  const month = now.getMonth(), day = now.getDate();
  // Đang xem trước giao diện Tết (tet.js) thì nhường chỗ.
  if (window.__ividlabTet || !((month === 11 && day >= 14) || (month === 0 && day <= 2))) return;

  const header = document.querySelector('.site-header');
  const footer = document.querySelector('footer');
  footer?.querySelectorAll('span:not([data-lang])').forEach((s) => {
    if (s.textContent.trim() === 'Lab') s.classList.add('brand-lab');
  });

  const COLORS = ['#e5484d', '#f5b731', '#2fa36b', '#4cb3e6'];
  const blink = (i) => `style="animation-delay:${(i % 4) * -0.6}s"`;
  // Quầng sáng quanh bóng: bóng giữ nguyên màu, nhịp nhấp nháy là lúc nó lóe sáng thêm.
  const glow = (x, y, r, color, i) => `<g class="noel-glow" ${blink(i)} fill="${color}">`
    + `<circle cx="${x}" cy="${y}" r="${r}" opacity="0.3"/><circle cx="${x}" cy="${y}" r="${r * 0.65}" opacity="0.55"/></g>`;
  const bulb = (x, y, color, i) => glow(x, y, 10, color, i)
    + `<circle cx="${x}" cy="${y}" r="3.6" fill="${color}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#fff" class="noel-glow" ${blink(i)}/>`;
  const div = (className) => {
    const el = document.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };

  // Dây đèn treo dưới menu
  const lights = () => {
    const el = div('noel-lights');
    header.append(el);
    new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const spans = Math.ceil(width / (width < 640 ? 110 : 170));
      const step = width / spans;
      let out = '';
      for (let i = 0; i < spans; i++) {
        const x = i * step;
        out += `<path d="M${x} 1 Q${x + step / 2} 22 ${x + step} 1" class="noel-wire"/>`;
        [0.2, 0.4, 0.6, 0.8].forEach((t, j) => {
          const bx = x + step * t, by = 1 + 42 * t * (1 - t), n = i * 4 + j;
          out += glow(bx, by + 7, 11, COLORS[n % 4], n)
            + `<rect x="${bx - 2}" y="${by}" width="4" height="3" rx="0.5" class="noel-cap"/>`
            + `<ellipse cx="${bx}" cy="${by + 7}" rx="3.4" ry="5" fill="${COLORS[n % 4]}"/>`
            + `<ellipse cx="${bx}" cy="${by + 7}" rx="1.9" ry="3" fill="#fff" class="noel-glow" ${blink(n)}/>`;
        });
      }
      el.innerHTML = `<svg width="100%" height="30">${out}</svg>`;
    }).observe(el);
    return el;
  };

  // Khung nhà thép hai nhịp và ba cây thông trên nền tuyết
  const tree = (x, height, width) => {
    const top = 150 - height;
    const level = (i) => ({ y: top + ((height - 14) * i) / 5, w: (width / 2) * (i / 5) });
    let out = `<path class="noel-steel" d="M${x} ${top} L${x - width / 2} 136 H${x + width / 2} Z M${x} ${top} V150"/>`;
    [1, 2, 3, 4].forEach((i) => {
      const a = level(i), b = level(i + 1);
      out += `<path class="noel-steel noel-thin" d="M${x - a.w} ${a.y} H${x + a.w} L${x - b.w} ${b.y} M${x + a.w} ${a.y} L${x} ${b.y}"/>`;
      [-1, 1].forEach((s) => {
        out += bulb(x + s * a.w, a.y, COLORS[(i + s + 4) % 4], i);
      });
    });
    return out + `<path fill="#f5b731" d="M${x} ${top - 13}l3.4 8.2 8.8 .7-6.7 5.7 2.1 8.6-7.6-4.6-7.6 4.6 2.1-8.6-6.7-5.7 8.8-.7z"/>`;
  };
  const roofY = (x) => (x <= 420 ? 80 - ((x - 292) * 38) / 128 : x <= 548 ? 42 + ((x - 420) * 38) / 128
    : x <= 676 ? 80 - ((x - 548) * 38) / 128 : 42 + ((x - 676) * 38) / 128);
  const skyline = () => {
    const el = div('noel-skyline');
    let out = '<path class="noel-steel" d="M300 150 L292 80 L420 42 L548 80 L540 150 M304 150 L310 86 L420 54 L530 86 L536 150"/>'
      + '<path class="noel-steel" d="M548 80 L676 42 L804 80 L796 150 M560 150 L566 86 L676 54 L786 86 L792 150 M536 150 L540 80 L566 86"/>';
    for (let i = 0; i < 5; i++) out += `<path class="noel-steel" d="M${318 + i * 24} ${78 - i * 7.3} v-6 M${436 + i * 24} ${52 + i * 7.3} v-6"/>`;
    out += '<path class="noel-steel noel-thin" d="M572 96 L652 148 M652 96 L572 148 M700 96 L780 148 M780 96 L700 148"/>';
    for (let i = 0; i < 17; i++) out += bulb(292 + i * 32, roofY(292 + i * 32) + 8, COLORS[i % 4], i);
    out += tree(905, 128, 100) + tree(210, 92, 70) + tree(985, 70, 54);
    out += '<path fill="#fff" d="M-3000 152 H0 C120 138 230 156 380 149 S640 140 800 150 S1060 160 1200 144 H4200 V170 H-3000 Z"/>'
      + '<path fill="#e8f1f6" d="M-3000 162 H0 C180 150 330 170 520 160 S900 152 1200 164 H4200 V170 H-3000 Z"/>';
    el.innerHTML = `<svg preserveAspectRatio="xMidYMax meet">${out}</svg>`;
    if (footer) footer.before(el);
    else document.body.append(el);
    new ResizeObserver(([entry]) => {
      el.firstChild.setAttribute('viewBox', entry.contentRect.width < 640 ? '150 6 880 164' : '0 0 1200 170');
    }).observe(el);
    return el;
  };

  // Tuyết rơi
  const snow = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'noel-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const g = canvas.getContext('2d');
    const size = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    size();
    window.addEventListener('resize', size);
    const flakes = Array.from({ length: window.innerWidth < 640 ? 30 : 70 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 2.6, v: 0.25 + Math.random() * 0.6, p: Math.random() * 6.3,
    }));
    const draw = () => {
      if (!canvas.isConnected) { window.removeEventListener('resize', size); return; }
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.fillStyle = '#fff';
      g.shadowColor = 'rgba(30,70,100,.45)';
      g.shadowBlur = 3;
      for (const f of flakes) {
        f.y += f.v;
        f.p += 0.01;
        f.x += Math.sin(f.p) * 0.3;
        if (f.y > canvas.height + 4) { f.y = -4; f.x = Math.random() * canvas.width; }
        g.globalAlpha = 0.55 + f.r / 8;
        g.beginPath();
        g.arc(f.x, f.y, f.r, 0, 6.3);
        g.fill();
      }
      requestAnimationFrame(draw);
    };
    draw();
    return canvas;
  };

  // Nút tắt/bật, nhớ chung với trang chính (khoá ividlab-noel)
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'noel-toggle';
  let off = store.get('ividlab-noel') === 'off';
  let parts = [];
  const label = () => {
    button.textContent = off
      ? (isEn() ? '🎄 Show decorations' : '🎄 Bật trang trí')
      : (isEn() ? 'Hide decorations' : 'Tắt trang trí');
  };
  const apply = () => {
    root.toggleAttribute('data-noel', !off);
    parts.forEach((el) => el.remove());
    parts = off ? [] : [...(header ? [lights()] : []), skyline(), snow()];
    label();
  };
  button.addEventListener('click', () => {
    off = !off;
    store.set('ividlab-noel', off ? 'off' : 'on');
    apply();
  });
  langListeners.push(label);
  document.body.append(button);
  apply();
})();
