/* Спільна логіка сайту: прямі посилання на товар і розділ, назва вкладки. */
(function () {
  var st; try { st = window.localStorage; st.setItem('__t', '1'); st.removeItem('__t'); } catch (e) { st = null; }
  var q = new URLSearchParams(location.search);
  var pid = window.SS_PID || q.get('id');
  if (pid && st) st.setItem('ss8_pid', String(pid));
  var cat = q.get('cat');
  if (cat && st) st.setItem('ss8_nav', JSON.stringify({ cat: Number(cat) || 0, sub: Number(q.get('sub')) || 0 }));
  if (window.SS_PAGE === 'product') {
    // назва вкладки й адреса стежать за товаром, який зараз відкрито
    var last = '';
    new MutationObserver(function () {
      var h = document.querySelector('#app h1'); if (!h) return;
      var n = h.textContent.trim(); if (!n || n === last) return; last = n;
      document.title = n + ' | Стильові рішення';
      try { var id = st && st.getItem('ss8_pid'); if (id && /^\d+$/.test(id) && !location.pathname.endsWith('product-' + id + '.html')) history.replaceState(null, '', 'product-' + id + '.html'); } catch (e) {}
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  }
})();

/* Верхнє меню доступне з будь-якого місця сторінки: воно ховається, коли
   гортаєте вниз, і повертається, коли гортаєте вгору, наводите курсор на
   верхню смугу екрана або переходите на нього клавішею Tab. */
(function () {
  var root = document.documentElement, lastY = window.scrollY, nearTop = false;
  var SHOW_AT = 120; // до цієї висоти меню просто стоїть на своєму місці
  function header() { return document.querySelector('#app header'); }
  function set(hidden) {
    root.classList.toggle('hd-hide', hidden);
    root.classList.toggle('hd-stuck', window.scrollY > 8);
  }
  function onScroll() {
    var y = window.scrollY, h = header();
    var focused = h && h.contains(document.activeElement);
    if (Math.abs(y - lastY) < 4 && y >= SHOW_AT) return;
    if (y < SHOW_AT || nearTop || focused) set(false);
    else set(y > lastY);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('mousemove', function (e) {
    var h = header(), limit = (h ? h.offsetHeight : 76) + 24;
    var now = e.clientY <= limit;
    if (now !== nearTop) { nearTop = now; if (now) set(false); else onScroll(); }
  }, { passive: true });
  document.addEventListener('focusin', function (e) { var h = header(); if (h && h.contains(e.target)) set(false); });
  set(false);
})();

/* Головна 3D-сцена у кадрі → html.in-story (на десктопі над нею не показуємо нижню панель,
   щоб вона не закривала підписи розділів сцени). Блок шукаємо щоразу: шаблон перемальовує його. */
(function () {
  var de = document.documentElement;
  function check() {
    var st = document.querySelector('.story');
    var on = false;
    if (st) { var r = st.getBoundingClientRect(); on = r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; }
    if (on !== de.classList.contains('in-story')) de.classList.toggle('in-story', on);
  }
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  addEventListener('load', check);
  setTimeout(check, 400); setTimeout(check, 1500);
})();
