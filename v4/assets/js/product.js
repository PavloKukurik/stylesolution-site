(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); let pid = window.SS_PID || 1027; try { const v = D.raw.getItem('ss8_pid'); if (v && !window.SS_PID) pid = /^\d+$/.test(v) ? Number(v) : v; } catch (e) {} this.state = { view: 'photo', tab: 'spec', pid, amt: null, tick: 0 }; }
ls(k, d) { return D.get(k, d); }
save(k, v) { D.set(k, v); }
quoteIds() { return D.quote(); }
allProducts() { return D.list(D.get); }
allCats() { return D.allCats(D.get); }
listen() { this.sync = () => this.setState({ tick: (this.state.tick || 0) + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }

componentDidMount() { this.listen(); }
componentWillUnmount() { this.unlisten(); }
tabView(btn) { if (!btn || !btn.parentElement) return; const bar = btn.parentElement; if (bar.scrollWidth <= bar.clientWidth + 1) return; const l = btn.offsetLeft, r = l + btn.offsetWidth; const to = l < bar.scrollLeft ? l - 16 : r > bar.scrollLeft + bar.clientWidth ? r - bar.clientWidth + 16 : null; if (to !== null) bar.scrollTo({ left: Math.max(0, to), behavior: 'smooth' }); }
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
const T = [['spec', 'Технічні характеристики', 'Характеристики']].concat(feat || use ? [['desc', 'Опис і застосування', 'Опис']] : []).concat(d.env ? [['env', 'Навколишнє середовище', 'Середовище']] : []).concat(docs.length ? [['docs', 'Документи', 'Документи']] : []);
const tab = T.some((t) => t[0] === s.tab) ? s.tab : 'spec', ti = T.findIndex((t) => t[0] === tab);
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
const go = (r, stay) => (e) => { if (e && (e.metaKey || e.ctrlKey)) return; if (e && e.preventDefault) e.preventDefault(); try { D.raw.setItem('ss8_pid', String(r)); } catch (x) {} this.setState({ pid: r, view: 'photo', tab: 'spec', amt: null }); if (!stay) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, 0); } } };
const pool = d.compat ? d.compat.map((x) => all.find((y) => y.id === x)).filter(Boolean) : d.similar ? d.similar.map((x) => all.find((y) => y.id === x)).filter(Boolean) : all.filter((x) => x.id !== id && x.s === P.s).concat(all.filter((x) => x.id !== id && x.c === P.c && x.s !== P.s)).filter((x) => !P.v || x.v !== P.v).filter((x, i, l) => !x.v || l.findIndex((y) => y.v === x.v) === i);
const mount = (d.mount || []).map((x) => all.find((y) => y.id === x)).filter(Boolean).map((r) => { const o = quote.includes(r.id); return { id: r.id, n: r.n, img: D.thumb(r.img), set: D.thumbSet(r.img), pr: D.priceText(r), u: D.unitText(r), key: r.k || '', go: go(r.id), cls: o ? 'on' : '', on: o ? 'true' : 'false', label: D.qLabel(r, o), toggle: () => D.toggle(r.id) }; });
const sim = pool.slice(0, 4).map((r) => { const rc = CATS.find((c) => c.id === r.c), rs = rc ? (rc.subs || []).find((x) => x.id === r.s) : null; return { id: r.id, n: r.n, img: D.thumb(r.img), set: D.thumbSet(r.img), meta: [r.b, rs ? rs.n : rc ? rc.n : ''].filter(Boolean).join(' · '), key: r.k || '', pr: D.priceText(r), u: D.unitText(r), go: go(r.id) }; });
const view = (s.view === 'edge' && !img2) || (s.view === 'grid' && !(M[0] === 'module' || (P.c === 506 && P.a === 0.36))) ? 'photo' : s.view;
const facts = priced ? [] : (d.color ? [{ k: 'Колір', v: d.color }, { k: 'Кромка', v: d.edge }] : specs.filter((r) => !/αw|Звукопоглинання|Гарантія|Кольори/.test(r[0]) && String(r[1]).length < 70).slice(0, 2).map((r) => ({ k: r[0], v: r[1] })));
const awN = P.aw ? Math.round(parseFloat(P.aw.split('–').pop().replace(',', '.')) * 100) : 0;
return {
accent: this.props.accent ?? '#C3A475',
pn: P.n, pwords: ((ws) => { let k = 0; return ws.map((w, j) => ({ sp: j < ws.length - 1 ? ' ' : '', cs: Array.from(w).map((c) => ({ c, i: k++ })) })); })(P.n.split(' ')), pmeta: [sub && sub.n.toLowerCase().includes((P.b || '-').toLowerCase()) ? '' : P.b, sub ? sub.n : cat ? cat.n : ''].filter(Boolean).join(' · '), pshort, pkey: P.k || (sub ? sub.n : ''),
bcCat: cat ? cat.id : '', bcCatN: cat ? cat.n : 'Каталог', hasSub: !!sub, bcSub: sub ? sub.id : '', bcSubN: sub ? sub.n : '',
hasImg1: !!img1, noImg1: !img1, img1, dockImg: P.img || img1, alt1: P.n + (render && img2 ? ', зблизька' : ''), hasImg2: !!img2, img2, alt2: img2 ? g2 + ': ' + P.n : '', t2label: g2, hasGrid: M[0] === 'module' || (P.c === 506 && P.a === 0.36), render,
priced, notPriced: !priced, prNum: D.priceText(P), prUnit: D.unitText(P), prPiece: priced && unit === 'м²' && P.a && P.a !== 1 ? D.num(P.pr * P.a) + '\u00a0₴ за штуку' : '', hasSum: priced, sum: priced ? D.num(Math.round(amt * P.pr * 100) / 100) + '\u00a0₴' : '',
hasVars: vars.length > 1, vars: vars.map((x) => ({ id: x.id, n: x.vl, pr: D.price(x), cur: x.id === id ? 'true' : 'false', go: go(x.id, true) })), hasMount: mount.length > 0, mount,
vPhoto: view === 'photo', vEdge: view === 'edge', vGrid: view === 'grid',
tPhoto: view === 'photo' ? 'true' : 'false', tEdge: view === 'edge' ? 'true' : 'false', tGrid: view === 'grid' ? 'true' : 'false',
showPhoto: () => this.setState({ view: 'photo' }), showEdge: () => this.setState({ view: 'edge' }), showGrid: () => this.setState({ view: 'grid' }),
galRef: (el) => { this.gal = el; },
galMove: (e) => { if (!this.gal) return; const r = this.gal.getBoundingClientRect(); this.gal.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); this.gal.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); },
hasFacts: facts.length > 0, facts, hasAw: !!P.aw, awText: P.aw || '', awPct: awN,
qOn: on ? 'true' : 'false', qOnB: on, qLabel: D.qLabel(P, on),
toggleQ: () => { const cur = this.quoteIds(); const add = !cur.includes(id); if (add) { try { D.raw.setItem('ss8_qty', JSON.stringify(writeQty(amt))); } catch (x) {} } this.save('ss8_quote', add ? cur.concat(id) : cur.filter((x) => x !== id)); },
cLabel: priced || pcs ? M[1] : M[1].replace(/, м²$/, '') + ', м²', cMin, cMax, cStep: P.mn ? 100 : 1, amt, amtR: Math.min(amt, cMax), unit, amtP: Math.min(100, (amt - cMin) / (cMax - cMin) * 100).toFixed(1),
setAmt: (e) => { const a = parseFloat(String(e.target.value).replace(/\s/g, '').replace(',', '.')); if (!(a > 0)) return; this.setState({ amt: a }); if (this.quoteIds().includes(id)) this.save('ss8_qty', writeQty(a)); },
cMain, cRest,
qNote: on ? (priced ? 'Товар у запиті. Зміните кількість тут, і в запиті вона теж оновиться.' : 'Товар у запиті, ' + D.num(amt).replace(/,00$/, '') + ' ' + unit + '.') : 'Доставка й монтаж рахуються окремо.',
tabs: T.map(([tid, n, sn]) => ({ n, sn: sn || n, on: tid === tab ? 'true' : 'false', pick: (e) => { this.setState({ tab: tid }); this.tabView(e && e.currentTarget); } })),
tabN: T.length, indW: (100 / T.length).toFixed(3), tabX: ti * 100, tSpec: tab === 'spec', tDesc: tab === 'desc', tEnv: tab === 'env', tDocs: tab === 'docs', docs, hasDocs: docs.length > 0,
d1url: docs.length ? docs[0].url : '', d1b: docs.length ? docs[0].b : '', d1m: docs.length ? docs[0].mb : '',
moreDocs: docs.length > 1, moreDocsT: 'Ще ' + (docs.length - 1) + ' ' + form(docs.length - 1, ['документ', 'документи', 'документів']),
tabsRef: (el) => { this.tabsEl = el; },
openDocs: () => { this.setState({ tab: 'docs' }); setTimeout(() => { const el = this.tabsEl; if (!el) return; const r = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; el.scrollIntoView({ behavior: r ? 'auto' : 'smooth', block: 'start' }); const b = el.querySelector('[aria-selected="true"]'); if (b) { b.focus({ preventScroll: true }); this.tabView(b); } }, 40); },
specs: specs.map((r, i) => ({ k: r[0], v: r[1], hl: i === 0 && /αw|Звукопоглинання/.test(r[0]) ? 'hl' : '' })),
hasFeat: !!feat, feat, hasUse: !!use, use, env: (d.env || []).map((r) => ({ k: r[0], v: r[1] })),
hasSim: sim.length > 0, sim, simTitle: d.compat ? 'Сумісні стелі' : 'Схожі товари', hasGone: !!goneText, goneText
};
}
}

DC.register("Page",Component);
DC.template("Page",`
<div style="font-family: 'Fixel Text', system-ui, sans-serif; color: #131916; background: #E9E6E0; overflow-x: clip; --acc: {{accent}}">
<div class="sprog" aria-hidden="true"></div>
<dc-import name="Header" cur="catalog" hint-size="100%,77px"></dc-import><main id="main" tabindex="-1">

<section class="wrap" style="padding-top: 40px">
<nav aria-label="Ви тут" style="font-size: 14px; color: #555D58"><a href="index.html" class="ul">Головна</a><span aria-hidden="true" style="margin: 0 10px">/</span><a href="catalog.html?cat={{bcCat}}" data-cat="{{bcCat}}" class="ul">{{bcCatN}}</a><sc-if value="{{hasSub}}" hint-placeholder-val="{{true}}"><span aria-hidden="true" style="margin: 0 10px">/</span><a href="catalog.html?cat={{bcCat}}&amp;sub={{bcSub}}" data-cat="{{bcCat}}" data-sub="{{bcSub}}" class="ul">{{bcSubN}}</a></sc-if><span aria-hidden="true" style="margin: 0 10px">/</span><span aria-current="page" style="color: #131916">{{pn}}</span></nav>
<sc-if value="{{hasGone}}" hint-placeholder-val="{{false}}"><p class="gone" role="status">{{goneText}}</p></sc-if>
<div class="pdp" style="margin-top: 32px">
<div style="min-width: 0">
<sc-if value="{{vPhoto}}" hint-placeholder-val="{{true}}"><div class="gal zoom fade" ref="{{galRef}}" onPointerMove="{{galMove}}" style="animation-duration: .5s"><sc-if value="{{hasImg1}}" hint-placeholder-val="{{true}}"><img src="{{img1}}" alt="{{alt1}}" width="760" height="570" fetchpriority="high"></sc-if><sc-if value="{{noImg1}}" hint-placeholder-val="{{false}}"><span class="gph">Фото готується</span></sc-if></div></sc-if>
<sc-if value="{{vEdge}}" hint-placeholder-val="{{false}}"><div class="gal zoom fade" style="animation-duration: .5s"><img src="{{img2}}" alt="{{alt2}}" width="760" height="570"></div></sc-if>
<sc-if value="{{vGrid}}" hint-placeholder-val="{{false}}"><div class="gal"><svg viewBox="0 0 800 600" width="100%" height="100%" role="img" aria-label="Схема: модуль 600 на 600 мм у підвісній системі" style="display: block; background: #F7F6F1">
<g fill="none" stroke="#131916" stroke-width="1.8"><path class="draw" d="M160 100 H640 V500 H160 Z M320 100 V500 M480 100 V500 M160 233 H640 M160 366 H640" style="--len: 4000"></path></g>
<rect x="320" y="233" width="160" height="133" fill="{{accent}}" opacity=".2" class="fade" style="animation-delay: .8s"></rect>
<g class="fade" style="animation-delay: 1s" font-family="Fixel Text, sans-serif" fill="#131916">
<path d="M320 540 H480 M320 530 V550 M480 530 V550" stroke="#131916" stroke-width="1.8"></path><text x="400" y="580" text-anchor="middle" font-size="20">600 мм</text>
<path d="M680 233 V366 M670 233 H690 M670 366 H690" stroke="#131916" stroke-width="1.8"></path><text x="700" y="306" font-size="20">600</text>
<text x="400" y="306" text-anchor="middle" font-size="20">0,36 м²</text>
</g>
</svg></div></sc-if>
<div class="thumbs" role="group" aria-label="Вигляд">
<sc-if value="{{hasImg1}}" hint-placeholder-val="{{true}}"><button type="button" class="thumb" aria-pressed="{{tPhoto}}" onClick="{{showPhoto}}" aria-label="Фото товару"><img src="{{img1}}" alt="" width="96" height="72"></button></sc-if>
<sc-if value="{{hasImg2}}" hint-placeholder-val="{{true}}"><button type="button" class="thumb" aria-pressed="{{tEdge}}" onClick="{{showEdge}}" aria-label="{{t2label}}"><img src="{{img2}}" alt="" width="96" height="72"></button></sc-if>
<sc-if value="{{hasGrid}}" hint-placeholder-val="{{true}}"><button type="button" class="thumb" aria-pressed="{{tGrid}}" onClick="{{showGrid}}" aria-label="Схема чарунки 600 × 600"><svg viewBox="0 0 80 60" width="100%" height="100%" aria-hidden="true" style="display: block; background: #F7F6F1"><path d="M16 10 H64 V50 H16 Z M32 10 V50 M48 10 V50 M16 23.3 H64 M16 36.6 H64" fill="none" stroke="#131916" stroke-width="1.4"></path><rect x="32" y="23.3" width="16" height="13.3" fill="#C3A475" opacity=".45"></rect></svg></button></sc-if>
</div>
<sc-if value="{{render}}"><p class="rnote">Зображення змодельоване за розмірами товару. Відтінок наживо може відрізнятися.</p></sc-if>
</div>
<div class="pside">
<p style="margin: 0; font-size: 16px; color: #555D58">{{pmeta}}</p>
<h1 class="hl1" aria-label="{{pn}}" style="margin: 8px 0 0; font-weight: 500; font-size: clamp(36px, 3.6vw, 52px); line-height: 1.02; letter-spacing: -0.05em"><sc-for list="{{pwords}}" as="w" hint-placeholder-count="3"><span class="hw" aria-hidden="true"><sc-for list="{{w.cs}}" as="ch" hint-placeholder-count="6"><span style="--i: {{ch.i}}">{{ch.c}}</span></sc-for></span>{{w.sp}}</sc-for></h1>
<p style="margin: 18px 0 0; font-size: 17px; line-height: 1.55; color: #3B403C">{{pshort}}</p>
<div class="ppr"><sc-if value="{{priced}}"><p class="ppn num"><b>{{prNum}}</b> <span>{{prUnit}}</span></p><p class="ppx num">{{prPiece}}</p></sc-if><sc-if value="{{notPriced}}"><p class="ppn"><b class="req2">Ціна за запитом</b></p><p class="ppx">Менеджер порахує її під вашу площу й колір.</p></sc-if></div>
<sc-if value="{{hasVars}}"><div class="pvar" role="group" aria-label="Варіанти товару"><sc-for list="{{vars}}" as="v"><a href="product-{{v.id}}.html" data-pid="{{v.id}}" onClick="{{v.go}}" aria-current="{{v.cur}}"><span>{{v.n}}</span><small class="num">{{v.pr}}</small></a></sc-for></div></sc-if>
<div class="pcalc">
<div class="pcq"><label for="amt">{{cLabel}}</label><input id="amt" class="num" type="text" inputmode="decimal" autocomplete="off" value="{{amt}}" onChange="{{setAmt}}"></div>
<input id="area" class="rng" type="range" aria-label="{{cLabel}}" min="{{cMin}}" max="{{cMax}}" step="{{cStep}}" value="{{amtR}}" onChange="{{setAmt}}" style="--p: {{amtP}}%">
<p class="pcn num"><b>{{cMain}}</b>{{cRest}}</p>
<sc-if value="{{hasSum}}"><p class="pcs num" aria-live="polite"><span>Орієнтовна сума</span><b>{{sum}}</b></p></sc-if>
<button type="button" class="bp" onClick="{{toggleQ}}" aria-pressed="{{qOn}}">{{qLabel}}</button>
<p class="pcf">{{qNote}}<sc-if value="{{qOnB}}"> <a href="cart.html" class="ul">Перейти до запиту</a></sc-if></p>
</div>
<sc-if value="{{hasFacts}}" hint-placeholder-val="{{true}}"><dl style="margin: 24px 0 0; display: grid; grid-template-columns: 1fr 1fr; gap: 16px"><sc-for list="{{facts}}" as="f" hint-placeholder-count="2"><div><dt style="font-size: 14px; color: #555D58">{{f.k}}</dt><dd class="num" style="margin: 6px 0 0">{{f.v}}</dd></div></sc-for></dl></sc-if>
<sc-if value="{{hasAw}}" hint-placeholder-val="{{true}}"><div style="margin-top: 24px"><div style="display: flex; justify-content: space-between; font-size: 16px"><span>Звукопоглинання αw</span><b class="num" style="font-weight: 500">{{awText}}</b></div><div class="meter" style="margin-top: 10px; --awp: {{awPct}}%" role="img" aria-label="αw {{awText}} зі шкали від 0 до 1"><span></span></div></div></sc-if>
<sc-if value="{{hasDocs}}" hint-placeholder-val="{{true}}"><div class="dline"><a class="dlink" href="{{d1url}}" target="_blank" rel="noopener"><svg width="15" height="18" viewBox="0 0 15 18" aria-hidden="true"><path d="M1 1h8.5L14 5.5V17H1z" fill="none" stroke="currentColor" stroke-width="1.3"></path><path d="M9.5 1v4.5H14" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg><span class="ul">{{d1b}}</span><span class="dlm num">{{d1m}}</span><span class="sr">, відкриється в новій вкладці</span></a><sc-if value="{{moreDocs}}" hint-placeholder-val="{{true}}"><button type="button" class="dmore" onClick="{{openDocs}}">{{moreDocsT}}</button></sc-if></div></sc-if>
</div>
</div>
</section>
<section class="wrap sec" style="padding-top: 96px">
<h2 style="margin: 0 0 32px; font-weight: 500; font-size: clamp(32px, 3.6vw, 52px); line-height: .96; letter-spacing: -0.05em">Характеристики</h2>
<div class="ptabs" role="tablist" aria-label="Про товар" ref="{{tabsRef}}" style="grid-template-columns: repeat({{tabN}}, minmax(0, 1fr))">
<sc-for list="{{tabs}}" as="t" hint-placeholder-count="3"><button type="button" role="tab" aria-selected="{{t.on}}" onClick="{{t.pick}}"><span class="tl">{{t.n}}</span><span class="ts">{{t.sn}}</span></button></sc-for>
<span class="ind" aria-hidden="true" style="width: {{indW}}%; transform: translateX({{tabX}}%)"></span>
</div>
<sc-if value="{{tSpec}}" hint-placeholder-val="{{true}}"><dl class="spec fade" style="margin: 0; animation-duration: .5s"><sc-for list="{{specs}}" as="r" hint-placeholder-count="8"><div class="{{r.hl}}"><dt>{{r.k}}</dt><dd class="num">{{r.v}}</dd></div></sc-for></dl></sc-if>
<sc-if value="{{tDesc}}" hint-placeholder-val="{{false}}"><div class="fade" style="padding-top: 32px; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 40px; animation-duration: .5s"><sc-if value="{{hasFeat}}" hint-placeholder-val="{{true}}"><div><h3 style="margin: 0; font-size: 20px; font-weight: 500">Особливості</h3><p style="margin: 10px 0 0; font-size: 17px; line-height: 1.6; color: #3B403C; max-width: 52ch">{{feat}}</p></div></sc-if><sc-if value="{{hasUse}}" hint-placeholder-val="{{true}}"><div><h3 style="margin: 0; font-size: 20px; font-weight: 500">Де застосовувати</h3><p style="margin: 10px 0 0; font-size: 17px; line-height: 1.6; color: #3B403C; max-width: 52ch">{{use}}</p></div></sc-if></div></sc-if>
<sc-if value="{{tEnv}}" hint-placeholder-val="{{false}}"><dl class="spec fade" style="margin: 0; animation-duration: .5s"><sc-for list="{{env}}" as="r" hint-placeholder-count="4"><div><dt>{{r.k}}</dt><dd>{{r.v}}</dd></div></sc-for></dl></sc-if>
<sc-if value="{{tDocs}}" hint-placeholder-val="{{false}}"><div class="fade" style="animation-duration: .5s"><ul class="docs"><sc-for list="{{docs}}" as="d" hint-placeholder-count="3"><li><a class="doc" href="{{d.url}}" target="_blank" rel="noopener"><svg class="dic" width="36" height="44" viewBox="0 0 36 44" aria-hidden="true"><path d="M1 1h23l11 11v31H1z" fill="#FDFCF9" stroke="#131916" stroke-width="1.2"></path><path d="M24 1v11h11z" fill="#C3A475" stroke="#131916" stroke-width="1.2" stroke-linejoin="round"></path><text x="18" y="35" text-anchor="middle" font-size="9" font-weight="600" letter-spacing=".04em" fill="#131916" font-family="Fixel Text, system-ui, sans-serif">PDF</text></svg><span class="dtx"><span class="dt">{{d.t}}</span><span class="dk">{{d.k}}</span></span><span class="dm num">{{d.m}}</span><span class="dgo">Відкрити<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 1.5h6v6M10.5 1.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.8"></path></svg></span><span class="sr">, відкриється в новій вкладці</span></a></li></sc-for></ul><p class="dnote">Не знайшли потрібного документа? Запитайте менеджера: <a href="tel:+380962756011" class="ul num" style="color: #131916">+38 096 275 60 11</a></p></div></sc-if>
</section>
<sc-if value="{{hasMount}}"><section class="wrap sec pmount" aria-labelledby="pmh">
<h2 id="pmh">Для монтажу</h2>
<ul class="pml"><sc-for list="{{mount}}" as="m"><li><a href="product-{{m.id}}.html" data-pid="{{m.id}}" onClick="{{m.go}}" class="pli"><img src="{{m.img}}" alt="" width="96" height="72" loading="lazy"></a><div class="pln"><a href="product-{{m.id}}.html" data-pid="{{m.id}}" onClick="{{m.go}}">{{m.n}}</a><small>{{m.key}}</small></div><span class="plp num"><b>{{m.pr}}</b> <small>{{m.u}}</small></span><button type="button" class="qadd {{m.cls}}" aria-pressed="{{m.on}}" aria-label="{{m.label}}: {{m.n}}" onClick="{{m.toggle}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button></li></sc-for></ul>
</section></sc-if>
<sc-if value="{{hasSim}}" hint-placeholder-val="{{true}}"><section class="wrap sec" style="padding-top: 112px">
<h2 style="margin: 0; font-weight: 500; font-size: clamp(40px, 5.2vw, 76px); line-height: .96; letter-spacing: -0.05em; font-size: clamp(32px, 3.6vw, 52px)">{{simTitle}}</h2>
<div class="pgrid" style="margin-top: 36px"><sc-for list="{{sim}}" as="r" hint-placeholder-count="4"><article class="pcard rv"><a href="product-{{r.id}}.html" data-pid="{{r.id}}" onClick="{{r.go}}" class="pimg"><img src="{{r.img}}" srcset="{{r.set}}" alt="{{r.n}}" width="400" height="300" loading="lazy"></a><div style="margin-top: 14px; font-size: 14px; color: #555D58">{{r.meta}}</div><h3 style="margin: 4px 0 0; font-size: 20px; font-weight: 500; letter-spacing: -0.02em"><a href="product-{{r.id}}.html" data-pid="{{r.id}}" onClick="{{r.go}}">{{r.n}}</a></h3><div class="ckey">{{r.key}}</div><div class="cpr num"><b>{{r.pr}}</b> <small>{{r.u}}</small></div></article></sc-for></div>
</section></sc-if>

<div class="pdock" role="region" aria-label="Швидкі дії з товаром"><sc-if value="{{hasImg1}}" hint-placeholder-val="{{true}}"><img src="{{dockImg}}" alt="" width="48" height="48"></sc-if><div style="min-width: 0"><div style="font-size: 16px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{pn}}</div><div class="num" style="font-size: 13px; color: #C9D6CD">{{prNum}} {{prUnit}}</div></div><button type="button" class="dock-b" onClick="{{toggleQ}}" aria-pressed="{{qOn}}">{{qLabel}}</button></div>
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
</div>
</footer>

</div>
`);
})();
