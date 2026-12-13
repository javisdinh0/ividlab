/*
 * Hành vi dùng chung cho các trang chuyên mục PEB Member (public/tekla/peb-member/*.html):
 *  - công tắc Sáng/Tối và nút VN/EN (dùng chung key localStorage với SPA),
 *  - ảnh minh hoạ: phóng to khi bấm; ảnh chưa có thì hiện chỗ trống trên máy dev, ẩn trên site thật,
 *  - hộp Tải về: combobox phiên bản Tekla -> đúng gói .tsep (đọc downloads.json),
 *  - khối Kích hoạt (downloads-*.json có "activation"): dẫn sang active.ividlab.com
 *  - mục "Bài viết khác trong chuyên mục" (đọc posts.json).
 * Theme/ngôn ngữ ban đầu do đoạn script nhỏ trong <head> đặt sẵn để trang không bị nháy.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const CATEGORY = '/tekla/peb-member/';
  const ZALO_GROUP_URL = 'https://zalo.me/g/jqsxa7ptubdcqxf5inwz';
  const TEKLA_CHOICE_KEY = 'peb-member-tekla-version';

  const TEXT = {
    vi: {
      missingMedia: 'Chưa có ảnh — cần bổ sung file',
      dlEyebrow: 'Tải về',
      dlTitle: 'Tải PEB Member',
      dlChoose: 'Chọn phiên bản Tekla Structures bạn đang dùng',
      dlPlaceholder: '— Chọn phiên bản Tekla —',
      dlIdle: 'Chọn phiên bản Tekla để tải',
      dlButton: 'Tải về cho {tekla}',
      dlNoPackage: 'Chưa có gói cho phiên bản này',
      dlPackage: 'Gói cài đặt',
      // "Cài được trên": đúng nghĩa khoảng phiên bản khai trong gói .tsep (chưa hẳn là đã kiểm thử hết).
      dlCompat: 'Cài được trên',
      dlSize: 'Dung lượng',
      dlUnsupported: 'Hiện chưa có gói cài đặt chính thức cho phiên bản Tekla này. Vui lòng báo trong',
      dlUnsupportedEnd: 'để được hỗ trợ.',
      dlWhatsNew: 'Có gì mới trong bản {version}',
      dlError: 'Không tải được danh sách phiên bản. Vui lòng tải lại trang hoặc báo trong nhóm Zalo người dùng.',
      zaloGroup: 'nhóm Zalo người dùng',
      actTitleFree: 'Kích hoạt miễn phí {days} ngày',
      actTitle: 'Dùng thử {days} ngày',
      actIntro: 'Trong Tekla mở hộp thoại của plugin > tab License, bấm Copy để chép Product Key. Dán vào trang kích hoạt, chép Active Key rồi dán lại vào tab License và bấm Activate.',
      actButton: 'Mở active.ividlab.com',
      actGuide: 'Hướng dẫn có hình',
      copied: '✔ Đã chép'
    },
    en: {
      missingMedia: 'Media not added yet — missing file',
      dlEyebrow: 'Download',
      dlTitle: 'Download PEB Member',
      dlChoose: 'Select the Tekla Structures version you use',
      dlPlaceholder: '— Select your Tekla version —',
      dlIdle: 'Select a Tekla version to download',
      dlButton: 'Download for {tekla}',
      dlNoPackage: 'No package for this version yet',
      dlPackage: 'Package',
      dlCompat: 'Installs on',
      dlSize: 'Size',
      dlUnsupported: 'There is no official package for this Tekla version yet. Please report it in the',
      dlUnsupportedEnd: 'for support.',
      dlWhatsNew: "What's new in {version}",
      dlError: 'Could not load the version list. Please reload the page or report it in the Zalo user group.',
      zaloGroup: 'Zalo user group',
      actTitleFree: 'Free {days}-day activation',
      actTitle: '{days}-day trial',
      actIntro: "In Tekla open the plugin dialog > License tab and click Copy to copy the Product Key. Paste it on the activation page, copy the Active Key, paste it back into the License tab and click Activate.",
      actButton: 'Open active.ividlab.com',
      actGuide: 'Illustrated guide',
      copied: '✔ Copied'
    }
  };

  // localStorage có thể bị chặn (chế độ riêng tư, chặn cookie) — trang vẫn phải chạy bình thường.
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* bỏ qua */ } }
  };

  const lang = () => (root.classList.contains('lang-en') ? 'en' : 'vi');
  const t = (key, vars = {}) => TEXT[lang()][key].replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
  // Trường song ngữ trong JSON có dạng { vi, en } hoặc là chuỗi dùng chung.
  const pick = (value) => (value && typeof value === 'object' ? value[lang()] || value.vi : value || '');
  const langListeners = [];

  function formatDate(iso) {
    const date = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(date.getTime())) return iso || '';
    return lang() === 'en'
      ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function h(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child != null && child !== false) node.append(child);
    }
    return node;
  }

  async function fetchJson(url) {
    // no-cache = luôn hỏi lại server (GitHub Pages cache ~10 phút) để bản mới hiện ngay.
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return res.json();
  }

  /* ---------- Theme ---------- */
  function initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const sync = () => {
      const dark = root.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-checked', String(dark));
      btn.querySelector('.theme-switch-thumb').textContent = dark ? '🌙' : '☀️';
    };
    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      storage.set('ividlab-theme', next);
      sync();
    });
    sync();
  }

  /* ---------- Ngôn ngữ ---------- */
  function initLang() {
    const btn = document.getElementById('lang-toggle');
    const titleEl = document.querySelector('title');
    const titles = { vi: titleEl.textContent, en: titleEl.dataset.en || titleEl.textContent };
    const sync = () => {
      root.lang = lang();
      document.title = titles[lang()];
      if (btn) btn.textContent = `🌐 ${lang().toUpperCase()}`;
    };
    if (btn) {
      btn.addEventListener('click', () => {
        root.classList.toggle('lang-en');
        storage.set('ividlab-lang', lang());
        sync();
        langListeners.forEach((render) => render());
      });
    }
    sync();
  }

  /* ---------- Ảnh minh hoạ ---------- */
  const isLocalPreview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  function openLightbox(src, alt, isVideo) {
    const media = isVideo
      ? h('video', { src, muted: '', loop: '', autoplay: '', playsinline: '', 'aria-label': alt || '' })
      : h('img', { src, alt: alt || '' });
    if (isVideo) media.muted = true; // thuộc tính muted qua setAttribute chưa đủ để autoplay
    const box = h('div', { class: 'lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': alt || 'Image' }, media);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const close = () => {
      box.remove();
      document.removeEventListener('keydown', onKey);
    };
    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.append(box);
  }

  function initFigures() {
    document.querySelectorAll('figure.media img').forEach((img) => {
      const fail = () => {
        const figure = img.closest('figure');
        // Site thật: ẩn khung ảnh chưa có để bài vẫn liền mạch. Máy dev: chỉ rõ file còn thiếu.
        if (!isLocalPreview) {
          figure.hidden = true;
          return;
        }
        img.replaceWith(h('div', { class: 'media-placeholder' },
          h('strong', { text: `📷 ${t('missingMedia')}` }),
          h('code', { text: img.getAttribute('src') })));
      };
      if (img.complete && img.naturalWidth === 0) fail();
      else img.addEventListener('error', fail, { once: true });
      img.addEventListener('click', () => openLightbox(img.currentSrc || img.src, img.alt));
    });

    // Hình động (GIF đã đổi sang mp4 — scripts/optimize-media.cjs): chỉ tải/phát khi lọt vào màn hình,
    // nên bản ngôn ngữ đang ẩn không tốn băng thông. Bật "giảm chuyển động" thì không tự phát, hiện nút điều khiển.
    const videos = document.querySelectorAll('figure.media video[data-autoplay]');
    const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = !reduceMotion && 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) target.play().catch(() => { target.controls = true; });
        else target.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach((video) => {
      video.muted = true;
      video.addEventListener('error', () => {
        if (!isLocalPreview) video.closest('figure').hidden = true;
      }, { once: true });
      if (io) io.observe(video);
      else video.controls = true;
      video.addEventListener('click', () => {
        if (video.controls) return; // đang dùng nút điều khiển thì để trình duyệt xử lý
        openLightbox(video.currentSrc || video.src, video.getAttribute('aria-label'), true);
      });
    });
  }

  /* ---------- Tải về theo phiên bản Tekla ---------- */
  function setDownloadButton(button, label, href, fileName) {
    button.textContent = href ? `⬇ ${label}` : label;
    if (href) {
      button.href = href;
      button.setAttribute('download', fileName);
      button.removeAttribute('aria-disabled');
    } else {
      button.removeAttribute('href');
      button.removeAttribute('download');
      button.setAttribute('aria-disabled', 'true');
    }
  }

  async function initDownload(box, index) {
    let data;
    try {
      data = await fetchJson(box.dataset.pebDownload || `${CATEGORY}downloads.json`);
    } catch (err) {
      console.error(err);
      box.replaceChildren(h('div', { class: 'download-info download-info--warn' },
        h('p', { text: t('dlError') })));
      return;
    }

    let selected = storage.get(TEKLA_CHOICE_KEY) || '';
    if (!data.tekla.some((item) => item.value === selected)) selected = '';

    const render = () => {
      const select = h('select', { id: `tekla-version-${index}` },
        h('option', { value: '', text: t('dlPlaceholder') }),
        data.tekla.map((item) => h('option', { value: item.value, selected: item.value === selected, text: pick(item.label) })));
      const info = h('div', { class: 'download-info', 'aria-live': 'polite' });
      const button = h('a', { class: 'btn btn--primary btn-download' });

      const update = () => {
        selected = select.value;
        storage.set(TEKLA_CHOICE_KEY, selected);
        const choice = data.tekla.find((item) => item.value === selected);
        const pkg = choice && choice.package ? data.packages[choice.package] : null;

        if (!choice) {
          info.hidden = true;
          setDownloadButton(button, t('dlIdle'));
        } else if (!pkg || !pkg.file) {
          info.hidden = false;
          info.className = 'download-info download-info--warn';
          info.replaceChildren(h('p', {},
            `${t('dlUnsupported')} `,
            h('a', { href: ZALO_GROUP_URL, target: '_blank', rel: 'noopener', text: t('zaloGroup') }),
            ` ${t('dlUnsupportedEnd')}`));
          setDownloadButton(button, t('dlNoPackage'));
        } else {
          info.hidden = false;
          info.className = 'download-info';
          info.replaceChildren(h('dl', {},
            h('dt', { text: t('dlPackage') }), h('dd', { text: pkg.saveAs || pkg.file }),
            h('dt', { text: t('dlCompat') }), h('dd', { text: `Tekla Structures ${pkg.range}` }),
            h('dt', { text: t('dlSize') }), h('dd', { text: pkg.size })));
          setDownloadButton(button, t('dlButton', { tekla: pick(choice.label) }), data.baseUrl + pkg.file, pkg.saveAs || pkg.file);
        }
      };
      select.addEventListener('change', update);

      const notes = data.notes && pick(data.notes);
      box.replaceChildren(...[h('div', { class: 'download-card' },
        h('div', { class: 'download-card__head' },
          h('div', {},
            h('div', { class: 'eyebrow', text: t('dlEyebrow') }),
            h('h3', { class: 'download-card__title', text: data.title ? pick(data.title) : t('dlTitle') })),
          h('span', { class: 'pill', text: `v${data.version} · ${formatDate(data.released)}` })),
        h('label', { class: 'field-label', for: select.id, text: t('dlChoose') }),
        h('div', { class: 'select-wrap' }, select),
        info,
        button,
        Array.isArray(notes) && notes.length > 0 && h('div', { class: 'whats-new' },
          h('h4', { text: t('dlWhatsNew', { version: data.version }) }),
          h('ul', {}, notes.map((note) => h('li', { text: note }))))), data.activation && activationCard(data.activation, index)].filter(Boolean));
      update();
    };

    render();
    langListeners.push(render);
  }

  /* ---------- Kích hoạt ("activation" trong downloads-*.json) ----------
   * { "tag": tag Product Key (vd CC5), "days": số ngày, "free": true nếu sản phẩm miễn phí }.
   * Trang chỉ dẫn sang https://active.ividlab.com/; khoá do máy chủ cấp ở đó. */
  function activationCard(cfg, index) {
    const vars = { days: cfg.days, tag: cfg.tag };
    return h('div', { class: 'activate-card', id: index ? `kich-hoat-web-${index}` : 'kich-hoat-web' },
      h('div', { class: 'activate-card__head' },
        h('div', { class: 'activate-card__icon', 'aria-hidden': 'true', text: '🔑' }),
        h('div', {},
          h('h3', { class: 'activate-card__title', text: t(cfg.free ? 'actTitleFree' : 'actTitle', vars) }),
          h('p', { text: t('actIntro', vars) }))),
      h('div', { class: 'activate-actions' },
        h('a', { class: 'btn btn--primary', href: 'https://active.ividlab.com/', target: '_blank', rel: 'noopener', text: t('actButton') }),
        h('a', { class: 'btn btn--ghost', href: '/tekla/component/kich-hoat.html', text: t('actGuide') })));
  }

  /* ---------- Bài viết khác trong chuyên mục ---------- */
  async function initRelated() {
    const holder = document.querySelector('[data-peb-posts]');
    if (!holder) return;
    const section = holder.closest('.related') || holder;
    let posts;
    try {
      posts = await fetchJson(holder.dataset.pebPosts || `${CATEGORY}posts.json`);
    } catch (err) {
      console.error(err);
      return;
    }
    const others = (Array.isArray(posts) ? posts : []).filter((post) => post.link !== location.pathname);
    if (!others.length) return;

    const render = () => holder.replaceChildren(...others.map((post) => h('a', { class: 'related-card', href: post.link },
      h('span', { class: 'badge', text: pick(post.tag) || 'PEB Member' }),
      h('h3', { text: pick(post.title) }),
      post.description && h('p', { text: pick(post.description) }))));
    render();
    langListeners.push(render);
    section.hidden = false;
  }

  /* ---------- Nút chép (link nhóm Zalo...) ---------- */
  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = h('textarea', { readonly: true, style: 'position:fixed;opacity:0' });
      field.value = value;
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await copyText(btn.dataset.copy);
        if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
        btn.textContent = t('copied');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => { btn.innerHTML = btn.dataset.label; }, 1800);
      });
    });
  }

  initTheme();
  initLang();
  initFigures();
  initCopyButtons();
  document.querySelectorAll('[data-peb-download]').forEach(initDownload);
  initRelated();
})();
