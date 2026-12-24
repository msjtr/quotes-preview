/* ملفات العملاء (staff/next/): قائمة الملفات وصفحة الملف — cust-staff.js
 * الملف بيانات العميل وحدها (قرار المشرف العام 2026-12-24): بياناته ومستنداته وحساباته في صفحة واحدة بلا تبويبات. عقوده في «العقود»، وطلباته في «الطلبات»، وضماناته في «الضمانات»، وحوالاته في «صرف العملاء»، ومراسلاته في «مركز التواصل».
 * صفحة الشريك تُفتح من «الشركاء» وحدها (role). هنا العرض والترتيب فقط: البيانات من platform.js (admPfFilesPage · cfNew)، والحفظ بنماذج المنصة نفسها عبر o.mk. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname) && !window.__CF_SIM) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, num = U.num, ltr = U.ltr, tile = U.tile, ic = U.ic, pill = U.pill, IC = U.IC, DAY = 864e5;
IC.doc = IC.doc || 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'; IC.coin = IC.coin || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10M15 9.500c-.6-1-1.700-1.300-3-1.300-1.600 0-2.800.7-2.800 1.900 0 2.700 5.800 1.100 5.800 3.900 0 1.200-1.300 1.900-3 1.900-1.500 0-2.700-.5-3.200-1.500'; IC.idc = IC.idc || 'M3 5h18v14H3zM8.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.500 16c.5-1.800 5.500-1.800 6 0M15 10h3M15 14h3'; IC.pin = IC.pin || 'M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z';
IC.bank = IC.bank || 'M3 9l9-6 9 6M4 9h16M6 9v8M10 9v8M14 9v8M18 9v8M3 20h18'; IC.pact = IC.pact || 'M3 7l5-2 4 2 4-2 5 2v8l-3 1-5 4-6-4-4-1zM12 7l-3 4 2 2 3-3 5 5';
var LS = { st: '', q: '', acc: 'all', sort: 'new', size: '10', pg: 0 }, FS = {}, BAR = null;
function b(cls, on, kids, a) { return el('button', Object.assign({ type: 'button', class: cls, 'data-live-ok': '', onclick: on }, a || {}), kids); }
function money(v, big) { if (v === null || v === undefined || v === '') return el('b', { class: 'cf2-m' }, ['—']); var p = (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.'); return el('b', { class: 'cf2-m' + (big ? ' is-big' : '') }, [el('bdi', { dir: 'ltr' }, [p[0], el('i', {}, ['.' + p[1]])]), el('small', {}, ['ر.س'])]); }
function W(n, one, two, few, many) { n = Number(n) || 0; return n === 1 ? one : n === 2 ? two : num(n) + ' ' + (n >= 3 && n <= 10 ? few : many); }
function iso(t) { try { return t ? /^\d{4}-\d\d-\d\d$/.test(String(t)) ? String(t) : new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }) : ''; } catch (e) { return ''; } }
function fd(t, o) { var d = iso(t); if (!d) return '—'; return new Date(d + 'T12:00:00Z').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', Object.assign({ timeZone: 'UTC' }, o || { day: 'numeric', month: 'long', year: 'numeric' })); }
function gap(d) { return Math.round((Date.parse(iso(d) + 'T12:00:00Z') - Date.parse(iso(new Date()) + 'T12:00:00Z')) / DAY); }
function ini(n) { return (String(n || '؟').trim().replace(/^(ال)/, '') || '؟').charAt(0); }
function svg(cls, w, h, body) { var x = document.createElement('template'); x.innerHTML = '<svg class="' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + body + '</svg>'; return x.content.firstChild; }
function none(t, g, s) { return el('div', { class: 'cf2-no' }, [tile(g || 'check', 'slate', 58), el('b', {}, [t]), s ? el('small', {}, [s]) : null]); }
function top(n) { if (n) n.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }

/* ════════ قائمة الملفات ════════ */
/* حال الملف: ينتظر مراجعتنا أولًا، ثم من لم يوثَّق، ثم الموثّق، ثم الموقوف */
var SK = { wait: ['ينتظر التوثيق', '#DE8A17', '#FFD08A', 'ينتظر التوثيق'], none: ['غير موثّق', '#2F7FC1', '#A9D4F3', 'غير موثّق'], ok: ['موثّق', '#22955F', '#A2E2C2', 'موثّق'], stop: ['موقوف', '#77869B', '#CFD8E4', 'موقوف'] };
function stOf(r) { return r.fl && r.fl.dis ? 'stop' : r.v === 'approved' ? 'ok' : ['submitted', 'received', 'in_review'].indexOf(r.v) >= 0 ? 'wait' : 'none'; }
var VT = { ok: 'وُثّق في', wait: 'أرسل ملفه في' }, VN = { returned: 'أُعيد إليه للتعديل', rejected: 'رُفض توثيقه' };
/* درج الخزانة: يخرج إلى الأمام حين يُختار وتظهر ملفاته */
function drawer(c, c2, on) { var o = '<path d="M4 62h112v44a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="' + c + '"/>', i; for (i = 0; i < 4; i++) o += '<g class="fl"><path d="M' + (14 + i * 7) + ' ' + (44 - i * 0) + 'a4 4 0 0 1 4-4h18l5 6h' + (40 - 0) + 'a4 4 0 0 1 4 4v22H' + (14 + i * 7) + 'z" transform="translate(0 ' + (i * 5 - 14) + ')" fill="' + (i % 2 ? '#fff' : c2) + '" stroke="' + c + '" stroke-opacity=".35"/></g>'; o = '<g class="up">' + o.slice(o.indexOf('<g')) + '</g>' + '<path d="M4 56h112v50a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7z" fill="' + c + '"/><path d="M4 56h112v7H4z" fill="#fff" opacity=".28"/><rect x="38" y="72" width="44" height="15" rx="3" fill="#fff"/><path d="M46 79.500h28" stroke="' + c2 + '" stroke-width="4" stroke-linecap="round"/><path d="M47 95v3a5 5 0 0 0 5 5h16a5 5 0 0 0 5-5v-3" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'; return svg('dw' + (on ? ' is-on' : ''), 120, 116, o); }
function listHead(o, N) { var tool = function (g, t, f) { return b('cf2-tl', f, [ic(g, 25, 2)], { title: t, 'aria-label': t }); };
  return el('section', { class: 'cf2-cab' }, [el('header', {}, [el('div', {}, [el('b', {}, [num(o.rows.length)]), el('span', {}, ['ملف عميل'])]), el('div', { class: 'cf2-tls' }, [tool('refresh', 'تحديث', o.refetch), o.canSet ? b('cf2-set', o.set, [ic('gear', 25, 2), 'الإعدادات']) : null])]),
    el('div', { class: 'cf2-dws', role: 'group', 'aria-label': 'حال العملاء' }, Object.keys(SK).map(function (k) { var s = SK[k], on = LS.st === k; return b(on ? 'is-on' : '', function () { LS.st = on ? '' : k; LS.pg = 0; o.paint(); }, [drawer(s[1], s[2], on), el('span', {}, [el('strong', {}, [num(N[k] || 0)]), el('b', {}, [s[0]])])], { style: '--c:' + s[1], 'aria-pressed': on ? 'true' : 'false' }); }))]); }
function card(r, o) { var s = SK[r.s], dt = VT[r.s] && r.vat;
  return b('cf2-f', function () { o.open(r); }, [el('span', { class: 'tb' }, [s[3]]), el('span', { class: 'bd' }, [
    el('span', { class: 'hd' }, [el('i', { class: 'av' }, [ini(r.name)]), el('span', {}, [el('b', {}, [r.name || '—']), el('small', {}, [r.phone ? ltr(r.phone) : 'بلا جوال'])]), r.fl && r.fl.lock ? pill('مقفل', 'red') : null]),
    el('span', { class: 'mn' }, [el('span', {}, [el('small', {}, ['رقم العميل']), el('b', {}, [ltr(r.no || '—')])]), el('span', {}, [el('small', {}, [dt ? VT[r.s] : 'انضم في']), el('b', {}, [dt ? fd(r.vat) : r.at ? fd(r.at) : '—'])])]),
    VN[r.v] ? el('small', { class: 'nt' }, [VN[r.v]]) : null])], { style: '--c:' + s[1] + ';--l:' + s[2], 'data-u': r.id }); }
var ACC = [['all', 'كل الحسابات'], ['lock', 'مقفل'], ['pw', 'يلزمه تغيير كلمة المرور'], ['fail', 'محاولات فاشلة'], ['sess', 'متصل الآن'], ['f2a', 'تحقق ثنائي مفعّل'], ['multi', 'له أكثر من دور']];
var SORT = [['new', 'الأحدث انضمامًا'], ['old', 'الأقدم انضمامًا'], ['az', 'الاسم أبجديًا']];
function list(o) {
  var N = {}, root = el('div', { class: 'cmx cf2', dir: 'rtl' }), body = el('div', { class: 'cf2-ls' });
  o.rows.forEach(function (r) { r.s = stOf(r); N[r.s] = (N[r.s] || 0) + 1; });
  if (o.acc) { LS.acc = o.acc; }
  var draw = function () { var q = U.norm(LS.q), qd = q.replace(/\D/g, '').replace(/^(966|0)/, ''), L = o.rows.filter(function (r) { return (!LS.st || r.s === LS.st) && (LS.acc === 'all' || (r.fl && r.fl[LS.acc])) && (!q || U.norm([r.name, r.no, r.email].join(' ')).indexOf(q) >= 0 || (qd.length > 2 && String(r.phone || '').replace(/\D/g, '').indexOf(qd) >= 0)); });
    var nm = function (x, y) { return String(x.name || '').localeCompare(String(y.name || ''), 'ar'); }, at = function (x) { return String(x.at || ''); };
    L.sort({ az: nm, 'new': function (x, y) { return at(y).localeCompare(at(x)) || nm(x, y); }, old: function (x, y) { return at(x).localeCompare(at(y)) || nm(x, y); } }[LS.sort]);
    var sz = LS.size === 'all' ? L.length || 1 : Number(LS.size), pn = Math.max(1, Math.ceil(L.length / sz)); LS.pg = Math.min(LS.pg, pn - 1); var T = L.slice(LS.pg * sz, (LS.pg + 1) * sz), go = function (d) { return function () { LS.pg += d; draw(); root.scrollIntoView({ block: 'start' }); }; };
    body.replaceChildren.apply(body, [!o.ready ? el('div', { class: 'cf2-sk' }, [el('i'), el('i'), el('i'), el('i'), el('i'), el('i')]) : T.length ? el('div', { class: 'cf2-g' }, T.map(function (r) { return card(r, o); })) : none('لا ملف بهذا البحث', 'search'),
      L.length > 10 ? el('footer', { class: 'cf2-pg' }, [U.sel(LS.size, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']], function (x) { LS.size = x; LS.pg = 0; draw(); }, 'عدد الملفات'), el('span', {}, [num(LS.pg * sz + 1) + ' – ' + num(Math.min(L.length, (LS.pg + 1) * sz)) + ' من ' + num(L.length)]), el('div', {}, [U.btn('السابق', { disabled: !LS.pg, on: go(-1) }), U.btn('التالي', { disabled: LS.pg >= pn - 1, on: go(1) })])]) : null].filter(Boolean)); };
  var cn = function (k) { return o.rows.filter(function (r) { return k === 'all' || (r.fl && r.fl[k]); }).length; };
  var q = el('input', { type: 'search', class: 'cf2-q', placeholder: 'ابحث بالاسم أو الجوال أو رقم العميل', 'aria-label': 'بحث في الملفات', value: LS.q, oninput: function () { LS.q = q.value; LS.pg = 0; draw(); } });
  root.appendChild(listHead(o, N)); root.appendChild(el('div', { class: 'cf2-bar' }, [el('label', { class: 'cf2-qb' }, [ic('search', 25, 2), q]), U.sel(LS.acc, ACC.map(function (x) { return [x[0], x[1], num(cn(x[0]))]; }).filter(function (x) { return x[0] === 'all' || x[0] === LS.acc || x[2] !== '0'; }), function (x) { LS.acc = x; LS.pg = 0; o.setAcc && o.setAcc(x); o.paint(); }, 'حالة الحساب'), U.sel(LS.sort, SORT, function (x) { LS.sort = x; LS.pg = 0; o.paint(); }, 'الترتيب')])); root.appendChild(body); draw(); return root; }

/* ════════ صفحة الملف ════════ */
function fs(id) { return FS[id] || (FS[id] = { role: '' }); }
function box(t, g, tone, kids, side, cls) { return el('section', { class: 'cf2-c' + (cls ? ' ' + cls : '') }, [el('header', {}, [tile(g, tone, 44), el('h3', {}, [t]), side || null])].concat(kids)); }
function eng(n) { return n ? el('div', { class: 'cf2-en rqk-en' }, [].concat(n)) : null; }
/* بند يُفتح تحته نموذج المنصة نفسه */
function item(o, S, key, c, mkf) { var on = S.open === key; return el('li', { class: 'cf2-it' + (on ? ' is-on' : '') + (c.off ? ' is-off' : '') }, [b('h', function () { S.open = on ? '' : key; S.nw = ''; o.paint(); }, [tile(c.g, c.tone, 46), el('span', { class: 't' }, [el('b', {}, [c.t]), el('small', {}, [].concat(c.s))]), pill(c.st, c.sc), money(c.amt), ic(on ? 'up' : 'down', 25, 2.4)], { 'aria-expanded': on ? 'true' : 'false' }), on ? eng(mkf()) : null]); }
/* بياناته: بطاقة الهوية ثم مستنداته وحساباته */
var FG = [[/اسم/, 'user', 'sky'], [/جنسي/, 'flag', 'green'], [/ميلاد|تاريخ/, 'cal', 'saffron'], [/وثيقة|هوية|إقامة/, 'idc', 'violet'], [/جوال|هاتف/, 'phone', 'green'], [/بريد/, 'mail', 'sky'], [/مدينة|حي|شارع|عنوان|مبنى|رمز|منطقة|إضافي|وحدة/, 'pin', 'red']];
function fg(t) { return FG.filter(function (z) { return z[0].test(t); })[0] || [0, 'list', 'slate']; }
function val(v) { v = String(v); return /^\d{4}-\d\d-\d\d$/.test(v) ? fd(v) : /^[\d+\s@.\-A-Za-z_]+$/.test(v) ? ltr(v) : v; }
function tabPi(o) { var F = o.info; return [el('div', { class: 'cf2-2 is-pi' }, [el('div', {}, F.length ? F.map(function (s, i) { return box(s[0], i ? 'pin' : 'idc', i ? 'red' : 'sky', [el('dl', { class: 'cf2-kv' }, s[1].map(function (z) { var g = fg(z[0]); return el('div', {}, [tile(g[1], g[2], 36), el('span', {}, [el('dt', {}, [z[0]]), el('dd', {}, [val(z[1])])])]); }))]); }) : [none('لم يُدخل العميل بياناته بعد', 'user')]),
    el('div', {}, [box('المستندات', 'clip', 'saffron', [o.docs.length ? el('ul', { class: 'cf2-dc' }, o.docs.map(function (d) { return el('li', {}, [b('', d.open, [svg('pp', 60, 74, '<path d="M4 6a5 5 0 0 1 5-5h28l19 19v48a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#fff" stroke="#C5D2E8" stroke-width="2"/><path d="M37 1v14a5 5 0 0 0 5 5h14" fill="#E3EBF6" stroke="#C5D2E8" stroke-width="2"/><path d="M14 34h32M14 44h32M14 54h20" stroke="#A9BDD3" stroke-width="4" stroke-linecap="round"/>'), el('b', {}, [d.t]), el('small', {}, [d.at ? fd(d.at) : ''])])]); })) : el('p', { class: 'cf2-h' }, ['لا مستندات مرفوعة'])]),
      box('حساباته البنكية', 'bank', 'green', [eng(o.mk.bank())]), box('الحساب', 'user', 'navy', [el('dl', { class: 'cf2-kv is-1' }, [['البريد', o.email, 'mail', 'sky'], ['المصدر', o.src, 'flag', 'slate']].filter(function (z) { return z[1]; }).map(function (z) { return el('div', {}, [tile(z[2], z[3], 36), el('span', {}, [el('dt', {}, [z[0]]), el('dd', {}, [z[3] === 'saffron' || z[3] === 'slate' ? z[1] : ltr(z[1])])])]); })), el('div', { class: 'cf2-ad' }, [el('small', {}, ['مخاطبته في شهادة «تقدير ووفاء»']), eng(o.mk.addr())])])])])]; }
function file(o) {
  var S = fs(o.id), role = S.role && o.roles.filter(function (h) { return h.k === S.role; })[0], wait = S.role && !role, tel = String(o.phone || '').replace(/\D/g, '').replace(/^0/, '966'), root = el('div', { class: 'cmx cf2 is-file', dir: 'rtl', 'data-who': o.name });
  var fl = function (t, f, g) { return b('rqa-fl cf2-fl', f, [ic(g, 25, 2), t]); };
  root.appendChild(el('div', { class: 'rqx' }, [el('div', { class: 'rqe' }, [o.notes && !S.role ? el('div', { class: 'cf2-nt' }, [o.notes]) : null,
    el('header', { class: 'rqa-h cf2-hr is-one' }, [el('div', { class: 'cf2-h1' }, [b('rqa-bk', S.role ? o.backPar : o.back, [ic('right', 20, 2.6)], { 'aria-label': S.role ? 'رجوع إلى الشركاء' : 'رجوع إلى الملفات' }), el('i', { class: 'cf2-av', 'aria-hidden': 'true' }, [ini(o.name)]), el('div', { class: 'cf2-id' }, [el('h2', {}, [o.name || '—']), el('p', {}, S.role ? [pill('شريك', 'sky')] : [pill(o.st[0], o.st[1]), pill(o.ver[0], o.ver[1])]), el('ul', {}, [['الجوال', o.phone ? ltr(o.phone) : '—'], ['رقم العميل', ltr(o.no || '—')], ['عميل منذ', o.at ? fd(o.at, { month: 'long', year: 'numeric' }) : '—']].map(function (z) { return el('li', {}, [el('small', {}, [z[0]]), el('b', {}, [z[1]])]); }))]),
      el('div', { class: 'cf2-ac' }, [tel ? el('a', { class: 'rqa-fl cf2-fl', href: 'tel:+' + tel }, [ic('phone', 25, 2), 'اتصال']) : null, fl('تحديث', o.refetch, 'refresh')])])]),
    el('div', { class: 'cf2-w' }, role ? [el('div', { class: 'cf2-role' }, [].concat(role.render(o.id, o.paint) || none('جارٍ التحميل', 'clock')))] : wait ? [none('جارٍ تحميل صفحة الشريك', 'clock')] : tabPi(o))])]));
  return root; }
/* صفحة الشريك لا تبقى بعد مغادرتها */ document.addEventListener('tq-key', function (e) { if (['cu-pf-file', 'cu-file', 'cs-customer'].indexOf(e.detail) < 0) Object.keys(FS).forEach(function (k) { FS[k].role = ''; }); });
window.__tqCust = { kit: { b: b, money: money, fd: fd, iso: iso, ini: ini, svg: svg, none: none, box: box, eng: eng, item: item } /* guar-staff.js */, W: W, list: list, file: file, role: function (id, r) { fs(id).role = r || ''; }, ls: LS };
})();
