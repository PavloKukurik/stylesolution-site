(function(){
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) { super(p); this.state = { tick: 0, qty: {}, f: { name: '', phone: '', city: '', msg: '' }, err: {}, done: null, reached: false, busy: false, sms: '' }; }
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
accent: this.props.accent ?? '#C3A475',
done: !!s.done && s.reached, doneLocal: !!s.done && !s.reached, sms: s.sms, busyCls: s.busy ? 'busy' : '', busy: s.busy, donePhone: s.done || '', emptyQ: !s.done && n === 0, hasUndo: !!s.undo && !s.done, undoText: s.undo ? '«' + s.undo.n + '» прибрано із запиту.' : '',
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
  if (err.name || err.phone) { this.setState({ err }); return; }
  const req = this.ls('ss8_req', []);
  req.unshift({ id: 'r' + Date.now(), at: Date.now(), type: 'Запит ціни', name: f.name.trim(), phone: f.phone.trim(), city: f.city, msg: f.msg, status: 'new',
    items: ids.map((id) => ({ id, n: byId[id].n, q: qOf(id).q, u: qOf(id).u, pr: D.hasPrice(byId[id]) ? Number(byId[id].pr) : null, sum: sumOf(id) || null })), total: total || null });
  this.save('ss8_req', req);
  const r = req[0], text = ['Запит із сайту: ' + r.name + ', ' + r.phone, r.city, r.items.map((i) => i.n + (i.q ? ' ' + i.q + ' ' + i.u : '')).join('; '), r.msg].filter(Boolean).join('. ');
  this.setState({ busy: true });
  Promise.resolve(window.SS_SEND ? window.SS_SEND(r) : false).catch(() => false).then((ok) => {
    this.save('ss8_quote', []); this.save('ss8_qty', {});
    this.setState({ busy: false, reached: !!ok, done: r.phone, sms: 'sms:+380962756011?&body=' + encodeURIComponent(text), f: { name: '', phone: '', city: '', msg: '' } });
    scrollTo({ top: 0 }); setTimeout(() => { const b = document.querySelector('.ok'); if (b) b.focus(); }, 80);
  });
}
};
}
}

DC.register("Page",Component);
DC.template("Page",`
<div style="font-family: 'Fixel Text', system-ui, sans-serif; color: #131916; background: #E9E6E0; overflow-x: clip; --acc: {{accent}}">
<div class="sprog" aria-hidden="true"></div>
<dc-import name="Header" cur="quote" hint-size="100%,77px"></dc-import><main id="main" tabindex="-1">

<section class="wrap" style="padding-top: 40px">
<h1 style="margin: 0; font-weight: 500; font-size: clamp(44px, 6.4vw, 96px); line-height: .92; letter-spacing: -0.058em"><span class="line"><span>Ваш запит</span></span></h1>
<p style="margin: 16px 0 0; font-size: 17px; color: #3B403C; max-width: 52ch">Вкажіть кількість і телефон. Менеджер перевірить наявність, порахує доставку й передзвонить.</p>
<sc-if value="{{hasUndo}}" hint-placeholder-val="{{false}}"><div class="undo" role="status"><span>{{undoText}}</span><button type="button" onClick="{{undo}}">Повернути</button></div></sc-if>
<sc-if value="{{done}}" hint-placeholder-val="{{false}}"><div class="ok" role="status" tabindex="-1" style="margin-top: 40px; padding: 40px; border-radius: 2px; background: #F7F6F1; max-width: 720px"><p style="margin: 0; font-size: 28px; font-weight: 500; letter-spacing: -0.03em">Запит надіслано</p><p style="margin: 10px 0 0; font-size: 16px; color: #3B403C">Менеджер звʼяжеться з вами за номером {{donePhone}}.</p><a href="catalog.html" class="bs" style="margin-top: 24px">Повернутися до каталогу</a></div></sc-if><sc-if value="{{doneLocal}}" hint-placeholder-val="{{false}}"><div class="ok" role="status" tabindex="-1" style="margin-top: 40px; padding: 40px; background: #F7F6F1; max-width: 720px; outline: none"><p style="margin: 0; font-size: 28px; font-weight: 500; letter-spacing: -0.03em">Лишився один крок</p><p style="margin: 10px 0 0; font-size: 16px; line-height: 1.5; color: #3B403C">Запит складено. Надішліть його нам повідомленням або зателефонуйте, щоб менеджер одразу взяв його в роботу.</p><div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px"><a href="{{sms}}" class="bp">Надіслати SMS</a><a href="tel:+380962756011" class="bs num">+38 096 275 60 11</a></div></div></sc-if>
<sc-if value="{{emptyQ}}" hint-placeholder-val="{{false}}"><div style="margin-top: 40px; padding: 40px 0; border-top: 1px solid #131916"><p style="margin: 0; font-size: 28px; font-weight: 500; letter-spacing: -0.03em">У запиті поки порожньо</p><p style="margin: 10px 0 0; font-size: 16px; color: #3B403C">Додайте товари з каталогу, і тут зʼявиться їх список із сумою.</p><a href="catalog.html" class="bp" style="margin-top: 24px">Перейти в каталог</a><h2 class="sgh">Можна почати з цих товарів</h2><div class="sgg"><sc-for list="{{sug}}" as="g" hint-placeholder-count="4"><article class="sgc"><a href="product-{{g.id}}.html" data-pid="{{g.id}}" class="sgi"><img src="{{g.img}}" srcset="{{g.set}}" alt="{{g.n}}" width="400" height="300" loading="lazy"></a><div class="sgm">{{g.meta}}</div><a href="product-{{g.id}}.html" data-pid="{{g.id}}" class="sgn">{{g.n}}</a><div class="cpr num"><b>{{g.pr}}</b> <small>{{g.u}}</small></div><button type="button" class="btn-q sgb" onClick="{{g.add}}">Додати в запит</button></article></sc-for></div></div></sc-if>
<sc-if value="{{hasQ}}" hint-placeholder-val="{{true}}"><div class="cart" style="margin-top: 40px">
<div style="min-width: 0; border-top: 1px solid #131916">
<sc-for list="{{items}}" as="it" hint-placeholder-count="3">
<div class="cline">
<a href="product-{{it.id}}.html" data-pid="{{it.id}}" tabindex="-1" aria-hidden="true" class="cli"><sc-if value="{{it.hasImg}}"><img src="{{it.img}}" alt="" width="120" height="90"></sc-if></a>
<div class="cln"><a href="product-{{it.id}}.html" data-pid="{{it.id}}">{{it.n}}</a><small class="num">{{it.key}}</small><span class="clp num">{{it.pr}}</span><sc-if value="{{it.hasLow}}"><span class="clw">{{it.low}}</span></sc-if></div>
<div class="clq"><sc-if value="{{it.priced}}"><div class="stp"><button type="button" aria-label="Менше: {{it.n}}" onClick="{{it.minus}}">−</button><label><span class="sr">Кількість, {{it.u}}: {{it.n}}</span><input class="num" inputmode="decimal" placeholder="0" value="{{it.q}}" onChange="{{it.setQ}}"></label><i>{{it.u}}</i><button type="button" aria-label="Більше: {{it.n}}" onClick="{{it.plus}}">+</button></div></sc-if><sc-if value="{{it.notPriced}}"><div class="qty"><label><span class="sr">Кількість: {{it.n}}</span><input class="num" inputmode="decimal" placeholder="К-сть" value="{{it.q}}" onChange="{{it.setQ}}"></label><label><span class="sr">Одиниця</span><select onChange="{{it.setU}}"><option value="м²" selected="{{it.uM}}">м²</option><option value="шт" selected="{{it.uP}}">шт</option><option value="уп." selected="{{it.uB}}">уп.</option></select></label></div></sc-if></div>
<div class="cls num {{it.sumCls}}" aria-live="polite">{{it.sum}}</div>
<button type="button" class="rm" aria-label="Прибрати з запиту: {{it.n}}" onClick="{{it.remove}}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
</div>
</sc-for>
<a href="catalog.html" class="more2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>Додати ще товари з каталогу</a>
</div>
<form onSubmit="{{submit}}" novalidate style="background: #F7F6F1; border-radius: 2px; padding: 32px; display: grid; gap: 18px; position: sticky; top: 24px">
<div class="csum"><sc-if value="{{hasTotal}}"><p class="cst"><span>Орієнтовна сума</span><b class="num" aria-live="polite">{{total}}</b></p></sc-if><sc-if value="{{hasBlank}}"><p class="csn">{{blankT}}</p></sc-if><sc-if value="{{hasAsk}}"><p class="csn">{{askT}}</p></sc-if></div>
<h2 class="cfh">Куди передзвонити</h2>
<label class="fld"><span>Імʼя</span><input class="inp {{eName}}" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}" hint-placeholder-val="{{false}}"><span class="errt">Вкажіть, як до вас звертатися</span></sc-if></label>
<label class="fld"><span>Телефон</span><input class="inp {{ePhone}}" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}" hint-placeholder-val="{{false}}"><span class="errt">Вкажіть номер, щоб менеджер міг передзвонити</span></sc-if></label>
<label class="fld"><span>Місто доставки <small class="opt">необовʼязково</small></span><input class="inp" value="{{fCity}}" onChange="{{setCity}}" placeholder="Львів"></label>
<label class="fld"><span>Коментар <small class="opt">необовʼязково</small></span><textarea class="inp" rows="3" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Терміни, монтаж, особливості обʼєкта"></textarea></label>
<button type="submit" class="bp {{busyCls}}" disabled="{{busy}}" style="width: 100%">Надіслати запит ({{n}} {{nWord}})</button>
<p class="csn">Сума без доставки й монтажу. Остаточну назве менеджер, коли перевірить наявність.</p>
</form>
</div></sc-if>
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
</div>
</footer>

</div>
`);
})();
