(function(){
class Component extends DCLogic {
constructor(p) { super(p); this.state = { tick: 0, n: null, mega: false, menu: false }; }
componentDidMount() { this.listen(); this.esc = (e) => { if (e.key !== 'Escape') return; if (this.state.menu) this.openMenu(false); if (this.state.mega) { clearTimeout(this.mt); this.setState({ mega: false }); const a = document.querySelector('.hcat'); if (a) a.focus(); } }; document.addEventListener('keydown', this.esc); this.out = (e) => { if (this.state.mega && !e.target.closest('.mg, .hcat')) this.openMega(false); }; document.addEventListener('focusin', this.out); document.addEventListener('pointerdown', this.out); this.nav = (e) => { const pa = e.target && e.target.closest ? e.target.closest('a[data-pid]') : null; if (pa) { try { (window.__ssS || (window.__ssS = (() => { try { const s = window.localStorage; s.setItem('__ss', '1'); s.removeItem('__ss'); return s; } catch (e) { const m = {}; return { getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })())).setItem('ss8_pid', pa.dataset.pid); } catch (x) {} return; } const s = e.target && e.target.closest ? e.target.closest('a[data-search]') : null; if (s) { try { (window.__ssS || (window.__ssS = (() => { try { const s = window.localStorage; s.setItem('__ss', '1'); s.removeItem('__ss'); return s; } catch (e) { const m = {}; return { getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })())).setItem('ss8_nav', JSON.stringify({ search: 1 })); } catch (x) {} return; } const vw = e.target && e.target.closest ? e.target.closest('a[data-view]') : null; if (vw) { window.SS_DATA.raw.setItem('ss8_nav', JSON.stringify({ view: vw.dataset.view })); } const a = e.target && e.target.closest ? e.target.closest('a[data-cat]') : null; if (!a) return; try { (window.__ssS || (window.__ssS = (() => { try { const s = window.localStorage; s.setItem('__ss', '1'); s.removeItem('__ss'); return s; } catch (e) { const m = {}; return { getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })())).setItem('ss8_nav', JSON.stringify({ cat: Number(a.dataset.cat) || 0, sub: Number(a.dataset.sub) || 0 })); } catch (x) {} }; document.addEventListener('click', this.nav, true); this.smoothOff = this.smooth(); this.dockOff = this.dockWatch(); }
componentWillUnmount() { this.unlisten(); if (this.nav) document.removeEventListener('click', this.nav, true); if (this.smoothOff) this.smoothOff(); if (this.dockOff) this.dockOff(); }
dockWatch() {
const w = window, de = document.documentElement; if (!w.IntersectionObserver) return null;
const seen = new Set(); let io = null, tries = 0;
const flag = () => de.classList.toggle('ss-dock-off', seen.size > 0);
const hook = () => { const els = document.querySelectorAll('footer, #request'); if (!els.length && tries++ < 20) { setTimeout(hook, 300); return; } io = new IntersectionObserver((en) => { en.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); flag(); }, { rootMargin: '0px 0px -80px 0px' }); els.forEach((el) => io.observe(el)); };
setTimeout(hook, 300);
return () => { if (io) io.disconnect(); de.classList.remove('ss-dock-off'); };
}
smooth() {
const w = window, d = document, de = d.documentElement;
if (w.__ssSmooth || !w.requestAnimationFrame || !w.matchMedia) return null;
if (w.matchMedia('(prefers-reduced-motion: reduce)').matches || w.matchMedia('(hover: none)').matches) return null;
const S = { on: false, cur: 0, to: 0, t: 0, raf: 0 };
const lim = () => Math.max(0, de.scrollHeight - w.innerHeight);
const live = () => de.scrollHeight > w.innerHeight + 80;
const locked = () => { const a = getComputedStyle(de).overflowY, b = d.body ? getComputedStyle(d.body).overflowY : ''; return a === 'hidden' || a === 'clip' || b === 'hidden' || b === 'clip'; };
const inner = (el, dy) => { for (let n = el; n && n !== de && n !== d.body; n = n.parentElement) { if (n.nodeType !== 1) continue; if (n.hasAttribute('data-native-scroll') || n.getAttribute('role') === 'dialog') return true; const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1 && (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true; } return false; };
const halt = () => { if (S.raf) cancelAnimationFrame(S.raf); S.on = false; S.raf = 0; S.t = 0; S.cur = S.to = w.scrollY; };
const step = (t) => { const dt = S.t ? Math.min(0.05, (t - S.t) / 1000) : 1 / 60; S.t = t; S.to = Math.min(S.to, lim()); S.cur += (S.to - S.cur) * (1 - Math.exp(-8.5 * dt)); if (Math.abs(S.to - S.cur) < 0.4) S.cur = S.to; w.scrollTo(0, S.cur); if (S.cur === S.to) { S.on = false; S.raf = 0; S.t = 0; } else { S.raf = requestAnimationFrame(step); } };
const wheel = (e) => {
if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
let dy = e.deltaY; if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
if (!live() || locked()) return;
if (e.deltaMode === 1) dy *= 40; else if (e.deltaMode === 2) dy *= w.innerHeight * 0.9;
if (inner(e.target, dy)) return;
if (!S.on) { S.cur = S.to = w.scrollY; }
const nt = Math.max(0, Math.min(lim(), S.to + dy));
if (nt === S.to && !S.on) return;
e.preventDefault();
S.to = nt;
if (!S.on) { S.on = true; S.t = 0; S.raf = requestAnimationFrame(step); }
};
const sc = () => { if (S.on) { if (Math.abs(w.scrollY - S.cur) > 3) halt(); } else { S.cur = S.to = w.scrollY; } };
w.addEventListener('wheel', wheel, { passive: false });
w.addEventListener('scroll', sc, { passive: true });
w.addEventListener('keydown', halt); w.addEventListener('pointerdown', halt); w.addEventListener('touchstart', halt, { passive: true });
w.__ssSmooth = 1;
return () => { halt(); w.removeEventListener('wheel', wheel); w.removeEventListener('scroll', sc); w.removeEventListener('keydown', halt); w.removeEventListener('pointerdown', halt); w.removeEventListener('touchstart', halt); w.__ssSmooth = 0; };
}
ls(k, d) { try { const v = (window.__ssS || (window.__ssS = (() => { try { const s = window.localStorage; s.setItem('__ss', '1'); s.removeItem('__ss'); return s; } catch (e) { const m = {}; return { getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })())).getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
listen() { this.sync = () => this.setState({ tick: this.state.tick + 1 }); window.addEventListener('ss8', this.sync); window.addEventListener('storage', this.sync); }
unlisten() { if (this.sync) { window.removeEventListener('ss8', this.sync); window.removeEventListener('storage', this.sync); } }
openMega(v) { clearTimeout(this.mt); this.mt = setTimeout(() => { if (this.state.mega !== v) this.setState({ mega: v }); }, v ? 90 : 160); }
openMenu(v) { document.documentElement.classList.toggle('menu-open', v); this.setState({ menu: v }); setTimeout(() => { const b = document.querySelector(v ? '.mm-x' : '.hburger'); if (b) b.focus(); }, 40); }
renderVals() {
const D = window.SS_DATA, n = D.quote().length, s = this.state;
const all = D.list(D.get).filter((p) => p.status === 'pub');
const cats = D.allCats(D.get).map((c) => { const l = all.filter((p) => p.c === c.id); return { id: c.id, n: c.n, cnt: l.length, from: D.from(l), img: D.thumb(D.src(D.tile[c.id] || '') || (l[0] || {}).img) || '', subs: (c.subs || []).map((x) => ({ id: x.id, n: x.n, c: c.id, cnt: l.filter((p) => p.s === x.id).length })) }; });
return { catCls: this.props.cur === 'catalog' ? 'on' : '', catCur: this.props.cur === 'catalog' ? 'page' : 'false', qCur: this.props.cur === 'quote' ? 'page' : 'false', hcls: 'hdr-dark', accent: this.props.accent ?? '#C3A475', qn: n, qLabel: 'Запит, позицій: ' + n, bumpName: s.tick % 2 ? 'bump' : 'bump2',
cats, total: all.length + ' ' + D.goods(all.length),
mgCls: s.mega ? 'open' : '', mgOn: s.mega ? 'true' : 'false', mgIn: () => this.openMega(true), mgOut: () => this.openMega(false), mgKeep: () => clearTimeout(this.mt),
mgKey: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); this.setState({ mega: true }); setTimeout(() => { const a = document.querySelector('.mg a'); if (a) a.focus(); }, 60); } },
menu: !!s.menu, menuOn: s.menu ? 'true' : 'false', menuOpen: () => this.openMenu(true), menuClose: () => this.openMenu(false) };
}
}

DC.register("Header",Component);DC.template("Header",`
<header class="{{hcls}}" style="--hacc: {{accent}}; font-family: 'Fixel Text', system-ui, sans-serif; background: #E9E6E0; color: #131916; border-bottom: 1px solid #D3D1CA" onMouseLeave="{{mgOut}}">
<div class="hwrap" style="min-height: 76px; display: flex; align-items: center; gap: 16px 40px">
<a href="index.html" style="display: flex; align-items: center; gap: 12px; flex: none"><svg class="hlogo" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3 27 9 15 15 3 9Z" fill="#19392C"></path><path d="M3 14 15 20 27 14" fill="none" stroke="#19392C" stroke-width="2.2"></path><path d="M3 19.5 15 25.5 27 19.5" fill="none" stroke="{{accent}}" stroke-width="2.2"></path></svg><span class="hbrand" style="font-size: 18px; font-weight: 600; letter-spacing: -0.03em">Стильові рішення</span></a>
<nav aria-label="Основне меню" class="hn h-hide">
<a href="catalog.html" class="hcat {{catCls}}" aria-current="{{catCur}}" aria-expanded="{{mgOn}}" aria-controls="mega" onMouseEnter="{{mgIn}}" onKeyDown="{{mgKey}}">Каталог<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg></a><span class="hlinks" onMouseEnter="{{mgOut}}"><a href="catalog.html?cat=506" data-cat="506">Плити для стелі</a><a href="catalog.html?cat=507" data-cat="507">Підвісні системи</a><a href="catalog.html?cat=502" data-cat="502">Рейкові стелі</a><a href="catalog.html?cat=505" data-cat="505">Акустичні панелі</a><a href="catalog.html?cat=508" data-cat="508">Звукоізоляція</a></span>
</nav>
<div class="hright" style="display: flex; align-items: center; gap: 8px; font-size: 16px; margin-left: auto">
<a href="tel:+380962756011" class="hph h-hide-t"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"></path></svg><span>+38 (096) 275 60 11</span></a>
<a href="catalog.html" data-search="1" class="hsearch h-hide-t" style="height: 44px; width: 180px; padding: 0 16px; display: flex; align-items: center; gap: 10px; border-radius: 22px; border: 1px solid #D3D1CA; color: #555D58; box-sizing: border-box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>Пошук<span class="sr"> по каталогу</span></a>
<a href="catalog.html" data-search="1" aria-label="Пошук по каталогу" class="h-show h-search-s" style="width: 44px; height: 44px; align-items: center; justify-content: center; border-radius: 22px; border: 1px solid #D3D1CA"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg></a>
<a href="cart.html" aria-label="{{qLabel}}" aria-current="{{qCur}}" class="hq" style="height: 44px; padding: 0 6px 0 18px; display: flex; align-items: center; gap: 10px; border-radius: 22px; background: #19392C; color: #F7F6F1; font-weight: 500"><span class="h-hide-s">Запит</span><svg class="h-show-s" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"></path><path d="M9 12h7M9 16h5"></path></svg><span class="num hq-n" style="min-width: 32px; height: 32px; border-radius: 16px; background: {{accent}}; color: #131916; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; animation-name: {{bumpName}}">{{qn}}</span></a>
<button type="button" aria-label="Відкрити меню" aria-expanded="{{menuOn}}" onClick="{{menuOpen}}" class="h-show hburger" style="width: 44px; height: 44px; border-radius: 22px; border: 1px solid #D3D1CA; background: none; align-items: center; justify-content: center; cursor: pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8h16M4 16h16"></path></svg></button>
</div>
</div>
<div class="mg {{mgCls}}" id="mega" onMouseEnter="{{mgKeep}}"><div class="hwrap">
<div class="mgg"><sc-for list="{{cats}}" as="c"><div class="mgc"><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}" class="mgh"><img src="{{c.img}}" alt="" width="64" height="48" loading="lazy"><span><b>{{c.n}}</b><small class="num">{{c.from}}</small></span></a><ul><sc-for list="{{c.subs}}" as="s"><li><a href="catalog.html?cat={{s.c}}&amp;sub={{s.id}}" data-cat="{{s.c}}" data-sub="{{s.id}}">{{s.n}}</a></li></sc-for></ul></div></sc-for></div>
<div class="mgf"><a href="catalog.html" class="ul">Увесь каталог, {{total}}</a><a href="catalog.html?view=list" data-view="list" class="ul">Прайс-лист</a><a href="index.html#request" class="ul">Розрахунок за планом</a></div>
</div></div>
<sc-if value="{{menu}}"><div class="mm" role="dialog" aria-modal="true" aria-label="Меню">
<div class="mmt"><span class="hbrand">Стильові рішення</span><button type="button" class="mm-x" aria-label="Закрити меню" onClick="{{menuClose}}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
<nav aria-label="Розділи каталогу" class="mml"><sc-for list="{{cats}}" as="c"><a href="catalog.html?cat={{c.id}}" data-cat="{{c.id}}"><img src="{{c.img}}" alt="" width="56" height="56"><span>{{c.n}}<small class="num">{{c.from}}</small></span><i class="num">{{c.cnt}}</i></a></sc-for></nav>
<div class="mmf"><a href="catalog.html?view=list" data-view="list" class="bs">Прайс-лист</a><a href="tel:+380962756011" class="bp num">+38 096 275 60 11</a></div>
</div></sc-if>
</header>
`);})();
