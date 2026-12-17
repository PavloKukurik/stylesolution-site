(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { aw: 0.85, tick: 0, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {}, sent: null, busy: false, reached: false };
}
componentDidMount() {
this.sync = () => this.setState({ tick: this.state.tick + 1 });
window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync);
setTimeout(() => this.acouInit(), 60);
}
componentWillUnmount() { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); if (this.acOff) this.acOff(); }
acouInit() {
/* Поглинання звуку в розрізі кімнати. Звук від джерела розходиться хвилею; відбиття від стін, підлоги й стелі
   малюються як хвилі від уявних (дзеркальних) джерел, тож геометрія відбиттів точна. Стіни й підлога повертають 90 % енергії,
   стеля повертає 1 − αw. Знизу шкала часу: що й коли чує слухач (пряма хвиля, потім відбиття). Принцип, а не акустичний розрахунок. */
let cv = document.querySelector('.acv'); if (!cv || !cv.getContext) return;
if (window.__acOff) window.__acOff();
let ctx = cv.getContext('2d');
const calm = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const T = 3.2, WALL = 0.9;
const S = { w: 0, h: 0, d: 1, t: 0.4, raf: 0, vis: true, last: 0, aw: -1, g: null };
const AW = () => Math.max(0, Math.min(1, Number(this.state.aw) || 0));
const size = () => { const r = cv.getBoundingClientRect(); S.d = Math.min(2, window.devicePixelRatio || 1); S.w = r.width; S.h = r.height; cv.width = Math.round(r.width * S.d); cv.height = Math.round(r.height * S.d); ctx.setTransform(S.d, 0, 0, S.d, 0, 0); S.g = null; };
const ensure = () => { const c = document.querySelector('.acv'); if (!c) return false; if (c !== cv) { cv = c; ctx = c.getContext('2d'); S.g = null; } const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { size(); return 'resized'; } return true; };
/* геометрія й уявні джерела; перераховується при зміні розміру або αw */
const geo = () => {
  const aw = AW(); if (S.g && S.aw === aw) return S.g; S.aw = aw;
  const W = S.w, H = S.h, narrow = W < 520, th = Math.max(10, H * 0.04);
  const R = { l: 1, r: W - 1, t: 16 + th, b: H * (narrow ? 0.62 : 0.68), th };
  const rw = R.r - R.l, rh = R.b - R.t, src = { x: R.l + rw * 0.18, y: R.b - rh * 0.22 }, ear = { x: R.l + rw * 0.8, y: R.b - rh * 0.3 };
  const c = rw / 0.95, imgs = [];
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    if (Math.abs(i) + Math.abs(j) > 7) continue;
    const x = i % 2 === 0 ? R.l + i * rw + (src.x - R.l) : R.l + (i + 1) * rw - (src.x - R.l);
    const y = j % 2 === 0 ? R.t + j * rh + (src.y - R.t) : R.t + (j + 1) * rh - (src.y - R.t);
    const nc = j < 0 ? Math.ceil(-j / 2) : Math.floor(j / 2), nf = Math.abs(j) - nc, nw = Math.abs(i);
    const e = Math.pow(1 - aw, nc) * Math.pow(WALL, nf + nw);
    const dist = Math.hypot(ear.x - x, ear.y - y), at = dist / c;
    if (e < 0.004 || at > T * 0.95) continue;
    imgs.push({ x, y, e, at, n: nc + nf + nw, ceil: nc > 0, amp: e / (0.35 + dist / rw) });
  }
  imgs.sort((a, b) => a.at - b.at);
  const amax = imgs.length ? imgs[0].amp : 1;
  return (S.g = { R, src, ear, c, imgs, amax, narrow });
};
const brass = (a) => 'rgba(201,168,112,' + a.toFixed(3) + ')', sheet = (a) => 'rgba(237,236,230,' + a.toFixed(3) + ')';
const draw = () => {
  const W = S.w, H = S.h; if (!W || !H) return; const G = geo(), { R, src, ear, c, imgs } = G, aw = AW(), t = S.t;
  ctx.clearRect(0, 0, W, H);
  /* стеля: смуга панелей; чим більший αw, тим помітніша волокниста фактура */
  const n = G.narrow ? 6 : 9, gap = (R.r - R.l) / n;
  for (let k = 0; k < n; k++) {
    const x = R.l + k * gap + 2, w = gap - 4, y = R.t - R.th - 3;
    ctx.fillStyle = 'rgba(' + Math.round(70 + 120 * aw) + ',' + Math.round(80 + 86 * aw) + ',' + Math.round(76 + 44 * aw) + ',' + (0.55 + 0.4 * aw).toFixed(2) + ')'; ctx.fillRect(x, y, w, R.th);
    ctx.strokeStyle = 'rgba(40,34,24,' + (0.5 * aw).toFixed(2) + ')'; ctx.lineWidth = 1;
    for (let q = 0; q < 6; q++) { const fx = x + (q + 0.5) * w / 6; ctx.beginPath(); ctx.moveTo(fx - 3, y + 2); ctx.lineTo(fx + 3, y + R.th - 2); ctx.stroke(); }
    ctx.strokeStyle = sheet(0.16); ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, 0); ctx.stroke();
  }
  /* стіни й підлога */
  ctx.strokeStyle = sheet(0.28); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(R.l, R.t - R.th - 3); ctx.lineTo(R.l, R.b); ctx.lineTo(R.r, R.b); ctx.lineTo(R.r, R.t - R.th - 3); ctx.stroke();
  /* хвилі: пряма й відбиті, обрізані кімнатою */
  ctx.save(); ctx.beginPath(); ctx.rect(R.l, R.t, R.r - R.l, R.b - R.t); ctx.clip();
  const fade = Math.min(1, t / 0.08) * (1 - Math.pow(t / T, 3));
  for (const im of imgs) {
    const r = c * t, dsrc = Math.hypot(im.x - src.x, im.y - src.y); if (r <= 0) continue;
    // хвиля від уявного джерела з'являється в кімнаті лише після відбиття; слабне з відстанню
    const a = Math.min(1, im.e * 1.15) * fade / (1 + r / (R.r - R.l) * 0.9); if (a < 0.015) continue;
    if (im.n && r < dsrc * 0.5) continue;
    ctx.lineWidth = im.n ? 1.1 : 1.6; ctx.strokeStyle = im.n ? (im.ceil ? brass(a * 0.85) : sheet(a * 0.55)) : brass(Math.min(1, a * 1.1));
    ctx.beginPath(); ctx.arc(im.x, im.y, r, 0, Math.PI * 2); ctx.stroke();
    if (!im.n) { ctx.lineWidth = 6; ctx.strokeStyle = brass(a * 0.08); ctx.beginPath(); ctx.arc(im.x, im.y, Math.max(0, r - 4), 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
  /* джерело й слухач */
  ctx.fillStyle = '#F7F6F1'; ctx.beginPath(); ctx.arc(src.x, src.y, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = sheet(0.9); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ear.x, ear.y, 5, 0, Math.PI * 2); ctx.stroke();
  const heard = imgs.filter((im) => im.at <= t && t - im.at < 0.12).reduce((s, im) => s + im.amp, 0) / G.amax;
  if (heard > 0.02) { ctx.strokeStyle = brass(Math.min(0.8, heard * 0.6)); ctx.beginPath(); ctx.arc(ear.x, ear.y, 9 + 5 * Math.min(1, heard), 0, Math.PI * 2); ctx.stroke(); }
  ctx.font = '13px "Fixel Text", system-ui, sans-serif'; ctx.fillStyle = sheet(0.66); ctx.textAlign = 'left'; ctx.fillText('Джерело', src.x + 12, src.y + 4); ctx.textAlign = 'right'; ctx.fillText('Слухач', ear.x - 14, ear.y + 4);
  /* шкала часу: кожне відбиття приходить до слухача окремим імпульсом */
  const tl = { l: R.l, r: R.r, b: H - 6, h: H - R.b - (G.narrow ? 46 : 52) }, span = T * 0.95, X = (s) => tl.l + (tl.r - tl.l) * s / span;
  ctx.fillStyle = sheet(0.6); ctx.textAlign = 'left'; ctx.fillText('Що чує слухач', tl.l, R.b + 28); ctx.textAlign = 'right'; ctx.fillText('час', tl.r, R.b + 28);
  ctx.strokeStyle = sheet(0.18); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tl.l, tl.b + .5); ctx.lineTo(tl.r, tl.b + .5); ctx.stroke();
  for (const im of imgs) {
    const x = Math.round(X(im.at)) + .5, hh = Math.max(2, tl.h * Math.min(1, im.amp / G.amax)), on = im.at <= t;
    ctx.strokeStyle = on ? (im.n ? (im.ceil ? brass(0.85) : sheet(0.55)) : brass(1)) : sheet(0.1); ctx.lineWidth = im.n ? 1.2 : 2;
    ctx.beginPath(); ctx.moveTo(x, tl.b); ctx.lineTo(x, tl.b - hh); ctx.stroke();
  }
  ctx.strokeStyle = sheet(0.5); ctx.lineWidth = 1; const px = Math.round(X(Math.min(t, span))) + .5; ctx.beginPath(); ctx.moveTo(px, tl.b + 3); ctx.lineTo(px, tl.b - tl.h - 4); ctx.stroke();
};
const step = (dt) => { S.t += dt; if (S.t > T) S.t -= T; };
const loop = (ts) => { ensure(); const dt = S.last ? Math.min(0.05, (ts - S.last) / 1000) : 1 / 60; S.last = ts; step(dt); draw(); S.raf = S.vis ? requestAnimationFrame(loop) : 0; if (!S.raf) S.last = 0; };
size();
if (calm) { S.t = T * 0.55; draw(); let a0 = AW(); const iv = setInterval(() => { const r = ensure(); if (r === 'resized' || a0 !== AW()) { a0 = AW(); draw(); } }, 250); this.acOff = window.__acOff = () => clearInterval(iv); return; }
const host = cv.closest('section') || cv.parentElement;
const io = new IntersectionObserver((en) => { S.vis = en[0].isIntersecting; if (S.vis && !S.raf) S.raf = requestAnimationFrame(loop); }, { threshold: 0 });
io.observe(host);
const rs = () => { size(); if (!S.raf) draw(); }; window.addEventListener('resize', rs);
this.acOff = window.__acOff = () => { io.disconnect(); window.removeEventListener('resize', rs); if (S.raf) cancelAnimationFrame(S.raf); };
}
renderVals() {
const s = this.state, quote = D.quote();
const AW = [['HERADESIGN® Micro', 0.35, 1021], ['HERADESIGN® Macro', 0.65, 1020], ['HERADESIGN® Fine A2', 0.75, 1023], ['HERADESIGN® Fine', 0.85, 1019], ['HERADESIGN® Superfine на підвісі', 1, 1018]];
const ua = (x) => x.toFixed(2).replace('.', ',');
const hit = AW.find((a) => Math.abs(a[1] - s.aw) < 0.001);
const v = {
  qn: quote.length, accent: this.props.accent ?? '#C3A475',
  aw: s.aw, awP: (s.aw * 100).toFixed(0), awText: ua(s.aw), setAw: (e) => this.setState({ aw: Number(e.target.value) }),
  awNote: s.aw < 0.2 ? 'Гучне відлуння' : s.aw < 0.6 ? 'Відлуння тихішає' : 'Майже без відлуння',
  aws: AW.map((a) => ({ n: a[0], v: ua(a[1]), on: hit === a ? 'true' : 'false', set: () => this.setState({ aw: a[1] }) })),
};
const all = D.list(D.get).filter((p) => p.status === 'pub'), byId = {}; all.forEach((p) => { byId[p.id] = p; });
const CATS = D.allCats(D.get), subName = {}; CATS.forEach((c) => (c.subs || []).forEach((x) => { subName[x.id] = x.n; }));
const row = (pid) => { const p = byId[pid]; if (!p) return null; const on = quote.includes(pid);
  return { id: p.id, n: p.n, img: D.thumb(p.img), set: D.thumbSet(p.img), key: p.k || '', sub: subName[p.s] || '', pr: D.priceText(p), u: D.unitText(p), on: on ? 'true' : 'false', cls: on ? 'on' : '', label: D.qLabel(p, on), toggle: () => D.toggle(pid) }; };
v.feat = [1005, 1028, 1001, 1038, 1011, 1019, 1072, 1017].map(row).filter(Boolean);
v.pl = [1027, 1036, 1048, 1070, 1074, 1080, 1088].map(row).filter(Boolean);
const g = (n) => n + ' ' + D.goods(n), m = {};
all.forEach((p) => { m['s' + p.s] = (m['s' + p.s] || 0) + 1; m['c' + p.c] = (m['c' + p.c] || 0) + 1; });
v.n = {}; Object.keys(m).forEach((k) => { v.n[k] = g(m[k]); });
const np = all.filter(D.hasPrice).length;
v.nAll = all.length; v.nAllT = D.form(all.length, ['товар у каталозі', 'товари в каталозі', 'товарів у каталозі']);
v.nPr = np; v.nPrT = D.form(np, ['позиція з ціною', 'позиції з ціною', 'позицій із ціною']);
v.nCat = CATS.length; v.nCatT = D.form(CATS.length, ['розділ', 'розділи', 'розділів']);
v.total = g(all.length); v.priced = np + ' ' + D.form(np, ['позиція', 'позиції', 'позицій']);
v.cats = CATS.filter((c) => m['c' + c.id]).map((c) => ({ id: c.id, n: c.n, img: D.src(D.tile[c.id] || '') || (all.find((p) => p.c === c.id) || {}).img || '', from: D.from(all.filter((p) => p.c === c.id)), cnt: m['c' + c.id], cntT: v.n['c' + c.id], subs: (c.subs || []).map((x) => x.n).join(', ') }));
const f = s.f, set = (k) => (e) => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: false } });
Object.assign(v, {
  fName: f.name, fPhone: f.phone, fArea: f.area, fMsg: f.msg,
  setName: set('name'), setPhone: set('phone'), setArea: set('area'), setMsg: set('msg'),
  eName: s.err.name ? 'err' : '', eNameA: s.err.name ? 'true' : 'false', eNameT: !!s.err.name,
  ePhone: s.err.phone ? 'err' : '', ePhoneA: s.err.phone ? 'true' : 'false', ePhoneT: !!s.err.phone,
  needs: ['Плити для стелі', 'Підвісна система', 'Грильято', 'Рейкова стеля', 'Сітчаста стеля', 'Акустичні панелі', 'Звукоізоляція', 'Освітлення'].map((n) => ({ n, on: f.needs.includes(n) ? 'true' : 'false', toggle: () => { const cur = this.state.f.needs; this.setState({ f: { ...this.state.f, needs: cur.includes(n) ? cur.filter((x) => x !== n) : cur.concat(n) } }); } })),
  sentOk: !!s.sent && s.reached, sentLocal: !!s.sent && !s.reached, notSent: !s.sent, sentPhone: s.sent ? s.sent.phone : '', sms: s.sent ? s.sent.sms : '',
  busyCls: s.busy ? 'busy' : '', busy: s.busy, busyT: s.busy ? 'Надсилаємо' : 'Надіслати заявку',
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
  ['Рейкові стелі', '.57', '.675', 'Кубоподібну рейку KRAFT³ шириною 35 або 88 мм кріплять на універсальну траверсу. Крок кратний 52 мм, а висоту рейок можна чергувати.', 502, [[604, 'Кубоподібна рейка'], [605, 'Пластинчаста рейка'], [606, 'Траверси']]],
  ['Грильято', '.695', '.757', 'Ґратка з профілів 9 або 15 мм збирається в модулі 600 × 600 мм. Понад 60% площі лишається відкритою, тому вона не заважає вентиляції й видаленню диму.', 501, [[601, 'Класичне грильято'], [602, 'Грильято GLK'], [603, 'Грильято «жалюзі»']]],
  ['Сітчасті стелі', '.775', '.837', 'Плити KRAFT Mesh із просічно-витяжної сітки лягають у профілі Fortis 15 або 24 мм. Від комірки залежить, наскільки видно простір над стелею.', 503, [[607, 'Сітчасті плити'], [608, 'Акустичне полотно SOUNDTEX®']]],
  ['Акустичні панелі', '.855', '.912', 'Панелі HERADESIGN із деревної вовни кладуть на стелю й кріплять на стіни. Fine товщиною 25 мм з акустичною підкладкою має αw 0,85.', 505, [[610, 'Панелі з деревної вовни'], [611, 'Негорючі панелі A2'], [612, 'Бафли та Creative']]],
  ['Освітлення', '.93', '1.01', 'Профіль KRAFT LED перерізом 24 × 8 мм вбудовується прямо в стелю: 3217 лм при 29,3 Вт, кут розсіювання 120°.', 504, [[609, 'Світлодіодні профілі']]],
];
const sysCap = (s) => '<article class="cap cap-s" data-from="' + s[1] + '" data-to="' + s[2] + '"><h3>' + s[0] + '</h3><p>' + s[3] + '</p><ul>' + s[5].map((x) => '<li><a href="catalog.html?cat=' + s[4] + '&amp;sub=' + x[0] + '" data-cat="' + s[4] + '" data-sub="' + x[0] + '"><span>' + x[1] + '</span><span class="num">{{n.s' + x[0] + '}}</span>' + AR + '</a></li>').join('') + '</ul></article>';
const tag = (k, b, t) => '<div class="tag" data-tag="' + k + '"><i></i><span><b>' + b + '</b><small>' + t + '</small></span></div>';
const GAL = [['9ab67700a7cd0ce780002a72d8608214', 'Ресторан', 'Кубоподібна рейка KRAFT³', 1005, 'g-t'], ['9464aafbaab5a4a1ce6e8880a9f79dc0', 'Басейн', 'Грильято KRAFT', 1001, 'g-w'], ['18058561fa0c375999f54fb0cca6ec3e', 'Спортзал', 'HERADESIGN® Fine', 1019, 'g-t'], ['8d512f720546374bea1014916619936f', 'Лобі', 'KRAFT Mesh', 1011, 'g-w'], ['53af5da15a26b4482be241ce7316c25e', 'Переговорна', 'Грильято «жалюзі»', 1004, 'g-w'], ['225e652f6366eb803a495670ac52d274', 'Торговий зал', 'Гнучка траверса KRAFT', 1010, 'g-t'], ['9af718a011caf23a6732528021158fc2', 'Переговорна', 'KRAFT LED', 1017, 'g-w']];

DC.register("Page",Component);DC.template("Page", `
<div class="pg" style="--acc: {{accent}}">
<dc-import name="Header" tone="dark"></dc-import><main id="main" tabindex="-1">

<section class="story" aria-label="Стеля зсередини" data-keep>
<div class="pin">
<div class="pre" aria-hidden="true"><div class="prs"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="prm"><svg width="40" height="40" viewBox="0 0 30 30"><path d="M15 3 27 9 15 15 3 9Z" fill="#F2F1EC"/><path d="M3 14 15 20 27 14" fill="none" stroke="#F2F1EC" stroke-width="2"/><path d="M3 19.5 15 25.5 27 19.5" fill="none" stroke="#C3A475" stroke-width="2"/></svg><span>Стильові рішення</span><b></b></div></div>
<div class="sheet" aria-hidden="true"></div><div class="sheetl" aria-hidden="true"></div><div class="ledg" aria-hidden="true"></div>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="cap hero" data-from="-1" data-to=".062">
<div class="hero-t"><p class="hero-k">Стелі, акустика і світло</p>
<h1><span class="ln"><span>Стеля, що гасить</span></span> <span class="ln"><span>звук і дає світло</span></span></h1></div>
<div class="hero-b"><p>Рейкові стелі, грильято й сітка KRAFT, плити Armstrong та Ecophon, панелі HERADESIGN і звукоізоляція для офісів, магазинів і закладів.</p>
<div class="acts">` + btn('catalog.html', 'Відкрити каталог', 'b1 b-l') + btn('#request', 'Надіслати план', 'b2 b-l') + `</div>
<button type="button" class="sw" aria-pressed="true"><i></i><span>Світло</span></button></div>
</div>
<article class="cap" data-from=".2" data-to=".4"><h2>З чого складається рейкова стеля</h2><p>Підвіси тримають траверсу, траверса тримає рейки. Світлодіодний профіль стає в проміжок між рейками.</p></article>
<article class="cap" data-from=".435" data-to=".535"><h2>Рейка сідає на замок</h2><p>Замки на траверсі йдуть через кожні 52 мм. Рейку заводять знизу, тому крок стелі завжди кратний 52 мм. На моделі він 104 мм.</p></article>
` + SYS.map(sysCap).join('\n') + `
<nav class="sysn" aria-label="Системи стель">` + SYS.map((s, i) => '<button type="button" data-sys="' + i + '"><span>' + s[0] + '</span></button>').join('') + `</nav>
<div class="tags" aria-hidden="true">` + tag('slab', 'Перекриття', 'основа') + tag('hanger', 'Підвіс', 'тримає траверсу') + tag('traverse', '<i class="lg">Універсальна </i>траверса', 'висота 28 мм, довжина 3900 мм') + tag('rail', 'Рейка KRAFT³', '35 × 75 мм, оцинкована сталь') + tag('led', 'KRAFT LED', '24 × 8 мм, 3217 лм') + `
<div class="dim" data-dim="step"><div class="dl"></div><b class="num">52 мм</b></div><div class="dim" data-dim="two"><div class="dl"></div><b class="num">104 мм</b></div></div>
<p class="demo">Демонстраційна модель за розмірами з каталогу. Не монтажне креслення.</p>
<div class="cue" aria-hidden="true"><i></i><span>Гортайте, щоб розібрати стелю</span></div>
</div>
</section>

<section class="say wrap" data-keep aria-label="Як ми працюємо">
<p class="sayt" data-words>Надішліть план приміщення. Порахуємо матеріали для стелі, підкажемо, де потрібне звукопоглинання, і назвемо ціну.</p>
<dl class="figs"><div><dt>{{nAllT}}</dt><dd class="num" data-count="{{nAll}}">{{nAll}}</dd></div><div><dt>{{nPrT}}</dt><dd class="num" data-count="{{nPr}}">{{nPr}}</dd></div><div><dt>{{nCatT}}</dt><dd class="num" data-count="{{nCat}}">{{nCat}}</dd></div></dl>
</section>

<section class="idx wrap" id="catalog" data-keep aria-labelledby="idxh">
<div class="hd"><h2 id="idxh" data-lines>Каталог</h2><a href="catalog.html" class="lk">Усі {{total}}` + AR + `</a></div>
<ul class="idxl"><sc-for list="{{cats}}" as="c"><li data-r><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}" data-img="{{c.img}}"><img src="{{c.img}}" alt="" width="96" height="72" loading="lazy"><span class="idxn">{{c.n}}</span><span class="idxs">{{c.subs}}</span><span class="idxp num">{{c.from}}</span><span class="idxc num">{{c.cnt}}</span>` + AR + `</a></li></sc-for></ul>
<div class="idxv" aria-hidden="true"><img alt="" width="380" height="300"><img alt="" width="380" height="300"></div>
</section>

<section class="lab" data-keep aria-labelledby="labh">
<div class="wrap labw">
<div class="labh"><h2 id="labh" data-lines>Покрутіть зразок у руках</h2><p data-r>Профілі, комірки, фактури й кольори з каталогу. Потягніть зразок, наблизьте його або поставте два поруч.</p></div>
<div class="labt" role="tablist" aria-label="Матеріал"></div>
<div class="labs"><canvas class="stage" tabindex="0" role="img" aria-label="Тривимірний зразок. Стрілки обертають, плюс і мінус змінюють масштаб"></canvas><div class="labn"><b></b><b></b></div>
<div class="labz"><button type="button" data-z="out" aria-label="Віддалити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12"></path></svg></button><button type="button" data-z="in" aria-label="Наблизити"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M9 3v12"></path></svg></button><button type="button" data-z="re" aria-label="Повернути початковий вигляд"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 6.5A6 6 0 1 1 3 10M4 2.5v4h4"></path></svg></button></div></div>
<div class="labo"></div>
<div class="labi"><ul></ul><div class="acts"><button type="button" class="b b1 labq" data-mag><span class="rl"><span></span></span></button><a class="b b2 labl" data-mag href="product-1005.html"><span class="rl"><span>Сторінка товару</span></span></a><button type="button" class="b b2 labc" aria-pressed="false" data-mag><span class="rl"><span>Порівняти</span></span></button></div><p class="demo">Модель демонстраційна, колір на екрані орієнтовний.</p></div>
</div>
</section>

<section class="pick wrap" aria-labelledby="pickh">
<div class="hd"><h2 id="pickh" data-lines>Вибрані товари</h2><a href="catalog.html" class="lk">Відкрити весь каталог` + AR + `</a></div>
<div class="cards"><sc-for list="{{feat}}" as="f"><article class="pc" data-tilt>
<a href="product-{{f.id}}.html" data-pid="{{f.id}}" class="pci"><img src="{{f.img}}" srcset="{{f.set}}" alt="{{f.n}}" width="640" height="480" loading="lazy"></a>
<div class="pcb"><h3><a href="product-{{f.id}}.html" data-pid="{{f.id}}">{{f.n}}</a></h3><p>{{f.key}}</p><p class="pcp num"><b>{{f.pr}}</b> <small>{{f.u}}</small></p>
<button type="button" class="qb {{f.cls}}" onClick="{{f.toggle}}" aria-pressed="{{f.on}}" aria-label="{{f.label}}: {{f.n}}">` + PLUS + `</button></div>
</article></sc-for></div>
</section>

<section class="pri wrap" aria-labelledby="prih">
<div class="pril"><h2 id="prih" data-lines>Ціни з прайсу</h2><p>{{priced}} уже з ціною. Додайте потрібне в запит, і сума порахується сама.</p>` + btn('catalog.html?view=list', 'Відкрити прайс-лист', 'b1', 'data-view="list"') + `</div>
<ul class="prt"><sc-for list="{{pl}}" as="m"><li><a href="product-{{m.id}}.html" data-pid="{{m.id}}" class="prn"><img src="{{m.img}}" alt="" width="88" height="66" loading="lazy"><span><b>{{m.n}}</b><small>{{m.key}}</small></span></a><span class="prp num"><b>{{m.pr}}</b> <small>{{m.u}}</small></span><button type="button" class="qb {{m.cls}}" aria-pressed="{{m.on}}" aria-label="{{m.label}}: {{m.n}}" onClick="{{m.toggle}}">` + PLUS + `</button></li></sc-for></ul>
</section>

<section class="aco" aria-labelledby="acoh">
<div class="wrap acow">
<div class="acot"><h2 id="acoh" data-lines>Поглинання звуку</h2>
<p>Голі стіни й бетон відбивають звук, і в приміщенні стоїть гул. Акустична стеля забирає частину звуку, тому відлуння коротшає. Цю здатність позначають αw: від 0 до 1.</p></div>
<div class="acoc" aria-hidden="true"><canvas class="acv"></canvas></div>
<div class="acon"><output for="aw" class="num">{{awText}}</output><span><label for="aw">Звуко&shy;поглинання αw</label><em>{{awNote}}</em></span></div>
<div class="acos"><input id="aw" class="rng" type="range" min="0" max="1" step="0.05" value="{{aw}}" onChange="{{setAw}}" style="--p: {{awP}}%">
<div class="acop" role="group" aria-label="Значення реальних панелей"><sc-for list="{{aws}}" as="a"><button type="button" aria-pressed="{{a.on}}" onClick="{{a.set}}"><span>{{a.n}}</span><b class="num">{{a.v}}</b></button></sc-for></div>
<p class="demo">Значення для Macro без підкладки, для Fine і Fine A2 з акустичною підкладкою. Анімація показує принцип і не замінює акустичного розрахунку.</p></div>
</div>
</section>

<section class="gal" aria-labelledby="galh" data-keep>
<div class="galp"><div class="wrap hd"><h2 id="galh" data-lines>Де це працює</h2><p>Фото з каталогів виробників</p></div>
<div class="galt">` + GAL.map((g) => '<a class="gc ' + g[4] + '" href="product-' + g[3] + '.html" data-pid="' + g[3] + '"><span class="gi"><img src="assets/img/' + g[0] + '.webp" alt="' + g[1] + ': ' + g[2] + '" width="720" height="560" loading="lazy"></span><span class="gt"><b>' + g[1] + '</b><span>' + g[2] + '</span></span></a>').join('') + `</div></div>
</section>

<section class="wav" aria-labelledby="wavh" data-keep>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="wrap wavt"><h2 id="wavh" data-lines>Хвиляста стеля з гнучкої траверси</h2>
<div><p>Траверсу KRAFT вигинають просто на обʼєкті, а прямі рейки повторюють її лінію. Проведіть по стелі курсором або пальцем.</p>
<div class="acts">` + btn('product-1010.html', 'Гнучка траверса', 'b1', 'data-pid="1010"') + btn('product-1005.html', 'Рейка KRAFT³', 'b2', 'data-pid="1005"') + `</div></div></div>
</section>

<section class="rq wrap" id="request" aria-labelledby="rqh">
<div class="rql"><h2 id="rqh" data-lines>Розрахунок за планом</h2>
<ol><li>Ви надсилаєте план або площу й тип приміщення.</li><li>Менеджер телефонує й уточнює висоту, комунікації та світло.</li><li>Отримуєте розрахунок матеріалів і ціну.</li></ol>
<p class="rqc">Або телефонуйте<a href="tel:+380962756011" class="num">+38 096 275 60 11</a></p></div>
<div class="rqr">
<sc-if value="{{sentOk}}"><div class="okp" role="status" tabindex="-1"><svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34"></circle><path d="M22 37.5 32 47l19-21"></path></svg><h3>Заявку надіслано</h3><p>Менеджер зателефонує на номер {{sentPhone}}, щоб уточнити деталі.</p><button type="button" class="b b2" onClick="{{again}}"><span class="rl"><span>Надіслати ще одну</span></span></button></div></sc-if>
<sc-if value="{{sentLocal}}"><div class="okp" role="status" tabindex="-1"><h3>Лишився один крок</h3><p>Заявку заповнено. Надішліть її нам повідомленням або зателефонуйте, щоб менеджер одразу взяв її в роботу.</p><div class="acts"><a class="b b1" href="{{sms}}"><span class="rl"><span>Надіслати SMS</span></span></a><a class="b b2 num" href="tel:+380962756011"><span class="rl"><span>+38 096 275 60 11</span></span></a></div><button type="button" class="lk" onClick="{{again}}">Заповнити ще одну заявку</button></div></sc-if>
<sc-if value="{{notSent}}"><form onSubmit="{{submit}}" novalidate>
<div class="f2"><label class="ff"><span>Імʼя</span><input class="{{eName}}" name="name" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}"><small class="errt">Вкажіть, як до вас звертатися</small></sc-if></label>
<label class="ff"><span>Телефон</span><input class="{{ePhone}} num" name="phone" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}"><small class="errt">Вкажіть номер, щоб менеджер міг передзвонити</small></sc-if></label></div>
<fieldset><legend>Тип стелі <small>необовʼязково</small></legend><div class="chs"><sc-for list="{{needs}}" as="n"><button type="button" class="ch" aria-pressed="{{n.on}}" onClick="{{n.toggle}}">{{n.n}}</button></sc-for></div></fieldset>
<label class="ff"><span>Площа, м² <small>необовʼязково</small></span><input class="num" name="area" inputmode="numeric" value="{{fArea}}" onChange="{{setArea}}"></label>
<label class="ff"><span>Коментар <small>необовʼязково</small></span><textarea name="msg" rows="3" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Тип приміщення, висота стелі, терміни"></textarea></label>
<button type="submit" class="b b1 b-l {{busyCls}}" data-mag disabled="{{busy}}"><span class="rl"><span>{{busyT}}</span></span>` + AR + `</button>
</form></sc-if>
</div>
</section>

</main><footer class="ft">
<div class="wrap ft-in">
<div class="ft-top">
<div class="ft-cta">
<p class="ft-h">Питання щодо матеріалів? Зателефонуйте або надішліть план приміщення.</p>
<div class="ft-act"><a href="index.html#request" class="ft-b ft-b1">Надіслати план</a><a href="tel:+380962756011" class="ft-b ft-b2 num">+38 096 275 60 11</a></div>
</div>
<nav aria-label="Футер" class="ft-nav">
<div class="ft-col ft-cats"><span class="ft-k">Каталог</span><a href="catalog.html?cat=506" data-cat="506">Плити для стелі</a><a href="catalog.html?cat=507" data-cat="507">Підвісні системи</a><a href="catalog.html?cat=501" data-cat="501">Грильято</a><a href="catalog.html?cat=502" data-cat="502">Рейкові стелі</a><a href="catalog.html?cat=503" data-cat="503">Сітчасті стелі</a><a href="catalog.html?cat=505" data-cat="505">Акустичні панелі</a><a href="catalog.html?cat=508" data-cat="508">Звукоізоляція</a><a href="catalog.html?cat=504" data-cat="504">Освітлення</a></div>
<div class="ft-col"><span class="ft-k">Покупцям</span><a href="catalog.html">Увесь каталог</a><a href="catalog.html?view=list" data-view="list">Прайс-лист</a><a href="cart.html">Ваш запит</a><a href="index.html#request">Прорахунок обʼєкта</a></div>
<div class="ft-col"><span class="ft-k">Звʼязок</span><a href="tel:+380962756011" class="num">+38 096 275 60 11</a><span>Львів</span></div>
</nav>
</div>
<div aria-hidden="true" class="fw ft-w"><span style="--i: 0">С</span><span style="--i: 1">т</span><span style="--i: 2">и</span><span style="--i: 3">л</span><span style="--i: 4">ь</span><span style="--i: 5">о</span><span style="--i: 6">в</span><span style="--i: 7">і</span><span style="--i: 8"> </span><span style="--i: 9">р</span><span style="--i: 10">і</span><span style="--i: 11">ш</span><span style="--i: 12">е</span><span style="--i: 13">н</span><span style="--i: 14">н</span><span style="--i: 15">я</span></div>
<div class="ft-bot"><span>© Стильові рішення, Львів</span><span>Ціни вказано в гривнях, без доставки й монтажу.</span><a href="admin.html">Вхід для менеджерів</a></div>
<p class="ft-cr">Краєвид за склом на першому екрані: масив Близниці, Карпати. Фото <a href="https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D1%81%D0%B8%D0%B2_%D0%91%D0%BB%D0%B8%D0%B7%D0%BD%D0%B8%D1%86%D1%96.jpg" rel="noopener" target="_blank">Estolyarov</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uk" rel="noopener license" target="_blank">CC BY-SA 4.0</a>, кадроване й стиснене. Меблі й бетон у сцені: Poly Haven і ambientCG, CC0.</p>
</div>
</footer>
</div>
`);
})();
