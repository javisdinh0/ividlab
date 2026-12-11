// Chặn build nếu website lại gửi dữ liệu khách ra dịch vụ bên ngoài (chạy cuối postbuild).
//
// ividlab.com chỉ để đăng và cho tải sản phẩm, không thu thập dữ liệu khi khách xem trang
// (xem trang /privacy/ mục 2). Vì vậy dist/ không được có: quảng cáo, công cụ thống kê, bộ đếm
// lượt xem, Google Fonts, SDK mạng xã hội, hay bất kỳ <script>/<img>/<iframe>/<link rel=stylesheet>
// nào tải từ máy chủ khác. Liên kết thường (<a href="https://...">) thì vẫn được.
//
// Trang mới: chép phần <head> của docs/peb-member/article-template.html (font tự lưu /fonts/fonts.css,
// hộp miễn trừ /download-consent.js), không chép <head> từ bài cũ trên nhánh chưa cập nhật.
const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');
const BANNED = [
  ['googlesyndication', 'Google AdSense'], ['adsbygoogle', 'Google AdSense'],
  ['googletagmanager', 'Google Tag Manager'], ['google-analytics.com', 'Google Analytics'], ['gtag(', 'Google Analytics'],
  ['fonts.googleapis.com', 'Google Fonts (dùng /fonts/fonts.css)'], ['fonts.gstatic.com', 'Google Fonts (dùng /fonts/fonts.css)'],
  ['traffic-track', 'bộ đếm lượt xem cũ'], ['iViDTrack', 'bộ đếm lượt xem cũ'], ['cdn-cgi/trace', 'tra quốc gia qua Cloudflare'],
  ['firestore.googleapis.com', 'Firestore'], ['firebasejs', 'Firebase SDK'], ['identitytoolkit', 'Firebase Auth'],
  ['connect.facebook.net', 'Facebook SDK/pixel'], ['sp.zalo.me', 'Zalo SDK'], ['youtube.com/embed', 'YouTube nhúng'],
  ['license.ividlab.com/api', 'gọi API license từ website'],
];
const EXTERNAL = /^(https?:)?\/\/(?!(www\.)?ividlab\.com[/"']|(www\.)?ividlab\.com$)/i;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.(html|js|css|svg)$/.test(e.name)) out.push(p);
  }
  return out;
}

const problems = [];
for (const file of walk(DIST)) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const text = fs.readFileSync(file, 'utf8');
  for (const [needle, what] of BANNED) if (text.includes(needle)) problems.push(`${rel}: ${what} (“${needle}”)`);
  if (/\.(css|svg)$/.test(file) || file.endsWith('.html')) {
    for (const m of text.matchAll(/(?:@import\s+(?:url\()?|url\()\s*["']?([^"')\s]+)/g)) if (EXTERNAL.test(m[1])) problems.push(`${rel}: CSS tải từ ngoài ${m[1]}`);
  }
  if (file.endsWith('.html')) {
    for (const m of text.matchAll(/<(script|img|iframe|video|audio|source|embed|track)\b[^>]*?\ssrc=["']([^"']+)["']/gi)) {
      if (EXTERNAL.test(m[2])) problems.push(`${rel}: <${m[1]}> tải từ ngoài ${m[2]}`);
    }
    for (const m of text.matchAll(/<link\b[^>]*>/gi)) {
      const rel_ = (/\srel=["']([^"']+)["']/i.exec(m[0]) || [])[1] || '';
      const href = (/\shref=["']([^"']+)["']/i.exec(m[0]) || [])[1] || '';
      if (/stylesheet|preconnect|preload|prefetch|dns-prefetch|modulepreload|icon|manifest/i.test(rel_) && EXTERNAL.test(href)) {
        problems.push(`${rel}: <link rel="${rel_}"> tới ${href}`);
      }
    }
  }
}

if (problems.length) {
  console.error(`✗ check-no-tracking: ${problems.length} chỗ gửi dữ liệu khách ra ngoài:`);
  for (const p of problems.slice(0, 40)) console.error('  - ' + p);
  if (problems.length > 40) console.error(`  … và ${problems.length - 40} chỗ khác`);
  console.error('Sửa theo <head> của docs/peb-member/article-template.html rồi build lại.');
  process.exit(1);
}
console.log('check-no-tracking: không có quảng cáo, thống kê hay tài nguyên tải từ ngoài');
