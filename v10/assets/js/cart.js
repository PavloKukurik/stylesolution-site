(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); this.state = { tick: 0, qty: {}, f: { name: '', phone: '', city: '', msg: '' }, err: {}, done: null, reached: false, busy: false, sms: '', fail: '' }; }
ls(k, d) { return D.get(k, d); }
save(k, v) { D.set(k, v); }
quoteIds() { return D.quote(); }
allProducts() { return D.list(D.get); }
allCats() { return D.allCats(D.get); }
listen() { this.sync = () => this.setState({ tick: (this.state.tick || 0) + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }

componentDidMount() { this.listen(); }
componentWillUnmount() { this.unlisten(); }
renderVals() {
const s = this.state;
const all = this.allProducts();
const byId = {}; all.forEach((p) => { byId[p.id] = p; });
const subName = {}; this.allCats().forEach((c) => (c.subs || []).forEach((x) => { subName[x.id] = x.n; }));
const ids = this.quoteIds().filter((id) => byId[id]);
const qty = { ...this.ls('ss8_qty', {}), ...s.qty };
const unitOf = (id) => D.hasPrice(byId[id]) ? byId[id].u : id === 1017 ? 'шт' : 'м²';
const qOf = (id) => { const p = byId[id], v = qty[id] || {}; const q = v.q != null ? v.q : D.hasPrice(p) && p.u !== 'м²' ? '1' : ''; return { q, u: D.hasPrice(p) ? p.u : v.u || unitOf(id) }; };
const num = (q) => { const x = parseFloat(String(q).replace(/\s/g, '').replace(',', '.')); return x > 0 ? x : 0; };
const sumOf = (id) => D.hasPrice(byId[id]) ? Math.round(num(qOf(id).q) * byId[id].pr * 100) / 100 : 0;
const money = (x) => D.num(x) + '\u00a0₴';
const setQty = (id, patch) => { const nq = { ...this.ls('ss8_qty', {}) }; nq[id] = { ...qOf(id), ...patch }; this.save('ss8_qty', nq); };
const f = s.f, set = (k) => (e) => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: false } });
const prc = ids.filter((id) => D.hasPrice(byId[id])), ask = ids.length - prc.length, blank = prc.filter((id) => !num(qOf(id).q)).length, total = prc.reduce((a, id) => a + sumOf(id), 0);
const n = ids.length, t = n % 10, h = n % 100;
return {
noEp: !(window.SS_CONFIG && window.SS_CONFIG.formEndpoint), sendT: s.busy ? 'Надсилаємо' : s.fail ? 'Спробувати ще раз' : (window.SS_CONFIG && window.SS_CONFIG.formEndpoint) ? 'Надіслати запит' : 'Сформувати запит', failT: s.fail, done: !!s.done && s.reached, doneLocal: !!s.done && !s.reached, sms: s.sms, busyCls: s.busy ? 'busy' : '', busy: s.busy, donePhone: s.done || '', emptyQ: !s.done && n === 0, hasUndo: !!s.undo && !s.done, undoText: s.undo ? '«' + s.undo.n + '» прибрано із запиту.' : '',
  undo: () => { const u = this.state.undo; if (!u) return; const cur = this.quoteIds().filter((x) => x !== u.id); cur.splice(Math.min(Math.max(u.at, 0), cur.length), 0, u.id); this.save('ss8_quote', cur); this.setState({ undo: null }); },
  hasQ: !s.done && n > 0,
n, nWord: t === 1 && h !== 11 ? 'позиція' : t >= 2 && t <= 4 && (h < 12 || h > 14) ? 'позиції' : 'позицій',
items: ids.map((id) => { const p = byId[id]; const qv = qOf(id), pr = D.hasPrice(p), sm = sumOf(id), step = p.u === 'м²' ? 5 : 1; const bump = (d) => () => setQty(id, { q: String(Math.max(p.mn || (step === 5 ? 5 : 1), Math.round((num(qOf(id).q) + d) * 100) / 100)).replace('.', ',') });
  return { id: p.id, n: p.n, img: D.thumb(p.img), set: D.thumbSet(p.img), hasImg: p.hasImg, noImg: p.noImg, meta: [p.b, subName[p.s]].filter(Boolean).join(' · '), q: qv.q, u: qv.u, uM: qv.u === 'м²', uP: qv.u === 'шт', uB: qv.u === 'уп.', priced: pr, notPriced: !pr, pr: D.priceText(p) + ' ' + D.unitText(p), key: p.k || '', sum: pr ? (sm ? money(sm) : 'Вкажіть ' + (p.u === 'м²' ? 'площу' : 'кількість')) : 'За запитом', sumCls: sm ? '' : 'mut', plus: bump(step), minus: bump(-step), low: p.mn && num(qv.q) > 0 && num(qv.q) < p.mn ? 'Мінімальне замовлення ' + D.num(p.mn).replace(/,00$/, '') + ' ' + p.u : '', hasLow: !!(p.mn && num(qv.q) > 0 && num(qv.q) < p.mn),
    setQ: (e) => setQty(id, { q: e.target.value }), setU: (e) => setQty(id, { u: e.target.value }),
    remove: () => { const cur = this.quoteIds(); this.setState({ undo: { id, at: cur.indexOf(id), n: p.n } }); this.save('ss8_quote', cur.filter((x) => x !== id)); } }; }),
total: money(total), hasTotal: prc.length > 0, askT: ask ? (ask === 1 ? '1 позиція' : ask + ' ' + D.form(ask, ['позиція', 'позиції', 'позицій'])) + ' за запитом: ціну назве менеджер.' : '', hasAsk: ask > 0, hasBlank: blank > 0, blankT: 'Вкажіть кількість у ' + (blank === 1 ? 'позиції' : 'позиціях') + ' без суми, щоб побачити повний підсумок.',
sug: [1027, 1048, 1070, 1080].map((id) => byId[id]).filter((p) => p && p.hasImg).map((p) => ({ id: p.id, n: p.n, img: D.thumb(p.img), set: D.thumbSet(p.img), pr: D.priceText(p), u: D.unitText(p), meta: [p.b, subName[p.s]].filter(Boolean).join(' · '),
  add: () => { this.save('ss8_quote', [...this.quoteIds().filter((x) => x !== p.id), p.id]); this.setState({ undo: null }); } })),
fName: f.name, fPhone: f.phone, fCity: f.city, fMsg: f.msg,
setName: set('name'), setPhone: set('phone'), setCity: set('city'), setMsg: set('msg'),
eName: s.err.name ? 'err' : '', eNameA: s.err.name ? 'true' : 'false', eNameT: !!s.err.name,
ePhone: s.err.phone ? 'err' : '', ePhoneA: s.err.phone ? 'true' : 'false', ePhoneT: !!s.err.phone,
submit: (e) => {
  e.preventDefault(); if (this.state.busy) return;
  const err = { name: !f.name.trim(), phone: f.phone.replace(/\D/g, '').length < 9 };
  if (err.name || err.phone) { this.setState({ err }); setTimeout(() => { const b = document.querySelector('.cf .err'); if (b) b.focus(); }, 60); return; }
  // повторна спроба після помилки замінює попередній запис, а не додає ще один
  const req = this.ls('ss8_req', []).filter((r) => r.id !== this.rid); this.rid = 'r' + Date.now();
  req.unshift({ id: this.rid, at: Date.now(), type: 'Запит ціни', name: f.name.trim(), phone: f.phone.trim(), city: f.city, msg: f.msg, status: 'new',
    items: ids.map((id) => ({ id, n: byId[id].n, q: qOf(id).q, u: qOf(id).u, pr: D.hasPrice(byId[id]) ? Number(byId[id].pr) : null, sum: sumOf(id) || null })), total: total || null });
  this.save('ss8_req', req);
  const r = req[0], text = ['Запит із сайту: ' + r.name + ', ' + r.phone, r.city, r.items.map((i) => i.n + (i.q ? ' ' + i.q + ' ' + i.u : '')).join('; '), r.msg].filter(Boolean).join('. ');
  const sms = 'sms:+380962756011?&body=' + encodeURIComponent(text);
  this.setState({ busy: true, fail: '' });
  window.SS_SEND(r, e.target.elements._gotcha.value).then((res) => {
    if (res !== 'ok' && res !== 'off') { // список і введене лишаються на місці
      this.setState({ busy: false, fail: window.SS_FAIL[res], sms });
      setTimeout(() => { const b = document.querySelector('.ferr'); if (b) b.focus(); }, 80); return;
    }
    this.rid = null;
    this.save('ss8_quote', []); this.save('ss8_qty', {});
    this.setState({ busy: false, reached: res === 'ok', done: r.phone, sms, f: { name: '', phone: '', city: '', msg: '' } });
    scrollTo({ top: 0 }); setTimeout(() => { const b = document.querySelector('.ok'); if (b) b.focus(); }, 80);
  });
}
};
}
}

DC.register("Page",Component);
DC.template("Page",`
<div class="pg">
<dc-import name="Header" cur="quote"></dc-import><main id="main" tabindex="-1">
<div class="wrap">
<header class="gr ch-h"><h1>Ваш запит</h1><sc-if value="{{hasQ}}"><p>Вкажіть кількість і телефон. Менеджер перевірить наявність, порахує доставку й передзвонить.</p></sc-if></header>
<sc-if value="{{hasUndo}}"><div class="undo" role="status"><span>{{undoText}}</span><button type="button" class="tl" onClick="{{undo}}">Повернути</button></div></sc-if>
<sc-if value="{{done}}"><div class="gr"><div class="ok" role="status" tabindex="-1"><h2>Запит надіслано</h2><p>Менеджер звʼяжеться з вами за номером {{donePhone}}.</p><a href="catalog.html" class="b">Повернутися до каталогу</a></div></div></sc-if>
<sc-if value="{{doneLocal}}"><div class="gr"><div class="ok" role="status" tabindex="-1"><h2>Лишився один крок</h2><p>Запит складено. Надішліть його нам повідомленням або зателефонуйте, щоб менеджер одразу взяв його в роботу.</p><div class="acts"><a href="{{sms}}" class="b">Надіслати SMS</a><a href="tel:+380962756011" class="tl num">+38 096 275 60 11</a></div></div></div></sc-if>
<sc-if value="{{emptyQ}}"><div class="gr"><div class="ok"><h2>У запиті поки порожньо</h2><p>Додайте товари з каталогу, і тут зʼявиться їх список із сумою.</p><a href="catalog.html" class="b">Перейти в каталог</a></div></div>
<section class="sec"><div class="st"><span>Каталог</span><h2>Можна почати з цих товарів</h2><a class="lk" href="catalog.html">Увесь каталог</a></div>
<div class="cards"><sc-for list="{{sug}}" as="g"><article class="card"><a href="product-{{g.id}}.html" data-pid="{{g.id}}"><span class="ph"><img src="{{g.img}}" srcset="{{g.set}}" sizes="(max-width: 899px) 50vw, 25vw" alt="" width="640" height="480" loading="lazy" decoding="async"></span><h3>{{g.n}}</h3></a><p class="num">{{g.pr}} {{g.u}}</p><button type="button" class="tl" onClick="{{g.add}}">Додати в запит</button></article></sc-for></div></section></sc-if>
<sc-if value="{{hasQ}}"><div class="gr cart">
<div class="cl"><ul>
<sc-for list="{{items}}" as="it">
<li class="cline">
<a href="product-{{it.id}}.html" data-pid="{{it.id}}" tabindex="-1" aria-hidden="true" class="ph"><sc-if value="{{it.hasImg}}"><img src="{{it.img}}" alt="" width="120" height="90"></sc-if></a>
<div class="cln"><a href="product-{{it.id}}.html" data-pid="{{it.id}}">{{it.n}}</a><small class="num">{{it.key}}</small><small class="num">{{it.pr}}</small><sc-if value="{{it.hasLow}}"><small class="clw">{{it.low}}</small></sc-if></div>
<div class="clq"><sc-if value="{{it.priced}}"><div class="stp"><button type="button" aria-label="Менше: {{it.n}}" onClick="{{it.minus}}">−</button><label><span class="sr">Кількість, {{it.u}}: {{it.n}}</span><input class="num" inputmode="decimal" placeholder="0" value="{{it.q}}" onChange="{{it.setQ}}"></label><i>{{it.u}}</i><button type="button" aria-label="Більше: {{it.n}}" onClick="{{it.plus}}">+</button></div></sc-if><sc-if value="{{it.notPriced}}"><div class="stp"><label><span class="sr">Кількість: {{it.n}}</span><input class="num" inputmode="decimal" placeholder="К-сть" value="{{it.q}}" onChange="{{it.setQ}}"></label><label><span class="sr">Одиниця</span><select onChange="{{it.setU}}"><option value="м²" selected="{{it.uM}}">м²</option><option value="шт" selected="{{it.uP}}">шт</option><option value="уп." selected="{{it.uB}}">уп.</option></select></label></div></sc-if></div>
<div class="cls num {{it.sumCls}}" aria-live="polite">{{it.sum}}</div>
<button type="button" class="rm" aria-label="Прибрати з запиту: {{it.n}}" onClick="{{it.remove}}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
</li>
</sc-for></ul>
<a href="catalog.html" class="tl">Додати ще товари з каталогу</a>
</div>
<form onSubmit="{{submit}}" novalidate class="cf">
<sc-if value="{{hasTotal}}"><p class="cst"><span>Орієнтовна сума</span><b class="num" aria-live="polite">{{total}}</b></p></sc-if>
<div class="csn"><sc-if value="{{hasBlank}}"><p>{{blankT}}</p></sc-if><sc-if value="{{hasAsk}}"><p>{{askT}}</p></sc-if><p>Сума без доставки й монтажу. Остаточну назве менеджер, коли перевірить наявність.</p></div>
<h2>Куди передзвонити</h2>
<label class="ff"><span>Імʼя</span><input class="{{eName}}" name="name" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}"><small class="errt">Вкажіть, як до вас звертатися</small></sc-if></label>
<label class="ff"><span>Телефон</span><input class="{{ePhone}} num" name="phone" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}"><small class="errt">Вкажіть номер, щоб менеджер міг передзвонити</small></sc-if></label>
<label class="ff"><span>Місто доставки <small>необовʼязково</small></span><input name="city" value="{{fCity}}" onChange="{{setCity}}" placeholder="Львів"></label>
<label class="ff"><span>Коментар <small>необовʼязково</small></span><textarea name="msg" rows="2" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Терміни, монтаж, особливості обʼєкта"></textarea></label>
<label class="trap" aria-hidden="true">Не заповнюйте це поле<input name="_gotcha" tabindex="-1" autocomplete="off"></label>
<sc-if value="{{failT}}"><div class="ferr" role="alert" tabindex="-1"><b>Запит не надіслано</b><p>{{failT}} Список товарів і ваші дані збережено.</p><p><a class="lnk" href="{{sms}}">Надіслати SMS</a><a class="lnk num" href="tel:+380962756011">+38 096 275 60 11</a></p></div></sc-if>
<button type="submit" class="b {{busyCls}}" disabled="{{busy}}">{{sendT}} ({{n}} {{nWord}})</button>
<sc-if value="{{noEp}}"><p class="csn">Онлайн-надсилання ще не підключене: після натискання підготуємо SMS із запитом на наш номер, або телефонуйте <a href="tel:+380962756011" class="num lnk">+38 096 275 60 11</a>.</p></sc-if>
</form>
</div></sc-if>
</div>
</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
