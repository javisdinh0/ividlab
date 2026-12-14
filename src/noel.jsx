// Trang trí Giáng sinh cho SPA: dây đèn, tuyết rơi, khung nhà thép và cây thông cuối trang, mũ trên chữ "Lab"
// (public/noel.css, nạp ở index.html; trang tĩnh dùng public/site-chrome.js). Tự bật trong mùa lễ, tự tắt sau đó; người xem tắt/bật bằng nút ở góc trái dưới.
// Mọi hình tự vẽ, không tải gì từ ngoài, không chặn bấm chuột.
import { useEffect, useRef, useState } from 'react';

const COLORS = ['#e5484d', '#f5b731', '#2fa36b', '#4cb3e6'];
const KEY = 'ividlab-noel';

// Mùa lễ: từ 14/12 đến hết 2/1 (giờ máy người xem). Ngoài mùa không hiện gì, kể cả nút.
export function inSeason(now = new Date()) {
  if (typeof window !== 'undefined' && window.__ividlabTet) return false; // đang xem trước giao diện Tết (public/tet.js)
  const m = now.getMonth(), d = now.getDate();
  return (m === 11 && d >= 14) || (m === 0 && d <= 2);
}

/** Năm mới được chúc: tháng 12 là năm sau, đầu tháng 1 là năm nay. */
export function newYear(now = new Date()) {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

export function useNoel() {
  // Bản dựng sẵn (Node) không trang trí: mùa lễ tính theo ngày người xem, không theo ngày build.
  const [season] = useState(() => typeof window !== 'undefined' && inSeason());
  const [off, setOff] = useState(() => {
    try { return localStorage.getItem(KEY) === 'off'; } catch { return false; }
  });
  const on = season && !off;

  useEffect(() => {
    document.documentElement.toggleAttribute('data-noel', on);
  }, [on]);

  const toggle = () => {
    try { localStorage.setItem(KEY, off ? 'on' : 'off'); } catch { /* chế độ riêng tư: chỉ nhớ trong phiên */ }
    setOff(!off);
  };

  return { season, on, toggle };
}

function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}

const blink = (i) => ({ animationDelay: `${(i % 4) * -0.6}s` });

// Quầng sáng quanh bóng: bóng giữ nguyên màu, nhịp nhấp nháy là lúc nó lóe sáng thêm.
function Glow({ x, y, r, color, delay }) {
  return (
    <g className="noel-glow" style={blink(delay)} fill={color}>
      <circle cx={x} cy={y} r={r} opacity="0.3" />
      <circle cx={x} cy={y} r={r * 0.65} opacity="0.55" />
    </g>
  );
}

function Bulb({ x, y, color, delay }) {
  return (
    <g>
      <Glow x={x} y={y} r={10} color={color} delay={delay} />
      <circle cx={x} cy={y} r="3.6" fill={color} />
      <circle cx={x} cy={y} r="1.8" fill="#fff" className="noel-glow" style={blink(delay)} />
    </g>
  );
}

/** Dây đèn treo dưới thanh đầu trang: các nhịp võng, mỗi nhịp bốn bóng. */
export function Lights() {
  const ref = useRef(null);
  const width = useWidth(ref);
  const spans = width ? Math.ceil(width / (width < 640 ? 110 : 170)) : 0;
  const step = spans ? width / spans : 0;

  return (
    <div className="noel-lights" ref={ref} aria-hidden="true">
      <svg width="100%" height="30">
        {Array.from({ length: spans }, (_, i) => {
          const x = i * step;
          return (
            <g key={i}>
              <path d={`M${x} 1 Q${x + step / 2} 22 ${x + step} 1`} className="noel-wire" />
              {[0.2, 0.4, 0.6, 0.8].map((t, j) => {
                const bx = x + step * t, by = 1 + 42 * t * (1 - t), n = i * 4 + j;
                return (
                  <g key={t}>
                    <Glow x={bx} y={by + 7} r={11} color={COLORS[n % 4]} delay={n} />
                    <rect x={bx - 2} y={by} width="4" height="3" rx="0.5" className="noel-cap" />
                    <ellipse cx={bx} cy={by + 7} rx="3.4" ry="5" fill={COLORS[n % 4]} />
                    <ellipse cx={bx} cy={by + 7} rx="1.9" ry="3" fill="#fff" className="noel-glow" style={blink(n)} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Tuyết rơi: ít hạt; trình duyệt tự dừng khi tab ẩn. */
export function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const size = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    size();
    window.addEventListener('resize', size);
    const flakes = Array.from({ length: window.innerWidth < 640 ? 30 : 70 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 2.6, v: 0.25 + Math.random() * 0.6, p: Math.random() * 6.3,
    }));
    let frame = 0;
    const draw = () => {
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
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
    };
  }, []);
  return <canvas ref={ref} className="noel-snow" aria-hidden="true" />;
}

// Cây thông ghép bằng thanh giằng, đứng trên nền y = 150.
function Tree({ x, height, width }) {
  const top = 150 - height;
  const level = (i) => ({ y: top + ((height - 14) * i) / 5, w: (width / 2) * (i / 5) });
  return (
    <g>
      <path className="noel-steel" d={`M${x} ${top} L${x - width / 2} 136 H${x + width / 2} Z M${x} ${top} V150`} />
      {[1, 2, 3, 4].map((i) => {
        const a = level(i), b = level(i + 1);
        return (
          <g key={i}>
            <path className="noel-steel noel-thin" d={`M${x - a.w} ${a.y} H${x + a.w} L${x - b.w} ${b.y} M${x + a.w} ${a.y} L${x} ${b.y}`} />
            {[-1, 1].map((s) => (
              <Bulb key={s} x={x + s * a.w} y={a.y} color={COLORS[(i + s + 4) % 4]} delay={i} />
            ))}
          </g>
        );
      })}
      <path fill="#f5b731" d={`M${x} ${top - 13}l3.4 8.2 8.8 .7-6.7 5.7 2.1 8.6-7.6-4.6-7.6 4.6 2.1-8.6-6.7-5.7 8.8-.7z`} />
    </g>
  );
}

// Độ cao mái tại hoành độ x của khung hai nhịp (đỉnh 42, mép 80).
const roofY = (x) => (x <= 420 ? 80 - ((x - 292) * 38) / 128 : x <= 548 ? 42 + ((x - 420) * 38) / 128
  : x <= 676 ? 80 - ((x - 548) * 38) / 128 : 42 + ((x - 676) * 38) / 128);

/** Cuối trang: nền tuyết, khung nhà thép tiền chế hai nhịp treo đèn và ba cây thông. */
export function Skyline() {
  const ref = useRef(null);
  const width = useWidth(ref);
  const narrow = width > 0 && width < 640; // điện thoại: thu cả cụm cho đủ ba cây

  return (
    <div ref={ref} className="noel-skyline" aria-hidden="true">
      <svg viewBox={narrow ? '150 6 880 164' : '0 0 1200 170'} preserveAspectRatio="xMidYMax meet">
        <path className="noel-steel" d="M300 150 L292 80 L420 42 L548 80 L540 150 M304 150 L310 86 L420 54 L530 86 L536 150" />
        <path className="noel-steel" d="M548 80 L676 42 L804 80 L796 150 M560 150 L566 86 L676 54 L786 86 L792 150 M536 150 L540 80 L566 86" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} className="noel-steel" d={`M${318 + i * 24} ${78 - i * 7.3} v-6 M${436 + i * 24} ${52 + i * 7.3} v-6`} />
        ))}
        <path className="noel-steel noel-thin" d="M572 96 L652 148 M652 96 L572 148 M700 96 L780 148 M780 96 L700 148" />
        {Array.from({ length: 17 }, (_, i) => (
          <Bulb key={i} x={292 + i * 32} y={roofY(292 + i * 32) + 8} color={COLORS[i % 4]} delay={i} />
        ))}
        <Tree x={905} height={128} width={100} />
        <Tree x={210} height={92} width={70} />
        <Tree x={985} height={70} width={54} />
        <path fill="#fff" d="M-3000 152 H0 C120 138 230 156 380 149 S640 140 800 150 S1060 160 1200 144 H4200 V170 H-3000 Z" />
        <path fill="#e8f1f6" d="M-3000 162 H0 C180 150 330 170 520 160 S900 152 1200 164 H4200 V170 H-3000 Z" />
      </svg>
    </div>
  );
}

export function NoelToggle({ on, onToggle, t }) {
  return (
    <button type="button" className="noel-toggle" onClick={onToggle}>
      {on ? t.noel.off : t.noel.on}
    </button>
  );
}
