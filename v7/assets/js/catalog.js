(function(){
const D = window.SS_DATA;
const PER = 6; // скільки товарів розділу видно в загальному каталозі, поки його не розгорнули
class Component extends DCLogic {
constructor(p) { super(p); this.state = { cat: 'all', sub: 0, q: '', brands: [], req: [], shown: 24, flip: false, tick: 0, cmpOpen: false, cmpDiff: false, sort: 'def', view: 'grid', open: [] };
  const u = new URLSearchParams(typeof location === 'undefined' ? '' : location.search); if (u.get('view') === 'list') this.state.view = 'list';
  const n = D.get('ss8_nav', null); if (n) { D.raw.removeItem('ss8_nav'); if (n.cat) { this.state.cat = n.cat; this.state.sub = n.sub || 0; } if (n.view) this.state.view = n.view; if (n.search) this.wantFocus = true; } }
ls(k, d) { return D.get(k, d); }
save(k, v) { D.set(k, v); }
quoteIds() { return D.quote(); }
allProducts() { return D.list(D.get); }
allCats() { return D.allCats(D.get); }
listen() { this.sync = () => this.setState({ tick: (this.state.tick || 0) + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }

componentDidMount() { this.listen(); this.onKey = (e) => { if (e.key === 'Escape' && this.state.cmpOpen) this.closeCmp(); }; document.addEventListener('keydown', this.onKey); if (this.wantFocus) setTimeout(() => { const i = document.querySelector('input[type="search"], input[placeholder^="Назва"]'); if (i) i.focus(); }, 60); }
componentWillUnmount() { this.unlisten(); if (this.onKey) document.removeEventListener('keydown', this.onKey); document.documentElement.style.overflow = ''; }
cmpIds() { return this.ls('ss8_cmp', []); }
openCmp() { this.cmpRet = document.activeElement; document.documentElement.style.overflow = 'hidden'; this.setState({ cmpOpen: true }); setTimeout(() => { if (this.cmpX) this.cmpX.focus(); }, 60); }
closeCmp() { document.documentElement.style.overflow = ''; this.setState({ cmpOpen: false }); setTimeout(() => { const b = document.querySelector('.cmpgo') || (this.cmpRet && this.cmpRet.isConnected ? this.cmpRet : null); if (b && b.focus) b.focus(); }, 60); }
renderVals() {
const s = this.state;
const CATS = this.allCats();
const all = this.allProducts().filter((p) => p.status === 'pub');
const reflow = (o) => this.setState({ ...o, shown: 24, flip: !this.state.flip });
const inCat = all.filter((p) => s.cat === 'all' || p.c === s.cat).filter((p) => !s.sub || p.s === s.sub);
const ql = s.q.trim().toLowerCase();
const byQ = inCat.filter((p) => !ql || D.match(p, ql));
const fireOk = (p) => /^(A1|A2|НГ)$/.test(p.fire || '');
const REQ = [['pr', 'Ціна вказана на сайті', 'З ціною', D.hasPrice], ['fire', 'Негорючі: A1, A2 або НГ', 'Негорючі', fireOk], ['aw', 'Поглинають звук, указано αw', 'Поглинають звук', (p) => !!p.aw], ['ral', 'Будь-який колір RAL', 'Колір RAL', (p) => !!p.ral]];
const byB = byQ.filter((p) => !s.brands.length || s.brands.includes(p.b || 'Інші'));
const list = byB.filter((p) => s.req.every((k) => { const r = REQ.find((x) => x[0] === k); return !r || r[3](p); }));
const awn = (p) => parseFloat(String(p.aw || '0').split('–').pop().replace(',', '.')) || 0;
const pn = (p, e) => D.hasPrice(p) ? Number(p.pr) : e; if (s.sort === 'up') list.sort((a, b) => pn(a, 1e9) - pn(b, 1e9)); else if (s.sort === 'down') list.sort((a, b) => pn(b, -1) - pn(a, -1)); else if (s.sort === 'az') list.sort((a, b) => a.n.localeCompare(b.n, 'uk')); else if (s.sort === 'aw') list.sort((a, b) => awn(b) - awn(a) || a.n.localeCompare(b.n, 'uk'));
const cnt = (pred) => all.filter(pred).length;
const subName = {}; CATS.forEach((c) => (c.subs || []).forEach((x) => { subName[x.id] = x.n; }));
const uniq = (a) => a.filter((x, i) => x && a.indexOf(x) === i);
const catName = {}; CATS.forEach((c) => { catName[c.id] = c.n; });
const quote = this.quoteIds();
const toggleQ = (id) => D.toggle(id);
const cur = CATS.find((c) => c.id === s.cat);
const bc = {}; byQ.forEach((p) => { const b = p.b || 'Інші'; bc[b] = (bc[b] || 0) + 1; });
const word = (n) => { const t = n % 10, h = n % 100; return t === 1 && h !== 11 ? 'товар' : t >= 2 && t <= 4 && (h < 12 || h > 14) ? 'товари' : 'товарів'; };
return {
accent: this.props.accent ?? '#C3A475',
title: cur ? (s.sub ? subName[s.sub] : cur.n) : 'Каталог',
titleWords: ((ws) => { let k = 0; return ws.map((w, j) => ({ sp: j < ws.length - 1 ? ' ' : '', cs: Array.from(w).map((c) => ({ c, i: k++ })) })); })((cur ? (s.sub ? subName[s.sub] : cur.n) : 'Каталог').split(' ')),
countText: list.length + ' ' + word(list.length) + (cur ? (s.sub ? ' у розділі «' + cur.n + '»' : '') : ((k) => k === 0 ? '' : k === 1 ? ' в 1 розділі' : ' у ' + k + ' розділах')(new Set(list.map((p) => p.c)).size)),
q: s.q, setQ: (e) => reflow({ q: e.target.value }), sortDef: s.sort === 'def', sortAz: s.sort === 'az', sortAw: s.sort === 'aw', sortUp: s.sort === 'up', sortDown: s.sort === 'down', vGridA: s.view === 'grid' ? 'true' : 'false', vListA: s.view === 'list' ? 'true' : 'false', isGrid: s.view === 'grid', isList: s.view === 'list', setGrid: () => reflow({ view: 'grid' }), setList: () => reflow({ view: 'list' }), setSort: (e) => reflow({ sort: e.target.value }),
cats: [{ id: 'all', n: 'Усі товари', subs: [] }].concat(CATS).map((c) => ({
  n: c.n, cnt: c.id === 'all' ? all.length : cnt((p) => p.c === c.id), on: s.cat === c.id && !s.sub ? 'true' : 'false',
  open: s.cat === c.id && (c.subs || []).length > 0,
  pick: () => reflow({ cat: c.id, sub: 0, brands: [] }),
  subs: (c.subs || []).map((x) => ({ n: x.n, cnt: cnt((p) => p.s === x.id), on: s.sub === x.id ? 'true' : 'false', pick: () => reflow({ cat: c.id, sub: x.id, brands: [] }) }))
})),
chips: [{ id: 'all', n: 'Усі' }].concat(CATS).map((c) => ({ n: c.n, on: s.cat === c.id ? 'true' : 'false', pick: () => reflow({ cat: c.id, sub: 0, brands: [] }) })),
brands: Object.keys(bc).sort((a, b) => (a === 'Інші') - (b === 'Інші') || bc[b] - bc[a]).slice(0, 10).map((b) => ({ n: b, cnt: bc[b], on: s.brands.includes(b), toggle: () => { const cur2 = this.state.brands; reflow({ brands: cur2.includes(b) ? cur2.filter((x) => x !== b) : cur2.concat(b) }); } })),
empty: list.length === 0, reset: () => reflow({ cat: 'all', sub: 0, q: '', brands: [], req: [] }),
reqs: REQ.map(([k, n, short, f]) => ({ n, short, cnt: byB.filter((p) => f(p) && s.req.filter((x) => x !== k).every((kk) => { const r = REQ.find((y) => y[0] === kk); return r[3](p); })).length, on: s.req.includes(k), onA: s.req.includes(k) ? 'true' : 'false', toggle: () => { const r = this.state.req; reflow({ req: r.includes(k) ? r.filter((x) => x !== k) : r.concat(k) }); } })),
anim: s.flip ? 'inB' : '',
tiles: CATS.map((c) => { const on = s.cat === c.id; const k = all.filter((p) => p.c === c.id).length; return { n: c.n, cnt: k + ' ' + word(k), on: on ? 'true' : 'false', img: D.src(D.tile[c.id] || '') || (all.find((p) => p.c === c.id) || {}).img || '', from: D.from(all.filter((p) => p.c === c.id)), pick: () => reflow({ cat: on ? 'all' : c.id, sub: 0, brands: [] }) }; }),
...((rows) => {
  const fit = (r) => ({ ...r, kind: 'pcard', isProd: true });
  const grouped = s.sort === 'def' && !ql && !s.sub;
  if (!grouped) { const l = s.view === 'list' ? rows : rows.slice(0, s.shown); return { items: l.map(fit), groups: [{ id: 'all', hn: '', hc: '', hd: '', hasH: false, rows: l }] }; }
  const key = (p) => s.cat === 'all' ? p.c : p.s, order = []; rows.forEach((r) => { if (!order.includes(key(r))) order.push(key(r)); });
  const out = [], groups = [];
  order.forEach((g) => { const full = rows.filter((r) => key(r) === g), n = full.length, cat = CATS.find((c) => c.id === g);
    const cut = s.cat === 'all' && s.view === 'grid' && n > PER + 1 && !s.open.includes(g) && !s.brands.length && !s.req.length; const grp = cut ? full.slice(0, PER) : full;
    const hn = s.cat === 'all' ? (cat ? cat.n : '') : (subName[g] || ''), hc = n + ' ' + word(n), hd = D.desc[g] || '';
    const hPick = s.cat === 'all' && cat ? () => { reflow({ cat: g, sub: 0, brands: [] }); window.scrollTo({ top: 0 }); } : null;
    groups.push({ id: g, hn, hc, hd, hasH: true, rows: full });
    out.push({ id: 'h' + g, kind: 'khead', isHead: true, hn, hc, hd, hPick, d: 0 }); grp.forEach((r) => out.push(fit(r)));
    if (cut) out.push({ id: 'm' + g, kind: 'kmore', isMore: true, mt: 'Показати всі ' + n + ' ' + word(n), mo: () => this.setState({ open: this.state.open.concat(g) }), d: 0 });
    else if (n % 3 && D.info[g]) out.push({ id: 'i' + g, kind: 'kinfo' + (n % 3 === 1 ? ' w2' : ''), isInfo: true, it: D.info[g], d: 0 }); });
  return { items: out, groups }; })(list.map((p, i) => {
  const on = quote.includes(p.id);
  const ci = this.cmpIds(), cOn = ci.includes(p.id);
  return { ...p, d: (i % 24) * 30, key: p.k || '', hasAlt: !!p.alt, cut: p.cut ? 'cut' : '', hasPr: D.hasPrice(p), noPr: !D.hasPrice(p), prT: D.priceText(p), prU: D.unitText(p), pack: p.pk ? (p.u === 'м²' ? String(p.pk).replace('.', ',') + ' м²' : p.pk + ' шт') : '',
    cmpOn: cOn ? 'true' : 'false', cmpDis: !cOn && ci.length >= 3, cmpTitle: !cOn && ci.length >= 3 ? 'Порівняти можна до 3 товарів' : 'Додати до порівняння',
    cmpToggle: () => { const cur = this.cmpIds(); this.save('ss8_cmp', cur.includes(p.id) ? cur.filter((x) => x !== p.id) : cur.concat(p.id).slice(-3)); }, meta: (p.b || subName[p.s] || catName[p.c]),
    qon: on ? 'true' : 'false', qcls: on ? 'on' : '', qlabel: D.qLabel(p, on), toggle: () => toggleQ(p.id),};
})),
more: s.view === 'grid' && !(s.sort === 'def' && !ql && !s.sub) && list.length > s.shown, moreN: Math.min(24, list.length - s.shown), shownN: Math.min(s.shown, list.length), totalN: list.length,
showMore: () => this.setState({ shown: this.state.shown + 24 }),
...((() => {
  const ids = this.cmpIds().filter((id) => all.some((p) => p.id === id)).slice(0, 3);
  const prods = ids.map((id) => all.find((p) => p.id === id));
  const setCmp = (n) => this.save('ss8_cmp', n);
  const fireT = { A1: 'A1, негорючий', A2: 'A2-s1, d0', B: 'B-s1, d0', 'НГ': 'НГ, негорючий' };
  const specOf = (p) => (p.specs && p.specs.length ? p.specs.map((r) => [r.k, r.v]) : ((D.pd[p.id] || {}).specs || []));
  const rows = [['Розділ', (p) => uniq([p.b, subName[p.s] || catName[p.c]]).join(' · ')], ['Ціна', (p) => (D.priceText(p) + ' ' + D.unitText(p)).trim()], ['Основне', (p) => p.k || ''],
    ['Пожежна безпека', (p) => p.id === 1031 || p.id === 1032 ? 'B-s2, d0' : fireT[p.fire] || ''], ['Звукопоглинання αw', (p) => p.aw || '']];
  const keys = []; prods.forEach((p) => specOf(p).forEach((r) => { if (!/Пожежна|αw|Звукопоглинання, αw/.test(r[0]) && !keys.includes(r[0])) keys.push(r[0]); }));
  keys.forEach((k) => rows.push([k, (p) => { const r = specOf(p).find((x) => x[0] === k); return r ? r[1] : ''; }]));
  const built = rows.map(([k, f]) => { const v = prods.map((p) => f(p) || '—'); const diff = v.some((x) => x !== v[0]); return { k, v: v.map((t) => ({ t })), cls: diff ? 'diff' : 'same', has: v.some((x) => x !== '—') }; }).filter((r) => r.has);
  const n = ids.length;
  return {
    cmpBar: n > 0 && !s.cmpOpen, cmpNo: n < 2, cmpN: n,
    cmpText: n < 2 ? 'Оберіть ще один товар' : n + ' товари в порівнянні',
    cmpItems: prods.map((p) => { const on = quote.includes(p.id); return { id: p.id, n: p.n, img: D.thumb(p.img), meta: (p.b || subName[p.s] || catName[p.c]),
      qon: on ? 'true' : 'false', qcls: on ? 'on' : '', ql: D.qLabel(p, on), qt: () => toggleQ(p.id),
      rm: () => { const nx = this.cmpIds().filter((x) => x !== p.id); setCmp(nx); if (nx.length < 2 && this.state.cmpOpen) this.closeCmp(); } }; }),
    cmpRows: s.cmpDiff ? built.filter((r) => r.cls === 'diff') : built,
    cmpOpen: s.cmpOpen, cmpDiff: s.cmpDiff, cmpDiffT: () => this.setState({ cmpDiff: !this.state.cmpDiff }),
    cmpOpenF: () => { if (this.cmpIds().length >= 2) this.openCmp(); }, cmpClose: () => this.closeCmp(),
    cmpBg: (e) => { if (e.target === e.currentTarget) this.closeCmp(); }, cmpCloseRef: (el) => { this.cmpX = el; },
    cmpClear: () => setCmp([]), cmpCols: '200px repeat(' + Math.max(n, 1) + ', minmax(0, 1fr))', cmpMinW: (200 + Math.max(n, 1) * 230) + 'px', cmpColsM: '104px repeat(' + Math.max(n, 1) + ', minmax(0, 1fr))', cmpMinWM: (104 + Math.max(n, 1) * 143) + 'px'
  };
})())
};
}
}

DC.register("Page",Component);DC.template("Page",`
<div style="font-family: 'Fixel Text', system-ui, sans-serif; color: #131916; background: #E9E6E0; overflow-x: clip; --acc: {{accent}}">
<div class="sprog" aria-hidden="true"></div>
<dc-import name="Header" cur="catalog" tone="dark" hint-size="100%,77px"></dc-import><main id="main" tabindex="-1">

<section class="chero"><div class="wrap">
<nav aria-label="Ви тут" class="crumb"><a href="index.html" class="ul">Головна</a><span aria-hidden="true">/</span><span aria-current="page">Каталог</span></nav>
<div class="chg"><div class="chh"><h1 class="hl1" aria-label="{{title}}" style="margin: 0; overflow: hidden; padding-bottom: .04em"><sc-for list="{{titleWords}}" as="w" hint-placeholder-count="2"><span class="hw" aria-hidden="true"><sc-for list="{{w.cs}}" as="ch" hint-placeholder-count="6"><span style="--i: {{ch.i}}">{{ch.c}}</span></sc-for></span>{{w.sp}}</sc-for></h1>
<p class="num chc">{{countText}}</p></div>
<p class="cld">Стелі, підвісні системи, звукоізоляція й освітлення від Armstrong, Ecophon, KRAFT, HERADESIGN, ISOPHON, Rigips і Knauf. Ціну позиції без прайсу менеджер порахує під ваш об'єкт.</p></div>
</div></section>
<section class="wrap ctools">
<div class="tools"><label class="sbox" style="flex: 1 1 320px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" style="color: #555D58; flex: none"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><span class="sr">Пошук по каталогу</span><input type="search" placeholder="Назва або виробник" value="{{q}}" onChange="{{setQ}}"></label><label class="sortl"><span class="sr">Сортування</span><select onChange="{{setSort}}"><option value="def" selected="{{sortDef}}">За розділами</option><option value="az" selected="{{sortAz}}">За назвою, А–Я</option><option value="up" selected="{{sortUp}}">Спочатку дешевші</option><option value="down" selected="{{sortDown}}">Спочатку дорожчі</option><option value="aw" selected="{{sortAw}}">Найкраще поглинають звук</option></select><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8"></path></svg></label><div class="seg vseg" role="group" aria-label="Вигляд каталогу"><button type="button" aria-pressed="{{vGridA}}" onClick="{{setGrid}}">Картки</button><button type="button" aria-pressed="{{vListA}}" onClick="{{setList}}">Прайс</button></div></div>
<div class="ctiles" role="group" aria-label="Розділи каталогу"><sc-for list="{{tiles}}" as="t" hint-placeholder-count="5"><button type="button" class="ctile" aria-pressed="{{t.on}}" onClick="{{t.pick}}"><img src="{{t.img}}" alt="" width="320" height="240"><span class="ctx"><span class="ctn">{{t.n}}</span><span class="ctc num">{{t.from}}</span></span></button></sc-for></div>
<div class="mchips" role="group" aria-label="Вимоги" style="margin-top: 20px"><sc-for list="{{reqs}}" as="r" hint-placeholder-count="3"><button type="button" class="fchip" aria-pressed="{{r.onA}}" onClick="{{r.toggle}}">{{r.short}}</button></sc-for></div>
</section>
<section class="wrap cl" style="margin-top: 40px">
<aside class="side" aria-label="Фільтри">
<nav aria-label="Розділи каталогу" style="border-top: 1px solid #131916">
<sc-for list="{{cats}}" as="c" hint-placeholder-count="8">
<button type="button" class="sbtn" aria-current="{{c.on}}" onClick="{{c.pick}}"><span>{{c.n}}</span><span class="num">{{c.cnt}}</span></button>
<sc-if value="{{c.open}}" hint-placeholder-val="{{false}}"><div class="ssub"><sc-for list="{{c.subs}}" as="s" hint-placeholder-count="4"><button type="button" class="sbtn" aria-current="{{s.on}}" onClick="{{s.pick}}"><span>{{s.n}}</span><span class="num">{{s.cnt}}</span></button></sc-for></div></sc-if>
</sc-for>
</nav>
<fieldset style="border: 0; margin: 32px 0 0; padding: 0"><legend style="font-size: 17px; font-weight: 500; padding: 0; margin-bottom: 8px">Виробник</legend>
<sc-for list="{{brands}}" as="b" hint-placeholder-count="8"><label class="ck"><input type="checkbox" checked="{{b.on}}" onChange="{{b.toggle}}">{{b.n}}<small class="num">{{b.cnt}}</small></label></sc-for>
</fieldset>
<fieldset style="border: 0; margin: 32px 0 0; padding: 0"><legend style="font-size: 17px; font-weight: 500; padding: 0; margin-bottom: 8px">Вимоги</legend>
<sc-for list="{{reqs}}" as="r" hint-placeholder-count="3"><label class="ck"><input type="checkbox" checked="{{r.on}}" onChange="{{r.toggle}}">{{r.n}}<small class="num">{{r.cnt}}</small></label></sc-for>
</fieldset>
<div style="margin-top: 28px; padding: 22px; border-radius: 2px; background: #F7F6F1">
<p style="margin: 0; font-size: 17px; font-weight: 500; letter-spacing: -0.02em">Не знаєте, що обрати?</p>
<p style="margin: 6px 0 0; font-size: 14px; color: #555D58; line-height: 1.5">Надішліть план приміщення, і менеджер підбере систему.</p>
<a href="index.html#request" class="ul" style="display: inline-block; margin-top: 14px; font-size: 16px">Надіслати план</a>
</div>
</aside>
<div style="min-width: 0">
<sc-if value="{{empty}}" hint-placeholder-val="{{false}}"><div style="padding: 64px 0; border-top: 1px solid #D3D1CA"><p style="margin: 0; font-size: 28px; font-weight: 500; letter-spacing: -0.03em">Нічого не знайшли</p><p style="margin: 10px 0 0; font-size: 16px; color: #3B403C">Спробуйте іншу назву або скиньте фільтри.</p><button type="button" class="bs" style="margin-top: 24px" onClick="{{reset}}">Скинути фільтри</button></div></sc-if>
<sc-if value="{{isGrid}}"><div class="cgrid">
<sc-for list="{{items}}" as="p" hint-placeholder-count="9">
<article class="cc {{p.kind}} {{anim}}" style="animation-delay: {{p.d}}ms">
<sc-if value="{{p.isProd}}"><a href="product-{{p.id}}.html" data-pid="{{p.id}}" class="pimg {{p.cut}}" tabindex="-1"><sc-if value="{{p.hasImg}}"><img class="main" src="{{p.thumb}}" srcset="{{p.set}}" alt="{{p.n}}" width="400" height="300" loading="lazy"></sc-if><sc-if value="{{p.hasAlt}}"><img class="alt" src="{{p.thumbAlt}}" srcset="{{p.setAlt}}" alt="" width="400" height="300" loading="lazy"></sc-if><sc-if value="{{p.noImg}}"><span class="gph">Фото готується</span></sc-if><sc-if value="{{p.custom}}"><span class="badge">Новий</span></sc-if></a>
<div class="ctext"><div class="cmt">{{p.meta}}</div>
<button type="button" class="cmpb" aria-pressed="{{p.cmpOn}}" disabled="{{p.cmpDis}}" title="{{p.cmpTitle}}" onClick="{{p.cmpToggle}}"><span class="cmpbox" aria-hidden="true"></span>Порівняти</button>
<h3 class="cname"><a href="product-{{p.id}}.html" data-pid="{{p.id}}">{{p.n}}</a></h3>
<div class="ckey">{{p.key}}</div></div>
<div class="cbuy"><span class="cpr num"><sc-if value="{{p.hasPr}}"><b>{{p.prT}}</b> <small>{{p.prU}}</small></sc-if><sc-if value="{{p.noPr}}"><em>{{p.prT}}</em></sc-if></span>
<button type="button" class="qadd {{p.qcls}}" aria-pressed="{{p.qon}}" aria-label="{{p.qlabel}}: {{p.n}}" onClick="{{p.toggle}}"><span aria-hidden="true">{{p.qlabel}}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button></div>
</sc-if><sc-if value="{{p.isHead}}"><div class="cgh"><h2 class="cghn">{{p.hn}}</h2><span class="cghc num">{{p.hc}}</span><p class="cghd">{{p.hd}}</p><sc-if value="{{p.hPick}}"><button type="button" class="cghb ul" onClick="{{p.hPick}}">Відкрити розділ</button></sc-if></div></sc-if><sc-if value="{{p.isMore}}"><button type="button" class="bs kmb" onClick="{{p.mo}}">{{p.mt}}</button></sc-if><sc-if value="{{p.isInfo}}"><div class="cinfo"><p class="cit">{{p.it}}</p><a href="index.html#request" class="cia">Надіслати план<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div></sc-if>
</article>
</sc-for>
</div></sc-if>
<sc-if value="{{isList}}"><div class="plist"><sc-for list="{{groups}}" as="g"><section class="plg"><sc-if value="{{g.hasH}}"><h2 class="cghn">{{g.hn}}<small class="num">{{g.hc}}</small></h2></sc-if>
<ul><sc-for list="{{g.rows}}" as="p"><li class="plr"><a href="product-{{p.id}}.html" data-pid="{{p.id}}" class="pli {{p.cut}}" tabindex="-1" aria-hidden="true"><img src="{{p.thumb}}" alt="" width="72" height="54" loading="lazy"></a><div class="pln"><a href="product-{{p.id}}.html" data-pid="{{p.id}}">{{p.n}}</a><small>{{p.key}}</small></div><span class="plp num"><sc-if value="{{p.hasPr}}"><b>{{p.prT}}</b> <small>{{p.prU}}</small></sc-if><sc-if value="{{p.noPr}}"><em>{{p.prT}}</em></sc-if></span><button type="button" class="qadd {{p.qcls}}" aria-pressed="{{p.qon}}" aria-label="{{p.qlabel}}: {{p.n}}" onClick="{{p.toggle}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button></li></sc-for></ul></section></sc-for></div></sc-if>
<sc-if value="{{more}}" hint-placeholder-val="{{true}}"><div style="margin-top: 56px; display: flex; flex-direction: column; align-items: center; gap: 12px"><button type="button" class="bs" onClick="{{showMore}}">Показати ще {{moreN}}</button><span class="num" style="font-size: 14px; color: #555D58">Показано {{shownN}} з {{totalN}}</span></div></sc-if>
<p style="margin: 56px 0 0; font-size: 14px; color: #555D58">Ціни прайсові, у гривнях. Доставка й монтаж рахуються окремо, а на великий обсяг менеджер порахує окрему ціну.</p>
</div>
</section>

<sc-if value="{{cmpBar}}" hint-placeholder-val="{{false}}"><div class="cmpbar" role="region" aria-label="Порівняння товарів"><span class="cmpth" aria-hidden="true"><sc-for list="{{cmpItems}}" as="c" hint-placeholder-count="2"><img src="{{c.img}}" alt="" width="48" height="36"></sc-for></span><span class="cmpn num" aria-live="polite">{{cmpText}}</span><button type="button" class="cmpgo" disabled="{{cmpNo}}" onClick="{{cmpOpenF}}">Порівняти</button><button type="button" class="cmpclr" onClick="{{cmpClear}}">Очистити</button></div></sc-if>
<sc-if value="{{cmpOpen}}" hint-placeholder-val="{{false}}"><div class="cmpov" onClick="{{cmpBg}}"><div class="cmpdlg" role="dialog" aria-modal="true" aria-labelledby="cmph"><div class="cmphead"><h2 id="cmph">Порівняння</h2><label class="ck cmpdf"><input type="checkbox" checked="{{cmpDiff}}" onChange="{{cmpDiffT}}">Лише відмінності</label><button type="button" class="cmpx" ref="{{cmpCloseRef}}" onClick="{{cmpClose}}" aria-label="Закрити порівняння"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div><div class="cmpscroll"><div class="cmpgrid" role="table" aria-labelledby="cmph" style="--cols: {{cmpCols}}; --minw: {{cmpMinW}}; --colsm: {{cmpColsM}}; --minwm: {{cmpMinWM}}"><div class="cmprow cmphd" role="row"><div class="cmpk" role="columnheader"><span class="sr">Характеристика</span></div><sc-for list="{{cmpItems}}" as="c" hint-placeholder-count="2"><div class="cmpc" role="columnheader"><a href="product-{{c.id}}.html" data-pid="{{c.id}}" class="cmpimg"><img src="{{c.img}}" alt="" width="48" height="36"></a><span class="cmpm">{{c.meta}}</span><a href="product-{{c.id}}.html" data-pid="{{c.id}}" class="cmpname">{{c.n}}</a><span class="cmpact"><button type="button" class="cmpq {{c.qcls}}" aria-pressed="{{c.qon}}" onClick="{{c.qt}}">{{c.ql}}</button><button type="button" class="cmprm" onClick="{{c.rm}}">Прибрати</button></span></div></sc-for></div><sc-for list="{{cmpRows}}" as="r" hint-placeholder-count="8"><div class="cmprow {{r.cls}}" role="row"><div class="cmpk" role="rowheader">{{r.k}}</div><sc-for list="{{r.v}}" as="v" hint-placeholder-count="2"><div class="cmpc num" role="cell">{{v.t}}</div></sc-for></div></sc-for></div></div></div></div></sc-if>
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
