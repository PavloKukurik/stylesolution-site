/* dc-lite: мінімальний рантайм для шаблонів сторінок (sc-for / sc-if / {{ }} / обробники подій).
   Дає змогу відкривати сторінки як звичайний сайт, без редактора полотна. */
(function () {
  var TPL = {}, CMP = {};
  var EV = { onClick: 'click', onChange: 'input', onInput: 'input', onFocus: 'focusin', onBlur: 'focusout', onSubmit: 'submit',
    onMouseEnter: 'mouseover', onMouseLeave: 'mouseout', onPointerMove: 'pointermove', onKeyDown: 'keydown' };

  function DCLogic(p) { this.props = p || {}; this.state = {}; }
  DCLogic.prototype.setState = function (s) {
    Object.assign(this.state, typeof s === 'function' ? s(this.state) : s);
    this._queue && this._queue();
  };
  DCLogic.prototype.forceUpdate = function () { this._queue && this._queue(); };

  function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function get(ctx, path) {
    var cur = ctx, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (cur == null) return undefined; cur = cur[parts[i]]; }
    return cur;
  }
  function matchClose(t, from, tag) {
    var re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g'), depth = 0, m;
    re.lastIndex = from;
    while ((m = re.exec(t))) { depth += m[1] ? -1 : 1; if (depth === 0) return [m.index, m.index + m[0].length]; }
    throw new Error('unclosed ' + tag);
  }

  function expand(t, ctx, H) {
    var out = [], i = 0, rx = /<(sc-for|sc-if)\b([^>]*)>/g, m;
    for (;;) {
      rx.lastIndex = i; m = rx.exec(t);
      if (!m) { out.push(t.slice(i)); break; }
      out.push(t.slice(i, m.index));
      var tag = m[1], attrs = m[2], c = matchClose(t, m.index, tag), inner = t.slice(m.index + m[0].length, c[0]);
      if (tag === 'sc-for') {
        var lst = get(ctx, /list="\{\{\s*([\w.$]+)\s*\}\}"/.exec(attrs)[1]) || [], v = /as="(\w+)"/.exec(attrs)[1];
        for (var k = 0; k < lst.length; k++) { var c2 = Object.assign({}, ctx); c2[v] = lst[k]; c2.$index = k; out.push(expand(inner, c2, H)); }
      } else if (get(ctx, /value="\{\{\s*([\w.$]+)\s*\}\}"/.exec(attrs)[1])) out.push(expand(inner, ctx, H));
      i = c[1];
    }
    t = out.join('');
    // обробники подій та ref -> data-атрибути з індексом у таблиці H
    t = t.replace(/\s(on[A-Z]\w*)="\{\{\s*([\w.$]+)\s*\}\}"/g, function (_, name, path) {
      var fn = get(ctx, path); if (typeof fn !== 'function' || !EV[name]) return '';
      H.push(fn); return ' data-h-' + EV[name] + '="' + (H.length - 1) + '"';
    });
    t = t.replace(/\sref="\{\{\s*([\w.$]+)\s*\}\}"/g, function (_, path) {
      var fn = get(ctx, path); if (typeof fn !== 'function') return '';
      H.push(fn); return ' data-ref="' + (H.length - 1) + '"';
    });
    t = t.replace(/\s(checked|disabled|selected)="\{\{\s*([\w.$]+)\s*\}\}"/g, function (_, a, p) { return get(ctx, p) ? ' ' + a : ''; });
    t = t.replace(/\s(hint-[\w-]+)="[^"]*"/g, '');
    // {{{поле}}}: готовий HTML без екранування (лише для креслень, які малює draw.js)
    t = t.replace(/\{\{\{\s*([\w.$]+)\s*\}\}\}/g, function (_, p) { var v = get(ctx, p); return v == null ? '' : String(v); });
    return t.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, function (_, p) {
      var v = get(ctx, p); return v == null || typeof v === 'function' ? '' : esc(v);
    });
  }

  // легке порівняння DOM: зберігає фокус, анімації та положення прокрутки
  var waking = false; // перше підключення: сторінка вже намальована з готового HTML, додаємо їй лише обробники
  function morph(a, b, rootOnly) {
    if (!rootOnly && (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName)) { a.replaceWith(b); return; }
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    // data-keep: цим вузлом керує код анімацій або 3D, шаблон його більше не перемальовує
    if (!waking && !rootOnly && a.nodeType === 1 && a.hasAttribute('data-keep')) return;
    var i, n;
    if (!rootOnly) {
    // canvas: розмір полотна задає код, що на ньому малює. Зміна width/height очищає
    // полотно, тому шаблон їх не чіпає, інакше анімація блимає при кожному оновленні.
    var cvs = a.nodeName === 'CANVAS';
    // позначку «фото завантажилось» ставить ui.js; якщо адреса фото та сама, вона лишається
    var ld = a.nodeName === 'IMG' && a.classList.contains('ld') && a.getAttribute('src') === b.getAttribute('src'); if (ld) b.classList.add('ld');
    for (i = a.attributes.length - 1; i >= 0; i--) { n = a.attributes[i].name; if (cvs && (n === 'width' || n === 'height')) continue; if (n === 'style' && a._gsap) continue; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    for (i = 0; i < b.attributes.length; i++) { n = b.attributes[i].name; if (cvs && (n === 'width' || n === 'height')) continue; if (n === 'style' && a._gsap) continue; if (a.getAttribute(n) !== b.attributes[i].value) a.setAttribute(n, b.attributes[i].value); }
    }
    if (!rootOnly && (a.nodeName === 'INPUT' || a.nodeName === 'TEXTAREA' || a.nodeName === 'SELECT')) {
      if (a.nodeName !== 'INPUT' || a.type !== 'file') {
        var bv = b.getAttribute('value');
        if (a.nodeName === 'INPUT' && (a.type === 'checkbox' || a.type === 'radio')) a.checked = b.hasAttribute('checked');
        else if (a.nodeName === 'TEXTAREA') { if (a.value !== b.textContent) a.value = b.textContent; }
        else if (a.nodeName === 'SELECT') { /* значення задаються через selected у option */ }
        else if (bv != null && a.value !== bv && document.activeElement !== a) a.value = bv;
        else if (bv != null && a.type === 'range') a.value = bv;
      }
    }
    if (!rootOnly && a.hasAttribute('data-dc-import')) return;
    var ac = a.childNodes, bc = Array.prototype.slice.call(b.childNodes), j;
    for (j = 0; j < bc.length; j++) { if (j < ac.length) morph(ac[j], bc[j]); else a.appendChild(bc[j]); }
    while (a.childNodes.length > bc.length) a.removeChild(a.lastChild);
    if (a.nodeName === 'SELECT') {
      for (j = 0; j < a.options.length; j++) a.options[j].selected = a.options[j].hasAttribute('selected') || (a.options[j].defaultSelected);
    }
  }

  function owner(n) { return n.closest('[data-dc-import]'); }
  function mount(el, name, props) {
    var C = CMP[name], inst = new C(props || {}), H = [], queued = false, first = true;
    function render() {
      queued = false;
      var vals = inst.renderVals ? inst.renderVals() : {};
      H = [];
      var html = expand(TPL[name], vals, H).replace(/<dc-import\s+name="(\w+)"([^>]*)><\/dc-import>/g, function (_, n, at) { var o = {}; at.replace(/([\w-]+)="([^"]*)"/g, function (__, k, v) { if (k !== 'hint-size') o[k] = v; }); return '<div data-dc-import="' + n + '" data-dc-props="' + encodeURIComponent(JSON.stringify(o)) + '" style="display:contents"></div>'; });
      var tmp = document.createElement('div'); tmp.innerHTML = html;
      // готову розмітку не перемальовуємо: перше зображення й заголовок лишаються тими самими вузлами, і показ не чекає на скрипти
      if (first && !el.firstElementChild) el.innerHTML = html; else { waking = first; morph(el, tmp, true); waking = false; }
      el.querySelectorAll('[data-dc-import]').forEach(function (n) {
        if (!n.__dc) { var pp = {}; try { pp = JSON.parse(decodeURIComponent(n.getAttribute('data-dc-props') || '%7B%7D')); } catch (e) {} n.__dc = mount(n, n.getAttribute('data-dc-import'), pp); }
      });
      el.querySelectorAll('[data-ref]').forEach(function (n) { if (owner(n) !== (el.hasAttribute('data-dc-import') ? el : null)) return; var f = H[+n.getAttribute('data-ref')]; if (f) f(n); });
      if (first) { first = false; inst.componentDidMount && inst.componentDidMount(); }
    }
    inst._queue = function () { if (!queued) { queued = true; requestAnimationFrame(render); } };
    Object.keys(EV).filter(function (k, i, ks) { return ks.findIndex(function (q) { return EV[q] === EV[k]; }) === i; }).forEach(function (k) {
      var type = EV[k], attr = 'data-h-' + type;
      el.addEventListener(type, function (e) {
        var n = e.target;
        if (type === 'mouseover' || type === 'mouseout') {
          var t = e.target.closest && e.target.closest('[' + attr + ']');
          if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return; n = t;
        } else { n = e.target.closest && e.target.closest('[' + attr + ']'); }
        if (!n || owner(n) !== (el.hasAttribute('data-dc-import') ? el : null)) return;
        var f = H[+n.getAttribute(attr)]; if (!f) return;
        if (type === 'submit') e.preventDefault();
        f(e);
      });
    });
    render();
    return inst;
  }

  window.DCLogic = DCLogic;
  window.DC = {
    template: function (n, t) { TPL[n] = t; },
    register: function (n, c) { CMP[n] = c; },
    // готовий HTML без підключення подій: ним користується tools/build-pages.mjs
    html: function page(name, props) {
      var inst = new CMP[name](props || {});
      return expand(TPL[name], inst.renderVals ? inst.renderVals() : {}, []).replace(/\sdata-(h-\w+|ref)="\d+"/g, '').replace(/<dc-import\s+name="(\w+)"([^>]*)><\/dc-import>/g, function (_, n, at) {
        var o = {}; at.replace(/([\w-]+)="([^"]*)"/g, function (__, k, v) { if (k !== 'hint-size') o[k] = v; });
        return '<div data-dc-import="' + n + '" data-dc-props="' + encodeURIComponent(JSON.stringify(o)) + '" style="display:contents">' + page(n, o) + '</div>';
      });
    },
    mount: function (sel, name, props) { return mount(document.querySelector(sel), name, props); }
  };
})();
