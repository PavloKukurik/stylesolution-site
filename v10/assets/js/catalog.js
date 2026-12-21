(function(){
const D = window.SS_DATA;
const PER = 4; // скільки товарів розділу видно в загальному каталозі; решта — у самому розділі
class Component extends DCLogic {
constructor(p) { super(p); this.state = { cat: 'all', sub: 0, q: '', brands: [], req: [], shown: 24, flip: false, tick: 0, cmpOpen: false, cmpDiff: false, sort: 'def', view: 'grid', fOpen: false };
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
countText: list.length + ' ' + word(list.length) + (cur ? (s.sub ? ' у розділі «' + cur.n + '»' : '') : ((k) => k === 0 ? '' : k === 1 ? ' в 1 розділі' : ' у ' + k + ' розділах')(new Set(list.map((p) => p.c)).size)),
q: s.q, setQ: (e) => reflow({ q: e.target.value }), sortDef: s.sort === 'def', sortAz: s.sort === 'az', sortAw: s.sort === 'aw', sortUp: s.sort === 'up', sortDown: s.sort === 'down', vGridA: s.view === 'grid' ? 'true' : 'false', vListA: s.view === 'list' ? 'true' : 'false', isGrid: s.view === 'grid', isList: s.view === 'list', setGrid: () => reflow({ view: 'grid' }), setList: () => reflow({ view: 'list' }), setSort: (e) => reflow({ sort: e.target.value }),
cats: [{ id: 'all', n: 'Усі товари', subs: [] }].concat(CATS).map((c) => ({
  n: c.n, cur: s.cat === c.id ? 'true' : 'false', cnt: c.id === 'all' ? all.length : cnt((p) => p.c === c.id), on: s.cat === c.id && !s.sub ? 'true' : 'false',
  open: s.cat === c.id && (c.subs || []).length > 0,
  pick: () => reflow({ cat: c.id, sub: 0, brands: [] }),
  subs: (c.subs || []).map((x) => ({ n: x.n, cnt: cnt((p) => p.s === x.id), on: s.sub === x.id ? 'true' : 'false', pick: () => reflow({ cat: c.id, sub: x.id, brands: [] }) }))
})),
chips: [{ id: 'all', n: 'Усі' }].concat(CATS).map((c) => ({ n: c.n, on: s.cat === c.id ? 'true' : 'false', pick: () => reflow({ cat: c.id, sub: 0, brands: [] }) })),
brands: Object.keys(bc).sort((a, b) => (a === 'Інші') - (b === 'Інші') || bc[b] - bc[a]).slice(0, 10).map((b) => ({ n: b, cnt: bc[b], on: s.brands.includes(b), toggle: () => { const cur2 = this.state.brands; reflow({ brands: cur2.includes(b) ? cur2.filter((x) => x !== b) : cur2.concat(b) }); } })),
empty: list.length === 0, reset: () => reflow({ cat: 'all', sub: 0, q: '', brands: [], req: [] }),
reqs: REQ.map(([k, n, short, f]) => ({ n, short, cnt: byB.filter((p) => f(p) && s.req.filter((x) => x !== k).every((kk) => { const r = REQ.find((y) => y[0] === kk); return r[3](p); })).length, on: s.req.includes(k), onA: s.req.includes(k) ? 'true' : 'false', toggle: () => { const r = this.state.req; reflow({ req: r.includes(k) ? r.filter((x) => x !== k) : r.concat(k) }); } })),
fOpen: s.fOpen, fOpenA: s.fOpen ? 'true' : 'false', fToggle: () => this.setState({ fOpen: !this.state.fOpen }), fN: s.brands.length + s.req.length || '', hasF: s.brands.length + s.req.length > 0, fClear: () => reflow({ brands: [], req: [] }),
hasSubs: !!(cur && (cur.subs || []).length > 1), subs: cur ? [{ n: 'Усі', cnt: cnt((p) => p.c === cur.id), on: s.sub ? 'false' : 'true', pick: () => reflow({ sub: 0, brands: [] }) }].concat((cur.subs || []).map((x) => ({ n: x.n, cnt: cnt((p) => p.s === x.id), on: s.sub === x.id ? 'true' : 'false', pick: () => reflow({ sub: x.id, brands: [] }) }))) : [],
lead: cur ? (D.desc[cur.id] || '') : 'Armstrong, Ecophon, KRAFT, HERADESIGN, Isophon, Isover, Rigips. Позицію без ціни менеджер порахує під ваш обʼєкт.',
...((rows) => {
  const fit = (r) => ({ ...r, kind: 'card', isProd: true });
  const grouped = s.sort === 'def' && !ql && !s.sub;
  if (!grouped) { const l = s.view === 'list' ? rows : rows.slice(0, s.shown); return { items: l.map(fit), groups: [{ id: 'all', hn: '', hc: '', hd: '', hasH: false, rows: l }] }; }
  const key = (p) => s.cat === 'all' ? p.c : p.s, order = []; rows.forEach((r) => { if (!order.includes(key(r))) order.push(key(r)); });
  const out = [], groups = [];
  order.forEach((g) => { const full = rows.filter((r) => key(r) === g), n = full.length, cat = CATS.find((c) => c.id === g);
    const cut = s.cat === 'all' && s.view === 'grid' && n > PER && !s.brands.length && !s.req.length; const grp = cut ? full.filter((r, i, l) => !r.v || l.findIndex((x) => x.v === r.v) === i).concat(full).filter((r, i, l) => l.indexOf(r) === i).slice(0, PER) : full;
    const hn = s.cat === 'all' ? (cat ? cat.n : '') : (subName[g] || ''), hc = n + ' ' + word(n), hd = D.desc[g] || '';
    const hPick = s.cat === 'all' && cat ? () => { reflow({ cat: g, sub: 0, brands: [] }); window.scrollTo({ top: 0 }); } : null;
    groups.push({ id: g, hn, hc, hd, hasH: true, rows: full });
    out.push({ id: 'h' + g, kind: 'khead', isHead: true, hn, hc, hd, hPick, d: 0 }); grp.forEach((r) => out.push(fit(r))); });
  return { items: out, groups }; })(list.map((p, i) => {
  const on = quote.includes(p.id);
  const ci = this.cmpIds(), cOn = ci.includes(p.id);
  return { ...p, ld: i < 4 ? 'eager' : 'lazy', key: p.k || '', hasAlt: !!p.alt, cut: p.cut ? 'cut' : '', hasPr: D.hasPrice(p), noPr: !D.hasPrice(p), prT: D.priceText(p), prU: D.unitText(p), pack: p.pk ? (p.u === 'м²' ? String(p.pk).replace('.', ',') + ' м²' : p.pk + ' шт') : '',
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
<div>
<dc-import name="Header" cur="catalog"></dc-import><main id="main" tabindex="-1">
<div class="wrap">
<div class="gr chead"><h1>{{title}}</h1><p class="clead">{{lead}}</p></div>
<div class="cnav" role="group" aria-label="Розділи каталогу"><sc-for list="{{cats}}" as="c"><button type="button" aria-pressed="{{c.cur}}" onClick="{{c.pick}}">{{c.n}} <small class="num">{{c.cnt}}</small></button></sc-for></div>
<sc-if value="{{hasSubs}}"><div class="cnav csub" role="group" aria-label="Підрозділи"><sc-for list="{{subs}}" as="c"><button type="button" aria-pressed="{{c.on}}" onClick="{{c.pick}}">{{c.n}} <small class="num">{{c.cnt}}</small></button></sc-for></div></sc-if>
<div class="ctool">
<label class="csea"><span class="sr">Пошук по каталогу</span><input type="search" placeholder="Назва або виробник" value="{{q}}" onChange="{{setQ}}"></label>
<button type="button" class="cfb" aria-expanded="{{fOpenA}}" aria-controls="cf" onClick="{{fToggle}}">Фільтри <span class="num">{{fN}}</span></button>
<label class="csort"><span class="sr">Сортування</span><select onChange="{{setSort}}"><option value="def" selected="{{sortDef}}">За розділами</option><option value="az" selected="{{sortAz}}">За назвою, А–Я</option><option value="up" selected="{{sortUp}}">Спочатку дешевші</option><option value="down" selected="{{sortDown}}">Спочатку дорожчі</option><option value="aw" selected="{{sortAw}}">Найкраще поглинають звук</option></select><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor"></path></svg></label>
<div class="cview" role="group" aria-label="Вигляд каталогу"><button type="button" aria-pressed="{{vGridA}}" onClick="{{setGrid}}">Картки</button><button type="button" aria-pressed="{{vListA}}" onClick="{{setList}}">Прайс</button></div>
</div>
<sc-if value="{{fOpen}}"><div class="cfil gr" id="cf"><fieldset class="f1"><legend>Виробник</legend><sc-for list="{{brands}}" as="b"><label class="ck"><input type="checkbox" checked="{{b.on}}" onChange="{{b.toggle}}"><span>{{b.n}}</span><small class="num">{{b.cnt}}</small></label></sc-for></fieldset><fieldset class="f2"><legend>Вимоги</legend><sc-for list="{{reqs}}" as="r"><label class="ck"><input type="checkbox" checked="{{r.on}}" onChange="{{r.toggle}}"><span>{{r.n}}</span><small class="num">{{r.cnt}}</small></label></sc-for></fieldset><sc-if value="{{hasF}}"><button type="button" class="lk f3" onClick="{{fClear}}">Скинути фільтри</button></sc-if></div></sc-if>
<p class="sr" role="status">{{countText}}</p>

<sc-if value="{{empty}}"><div class="cempty"><h2>Нічого не знайшли</h2><p>Спробуйте іншу назву або скиньте фільтри.</p><button type="button" class="b" onClick="{{reset}}">Скинути фільтри</button></div></sc-if>
<sc-if value="{{isGrid}}"><div class="cards cgrid"><sc-for list="{{items}}" as="p">
<article class="{{p.kind}}"><sc-if value="{{p.isProd}}"><a href="product-{{p.id}}.html" data-pid="{{p.id}}"><span class="ph"><sc-if value="{{p.hasImg}}"><img src="{{p.thumb}}" srcset="{{p.set}}" alt="" width="400" height="400" loading="{{p.ld}}"></sc-if><sc-if value="{{p.hasAlt}}"><img class="alt" src="{{p.thumbAlt}}" alt="" width="400" height="400" loading="lazy"></sc-if><sc-if value="{{p.noImg}}"><span>Фото готується</span></sc-if></span><h3>{{p.n}}</h3></a><p class="num">{{p.prT}} {{p.prU}}</p><button type="button" class="qadd {{p.qcls}}" aria-pressed="{{p.qon}}" aria-label="{{p.qlabel}}: {{p.n}}" onClick="{{p.toggle}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button><button type="button" class="cmpb" aria-pressed="{{p.cmpOn}}" disabled="{{p.cmpDis}}" title="{{p.cmpTitle}}" aria-label="Порівняти: {{p.n}}" onClick="{{p.cmpToggle}}"><i aria-hidden="true"></i>Порівняти</button></sc-if><sc-if value="{{p.isHead}}"><div class="st"><span><b></b><span class="num">{{p.hc}}</span></span><h2>{{p.hn}}</h2><sc-if value="{{p.hPick}}"><button type="button" class="lk" onClick="{{p.hPick}}" aria-label="Відкрити розділ: {{p.hn}}">Відкрити розділ</button></sc-if></div></sc-if></article></sc-for></div></sc-if>
<sc-if value="{{isList}}"><div class="plist"><sc-for list="{{groups}}" as="g"><section class="plg"><sc-if value="{{g.hasH}}"><div class="st"><span><b></b><span class="num">{{g.hc}}</span></span><h2>{{g.hn}}</h2></div></sc-if>
<ul class="pml pr"><sc-for list="{{g.rows}}" as="p"><li><a href="product-{{p.id}}.html" data-pid="{{p.id}}" class="pli" tabindex="-1" aria-hidden="true"><img src="{{p.thumb}}" alt="" width="56" height="42" loading="lazy"></a><div class="pln"><a href="product-{{p.id}}.html" data-pid="{{p.id}}">{{p.n}}</a><small>{{p.key}}</small></div><span class="plp num"><b>{{p.prT}}</b> <small>{{p.prU}}</small></span><button type="button" class="qadd {{p.qcls}}" aria-pressed="{{p.qon}}" aria-label="{{p.qlabel}}: {{p.n}}" onClick="{{p.toggle}}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path class="qplus" d="M12 5v14M5 12h14"></path><path class="qcheck" d="M5 12.5l4.5 4.5L19 7.5"></path></svg></button></li></sc-for></ul></section></sc-for></div></sc-if>
<sc-if value="{{more}}"><div class="cmore"><button type="button" class="b b-line" onClick="{{showMore}}">Показати ще {{moreN}}</button><span class="num">Показано {{shownN}} з {{totalN}}</span></div></sc-if>
<p class="cnote">Ціни прайсові, у гривнях. Доставка й монтаж рахуються окремо, а на великий обсяг менеджер порахує окрему ціну. <a href="index.html#request">Надіслати план</a></p>
</div>
<sc-if value="{{cmpBar}}"><div class="cmpbar" role="region" aria-label="Порівняння товарів"><span class="cmpth" aria-hidden="true"><sc-for list="{{cmpItems}}" as="c"><img src="{{c.img}}" alt="" width="48" height="36"></sc-for></span><span class="cmpn num" aria-live="polite">{{cmpText}}</span><button type="button" class="cmpgo" disabled="{{cmpNo}}" onClick="{{cmpOpenF}}">Порівняти</button><button type="button" class="cmpclr" onClick="{{cmpClear}}">Очистити</button></div></sc-if>
<sc-if value="{{cmpOpen}}"><div class="cmpov" onClick="{{cmpBg}}"><div class="cmpdlg" role="dialog" aria-modal="true" aria-labelledby="cmph"><div class="cmphead"><h2 id="cmph">Порівняння</h2><label class="ck cmpdf"><input type="checkbox" checked="{{cmpDiff}}" onChange="{{cmpDiffT}}">Лише відмінності</label><button type="button" class="cmpx" ref="{{cmpCloseRef}}" onClick="{{cmpClose}}" aria-label="Закрити порівняння"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div><div class="cmpscroll"><div class="cmpgrid" role="table" aria-labelledby="cmph" style="--cols: {{cmpCols}}; --minw: {{cmpMinW}}; --colsm: {{cmpColsM}}; --minwm: {{cmpMinWM}}"><div class="cmprow cmphd" role="row"><div class="cmpk" role="columnheader"><span class="sr">Характеристика</span></div><sc-for list="{{cmpItems}}" as="c"><div class="cmpc" role="columnheader"><a href="product-{{c.id}}.html" data-pid="{{c.id}}" class="cmpimg"><img src="{{c.img}}" alt="" width="48" height="36"></a><span class="cmpm">{{c.meta}}</span><a href="product-{{c.id}}.html" data-pid="{{c.id}}" class="cmpname">{{c.n}}</a><span class="cmpact"><button type="button" class="cmpq {{c.qcls}}" aria-pressed="{{c.qon}}" onClick="{{c.qt}}">{{c.ql}}</button><button type="button" class="cmprm" onClick="{{c.rm}}">Прибрати</button></span></div></sc-for></div><sc-for list="{{cmpRows}}" as="r"><div class="cmprow {{r.cls}}" role="row"><div class="cmpk" role="rowheader">{{r.k}}</div><sc-for list="{{r.v}}" as="v"><div class="cmpc num" role="cell">{{v.t}}</div></sc-for></div></sc-for></div></div></div></div></sc-if>
</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
