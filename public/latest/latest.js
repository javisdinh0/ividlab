// Danh sách "Latest Version": đọc thẳng các manifest tải về nên phát hành bản mới là trang tự đổi.
(function () {
  'use strict';
  var C = '/tekla/component/downloads-';
  var FREE = { vi: 'Miễn phí, kích hoạt 180 ngày', en: 'Free, 180-day activation' };
  var TRIAL = { vi: 'Dùng thử 15 ngày', en: '15-day trial' };
  var NONE = { vi: 'Không cần kích hoạt', en: 'No activation needed' };
  // [tên, manifest, bản quyền] — thêm sản phẩm mới: thêm một dòng ở đây.
  var PRODUCTS = [
    ['Shear (CC1)', C + 'shear-cc1.json', TRIAL],
    ['Stay Hole (CC2)', C + 'stay-hole.json', FREE],
    ['PEB Bracket (CC3)', C + 'peb-bracket.json', TRIAL],
    ['2V Purlin Bracing (CC4)', C + '2v-cross.json', FREE],
    ['X Brace Stiff to Stiff (CC5)', C + 'x-brace-stiff.json', FREE],
    ['Crane Surge (CC6)', C + 'crane-surge.json', FREE],
    ['PEB Rafter Base (CC7)', C + 'peb-rafter-base.json', FREE],
    ['Splice Bracket (CC10)', C + 'splice-bracket.json', TRIAL],
    ['PEB Member', '/tekla/peb-member/downloads.json', FREE],
    ['Bolt Quick Dim V2', C + 'bolt-quick-dim.json', NONE],
    ['Tube Round Connect', C + 'tube-round-connect.json', NONE],
    ['Beam to Contour Plate', C + 'beam-to-contour.json', NONE],
    ['Beam to Built-up (CC11)', C + 'beam-to-built-up.json', NONE],
    ['Drawing Numbering', C + 'drawing-numbering.json', NONE],
    ['Wire Mesh', C + 'wire-mesh.json', NONE]
  ];
  var list = document.getElementById('latest-list');
  if (!list) return;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function both(parent, vi, en) {
    [['vi', vi], ['en', en]].forEach(function (p) {
      var s = el('span', '', p[1]);
      s.setAttribute('data-lang', p[0]);
      parent.appendChild(s);
    });
    return parent;
  }
  function date(iso) { return iso ? iso.split('-').reverse().join('/') : ''; }

  function item(product, data) {
    var li = el('li', 'latest-item');
    var head = el('div', 'latest-item__head');
    head.appendChild(el('h3', 'latest-item__name', product[0]));
    head.appendChild(el('span', 'latest-item__version', 'v' + data.version));
    li.appendChild(head);

    var meta = el('p', 'latest-item__meta');
    meta.appendChild(document.createTextNode(date(data.released) + ' · '));
    both(meta, product[2].vi, product[2].en);
    if (data.guide) {
      meta.appendChild(document.createTextNode(' · '));
      var guide = both(el('a'), 'Hướng dẫn', 'Guide');
      guide.href = data.guide;
      meta.appendChild(guide);
    }
    li.appendChild(meta);

    var files = el('div', 'latest-item__files');
    var keys = Object.keys(data.packages);
    keys.forEach(function (key) {
      var pack = data.packages[key];
      var a = el('a', 'btn btn--primary latest-item__btn');
      a.href = data.baseUrl + pack.file;
      a.setAttribute('download', pack.saveAs || pack.file);
      a.title = pack.saveAs || pack.file;
      var label = keys.length > 1 ? 'Tekla ' + pack.range.replace(/ \/ \d+i$/, '') : '';
      if (label) a.textContent = '⬇ ' + label.replace('2021 – 2026', '2021–2026');
      else both(a, '⬇ Tải .tsep (' + pack.size + ')', '⬇ Download .tsep (' + pack.size + ')');
      files.appendChild(a);
    });
    li.appendChild(files);
    return li;
  }

  Promise.all(PRODUCTS.map(function (product) {
    return fetch(product[1], { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { return item(product, data); })
      .catch(function () {
        var li = el('li', 'latest-item');
        li.appendChild(el('h3', 'latest-item__name', product[0]));
        li.appendChild(both(el('p', 'latest-item__meta'), 'Không tải được thông tin, thử lại sau.', 'Could not load, please try again.'));
        return li;
      });
  })).then(function (items) {
    list.textContent = '';
    items.forEach(function (li) { list.appendChild(li); });
  });
})();
