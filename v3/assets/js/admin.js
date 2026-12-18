(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); this.state = { tab: 'p', q: '', fc: 'all', fs: 'all', page: 0, d: null, err: {}, toast: '', fresh: null, arm: null, rf: 'all', newCat: '', tick: 0 }; }
ls(k, d) { return D.get(k, d); }
save(k, v) { D.set(k, v); }
quoteIds() { return D.quote(); }
allProducts() { return D.list(D.get); }
allCats() { return D.allCats(D.get); }
listen() { this.sync = () => this.setState({ tick: (this.state.tick || 0) + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }
fmtDate(t) { const d = new Date(t); const p = (x) => String(x).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + p(d.getHours()) + ':' + p(d.getMinutes()); }

componentDidMount() { this.listen(); }
componentWillUnmount() { this.unlisten(); clearTimeout(this.tt); clearTimeout(this.at); }
flash(text, id) { clearTimeout(this.tt); this.setState({ toast: text, fresh: id }); this.tt = setTimeout(() => this.setState({ toast: '', fresh: null }), 3200); }
renderVals() {
const s = this.state;
const CATS = this.allCats();
const all = this.allProducts();
const catName = {}; const subName = {}; CATS.forEach((c) => { catName[c.id] = c.n; (c.subs || []).forEach((x) => { subName[x.id] = x.n; }); });
const ST = { pub: 'Опубліковано', draft: 'Чернетка', hid: 'Приховано' };
const ql = s.q.trim().toLowerCase();
const list = all.filter((p) => (s.fc === 'all' || String(p.c) === s.fc) && (s.fs === 'all' || p.status === s.fs) && (!ql || D.match(p, ql)));
const PER = 12, pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(s.page, pages - 1);
const over = () => this.ls('ss8_over', {});
const setStatus = (p, st) => { if (p.custom) { this.save('ss8_custom', this.ls('ss8_custom', []).map((x) => x.id === p.id ? { ...x, status: st } : x)); } else { const o = over(); o[p.id] = { ...(o[p.id] || {}), status: st }; this.save('ss8_over', o); } };
const open = (p) => this.setState({ d: p ? { id: p.id, custom: p.custom, n: p.n, b: p.b || '', c: String(p.c || ''), s: String(p.s || 0), img: p.img || '', imgUrl: p.img && !String(p.img).startsWith('data:') && !String(p.img).startsWith('assets/img/') ? p.img : '', desc: p.desc || '', pr: p.pr ? String(p.pr).replace('.', ',') : '', u: p.u || 'м²', specs: (p.specs || []).length ? p.specs : [{ k: '', v: '' }], status: p.status === 'draft' ? 'draft' : 'pub' } : { id: null, custom: true, n: '', b: '', c: '', s: '0', img: '', imgUrl: '', desc: '', pr: '', u: 'м²', specs: [{ k: 'Розмір', v: '' }], status: 'pub' }, err: {} });
const reqs = this.ls('ss8_req', []);
const d = s.d;
const setD = (patch) => this.setState({ d: { ...this.state.d, ...patch }, err: {} });
const dCat = d ? CATS.find((c) => String(c.id) === d.c) : null;
const v = {
accent: this.props.accent ?? '#C3A475',
isP: s.tab === 'p', isC: s.tab === 'c', isR: s.tab === 'r',
navP: s.tab === 'p' ? 'page' : 'false', navC: s.tab === 'c' ? 'page' : 'false', navR: s.tab === 'r' ? 'page' : 'false',
goP: () => this.setState({ tab: 'p' }), goC: () => this.setState({ tab: 'c' }), goR: () => this.setState({ tab: 'r' }),
nP: all.length, nC: CATS.length, nR: reqs.filter((r) => r.status === 'new').length, nRcls: reqs.some((r) => r.status === 'new') ? 'hot' : '',
addNew: () => open(null),
q: s.q, setQ: (e) => this.setState({ q: e.target.value, page: 0 }),
fc: s.fc, setFc: (e) => this.setState({ fc: e.target.value, page: 0 }),
catOpts: CATS.map((c) => ({ v: String(c.id), n: c.n })),
stOpts: [['all', 'Усі'], ['pub', 'Опубліковані'], ['draft', 'Чернетки'], ['hid', 'Приховані']].map(([k, n]) => ({ n, on: s.fs === k ? 'true' : 'false', pick: () => this.setState({ fs: k, page: 0 }) })),
rows: list.slice(page * PER, page * PER + PER).map((p) => ({
  pr: (D.priceText(p) + ' ' + D.unitText(p)).trim(), n: p.n, b: p.b || 'Без виробника', img: p.img, hasImg: p.hasImg, noImg: p.noImg, cat: subName[p.s] || catName[p.c] || 'Без розділу', st: p.status, stn: ST[p.status] || ST.pub,
  custom: p.custom, fresh: s.fresh === p.id ? 'fresh' : '',
  edit: (e) => { if (e && e.stopPropagation) e.stopPropagation(); open(p); },
  hideN: p.status === 'hid' ? 'Показати' : 'Приховати',
  hide: (e) => { e.stopPropagation(); setStatus(p, p.status === 'hid' ? 'pub' : 'hid'); this.flash(p.status === 'hid' ? 'Товар знову видно в каталозі.' : 'Товар приховано з каталогу.', p.id); },
  arm: s.arm === p.id ? 'arm' : '', delN: s.arm === p.id ? 'Точно видалити?' : 'Видалити',
  del: (e) => { e.stopPropagation(); if (this.state.arm !== p.id) { clearTimeout(this.at); this.setState({ arm: p.id }); this.at = setTimeout(() => this.setState({ arm: null }), 3000); return; } this.save('ss8_custom', this.ls('ss8_custom', []).filter((x) => x.id !== p.id)); this.setState({ arm: null }); this.flash('Товар видалено.', null); }
})),
noRows: list.length === 0,
pageText: list.length ? (page * PER + 1) + '–' + Math.min(list.length, page * PER + PER) + ' з ' + list.length : '0 товарів',
prev: () => this.setState({ page: Math.max(0, page - 1) }), next: () => this.setState({ page: Math.min(pages - 1, page + 1) }),
noPrev: page === 0, noNext: page >= pages - 1,
newCat: s.newCat, setNewCat: (e) => this.setState({ newCat: e.target.value }),
addCat: (e) => { e.preventDefault(); const n = s.newCat.trim(); if (!n) return; this.save('ss8_cats', this.ls('ss8_cats', []).concat({ id: 'k' + Date.now(), n, subs: [] })); this.setState({ newCat: '' }); this.flash('Розділ «' + n + '» додано.', null); },
catRows: CATS.map((c) => ({ n: c.n, subs: (c.subs || []).map((x) => x.n).join(', ') || 'Без підрозділів', cnt: all.filter((p) => p.c === c.id).length, custom: String(c.id).startsWith('k'),
  del: () => this.save('ss8_cats', this.ls('ss8_cats', []).filter((x) => x.id !== c.id)) })),
rOpts: [['all', 'Усі'], ['new', 'Нові'], ['work', 'В роботі'], ['closed', 'Закриті']].map(([k, n]) => ({ n, on: s.rf === k ? 'true' : 'false', pick: () => this.setState({ rf: k }) })),
reqs: reqs.filter((r) => s.rf === 'all' || r.status === s.rf).map((r) => ({
  st: r.status, stn: { new: 'Нова', work: 'В роботі', closed: 'Закрита' }[r.status], status: r.status, type: r.type, date: this.fmtDate(r.at),
  name: r.name, phone: r.phone, tel: 'tel:' + r.phone.replace(/[^+\d]/g, ''), msg: r.msg || '', hasMsg: !!r.msg,
  details: (r.items && r.items.length ? r.items.map((it) => it.n + (it.q ? ', ' + it.q + ' ' + it.u : '') + (it.sum ? ' = ' + D.num(it.sum) + ' ₴' : '')).join('; ') : [r.area ? r.area + ' м²' : '', (r.needs || []).join(', ')].filter(Boolean).join(' · ')) + (r.total ? ' · Разом ' + D.num(r.total) + ' ₴' : '') + (r.city ? ' · ' + r.city : ''),
  setSt: (e) => this.save('ss8_req', this.ls('ss8_req', []).map((x) => x.id === r.id ? { ...x, status: e.target.value } : x))
})),
noReq: reqs.length === 0,
open: !!d, toast: !!s.toast, toastText: s.toast,
close: () => this.setState({ d: null })
};
if (d) Object.assign(v, {
  dTitle: d.id ? 'Редагувати товар' : 'Новий товар',
  dN: d.n, setDN: (e) => setD({ n: e.target.value }), dB: d.b, setDB: (e) => setD({ b: e.target.value }),
  brandOpts: Array.from(new Set(all.map((p) => p.b).filter(Boolean))),
  dC: d.c, setDC: (e) => setD({ c: e.target.value, s: '0' }), dS: d.s, setDS: (e) => setD({ s: e.target.value }),
  subOpts: dCat ? (dCat.subs || []).map((x) => ({ v: String(x.id), n: x.n })) : [], noSubs: !dCat || !(dCat.subs || []).length,
  hasImg: !!d.img, noImg: !d.img, dImg: d.img, dImgUrl: d.imgUrl,
  setImgUrl: (e) => setD({ imgUrl: e.target.value, img: e.target.value.trim() }),
  pickFile: (e) => { const file = e.target.files && e.target.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 800 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); setD({ img: c.toDataURL('image/jpeg', 0.82), imgUrl: '' }); }; im.src = rd.result; }; rd.readAsDataURL(file); },
  dPr: d.pr, setDPr: (e) => setD({ pr: e.target.value }), setDU: (e) => setD({ u: e.target.value }), unOpts: ['м²', 'шт', 'уп.', 'рул.'].map((x) => ({ v: x, on: x === d.u })), dD: d.desc, setDD: (e) => setD({ desc: e.target.value }),
  specRows: d.specs.map((r, i) => ({ k: r.k, v: r.v,
    setK: (e) => setD({ specs: this.state.d.specs.map((x, j) => j === i ? { ...x, k: e.target.value } : x) }),
    setV: (e) => setD({ specs: this.state.d.specs.map((x, j) => j === i ? { ...x, v: e.target.value } : x) }),
    del: () => setD({ specs: this.state.d.specs.filter((x, j) => j !== i) }) })),
  addSpec: () => setD({ specs: this.state.d.specs.concat({ k: '', v: '' }) }),
  dPub: d.status === 'pub', dDraft: d.status === 'draft', setPub: () => setD({ status: 'pub' }), setDraft: () => setD({ status: 'draft' }),
  eN: s.err.n ? 'err' : '', eNA: s.err.n ? 'true' : 'false', eNT: !!s.err.n,
  eC: s.err.c ? 'err' : '', eCA: s.err.c ? 'true' : 'false', eCT: !!s.err.c,
  saveP: (e) => {
    e.preventDefault();
    const err = { n: !d.n.trim(), c: !d.c };
    if (err.n || err.c) { this.setState({ err }); return; }
    const cid = CATS.find((c) => String(c.id) === d.c).id;
    const rec = { n: d.n.trim(), b: d.b.trim(), c: cid, s: Number(d.s) || 0, img: d.img, desc: d.desc, pr: parseFloat(String(d.pr).replace(/\s/g, '').replace(',', '.')) || 0, u: d.u, specs: d.specs.filter((r) => r.k.trim() || r.v.trim()), status: d.status };
    let id = d.id;
    if (!id) { id = 'c' + Date.now(); this.save('ss8_custom', [{ id, ...rec, created: Date.now() }].concat(this.ls('ss8_custom', []))); }
    else if (d.custom) { this.save('ss8_custom', this.ls('ss8_custom', []).map((x) => x.id === id ? { ...x, ...rec } : x)); }
    else { const o = over(); o[id] = { ...(o[id] || {}), ...rec }; this.save('ss8_over', o); }
    this.setState({ d: null, page: d.id ? this.state.page : 0, fs: 'all', fc: 'all', q: '' });
    this.flash(d.id ? 'Зміни збережено.' : 'Товар «' + rec.n + '» додано.', id);
  }
});
return v;
}
}

DC.register("Page",Component);
DC.template("Page",`
<div style="font-family: 'Fixel Text', system-ui, sans-serif; color: #131916; background: #E9E6E0; overflow-x: clip; --acc: {{accent}}">

<div class="adm">
<aside class="aside" aria-label="Розділи адмін-панелі">
<div style="display: flex; align-items: center; gap: 10px; padding: 4px 12px 24px; color: #F7F6F1"><span style="font-size: 17px; font-weight: 600; letter-spacing: -0.02em">Стильові рішення</span></div>
<button type="button" class="anav" aria-current="{{navP}}" onClick="{{goP}}"><span>Товари</span><span class="n num">{{nP}}</span></button>
<button type="button" class="anav" aria-current="{{navC}}" onClick="{{goC}}"><span>Розділи</span><span class="n num">{{nC}}</span></button>
<button type="button" class="anav" aria-current="{{navR}}" onClick="{{goR}}"><span>Заявки</span><span class="n num {{nRcls}}">{{nR}}</span></button>
<div style="flex: 1"></div>
<a href="catalog.html" class="anav" style="text-decoration: none"><span>Відкрити каталог</span><span aria-hidden="true">↗</span></a>
<div style="padding: 16px 12px 0; margin-top: 8px; border-top: 1px solid #2B312D; font-size: 13px; line-height: 1.5; color: #8F968F">Зміни зберігаються в цьому браузері. Після підключення бекенду вони потраплятимуть у базу.</div>
</aside>
<main id="main" tabindex="-1" class="amain">

<sc-if value="{{isP}}" hint-placeholder-val="{{true}}">
<div class="atop"><h1 style="margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -0.04em">Товари</h1><button type="button" class="bp" style="height: 48px" onClick="{{addNew}}">Додати товар</button></div>
<div class="tool">
<label class="tsearch"><span class="sr">Пошук товару</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" style="color: #555D58"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><input type="search" placeholder="Назва або виробник" value="{{q}}" onChange="{{setQ}}"></label>
<label><span class="sr">Розділ</span><select class="tsel" value="{{fc}}" onChange="{{setFc}}"><option value="all">Усі розділи</option><sc-for list="{{catOpts}}" as="o" hint-placeholder-count="7"><option value="{{o.v}}">{{o.n}}</option></sc-for></select></label>
<div class="seg sm" role="group" aria-label="Статус"><sc-for list="{{stOpts}}" as="o" hint-placeholder-count="4"><button type="button" aria-pressed="{{o.on}}" onClick="{{o.pick}}">{{o.n}}</button></sc-for></div>
</div>
<table class="tbl">
<thead><tr><th style="width: 80px">Фото</th><th>Назва</th><th class="hm">Розділ</th><th class="hm" style="width: 150px">Ціна</th><th style="width: 140px">Статус</th><th style="width: 230px"><span class="sr">Дії</span></th></tr></thead>
<tbody>
<sc-for list="{{rows}}" as="r" hint-placeholder-count="12">
<tr class="row {{r.fresh}}" onClick="{{r.edit}}">
<td><sc-if value="{{r.hasImg}}" hint-placeholder-val="{{true}}"><img src="{{r.img}}" alt="" width="64" height="48" loading="lazy"></sc-if><sc-if value="{{r.noImg}}" hint-placeholder-val="{{false}}"><span style="display: block; width: 64px; height: 48px; border-radius: 3px; background: #E0DED7"></span></sc-if></td>
<td><div style="font-weight: 500">{{r.n}}</div><div style="font-size: 13px; color: #555D58; margin-top: 2px">{{r.b}}</div></td>
<td class="hm" style="color: #3B403C">{{r.cat}}</td><td class="hm num">{{r.pr}}</td>
<td><span class="pill {{r.st}}">{{r.stn}}</span></td>
<td><div style="display: flex; gap: 8px; justify-content: flex-end"><button type="button" class="ibtn" onClick="{{r.edit}}">Редагувати</button><button type="button" class="ibtn" onClick="{{r.hide}}">{{r.hideN}}</button><sc-if value="{{r.custom}}" hint-placeholder-val="{{false}}"><button type="button" class="ibtn danger {{r.arm}}" onClick="{{r.del}}">{{r.delN}}</button></sc-if></div></td>
</tr>
</sc-for>
</tbody>
</table>
<sc-if value="{{noRows}}" hint-placeholder-val="{{false}}"><p style="margin: 24px 0 0; color: #3B403C">Нічого не знайшли. Змініть пошук або фільтр.</p></sc-if>
<div class="pager"><span class="num">{{pageText}}</span><div style="display: flex; gap: 8px"><button type="button" class="ibtn" onClick="{{prev}}" disabled="{{noPrev}}">Назад</button><button type="button" class="ibtn" onClick="{{next}}" disabled="{{noNext}}">Далі</button></div></div>
</sc-if>

<sc-if value="{{isC}}" hint-placeholder-val="{{false}}">
<div class="atop"><h1 style="margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -0.04em">Розділи</h1></div>
<form onSubmit="{{addCat}}" class="tool"><label class="tsearch" style="max-width: 420px"><span class="sr">Назва нового розділу</span><input placeholder="Назва нового розділу" value="{{newCat}}" onChange="{{setNewCat}}"></label><button type="submit" class="bp" style="height: 44px">Додати розділ</button></form>
<table class="tbl">
<thead><tr><th>Розділ</th><th class="hm">Підрозділи</th><th style="width: 120px">Товарів</th><th style="width: 140px"><span class="sr">Дії</span></th></tr></thead>
<tbody>
<sc-for list="{{catRows}}" as="c" hint-placeholder-count="7">
<tr><td style="font-weight: 500">{{c.n}}</td><td class="hm" style="color: #3B403C; font-size: 14px">{{c.subs}}</td><td class="num">{{c.cnt}}</td><td style="text-align: right"><sc-if value="{{c.custom}}" hint-placeholder-val="{{false}}"><button type="button" class="ibtn danger" onClick="{{c.del}}">Видалити</button></sc-if></td></tr>
</sc-for>
</tbody>
</table>
</sc-if>

<sc-if value="{{isR}}" hint-placeholder-val="{{false}}">
<div class="atop"><h1 style="margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -0.04em">Заявки</h1><div class="seg sm" role="group" aria-label="Статус заявок"><sc-for list="{{rOpts}}" as="o" hint-placeholder-count="4"><button type="button" aria-pressed="{{o.on}}" onClick="{{o.pick}}">{{o.n}}</button></sc-for></div></div>
<sc-if value="{{noReq}}" hint-placeholder-val="{{false}}"><div style="margin-top: 32px; padding: 40px; border-radius: 4px; background: #F7F6F1"><p style="margin: 0; font-size: 24px; font-weight: 500">Заявок поки немає</p><p style="margin: 8px 0 0; color: #3B403C">Вони зʼявляться тут, коли клієнт надішле запит ціни або план приміщення.</p></div></sc-if>
<div style="display: grid; gap: 12px; margin-top: 24px">
<sc-for list="{{reqs}}" as="r" hint-placeholder-count="3">
<article class="rcard">
<div><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px"><span class="pill {{r.st}}">{{r.stn}}</span><span style="font-size: 14px; color: #555D58">{{r.type}} · {{r.date}}</span></div>
<p style="margin: 12px 0 0; font-size: 20px; font-weight: 500">{{r.name}} · <a href="{{r.tel}}" class="ul">{{r.phone}}</a></p>
<p style="margin: 6px 0 0; font-size: 16px; color: #3B403C">{{r.details}}</p>
<sc-if value="{{r.hasMsg}}" hint-placeholder-val="{{false}}"><p style="margin: 6px 0 0; font-size: 16px; color: #3B403C">«{{r.msg}}»</p></sc-if></div>
<label style="align-self: start"><span class="sr">Статус заявки</span><select class="tsel" value="{{r.status}}" onChange="{{r.setSt}}"><option value="new">Нова</option><option value="work">В роботі</option><option value="closed">Закрита</option></select></label>
</article>
</sc-for>
</div>
</sc-if>
</main>
</div>

<sc-if value="{{open}}" hint-placeholder-val="{{false}}">
<div class="scrim" onClick="{{close}}"></div>
<form class="drawer" role="dialog" aria-modal="true" aria-label="{{dTitle}}" onSubmit="{{saveP}}" novalidate>
<div class="dhead"><h2 style="margin: 0; font-size: 24px; font-weight: 500; letter-spacing: -0.03em">{{dTitle}}</h2><button type="button" class="rm" aria-label="Закрити" onClick="{{close}}" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; cursor: pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
<div class="dbody">
<label class="fld"><span>Назва</span><input class="inp {{eN}}" value="{{dN}}" onChange="{{setDN}}" aria-invalid="{{eNA}}"><sc-if value="{{eNT}}" hint-placeholder-val="{{false}}"><span class="errt">Вкажіть назву товару</span></sc-if></label>
<label class="fld"><span>Виробник</span><input class="inp" value="{{dB}}" onChange="{{setDB}}" placeholder="KRAFT, HERADESIGN…" list="brandlist"></label>
<datalist id="brandlist"><sc-for list="{{brandOpts}}" as="b" hint-placeholder-count="5"><option value="{{b}}"></option></sc-for></datalist>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
<label class="fld"><span>Розділ</span><select class="inp {{eC}}" value="{{dC}}" onChange="{{setDC}}" aria-invalid="{{eCA}}"><option value="">Оберіть розділ</option><sc-for list="{{catOpts}}" as="o" hint-placeholder-count="7"><option value="{{o.v}}">{{o.n}}</option></sc-for></select><sc-if value="{{eCT}}" hint-placeholder-val="{{false}}"><span class="errt">Оберіть розділ</span></sc-if></label>
<label class="fld"><span>Підрозділ</span><select class="inp" value="{{dS}}" onChange="{{setDS}}" disabled="{{noSubs}}"><option value="0">Без підрозділу</option><sc-for list="{{subOpts}}" as="o" hint-placeholder-count="4"><option value="{{o.v}}">{{o.n}}</option></sc-for></select></label>
</div>
<div class="fld"><span>Фото</span><div class="drop"><div class="pv"><sc-if value="{{hasImg}}" hint-placeholder-val="{{false}}"><img src="{{dImg}}" alt="Попередній перегляд фото"></sc-if><sc-if value="{{noImg}}" hint-placeholder-val="{{true}}"><span>Фото ще немає</span></sc-if></div>
<div style="display: grid; gap: 10px"><label class="upl">Завантажити фото<input type="file" accept="image/*" onChange="{{pickFile}}"></label><input class="inp" style="height: 42px; font-size: 14px" value="{{dImgUrl}}" onChange="{{setImgUrl}}" placeholder="або вставте посилання на фото"></div></div></div>
<div style="display: grid; grid-template-columns: 1fr 120px; gap: 16px"><label class="fld"><span>Ціна, ₴ <small class="opt">порожньо: за запитом</small></span><input class="inp num" inputmode="decimal" value="{{dPr}}" onChange="{{setDPr}}"></label><label class="fld"><span>Одиниця</span><select class="inp" onChange="{{setDU}}"><sc-for list="{{unOpts}}" as="o"><option value="{{o.v}}" selected="{{o.on}}">{{o.v}}</option></sc-for></select></label></div>
<label class="fld"><span>Опис</span><textarea class="inp" rows="4" onChange="{{setDD}}" value="{{dD}}" placeholder="Що це за товар і де його застосовують"></textarea></label>
<div class="fld"><span>Характеристики</span>
<div style="display: grid; gap: 8px"><sc-for list="{{specRows}}" as="k" hint-placeholder-count="2"><div class="kv"><input value="{{k.k}}" onChange="{{k.setK}}" placeholder="Назва, напр. Розмір" aria-label="Назва характеристики"><input value="{{k.v}}" onChange="{{k.setV}}" placeholder="Значення, напр. 600 × 600 мм" aria-label="Значення характеристики"><button type="button" class="rm" aria-label="Прибрати характеристику" onClick="{{k.del}}" style="width: 40px; height: 40px; border: 0; border-radius: 20px; background: transparent; cursor: pointer">×</button></div></sc-for></div>
<button type="button" class="ibtn" style="margin-top: 10px" onClick="{{addSpec}}">Додати характеристику</button></div>
<fieldset style="border: 0; margin: 0; padding: 0"><legend class="fld" style="font-size: 14px; color: #555D58; margin-bottom: 8px; padding: 0">Статус</legend><div style="display: flex; gap: 24px"><label class="radio"><input type="radio" name="st" checked="{{dPub}}" onChange="{{setPub}}">Опубліковано</label><label class="radio"><input type="radio" name="st" checked="{{dDraft}}" onChange="{{setDraft}}">Чернетка</label></div></fieldset>
</div>
<div class="dfoot"><button type="button" class="bs" style="height: 48px" onClick="{{close}}">Скасувати</button><button type="submit" class="bp" style="height: 48px">Зберегти</button></div>
</form>
</sc-if>
<sc-if value="{{toast}}" hint-placeholder-val="{{false}}"><div class="toast" role="status">{{toastText}} <a href="catalog.html" class="ul" style="color: #F7F6F1">Відкрити каталог</a></div></sc-if>

</div>
`);
})();
