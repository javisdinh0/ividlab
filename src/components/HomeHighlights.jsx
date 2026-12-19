import React, { useEffect, useMemo, useState } from 'react';
import { guidesData } from '../data/guides';
import { SOURCES } from './PebMemberSection';

// Hai khối trên trang chủ: bài mới đăng nhất và công cụ nổi bật.
// "Mới nhất" tính từ posts.json (có ngày ISO) và guides.js (chỉ có tháng/năm, quy về ngày 1).
// Số lượt xem/tải chỉ cộng ở máy chủ (không đưa lên trang), nên không có khối "đọc nhiều / tải nhiều".

const COUNT = 6;

// Thẻ công cụ (Tekla App & Component), hiện theo đúng thứ tự dưới đây (chọn tay).
// tag: 'Free trial' = dùng thử 15 ngày (CC1, CC3); 'Free' = miễn phí (kể cả loại kích hoạt 180 ngày).
const TOOLS = [
  { id: 'peb', name: 'PEB Member', icon: '/tekla/peb-member/img/01-tong-quan.webp', link: '/tekla/peb-member/gioi-thieu-peb-member.html', tag: 'Free' },
  { id: '2v', name: '2V Purlin Bracing (CC4)', icon: '/tekla/component/img/2v-cross-cover.webp', link: '/tekla/component/anti-sag-2v-cross.html', tag: 'Free' },
  { id: 'tube', name: 'Tube Round Connect', icon: '/tekla/component/img/tube-round-connect-1-12.webp', link: '/tekla/component/tube-round-connect.html', tag: 'Free' },
  { id: 'bolt', name: 'Bolt Quick Dim V2', icon: '/tekla/component/img/bolt-quick-dim-v2-drawing.webp', link: '/tekla/component/bolt-quick-dim.html', tag: 'Free' },
  { id: 'stay', name: 'Stay Hole (CC2)', icon: '/tekla/component/img/stay-hole-icon.png', link: '/tekla/component/stay-hole.html', tag: 'Free' },
  { id: 'shear', name: 'Shear (CC1)', icon: '/tekla/component/img/shear-cc1-icon.webp', link: '/tekla/component/shear-cc1.html', tag: 'Free trial' },
  { id: 'bracket', name: 'PEB Bracket (CC3)', icon: '/tekla/component/img/peb-bracket-icon.webp', link: '/tekla/component/peb-bracket.html', tag: 'Free trial' },
  { id: 'xbrace', name: 'X Brace Stiff to Stiff (CC5)', icon: '/tekla/component/img/x-brace-cc5-cover.png', link: '/tekla/component/x-brace-stiff-to-stiff.html', tag: 'Free' },
  { id: 'rafterbase', name: 'PEB Rafter Base (CC7)', icon: '/tekla/component/img/peb-rafter-base-hero.png', link: '/tekla/component/peb-rafter-base.html', tag: 'Free' },
  { id: 'cranesurge', name: 'Crane Surge (CC6)', icon: '/tekla/component/img/crane-surge-cover.png', link: '/tekla/component/crane-surge.html', tag: 'Free' },
  { id: 'splice', name: 'Splice Bracket (CC10)', icon: '/tekla/component/img/splice-bracket/tekla-moi-noi.png', link: '/tekla/component/splice-bracket.html', tag: 'Free trial' },
  { id: 'xsplice', name: 'X Bracing Splice (CC8)', product: 'X Bracing Splice', icon: '/tekla/component/img/x-bracing-splice-cover.png', link: '/tekla/component/x-bracing-splice.html' }
];

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function guideDate(text) {
  const m = String(text).toLowerCase().match(/([a-z]+)\s+(\d{4})/);
  const idx = m ? MONTHS.indexOf(m[1]) : -1;
  return m && idx >= 0 ? `${m[2]}-${String(idx + 1).padStart(2, '0')}-01` : '1970-01-01';
}

const pick = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.vi : value);

function formatDate(iso, lang) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return lang === 'en'
    ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function buildArticles(lists) {
  const fromPosts = (Array.isArray(lists) ? lists : []).flatMap((data) => (Array.isArray(data) ? data : []));
  const posts = fromPosts.map((p) => ({ link: p.link, title: p.title, tag: p.tag, date: p.date, cover: p.cover }));
  const guides = guidesData.map((g) => ({ link: g.link, title: g.title, tag: g.tag, date: guideDate(g.date), cover: null }));
  return [...posts, ...guides];
}

function SectionHead({ badge, title }) {
  return (
    <div style={{ marginBottom: '1.75rem', borderBottom: '1px solid var(--border-rule)', paddingBottom: '1rem' }}>
      <div className="section-label">{badge}</div>
      <h2 style={{ fontSize: '2rem', letterSpacing: '-0.02em' }}>{title}</h2>
    </div>
  );
}

function ArticleCard({ item, lang }) {
  return (
    <a href={item.link} className="card post-card">
      <div>
        {item.cover && <img className="post-cover" src={item.cover} alt="" loading="lazy" />}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.75rem' }}>
          <span className="tag-pill">{pick(item.tag, lang)}</span>
          <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {formatDate(item.date, lang)}
          </span>
        </div>
        <h3 style={{ fontSize: '1.1rem', lineHeight: 1.4 }}>{pick(item.title, lang)}</h3>
      </div>
    </a>
  );
}

export default function HomeHighlights({ t, lang, initialLists }) {
  const tx = t.home;
  const [lists, setLists] = useState(initialLists || null);

  // Dev/không có dữ liệu dựng sẵn: tự đọc posts.json.
  useEffect(() => {
    if (lists) return undefined;
    let alive = true;
    Promise.all(SOURCES.map((s) => fetch(s.url).then((r) => (r.ok ? r.json() : [])).catch(() => [])))
      .then((data) => { if (alive) setLists(data); });
    return () => { alive = false; };
  }, [lists]);

  const articles = useMemo(() => buildArticles(lists), [lists]);

  const latest = useMemo(
    () => articles.map((a, i) => ({ a, i })).sort((x, y) => String(y.a.date).localeCompare(String(x.a.date)) || x.i - y.i).slice(0, COUNT).map((x) => x.a),
    [articles]
  );

  return (
    <>
      {latest.length > 0 && (
        <section id="latest" style={{ padding: '3rem 0 1rem' }}>
          <div className="container">
            <SectionHead badge={tx.latest_badge} title={tx.latest_title} />
            <div className="tools-grid">
              {latest.map((item) => <ArticleCard key={item.link} item={item} lang={lang} />)}
            </div>
          </div>
        </section>
      )}

      <section id="featured-tools" style={{ padding: '3rem 0 1rem' }}>
        <div className="container">
          <SectionHead badge={tx.tools_badge} title={tx.tools_title} />
          <div className="home-tools">
            {TOOLS.map((tool) => (
              <a key={tool.id} href={tool.link} className="home-tool">
                <img className="home-tool__icon" src={tool.icon} alt="" loading="lazy" />
                <span className="home-tool__name">{tool.name}</span>
                <span className={`home-tool__tag${tool.tag === 'Free trial' ? ' home-tool__tag--trial' : ''}`}>{tool.tag}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
