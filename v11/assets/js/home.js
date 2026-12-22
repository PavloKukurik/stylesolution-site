(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { pk: 'all', tick: 0, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {}, sent: null, busy: false, reached: false };
}
componentDidMount() {
this.sync = () => this.setState({ tick: this.state.tick + 1 });
window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync);
}
componentWillUnmount() { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); }
renderVals() {
const s = this.state, quote = D.quote();
const AW = [['c', 'Бетон', 0, 0, 'Стеля без панелей: звук довго відбивається від бетону'],
  ['p', 'Plano 25', 0.35, 1022, 'HERADESIGN Plano 25 мм · αw 0,35 за паспортом'],
  ['m', 'Macro 25', 0.65, 1020, 'HERADESIGN Macro 25 мм · αw 0,65 за паспортом'],
  ['f', 'Fine 25', 0.75, 1019, 'HERADESIGN Fine 25 мм, вата 50 мм · αw 0,75 за паспортом'],
  ['F', 'Fine 35', 0.8, 1019, 'HERADESIGN Fine 35 мм, вата 50 мм · αw 0,80 за паспортом']];
const ua = (x) => x.toFixed(2).replace('.', ','), ua1 = (x) => x.toFixed(1).replace('.', ',');
const rtOf = (aw) => 0.161 * 256 / (80 * Math.max(aw, 0.02) + 80 * 0.03 + 115.2 * 0.05);
const v = {
  qn: quote.length, accent: this.props.accent ?? '#C3A475',
  aws: AW.map((a) => ({ t: a[2] ? 'HERADESIGN ' + a[1] : a[1], v: a[2] ? ua(a[2]) : '—', rt: ua1(rtOf(a[2])), pid: a[3] || '', no: !a[3] })),
};
const all = D.list(D.get).filter((p) => p.status === 'pub'), byId = {}; all.forEach((p) => { byId[p.id] = p; });
const CATS = D.allCats(D.get), subName = {}; CATS.forEach((c) => (c.subs || []).forEach((x) => { subName[x.id] = x.n; }));
const row = (pid) => { const p = byId[pid]; if (!p) return null; const on = quote.includes(pid);
  return { id: p.id, n: p.n, img: D.thumb(p.img), set: D.thumbSet(p.img), key: p.k || '', sub: subName[p.s] || '', pr: D.priceText(p), u: D.unitText(p), on: on ? 'true' : 'false', cls: on ? 'on' : '', label: D.qLabel(p, on), toggle: () => D.toggle(pid) }; };
/* «Вибрані товари»: швидкі таби за розділами; «Усі» — добірка редакції, розділ — перші чотири товари з фото */
const PK = [['all', 'Усі'], [506, 'Плити'], [501, 'Грильято'], [502, 'Рейкові'], [503, 'Сітчасті'], [505, 'Акустичні панелі'], [508, 'Звукоізоляція']];
const pk = PK.some((t) => t[0] === s.pk) ? s.pk : 'all';
const swap = (id) => { if (id === this.state.pk) return; const c = document.querySelector('.pick .cards'); if (c && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { c.classList.add('sw'); setTimeout(() => { this.setState({ pk: id }); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('sw'))); }, 180); } else this.setState({ pk: id }); };
v.pkt = PK.map((t) => ({ n: t[1], on: t[0] === pk ? 'true' : 'false', set: () => swap(t[0]) }));
v.feat = (pk === 'all' ? [1005, 1028, 1001, 1038, 1011, 1019, 1072, 1017] : all.filter((p) => p.c === pk && p.img).slice(0, 4).map((p) => p.id)).map(row).filter(Boolean);
const pkc = CATS.find((c) => c.id === pk);
v.pkHref = pkc ? 'catalog.html?cat=' + pk : 'catalog.html'; v.pkLink = pkc ? 'Усі товари розділу «' + pkc.n + '»' : 'Відкрити весь каталог'; v.pkCat = pkc ? String(pk) : '';
v.pl = [1027, 1036, 1048, 1070, 1074, 1080, 1088].map(row).filter(Boolean);
const g = (n) => n + ' ' + D.goods(n), m = {};
all.forEach((p) => { m['s' + p.s] = (m['s' + p.s] || 0) + 1; m['c' + p.c] = (m['c' + p.c] || 0) + 1; });
v.n = {}; Object.keys(m).forEach((k) => { v.n[k] = g(m[k]); });
const np = all.filter(D.hasPrice).length;
v.nAll = all.length; v.nAllT = D.form(all.length, ['товар у каталозі', 'товари в каталозі', 'товарів у каталозі']);
v.nPr = np; v.nPrT = D.form(np, ['позиція з ціною', 'позиції з ціною', 'позицій із ціною']);
v.nCat = CATS.length; v.nCatW = D.form(CATS.length, ['розділ', 'розділи', 'розділів']); v.nCatT = D.form(CATS.length, ['розділ', 'розділи', 'розділів']);
v.total = g(all.length); v.priced = np + ' ' + D.form(np, ['позиція', 'позиції', 'позицій']);
v.cats = CATS.filter((c) => m['c' + c.id]).map((c) => ({ id: c.id, n: c.n, img: D.src(D.tile[c.id] || '') || (all.find((p) => p.c === c.id) || {}).img || '', from: D.from(all.filter((p) => p.c === c.id)), cnt: m['c' + c.id], cntT: v.n['c' + c.id], subs: (c.subs || []).map((x) => x.n).join(', ') }));
/* колекція: спершу фото інтерʼєрів, далі три предметні кадри одним рядом */
const ORD = [502, 501, 503, 505, 504, 506, 507, 508], LAY = { 502: 'c-xl', 501: 'c-l' };
v.cats = ORD.map((id) => v.cats.find((c) => c.id === id)).filter(Boolean).concat(v.cats.filter((c) => !ORD.includes(c.id))).map((c) => { const t = D.thumb(c.img), cls = LAY[c.id] || ''; return { ...c, cls, tn: t || c.img, tw: t && t !== c.img ? t + ' 640w, ' + c.img + ' 1000w' : '', sz: cls === 'c-xl' ? '(max-width: 760px) 100vw, 58vw' : cls === 'c-l' ? '(max-width: 760px) 100vw, 42vw' : '(max-width: 760px) 100vw, (max-width: 1180px) 50vw, 33vw', w: 1000, h: 750 }; });
const noEp = !(window.SS_CONFIG && window.SS_CONFIG.formEndpoint);
const f = s.f, set = (k) => (e) => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: false } });
Object.assign(v, {
  moreOn: !!s.more, moreOff: !s.more, openMore: () => { this.setState({ more: true }); setTimeout(() => { const b = document.querySelector('#request .ch'); if (b) b.focus(); }, 60); },
  fName: f.name, fPhone: f.phone, fArea: f.area, fMsg: f.msg,
  setName: set('name'), setPhone: set('phone'), setArea: set('area'), setMsg: set('msg'),
  eName: s.err.name ? 'err' : '', eNameA: s.err.name ? 'true' : 'false', eNameT: !!s.err.name,
  ePhone: s.err.phone ? 'err' : '', ePhoneA: s.err.phone ? 'true' : 'false', ePhoneT: !!s.err.phone,
  needs: ['Плити для стелі', 'Підвісна система', 'Грильято', 'Рейкова стеля', 'Сітчаста стеля', 'Акустичні панелі', 'Звукоізоляція', 'Освітлення'].map((n) => ({ n, on: f.needs.includes(n) ? 'true' : 'false', toggle: () => { const cur = this.state.f.needs; this.setState({ f: { ...this.state.f, needs: cur.includes(n) ? cur.filter((x) => x !== n) : cur.concat(n) } }); } })),
  sentOk: !!s.sent && s.reached, sentLocal: !!s.sent && !s.reached, notSent: !s.sent, sentPhone: s.sent ? s.sent.phone : '', sms: s.sent ? s.sent.sms : '',
  busyCls: s.busy ? 'busy' : '', busy: s.busy, busyT: s.busy ? 'Надсилаємо' : (noEp ? 'Сформувати заявку' : 'Надіслати заявку'), noEp,
  again: () => this.setState({ sent: null }),
  submit: (e) => {
    e.preventDefault(); if (this.state.busy) return;
    const err = { name: !f.name.trim(), phone: f.phone.replace(/\D/g, '').length < 9 };
    if (err.name || err.phone) { this.setState({ err }); setTimeout(() => { const b = document.querySelector('#request .err'); if (b) b.focus(); }, 60); return; }
    const req = D.get('ss8_req', []);
    req.unshift({ id: 'r' + Date.now(), at: Date.now(), type: 'Прорахунок обʼєкта', name: f.name.trim(), phone: f.phone.trim(), area: f.area, needs: f.needs, msg: f.msg, items: [], status: 'new' });
    D.set('ss8_req', req);
    const text = ['Заявка з сайту: ' + f.name.trim() + ', ' + f.phone.trim(), f.area && 'площа ' + f.area + ' м²', f.needs.join(', '), f.msg].filter(Boolean).join('. ');
    const sent = { phone: f.phone.trim(), sms: 'sms:+380962756011?&body=' + encodeURIComponent(text) };
    this.setState({ busy: true });
    Promise.resolve(window.SS_SEND ? window.SS_SEND(req[0]) : false).catch(() => false).then((ok) => {
      this.setState({ busy: false, reached: !!ok, sent, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {} });
      setTimeout(() => { const b = document.querySelector('#request .okp'); if (b) b.focus(); }, 80);
    });
  }
});
return v;
}
}

/* Шматки розмітки, що повторюються */
const AR = '<svg class="ar" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9h11M10 4.5 14.5 9 10 13.5" fill="none" stroke="currentColor" stroke-width="1.6"></path></svg>';
const btn = (href, t, cls, at) => '<a href="' + href + '" class="b ' + cls + '" data-mag ' + (at || '') + '><span class="rl" data-t="' + t + '"><span>' + t + '</span></span>' + (cls.includes('b1') ? AR : '') + '</a>';
const PLUS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const SYS = [
  { a: '.098', b: '.155', h: 'Лишається тільки стеля', p: 'Рейки KRAFT³ ідуть із кроком 104 мм, між ними три лінії світла KRAFT LED.', img: 'light' },
  { a: '.262', b: '.392', h: 'З чого складається стеля', dm: 1, img: 'build' },
  { a: '.434', b: '.468', h: 'Рейка сідає на замок', p: 'Замки йдуть через 52 мм, тому крок стелі завжди кратний 52.', dm: 1, img: 'lock' },
  { a: '.53', b: '.562', h: 'Рейкова', p: 'Рейка шириною 35 або 88 мм. Крок кратний 52 мм, висоту можна чергувати.', cat: 502, subs: [[604, 'Кубоподібна рейка'], [605, 'Пластинчаста рейка'], [606, 'Траверси']], img: 'rail' },
  { a: '.588', b: '.62', h: 'Грильято', p: 'Модуль 600 × 600 мм із профілів 9 або 15 мм. Понад 60% площі відкрито.', cat: 501, subs: [[601, 'Класичне грильято'], [602, 'Грильято GLK'], [603, 'Грильято «жалюзі»']], img: 'grid' },
  { a: '.648', b: '.682', h: 'Сітчаста', p: 'Плити KRAFT Mesh у профілях 15 або 24 мм.', cat: 503, subs: [[607, 'Сітчасті плити'], [608, 'Акустичне полотно SOUNDTEX®']], img: 'mesh' },
  { a: '.842', b: '.874', h: 'HERADESIGN Fine', p: 'Тонке деревне волокно, у якому губиться звук.', cat: 505, subs: [[610, 'Панелі з деревної вовни'], [611, 'Негорючі панелі A2'], [612, 'Бафли та Creative']], img: 'fibre' },
  { a: '.935', b: '2', h: 'Світло живе в стелі', p: 'Профіль KRAFT LED 24 × 8 мм: 3217 лм при 29,3 Вт, кут 120°.', cat: 504, subs: [[609, 'Світлодіодні профілі']], img: 'night' },
];
const tag = (k, b, t) => '<div class="tag' + (k === 'led' ? ' r' : '') + '" data-tag="' + k + '"><i></i><span>' + b + (t ? '<small class="num">' + t + '</small>' : '') + '</span></div>';
const GAL = [['9ab67700a7cd0ce780002a72d8608214', 'Ресторан', 'Кубоподібна рейка KRAFT³', 1005, 'g-t'], ['9464aafbaab5a4a1ce6e8880a9f79dc0', 'Басейн', 'Грильято KRAFT', 1001, 'g-w'], ['18058561fa0c375999f54fb0cca6ec3e', 'Спортзал', 'HERADESIGN® Fine', 1019, 'g-t'], ['8d512f720546374bea1014916619936f', 'Лобі', 'KRAFT Mesh', 1011, 'g-w'], ['53af5da15a26b4482be241ce7316c25e', 'Переговорна', 'Грильято «жалюзі»', 1004, 'g-w'], ['225e652f6366eb803a495670ac52d274', 'Торговий зал', 'Гнучка траверса KRAFT', 1010, 'g-t'], ['9af718a011caf23a6732528021158fc2', 'Переговорна', 'KRAFT LED', 1017, 'g-w']];

const ART = (s) => '<article class="cap' + (s.cls ? ' ' + s.cls : '') + '" data-cap data-a="' + s.a + '" data-b="' + s.b + '">' + (s.img ? '<img class="fr" src="assets/film/' + s.img + '.webp" width="1440" height="900" alt="" loading="lazy" decoding="async">' : '') + '<h2>' + s.h + '</h2>' + (s.p ? '<p>' + s.p + '</p>' : '') + (s.dm ? '<small class="dm">Демонстраційна модель за розмірами з каталогу</small>' : '') + (s.subs ? '<ul class="subs">' + s.subs.map((x) => '<li><a href="catalog.html?cat=' + s.cat + '&amp;sub=' + x[0] + '" data-cat="' + s.cat + '" data-sub="' + x[0] + '"><span>' + x[1] + '</span><span class="num">{{n.s' + x[0] + '}}</span>' + AR + '</a></li>').join('') + '</ul>' : '') + (s.cat ? '<a class="tl" href="catalog.html?cat=' + s.cat + '" data-cat="' + s.cat + '">Дивитися<span class="vh">: ' + s.h + '</span>' + AR + '</a>' : '') + '</article>';
DC.register("Page",Component);DC.template("Page", `
<div class="pg">
<dc-import name="Header" tone="dark"></dc-import><main id="main" tabindex="-1">

<section class="story" aria-label="Стеля зсередини" data-keep>
<div class="pin">
<div class="view"><picture><source media="(max-aspect-ratio: 14/25)" srcset="assets/film/poster-tall.webp"><source media="(max-aspect-ratio: 4/5)" srcset="assets/film/poster-tab.webp"><source media="(max-aspect-ratio: 8/5)" srcset="assets/film/poster-mid.webp"><img src="assets/film/poster.webp" width="1920" height="1080" alt="Світла кімната з рейковою стелею під дуб, зеленими панелями HERADESIGN на задній стіні, бетонною стіною праворуч і вікном на гори" fetchpriority="high"></picture><canvas class="stage" aria-hidden="true"></canvas></div>
<a class="skipf" href="#catalog">Пропустити історію</a>
<div class="cap hero on" data-cap data-a="-1" data-b=".055"><h1>Архітектурні стелі <br>для тихих приміщень</h1><div class="acts">` + btn('#request', 'Надіслати план', 'b1 b-inv') + `<a href="catalog.html" class="tl">Каталог` + AR + `</a></div>
<button type="button" class="sw" aria-pressed="false" data-light><i aria-hidden="true"></i><span>Світло</span></button></div>
` + SYS.slice(0, 6).map(ART).join('\n') + `
<div class="cap quiet" data-cap data-a=".712" data-b=".814" id="acoustics"><img class="fr" src="assets/film/quiet.webp" width="1440" height="900" alt="" loading="lazy" decoding="async">
<p class="q-res"><span class="q-num num">4,2</span><span class="q-s">с</span></p>
<div class="q-side"><h2>Стеля гасить відлуння</h2>
<fieldset><legend class="vh">Стеля в кімнаті</legend><label><input type="radio" name="q" value="0" checked><span>Бетон</span><b class="num">4,2 с</b><span class="q-bar" aria-hidden="true"><i></i></span></label><label><input type="radio" name="q" value="1"><span>HERADESIGN</span><b class="num">0,6 с</b><span class="q-bar q-b1" aria-hidden="true"><i></i></span></label></fieldset>
<button type="button" class="b b1 q-clap"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path class="q-i" d="M3 8.5v5h3.2L11 17.2V4.8L6.2 8.5H3zM14 8.2a4 4 0 0 1 0 5.6M16.6 5.6a7.6 7.6 0 0 1 0 10.8"></path><path class="q-x" d="M6 6h10v10H6z" fill="currentColor"></path></svg><span>Почути відлуння</span></button>
<p class="q-note"><span>Ілюстративна модель</span><button type="button" class="q-how" aria-haspopup="dialog">Як пораховано</button></p></div></div>
` + SYS.slice(6).map(ART).join('\n') + `
<div class="tags" aria-hidden="true">` + tag('slab', 'Перекриття') + tag('hanger', 'Підвіс') + tag('traverse', 'Траверса', '28 мм') + tag('rail', 'Рейка KRAFT³', '35 × 75 мм') + tag('led', 'KRAFT LED', '24 × 8 мм') + `<div class="dim"><i></i><b class="num">52 мм</b></div></div>
<nav class="stabs" aria-label="Системи стель">` + [['rail', 'Рейкова'], ['grid', 'Грильято'], ['mesh', 'Сітчаста'], ['fibre', 'Акустична'], ['night', 'Освітлення']].map((x) => '<button type="button" data-go="' + x[0] + '">' + x[1] + '</button>').join('') + `</nav>
<nav class="fbar" aria-label="Сцени історії"><i aria-hidden="true"></i>` + [['room', 6, 'Кімната'], ['light', 8.5, 'Світло'], ['gap', 9, 'Проміжок'], ['build', 17, 'Конструкція'], ['lock', 8.5, 'Замок'], ['rail', 7, 'Рейкова'], ['grid', 5.8, 'Грильято'], ['mesh', 6.2, 'Сітчаста'], ['quiet', 13, 'Тиша'], ['fibre', 6.5, 'HERADESIGN'], ['night', 12.5, 'Ніч']].map((x) => '<button type="button" data-go="' + x[0] + '" style="width:' + x[1] + '%"><span>' + x[2] + '</span></button>').join('') + `</nav>
</div>
<dialog class="how" aria-labelledby="howh"><form method="dialog"><button class="how-x" aria-label="Закрити"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"></path></svg></button></form>
<h2 id="howh">Як пораховано</h2><p>Відлуння — час, за який оплеск згасає на 60 дБ. Панелі забирають частину енергії кожної хвилі; цю здатність позначають αw: 0 — усе відбивається, 1 — усе поглинається.</p>
<table><thead><tr><th scope="col">Стеля</th><th scope="col">αw</th><th scope="col">Відлуння</th></tr></thead><tbody><sc-for list="{{aws}}" as="a"><tr><th scope="row"><sc-if value="{{a.pid}}"><a href="product-{{a.pid}}.html">{{a.t}}</a></sc-if><sc-if value="{{a.no}}">{{a.t}}</sc-if></th><td class="num">{{a.v}}</td><td class="num">{{a.rt}} с</td></tr></sc-for></tbody></table>
<p>Формула Себіна, приміщення 10 × 8 × 3,2 м: уся стеля в панелях, стіни бетонні (α 0,05), підлога 0,03, без меблів і людей. Настінних панелей з анімації розрахунок не враховує. αw — одне число для всіх частот, тож це наближення; значення взято з паспортів HERADESIGN. Для вашого приміщення потрібен акустичний розрахунок.</p>
<a class="tl" href="assets/docs/heradesign-fine-datasheet.pdf" target="_blank" rel="noopener">Паспорт HERADESIGN Fine, PDF` + AR + `</a></dialog>
</section>

<section class="lab" data-keep aria-labelledby="labh">
<div class="wrap labw">
<header><h2 id="labh">Зразок у руках</h2><div class="labt" role="tablist" aria-label="Матеріал"></div></header>
<div class="labs"><canvas class="stage" tabindex="0" role="img" aria-label="Тривимірний зразок. Стрілки обертають, плюс і мінус змінюють масштаб"></canvas><div class="labdim" aria-hidden="true"></div><div class="labn"><b></b><b></b></div>
<div class="labz"><button type="button" data-z="out" aria-label="Віддалити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12"></path></svg></button><button type="button" data-z="in" aria-label="Наблизити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M9 3v12"></path></svg></button><button type="button" data-z="re" aria-label="Повернути початковий вигляд"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 6.5A6 6 0 1 1 3 10M4 2.5v4h4"></path></svg></button></div></div>
<div class="labp">
<div class="labo"></div>
<div class="labm"><p class="labk num" aria-live="polite"></p><ul></ul></div>
<div class="labi"><button type="button" class="b b1 labq" data-mag><span class="rl"><span>Додати в запит</span></span></button><div class="laba"><a class="tl labl" href="product-1005.html">Сторінка товару` + AR + `</a><button type="button" class="tl labc" aria-pressed="false"><span class="rl"><span>Порівняти</span></span></button></div><p class="demo">Демонстраційна модель, колір орієнтовний</p></div>
</div>
</div>
</section>

<section class="wav" aria-labelledby="wavh" data-keep>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="wavt"><div class="wrap"><h2 id="wavh">Хвиляста стеля з прямих рейок</h2><a href="product-1010.html" class="tl" data-pid="1010">Гнучка траверса KRAFT` + AR + `</a></div></div>
</section>

<section class="idx" id="catalog" data-keep aria-labelledby="idxh">
<div class="wrap">
<div class="idxt"><h2 id="idxh">Колекція</h2><div class="acts"><a href="catalog.html" class="tl">Увесь каталог` + AR + `</a><a href="catalog.html?view=list" data-view="list" class="tl">Прайс-лист` + AR + `</a></div></div>
<div class="colw"><ul class="col"><sc-for list="{{cats}}" as="c"><li><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}" data-img="{{c.img}}"><img src="{{c.tn}}" width="96" height="72" alt="" loading="lazy" decoding="async"><span class="cn">{{c.n}}</span><span class="cc num">{{c.cntT}}</span><span class="cf num">{{c.from}}</span></a></li></sc-for></ul><div class="colv" aria-hidden="true"></div></div>
</div>
</section>

<section class="rq" id="request" aria-labelledby="rqh">
<div class="wrap rqw">
<div class="rql"><div><h2 id="rqh">Розрахунок за планом</h2><p>Надішліть план або площу, і менеджер передзвонить із розрахунком матеріалів і ціною.</p></div><a href="tel:+380962756011" class="rqc num">+38 096 275 60 11</a></div>
<div class="rqr">
<sc-if value="{{sentOk}}"><div class="okp" role="status" tabindex="-1"><h3>Заявку надіслано</h3><p>Менеджер зателефонує на номер {{sentPhone}}, щоб уточнити деталі.</p><button type="button" class="tl" onClick="{{again}}">Надіслати ще одну</button></div></sc-if>
<sc-if value="{{sentLocal}}"><div class="okp" role="status" tabindex="-1"><h3>Лишився один крок</h3><p>Заявку сформовано, але сайт поки не передає її менеджеру сам. Надішліть її повідомленням або зателефонуйте, і менеджер одразу візьме її в роботу.</p><div class="acts"><a class="b b1 b-inv" href="{{sms}}"><span class="rl"><span>Надіслати SMS</span></span></a><a class="tl num" href="tel:+380962756011">+38 096 275 60 11</a></div><button type="button" class="tl" onClick="{{again}}">Заповнити ще одну заявку</button></div></sc-if>
<sc-if value="{{notSent}}"><form onSubmit="{{submit}}" novalidate>
<div class="f2"><label class="ff"><span>Імʼя</span><input class="{{eName}}" name="name" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}"><small class="errt">Вкажіть, як до вас звертатися</small></sc-if></label>
<label class="ff"><span>Телефон</span><input class="{{ePhone}} num" name="phone" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}"><small class="errt">Вкажіть номер, щоб менеджер міг передзвонити</small></sc-if></label></div>
<sc-if value="{{moreOff}}"><button type="button" class="more" aria-expanded="false" onClick="{{openMore}}">Додати деталі</button></sc-if><sc-if value="{{moreOn}}"><fieldset><legend>Тип стелі <small>необовʼязково</small></legend><div class="chs"><sc-for list="{{needs}}" as="n"><button type="button" class="ch" aria-pressed="{{n.on}}" onClick="{{n.toggle}}">{{n.n}}</button></sc-for></div></fieldset>
<div class="f2"><label class="ff"><span>Площа, м² <small>необовʼязково</small></span><input class="num" name="area" inputmode="numeric" value="{{fArea}}" onChange="{{setArea}}"></label>
<label class="ff"><span>Коментар <small>необовʼязково</small></span><input name="msg" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Тип приміщення, висота, терміни"></label></div></sc-if>
<div class="fsub"><button type="submit" class="b b1 b-inv {{busyCls}}" data-mag disabled="{{busy}}"><span class="rl"><span>{{busyT}}</span></span>` + AR + `</button><sc-if value="{{noEp}}"><p class="fnote">Онлайн-надсилання ще не підключене: після натискання підготуємо SMS із заявкою на наш номер.</p></sc-if></div>
</form></sc-if>
</div>
</div>
</section>

</main><dc-import name="Footer"></dc-import>
<nav class="mb" aria-label="Швидкі дії"><a href="tel:+380962756011">Подзвонити</a><a href="#request">Надіслати план</a></nav>
</div>
`);
})();
