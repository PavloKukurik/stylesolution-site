(function(){
/* Головна: обкладинка з кімнатою в рамці → історія стелі в 3D → обʼєкти → матеріали → технологія → розрахунок */
const D = window.SS_DATA;
class Component extends DCLogic {
constructor(p) {
super(p);
this.state = { tick: 0, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {}, sent: null, busy: false, reached: false, fail: '', sms: '' };
}
componentDidMount() { this.sync = () => this.setState({ tick: this.state.tick + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
componentWillUnmount() { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); }
renderVals() {
const s = this.state, v = {};
const all = D.list(D.get).filter((p) => p.status === 'pub'), byId = {}; all.forEach((p) => { byId[p.id] = p; });
const m = {}; all.forEach((p) => { m['s' + p.s] = (m['s' + p.s] || 0) + 1; m['c' + p.c] = (m['c' + p.c] || 0) + 1; });
v.n = {}; Object.keys(m).forEach((k) => { v.n[k] = m[k]; });
v.total = all.length + ' ' + D.goods(all.length);
v.cats = D.allCats(D.get).filter((c) => m['c' + c.id]).map((c) => ({ id: c.id, n: c.n, subs: (c.subs || []).map((x) => x.n).join(', '), cnt: m['c' + c.id], from: D.from(all.filter((p) => p.c === c.id)) }));
/* три матеріали крупно: фото обʼєкта або поверхні й кілька розмірів із паспорта */
v.mat = MAT.map(([id, img, w, h, alt, cap, sz, rows]) => { const p = byId[id]; return p && { id, n: p.n, img: D.src(img), set: D.wset ? D.wset(D.src(img)) : '', w, h, alt, cap, sz, r: rows.concat([['Ціна', D.hasPrice(p) ? D.priceText(p) + ' ' + D.unitText(p) : 'за запитом']]).map(([k, t]) => ({ k, t })) }; }).filter(Boolean);
const noEp = !(window.SS_CONFIG && window.SS_CONFIG.formEndpoint);
const f = s.f, set = (k) => (e) => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: false } });
Object.assign(v, {
  fName: f.name, fPhone: f.phone, fArea: f.area, fMsg: f.msg,
  setName: set('name'), setPhone: set('phone'), setArea: set('area'), setMsg: set('msg'),
  eName: s.err.name ? 'err' : '', eNameA: s.err.name ? 'true' : 'false', eNameT: !!s.err.name,
  ePhone: s.err.phone ? 'err' : '', ePhoneA: s.err.phone ? 'true' : 'false', ePhoneT: !!s.err.phone,
  needs: ['Плити для стелі', 'Підвісна система', 'Грильято', 'Рейкова стеля', 'Сітчаста стеля', 'Акустичні панелі', 'Звукоізоляція', 'Освітлення'].map((n) => ({ n, on: f.needs.includes(n) ? 'true' : 'false', toggle: () => { const cur = this.state.f.needs; this.setState({ f: { ...this.state.f, needs: cur.includes(n) ? cur.filter((x) => x !== n) : cur.concat(n) } }); } })),
  sentOk: !!s.sent && s.reached, sentLocal: !!s.sent && !s.reached, notSent: !s.sent, sentPhone: s.sent ? s.sent.phone : '', sms: s.sent ? s.sent.sms : '',
  busyCls: s.busy ? 'busy' : '', busy: s.busy, busyT: s.busy ? 'Надсилаємо' : s.fail ? 'Спробувати ще раз' : (noEp ? 'Сформувати заявку' : 'Надіслати заявку'), noEp, failT: s.fail, failSms: s.sms,
  again: () => this.setState({ sent: null }),
  submit: (e) => {
    e.preventDefault(); if (this.state.busy) return;
    const err = { name: !f.name.trim(), phone: f.phone.replace(/\D/g, '').length < 9 };
    if (err.name || err.phone) { this.setState({ err }); setTimeout(() => { const b = document.querySelector('#request .err'); if (b) b.focus(); }, 60); return; }
    // повторна спроба після помилки замінює попередній запис, а не додає ще один
    const req = D.get('ss8_req', []).filter((r) => r.id !== this.rid); this.rid = 'r' + Date.now();
    req.unshift({ id: this.rid, at: Date.now(), type: 'Прорахунок обʼєкта', name: f.name.trim(), phone: f.phone.trim(), area: f.area, needs: f.needs, msg: f.msg, items: [], status: 'new' });
    D.set('ss8_req', req);
    const text = ['Заявка з сайту: ' + f.name.trim() + ', ' + f.phone.trim(), f.area && 'площа ' + f.area + ' м²', f.needs.join(', '), f.msg].filter(Boolean).join('. ');
    const sent = { phone: f.phone.trim(), sms: 'sms:+380962756011?&body=' + encodeURIComponent(text) };
    this.setState({ busy: true, fail: '' });
    window.SS_SEND(req[0], e.target.elements._gotcha.value).then((res) => {
      if (res !== 'ok' && res !== 'off') { // введене лишається у формі
        this.setState({ busy: false, fail: window.SS_FAIL[res], sms: sent.sms });
        setTimeout(() => { const b = document.querySelector('#request .ferr'); if (b) b.focus(); }, 80); return;
      }
      this.rid = null; this.setState({ busy: false, reached: res === 'ok', sent, f: { name: '', phone: '', area: '', msg: '', needs: [] }, err: {} });
      setTimeout(() => { const b = document.querySelector('#request .okp'); if (b) b.focus(); }, 80);
    });
  }
});
return v;
}
}

const SYS = [
  ['Рейкові стелі', '.57', '.675', 'Кубоподібну рейку KRAFT³ шириною 35 або 88 мм кріплять на універсальну траверсу. Крок кратний 52 мм, а висоту рейок можна чергувати.', 502, [[604, 'Кубоподібна рейка'], [605, 'Пластинчаста рейка'], [606, 'Траверси']]],
  ['Грильято', '.695', '.757', 'Ґратка з профілів 9 або 15 мм збирається в модулі 600 × 600 мм. Понад 60% площі лишається відкритою, тому вона не заважає вентиляції й видаленню диму.', 501, [[601, 'Класичне грильято'], [602, 'Грильято GLK'], [603, 'Грильято «жалюзі»']]],
  ['Сітчасті стелі', '.775', '.837', 'Плити KRAFT Mesh із просічно-витяжної сітки лягають у профілі Fortis 15 або 24 мм. Від комірки залежить, наскільки видно простір над стелею.', 503, [[607, 'Сітчасті плити'], [608, 'Акустичне полотно SOUNDTEX®']]],
  ['Акустичні панелі', '.855', '.912', 'Панелі HERADESIGN із деревної вовни кладуть на стелю й кріплять на стіни. За паспортом Fine дає αw до 0,80: 35 мм на відступі 200 мм із ватою 50 мм.', 505, [[610, 'Панелі з деревної вовни'], [611, 'Негорючі панелі A2'], [612, 'Бафли та Creative']]],
  ['Освітлення', '.93', '1.01', 'Профіль KRAFT LED перерізом 24 × 8 мм вбудовується прямо в стелю: 3217 лм при 29,3 Вт, кут розсіювання 120°.', 504, [[609, 'Світлодіодні профілі']]],
];
const sysCap = (s) => '<article class="cap cap-s" data-from="' + s[1] + '" data-to="' + s[2] + '"><h3>' + s[0] + '</h3><p>' + s[3] + '</p><ul>' + s[5].map((x) => '<li><a href="catalog.html?cat=' + s[4] + '&amp;sub=' + x[0] + '" data-cat="' + s[4] + '" data-sub="' + x[0] + '"><span>' + x[1] + '</span><span class="num">{{n.s' + x[0] + '}}</span></a></li>').join('') + '</ul></article>';
const tag = (k, b, t) => '<div class="tag" data-tag="' + k + '"><i></i><span><b>' + b + '</b><small>' + t + '</small></span></div>';
const MAT = [
  [1005, 'da645a03d4dcf3a093408d7c594c6dba', 1400, 898, 'Обідня зала ресторану під рейковою стелею', 'Фото виробника', '(max-width: 899px) 100vw, 50vw', [['Ширина рейки', '35 мм'], ['Висота', '35–105 мм'], ['Крок', 'кратний 52 мм']]],
  [1019, '18058561fa0c375999f54fb0cca6ec3e', 794, 1200, 'Спортзал зі стелею з панелей HERADESIGN', 'Фото виробника', '(max-width: 899px) 100vw, 25vw', [['Волокно', '2 мм']]],
  [1070, 'p-hera-25-m', 1000, 750, 'Кут панелі з деревної вовни', 'Зображення змодельоване', '(max-width: 899px) 100vw, 25vw', [['Формат', '1200 × 600 мм'], ['Товщина', '25 мм']]],
];
const DIAG = '<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 0 100 100M100 0 0 100" stroke="#1A1C1A" stroke-opacity=".22" vector-effect="non-scaling-stroke"></path></svg>';
/* креслення рейки рахується під час збірки (розміри лежать у details.js, на головну він не йде); у браузері беремо готове з розмітки */
const fig = document.querySelector && document.querySelector('.tec figure');
const rail = fig ? { svg: fig.querySelector('.dr').innerHTML, cap: fig.querySelector('figcaption').innerHTML } : D.draw && D.pd ? D.draw(D.products.find((p) => p.id === 1005)) : null;

DC.register("Page",Component);DC.template("Page", `
<div class="pg">
<dc-import name="Header" tone="dark"></dc-import><main id="main" tabindex="-1">

<section class="story" aria-label="Стеля зсередини" data-keep>
<div class="pin">
<div class="sheet" aria-hidden="true"></div><div class="sheetl" aria-hidden="true"></div><div class="ledg" aria-hidden="true"></div>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="cov on wrap" data-from="-1" data-to=".016">
<div class="gr covt"><div class="covi"><p>Рейка й грильято KRAFT, панелі HERADESIGN, плити Armstrong та Ecophon, профілі KRAFT LED. Рахуємо матеріали за планом приміщення й називаємо ціну з прайсу.</p>
<ol><li><a href="#objects"><span class="num">01</span>Обʼєкти</a></li><li><a href="#catalog"><span class="num">02</span>Матеріали<small class="num">{{total}}</small></a></li><li><a href="#tech"><span class="num">03</span>Технологія</a></li><li><a href="#request"><span class="num">04</span>Розрахунок за планом</a></li></ol></div>
<div class="view"><div class="ldr" aria-hidden="true"><i></i><span class="num">0</span></div></div></div>
<div class="gr covb"><p class="fig"><span>Рейка KRAFT³ з кроком 104 мм<small>, у проміжках три лінії KRAFT LED. Демонстраційна модель</small></span><button type="button" class="sw" aria-pressed="false" data-light><i aria-hidden="true"></i>Світло</button></p>
<h1>Архітектурні стелі для тихих приміщень</h1></div>
</div>
<article class="cap" data-from=".095" data-to=".19"><h2>Лишається тільки стеля</h2><p>Рейки KRAFT³ ідуть із кроком 104 мм, а в проміжках між ними три лінії світла KRAFT LED.</p></article>
<article class="cap" data-from=".2" data-to=".4"><h2>З чого складається рейкова стеля</h2><p>Підвіси тримають траверсу, траверса тримає рейки. Світлодіодний профіль стає в проміжок між рейками.</p></article>
<article class="cap" data-from=".435" data-to=".535"><h2>Рейка сідає на замок</h2><p>Замки на траверсі йдуть через кожні 52 мм. Рейку заводять знизу, тому крок стелі завжди кратний 52 мм. На моделі він 104 мм.</p></article>
` + SYS.map(sysCap).join('\n') + `
<nav class="sysn" aria-label="Системи стель">` + SYS.map((s, i) => '<button type="button" data-sys="' + i + '"><span>' + s[0] + '</span></button>').join('') + `</nav>
<div class="tags" aria-hidden="true">` + tag('slab', 'Перекриття', 'основа') + tag('hanger', 'Підвіс', 'тримає траверсу') + tag('traverse', '<i class="lg">Універсальна </i>траверса', 'висота 28 мм, довжина 3900 мм') + tag('rail', 'Рейка KRAFT³', '35 × 75 мм, оцинкована сталь') + tag('led', 'KRAFT LED', '24 × 8 мм, 3217 лм') + `
<div class="dim" data-dim="step"><div class="dl"></div><b class="num">52 мм</b></div><div class="dim" data-dim="two"><div class="dl"></div><b class="num">104 мм</b></div></div>
<p class="demo">Демонстраційна модель за розмірами з каталогу, не монтажне креслення</p>
</div>
</section>

<div class="wrap">
<section class="sec" id="objects" data-keep aria-labelledby="objh">
<div class="st"><span><b></b>Обʼєкти</span><h2 id="objh">Стеля в готовому приміщенні</h2><a class="lk" href="objects.html">Усі обʼєкти</a></div>
<div class="gr obj"><div class="objf"><h3>[Назва обʼєкта]</h3><dl class="tb"><div><dt>Місто</dt><dd>[місто]</dd></div><div><dt>Рік</dt><dd>[рік]</dd></div><div><dt>Архітектор</dt><dd>[бюро]</dd></div><div><dt>Площа стелі</dt><dd>[м²]</dd></div><div><dt>Матеріал</dt><dd>[товар із каталогу]</dd></div></dl></div>
<div class="slot">` + DIAG + `<p>[ФОТО ОБʼЄКТА]<small>горизонтальний кадр 3:2, денне світло</small></p></div></div>
</section>

<section class="sec" id="catalog" aria-labelledby="idxh">
<div class="st"><span><b></b>Матеріали</span><h2 id="idxh">Від плити до світла в стелі</h2><a class="lk" href="catalog.html">Увесь каталог</a></div>
<ul class="gr mat"><sc-for list="{{mat}}" as="p"><li><a href="product-{{p.id}}.html" data-pid="{{p.id}}"><span class="ph"><img src="{{p.img}}" srcset="{{p.set}}" sizes="{{p.sz}}" width="{{p.w}}" height="{{p.h}}" alt="{{p.alt}}" loading="lazy" decoding="async"></span><h3>{{p.n}}</h3></a><dl class="tb"><sc-for list="{{p.r}}" as="r"><div><dt>{{r.k}}</dt><dd>{{r.t}}</dd></div></sc-for></dl><p class="demo">{{p.cap}}</p></li></sc-for></ul>
<ul class="ctx"><sc-for list="{{cats}}" as="c"><li><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}" class="gr"><span class="ctn">{{c.n}}</span><span class="cts">{{c.subs}}</span><span class="ctc num">{{c.cnt}}</span><span class="ctp num">{{c.from}}</span></a></li></sc-for></ul>
</section>

<section class="sec" id="tech" data-keep aria-labelledby="tech-h">
<div class="st"><span><b></b>Технологія</span><h2 id="tech-h">Крок рейки кратний 52 мм</h2><a class="lk" href="technology.html">Уся технологія</a></div>
<div class="gr tec"><div class="tect"><p>Замки на траверсі йдуть через кожні 52 мм, тож проміжок між рейками відомий ще до монтажу. На моделі з першого екрана рейки стоять через 104 мм, а в проміжках світлодіодні профілі KRAFT LED.</p>
<ul><li><a href="technology.html#lab"><span>Зразок у 3D</span><small>рейка, сітка, грильято, деревна вовна</small></a></li><li><a href="technology.html#acoustics"><span>Як стеля гасить відлуння</span><small>модель кімнати 10 × 8 × 3,2 м</small></a></li></ul></div>
<figure><div class="dr">` + (rail ? rail.svg : '') + `</div><figcaption>` + (rail ? rail.cap : '') + `</figcaption></figure></div>
</section>

<section class="sec rq" id="request" aria-labelledby="rqh">
<div class="st"><span><b></b>Розрахунок</span><h2 id="rqh">Порахуємо стелю за планом</h2></div>
<div class="gr">
<div class="rql"><ol><li>Ви надсилаєте план або площу й тип приміщення.</li><li>Менеджер телефонує й уточнює висоту, комунікації та світло.</li><li>Отримуєте розрахунок матеріалів і ціну.</li></ol>
<p class="rqc">Або телефонуйте<a href="tel:+380962756011" class="num">+38 096 275 60 11</a></p></div>
<div class="rqr">
<sc-if value="{{sentOk}}"><div class="okp" role="status" tabindex="-1"><h3>Заявку надіслано</h3><p>Менеджер зателефонує на номер {{sentPhone}}, щоб уточнити деталі.</p><button type="button" class="tl" onClick="{{again}}">Надіслати ще одну</button></div></sc-if>
<sc-if value="{{sentLocal}}"><div class="okp" role="status" tabindex="-1"><h3>Лишився один крок</h3><p>Заявку сформовано, але сайт поки не передає її менеджеру сам. Надішліть її повідомленням або зателефонуйте, і менеджер одразу візьме її в роботу.</p><div class="acts"><a class="b" href="{{sms}}"><span class="rl"><span>Надіслати SMS</span></span></a><a class="tl num" href="tel:+380962756011">+38 096 275 60 11</a></div><button type="button" class="tl" onClick="{{again}}">Заповнити ще одну заявку</button></div></sc-if>
<sc-if value="{{notSent}}"><form onSubmit="{{submit}}" novalidate>
<div class="f2"><label class="ff"><span>Імʼя</span><input class="{{eName}}" name="name" autocomplete="name" value="{{fName}}" onChange="{{setName}}" aria-invalid="{{eNameA}}"><sc-if value="{{eNameT}}"><small class="errt">Вкажіть, як до вас звертатися</small></sc-if></label>
<label class="ff"><span>Телефон</span><input class="{{ePhone}} num" name="phone" type="tel" autocomplete="tel" placeholder="+380" value="{{fPhone}}" onChange="{{setPhone}}" aria-invalid="{{ePhoneA}}"><sc-if value="{{ePhoneT}}"><small class="errt">Вкажіть номер, щоб менеджер міг передзвонити</small></sc-if></label></div>
<fieldset><legend>Тип стелі <small>необовʼязково</small></legend><div class="chs"><sc-for list="{{needs}}" as="n"><button type="button" class="ch" aria-pressed="{{n.on}}" onClick="{{n.toggle}}">{{n.n}}</button></sc-for></div></fieldset>
<div class="f2"><label class="ff"><span>Площа, м² <small>необовʼязково</small></span><input class="num" name="area" inputmode="numeric" value="{{fArea}}" onChange="{{setArea}}"></label>
<label class="ff"><span>Коментар <small>необовʼязково</small></span><input name="msg" onChange="{{setMsg}}" value="{{fMsg}}" placeholder="Тип приміщення, висота, терміни"></label></div>
<label class="trap" aria-hidden="true">Не заповнюйте це поле<input name="_gotcha" tabindex="-1" autocomplete="off"></label>
<sc-if value="{{failT}}"><div class="ferr" role="alert" tabindex="-1"><b>Заявку не надіслано</b><p>{{failT}} Усе, що ви ввели, збережено у формі.</p><p><a class="lnk" href="{{failSms}}">Надіслати SMS</a><a class="lnk num" href="tel:+380962756011">+38 096 275 60 11</a></p></div></sc-if>
<div class="fsub"><button type="submit" class="b {{busyCls}}" disabled="{{busy}}"><span class="rl"><span>{{busyT}}</span></span></button><sc-if value="{{noEp}}"><p class="fnote">Онлайн-надсилання ще не підключене: після натискання підготуємо SMS із заявкою на наш номер.</p></sc-if></div>
</form></sc-if>
</div></div>
</section>
</div>

</main><dc-import name="Footer"></dc-import>
</div>
`);
})();
