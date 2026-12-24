/* الرئيسية — المشرف العام (staff/next/) — تصميم جديد كامل، بلا أي بناء على الرئيسية السابقة (tqnHome).
 * رأس مرسوم بمؤشر حلقي ← ثماني محطات ثابتة، وما تختاره يتغيّر تحتها في المكان نفسه ← نبض المال ← آخر الأحداث.
 * البيانات من platform.js (tqnHomeCtx) ومن دوال القراءة القائمة: admin_par_summary · team_home · sec_center_home · /admin/api/crq — بلا هجرة ولا كتابة.
 * الرئيسية للاطلاع والوصول: لا إجراء مالي ولا إرسال من هنا، كل زر يفتح مكانه الوحيد. ما لم يُقرأ بعد يظهر «—» ولا يُعرض صفرًا. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname) && !window.__CMX_SIM) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, tile = U.tile, ic = U.ic, num = U.num, ltr = U.ltr, IC = U.IC, NS = 'http://www.w3.org/2000/svg', DAY = 864e5;
IC.bank = IC.bank || 'M3 10l9-6 9 6H3zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18'; IC.coin = IC.coin || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10M15 9.500c-.6-1-1.700-1.300-3-1.300-1.600 0-2.800.7-2.800 1.900 0 2.700 5.800 1.100 5.800 3.900 0 1.200-1.300 1.900-3 1.900-1.500 0-2.700-.5-3.200-1.500';
IC.pact = 'M3 7l5-2 4 2 4-2 5 2v8l-3 1-5 4-4-2-3-3-3-1zM12 7l-3 4 2 1 3-2 4 5'; IC.idc = IC.idc || 'M3 5h18v14H3zM8.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.500 16c.5-1.800 5.500-1.800 6 0M15 10h3M15 14h3'; IC.sun = 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M5.600 18.400l1.500-1.500M16.900 7.100l1.500-1.500'; IC.sliders = 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z';

var LSK = 'tqn.hq.v1', ST = { sec: '', day: 0, span: 14, more: 6, cz: false, seen: false }, X = {}, C = null, ROOT = null, SV = ls();
function ls() { try { return JSON.parse(localStorage.getItem(LSK) || '{}') || {}; } catch (e) { return {}; } }
function keep() { try { localStorage.setItem(LSK, JSON.stringify(SV)); } catch (e) { void e; } }
function s(tag, a, kids) { var n = document.createElementNS(NS, tag); Object.keys(a || {}).forEach(function (k) { if (a[k] != null) n.setAttribute(k, a[k]); }); (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); }); return n; }
function b(cls, on, kids, a) { return el('button', Object.assign({ type: 'button', class: cls, 'data-live-ok': '', onclick: on }, a || {}), kids); }
function go(k) { return function () { C.go(k); }; }
function cash(v, big) { if (v == null) return el('b', { class: 'hq-m' }, ['—']); if (SV.hide) return el('b', { class: 'hq-m', 'aria-label': 'المبلغ مخفي' }, ['••••']);
  var p = (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.'); return el('b', { class: 'hq-m' + (big ? ' is-big' : '') }, [el('bdi', { dir: 'ltr' }, [p[0], el('i', {}, ['.' + p[1]])]), el('small', {}, ['ر.س'])]); }
function n0(v) { return v == null ? '—' : num(v); }
function short(n) { var p = String(n || '').trim().split(/\s+/).filter(Boolean); return p.length > 2 ? p[0] + ' ' + p[p.length - 1] : p.join(' '); }
function pc(a, t) { return t > 0 ? Math.round(a / t * 100) : null; }
function iso(t) { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); } catch (e) { return ''; } }
function plus(d, n) { return new Date(Date.parse(d + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10); }
function gap(a, z) { return Math.round((Date.parse(z + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / DAY); }
function fd(d, o) { return new Date(d + 'T12:00:00Z').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', Object.assign({ timeZone: 'UTC' }, o)); }
function hour() { try { return Number(new Date().toLocaleString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', hour12: false })); } catch (e) { return new Date().getHours(); } }
function W(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : num(n) + ' ' + (n >= 3 && n <= 10 ? few : many); }
function ago(t) { var m = Math.round((Date.now() - Number(t)) / 6e4); if (m < 1) return 'الآن'; if (m < 60) return 'قبل ' + num(m) + ' د'; if (iso(t) === C.today) return 'قبل ' + num(Math.round(m / 60)) + ' س'; var d = gap(iso(t), C.today); return d <= 1 ? 'أمس' : d === 2 ? 'قبل يومين' : d < 7 ? 'قبل ' + num(d) + ' أيام' : fd(iso(t), { day: 'numeric', month: 'long' }); }

/* ════════ قراءات الأقسام الأخرى — مرة كل خمس دقائق ════════ */
function read(k, f) { var x = X[k] || (X[k] = { at: 0 }); if (x.busy || Date.now() - x.at < 3e5) return; x.busy = true; Promise.resolve().then(f).then(function (j) { x.v = j; x.err = false; }, function () { x.err = true; }).then(function () { x.busy = false; x.at = Date.now(); paint(); }); }
function val(k) { return X[k] && X[k].v || null; }
function reads() {
  if (C.can.par) read('par', function () { return C.rpc('admin_par_summary', {}); });
  read('team', function () { return C.rpc('team_home', {}); });
  read('sec', function () { return C.rpc('sec_center_home', {}); });
  ['defer', 'merge'].forEach(function (k) { read('crq-' + k, function () { return C.get('/admin/api/crq?kind=' + k); }); });
}
/* طلبات التأجيل والتوحيد: من عليه الدور — بالقاعدة نفسها في قسم «الطلبات» */
function crq(k) { var j = val('crq-' + k); return j ? (j.rows || []).filter(function (r) { return !C.test(r.user_id); }) : null; }
function crqUs(r) { return r.state === 'done' || r.state === 'closed' ? false : r.exec_error ? true : !(r.state === 'consent' || r.state === 'sign' || (r.wait && !r.back)); }

/* ════════ المحطات ════════ */
var SEC = [['now', 'ينتظرك', 'bell', 'saffron'], ['req', 'الطلبات', 'list', 'violet'], ['cu', 'العملاء', 'users', 'teal'], ['fin', 'المالية', 'coin', 'green'], ['par', 'الشركاء', 'pact', 'navy'], ['team', 'الفريق', 'idc', 'sky'], ['comm', 'التواصل', 'chat', 'red'], ['sec', 'الأمان', 'shield', 'slate']];
function secOf(t) { if (/تذاكر|تذكر|مراسل|شكو/.test(t)) return 'comm'; if (/توثيق|تحديث الملف|انضمام/.test(t)) return 'cu'; if (/إيصال|تحويل|استرداد|متأخرة السداد/.test(t)) return 'fin'; return 'req'; }
var LOOK = [[/تجاوزت/, 'clock', 'red', 'الرد'], [/تذاكر|تذكر|مراسل/, 'chat', 'red', 'الرد'], [/تحديث الملف/, 'edit', 'sky', 'مراجعة'], [/توثيق/, 'shield', 'teal', 'مراجعة'], [/انضمام/, 'user', 'teal', 'قبول'], [/إيصال/, 'bank', 'green', 'اعتماد'], [/استرداد/, 'refresh', 'saffron', 'مراجعة'], [/متجر/, 'bag', 'saffron', 'فتح'], [/التنفيذ|للإنهاء|الإدارة/, 'check', 'green', 'تنفيذ'], [/أسعار/, 'coin', 'saffron', 'مراجعة'], [/./, 'list', 'violet', 'القرار']];
function look(t) { return LOOK.filter(function (x) { return x[0].test(t); })[0]; }
/* البند: قسمه · عنوانه · عدده · تفصيله · أهو عاجل · فتحه · mine المسند إليّ وdup ما هو جزء من بند آخر — لا يُجمعان في العدد */
function items() {
  var L = C.IN.map(function (a) { var t = String(a[1]), k = look(t), sub = String(a[2] || ''), mine = /^مسند إليك/.test(sub);
    return { s: secOf(t), t: t, n: typeof a[5] === 'number' ? a[5] : null, sub: sub.replace(/^مسند إليك( · )?/, '').replace(/^[\d,]+\s*\S+\s*(·\s*)?/, '').trim(), hot: a[3] === 'danger', go: a[4], g: k[1], c: k[2], act: k[3], mine: mine, dup: mine || /تجاوزت/.test(t) }; });
  var add = function (sec, t, n, g, c, act, fn) { if (n > 0) L.push({ s: sec, t: t, n: n, sub: '', g: g, c: c, act: act, go: fn }); };
  [['defer', 'طلبات تأجيل دفعة', 'clock'], ['merge', 'طلبات توحيد العقود', 'layers']].forEach(function (k) { var R = crq(k[0]); if (R) add('req', k[1], R.filter(crqUs).length, k[2], 'violet', 'القرار', go('cu-crq-' + k[0])); });
  var p = val('par'); if (p) { add('par', 'طلبات إيداع من الشركاء', Number(p.deposits_pending) || 0, 'dl', 'green', 'مراجعة', go('par-dep')); add('par', 'طلبات سحب من الشركاء', Number(p.withdrawals_pending) || 0, 'uplo', 'saffron', 'مراجعة', go('par-wd')); }
  var h = val('team'); if (h) { var f = function (A, q) { return (A || []).filter(q).length; };
    add('team', 'عقود موظفين بانتظار اعتمادك', f(h.ctrs, function (c) { return c.status === 'employee_approved'; }), 'file', 'sky', 'اعتماد', go('team-hub'));
    add('team', 'ملاحظات موظفين على عقودهم', f(h.ctrs, function (c) { return c.status === 'employee_review' && c.vst === 'needs_changes'; }), 'edit', 'saffron', 'مراجعة', go('team-hub'));
    add('team', 'تكليفات سُلّمت للمراجعة', f(h.asgs, function (a) { return a.status === 'delivered' || a.status === 'in_review'; }), 'clip', 'violet', 'مراجعة', go('team-hub'));
    ['emp', 'mkt'].forEach(function (k) { add('team', k === 'mkt' ? 'عمولات مسوّقين جاهزة للاعتماد' : 'عمولات موظفين جاهزة للاعتماد', f(h.due, function (d) { return d.kind === k && d.ready && !d.self; }), 'coin', 'green', 'اعتماد', go(k === 'mkt' ? 'team-mkt' : 'team-hub')); }); }
  var q = val('sec'); if (q) add('sec', 'حسابات مقفلة', Number(q.locked) || 0, 'lock', 'red', 'فتح', go('cu-secc'));
  return L.sort(function (a, z) { return (z.hot ? 1 : 0) - (a.hot ? 1 : 0) || (a.mine ? 1 : 0) - (z.mine ? 1 : 0); }); }
function total(L, k) { return L.reduce(function (n, x) { return n + (x.dup || (k && k !== 'now' && x.s !== k) ? 0 : x.n || 0); }, 0); }

/* ════════ الرأس: مشهد مرسوم يتبع وقت اليوم + المؤشر الحلقي ════════ */
function sky(h) { var P = h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night';
  var g = s('svg', { class: 'hq-sky is-' + P, viewBox: '0 0 1200 320', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true' });
  if (P === 'night') [[90, 50], [190, 110], [300, 40], [420, 88], [540, 34], [655, 120], [760, 54], [880, 96], [985, 38], [1100, 84], [250, 160], [830, 158]].forEach(function (p, i) { g.appendChild(s('circle', { cx: p[0], cy: p[1], r: i % 3 ? 1.5 : 2.4, class: 'st' })); });
  g.appendChild(s('circle', { cx: 610, cy: P === 'dawn' || P === 'dusk' ? 178 : 82, r: 78, class: 'gl' })); g.appendChild(s('circle', { cx: 610, cy: P === 'dawn' || P === 'dusk' ? 178 : 82, r: 34, class: 'or' })); if (P === 'night') g.appendChild(s('circle', { cx: 625, cy: 73, r: 30, class: 'ct' }));
  [['m1', 'M0 238 L110 176 L190 206 L300 128 L372 178 L450 148 L560 214 L668 156 L760 204 L880 118 L968 182 L1060 146 L1200 216 V320 H0Z'], ['m2', 'M0 268 L150 214 L260 250 L396 188 L520 252 L640 216 L790 262 L930 196 L1040 246 L1200 206 V320 H0Z'], ['m3', 'M0 292 C160 252 300 300 470 276 S760 246 900 282 S1110 300 1200 268 V320 H0Z']].forEach(function (m) { g.appendChild(s('path', { class: m[0], d: m[1] })); });
  return g; }
function rings(L) {
  var T = C.tickets, tk = T ? T.filter(function (t) { return t.open; }) : null, open = openAll();
  return [['التزام السداد', C.fin ? C.fin.comp : null, '#5EE0A0', 'fin'], ['الرد في موعده', tk ? (tk.length ? pc(tk.filter(function (t) { return !t.late; }).length, tk.length) : 100) : null, '#63E2E0', 'comm'], ['معاملات مسندة', open ? (open.length ? pc(open.filter(function (x) { return x.who; }).length, open.length) : 100) : null, '#FFD27A', 'team']]; }
function gauge(R, n, wait) {
  var g = s('svg', { class: 'hq-ring', viewBox: '0 0 220 220', role: 'img', 'aria-label': R.map(function (r) { return r[0] + ' ' + (r[1] == null ? 'غير محمّل' : r[1] + '٪'); }).join('، ') });
  R.forEach(function (r, i) { var q = 98 - i * 17, L = 2 * Math.PI * q, v = Math.max(0, Math.min(100, r[1] || 0)); g.appendChild(s('circle', { cx: 110, cy: 110, r: q, class: 'tr' })); if (r[1]) g.appendChild(s('circle', { cx: 110, cy: 110, r: q, class: 'vl', stroke: r[2], 'stroke-dasharray': (L * v / 100).toFixed(1) + ' ' + L.toFixed(1), transform: 'rotate(-90 110 110)', style: '--l:' + L.toFixed(0) })); });
  g.appendChild(s('text', { x: 110, y: 116, class: 'nb' + (n > 999 ? ' is-l' : '') }, [wait && !n ? '…' : num(n)])); g.appendChild(s('text', { x: 110, y: 140, class: 'lb' }, ['ينتظرك'])); return g; }
function hero(L) { var h = hour(), n = total(L), R = rings(L), hi = h < 5 ? 'مساء الخير' : h < 12 ? 'صباح الخير' : h < 18 ? 'طاب يومك' : 'مساء الخير', hj = ''; try { hj = new Date().toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { hj = ''; }
  var tool = function (g, t, on, act) { return b('hq-tl' + (on ? ' is-on' : ''), act, [ic(g, 25, 2)], { title: t, 'aria-label': t, 'aria-pressed': on == null ? null : String(!!on) }); };
  return el('section', { class: 'hq-hero' }, [sky(h), el('div', { class: 'hq-hero-b' }, [
    el('div', { class: 'hq-who' }, [el('p', {}, [hi]), el('h1', {}, [short(C.name) || 'المشرف العام']), el('div', { class: 'hq-dt' }, [el('span', {}, [fd(C.today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })]), hj ? el('span', {}, [/هـ/.test(hj) ? hj : hj + ' هـ']) : null]),
      el('div', { class: 'hq-tls' }, [tool(SV.hide ? 'eyex' : 'eye', SV.hide ? 'إظهار المبالغ' : 'إخفاء المبالغ', SV.hide, function () { SV.hide = !SV.hide; keep(); paint(); }), tool('refresh', 'تحديث الأرقام', null, function () { Object.keys(X).forEach(function (k) { X[k].at = 0; }); reads(); C.fresh(); }), tool('sliders', 'تخصيص الرئيسية', ST.cz, function () { ST.cz = !ST.cz; paint(); })])]),
    el('div', { class: 'hq-gz' }, [gauge(R, n, !C.ready), el('div', { class: 'hq-lg' }, R.map(function (r) { return b('hq-lg-i', function () { pick(r[3]); }, [el('i', { style: 'background:' + r[2] }), el('span', {}, [r[0]]), el('b', {}, [r[1] == null ? '—' : num(r[1]) + '٪'])]); }))])])]); }

/* ════════ رسوم المحطات ════════ */
function fig(t, v, g, c, fn) { return (fn ? b : function (k, f, x) { return el('div', { class: k }, x); })('hq-fg', fn, [tile(g, c, 38), el('span', {}, [el('small', {}, [t]), v && v.nodeType ? v : el('b', {}, [typeof v === 'string' ? v : n0(v)])])]); }
function figs(L) { return el('div', { class: 'hq-fgs' }, L.filter(Boolean)); }
function vis(t, kids) { return el('figure', { class: 'hq-vs' }, [el('figcaption', {}, [t])].concat(kids)); }
function sk() { return el('div', { class: 'hq-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')]); }
function none(t) { return el('div', { class: 'hq-no' }, [tile('check', 'green', 46, true), el('b', {}, [t])]); }
function donut(P, mid) { var T = P.reduce(function (a, x) { return a + x[1]; }, 0), L = 2 * Math.PI * 70, at = 0, g = s('svg', { class: 'hq-dn', viewBox: '0 0 180 180', role: 'img', 'aria-label': P.map(function (x) { return x[0] + ' ' + x[1]; }).join('، ') }, [s('circle', { cx: 90, cy: 90, r: 70, class: 'tr' })]);
  P.forEach(function (x) { if (!x[1]) return; var d = x[1] / T * L; g.appendChild(s('circle', { cx: 90, cy: 90, r: 70, class: 'sl', stroke: x[2], 'stroke-dasharray': Math.max(1, d - 3).toFixed(1) + ' ' + L.toFixed(1), 'stroke-dashoffset': (-at).toFixed(1), transform: 'rotate(-90 90 90)' })); at += d; });
  g.appendChild(s('text', { x: 90, y: 94, class: 'nb' }, [num(T)])); g.appendChild(s('text', { x: 90, y: 115, class: 'lb' }, [mid]));
  return el('div', { class: 'hq-dnw' }, [g, el('ul', {}, P.map(function (x) { return el('li', {}, [el('i', { style: 'background:' + x[2] }), el('span', {}, [x[0]]), el('b', {}, [num(x[1])])]); }))]); }
function hbars(R) { var mx = Math.max.apply(null, R.map(function (r) { return r.v; }).concat([1])); return el('ul', { class: 'hq-hb' }, R.map(function (r) { return el('li', {}, [(r.go ? b : function (k, f, x) { return el('div', { class: k }, x); })('hq-hb-r', r.go, [el('span', { class: 'av' }, [String(r.t).charAt(0)]), el('span', { class: 'tx' }, [el('b', {}, [r.t]), r.s ? el('small', {}, [r.s]) : null, el('i', {}, [el('em', { style: 'width:' + (r.v ? Math.max(4, Math.round(r.v / mx * 100)) : 0) + '%' })])]), r.r])]); })); }
function cols(A, unit) { var mx = Math.max.apply(null, A.map(function (x) { return x[1]; }).concat([1])); return el('div', { class: 'hq-cl', style: 'grid-template-columns:repeat(' + A.length + ',minmax(0,1fr))' }, A.map(function (x) { return el('div', { class: x[2] ? 'is-on' : '', title: x[0] + ' — ' + x[1] + ' ' + unit }, [el('b', {}, [x[3] != null ? x[3] : num(x[1])]), el('i', { style: '--h:' + (x[1] / mx).toFixed(3) }), el('small', {}, [x[0]])]); })); }

/* حصيلة اليوم */
function todayFigs() { var d = C.today, n = function (A, k) { return A ? A.filter(function (x) { return x[k] && iso(x[k]) === d; }).length : null; }, f = C.fin;
  return vis('حصيلة اليوم', [figs([f ? fig('وصل اليوم', cash(f.rec.reduce(function (a, r) { return a + (r.at === d ? r.amt : 0); }, 0)), 'dl', 'green', go('fin-cin')) : null, f ? fig('يُستحق اليوم', cash(f.due.reduce(function (a, r) { return a + (r.d === 0 ? r.amt : 0); }, 0)), 'cal', 'saffron', go('fin-due')) : null, fig('طلبات جديدة', n(C.sra, 'created_at'), 'list', 'violet', go('cu-svc')), fig('عملاء جدد', n(C.clients, 'at'), 'user', 'teal', go('cu-new'))])]); }
function openAll() { if (!C.sra || !C.ver) return null; return C.sra.filter(function (x) { return x.status === 'submitted' || x.status === 'in_review'; }).map(function (x) { return { who: x.assigned_to }; }).concat(C.ver.map(function (v) { return { who: v.assigned_to }; })); }
var STG = [['new', 'جديدة', 'tray', 'saffron'], ['rev', 'قيد المراجعة', 'eye', 'sky'], ['exe', 'للتنفيذ', 'rocket', 'violet'], ['done', 'نُفّذت', 'check', 'green']];
function stage(x) { return x.status === 'submitted' ? 'new' : x.status === 'in_review' ? 'rev' : x.status === 'approved' && !x.executed_at ? 'exe' : x.executed_at && gap(iso(x.executed_at), C.today) <= 30 ? 'done' : ''; }
var VIEW = {
  now: function (L) { var H = {}; L.forEach(function (x) { if (!x.dup) H[x.s] = (H[x.s] || 0) + (x.n || 0); }); var P = SEC.filter(function (x) { return H[x[0]]; }).map(function (x) { return [x[1], H[x[0]], TC[x[3]]]; }); return [todayFigs(), vis('أين يتركز العمل', [P.length ? donut(P, 'بندًا') : C.ready ? none('كل شيء منجز') : sk()])]; },
  req: function () { if (!C.sra) return [sk()]; var N = {}; C.sra.forEach(function (x) { var k = stage(x); if (k) N[k] = (N[k] || 0) + 1; });
    return [vis('خط سير طلبات الخدمات', [el('ol', { class: 'hq-ln' }, STG.map(function (x) { var on = ST.stg === x[0]; return el('li', {}, [b(on ? 'is-on' : '', function () { ST.stg = on ? '' : x[0]; paint(); }, [tile(x[2], x[3], 50, true), el('b', {}, [num(N[x[0]] || 0)]), el('small', {}, [x[1]])], { 'aria-expanded': String(on) })]); }))]), ST.stg ? stgList() : null]; },
  cu: function () { if (!C.clients) return [sk()]; var A = [], w = C.today; for (var i = 7; i >= 0; i--) { var z = plus(w, -i * 7), a = plus(z, -7); A.push([i ? fd(plus(a, 1), { day: 'numeric', month: 'numeric' }) : 'هذا الأسبوع', C.clients.filter(function (c) { var d = c.at ? iso(c.at) : ''; return d > a && d <= z; }).length, !i]); } A[7][0] = 'الآن';
    return [figs([fig('كل العملاء', C.clients.length, 'users', 'teal', go('cu-list')), fig('حساب نشط', C.clients.filter(function (c) { return c.status === 'active'; }).length, 'check', 'green', go('cu-list'))]), vis('تسجيلات آخر ثمانية أسابيع', [cols(A, 'عميل')])]; },
  fin: function () { var f = C.fin; if (!f) return [sk()]; var k = f.ct, late = f.due.filter(function (r) { return r.d < 0; }), G = {}; late.forEach(function (r) { var g = G[r.cid || r.name] || (G[r.cid || r.name] = { t: short(r.name), v: 0, d: 0, no: r.no }); g.v += r.amt; if (-r.d > g.d) { g.d = -r.d; g.no = r.no; } });
    var T = Object.keys(G).map(function (x) { return G[x]; }).sort(function (a, z) { return z.v - a.v; });
    return [figs([fig('المتأخر والمتعثر', cash(late.reduce(function (a, r) { return a + r.amt; }, 0)), 'alert', 'red', go('fin-due')), fig('عملاء عليهم متأخر', T.length, 'users', 'saffron', go('fin-due'))]),
      vis('حالة العقود', [donut([['منتظمة', k.act || 0, '#22A86B'], ['متأخرة', k.late || 0, '#F0962A'], ['متعثرة', k.def || 0, '#EB5A45'], ['مكتملة', (k.done || 0) + (k.merged || 0), '#2E8FD0'], ['للمراجعة', k.clrem || 0, '#7C8899']].filter(function (x) { return x[1]; }), 'عقدًا')]),
      T.length ? vis('أعلى المتأخرات', [hbars(T.slice(0, 4).map(function (g) { return { t: g.t, s: 'أشد تأخر ' + W(g.d, 'يوم', 'يومان', 'أيام', 'يومًا'), v: g.v, r: cash(g.v), go: function () { C.pay(g.no); } }; }))]) : null]; },
  par: function () { var p = val('par'); if (!p) return [X.par && X.par.err ? bad('par') : sk()]; var o = p.opps || {}, c = p.contracts || {}, m = C.today.slice(0, 7), M = (p.months || []).filter(function (x) { return x.m >= m; }).slice(0, 6);
    return [figs([fig('الشركاء', p.partners, 'users', 'navy', go('par-list')), fig('مشاركات سارية', (c.active || 0) + (c.extended || 0), 'pact', 'violet', go('par-ctr')), fig('رأس المال القائم', cash(p.invested), 'layers', 'teal', go('par-ctr')), p.finance_visible ? fig('أرصدة المحافظ', cash(p.balances), 'coin', 'green', go('par-ov')) : null]),
      M.length ? vis('أرباح الشركاء القادمة', [cols(M.map(function (x) { var v = Number(x.profit) || 0; return [fd(x.m + '-15', { month: 'long' }), v, x.m === m, SV.hide ? '••' : v >= 1e4 ? (Math.round(v / 100) / 10) + 'k' : num(Math.round(v))]; }), 'ر.س')]) : null]; },
  team: function () { var A = C.staff(); if (!A || !C.sra || !C.ver) return [sk()]; var w = A.map(function (p) { var sr = C.sra.filter(function (x) { return (x.status === 'submitted' || x.status === 'in_review') && x.assigned_to === p.id; }).length, v = C.ver.filter(function (x) { return x.assigned_to === p.id; }).length, t = (C.desk || []).filter(function (r) { return r.assignee_id === p.id && ['new', 'review', 'processing', 'waiting_customer', 'waiting_other'].indexOf(r.status) >= 0; }).length;
      return { t: short(p.name) || 'موظف', s: [sr ? num(sr) + ' طلب' : '', v ? num(v) + ' توثيق' : '', t ? num(t) + ' مراسلة' : ''].filter(Boolean).join(' · ') || 'لا مهام مفتوحة', v: sr + v + t, r: el('b', { class: 'hq-hb-n' }, [num(sr + v + t)]) }; }).sort(function (a, z) { return z.v - a.v; }), un = openAll().filter(function (x) { return !x.who; }).length, h = val('team');
    return [figs([fig('غير مسند لأحد', un, 'assign', un ? 'red' : 'green', go('cu-svc')), h ? fig('تكليفات جارية', (h.asgs || []).filter(function (a) { return ['accepted', 'in_progress', 'returned', 'awaiting_accept'].indexOf(a.status) >= 0; }).length, 'clip', 'violet', go('team-hub')) : null]), vis('حمل العمل الآن', [w.length ? hbars(w.slice(0, 6)) : none('لا موظفين في قائمة الإسناد')])]; },
  comm: function () { var T = C.tickets; if (!T) return [sk()]; var n = function (k) { return T.filter(function (t) { return t.st === k; }).length; }, op = T.filter(function (t) { return t.open; });
    return [figs([fig('شكاوى مفتوحة', op.filter(function (t) { return t.kind === 'شكوى'; }).length, 'alert', 'red', go('cs-tickets')), fig('تجاوزت موعد الرد', op.filter(function (t) { return t.late; }).length, 'clock', 'saffron', go('cs-tickets'))]), vis('التذاكر والمراسلات', [T.length ? donut([['بانتظار الرد', n('warn'), '#F0962A'], ['قيد المعالجة', n('info'), '#2E8FD0'], ['تم الرد', n('ok'), '#22A86B'], ['مغلقة', n(''), '#7C8899']].filter(function (x) { return x[1]; }), 'تذكرة') : none('لا تذاكر')])]; },
  sec: function () { var q = val('sec'); if (!q) return [X.sec && X.sec.err ? bad('sec') : sk()]; return [figs([fig('محاولات دخول فاشلة اليوم', q.failed, 'userx', q.failed ? 'saffron' : 'green', go('cu-secc')), fig('دخول يحتاج انتباهًا هذا الأسبوع', q.risk, 'alert', q.risk ? 'red' : 'green', go('cu-secc')), fig('جلسات مفتوحة', q.sessions, 'mob', 'sky', go('cu-secc')), fig('حسابات موقوفة', q.off, 'lock', 'slate', go('cu-secc'))])]; }
};
var TC = { teal: '#0AA5AD', navy: '#4A6FC4', saffron: '#F0962A', sky: '#2E8FD0', green: '#22A86B', red: '#EB5A45', violet: '#7559F0', slate: '#7C8899' };
function bad(k) { return el('div', { class: 'hq-no' }, [tile('alert', 'red', 46, true), el('b', {}, ['تعذّرت قراءة هذا القسم']), U.btn('إعادة المحاولة', { ic: 'refresh', on: function () { X[k].at = 0; reads(); paint(); } })]); }
function stgList() { var R = C.sra.filter(function (x) { return stage(x) === ST.stg; }).sort(function (a, z) { return new Date(z.created_at) - new Date(a.created_at); }); return el('div', { class: 'hq-pl' }, R.length ? R.slice(0, 5).map(function (x) { return b('hq-ev', function () { C.sr(x.id); }, [tile('list', STG.filter(function (y) { return y[0] === ST.stg; })[0][3], 32), el('span', {}, [el('b', {}, [C.kind(x)]), el('small', {}, [short(C.nm(x.user_id)) || 'عميل'])]), el('time', {}, [ago(new Date(x.created_at))])]); }).concat(R.length > 5 ? [b('hq-all', go('cu-svc'), ['كل الطلبات (' + num(R.length) + ')'])] : []) : [none('لا طلبات في هذه المرحلة')]); }
/* اختصارات المحطة: صفحاتها التي تُفتح كثيرًا — لا إجراء من هنا */
var SHORT = { req: [['cu-elig', 'الأهلية', 'shield'], ['cu-crq-defer', 'التأجيل', 'clock'], ['cu-quote', 'عرض مبدئي', 'coin'], ['cu-inbox', 'المتجر', 'bag'], ['cu-docs-pc', 'العقود', 'file']], cu: [['cu-list', 'الملفات', 'idc'], ['cu-new', 'الحسابات', 'user'], ['cu-mem', 'العضويات', 'star']], fin: [['fin-due', 'التحصيل', 'cal'], ['fin-cin', 'تحويلات العملاء', 'bank'], ['fin-xfer', 'Paymob', 'mob'], ['fin-out', 'صرف العملاء', 'uplo'], ['cu-admx-rp', 'التقارير', 'chart']], par: [['par-opp', 'الفرص', 'bag'], ['par-ctr', 'المشاركات', 'pact'], ['par-profit', 'صرف الأرباح', 'coin'], ['par-rep', 'التقارير', 'chart']], team: [['team-hub', 'الموظفون', 'idc'], ['team-mkt', 'المسوّقون', 'mega']], comm: [['comm-hub', 'مركز التواصل', 'chat']], sec: [['cu-secc', 'مركز الأمان', 'shield'], ['sys', 'الإعدادات', 'gear']] };
SHORT.now = [['sv-new', 'طلب لعميل', 'plus'], ['comm-send', 'رسالة لعميل', 'send'], ['cu-docs-tl', 'خطاب رسمي', 'mail']];
function rowOf(x) { return el('li', { class: x.hot ? 'is-hot' : '' }, [b('hq-tk', x.go, [tile(x.g, x.c, 44, true), el('span', { class: 'tx' }, [el('b', {}, [x.t]), x.hot || x.sub || x.mine ? el('small', {}, [[x.hot ? 'عاجل' : '', x.mine ? 'مسند إليك' : '', x.sub].filter(Boolean).join(' · ')]) : null]), el('span', { class: 'n' }, [n0(x.n)]), el('span', { class: 'go' }, [x.act, ic('left', 12, 3)])])]); }
function pick(k) { ST.sec = k; ST.stg = ''; ST.all = false; paint(); var n = ROOT && ROOT.querySelector('.hq-st'); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: 'start' }); }
function stations(L) { return el('div', { class: 'hq-st', role: 'tablist', 'aria-label': 'أقسام المنصة' }, SEC.map(function (x) { var n = total(L, x[0]), on = ST.sec === x[0], hot = L.some(function (i) { return i.hot && (x[0] === 'now' || i.s === x[0]); });
  return b('hq-s' + (on ? ' is-on' : ''), function () { pick(x[0]); }, [el('span', { class: 'ic' }, [tile(x[2], x[3], 58, true), n ? el('i', { class: hot ? 'is-hot' : '' }, [num(n)]) : null]), el('b', {}, [x[1]])], { role: 'tab', id: 'hq-t-' + x[0], 'aria-selected': String(on), 'aria-controls': 'hq-pn' }); })); }
function panel(L) { var k = ST.sec, S0 = SEC.filter(function (x) { return x[0] === k; })[0], R = L.filter(function (x) { return k === 'now' || x.s === k; }), Q = (SHORT[k] || []).filter(function (q) { return C.has(q[0]); });
  return el('section', { class: 'hq-pn', id: 'hq-pn', role: 'tabpanel', 'aria-labelledby': 'hq-t-' + k, style: '--tc:' + TC[S0[3]] }, [
    el('div', { class: 'hq-pn-a' }, [el('h2', {}, [k === 'now' ? 'ما ينتظر قرارك' : 'ينتظر في ' + S0[1]]), R.length ? el('ul', { class: 'hq-tks' }, (ST.all ? R : R.slice(0, 6)).map(rowOf)) : C.ready ? none('لا شيء معلّق') : sk(), R.length > 6 ? b('hq-all', function () { ST.all = !ST.all; paint(); }, [ST.all ? 'عرض أقل' : 'عرض الكل (' + num(R.length) + ')'], { 'aria-expanded': String(!!ST.all) }) : null,
      Q.length ? el('nav', { class: 'hq-q', 'aria-label': 'وصول سريع' }, Q.map(function (q) { return b('hq-q-i', go(q[0]), [tile(q[2], S0[3], 40), el('span', {}, [q[1]])]); })) : null]),
    el('div', { class: 'hq-pn-b' }, VIEW[k](L).filter(Boolean))]); }

/* ════════ نبض المال: ما وصل قبل اليوم وما يُستحق بعده على خط واحد ════════ */
function pulse() { var f = C.fin; if (!f) return el('section', { class: 'hq-cd hq-pu' }, [el('h2', {}, ['نبض المال']), sk()]);
  var N = ST.span, D = [], i; for (i = -N; i <= N; i++) D.push({ i: i, d: plus(C.today, i), a: 0, z: 0, L: [] }); var at = {}; D.forEach(function (x) { at[x.d] = x; });
  f.rec.forEach(function (r) { var x = at[r.at]; if (x && x.i <= 0) { x.a += r.amt; x.L.push({ r: r, in: 1 }); } }); f.due.forEach(function (r) { var x = at[plus(C.today, r.d)]; if (x && x.i >= 0) { x.z += r.amt; x.L.push({ r: r }); } });
  if (Math.abs(ST.day) > N) ST.day = 0; var cur = D[ST.day + N], mx = Math.max.apply(null, D.map(function (x) { return x.a + x.z; }).concat([1])), sum = function (k) { return D.reduce(function (a, x) { return a + x[k]; }, 0); };
  var mv = function (n) { return function () { ST.day = Math.max(-N, Math.min(N, ST.day + n)); ST.pm = false; paint(); }; };
  var L = ST.pm ? cur.L : cur.L.slice(0, 4);
  return el('section', { class: 'hq-cd hq-pu' }, [el('header', {}, [el('h2', {}, ['نبض المال']), el('div', { class: 'cmx-seg', role: 'group', 'aria-label': 'المدة' }, [[14, 'أسبوعان'], [30, 'شهر']].map(function (x) { return b(N === x[0] ? 'is-on' : '', function () { ST.span = x[0]; paint(); }, [x[1]], { 'aria-pressed': String(N === x[0]) }); }))]),
    el('div', { class: 'hq-pu-s' }, [el('div', { class: 'in' }, [el('small', {}, ['وصل']), cash(sum('a'), true)]), el('div', { class: 'out' }, [el('small', {}, ['يُستحق']), cash(sum('z'), true)])]),
    el('div', { class: 'hq-pu-c', style: 'grid-template-columns:repeat(' + D.length + ',minmax(0,1fr))' }, D.map(function (x) { return b((x.i === ST.day ? 'is-on' : '') + (x.i ? '' : ' is-t'), function () { ST.day = x.i; ST.pm = false; paint(); }, [el('span', {}, [x.z ? el('i', { class: 'z', style: 'height:' + Math.max(4, x.z / mx * 100) + '%' }) : null, x.a ? el('i', { class: 'a', style: 'height:' + Math.max(4, x.a / mx * 100) + '%' }) : null])], { 'aria-label': fd(x.d, { weekday: 'long', day: 'numeric', month: 'long' }) + ' — ' + W(x.L.length, 'عملية', 'عمليتان', 'عمليات', 'عملية'), 'aria-pressed': String(x.i === ST.day) }); })),
    el('div', { class: 'hq-pu-x', 'aria-hidden': 'true' }, [el('span', {}, [fd(D[0].d, { day: 'numeric', month: 'long' })]), el('b', {}, ['اليوم']), el('span', {}, [fd(D[2 * N].d, { day: 'numeric', month: 'long' })])]),
    el('div', { class: 'hq-pu-d' }, [el('div', { class: 'hd' }, [b('ar', mv(-1), [ic('right', 12, 3)], { 'aria-label': 'اليوم السابق', disabled: ST.day <= -N ? true : null }), el('b', {}, [ST.day ? fd(cur.d, { weekday: 'long', day: 'numeric', month: 'long' }) : 'اليوم']), b('ar', mv(1), [ic('left', 12, 3)], { 'aria-label': 'اليوم التالي', disabled: ST.day >= N ? true : null })]),
      L.length ? el('div', { class: 'hq-pl' }, L.map(function (x) { return b('hq-ev', function () { if (x.in) C.go('fin-cin'); else C.pay(x.r.no); }, [tile(x.in ? 'dl' : 'cal', x.in ? 'green' : 'saffron', 32), el('span', {}, [el('b', {}, [short(x.r.name) || 'عميل']), el('small', {}, [x.in ? 'وصل' : 'يُستحق'])]), cash(x.r.amt)]); }).concat(cur.L.length > 4 && !ST.pm ? [b('hq-all', function () { ST.pm = true; paint(); }, ['عرض الكل (' + num(cur.L.length) + ')'])] : [])) : el('p', { class: 'hq-e' }, ['لا حركة في هذا اليوم'])])]); }

/* ════════ آخر الأحداث ════════ */
function events() { var A = [], ok = function (k) { return function (x) { return !C.test(x[k]); }; }; /* حسابات التجربة لا تظهر */ if (C.sra) C.sra.filter(ok('user_id')).forEach(function (x) { var w = short(C.nm(x.user_id)) || 'عميل', f = function () { C.sr(x.id); }; A.push([x.created_at, 'tray', 'saffron', C.kind(x) + ' — طلب جديد', w, f]); if (x.decided_at && (x.status === 'approved' || x.status === 'rejected')) A.push([x.decided_at, x.status === 'rejected' ? 'x' : 'check', x.status === 'rejected' ? 'red' : 'green', C.kind(x) + (x.status === 'rejected' ? ' — رُفض' : ' — اعتُمد'), w, f]); if (x.executed_at) A.push([x.executed_at, 'rocket', 'violet', C.kind(x) + ' — نُفّذ', w, f]); });
  (C.transfers || []).filter(ok('user_id')).forEach(function (t) { A.push([t.created_at, 'bank', 'green', 'إيصال تحويل من عميل', short(C.nm(t.user_id)) || 'عميل', go('cu-trin')]); }); (C.ver || []).filter(ok('user_id')).forEach(function (v) { if (v.submitted_at) A.push([v.submitted_at, 'shield', 'teal', 'طلب توثيق ملف', short(C.nm(v.user_id)) || 'عميل', go('cu-pf-ver')]); }); (C.clients || []).filter(ok('id')).forEach(function (c) { if (c.at) A.push([c.at, 'user', 'sky', 'عميل جديد', short(c.name), function () { C.file(c.id, c.name); }]); });
  A = A.map(function (a) { a[0] = new Date(a[0]); return a; }).filter(function (a) { return a[0].getTime() <= Date.now() + 6e4; }).sort(function (a, z) { return z[0] - a[0]; });
  var out = [], day = ''; A.slice(0, ST.more).forEach(function (a) { var d = iso(a[0]); if (d !== day) { day = d; out.push(el('h3', {}, [d === C.today ? 'اليوم' : d === plus(C.today, -1) ? 'أمس' : fd(d, { weekday: 'long', day: 'numeric', month: 'long' })])); }
    var fresh = C.since && a[0].getTime() > C.since; out.push(b('hq-ev', a[5], [tile(a[1], a[2], 32), el('span', {}, [el('b', {}, [a[3]]), el('small', {}, [a[4]])]), fresh ? el('em', {}, ['جديد']) : null, el('time', {}, [ago(a[0])])])); });
  return el('section', { class: 'hq-cd hq-fe' }, [el('header', {}, [el('h2', {}, ['آخر الأحداث'])]), out.length ? el('div', { class: 'hq-pl' }, out) : C.ready ? none('لا أحداث بعد') : sk(), A.length > ST.more ? b('hq-all', function () { ST.more += 8; paint(); }, ['المزيد']) : ST.more > 6 ? b('hq-all', function () { ST.more = 6; paint(); }, ['عرض أقل']) : null]); }
function custom() { var sw = function (k, t, g, c) { var on = !SV[k]; return b('hq-cz-i' + (on ? ' is-on' : ''), function () { SV[k] = on; keep(); paint(); }, [tile(g, c, 38), el('b', {}, [t]), el('i')], { role: 'switch', 'aria-checked': String(on) }); };
  return el('section', { class: 'hq-cd hq-cz' }, [el('header', {}, [el('h2', {}, ['تخصيص الرئيسية']), U.btn('تم', { cls: 'pri', on: function () { ST.cz = false; paint(); } })]), el('div', { class: 'hq-cz-g' }, [sw('noPulse', 'نبض المال', 'trend', 'green'), sw('noFeed', 'آخر الأحداث', 'hist', 'sky'), el('div', { class: 'hq-cz-i' }, [tile('bell', 'saffron', 38), el('b', {}, ['تفتح أولًا على']), U.sel(SV.first || 'now', SEC.map(function (x) { return [x[0], x[1]]; }), function (v) { SV.first = v; keep(); paint(); }, 'المحطة الأولى')])])]); }

function paint() {
  if (!ROOT || !C) return; var act = document.activeElement, id = act && ROOT.contains(act) ? act.id : '', L = items();
  var low = [SV.noPulse || !C.can.fin ? null : pulse(), SV.noFeed ? null : events()].filter(Boolean);
  ROOT.replaceChildren.apply(ROOT, [hero(L), ST.cz ? custom() : null, stations(L), panel(L), low.length ? el('div', { class: 'hq-low is-' + low.length }, low) : null].filter(Boolean));
  if (id) { var n = document.getElementById(id); if (n) n.focus({ preventScroll: true }); }
  if (!ST.seen) { ST.seen = true; ROOT.classList.add('is-first'); setTimeout(function () { if (ROOT) ROOT.classList.remove('is-first'); }, 1400); } }
window.__tqHome = function (ctx) { C = ctx; if (!ST.sec) ST.sec = SEC.some(function (x) { return x[0] === SV.first; }) ? SV.first : 'now';
  /* «جديد»: ما بعد زيارتك السابقة — وإعادة التحميل خلال عشر دقائق ليست زيارة جديدة */
  if (ST.since == null) { var now = Date.now(), last = Number(SV.last) || 0; ST.since = last && now - last < 6e5 ? Number(SV.prev) || 0 : last; SV.prev = ST.since; } SV.last = Date.now(); keep(); C.since = ST.since;
  if (!ROOT) ROOT = el('div', { class: 'cmx hq tqn-home', dir: 'rtl' }); paint(); reads(); return ROOT; };
})();
