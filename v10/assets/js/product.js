(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); let pid = window.SS_PID || 1027; try { const v = D.raw.getItem('ss8_pid'); if (v && !window.SS_PID) pid = /^\d+$/.test(v) ? Number(v) : v; } catch (e) {} this.state = { pid, amt: null, tick: 0 }; }
ls(k, d) { return D.get(k, d); }
save(k, v) { D.set(k, v); }
quoteIds() { return D.quote(); }
allProducts() { return D.list(D.get); }
allCats() { return D.allCats(D.get); }
listen() { this.sync = () => this.setState({ tick: (this.state.tick || 0) + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }

componentDidMount() { this.listen(); this.dock(); }
/* панель на телефоні: зʼявляється, коли головна кнопка вже прогорнута */
dock() { const b = document.querySelector('.pbuy'); if (!b || !window.IntersectionObserver) return; this.io = new IntersectionObserver((e) => { document.documentElement.classList.toggle('dock-on', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }); this.io.observe(b); }
componentWillUnmount() { this.unlisten(); if (this.io) this.io.disconnect(); }
renderVals() {
const s = this.state;
const any = this.allProducts(), all = any.filter((x) => x.status === 'pub');
const req = any.find((x) => String(x.id) === String(s.pid)) || null;
let P = req && req.status === 'pub' ? req : null, goneText = '';
if (!P) { const alt = req ? (all.find((x) => x.s === req.s) || all.find((x) => x.c === req.c)) : null; P = alt || all.find((x) => x.id === 1027) || all[0]; if (req) goneText = 'Товар «' + req.n + '» зараз недоступний, тому показуємо ' + (alt ? 'схожий із того ж розділу.' : 'інший товар із каталогу.'); }
const id = P.id, d = D.pd[id] || {}, priced = D.hasPrice(P);
const CATS = this.allCats(), cat = CATS.find((c) => c.id === P.c) || null, sub = cat ? (cat.subs || []).find((x) => x.id === P.s) || null : null;
const specs = (P.specs && P.specs.length ? P.specs.map((r) => [r.k, r.v]) : (d.specs || []));
const pshort = P.custom ? (P.desc || '') : (P.desc || d.short || '');
const feat = d.features || (P.custom ? '' : ''), use = d.use || '';
const docs = (D.docs[id] || []).map((k) => D.docl[k]).filter(Boolean);
const g = D.gal[id], img1 = id === 1019 && g ? 'assets/img/' + g[0] + '.webp' : (P.img || ''), img2 = g ? 'assets/img/' + g[1] + '.webp' : (P.alt || ''), g2 = g ? g[2] : 'Плита повністю', render = /\/p-/.test(img1);
const U = P.u || '', M = D.mode[id] || (priced ? [U === 'м²' ? 'sq' : 'pcs', U === 'м²' ? 'Площа, м²' : U === 'шт' ? 'Кількість, шт' : U === 'рул.' ? 'Кількість рулонів' : 'Кількість упаковок', ''] : ['area', 'Площа, м²', 'Менеджер порахує кількість під цю площу.']);
const pcs = M[0] === 'pcs', unit = priced ? U : pcs ? 'шт' : 'м²', cMin = P.mn || 1;
const cMax = P.mn ? P.mn * 4 : unit === 'м²' ? 500 : unit === 'шт' ? (P.pr > 1000 ? 50 : 300) : 50;
const quote = this.quoteIds(), on = quote.includes(id), saved = this.ls('ss8_qty', {})[id];
const sv = saved ? parseFloat(String(saved.q).replace(',', '.')) : NaN;
let amt = s.amt != null ? s.amt : (on && sv > 0 ? sv : P.mn || (unit === 'м²' ? 60 : unit === 'шт' ? (P.pr > 1000 ? 4 : P.pk || 20) : 1));
amt = Math.max(cMin, Math.min(99999, amt));
const form = D.form, d1 = (x) => D.num(Math.round(x * 100) / 100).replace(/,00$/, '');
let cMain = '', cRest = '';
if (M[0] === 'module') { const n = Math.ceil(amt / 0.36 * 1.05); cMain = n + ' ' + form(n, M[2]); cRest = ' ' + M[3] + ' із запасом 5%' + (M[4] ? ' · близько ' + Math.round(amt * M[4]) + ' кг' : ''); }
else if (!priced) cRest = M[2];
else {
  const L = [];
  if (unit === 'м²' && P.a) { const n = Math.ceil(amt / P.a - 1e-9); L.push(n + ' ' + form(n, ['штука', 'штуки', 'штук'])); }
  if (unit === 'м²' && P.pk) { const n = Math.ceil(amt / P.pk - 1e-9); L.push(n + ' ' + form(n, ['упаковка', 'упаковки', 'упаковок']) + ' по ' + String(P.pk).replace('.', ',') + ' м²'); }
  if (unit === 'шт' && P.pk) { const n = Math.ceil(amt / P.pk - 1e-9); L.push(n + ' ' + form(n, ['упаковка', 'упаковки', 'упаковок']) + ' по ' + P.pk + ' шт'); }
  if (unit === 'шт' && P.a) L.push('разом ' + d1(amt * P.a) + ' м²');
  if (P.mn) L.push('мінімальне замовлення ' + d1(P.mn) + ' м²');
  cRest = L.join(' · '); cRest = cRest.charAt(0).toUpperCase() + cRest.slice(1);
}
const vars = P.v ? all.filter((x) => x.v === P.v) : [];
const writeQty = (v) => { const q = this.ls('ss8_qty', {}); q[id] = { ...(q[id] || {}), q: String(v), u: unit }; return q; };
const go = (r, stay) => (e) => { if (e && (e.metaKey || e.ctrlKey)) return; if (e && e.preventDefault) e.preventDefault(); try { D.raw.setItem('ss8_pid', String(r)); } catch (x) {} this.setState({ pid: r, amt: null }); if (!stay) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, 0); } } };
const pool = d.compat ? d.compat.map((x) => all.find((y) => y.id === x)).filter(Boolean) : d.similar ? d.similar.map((x) => all.find((y) => y.id === x)).filter(Boolean) : all.filter((x) => x.id !== id && x.s === P.s).concat(all.filter((x) => x.id !== id && x.c === P.c && x.s !== P.s)).filter((x) => !P.v || x.v !== P.v).filter((x, i, l) => !x.v || l.findIndex((y) => y.v === x.v) === i);
const mount = (d.mount || []).map((x) => all.find((y) => y.id === x)).filter(Boolean).map((r) => { const o = quote.includes(r.id); return { id: r.id, n: r.n, img: D.thumb(r.img), set: D.thumbSet(r.img), pr: D.priceText(r), u: D.unitText(r), key: r.k || '', go: go(r.id), cls: o ? 'on' : '', on: o ? 'true' : 'false', label: D.qLabel(r, o), toggle: () => D.toggle(r.id) }; });
const sim = pool.slice(0, 4).map((r) => { const rc = CATS.find((c) => c.id === r.c), rs = rc ? (rc.subs || []).find((x) => x.id === r.s) : null; return { id: r.id, n: r.n, img: D.thumb(r.img), set: D.thumbSet(r.img), meta: [r.b, rs ? rs.n : rc ? rc.n : ''].filter(Boolean).join(' · '), key: r.k || '', pr: D.priceText(r), u: D.unitText(r), go: go(r.id) }; });
/* фото, менші за колонку, не розтягуємо */
const small = /16f08d3e|bca4e00c|225e652f/.test(img2), dr = D.draw(P), grp = D.specGroups(specs), room = /інтерʼєр/i.test(g2);
const lab = { 1001: 'grid', 1002: 'grid', 1005: 'rail', 1006: 'rail', 1011: 'mesh', 1018: 'hera', 1019: 'hera', 1020: 'hera' }[id] || '';
return {
pn: P.n, pmeta: [sub && sub.n.toLowerCase().includes((P.b || '-').toLowerCase()) ? '' : P.b, sub ? sub.n : cat ? cat.n : ''].filter(Boolean).join(', '), pshort, pkey: id === 1019 ? '' : (P.k || ''),
bcCat: cat ? cat.id : '', bcCatN: cat ? cat.n : 'Каталог', hasSub: !!sub, bcSub: sub ? sub.id : '', bcSubN: sub ? sub.n : '',
hasImg1: !!img1, noImg1: !img1, img1, set1: D.wset(img1) || '', alt1: P.n + (render && img2 ? ', зблизька' : ''), hasImg2: !!img2, img2, set2: D.wset(img2) || '', alt2: img2 ? g2 + ': ' + P.n : '', cap1: render ? 'Зображення змодельоване за розмірами товару. Відтінок наживо може відрізнятися.' : 'Фото з каталогу виробника.', cap2: g2, sm2: small ? 'sm' : '',
hasDraw: !!dr, draw: dr ? dr.svg : '', drawCap: dr ? dr.cap : '', twoTop: !dr && !!img2, belowTop: !!dr && !!img2, one: !dr && !img2 ? 'one' : '',
hasLab: !!lab, labHref: 'technology.html?sample=' + lab + '#lab',
priced, notPriced: !priced, prNum: D.priceText(P), prUnit: D.unitText(P), prPiece: priced && unit === 'м²' && P.a && P.a !== 1 ? D.num(P.pr * P.a) + '\u00a0₴ за штуку' : '', hasSum: priced, sum: priced ? D.num(Math.round(amt * P.pr * 100) / 100) + '\u00a0₴' : '',
hasVars: vars.length > 1, vars: vars.map((x) => ({ id: x.id, n: x.vl, pr: D.price(x), cur: x.id === id ? 'true' : 'false', go: go(x.id, true) })), hasMount: mount.length > 0, mount,
qOn: on ? 'true' : 'false', qOnB: on, qLabel: D.qLabel(P, on),
toggleQ: () => { const cur = this.quoteIds(); const add = !cur.includes(id); if (add) { try { D.raw.setItem('ss8_qty', JSON.stringify(writeQty(amt))); } catch (x) {} } this.save('ss8_quote', add ? cur.concat(id) : cur.filter((x) => x !== id)); },
cHead: unit === 'м²' ? 'Порахувати на площу' : 'Порахувати на кількість', cLabel: priced || pcs ? M[1] : M[1].replace(/, м²$/, '') + ', м²', cMin, cMax, cStep: P.mn ? 100 : 1, amt, amtR: Math.min(amt, cMax), unit, amtP: Math.min(100, (amt - cMin) / (cMax - cMin) * 100).toFixed(1),
setAmt: (e) => { const a = parseFloat(String(e.target.value).replace(/\s/g, '').replace(',', '.')); if (!(a > 0)) return; this.setState({ amt: a }); if (this.quoteIds().includes(id)) this.save('ss8_qty', writeQty(a)); },
cMain, cRest,
qNote: on ? (priced ? 'Кількість із розрахунку нижче вже в запиті.' : 'У запиті ' + D.num(amt).replace(/,00$/, '') + ' ' + unit + '.') : priced ? 'Без доставки й монтажу.' : 'Рахуємо під вашу площу й колір.',
docs, hasDocs: docs.length > 0, grp: grp.map((r) => ({ h: r.h, rows: r.rows })), gcls: 'g' + grp.length,
hasText: !!(feat || use || (d.env || []).length), hasFeat: !!feat, feat, hasUse: !!use, use, hasEnv: (d.env || []).length > 0, env: (d.env || []).map((r) => ({ k: r[0], v: r[1] })),
hasSim: sim.length > 0, sim, simTitle: d.compat ? 'Сумісні стелі' : 'Схожі товари', hasGone: !!goneText, goneText
};
}
}

DC.register("Page",Component);
DC.template("Page",`
<div>
<dc-import name="Header" cur="catalog"></dc-import><main id="main" tabindex="-1">
<article>
<div class="wrap">
<div class="gr ph1">
<nav aria-label="Ви тут" class="bc"><a href="catalog.html?cat={{bcCat}}" data-cat="{{bcCat}}">{{bcCatN}}</a><sc-if value="{{hasSub}}"><a href="catalog.html?cat={{bcCat}}&amp;sub={{bcSub}}" data-cat="{{bcCat}}" data-sub="{{bcSub}}">{{bcSubN}}</a></sc-if></nav>
<h1>{{pn}}</h1>
<sc-if value="{{hasGone}}"><p class="gone" role="status">{{goneText}}</p></sc-if>
<div class="plead"><p>{{pshort}}</p><p class="pkey num">{{pkey}}</p></div>
<div class="pbuy"><p class="ppn num"><sc-if value="{{priced}}"><b>{{prNum}}</b> <span>{{prUnit}}</span></sc-if><sc-if value="{{notPriced}}"><b>Ціна за запитом</b></sc-if></p><button type="button" class="b" onClick="{{toggleQ}}" aria-pressed="{{qOn}}">{{qLabel}}</button><p class="pnote num">{{prPiece}}<sc-if value="{{prPiece}}">. </sc-if>{{qNote}}<sc-if value="{{qOnB}}"> <a href="cart.html">Перейти до запиту</a></sc-if></p></div>
</div>
<sc-if value="{{hasVars}}"><div class="gr pvr"><p>Варіанти</p><div class="pvar" role="group" aria-label="Варіанти товару"><sc-for list="{{vars}}" as="v"><a href="product-{{v.id}}.html" data-pid="{{v.id}}" onClick="{{v.go}}" aria-current="{{v.cur}}"><span>{{v.n}}</span><small class="num">{{v.pr}}</small></a></sc-for></div></div></sc-if>
<div class="gr pics {{one}}">
<figure class="p1"><div class="ph"><sc-if value="{{hasImg1}}"><img src="{{img1}}" srcset="{{set1}}" sizes="(max-width: 899px) 100vw, 50vw" alt="{{alt1}}" width="1000" height="750" fetchpriority="high"></sc-if><sc-if value="{{noImg1}}"><span>Фото готується</span></sc-if></div><figcaption>{{cap1}}<sc-if value="{{hasLab}}"> <a href="{{labHref}}">Покрутити зразок у 3D</a></sc-if></figcaption></figure>
<sc-if value="{{hasDraw}}"><figure class="p2"><div class="dr">{{{draw}}}</div><figcaption>{{drawCap}}</figcaption></figure></sc-if>
<sc-if value="{{twoTop}}"><figure class="p2"><div class="ph"><img src="{{img2}}" srcset="{{set2}}" sizes="(max-width: 899px) 100vw, 50vw" alt="{{alt2}}" width="1000" height="750"></div><figcaption>{{cap2}}</figcaption></figure></sc-if>
<sc-if value="{{belowTop}}"><figure class="p3 {{sm2}}"><div class="ph"><img src="{{img2}}" srcset="{{set2}}" sizes="(max-width: 899px) 100vw, 66vw" alt="{{alt2}}" width="1000" height="667" loading="lazy"></div><figcaption>{{cap2}}</figcaption></figure></sc-if>
</div>
</div>

<section class="wrap sec" aria-labelledby="h-calc"><div class="st"><span><b></b>Розрахунок</span><h2 id="h-calc">{{cHead}}</h2></div>
<div class="gr calc">
<div class="cq"><label for="amt">{{cLabel}}</label><input id="amt" class="num" type="text" inputmode="decimal" autocomplete="off" value="{{amt}}" onChange="{{setAmt}}"></div>
<div class="cr"><input id="area" class="rng" type="range" aria-label="{{cLabel}}" min="{{cMin}}" max="{{cMax}}" step="{{cStep}}" value="{{amtR}}" onChange="{{setAmt}}" style="--p: {{amtP}}%"><p class="num"><b>{{cMain}}</b>{{cRest}}</p></div>
<div class="cs" aria-live="polite"><sc-if value="{{hasSum}}"><span>Орієнтовна сума</span><b class="num">{{sum}}</b></sc-if><sc-if value="{{notPriced}}"><span>Сума</span><b>За запитом</b></sc-if></div>
</div></section>

<section class="wrap sec" aria-labelledby="h-spec"><div class="st"><span><b></b>Характеристики</span><h2 id="h-spec">Розміри, матеріал, властивості</h2></div>
<div class="spec {{gcls}}"><sc-for list="{{grp}}" as="g"><div><h3>{{g.h}}</h3><dl class="tb"><sc-for list="{{g.rows}}" as="r"><div><dt>{{r.k}}</dt><dd>{{r.v}}</dd></div></sc-for></dl></div></sc-for></div></section>

<sc-if value="{{hasText}}"><section class="wrap sec" aria-labelledby="h-use"><div class="st"><span><b></b>Опис</span><h2 id="h-use">Як працює і де ставлять</h2></div>
<div class="gr txt"><sc-if value="{{hasFeat}}"><div><h3>Особливості</h3><p>{{feat}}</p></div></sc-if><sc-if value="{{hasUse}}"><div><h3>Застосування</h3><p>{{use}}</p></div></sc-if><sc-if value="{{hasEnv}}"><div class="env"><h3>Навколишнє середовище</h3><dl class="tb"><sc-for list="{{env}}" as="r"><div><dt>{{r.k}}</dt><dd>{{r.v}}</dd></div></sc-for></dl></div></sc-if></div></section></sc-if>

<sc-if value="{{hasDocs}}"><section class="wrap sec" aria-labelledby="h-doc"><div class="st"><span><b></b>Документи</span><h2 id="h-doc">Каталоги й сертифікати, PDF</h2></div>
<ul class="docs"><sc-for list="{{docs}}" as="d"><li><a href="{{d.url}}" target="_blank" rel="noopener"><span>{{d.t}}</span><small>{{d.k}}</small><small class="num">{{d.m}}</small><span class="sr">, відкриється в новій вкладці</span></a></li></sc-for></ul></section></sc-if>
</article>

<sc-if value="{{hasMount}}"><section class="wrap sec" aria-labelledby="pmh"><div class="st"><span><b></b>Комплект</span><h2 id="pmh">Для монтажу</h2></div>
<ul class="pml"><sc-for list="{{mount}}" as="m"><li><a href="product-{{m.id}}.html" data-pid="{{m.id}}" onClick="{{m.go}}" class="pli" tabindex="-1" aria-hidden="true"><img src="{{m.img}}" alt="" width="96" height="72" loading="lazy"></a><div class="pln"><a href="product-{{m.id}}.html" data-pid="{{m.id}}" onClick="{{m.go}}">{{m.n}}</a><small>{{m.key}}</small></div><span class="plp num"><b>{{m.pr}}</b> <small>{{m.u}}</small></span><button type="button" class="qadd {{m.cls}}" aria-pressed="{{m.on}}" aria-label="{{m.label}}: {{m.n}}" onClick="{{m.toggle}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button></li></sc-for></ul></section></sc-if>
<sc-if value="{{hasSim}}"><section class="wrap sec" aria-labelledby="h-sim"><div class="st"><span><b></b>Далі в каталозі</span><h2 id="h-sim">{{simTitle}}</h2><a href="catalog.html?cat={{bcCat}}" data-cat="{{bcCat}}" class="lk">Весь розділ</a></div>
<ul class="cards"><sc-for list="{{sim}}" as="r"><li class="card"><a href="product-{{r.id}}.html" data-pid="{{r.id}}" onClick="{{r.go}}"><span class="ph"><img src="{{r.img}}" srcset="{{r.set}}" sizes="(max-width: 899px) 50vw, 25vw" alt="" width="400" height="400" loading="lazy"></span><h3>{{r.n}}</h3></a><p class="num">{{r.pr}} {{r.u}}</p></li></sc-for></ul></section></sc-if>

<div class="pdock" role="region" aria-label="Швидкі дії з товаром"><p class="num">{{prNum}} <small>{{prUnit}}</small></p><button type="button" class="b" onClick="{{toggleQ}}" aria-pressed="{{qOn}}">{{qLabel}}</button></div>
</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
