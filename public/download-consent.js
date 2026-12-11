/* Hộp thoại miễn trừ trách nhiệm trước MỌI lần tải file trên ividlab.com.
 *
 * Một component dùng chung: mọi trang công khai nhúng <script src="/download-consent.js" defer></script>
 * ngay sau <meta charset> (trang mới chép từ docs/peb-member/article-template.html là có sẵn). Ở pha capture của document, script chặn click vào bất kỳ <a> nào trỏ tới
 * file tải (/fordownload/..., hoặc đuôi .tsep .gha .exe .lsp .zip .msi .dll, hoặc có thuộc tính download),
 * hiện hộp thoại, và chỉ khi khách bấm "Tôi đã đọc và đồng ý" mới phát lại đúng cú click đó
 * (nên các handler click riêng của từng trang vẫn chạy như cũ). Nút nào được thêm vào sau
 * (vd. article.js dựng nút theo phiên bản Tekla) cũng tự được bao, vì dùng ủy quyền sự kiện.
 *
 * Nội dung lời miễn trừ nằm ở TEXT bên dưới — sửa chữ chỉ cần sửa ở đây.
 */
(function () {
  'use strict';
  if (window.__iViDConsent) return;
  window.__iViDConsent = true;

  var TEXT = {
    vi: {
      title: 'Trước khi tải',
      lead: 'Vài điều iViDLab muốn nói rõ với người làm nghề:',
      items: [
        'Phần mềm và chức năng đúng như được giới thiệu. Các tính năng lỗi (nếu có) hoặc nâng cấp, vui lòng phản hồi. Chúng tôi sẽ cập nhật, vá lỗi nếu điều kiện cho phép.',
        'Phần mềm chỉ hỗ trợ thao tác, không thay người vẽ. Mô hình và bản vẽ vẫn phải do người vẽ kiểm tra.',
        'Hãy dùng thử và kiểm chức năng trước khi đưa vào dự án thực tế. Rủi ro phát sinh từ việc sử dụng, chúng tôi rất tiếc nhưng không thể chịu trách nhiệm.'
      ],
      cancel: 'Huỷ',
      agree: 'Tôi đã đọc và đồng ý'
    },
    en: {
      title: 'Before you download',
      lead: 'A few things iViDLab wants to be clear about, from one practitioner to another:',
      items: [
        'The software and its features are exactly as described. If you find a faulty feature, or want an upgrade, please tell us. We will update and fix it where conditions allow.',
        'The software only assists with operations; it does not replace the drafter. Models and drawings must still be checked by the person who drew them.',
        'Please try it and test its features before using it on a real project. We are sorry, but we cannot be held responsible for risks arising from its use.'
      ],
      cancel: 'Cancel',
      agree: 'I have read and agree'
    }
  };

  var FILE_RE = /\.(tsep|gha|exe|lsp|zip|msi|dll|rar|7z)$/i;

  function lang() {
    var r = document.documentElement;
    if (r.classList.contains('lang-en')) return 'en';
    if (r.classList.contains('lang-vi')) return 'vi';
    try { if (localStorage.getItem('ividlab-lang') === 'en') return 'en'; } catch (e) { /* bỏ qua */ }
    return /^en/i.test(r.lang || '') ? 'en' : 'vi';
  }

  // Link này có phải link tải file không?
  function isDownloadLink(a) {
    if (!a || !a.getAttribute) return false;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return false;
    if (a.hasAttribute('download')) return true;
    var path;
    try { path = new URL(a.href, location.href).pathname; } catch (e) { return false; }
    try { path = decodeURIComponent(path); } catch (e) { /* giữ nguyên */ }
    return path.indexOf('/fordownload/') === 0 || FILE_RE.test(path);
  }

  var css = '' +
    '.ivd-consent{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,20,28,.62);font-family:inherit}' +
    '.ivd-consent__box{box-sizing:border-box;width:100%;max-width:480px;max-height:calc(100vh - 32px);overflow:auto;background:var(--bg-card,#fff);color:var(--text-body,#334155);border:1px solid var(--border-soft,#D3E2E7);border-radius:12px;padding:22px 22px 18px;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
    '.ivd-consent__title{margin:0 0 10px;font-size:1.2rem;line-height:1.3;color:var(--text-primary,#2B4E64)}' +
    '.ivd-consent__lead{margin:0 0 8px;font-size:.95rem}' +
    '.ivd-consent__list{margin:0 0 18px;padding-left:20px;font-size:.95rem;line-height:1.5}' +
    '.ivd-consent__list li{margin:0 0 6px}' +
    '.ivd-consent__row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
    '.ivd-consent__btn{font:inherit;font-size:.95rem;font-weight:600;cursor:pointer;border-radius:8px;padding:9px 16px;border:1px solid var(--border-color,#6F9AAB);background:transparent;color:var(--text-primary,#2B4E64)}' +
    '.ivd-consent__btn--ok{background:var(--accent,#2E6583);border-color:var(--accent,#2E6583);color:#fff}' +
    '.ivd-consent__btn:focus-visible{outline:3px solid #f5a524;outline-offset:2px}' +
    '@media (max-width:420px){.ivd-consent__row{flex-direction:column-reverse}.ivd-consent__btn{width:100%}}';

  function ensureStyle() {
    if (document.getElementById('ivd-consent-style')) return;
    var s = document.createElement('style');
    s.id = 'ivd-consent-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  var bypass = false;   // đang phát lại cú click sau khi khách đồng ý
  var openBox = null;

  function ask(onAgree) {
    if (openBox) return;
    ensureStyle();
    var t = TEXT[lang()];
    var prevFocus = document.activeElement;

    var overlay = document.createElement('div');
    overlay.className = 'ivd-consent';
    var box = document.createElement('div');
    box.className = 'ivd-consent__box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'ivd-consent-title');

    var h = document.createElement('h2');
    h.id = 'ivd-consent-title'; h.className = 'ivd-consent__title'; h.textContent = t.title;
    var p = document.createElement('p');
    p.className = 'ivd-consent__lead'; p.textContent = t.lead;
    var ul = document.createElement('ul');
    ul.className = 'ivd-consent__list';
    t.items.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });

    var row = document.createElement('div');
    row.className = 'ivd-consent__row';
    var cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'ivd-consent__btn'; cancel.textContent = t.cancel;
    var ok = document.createElement('button');
    ok.type = 'button'; ok.className = 'ivd-consent__btn ivd-consent__btn--ok'; ok.textContent = t.agree;
    row.appendChild(cancel); row.appendChild(ok);

    box.appendChild(h); box.appendChild(p); box.appendChild(ul); box.appendChild(row);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    openBox = overlay;
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    function close() {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      openBox = null;
      document.documentElement.style.overflow = prevOverflow;
      try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) { /* bỏ qua */ }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') {            // giữ focus trong hộp thoại
        var first = cancel, last = ok;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey, true);
    cancel.addEventListener('click', close);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    ok.addEventListener('click', function () { close(); onAgree(); });
    cancel.focus();                     // mặc định rơi vào Huỷ, tránh Enter lỡ tay là đồng ý
  }

  document.addEventListener('click', function (e) {
    if (bypass) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!isDownloadLink(a)) return;
    if (a.getAttribute('aria-disabled') === 'true') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    ask(function () {
      bypass = true;
      try { a.click(); } finally { bypass = false; }
    });
  }, true);
})();
