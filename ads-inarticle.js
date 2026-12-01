/*
 * Quảng cáo trong bài viết (AdSense "In-article") — dùng chung cho mọi trang bài viết.
 * Trang nhúng ngay sau thẻ adsbygoogle.js:  <script src="/ads-inarticle.js" defer></script>
 *
 * Đặt tối đa 2 ô: trước mục thứ 2 và trước mục ở khoảng 60% bài (theo các thẻ <h2> nội dung).
 * Bài song ngữ: chỉ đặt vào khối ngôn ngữ đang hiện (ô AdSense trong khối ẩn sẽ lỗi kích thước);
 * đổi ngôn ngữ thì đặt thêm cho khối vừa hiện nếu khối đó chưa có ô nào.
 * Ô không có quảng cáo (unfilled) tự ẩn, không để lại khoảng trắng.
 */
(function () {
  var CLIENT = 'ca-pub-1234924381658348';
  var SLOT = '7904026005'; // đơn vị "Trong bài viết" (tên "as" trong AdSense); để trống = tắt

  if (!SLOT || !document.querySelector('script[src*="adsbygoogle.js"]')) return;

  var style = document.createElement('style');
  style.textContent =
    '.ividlab-ad{margin:2rem 0;min-height:250px;text-align:center;clear:both}' +
    '.ividlab-ad__label{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;opacity:.55;margin-bottom:.35rem}' +
    '.ividlab-ad:has(ins[data-ad-status="unfilled"]){display:none}';
  document.head.appendChild(style);

  var visible = function (el) { return el.getClientRects().length > 0; };

  function adUnit() {
    var box = document.createElement('div');
    box.className = 'ividlab-ad';
    box.innerHTML =
      '<div class="ividlab-ad__label"><span lang="vi" data-lang="vi">Quảng cáo</span>' +
      '<span lang="en" data-lang="en">Advertisement</span></div>' +
      '<ins class="adsbygoogle" style="display:block;text-align:center" data-ad-layout="in-article"' +
      ' data-ad-format="fluid" data-ad-client="' + CLIENT + '" data-ad-slot="' + SLOT + '"></ins>';
    return box;
  }

  function place() {
    // Đã có ô trong khối ngôn ngữ đang hiện (hoặc ô trung tính) thì thôi — kể cả ô unfilled đã tự ẩn.
    if ([].some.call(document.querySelectorAll('.ividlab-ad'), function (ad) {
      var zone = ad.closest('[data-lang]');
      return !zone || visible(zone);
    })) return;
    var scope = document.querySelector('article') || document.querySelector('main') || document.body;
    // Chưa có bề rộng (tab/khung bị thu nhỏ): AdSense sẽ báo "availableWidth=0" — chờ resize rồi đặt.
    if (scope.getBoundingClientRect().width < 250) return;
    // h2 nội dung: nằm trong (hoặc chính là) phần tử có data-lang; bỏ h2 trung tính như "Tải về".
    var heads = [].filter.call(scope.querySelectorAll('h2'), function (h) {
      return visible(h) && h.closest('[data-lang]');
    });
    var n = heads.length;
    if (n < 3) return;
    var picks = [1];
    if (n >= 6) picks.push(Math.floor(n * 0.6));
    picks.forEach(function (i) {
      var at = heads[i];
      // Bài AutoCAD đặt h2 vi/en liền nhau: chèn trước cả cặp để ô hiện ở cả hai ngôn ngữ.
      while (at.previousElementSibling && at.previousElementSibling.tagName === 'H2' &&
             !visible(at.previousElementSibling)) at = at.previousElementSibling;
      at.parentNode.insertBefore(adUnit(), at);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* lỗi AdSense không chặn ô kế tiếp */ }
    });
  }

  var pending = false;
  var later = function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; place(); });
  };
  place();
  window.addEventListener('resize', later);
  var watch = new MutationObserver(later);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
