/* قالب إعدادات الأقسام (staff/next/) — شكل واحد لإعدادات السداد المبكر وملف العميل والأهلية والشراكات ومالية الشركاء.
 * القالب للعرض وحده: كل صفحة تعطيه مجموعاتها وعناصرها ونماذجها (والحفظ والصلاحية فيها كما هي)، وهو يرسمها بمكوّنات إعدادات النظام (window.__cmxKit).
 * الأرقام والتبويبات ثابتة فوق، وكل عنصر يُفتح تحت سطره في الصفحة نفسها — بلا نافذة جانبية. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, pill = U.pill, num = U.num, tile = U.tile, ic = U.ic, norm = U.norm, IC = U.IC;
IC.pause = IC.pause || 'M9 5v14M15 5v14'; IC.info = IC.info || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11.500v5M12 7.800v.01';
var SS = {}, DIRTY = false, ASK = null;
var TN = { 'k-teal': 'teal', 'k-orange': 'saffron', 'k-red': 'red', 'k-yellow': 'saffron', 'k-green': 'green', 'k-blue': 'sky', 'k-char': 'navy', 'k-grey': 'slate', 'k-purple': 'violet', 'k-brown': 'saffron', blue: 'sky', orange: 'saffron', pink: 'red', emerald: 'green', cyan: 'sky', crimson: 'red', brown: 'saffron', graphite: 'navy' };
/* رموز المنصة داخل بلاطة هذا التصميم */
function gl(g) { var k = 'p:' + g; if (!IC[k]) { var d = (window.__PGL || {})[g]; if (!d || !/^[\w\s,.\-]+$/.test(d)) return 'gear'; IC[k] = function (c) { return '<path transform="scale(.09375)" d="' + d + '" fill="' + c + '" stroke="none"/>'; }; } return k; }
function tl(t, w, lay) { return tile(gl(t && t[0] || 'gear-six'), TN[t && t[1]] || (t && t[1]) || 'teal', w || 38, lay); }
function st(k) { return SS[k] || (SS[k] = { q: '', f: 'all', s: 'def', open: {}, pg: {}, size: {} }); }
function has(i, q) { return !q || q.split(' ').every(function (w) { return norm(i.t + ' ' + (i.s || '') + ' ' + (i.grp || '')).indexOf(w) >= 0; }); }

/* ════════ حارس التعديل الذي لم يُحفظ ════════ */
function leave(go) { if (!DIRTY) { go(); return; } ASK = go; var h = document.getElementById('stx-ovh'); if (h) h.remove();
  var x = function (y) { var n = document.getElementById('stx-ovh'); if (n) n.remove(); document.removeEventListener('keydown', esc, true); var g = ASK; ASK = null; if (y && g) { DIRTY = false; g(); } }, esc = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); x(false); } };
  h = el('div', { id: 'stx-ovh', class: 'cmx', dir: 'rtl' }, [el('div', { class: 'cmx-ov is-t', onclick: function (e) { if (e.target === e.currentTarget) x(false); } }, [el('div', { class: 'cmx-ok stx-ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'تعديل لم يُحفظ' }, [tile('alert', 'saffron', 62, true), el('b', {}, ['تعديل لم يُحفظ']), el('p', {}, ['إن تابعت ضاع التعديل.']), el('div', { class: 'stx-2' }, [btn('أكمل التعديل', { cls: 'pri', on: function () { x(false); } }), btn('تجاهل التعديل', { cls: 'redl', on: function () { x(true); } })])])])]);
  document.body.appendChild(h); document.addEventListener('keydown', esc, true); var b = h.querySelector('button'); if (b) b.focus(); }
function clean() { DIRTY = false; }

/* ════════ النموذج: قوائم المنصة بدل قوائم المتصفح ════════ */
function dress(b) {
  [].forEach.call(b.querySelectorAll('select'), function (s) {
    if (s.__stx) return; s.__stx = 1; var lab = s.getAttribute('aria-label') || (function () { var f = s.closest('label,.t2-field'), t = f && f.querySelector('span'); return t ? t.textContent.trim() : 'اختر'; })();
    var mk = function () { return U.sel(s.value, [].map.call(s.options, function (o) { return [o.value, o.textContent]; }), function (v) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); if (n.isConnected) { var m = mk(); n.replaceWith(m); n = m; m.focus({ preventScroll: true }); } }, lab, s.disabled); }, n = mk();
    s.classList.add('stx-nat'); s.setAttribute('tabindex', '-1'); s.setAttribute('aria-hidden', 'true'); s.parentNode.insertBefore(n, s); });
}
function body(it, M) {
  var L; try { L = it.open(); } catch (e) { try { console.error('[set]', e); } catch (x) { void x; } L = [el('p', { class: 'cmx-mute' }, ['تعذّر عرض هذا الإعداد — حدّث الصفحة.'])]; }
  var b = el('div', { class: 'stx-b' + (it.wide ? ' is-wide' : ''), 'data-stx-b': '1' }, (Array.isArray(L) ? L : [L]).filter(Boolean));
  if (!it.wide) { var mark = function (e) { if (!M.dirty || e.target.matches(M.dirty)) DIRTY = true; }; b.addEventListener('input', mark); if (!M.dirty) b.addEventListener('change', mark); setTimeout(function () { dress(b); }, 0); dress(b); }
  return b;
}

/* ════════ الرسم ════════ */
function center(M) {
  var S = st(M.key), R = el('div', { class: 'cmx syx stx', dir: 'rtl' }), WT = M.warn || 'يحتاج ملاحظة', G = M.groups, one = G.length === 1, tabs = !one && G.length <= 5;
  var cur = G.filter(function (g) { return g.k === M.cur; })[0] || (one || tabs ? G[0] : null), hitK = M.hit ? cur && (cur.k + ':' + (M.hit.add ? '+' + M.hit.add : M.hit.id)) : '';
  if (S.hit !== hitK) { S.hit = hitK; DIRTY = false; S.see = !!hitK; }
  G.forEach(function (g) { var c = g.c = { n: g.items.length, on: 0, off: 0, warn: 0 }; g.items.forEach(function (i) { c[i.st] = (c[i.st] || 0) + 1; }); });
  var tot = function (k) { return G.reduce(function (a, g) { return a + (g.c[k] || 0); }, 0); };
  var goG = function (k) { leave(function () { S.q = ''; S.pg = {}; if (k === '') S.f = 'all'; M.go(k); top(); }); };
  var tgl = function (g, i) { var on = M.hit && String(M.hit.id) === String(i.id) && cur && cur.k === g.k; leave(function () { if (on) M.close(); else { if (!cur || cur.k !== g.k) M.go(g.k, true); S.open[g.k + '|' + (i.grp || '')] = true; M.openIt(g.k, { id: String(i.id) }); } }); };
  function top() { requestAnimationFrame(function () { var t = R.isConnected ? R : document.querySelector('.stx'); if (t && t.getBoundingClientRect().top < -60) window.scrollTo(0, 0); }); }
  function rd() { U.keep(function () { R.replaceChildren.apply(R, build()); }); }
  function hero() { var hc = function (k, g, c, v, t) { var on = S.f === k, dead = !v && k !== 'all'; return el('button', { type: 'button', class: 'cmx-hc' + (on && k !== 'all' ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: dead ? true : null, 'data-live-ok': '', onclick: function () { leave(function () { if (M.hit) M.close(true); S.f = on ? 'all' : k; S.q = ''; if (!tabs && !one && M.cur) M.go(''); else if (M.hit) M.go(M.cur || ''); else rd(); }); } }, [tile(g, c, 44, true), el('span', {}, [el('b', {}, [num(v)]), el('small', {}, [t])])]); };
    return el('section', { class: 'cmx-hero', 'aria-label': 'ملخص الإعدادات' }, [el('div', { class: 'cmx-hero-g stx-hg' }, [hc('all', 'gear', 'sky', tot('n'), 'كل الإعدادات'), hc('on', 'check', 'green', tot('on'), 'مفعّل'), hc('off', 'pause', 'slate', tot('off'), 'موقوف'), hc('warn', 'alert', 'saffron', tot('warn'), WT)])]); }
  function tabBar() { return el('div', { class: 'cmx-tabs syx-tabs stx-tabs', role: 'tablist', 'aria-label': 'أقسام الإعدادات', style: '--n:' + G.length }, G.map(function (g) { var on = cur && cur.k === g.k; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'cmx-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { if (!on || M.hit) goG(g.k); } }, [tl([g.ic, g.col], 34), el('span', { class: 'syx-tt' }, [g.t])]); })); }
  function tools(ph) { var i = el('input', { type: 'search', value: S.q, placeholder: ph, 'aria-label': ph, 'data-fk': 'stx:q', oninput: function (e) { S.q = e.target.value; S.pg = {}; clearTimeout(tools.t); tools.t = setTimeout(rd, 160); } });
    return el('div', { class: 'stx-tl' }, [el('div', { class: 'cmx-q' }, [ic('search', 18), i]), U.sel(S.f, [['all', 'كل الحالات'], ['on', 'مفعّل'], ['off', 'موقوف'], ['warn', WT]], function (v) { S.f = v; S.pg = {}; rd(); }, 'الحالة'), U.sel(S.s, [['def', 'الترتيب المعتاد'], ['name', 'حسب الاسم'], ['st', 'الموقوف أولًا']], function (v) { S.s = v; rd(); }, 'الترتيب'), M.reload ? btn('', { cls: 'ic', ic: 'refresh', aria: 'تحديث', disabled: !!M.busy, on: function () { leave(function () { M.reload(); }); } }) : null]); }
  function card(g) { return el('button', { type: 'button', class: 'cmx-rc syx-c', 'data-live-ok': '', onclick: function () { goG(g.k); } }, [tl([g.ic, g.col], 48, true), el('span', { class: 'cmx-nm' }, [el('b', {}, [g.t]), el('small', {}, [g.d]), g.c.warn || g.c.off || g.off ? el('span', { class: 'cmx-row' }, [g.off ? pill(g.off, 'red') : null, g.c.warn ? pill(num(g.c.warn) + ' ' + WT, 'saffron') : null, g.c.off ? pill(num(g.c.off) + ' موقوف', 'slate') : null]) : null]), el('span', { class: 'stx-n' }, [num(g.c.n)]), ic('left', 18, 2.4)]); }
  function row(g, i, at) { var on = !!(M.hit && cur && cur.k === g.k && String(M.hit.id) === String(i.id)), kids = [i.node || tl(i.tile || [i.ic || g.ic, g.col], 36), el('span', { class: 'cmx-nm' }, [el('b', {}, [i.t]), at || i.s ? el('small', {}, [at ? at + (i.s ? ' · ' + i.s : '') : i.s]) : null]), i.st === 'off' ? pill(i.offT || 'موقوف', 'slate') : i.st === 'warn' ? pill(WT, 'saffron') : null];
    if (!i.open) return el('div', { class: 'stx-r' }, [el('div', { class: 'stx-h is-x' }, kids)]);
    return el('div', { class: 'stx-r' + (on ? ' is-open' : '') }, [el('button', { type: 'button', class: 'stx-h', 'aria-expanded': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { tgl(g, i); } }, kids.concat([ic(i.wide ? 'left' : on ? 'up' : 'down', 18, 2.4)])), on && !i.wide ? body(i, M) : null]); }
  function pager(key, n) { var z = S.size[key] || '10', all = z === 'all', per = all ? n : Number(z), P = Math.max(1, Math.ceil(n / per)), p = Math.min(S.pg[key] || 1, P); return { cut: function (L) { return all ? L : L.slice((p - 1) * per, p * per); }, bar: n <= 10 ? null : el('div', { class: 'cmx-pg stx-pg' }, [el('div', { class: 'ptx-sz' }, [U.sel(z, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'الكل']], function (v) { S.size[key] = v; S.pg[key] = 1; rd(); }, 'عدد الصفوف')]), el('div', { class: 'cmx-row' }, [btn('السابق', { disabled: p <= 1, on: function () { S.pg[key] = p - 1; rd(); } }), el('span', {}, [p + ' من ' + P]), btn('التالي', { disabled: p >= P, on: function () { S.pg[key] = p + 1; rd(); } })])]) }; }
  function sort(L) { return S.s === 'name' ? L.slice().sort(function (a, b) { return String(a.t).localeCompare(String(b.t), 'ar'); }) : S.s === 'st' ? L.slice().sort(function (a, b) { var o = { off: 0, warn: 1, on: 2 }; return o[a.st] - o[b.st]; }) : L; }
  function none(t) { return el('div', { class: 'cmx-card syx-no' }, [tile('search', 'slate', 48, true), el('b', {}, [t])]); }
  function addB(g, a) { return btn(a[1], { ic: 'plus', on: function () { leave(function () { if (a[4]) S.open[g.k + '|' + a[4]] = true; M.openIt(g.k, { add: a[0] }); }); } }); }
  function addBox(g, a) { return el('section', { class: 'cmx-card stx-add' }, [el('header', {}, [tile('plus', 'teal', 36), el('b', {}, [a[1]])]), body({ open: a[2], wide: !!a[3] }, M)]); }
  function list(g) {
    var q = norm(S.q), out = [], order = [], by = {}, hitAdd = M.hit && M.hit.add && (g.add || []).filter(function (a) { return a[0] === M.hit.add; })[0], ga = (g.add || []).filter(function (a) { return !a[4]; });
    (g.secs || []).forEach(function (h) { order.push(h); by[h] = []; }); var lastG = '';
    g.items.forEach(function (i) { var h = i.grp || lastG || ''; lastG = h; if (!by[h]) { by[h] = []; order.push(h); } by[h].push(i); });
    if (hitAdd && !hitAdd[4]) out.push(addBox(g, hitAdd)); else if (ga.length) out.push(el('div', { class: 'cmx-row' }, ga.map(function (a) { return addB(g, a); })));
    var shown = 0, flat = order.length <= 1 || g.items.length <= 8 && !g.secs;
    order.forEach(function (h, x) { var L = sort(by[h].filter(function (i) { return has(i, q) && (S.f === 'all' || i.st === S.f); })), sk = g.k + '|' + h, adds = (g.add || []).filter(function (a) { return a[4] === h; }), hit = M.hit && (M.hit.add ? hitAdd && hitAdd[4] === h : by[h].some(function (i) { return String(i.id) === String(M.hit.id); }));
      if (!L.length && (q || S.f !== 'all' || !adds.length)) return; shown += L.length || 1; var on = flat || !!q || S.f !== 'all' || hit || (S.open[sk] !== undefined ? S.open[sk] : x === 0), pg = pager(sk, L.length), c = L.filter(function (i) { return i.st === 'off'; }).length, w = L.filter(function (i) { return i.st === 'warn'; }).length;
      if (hit && M.hit.id && S.see) { var at = L.map(function (i) { return String(i.id); }).indexOf(String(M.hit.id)), z = S.size[sk] || '10'; if (z !== 'all' && at >= 0) { S.pg[sk] = Math.floor(at / Number(z)) + 1; pg = pager(sk, L.length); } }
      var inn = [hitAdd && hitAdd[4] === h ? addBox(g, hitAdd) : adds.length ? el('div', { class: 'cmx-row stx-ad' }, adds.map(function (a) { return addB(g, a); })) : null, L.length ? el('div', { class: 'stx-rs' }, pg.cut(L).map(function (i) { return row(g, i); })) : el('p', { class: 'cmx-mute' }, ['لا شيء بعد']), pg.bar];
      if (flat && !h) { out.push(el('section', { class: 'cmx-ac syx-ac is-open stx-s' }, inn)); return; }
      out.push(el('section', { class: 'cmx-ac syx-ac stx-s' + (on ? ' is-open' : '') }, [flat ? el('div', { class: 'cmx-ac-h is-x' }, [el('span', { class: 'syx-ac-t' }, [el('b', {}, [h])]), el('span', { class: 'stx-n' }, [num(L.length)])]) : el('button', { type: 'button', class: 'cmx-ac-h', 'aria-expanded': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { leave(function () { S.open[sk] = !on; if (on && hit) M.close(); else rd(); }); } }, [el('span', { class: 'syx-ac-t' }, [el('b', {}, [h || g.t])]), w ? pill(num(w) + ' ' + WT, 'saffron') : null, c ? pill(num(c) + ' موقوف', 'slate') : null, el('span', { class: 'stx-n' }, [num(L.length)]), ic(on ? 'up' : 'down', 18, 2.4)])].concat(on ? inn : []))); });
    if (!shown && g.items.length) out.push(none(q ? 'لا إعداد بهذا الاسم' : 'لا إعداد بهذه الحالة'));
    return out; }
  function found() { var q = norm(S.q), out = []; G.forEach(function (g) { var L = sort(g.items.filter(function (i) { return has(i, q) && (S.f === 'all' || i.st === S.f); })), gm = q && norm(g.t + ' ' + g.d).indexOf(q) >= 0; if (!L.length && !gm) return; var pg = pager('?' + g.k, L.length);
      out.push(el('section', { class: 'cmx-ac syx-ac is-open stx-s' }, [el('button', { type: 'button', class: 'cmx-ac-h', 'data-live-ok': '', onclick: function () { goG(g.k); } }, [tl([g.ic, g.col], 36), el('span', { class: 'syx-ac-t' }, [el('b', {}, [g.t])]), el('span', { class: 'stx-n' }, [num(L.length)]), ic('left', 18, 2.4)]), L.length ? el('div', { class: 'stx-rs' }, pg.cut(L).map(function (i) { return row(g, i, i.grp); })) : null, pg.bar])); });
    return out.length ? out : [none(q ? 'لا إعداد بهذا الاسم' : 'لا إعداد بهذه الحالة')]; }
  function build() {
    if (M.err) return [el('div', { class: 'cmx-card syx-no' }, [tile('alert', 'red', 48, true), el('b', {}, [M.err]), M.reload ? btn('إعادة المحاولة', { ic: 'refresh', on: function () { M.reload(); } }) : null])];
    if (M.wait) return [el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])];
    var out = [hero()], it = M.hit && cur ? (M.hit.add ? (cur.add || []).filter(function (a) { return a[0] === M.hit.add && a[3]; }).map(function (a) { return { t: a[1], open: a[2], wide: true }; })[0] : cur.items.filter(function (i) { return String(i.id) === String(M.hit.id); })[0]) : null, B = [];
    if (tabs) out.push(tabBar());
    var ph = function (g, t, back, right) { return el('header', { class: 'cmx-card syx-ph stx-ph' }, [btn('', { cls: 'ic', ic: 'right', aria: 'رجوع', on: back }), tl([g.ic, g.col], 44, true), el('h2', {}, [t]), right || null]); };
    if (it && it.wide) { B = [ph(cur, it.t, function () { leave(function () { M.close(); top(); }); }), body(it, M)]; }
    else if (!cur) B = [tools('ابحث في كل الإعدادات')].concat(S.q || S.f !== 'all' ? found() : [el('div', { class: 'syx-g' }, G.map(card))]);
    else B = [tabs || one ? null : ph(cur, cur.t, function () { goG(''); }, el('div', { class: 'stx-jump' }, [U.sel(cur.k, G.map(function (g) { return [g.k, g.t]; }), function (v) { goG(v); }, 'انتقل إلى')])), cur.note ? el('div', { class: 'cmx-note is-info stx-note' }, [ic('info', 18), el('span', {}, [cur.note])]) : null, cur.top ? cur.top() : null, cur.items.length > 5 ? tools('ابحث في «' + cur.t + '»') : null].concat(list(cur), [cur.foot ? cur.foot() : null]);
    out.push(el('div', { class: 'cmx-body' }, B)); return out; }
  rd();
  if (S.see) { S.see = false; requestAnimationFrame(function () { var n = R.isConnected ? R.querySelector('.stx-r.is-open, .stx-add') : null; if (!n) { if (R.querySelector('.stx-b.is-wide')) top(); return; } var t = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--tqn-top'), 10) || 70) + (tabs ? 150 : 90), r = n.getBoundingClientRect(); if (r.top < t || r.top > window.innerHeight * .55) window.scrollBy({ top: r.top - t, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); var f = n.querySelector('.stx-b input:not([type=checkbox]):not([disabled]), .stx-b textarea:not([disabled])'); if (f && window.innerWidth > 640) f.focus({ preventScroll: true }); }); }
  return R;
}
window.__setx = { center: center, leave: leave, clean: clean, dress: dress, state: SS };
})();
