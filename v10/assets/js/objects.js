(function(){
/* Обʼєкти: сторінка з реалізаціями. Щоб додати обʼєкт, заповніть запис у CASES; порожнє поле показується підказкою в дужках.
   Фото кладіть в assets/img/objects/ (2:1 для великого кадру першого обʼєкта, 3:2 для решти, 4:5 для деталі, від 1600 px по довгій стороні).
   mats — номери товарів із каталогу. Коли всі поля заповнені, приберіть robots: 'noindex' у tools/build-pages.mjs. */
const D = window.SS_DATA;
const CASES = [
  { name: '', city: '', year: '', arch: '', area: '', task: '', made: '', mats: [], photo: null, details: [null, null] },
  { name: '', city: '', year: '', arch: '', area: '', mats: [], photo: null },
  { name: '', city: '', year: '', arch: '', area: '', mats: [], photo: null },
];
class Component extends DCLogic {}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const or = (v, t) => (v ? esc(v) : '[' + t + ']');
const pic = (p, label, hint, cls) => (p ? '<figure class="' + cls + '"><img src="' + esc(p.src) + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></figure>'
  : '<div class="slot ' + cls + '"><svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 0 100 100M100 0 0 100" stroke="#1A1C1A" stroke-opacity=".22" vector-effect="non-scaling-stroke"></path></svg><p>[' + label + ']<small>' + hint + '</small></p></div>');
const mat = (c) => c.mats.map((id) => { const p = D.products.find((x) => x.id === id); return p ? '<a href="product-' + id + '.html">' + esc(p.n) + '</a>' : ''; }).filter(Boolean).join('<br>') || '[товар із каталогу]';
const facts = (c) => '<dl class="tb">' + [['Місто', or(c.city, 'місто')], ['Рік', or(c.year, 'рік')], ['Архітектор', or(c.arch, 'бюро')], ['Площа стелі', or(c.area, 'м²')], ['Матеріал', mat(c)]].map((r) => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>';
const [A, ...rest] = CASES;

DC.register("Page",Component);DC.template("Page", `
<div class="pg">
<dc-import name="Header" cur="objects"></dc-import><main id="main" tabindex="-1">
<div class="wrap" data-keep>
<header class="gr oh"><h1>Обʼєкти</h1><p>Готові приміщення з нашими матеріалами: яка стеля, хто проєктував, скільки квадратних метрів.</p></header>

<article>
<div class="st"><span><b></b>` + or(A.city, 'місто') + ', ' + or(A.year, 'рік') + `</span><h2>` + or(A.name, 'Назва обʼєкта') + `</h2></div>
` + pic(A.photo, 'ФОТО ОБʼЄКТА', 'загальний план зі стелею, широкий кадр 2:1, денне світло', 'o-main') + `
<div class="gr ob"><div class="of">` + facts(A) + `</div><div class="ot"><h3>Задача</h3><p>` + or(A.task, 'що було потрібно: призначення приміщення, висота, шум, комунікації') + `</p><h3>Стеля</h3><p>` + or(A.made, 'що зробили: система, крок, колір, світло, скільки тривав монтаж') + `</p></div></div>
<div class="gr od">` + pic(A.details[0], 'ФОТО: ДЕТАЛЬ', 'стик, кут або кріплення зблизька, 4:5', 'd1') + pic(A.details[1], 'ФОТО: ВЕЧІР', 'той самий простір з увімкненим світлом, 3:2', 'd2') + `</div>
</article>
` + rest.map((c, i) => `
<article class="sec">
<div class="st"><span><b></b>` + or(c.city, 'місто') + ', ' + or(c.year, 'рік') + `</span><h2>` + or(c.name, 'Назва обʼєкта') + `</h2></div>
<div class="gr oc` + (i % 2 ? ' oc-r' : '') + `">` + pic(c.photo, 'ФОТО ОБʼЄКТА', 'горизонтальний кадр 3:2, денне світло', 'o-c') + `<div class="of">` + facts(c) + `</div></div>
</article>`).join('') + `

<section class="sec oz"><div class="gr"><h2>Порахуємо стелю для вашого обʼєкта</h2><div><a href="index.html#request" class="b">Надіслати план</a><a href="tel:+380962756011" class="tl num">+38 096 275 60 11</a></div></div></section>
</div>
</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
