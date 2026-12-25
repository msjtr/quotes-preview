/* stf_657 — «عرض سعر مبدئي» (الطلبات والعقود ← عرض سعر مبدئي) — صفحة الفريق.
 * وحدة مستقلة كـ crq-staff.js: المنصة تعطي مكان الصفحة ورأسها ورمز الجلسة، والخادم (/admin/api/pq/*) والقاعدة يفرضان كل قاعدة.
 * القائمة (بطاقات الملخص هي الفلتر) ← صفحة الطلب (الطلب · عرض السعر · النتيجة المبدئية · السجل) ← مركز الإعدادات الخاص بها.
 * الرسائل من قوالب الكتالوج المعتمدة فقط (تُختار في الإعدادات ويُغيَّر متغيرها) — لا تُنشأ قوالب. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var KEY = 'cu-quote', TITLE = 'عرض سعر مبدئي', PICON = ['currency-circle-dollar', 'teal'], UP = 'cu';
/* الأيقونات من مكتبة المنصة نفسها (__PGL) والبلاطة ثلاثية الأبعاد بطبقاتها من __tqTile — بلا رسوم خاصة */
var TONEK = { teal: 'teal', blue: 'blue', green: 'green', amber: 'saffron', red: 'red', purple: 'violet', navy: 'navy', gray: 'slate', pink: 'pink',
  'k-yellow': 'k-yellow', 'k-blue': 'k-blue', 'k-purple': 'k-purple', 'k-green': 'k-green', 'k-grey': 'slate', 'k-teal': 'k-teal', 'k-red': 'k-red', 'k-orange': 'k-orange', 'k-char': 'graphite' };
function svgOf(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
var ICA = { 'arrow-counter-clockwise': 'arrows-clockwise', 'shopping-cart': 'storefront', calculator: 'receipt', eye: 'file-text', 'link-simple': 'paper-plane-tilt', 'whatsapp-logo': 'chat-circle-dots', minus: 'x', tray: 'mailbox' }; /* أسماء غير موجودة في مكتبة المنصة ← أقرب أيقونة موجودة (كانت تظهر فارغة) */
function icn(g) { var G = window.__PGL || {}; return G[g] ? g : G[ICA[g]] ? ICA[g] : g; }
function ui(g, sz) { g = icn(g); var d = (window.__PGL || {})[g] || (window.__PGL || {}).list; return d ? svgOf('<svg class="t2-ui-ic" width="' + (sz || 16) + '" height="' + (sz || 16) + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>') : null; }
function tile(g, tone, lg) { g = icn(g); var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, TONEK[tone] || tone || 'teal') : ''; return el('span', { class: 'egl-kpi-ic' + (lg ? ' is-lg' : ''), 'aria-hidden': 'true' }, [h ? svgOf(h) : ui(g, 22)]); }
function btn(label, o) { o = o || {}; return el('button', { type: 'button', class: 'eg9-btn' + (o.cls ? ' ' + o.cls : ''), disabled: o.disabled ? true : null, 'data-live-ok': '', 'aria-label': o.aria || null, onclick: o.on || null }, [o.ic ? ui(o.ic, 16) : null, label]); }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function (c) { if (c === null || c === undefined || c === false) return; n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return n;
}
function money(x) { return (Math.round((Number(x) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س'; }
function at(t) { if (!t) return '—'; try { return new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(t); } }
function ltr(t) { return el('bdi', { dir: 'ltr', text: String(t == null ? '' : t) }); }
function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
var r2 = function (n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; };
function addMonths(s, k) { var a = String(s).split('-').map(Number); var t = new Date(Date.UTC(a[0], a[1] - 1 + k, 1)); var last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(a[2], last)); return t.toISOString().slice(0, 10); }
/* الحسبة نفسها في الخادم (pqapi.calc) = نظام حسبة «طلبات التحقق من الأهلية» (eqLocal · eqReadyAmt · eqClientLines · eqPlan) — هنا للمعاينة الحيّة، والمحفوظ ما يحسبه الخادم */
var EQ_SVC = 'الرسوم الإدارية والخدمة';
function readyAmt(f, val) { var v = Number(f.value) || 0, st = Number(f.step) || 0; return f.kind === 'pct' ? r2(val * v / 100) : f.kind === 'fixed' ? r2(v) : f.kind === 'step' && st > 0 ? r2(Math.floor(val / st + 1e-9) * v) : 0; }
function ruleTxt(f) { return f.kind === 'step' && Number(f.step) > 0 ? 'كل ' + Number(f.step).toLocaleString('en-US') + ' ر.س = ' + Number(f.value).toLocaleString('en-US') + ' ر.س' : f.kind === 'pct' ? Number(f.value) + '٪ من قيمة المنتج' : f.kind === 'fixed' ? 'مبلغ ثابت' : 'يُكتب مبلغه'; }
function rulesOf(cfg) { return (cfg.fees || []).filter(function (f) { return f && f.active !== false; }).map(function (f) { return { k: f.k, name: f.name, kind: f.kind, value: Number(f.value) || 0, step: Number(f.step) || 0, taxable: f.taxable !== false }; }); }
function calc(cfg, q) {
  q = q || {};
  var lines = (q.lines || []).map(function (l) { var u = r2(Math.max(0, Number(l.unit) || 0)), n = Math.max(1, Math.min(999, Math.floor(Number(l.qty) || 1))); return { name: l.name || '', sku: l.sku || '', unit: u, qty: n, amt: r2(u * n) }; });
  var n = Math.max(1, Math.floor(Number(q.n) || 1)), first = q.first || addMonths(new Date().toISOString().slice(0, 10), 1);
  var value = r2(lines.reduce(function (a, l) { return a + l.amt; }, 0)), pvat = q.pvat !== false, rate = cfg.vat && cfg.vat.on ? (Number(cfg.vat.rate) || 0) / 100 : 0, RD = rulesOf(cfg);
  var src = Array.isArray(q.items) ? q.items : RD.filter(function (r) { return r.kind !== 'manual' && readyAmt(r, value) > 0; }).map(function (r) { return { id: r.k, man: false }; });
  var seen = {}, items = [];
  src.forEach(function (it) { var id = it.id; if (!id || seen[id]) return; seen[id] = 1; var r = RD.filter(function (y) { return y.k === id; })[0], auto = r && r.kind !== 'manual';
    if (!r && !/^c_\d{1,3}$/.test(id)) return; var c0 = auto ? readyAmt(r, value) : null, man = !auto || it.man === true;
    items.push({ id: id, t: r ? r.name : String(it.t || ''), cfg: !!r, kind: r ? r.kind : 'custom', rule: r ? ruleTxt(r) : '', calc: c0, man: man && auto, amt: r2(Math.max(0, man ? Number(it.amt) || 0 : c0)), vat: it.vat === undefined ? (r ? r.taxable : true) : it.vat !== false }); });
  var hide = (q.hide || []).filter(function (k) { return seen[k]; }), svc = String(q.svc_label || '').trim().length >= 2 ? String(q.svc_label).trim() : EQ_SVC;
  var L = items.filter(function (i) { return i.amt > 0 && (i.cfg || i.t.trim().length >= 2); });
  var fees = r2(L.reduce(function (a, i) { return a + i.amt; }, 0)), taxB = L.reduce(function (a, i) { return a + (i.vat ? i.amt : 0); }, 0);
  var vat = r2(((pvat ? value : 0) + taxB) * rate), total = r2(value + fees + vat);
  var cl = [], g = { id: 'svc', t: svc, amt: 0, tax: 0, merged: true, k: 0 };
  L.forEach(function (i) { if (hide.indexOf(i.id) < 0) { cl.push({ id: i.id, t: i.t, amt: i.amt, vat: i.vat, tax: i.vat ? r2(i.amt * rate) : 0 }); return; } g.k++; g.amt = r2(g.amt + i.amt); if (i.vat) g.tax = r2(g.tax + i.amt * rate); });
  if (g.k) cl.push(g);
  var each = Math.floor(total / n * 100) / 100, plan = [], acc = 0;
  for (var i = 0; i < n; i++) { var a2 = i === n - 1 ? r2(total - acc) : each; acc = r2(acc + a2); plan.push({ no: i + 1, due: addMonths(first, i), amount: a2 }); }
  var pm = q.pm === 'man' ? 'man' : 'eq', pins = {}, planErr = '';
  if (pm === 'man') { Object.keys(q.pins || {}).forEach(function (k) { var ii = Math.floor(Number(k)), a = r2(Number(q.pins[k]) || 0); if (ii >= 1 && ii <= n && a > 0) pins[ii] = a; });
    var S0 = r2(Object.keys(pins).reduce(function (a, k) { return a + pins[k]; }, 0)), free = []; for (var j = 1; j <= n; j++) if (!pins[j]) free.push(j);
    var rem = r2(total - S0), amt = Object.assign({}, pins);
    if (!free.length) { if (Math.abs(rem) > 0.004) planErr = 'مجموع الدفعات ' + nn(S0) + ' ولا يساوي الإجمالي ' + nn(total) + ' — الفرق ' + nn(rem) + '. ألغِ تثبيت دفعة ليُوزَّع عليها الباقي.'; }
    else if (rem < 0.01 * free.length) planErr = 'المثبّت ' + nn(S0) + ' يتجاوز الإجمالي ' + nn(total) + ' أو لا يترك للدفعات الأخرى شيئًا.';
    else { var e2 = Math.floor(rem / free.length * 100) / 100; free.forEach(function (ii, jj) { amt[ii] = jj === free.length - 1 ? r2(rem - e2 * (free.length - 1)) : e2; }); }
    if (!planErr) plan = plan.map(function (p) { return { no: p.no, due: p.due, amount: r2(amt[p.no] || 0), pin: !!pins[p.no] }; }); }
  return { lines: lines, value: value, pvat: pvat, pv: pvat ? r2(value * rate) : 0, items: items, L: L, hide: hide, svc_label: svc, cl: cl, fees: fees, sub: r2(value + fees), vat: vat, vat_rate: rate * 100, total: total, n: n, first: first, plan: plan, pm: pm, pins: pins, planErr: planErr, planSum: r2(plan.reduce(function (a, p) { return a + p.amount; }, 0)), per: plan[0].amount, last: plan[n - 1].due, lastAmt: plan[n - 1].amount, qty: lines.reduce(function (a, l) { return a + l.qty; }, 0) || 1 };
}
async function api(method, path, body) {
  var t = await window.__teraApp.token();
  var r = await fetch(path, { method: method, cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + t, Accept: 'application/json' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  var j = null; try { j = await r.json(); } catch (e) { j = null; }
  if (!r.ok || !j || j.ok === false) { var er = new Error((j && j.message) || 'تعذّر تنفيذ الإجراء.'); er.code = j && j.error; throw er; }
  return j;
}

/* مسار الطلب — ست مراحل بألوانها (نفس مسار بطاقات طلبات الأهلية: egl-trk) */
var S6 = [['إرسال الرابط', 'paper-plane-tilt', 'saffron'], ['تعبئة العميل', 'note-pencil', 'blue'], ['المراجعة', 'magnifying-glass', 'violet'], ['العرض والنتيجة', 'receipt', 'teal'], ['رد العميل', 'chat-circle-dots', 'pink'], ['حساب / أهلية', 'identification-badge', 'green']];
var HEX = { saffron: '#F0A12B', blue: '#3B74E8', violet: '#7559F0', teal: '#0FA3A8', pink: '#E0508C', green: '#22A86B', red: '#EB5A45', slate: '#7C8899' };
var CUR = { sent: 1, filled: 2, offered: 4, approved: 5 };
var TONE_ST = { sent: 'saffron', filled: 'blue', offered: 'violet', approved: 'green', done: 'green', noelig: 'red', declined: 'red', expired: 'slate', cancelled: 'slate' };
var NEXT = { sent: 'العميل يعبّئ بياناته من الرابط', filled: 'راجع البيانات وجهّز عرض السعر والنتيجة', offered: 'بانتظار رد العميل على العرض', approved: 'العميل يسجّل حسابه ويقدّم طلب الأهلية', done: 'انتقل إلى طلبات التحقق من الأهلية', noelig: 'أُبلغ العميل بالنتيجة — اكتمل', declined: 'اعتذر العميل — اكتمل', expired: 'انتهت المدة دون إكمال', cancelled: 'أُلغي الطلب' };
var WORK = { gov_civil: 'موظف مدني', gov_military: 'موظف عسكري', company: 'موظف قطاع خاص', investor: 'مستثمر', retired: 'متقاعد', housewife: 'ربة منزل', student: 'طالب' };
var INCOME = { salary: 'راتب', assets_investments: 'أصول / استثمارات', student_reward: 'مكافأة طلاب', citizen_account: 'حساب المواطن', social_security: 'الضمان' };
var SUSP = { traffic_violations: 'مخالفات مرورية', financial_claims: 'مطالبات مالية' };
var FLD = [['city', 'المدينة'], ['salaryStart', 'تاريخ نزول الراتب'], ['expenses', 'المصروفات الشهرية الشخصية'], ['add', 'قسم «مصدر دخل إضافي»'], ['susp', 'قسم «إيقاف الخدمات»'], ['qMore', 'تفاصيل إضافية (المنتج)'], ['amt', 'المبلغ المطلوب'], ['payDate', 'تاريخ سداد أول دفعة'], ['recv', 'طريقة الاستلام'], ['ref', 'قسم «كيف عرفت عنا»']];
var REF = { search_engine: 'محرك بحث', whatsapp: 'واتساب', social_media: 'مواقع التواصل الاجتماعي', ad: 'إعلان', friend_referral: 'صديق أو أحد المعارف', employee: 'عن طريق موظفنا', marketer: 'عن طريق مسوقنا', other: 'أخرى' };
var RECV = { ship: 'شحن إلى عنواني', pickup: 'استلام من مقر المنصة', proxy: 'استلام بالتوكيل (وكيل)', sellproxy: 'توكيل بالبيع لطرف ثالث نيابة عنكم', digital: 'تسليم إلكتروني (للمنتجات الرقمية)' };
var OINM = { bank: 'تحويل بنكي', cash: 'نقدًا', wallet: 'محفظة إلكترونية', cheque: 'شيك' };
var KIND_T = { fixed: 'مبلغ ثابت', step: 'لكل شريحة', pct: 'نسبة من القيمة', manual: 'يدوي في كل عرض' };
var MSG_T = { link: ['إرسال الرابط', true], submitted: ['عند تقديم العميل طلبه', false], received: ['عند بدء الفريق الدراسة', false], offer: ['إرسال العرض', true], noelig: ['نتيجة «غير مؤهَّل»', false], declined: ['تأكيد الاعتذار', false] };

function tile3(g, c) { g = icn(g); var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, TONEK[c] || c) : ''; return h ? svgOf(h) : ui(g, 16); }
function rowsVar(n) { var a = Math.ceil(n / 2), b = Math.max(1, n - a); return '--egc:' + (2 * a * b) + ';--eg1:' + (2 * b) + ';--eg2:' + (2 * a) + ';--egt:' + (a * b); }
function stageSts(r) {
  var st = r.st, stop = -1;
  if (st === 'done') return S6.map(function () { return 'is-ok'; });
  if (st === 'noelig') stop = 3; else if (st === 'declined') stop = 4; else if (st === 'expired' || st === 'cancelled') stop = r.offered_at ? 4 : r.filled_at ? 2 : 1;
  var cur = CUR[st];
  return S6.map(function (_, i) { return stop >= 0 ? (i < stop ? 'is-ok' : i === stop ? 'is-stop' : 'is-todo') : (i < cur ? 'is-ok' : i === cur ? 'is-now' : 'is-todo'); });
}
function stageNote(r, i, s) {
  if (s === 'is-todo') return ''; if (s === 'is-now') return 'الآن';
  if (s === 'is-stop') return r.st === 'noelig' ? 'غير مؤهَّل' : r.st === 'declined' ? 'اعتذر' : r.st === 'expired' ? 'انتهت المدة' : 'أُلغي';
  var t = [r.at, r.filled_at, r.offered_at || r.filled_at, r.offered_at, r.responded_at, r.responded_at][i]; return t ? at(t) : '';
}
function trk(r) {
  var sts = stageSts(r), done = r.st === 'done', dead = sts.indexOf('is-stop') >= 0;
  return el('div', { class: 'egl-trk8 egl-trk7' + (done ? ' is-done' : dead ? ' is-dead' : ''), role: 'list', style: rowsVar(S6.length), 'aria-label': 'مراحل الطلب' }, S6.map(function (t, i) {
    var s = sts[i], cn = s === 'is-stop' ? 'red' : done ? 'green' : s === 'is-todo' || (dead && s === 'is-ok') ? 'slate' : t[2], nt = stageNote(r, i, s);
    return el('div', { class: 'egl-stp ' + s + (i >= Math.ceil(S6.length / 2) ? ' is-r2' : ''), role: 'listitem', style: '--sc:' + HEX[cn], title: t[0] + (nt ? ' — ' + nt : '') }, [
      el('span', { class: 'egl-stp-h' }, [el('span', { class: 'egl-stp-ic', 'aria-hidden': 'true' }, [tile3(s === 'is-stop' ? 'x-circle' : t[1], cn)]), el('span', { class: 'egl-stp-t' }, [el('span', { class: 'egl-stp-n', text: t[0] })])]),
      el('span', { class: 'egl-stp-bar' }), nt ? el('span', { class: 'egl-stp-st' + (s === 'is-ok' ? ' is-ok' : ''), text: nt }) : null]);
  }));
}
/* ── «متابعة العرض»: ما فعله العميل بعد إرسال العرض، ومدة الرابط المتبقية ── */
function durTxt(ms) { var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
  var pl = function (n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; };
  var D = function (n) { return pl(n, 'يوم', 'يومين', 'أيام', 'يومًا'); }, H = function (n) { return pl(n, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'); }, M = function (n) { return pl(n, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'); };
  if (d > 0) return D(d) + (h ? ' و' + H(h) : ''); if (h > 0) return H(h) + (mi ? ' و' + M(mi) : ''); return M(Math.max(1, mi)); }
function agoTxt(t) { var ms = Date.now() - Date.parse(t); if (!(ms >= 0)) return ''; return ms < 60000 ? 'الآن' : 'قبل ' + durTxt(ms); }
function cdOf(T) { if (!T || !T.exp) return null; var end = Date.parse(T.exp), st = Date.parse(T.sent_at), left = end - Date.now(), tot = Math.max(1, end - st);
  if (T.dec) return { t: T.dec === 'accept' ? 'وافق العميل' : 'اعتذر العميل', c: T.dec === 'accept' ? 'green' : 'red', p: 0, done: true };
  if (T.expired || left <= 0) return { t: 'انتهى الرابط', c: 'slate', p: 0, done: true };
  var h = left / 3600e3; return { t: 'ينتهي الرابط بعد ' + durTxt(left), s: 'بعد ' + durTxt(left), c: h <= 3 ? 'red' : h <= 12 ? 'orange' : 'green', p: Math.max(2, Math.min(100, left / tot * 100)) }; }
function waTxt(w) { if (!w) return null; return { read: ['قرأ الرسالة', 'is-ok'], delivered: ['وصلته الرسالة', 'is-ok'], sent: ['أُرسلت الرسالة', ''], failed: ['لم تصل الرسالة', 'is-bad'] }[w.st] || [w.ok ? 'أُرسلت الرسالة' : 'لم تصل الرسالة', w.ok ? '' : 'is-bad']; }
function trackCard(x) {
  var T = x.track; if (!T) return null;
  var cd = cdOf(T), wt = waTxt(T.wa), dead = T.dec === 'decline' || (!T.dec && cd && cd.done), seen = T.seen_at || T.ver_at; /* بعد التحقق تُفتح صفحة العرض مباشرة */
  var S5 = [['أُرسل العرض', 'paper-plane-tilt', 'saffron', T.sent_at, at(T.sent_at)],
    ['الرسالة', 'chat-circle-dots', 'blue', T.wa && (T.wa.st === 'read' || T.wa.st === 'delivered') ? T.wa.at : null, wt ? wt[0] + (T.wa && T.wa.at && (T.wa.st === 'read' || T.wa.st === 'delivered') ? ' · ' + at(T.wa.at) : '') : (T.email && T.email.ok ? 'وصلت بالبريد' : '')],
    ['دخل وتحقق', 'shield-check', 'violet', T.ver_at, T.ver_at ? at(T.ver_at) : ''],
    ['اطّلع على العرض', 'file-text', 'teal', seen, seen ? at(seen) : ''],
    ['قراره', 'seal-check', 'green', T.dec ? T.dec_at || T.sent_at : null, T.dec === 'accept' ? 'وافق · ' + at(T.dec_at) : T.dec === 'decline' ? 'اعتذر' + (T.reason ? ': ' + T.reason : '') : '']];
  /* الخطوة: منجزة إن وُجد وقتها، والأولى غير المنجزة «الآن» — وعند الاعتذار أو انتهاء الرابط تتوقف */
  var firstOpen = -1; S5.forEach(function (z, i) { if (firstOpen < 0 && !z[3]) firstOpen = i; });
  var sts = S5.map(function (z, i) { if (T.dec === 'decline' && i === 4) return 'is-stop'; if (T.dec && i < 4) return 'is-ok'; if (z[3] || (i === 1 && T.wa && T.wa.st === 'sent')) return 'is-ok'; if (i === firstOpen) return dead ? 'is-stop' : 'is-now'; return 'is-todo'; });
  var trkEl = el('div', { class: 'egl-trk8 egl-trk7' + (T.dec === 'accept' ? ' is-done' : dead ? ' is-dead' : ''), role: 'list', style: rowsVar(S5.length), 'aria-label': 'ما فعله العميل' }, S5.map(function (z, i) {
    var s0 = sts[i], cn = s0 === 'is-stop' ? 'red' : s0 === 'is-todo' ? 'slate' : z[2], nt = s0 === 'is-now' ? 'متوقف هنا' : s0 === 'is-stop' ? (T.dec === 'decline' ? z[4] : 'توقف قبل انتهاء الرابط') : z[4];
    return el('div', { class: 'egl-stp ' + s0 + (i >= Math.ceil(S5.length / 2) ? ' is-r2' : ''), role: 'listitem', style: '--sc:' + HEX[cn], title: z[0] + (nt ? ' — ' + nt : '') }, [
      el('span', { class: 'egl-stp-h' }, [el('span', { class: 'egl-stp-ic', 'aria-hidden': 'true' }, [tile3(s0 === 'is-stop' ? 'x-circle' : z[1], cn)]), el('span', { class: 'egl-stp-t' }, [el('span', { class: 'egl-stp-n', text: z[0] })])]),
      el('span', { class: 'egl-stp-bar' }), nt ? el('span', { class: 'egl-stp-st' + (s0 === 'is-ok' ? ' is-ok' : ''), text: nt }) : null]); }));
  var cdTxt = el('b', { text: cd ? cd.t : '' }), bar = el('span', { class: 'pq-cd-bar' }, [el('i', { style: 'width:' + (cd ? cd.p : 0) + '%' })]);
  var box = el('section', { class: 'egl-card pq-trk2 is-' + (cd ? cd.c : 'slate') }, [
    el('div', { class: 'pq-trk2-h' }, [tile('clock-countdown', cd ? ({ green: 'green', orange: 'amber', red: 'red', slate: 'gray' })[cd.c] : 'gray'), el('div', { class: 'pq-trk2-t' }, [el('b', { text: 'متابعة العرض' }), el('small', {}, ['أُرسل ', ltr(at(T.sent_at)), T.exp ? ' · ينتهي ' : '', T.exp ? ltr(at(T.exp)) : ''])]),
      el('div', { class: 'pq-cd' }, [cdTxt, cd && !cd.done ? bar : null])]),
    trkEl,
    el('div', { class: 'pq-trk2-l' }, [ui('clock', 14), T.last ? ['آخر نشاط للعميل: ', el('b', { text: agoTxt(T.last.at) }), ' — ' + T.last.t].reduce(function (a, b) { return a.concat(b); }, []) : 'لم يظهر نشاط للعميل بعد إرسال العرض.'].reduce(function (a, b) { return a.concat(b); }, []))]);
  /* العدّ يتحدّث كل دقيقة ما دامت الصفحة مفتوحة */
  if (cd && !cd.done) { var iv = setInterval(function () { if (!document.body.contains(box)) { clearInterval(iv); return; } var c2 = cdOf(T); cdTxt.textContent = c2.t; bar.firstChild.style.width = c2.p + '%'; }, 60000); }
  return box;
}
function trackChips(r) { var T = r.track; if (!T || ['offered', 'approved', 'declined', 'expired', 'done'].indexOf(r.st) < 0) return [];
  var cd = cdOf(T), wt = waTxt(T.wa), out = [];
  if (cd && !cd.done) out.push(el('span', { class: 'egl-tag pq-cdt is-' + cd.c }, [ui('clock-countdown', 13), 'ينتهي ' + cd.s]));
  if (!T.dec && wt) out.push(el('span', { class: 'egl-tag ' + wt[1] }, [ui('chat-circle-dots', 13), wt[0]]));
  if (!T.dec && (T.seen_at || T.ver_at)) out.push(el('span', { class: 'egl-tag is-ok' }, [ui('file-text', 13), 'اطّلع على العرض']));
  return out; }
function pill(st, t) { return el('span', { class: 'pq-pill is-' + (TONE_ST[st] || 'slate'), text: t }); }

var ST = { view: 'list', rows: null, err: '', f: '', q: '', id: null, x: null, log: [], tab: 'req', busy: false, cfg: null, set: null, sec: 'fees', dlg: null, send: { name: '', phone: '', email: '', via: 'both' }, qt: null, res: { dec: '', note: '', other: '', internal: '' }, saveT: null, saveMsg: '' };
var R = el('div', { class: 'eg9 eg10 egl pq', dir: 'rtl' });

function css() {
  if (document.getElementById('pq-css')) return;
  var s = document.createElement('style'); s.id = 'pq-css';
  s.textContent = '.pq{display:flex;flex-direction:column;gap:16px}'
    + '.pq .egl-kpi-ic.is-s{width:34px;height:38px}.pq .egl-kpis.pq-k6{grid-template-columns:repeat(6,minmax(0,1fr))}.pq .egl-kpis.pq-k7{grid-template-columns:repeat(7,minmax(0,1fr))}@media(max-width:1200px){.pq .egl-kpis.pq-k6{grid-template-columns:repeat(3,minmax(0,1fr))}.pq .egl-kpis.pq-k7{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:640px){.pq .egl-kpis.pq-k6,.pq .egl-kpis.pq-k7{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    + '.pq-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.pq-sp{margin-inline-start:auto}.pq-mut{font-size:12.5px;color:var(--egl-mut,#5B6B7C)}'
    + '.pq-pill{font-size:12px;font-weight:800;border-radius:999px;padding:4px 12px;white-space:nowrap}.pq-pill.is-saffron{background:#FFF1DA;color:#8A5300}.pq-pill.is-blue{background:#EAF1FE;color:#1D4FD1}.pq-pill.is-violet{background:#F0EBFF;color:#5A3FB0}.pq-pill.is-green{background:#E5F6EC;color:#1A7F45}.pq-pill.is-red{background:#FCE9E7;color:#B0342B}.pq-pill.is-slate{background:#EEF2F6;color:#5B6B7C}'
    + '.pq-ch{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--egl-ink,#0E2A47);font-size:15px}'
    + '.pq-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.pq-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pq-span2{grid-column:span 2}@media(max-width:900px){.pq-g3,.pq-g2{grid-template-columns:minmax(0,1fr)}.pq-span2{grid-column:auto}}'
    + '.pq-kv{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #EEF2F6;font-size:13.5px}.pq-kv:last-child{border-bottom:0}.pq-kv>span:first-child{color:var(--egl-mut,#5B6B7C)}'
    + '.pq-fld{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:var(--egl-ink,#1B2A3A)}.pq-fld input,.pq-fld select,.pq-fld textarea{min-height:44px;border:1px solid #CFD8E3;border-radius:12px;padding:0 12px;background:#fff;font:inherit;font-weight:500;font-size:14px;width:100%;box-sizing:border-box}.pq-fld textarea{min-height:72px;padding:10px 12px}.pq-fld small{font-weight:500;color:var(--egl-mut,#5B6B7C)}'
    + '.pq-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.pq-tbl th{background:#F3F6F9;color:#5B6B7C;font-weight:700;text-align:right;padding:9px 10px}.pq-tbl td{padding:9px 10px;border-top:1px solid #EEF2F6;vertical-align:middle}.pq-tbl td.n{white-space:nowrap}.pq-tbl input,.pq-tbl select{min-height:38px;border:1px solid #CFD8E3;border-radius:8px;padding:0 8px;font:inherit;width:100%;box-sizing:border-box;background:#fff}'
    + '.pq-note{font-size:12.5px;color:#5B6B7C;background:#F3F6F9;border-radius:10px;padding:8px 12px;line-height:1.8}.pq-err{color:#B0342B;background:#FCE9E7}'
    + '.pq-now{border-radius:12px;padding:10px 14px;font-weight:800;font-size:13px;background:#FFF3DE;color:#7A4A00}.pq-now.is-ok{background:#E5F6EC;color:#14603A}'
    + '.pq-span3{grid-column:1/-1}.pq-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#E3E8F0);background:var(--card,#fff);font:inherit;font-size:13px;font-weight:700;color:inherit;white-space:nowrap}.pq-chip.is-btn{cursor:pointer}.pq-chip.is-btn:hover,.pq-chip.is-on{border-color:#0E7C7B;color:#0E7C7B;background:rgba(14,124,123,.08)}.egl-head-a{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    + '.pq-lines td{vertical-align:middle}.pq-pcell{min-width:220px}.pq-pcell select,.pq-pcell input{width:100%;margin:2px 0}.pq-lines input[type=number]{max-width:130px}.pq-tbl tr.is-off td{opacity:.5}.pq-edit{display:flex;flex-direction:column;gap:10px;padding:12px;border:1px dashed var(--line,#E3E8F0);border-radius:14px;margin-top:8px}.pq-ask{border:1.5px solid #0E7C7B}'
    + '.pq-dlg.pq-sim{width:min(980px,96vw);max-height:94vh}.pq-sim .bd{display:flex;flex-direction:column;gap:12px}.pq-simw{border:1px solid var(--line,#E3E8F0);border-radius:18px;overflow:hidden;background:#F3F6FA;display:flex;justify-content:center}.pq-simf{width:420px;max-width:100%;height:70vh;border:0;background:#fff}.pq-simf[hidden],.pq-simm[hidden],.pq-simw[hidden]{display:none}'
    + '.pq-sg>[hidden]{display:none!important}.pq-simm{width:100%}.pq-dlg.pq-sim2{width:min(1180px,97vw);height:94vh;max-height:94vh;display:flex;flex-direction:column;overflow:hidden}.pq-sim2 .hd{flex:none}.pq-sim2-t{display:flex;flex-direction:column;gap:2px;min-width:0}.pq-sim2-t small{font-size:12px;color:#5B6B7C;line-height:1.6}'
    + '.pq-sim2-b{flex:1;min-height:0;display:grid;grid-template-columns:250px minmax(0,1fr);background:linear-gradient(160deg,#EEF3F9,#E4ECF5)}.pq-sg{min-height:0;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:22px}'
    + '.pq-rail{list-style:none;margin:0;padding:18px 14px;display:flex;flex-direction:column;gap:6px;border-inline-end:1px solid #D8E1EC;background:#fff;overflow:auto;counter-reset:s}.pq-rail li{position:relative}.pq-rail li+li::before{content:"";position:absolute;inset-inline-start:30px;top:-8px;height:10px;border-inline-start:2px dashed #CBD5E1}.pq-rail li.is-dn+li::before{border-color:#22A86B;border-style:solid}'
    + '.pq-rail button{display:flex;gap:12px;align-items:center;width:100%;text-align:start;padding:10px;border:1.5px solid transparent;border-radius:14px;background:none;font:inherit;color:inherit;cursor:pointer}.pq-rail button:hover{background:#F5F8FC}.pq-rail li.is-on button{border-color:#0FA3A8;background:#ECFAFA;box-shadow:0 6px 16px -10px rgba(15,163,168,.6)}'
    + '.pq-rail-t{flex:none;width:40px;height:40px;display:grid;place-items:center}.pq-rail-t svg{width:40px;height:40px}.pq-rail-x{display:flex;flex-direction:column;gap:1px;min-width:0}.pq-rail-x small{font-size:11px;color:#7C8899;font-weight:700}.pq-rail-x b{font-size:14px;color:#0E2A47}.pq-rail-x em{font-style:normal;font-size:11.5px;color:#5B6B7C;line-height:1.6}'
    + '.pq-ph{flex:none;width:min(390px,100%);height:min(800px,calc(94vh - 150px));min-height:560px;padding:12px;border-radius:52px;background:linear-gradient(145deg,#2B3443,#0F141C);box-shadow:0 30px 60px -28px rgba(8,20,40,.7),inset 0 0 0 2px #46505F;display:flex;flex-direction:column;position:relative}'
    + '.pq-ph-sb{height:34px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 26px;color:#fff;font-size:13px;direction:ltr}.pq-ph-sb b{font-weight:700}.pq-ph-nt{display:block;position:absolute;top:18px;left:50%;transform:translateX(-50%);width:108px;height:26px;border-radius:20px;background:#000}'
    + '.pq-ph-ic{display:flex;gap:6px;align-items:center}.pq-sgb{display:flex;gap:2px;align-items:flex-end}.pq-sgb span{display:block;width:3px;background:#fff;border-radius:1px}.pq-sgb span:nth-child(1){height:4px}.pq-sgb span:nth-child(2){height:6px}.pq-sgb span:nth-child(3){height:8px}.pq-sgb span:nth-child(4){height:10px}.pq-bat{width:22px;height:11px;border:1.5px solid #fff;border-radius:3px;padding:1px;display:flex;box-sizing:border-box}.pq-bat span{display:block;width:70%;background:#fff;border-radius:1px}'
    + '.pq-ph-sc{flex:1;min-height:0;border-radius:40px;overflow:hidden;background:#fff;display:flex;flex-direction:column}.pq-ph.is-web .pq-simf{flex:1;width:100%;height:100%;border:0;display:block}'
    + '.pq-wah{flex:none;display:flex;align-items:center;gap:10px;padding:12px 14px;background:#075E54;color:#fff}.pq-wah-b{font-size:26px;line-height:1}.pq-wah img{width:36px;height:36px;border-radius:50%;background:#fff;object-fit:contain;padding:3px}.pq-wah b{font-size:14.5px;display:flex;align-items:center;gap:4px}.pq-wah small{font-size:11.5px;opacity:.85}.pq-vt{font-style:normal;width:15px;height:15px;border-radius:50%;background:#25D366;color:#fff;font-size:10px;display:inline-grid;place-items:center}'
    + '.pq-wab{flex:1;min-height:0;overflow:auto;padding:12px 10px;background:#EFE7DD url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Ccircle cx=%274%27 cy=%274%27 r=%271%27 fill=%27%23d7cfc3%27/%3E%3C/svg%3E");display:flex;flex-direction:column;gap:10px}.pq-wad{align-self:center;font-size:11.5px;background:#E1F2FB;color:#54656F;border-radius:8px;padding:4px 10px}'
    + '.pq-wam{align-self:flex-start;max-width:92%;display:flex;flex-direction:column}.pq-wam{background:#fff;border-radius:12px;border-top-right-radius:3px;box-shadow:0 1px 1px rgba(0,0,0,.13);padding:4px 4px 6px}.pq-wam .comm-wa-card{background:#fff;border:0;box-shadow:none;border-radius:9px;overflow:hidden}.pq-wam .sc-wa-img{display:block;width:100%;border-radius:8px}.pq-wam .comm-wa-c{padding:8px 8px 2px}.pq-wam .comm-wa-c p{margin:0;font-size:13.5px;line-height:1.75;color:#111B21}.pq-wam .sc-wa-btns{border-top:1px solid #E9EDEF;margin-top:6px}.pq-wat{padding:0 8px}.pq-wat{align-self:flex-end;font-size:10.5px;color:#667781;margin-top:3px}.pq-waf{flex:none;padding:8px 10px;background:#F0F2F5}.pq-waf span{display:block;background:#fff;border-radius:20px;padding:9px 14px;color:#8696A0;font-size:13px}'
    + '.pq-msgs{display:flex;flex-wrap:wrap;gap:26px;align-items:flex-start;justify-content:center;width:100%}.pq-msgs figure{margin:0;display:flex;flex-direction:column;gap:10px;align-items:center}.pq-msgs figure.is-mail{flex:1 1 440px;max-width:640px;align-items:stretch}.pq-msgs figcaption{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:#33475B}'
    + '.pq-ml{border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px rgba(8,20,40,.55);border:1px solid #D8E1EC;display:flex;flex-direction:column;height:min(800px,calc(94vh - 150px));min-height:560px}.pq-ml.is-none{height:auto;min-height:0;padding:18px;gap:4px;align-items:center}'
    + '.pq-ml-tb{flex:none;display:flex;align-items:center;gap:6px;padding:9px 12px;background:#F3F5F8;border-bottom:1px solid #E3E8F0;direction:ltr}.pq-ml-tb i{width:11px;height:11px;border-radius:50%;background:#FF5F57}.pq-ml-tb i:nth-child(2){background:#FEBC2E}.pq-ml-tb i:nth-child(3){background:#28C840}.pq-ml-tb span{margin-inline-start:auto;font-size:12px;color:#5B6B7C;direction:rtl}'
    + '.pq-ml-h{flex:none;padding:14px 16px;border-bottom:1px solid #EEF2F6;display:flex;flex-direction:column;gap:10px}.pq-ml-s{font-size:16px;color:#0E2A47;line-height:1.6}.pq-ml-f{display:flex;align-items:center;gap:10px}.pq-ml-f img{width:38px;height:38px;border-radius:50%;border:1px solid #E3E8F0;object-fit:contain;padding:3px}.pq-ml-f div{display:flex;flex-direction:column;min-width:0}.pq-ml-f b{font-size:13.5px}.pq-ml-f small{font-size:11.5px;color:#5B6B7C}.pq-ml-t{margin-inline-start:auto;font-size:11.5px;color:#7C8899}.pq-mlf{flex:1;width:100%;border:0;background:#fff}'
    + '@media(max-width:820px){.pq-sim2-b{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.pq-rail{flex-direction:row;overflow-x:auto;border-inline-end:0;border-bottom:1px solid #D8E1EC;padding:10px}.pq-rail li+li::before{display:none}.pq-rail button{min-width:190px}.pq-sg{padding:14px}}'
    + '.pq-trk2{display:flex;flex-direction:column;gap:14px;border-inline-start:5px solid var(--pqc,#22A86B)}.pq-trk2.is-orange{--pqc:#F07A2B}.pq-trk2.is-red{--pqc:#EB5A45}.pq-trk2.is-slate{--pqc:#7C8899}.pq-trk2.is-green{--pqc:#22A86B}'
    + '.pq-trk2-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.pq-trk2-t{display:flex;flex-direction:column;gap:2px;min-width:0}.pq-trk2-t b{font-size:16px;color:var(--egl-ink,#0E2A47)}.pq-trk2-t small{font-size:12px;color:#5B6B7C}'
    + '.pq-cd{margin-inline-start:auto;display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:220px}.pq-cd b{font-size:15px;font-weight:900;color:var(--pqc)}.pq-cd-bar{display:block;width:100%;height:8px;border-radius:99px;background:#EEF2F6;overflow:hidden}.pq-cd-bar i{display:block;height:100%;border-radius:99px;background:var(--pqc);transition:width .4s}'
    + '.pq-trk2-l{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;color:#33475B;padding:9px 12px;border-radius:10px;background:#F5F8FB}.pq-trk2-l b{color:var(--egl-ink,#0E2A47)}'
    + '.egl-tag.pq-cdt.is-green{background:#E5F6EC;color:#14603A}.egl-tag.pq-cdt.is-orange{background:#FFF1DA;color:#8A5300}.egl-tag.pq-cdt.is-red{background:#FCE9E7;color:#B0342B}.egl-tag.is-ok{background:#E5F6EC;color:#14603A}.egl-tag.is-bad{background:#FCE9E7;color:#B0342B}'
    + '@media(max-width:700px){.pq-cd{margin-inline-start:0;align-items:flex-start;width:100%}}'
    + '.pq-seg.is-sm button{padding:5px 9px;font-size:12px;border-radius:9px}.pq-seg.is-sm{flex-wrap:nowrap}'
    + '.pq-rl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.pq-rc{display:flex;flex-direction:column;gap:6px;text-align:start;padding:12px 14px;border:1.5px solid var(--line,#E3E8F0);border-radius:14px;background:var(--card,#fff);font:inherit;color:inherit;cursor:pointer;line-height:1.6}.pq-rc b{font-size:14px;font-weight:800}.pq-rc span{font-size:12.5px;opacity:.75;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pq-rc:hover{border-color:#0E7C7B}.pq-rc.is-on{border-color:#0E7C7B;background:rgba(14,124,123,.08);box-shadow:0 0 0 3px rgba(14,124,123,.12)}.pq-rc.is-o{border-style:dashed}'
    + '.pq-chp{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 6px}.pq-chp button{font:inherit;font-size:12.5px;padding:6px 11px;border-radius:99px;border:1px solid var(--line,#E3E8F0);background:var(--card,#fff);color:inherit;cursor:pointer}.pq-chp button.is-on{background:rgba(14,124,123,.1);border-color:#0E7C7B;color:#0E7C7B;font-weight:700}'
    + '.pq-seg{display:flex;gap:6px;flex-wrap:wrap}.pq-seg button{font:inherit;font-weight:700;padding:8px 14px;border-radius:12px;border:1px solid var(--line,#E3E8F0);background:var(--card,#fff);color:inherit;cursor:pointer}.pq-seg button.is-on{background:#0B2552;color:#fff;border-color:#0B2552}'
    + '.pq-dec{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media(max-width:760px){.pq-dec{grid-template-columns:minmax(0,1fr)}}'
    + '.pq-lg{display:flex;gap:12px;padding:10px 0;border-top:1px solid #EEF2F6;align-items:center}.pq-lg:first-child{border:0}'
    + '.pq-ov{position:fixed;inset:0;background:rgba(11,22,38,.45);display:flex;align-items:center;justify-content:center;z-index:2147483000;padding:16px}.pq-dlg{background:#fff;border-radius:22px;width:min(560px,100%);max-height:92vh;overflow:auto;box-shadow:0 30px 60px -30px rgba(0,0,0,.6);direction:rtl}'
    + '.pq-dlg .hd{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #E1E7EE}.pq-dlg .hd b{font-size:17px;color:#0E2A47}.pq-dlg .bd{padding:18px 20px;display:flex;flex-direction:column;gap:14px}.pq-dlg .ft{display:flex;gap:10px;padding:14px 20px 20px;border-top:1px solid #E1E7EE}'
    + '.pq-pop{background:#fff;border-radius:22px;padding:24px 28px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;min-width:280px;max-width:440px;direction:rtl}.pq-pop b{font-size:17px;color:#0E2A47}'
    + '.pq-wa{background:#E9DFD5;border-radius:14px;padding:12px}.pq-bub{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.12)}.pq-bub .t{padding:10px 12px;font-size:13px;line-height:1.8}.pq-bub .b{border-top:1px solid #EEE;min-height:40px;display:flex;align-items:center;justify-content:center;color:#0B7FD1;font-weight:700;font-size:13px}'
    + '.pq-pvw{display:flex;flex-direction:column;gap:6px;margin:0 0 12px}.pq-pvh{display:flex;align-items:center;gap:6px;font-weight:800;font-size:13px;color:#33475B}.pq-mail{width:100%;height:420px;border:1px solid #E1E7EE;border-radius:12px;background:#fff}.pq-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.pq .egl-kpis.pq-k7{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important}'
    + '.pq .pq-sw,.pq-sw{width:22px!important;height:22px!important;min-height:0!important;accent-color:#0FA3A8;margin:0}.pq-cc{display:flex;align-items:center;gap:8px}.pq-cc input{flex:1}.pq-cc span{border:1px solid #CFD8E3;border-radius:12px;min-height:44px;display:inline-flex;align-items:center;padding:0 12px;font-weight:700}';
  s.textContent += '.pq-pl1{display:flex;flex-direction:column;gap:10px;padding:0 0 12px;border-bottom:1px dashed #E3E8F0}.pq-pl1:last-of-type{border-bottom:0}.pq-pl1-h{display:flex;align-items:center;justify-content:space-between;color:var(--t2-navy,#0E2A47)}'
    + '.pq-qt .eg11-fld,.pq-qt .eg12-g2>*{min-width:0}.pq-qt .eg12-g2:has(.eg15-mn){grid-template-columns:minmax(0,1fr) !important}.pq-qt .eg13-f{display:flex;flex-direction:column;gap:14px}.pq-qt .eg13-pld{margin-top:18px}.pq-qt .eg13-ds{margin-bottom:6px}.pq-qt .eg12-foot{gap:14px}'
    + '.pq-pv2{display:grid;grid-template-columns:minmax(0,24rem) minmax(0,1fr);gap:18px;align-items:start;margin-top:14px}.pq-pv2>div{display:flex;flex-direction:column;gap:8px;min-width:0}.pq-pv2 .comm-wa{max-width:24rem}.pq-pv2 .comm-mail-f{height:30rem}@media(max-width:900px){.pq-pv2{grid-template-columns:minmax(0,1fr)}}.pq-acts2{display:flex;flex-wrap:wrap;gap:10px;align-items:center}'
    + '.pq-qt .eg13-it2-c{grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important}.pq-qt .eg13-it2-c>.eg11-fld:first-child{grid-column:1/-1}'
    + '.pq-qn{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between}'
    + '.pq-pn{display:flex;flex-direction:column;gap:8px}.pq-pn select{min-height:44px;width:100%;border:1px solid #CFD8E3;border-radius:12px;padding:0 12px;background:#fff;font:inherit;font-size:14px}.pq-asg{margin:0 22px 8px}.pq-qt .eg12-foot{flex-wrap:wrap}';
  document.head.appendChild(s);
}

function pop(ok, title, lines) {
  var box = el('div', { class: 'pq-ov', role: 'dialog', 'aria-modal': 'true' }, [el('div', { class: 'pq-pop' }, [tile(ok === true ? 'check-circle' : ok === 'warn' ? 'warning' : 'x-circle', ok === true ? 'green' : ok === 'warn' ? 'amber' : 'red', true), el('b', { text: title })].concat((lines || []).map(function (l) { return el('span', { class: 'pq-mut', text: l }); }), [btn('حسنًا', { cls: 'is-pri', on: function () { box.remove(); } })]))]);
  document.body.appendChild(box);
}
function sentLines(j) { var s = j.sent || {}, p = []; /* لا يظهر إلا ما أُرسل فعلًا — بلا بريد لا سطر للبريد */
  if (s.whatsapp !== null && s.whatsapp !== undefined) p.push('واتساب: ' + (s.whatsapp ? 'وصل ✓' : 'لم يصل ✗'));
  if (s.email !== null && s.email !== undefined) p.push('البريد: ' + (s.email ? 'وصل ✓' : 'لم يصل ✗'));
  return [p.join(' · ') || 'لم تُرسل رسالة'].concat(j.code && !s.whatsapp && !s.email ? ['السبب: ' + j.code] : []); }
function sentOk(j) { return j.sent && (j.sent.whatsapp || j.sent.email) ? true : 'warn'; }

async function loadList() { try { var j = await api('GET', '/admin/api/pq/list'); ST.rows = j.rows || []; ST.meId = j.me || ''; ST.err = ''; } catch (e) { ST.err = e.message; ST.rows = ST.rows || []; } draw(); }
var CFP = null; /* طلب واحد للإعدادات مهما تكرر النداء */
async function loadCfg(force) { if (ST.cfg && !force) return; try { if (!CFP || force) CFP = api('GET', '/admin/api/pq/settings'); ST.cfg = await CFP; } catch (e) { ST.err = e.message; } CFP = null; }
async function openReq(id) {
  ST.view = 'req'; ST.id = id; ST.x = null; ST.err = ''; draw();
  try {
    var j = (await Promise.all([api('GET', '/admin/api/pq/req/' + id), loadCfg()]))[0]; if (ST.id !== id) return; /* معًا لا بالتتابع */ ST.x = j.row; ST.log = j.log || [];
    ST.qt = initQt(ST.x); ST.me = j.me || {}; ST.staff = j.staff || []; ST.account = !!j.account; ST.uid = j.account || ''; ST.ed = null;
    ST.res = { dec: ST.x.decision || '', note: ST.x.team_note || '', other: '', internal: ST.x.internal_note || '' };
    if (!ST.keepTab) ST.tab = ST.x.st === 'sent' || (ST.x.st === 'filled' && !ST.x.recv_at) ? 'req' : ST.x.st === 'filled' ? 'qt' : 'res'; ST.keepTab = false;
  } catch (e) { ST.err = e.message; }
  draw();
}

/* ── القائمة (نفس قالب «طلبات التحقق من الأهلية») ── */
var KPI = [['all', 'كل الطلبات', 'stack', 'k-char', null], ['sent', 'بانتظار تعبئة العميل', 'hourglass-medium', 'k-yellow', ['sent']], ['filled', 'بانتظار المراجعة', 'magnifying-glass', 'k-blue', ['filled']], ['offered', 'أُرسل العرض', 'paper-plane-tilt', 'k-purple', ['offered']], ['approved', 'وافق العميل', 'check-circle', 'k-green', ['approved', 'done']], ['closed', 'مغلقة', 'x-circle', 'k-grey', ['declined', 'noelig', 'expired', 'cancelled']]];
function head() {
  return el('div', { class: 'egl-head' }, [el('div', { class: 'egl-head-t' }, [tile('currency-circle-dollar', 'teal', true), el('div', {}, [el('b', { text: 'روابط عرض السعر للعملاء المحتملين' }), el('small', { text: 'رابط لعميل محتمل يعبّئ بياناته ← عرض سعر ونتيجة مبدئية ← رد العميل. القرار النهائي في «طلبات التحقق من الأهلية».' })])]),
    el('div', { class: 'egl-head-a' }, [btn('الإعدادات', { ic: 'gear-six', on: function () { ST.view = 'set'; ST.set = null; draw(); openSet(); } }), btn('إرسال رابط عرض سعر', { cls: 'is-pri', ic: 'paper-plane-tilt', on: function () { ST.dlg = 'send'; draw(); } })])]);
}
function row(r) {
  var tone = TONE_ST[r.st] || 'slate', open = function () { openReq(r.id); };
  return el('article', { class: 'egl-row egl-row4 is-' + tone, tabindex: '0', onclick: function (ev) { if (ev.target.closest('button')) return; open(); }, onkeydown: function (ev) { if (ev.key === 'Enter') open(); } }, [
    el('span', { class: 'egl-av', 'aria-hidden': 'true', text: (String(r.name || '؟').trim().charAt(0) || '؟') }),
    el('div', { class: 'egl-body' }, [
      el('div', { class: 'egl-l1 egl-l1v' }, [el('b', { class: 'egl-nm', text: r.name }), el('span', { class: 'egl-tags' }, [el('span', { class: 'egl-tag' }, [ltr(r.no)]), el('span', { class: 'egl-tag is-dt' }, [ui('calendar-blank', 13), 'أُرسل ', ltr(at(r.at))]), r.by ? el('span', { class: 'egl-tag is-mut' }, [ui('user', 13), r.by]) : null, r.edited ? el('span', { class: 'egl-tag is-un', text: 'عدّل بياناته' }) : null].concat(trackChips(r), [ r.st === 'filled' && !r.recv_at ? el('span', { class: 'egl-tag is-un', text: 'بانتظار الاستلام' }) : null, el('span', { class: 'egl-tag' + (r.assigned_t ? '' : ' is-mut') }, [ui('users-three', 13), r.assigned_t || 'غير مسند'])]))]),
      r.product || r.total || r.dec_t ? el('div', { class: 'egl-l2' }, [r.product ? el('span', { class: 'egl-mny' }, [el('small', { text: 'المنتج' }), el('b', { text: r.product })]) : null, r.total ? el('span', { class: 'egl-mny' }, [el('small', { text: 'الإجمالي' }), el('b', {}, [ltr(money(r.total))])]) : null,
        r.dec_t ? el('span', { class: 'egl-mny' + (r.decision === 'no' ? ' is-rej' : ' is-ok') }, [el('b', { text: r.dec_t })]) : null]) : null,
      trk(r),
      el('div', { class: 'egl-cap is-' + tone }, [el('b', { text: r.st_t }), el('span', { text: 'التالي: ' + (NEXT[r.st] || '') })])]),
    el('div', { class: 'egl-go4' }, [btn(['sent', 'filled', 'offered'].indexOf(r.st) >= 0 ? 'فتح الطلب' : 'عرض الطلب', { cls: ['sent', 'filled', 'offered'].indexOf(r.st) >= 0 ? 'is-pri' : '', on: open })])]);
}
function listView() {
  var rows = ST.rows || [], f = KPI.filter(function (c) { return c[0] === (ST.f || 'all'); })[0], q = ST.q.trim();
  var vis = rows.filter(function (r) { return (!ST.mine || r.assigned_to === ST.meId) && (!f[4] || f[4].indexOf(r.st) >= 0) && (!q || [r.name, r.no, r.phone, r.product].join(' ').indexOf(q) >= 0); });
  var kpis = el('div', { class: 'egl-kpis pq-k6', role: 'group', 'aria-label': 'تصفية حسب الحالة' }, KPI.map(function (c) {
    var n = c[4] ? rows.filter(function (r) { return c[4].indexOf(r.st) >= 0; }).length : rows.length, on = (ST.f || 'all') === c[0];
    return el('button', { type: 'button', class: 'egl-kpi is-' + c[3] + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.f = c[0]; draw(); } }, [tile(c[2], c[3]), el('span', { class: 'egl-kpi-t' }, [el('b', { text: String(n) }), el('small', { text: c[1] })])]);
  }));
  var qIn = el('input', { class: 'egl-q-in', type: 'search', placeholder: 'ابحث بالاسم أو رقم الطلب أو الجوال أو المنتج', 'aria-label': 'بحث في طلبات عرض السعر المبدئي', value: ST.q, oninput: function (e) { ST.q = e.target.value; clearTimeout(ST.qT); ST.qT = setTimeout(function () { draw(); var i = R.querySelector('.egl-q-in'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
  var list = el('div', { class: 'egl-list' }, ST.rows === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : vis.length ? vis.map(row)
    : [el('div', { class: 'egl-empty' }, [tile('check-circle', 'green'), el('b', { text: rows.length ? 'لا طلبات في «' + f[1] + '»' : 'لا طلبات بعد' }), el('small', { text: rows.length ? 'لا شيء هنا الآن.' : 'ابدأ بـ«إرسال رابط عرض سعر».' })])]);
  return [ST.err ? el('div', { class: 'pq-note pq-err', role: 'alert', text: ST.err }) : null, head(), kpis, el('section', { class: 'egl-card' }, [el('div', { class: 'egl-tools' }, [el('label', { class: 'egl-q' }, [ui('magnifying-glass', 18), qIn]), el('button', { type: 'button', class: 'pq-chip is-btn' + (ST.mine ? ' is-on' : ''), 'aria-pressed': ST.mine ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.mine = !ST.mine; draw(); } }, [ui('user', 14), 'المسند إليّ (' + rows.filter(function (r) { return r.assigned_to === ST.meId && ['sent', 'filled', 'offered'].indexOf(r.st) >= 0; }).length + ')'])]), list])];
}

/* ── صفحة الطلب ── */
function kv(a, b) { return el('div', { class: 'pq-kv' }, [el('span', { text: a }), el('span', {}, [b === null || b === undefined || b === '' ? '—' : b])]); }
function card(g, c, t, kids, cls) { return el('section', { class: 'egl-card' + (cls ? ' ' + cls : '') }, [el('div', { class: 'pq-ch' }, [tile(g, c, false), t])].concat(kids)); }
var NX = { get ST() { return ST; }, D: { work: WORK, income: INCOME, susp: SUSP, ref: REF, recv: RECV, oi: OINM }, draw: function () { draw(); }, typeT: typeT, prod: reqProd, qt: qtTab, calc: function (x) { return calc((ST.cfg && ST.cfg.cfg) || { fees: [] }, x.st === 'filled' && x.recv_at ? ST.qt : initQt(x)); }, cfg: function () { return (ST.cfg && ST.cfg.cfg) || {}; }, cd: cdOf, wa: waTxt, ago: agoTxt,
  receive: receive, resend: resend, withdraw: withdraw, cancel: cancel, sim: simOpen, offer: offer, saveRes: saveRes, editNode: function (x) { return askCard(x).querySelector('.pq-edit'); }, editReset: function () { saveEdit(true); },
  editOn: function (x) { var p = reqProd(x); ST.ed = { sku: p.sku, name: p.name, qty: p.qty, note: '' }; draw(); },
  asg: function (x) { try { return window.__teraApp.asgLine({ id: x.id, req_no: x.no, user_id: ST.uid || null, created_at: x.at, __after: async function () { await openReq(x.id); } }, function () { if (ST.view === 'req' && ST.x && ST.x.id === x.id) draw(); }); } catch (e) { return null; } } };
window.__pqOpen = function (id) { ST.keepTab = false; openReq(id); }; window.__pqBack = function () { if (ST.view === 'req') { ST.view = 'list'; ST.x = null; draw(); } };
function reqView() {
  var x = ST.x; if (!x) return [el('div', { class: 'egl-card pq-mut', text: ST.err || 'جارٍ التحميل…' })];
  /* صفحة العرض في قسم «العروض والأسعار» الجديد (rq-kinds.js): العرض وحده يختلف، والحفظ والإرسال والحسبة من هنا */
  try { var NV = window.__rqKinds && window.__rqKinds.pq && window.__rqKinds.pq(x, NX); if (NV) return [NV]; } catch (e) { try { console.error('[rq-pq]', e); } catch (z) { void z; } }
  var f = x.form || {}, open = ['sent', 'filled', 'offered'].indexOf(x.st) >= 0, done = ['approved', 'done', 'noelig'].indexOf(x.st) >= 0;
  /* الرأس بقالب طلب «التحقق من الأهلية» (eg12Head · eg13ActBar): الاسم والمعرّف ← الشرائح ← شريط الإجراء (الحالة · الإجراءات · المسؤول · ملف العميل) ← الإسناد بالمهمة (egAsgLine) */
  var K = kit(), PP = reqProd(x), asgN = x.assigned_t || '', rcvd = !!x.recv_at;
  var top = el('div', { class: 'pq-row' }, [btn('قائمة الطلبات', { ic: 'caret-right', on: function () { ST.view = 'list'; ST.x = null; loadList(); } })]);
  var chips = [PP.name ? el('span', { class: 'eg12-chip' }, [ui('storefront', 16), 'المنتج: ', el('b', { text: PP.name })]) : null, PP.qty > 1 ? el('span', { class: 'eg12-chip' }, ['الكمية: ', el('b', { text: String(PP.qty) })]) : null,
    el('span', { class: 'eg12-chip' }, ['الجوال: ', el('b', {}, [ltr('+' + x.phone)])]), x.email ? el('span', { class: 'eg12-chip' }, ['البريد: ', el('b', {}, [ltr(x.email)])]) : null, x.by ? el('span', { class: 'eg12-chip' }, ['أرسله: ', el('b', { text: x.by })]) : null];
  var acts = [];
  if (x.st === 'filled' && !rcvd) acts.push(K ? K.main(ST.busy ? 'جارٍ الاستلام…' : 'استلام الطلب', { ic: 'tray', disabled: ST.busy, on: receive }) : btn('استلام الطلب', { cls: 'is-pri', ic: 'check-circle', disabled: ST.busy, on: receive }));
  else if (x.st === 'filled' && ST.tab !== 'qt') acts.push(K ? K.main('تجهيز عرض السعر', { ic: 'receipt', on: function () { ST.tab = 'qt'; draw(); } }) : null);
  if (x.st === 'sent') acts.push(btn('إعادة إرسال الرابط', { ic: 'paper-plane-tilt', on: resend }));
  if (x.st === 'offered') acts.push(btn('سحب العرض للتعديل', { ic: 'arrow-counter-clockwise', on: withdraw }));
  if (open) acts.push(btn('إلغاء الطلب', { cls: 'eg13-rej', ic: 'x-circle', on: cancel }));
  var who = el('span', { class: 'eg13-who' + (asgN ? ' is-ok' : ' is-none') }, [ui(rcvd ? 'seal-check' : 'user-circle', 16), el('span', {}, [el('small', { text: rcvd && x.recv_t && (!asgN || asgN === x.recv_t) ? 'استلمه' : 'المسؤول' }), el('b', { text: asgN || (rcvd ? x.recv_t || '—' : open ? 'غير مسنَد' : '—') })])]);
  var bar = el('div', { class: 'eg13-act' }, [el('div', { class: 'eg13-act-n is-' + ({ sent: 'warn', filled: 'warn', offered: 'ok', approved: 'ok', done: 'ok', noelig: 'bad', declined: 'bad' }[x.st] || 'off') }, [el('small', { text: 'الحالة' }), el('b', { text: x.st_t })]), el('div', { class: 'eg13-act-b' }, acts.filter(Boolean)),
    el('div', { class: 'eg13-act-s' }, [who, ST.uid ? btn('ملف العميل', { ic: 'user-circle', cls: 'eg13-cl', on: function () { window.__teraApp.clientFile(ST.uid); } }) : null])]);
  var asg = null; try { if (window.__teraApp && window.__teraApp.asgLine) asg = el('div', { class: 'pq-asg' }, [window.__teraApp.asgLine({ id: x.id, req_no: x.no, user_id: ST.uid || null, created_at: x.at, __after: async function () { await openReq(x.id); } }, function () { if (ST.view === 'req' && ST.x && ST.x.id === x.id) draw(); })]); } catch (e) { asg = null; }
  var hd = el('section', { class: 'eg12-hd eg13-hd' }, [el('div', { class: 'eg12-hd-r' }, [el('span', { class: 'eg12-av', 'aria-hidden': 'true', text: String(x.name || '؟').trim().charAt(0) || '؟' }),
    el('div', { class: 'eg12-id' }, [el('small', {}, [el('span', { class: 'eg-nw', text: 'عرض سعر مبدئي' }), ' · ', ltr(x.no), ' · ', el('span', { class: 'eg-nw', text: 'أُرسل ' + at(x.at) })]), el('h2', { text: x.name || '—' })])]),
    el('div', { class: 'eg12-chips' }, chips.filter(Boolean)), bar, asg]);
  var path = el('section', { class: 'egl-card' }, [trk(x), el('div', { class: 'pq-now' + (done ? ' is-ok' : ''), text: 'المطلوب الآن: ' + (NEXT[x.st] || '') })]);
  /* أقسام الطلب بقالب مسار طلب «التحقق من الأهلية» (eg13-path): مراحل بأيقونة ولون وحالة، ثم أداة «السجل» */
  var tabs = pathNav(x);
  var body;
  if (ST.tab === 'req') body = !x.form ? el('div', { class: 'egl-card' }, [el('div', { class: 'egl-empty' }, [tile('hourglass-medium', 'amber'), el('b', { text: 'لم يعبّئ العميل بياناته بعد' }), el('small', { text: 'تظهر هنا فور إرسالها.' })])]) : formCards(x);
  else if (ST.tab === 'qt') body = qtTab(x);
  else if (ST.tab === 'res') body = resTab(x);
  else body = logView();
  return [top, hd, trackCard(x), path, tabs, body];
}
/* المسار: الطلب ← عرض السعر ← النتيجة المبدئية (مرحلة لكل تبويب بحالتها) ثم «السجل» أداة منفصلة — كمسار طلب الأهلية */
function pathNav(x) {
  var K = kit(), recv = !!x.recv_at, sent = ['offered', 'noelig', 'approved', 'declined', 'done'].indexOf(x.st) >= 0, filled = !!x.form;
  var q = x.quote && Number(x.quote.value) > 0;
  var S3 = [['req', 'الطلب', 'clipboard-text', !filled ? ['w', 'بانتظار تعبئة العميل'] : !recv && x.st === 'filled' ? ['w', 'استلمه للبدء'] : ['ok', 'عبّأه العميل' + (recv ? ' · استُلم' : '')]],
    ['qt', 'عرض السعر', 'receipt', !recv ? ['off', 'بعد الاستلام'] : sent ? ['ok', q ? 'أُرسل للعميل' : 'بلا عرض'] : q ? ['w', 'الحسبة جاهزة'] : ['w', 'جهّز الحسبة']],
    ['res', 'النتيجة المبدئية', 'seal-check', sent ? ['ok', x.dec_t || 'أُرسلت'] : !recv ? ['off', 'بعد الحسبة'] : x.decision ? ['w', 'محفوظة — لم تُرسل'] : ['w', 'القرار والإرسال']]];
  var COL = { req: 'k-blue', qt: 'k-teal', res: 'k-green' }, N = S3.length;
  var st = S3.map(function (t, i) { var on = ST.tab === t[0], d = t[3][0], done = d === 'ok', now = d === 'w';
    return el('button', { type: 'button', class: 'eg13-st' + (done ? ' is-done' : now ? ' is-now' : ' is-off') + (on ? ' is-on' : '') + (done && i + 1 < N ? ' is-lk' : '') + (K ? K.r2(i, N) : '') + (i + 1 === Math.ceil(N / 2) ? ' is-r1e' : ''), 'aria-current': on ? 'page' : null, 'data-live-ok': '', onclick: function () { ST.tab = t[0]; draw(); } },
      [el('i', { 'aria-hidden': 'true', class: 'eg13-st-ic' }, [K ? K.tile3(t[2], d === 'off' ? 'k-grey' : COL[t[0]]) : ui(t[2], 18)]), el('b', { text: t[1] }), el('small', { text: t[3][1] })]); });
  var lg = el('button', { type: 'button', class: 'eg13-tool' + (ST.tab === 'log' ? ' is-on' : ''), 'aria-current': ST.tab === 'log' ? 'page' : null, 'data-live-ok': '', onclick: function () { ST.tab = 'log'; draw(); } },
    [el('span', { class: 'eg13-tic', 'aria-hidden': 'true' }, [ui('clock-counter-clockwise', 18)]), el('b', { text: 'السجل' }), el('small', { text: 'الأحداث والرسائل' })]);
  return el('nav', { class: 'eg13-path pq-path', 'aria-label': 'أقسام الطلب', style: K ? K.rows(N) : '' }, st.concat([el('span', { class: 'eg13-sep', 'aria-hidden': 'true' }), lg]));
}
/* السجل بقالب سجل طلب الأهلية (eg13LogList): مجمّع بالأيام، لكل حدث وقت وأيقونة ولون حسب نوعه، ومن قام به (العميل أو الموظف) */
function logView() {
  var K = kit(), U = ST.log.map(function (l) { return [l.at, l.text, l.kind === 'client' ? 'العميل' : l.by || (l.kind === 'msg' ? 'النظام' : 'الفريق')]; }).sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
  if (K && K.logList) return el('section', { class: 'eg9-card pq-logc' }, [el('div', { class: 'eg9-card-h' }, [el('span', { class: 'eg9-card-ic', 'aria-hidden': 'true' }, [ui('clock-counter-clockwise', 18)]), el('h3', { text: 'السجل' })]), K.logList(U)]);
  return card('list-bullets', 'navy', 'السجل', U.map(function (r) { return el('div', { class: 'pq-lg' }, [el('div', {}, [el('b', { style: 'font-size:13.5px', text: r[1] }), el('div', { class: 'pq-mut', text: at(r[0]) + ' · ' + r[2] })])]); }));
}
function formCards(x) {
  var f = x.form || {}, sal = !!f.salary, R = function (v) { return v ? money(v) : ''; };
  return el('div', {}, [el('div', { class: 'pq-g3', style: 'margin-bottom:16px' }, [askCard(x)]), f.edited_at ? el('div', { class: 'pq-now', style: 'margin-bottom:12px', text: 'عدّل العميل بياناته بعد الإرسال — ' + at(f.edited_at) + '. راجعها قبل تجهيز العرض.' }) : null, el('div', { class: 'pq-g3' }, [
    card('user-circle', 'navy', 'البيانات الشخصية', [kv('الاسم', f.name), kv('البريد', f.email ? ltr(f.email) : ''), kv('المدينة', f.city), kv('الحالة الوظيفية', WORK[f.job])]),
    card('wallet', 'green', 'المالية', (sal ? [kv('الراتب المودع', R(f.salary)), kv('تاريخ نزول الراتب', f.salaryStart === 'last' ? 'آخر يوم في الشهر' : f.salaryStart === 'var' ? 'غير ثابت' : /^\d+$/.test(f.salaryStart || '') ? 'يوم ' + f.salaryStart + ' من كل شهر' : f.salaryStart)] : (f.src || []).map(function (k) { return kv(INCOME[k] || k, R((f.srcAmt || {})[k])); }))
      .concat([kv('إجمالي الدخل', R(f.total)), kv('التزامات شهرية', f.obl === 'yes' ? R(f.totObl) : f.obl === 'no' ? 'لا' : ''), kv('المصروفات الشخصية', R(f.expenses))])),
    card('coins', 'amber', 'الدخل الإضافي والإيقاف', [kv('دخل إضافي', f.add === 'yes' ? (f.oinc || []).map(function (k) { var o = (f.oi || {})[k] || {}; return (INCOME[k] || k) + ' ' + money(o.amt || 0) + (o.method ? ' · ' + OINM[o.method] : '') + (o.entity ? ' · ' + o.entity : ''); }).join('، ') : f.add === 'no' ? 'لا' : ''),
      kv('إيقاف خدمات', f.susp === 'yes' ? (f.suspT || []).map(function (k) { return SUSP[k] + (k === 'traffic_violations' && f.suspTraffic ? ' ' + money(f.suspTraffic) : k === 'financial_claims' && f.suspClaims ? ' ' + money(f.suspClaims) : ''); }).join('، ') : f.susp === 'no' ? 'لا' : '')]),
    card('megaphone-simple', 'purple', 'كيف عرفت عنا', [kv('المصدر', REF[f.ref]), f.empCode ? kv('رمز الموظف', ltr(f.empCode)) : null, f.mktCode ? kv('رمز المسوق', ltr(f.mktCode)) : null, f.frName ? kv('الصديق أو المعرف', f.frName) : null]),
    card('seal-check', 'green', 'الإقرارات', [kv('المبلغ قيد الدراسة', f.acks ? '✓' : ''), kv('عدم الإلزام', f.acks ? '✓' : ''), kv('صحة البيانات ومشاركتها', f.acks ? '✓' : ''), kv('الاستعلام من سمة', f.acks && f.acks.bureau ? '✓ موافق' : '')])])]);
}
/* ── المنتج: من قائمة المنتجات نفسها في النموذج (الفئة · العلامة · المنتج) + بطاقات مسبقة الدفع + «منتج آخر» ── */
function prodIdx() {
  var c = ST.cfg || {}, cat = c.cat || {}, idx = {}, groups = [];
  var pp = (c.carriers || []).map(function (o) { var v = 'pp:' + o[0], t = 'بطاقات مسبقة الدفع — ' + o[1]; idx[v] = t; return [v, t]; });
  if (pp.length) groups.push(['بطاقات مسبقة الدفع', pp]);
  Object.keys(cat.cats || {}).forEach(function (ck) { var C = cat.cats[ck] || {}; (C.br || []).forEach(function (b) { var it = (b.p || []).map(function (p) { idx[p.sku] = p.t; return [p.sku, p.t]; }); if (it.length) groups.push([(C.t || ck) + ' · ' + b.n, it]); }); });
  return { idx: idx, groups: groups };
}
function prodSel(sku, name, onPick, dis) {
  var P = prodIdx(), known = !!(sku && P.idx[sku]), v = known ? sku : name || sku ? '__o' : '';
  var s = el('select', { 'aria-label': 'المنتج', disabled: dis ? true : null, onchange: function (e) { var k = e.target.value; if (k === '__o') onPick('', name && !known ? name : ''); else onPick(k, P.idx[k] || ''); } },
    [el('option', { value: '', text: 'اختر المنتج' })].concat(P.groups.map(function (g) { return el('optgroup', { label: g[0] }, g[1].map(function (o) { return el('option', { value: o[0], text: o[1], selected: v === o[0] ? 'selected' : null }); })); }), [el('option', { value: '__o', text: 'منتج آخر — أكتب اسمه', selected: v === '__o' ? 'selected' : null })]));
  return s;
}
/* ما طلبه العميل (وتعديل الفريق إن وُجد) */
function typeT(k) { var t = (((ST.cfg || {}).cat || {}).types || []).filter(function (o) { return o[0] === k; })[0]; return t ? t[1] : ''; }
function reqProd(x) {
  var f = x.form || {}, e = x.req_edit;
  if (e) return { name: e.product, sku: e.sku || '', qty: Number(e.qty) || 1 };
  return { name: f.product || '', sku: f.qType === 'prepaid' && f.cCarrier ? 'pp:' + f.cCarrier : f.qSku && f.qSku !== '__other_p' ? f.qSku : '', qty: Number(f.qty || f.qQty) || 1 };
}
function initQt(x) {
  var q = x.quote || {}, p = reqProd(x), v2 = q.v === 2;
  var lines = q.lines && q.lines.length ? clone(q.lines).map(function (l) { return { name: l.name, sku: l.sku || '', unit: l.unit, qty: l.qty, type: l.type, br: l.br, other: !!l.other, value: l.amt !== undefined ? String(l.amt) : undefined }; }) : [(function () { var f = x.form || {}, ed = !!x.req_edit; return { name: p.name, sku: p.sku, unit: '', qty: p.qty, value: '', type: ed || p.sku ? undefined : f.qType || undefined, br: ed ? '' : f.qBr || '', other: !ed && f.qSku === '__other_p' }; })()];
  return { lines: lines, pvat: q.pvat !== false, items: v2 ? (q.items || []).map(function (i) { return { id: i.id, t: i.t, amt: i.amt, vat: i.vat, man: !!i.man || !i.cfg }; }) : null, hide: v2 ? clone(q.hide || []) : [], svc_label: v2 && q.svc_label !== EQ_SVC ? q.svc_label || '' : '', n: q.n || 12, first: q.first || addMonths(new Date().toISOString().slice(0, 10), 1), pm: q.pm === 'man' ? 'man' : 'eq', pins: clone(q.pins || {}) };
}
async function receive() {
  ST.busy = true; draw();
  try { var j = await api('POST', '/admin/api/pq/req/' + ST.id + '/receive', {}); ST.busy = false; pop(sentOk(j), 'استُلم الطلب', ['وصلت العميل رسالة «استلمنا طلبك».'].concat(sentLines(j))); ST.tab = 'qt'; openReq(ST.id); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الاستلام', [e.message]); }
}
async function saveEdit(reset) {
  var E = ST.ed || {}; ST.busy = true; draw();
  try { await api('POST', '/admin/api/pq/req/' + ST.id + '/edit', reset ? { reset: true } : { product: E.name, sku: E.sku, qty: E.qty, note: E.note }); ST.busy = false; ST.ed = null; pop(true, reset ? 'أُعيد لطلب العميل' : 'حُفظ تعديل الطلب', ['التعديل في السجل، وطلب العميل الأصلي باقٍ.']); openReq(ST.id); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الحفظ', [e.message]); }
}
function askCard(x) {
  var f = x.form || {}, e = x.req_edit, can = x.st === 'filled', E = ST.ed, R = function (v) { return v ? money(v) : ''; };
  var kids = [kv('المنتج', f.product), kv('نوع المنتج', typeT(f.qType)), kv('الكمية', String(f.qty || f.qQty || 1)), f.qMore ? kv('تفاصيل إضافية', f.qMore) : null, kv('المبلغ المطلوب', R(f.amt)), kv('أول دفعة', f.payDate), kv('الاستلام', RECV[f.recv])];
  if (e) kids.unshift(el('div', { class: 'pq-now', style: 'margin-bottom:8px' }, [el('b', { text: 'تعديل الفريق: ' + e.product + (e.qty > 1 ? ' × ' + e.qty : '') }), e.note ? el('div', { class: 'pq-mut', text: e.note }) : null, el('div', { class: 'pq-mut', text: 'وطلب العميل الأصلي أدناه كما هو.' })]));
  if (E) kids.push(el('div', { class: 'pq-edit' }, [el('label', { class: 'pq-fld' }, ['المنتج', prodSel(E.sku, E.name, function (k, t) { E.sku = k; E.name = t; draw(); })]), !E.sku ? el('label', { class: 'pq-fld' }, ['اسم المنتج', el('input', { value: E.name || '', maxlength: '120', oninput: function (ev) { E.name = ev.target.value; } })]) : null,
    el('label', { class: 'pq-fld' }, ['الكمية', el('input', { type: 'number', min: '1', max: '999', dir: 'ltr', value: E.qty, oninput: function (ev) { E.qty = ev.target.value; } })]), el('label', { class: 'pq-fld' }, ['سبب التعديل', el('small', { text: 'اختياري — للسجل' }), el('input', { value: E.note || '', maxlength: '300', oninput: function (ev) { E.note = ev.target.value; } })]),
    el('div', { class: 'pq-row' }, [btn('حفظ التعديل', { cls: 'is-pri', ic: 'check-circle', disabled: ST.busy, on: function () { saveEdit(false); } }), btn('إلغاء', { on: function () { ST.ed = null; draw(); } })])]));
  else if (can) kids.push(el('div', { class: 'pq-row' }, [btn('تعديل الطلب', { ic: 'pencil-simple', on: function () { var p = reqProd(x); ST.ed = { sku: p.sku, name: p.name, qty: p.qty, note: '' }; draw(); } }), e ? btn('إرجاع لطلب العميل', { ic: 'arrow-counter-clockwise', on: function () { saveEdit(true); } }) : null]));
  return card('shopping-cart', 'teal', 'ما طلبه العميل', kids, 'pq-span3');
}
/* ── محاكاة رحلة العميل ببيانات هذا الطلب (إطار صفحة الرابط نفسها /pq/?preview=sim) — لا يُرسل شيء ── */
function fillNote(t, x, c) { return String(t || '').split('{الاسم}').join(x.name || 'عميلنا العزيز').split('{رقم الطلب}').join(x.no || '').split('{المبلغ}').join(c && c.value > 0 ? money(c.value).replace(' ر.س', ' ريال') : 'المعتمد'); }
function simOrig(x, c) { var f = x.form || {}, o = String(f.product || '').trim(), L = c.lines || []; if (!o || !L.length) return undefined; var sk = f.qType === 'prepaid' && f.cCarrier ? 'pp:' + f.cCarrier : f.qSku && f.qSku !== '__other_p' ? f.qSku : '';
  return L.length > 1 || (sk ? L[0].sku !== sk : String(L[0].name || '').trim() !== o) ? o : undefined; }
function simData() {
  var x = ST.x, cfg = (ST.cfg && ST.cfg.cfg) || {}, c = calc(cfg, x.st === 'filled' || !x.quote ? ST.qt : x.quote), dec = ST.res.dec || x.decision || 'elig', p = reqProd(x);
  var DT = { elig: 'مؤهَّل مبدئيًا', less: 'مؤهَّل مبدئيًا بمبلغ أقل', no: 'غير مؤهَّل' }, ph = String(x.phone || '');
  return { no: x.no, name: x.name, me: { name: x.name, phone: x.phone, email: x.email }, email: x.email || '', wam: ph.slice(3, 5) + '•••' + ph.slice(-2), emm: x.email ? x.email.slice(0, 2) + '•••' + x.email.slice(x.email.indexOf('@')) : '',
    decision: dec, dec_t: DT[dec] || '', note: fillNote(ST.res.note || x.team_note || '', x, c), account: !!ST.account, reasons: undefined, offer_ack: cfg.offer_ack || '', offer_h: (ST.cfg && ST.cfg.offer_h) || 48,
    quote: dec === 'no' ? null : { product: p.name, value: c.value, sub: c.sub, vat_rate: c.vat_rate, vat: c.vat, total: c.total, lines: c.lines.map(function (l) { return { name: l.name || p.name, unit: l.unit, qty: l.qty, amt: l.amt, tax: c.pvat ? r2(l.amt * c.vat_rate / 100) : 0 }; }), items: c.cl.map(function (i) { return { t: i.t, amt: i.amt, tax: i.tax }; }), plan: c.plan.map(function (q) { return { due: q.due, amount: q.amount }; }), n: c.n, per: c.per, first: c.first, last: c.last, orig: simOrig(x, c) } };
}
/* «معاينة قبل الإرسال» — رحلة العميل كما يراها: شريط المراحل على الجانب، والرسالة داخل جوال بواجهة واتساب ونافذة بريد، والصفحات داخل إطار جوال حقيقي.
   الرابط في المحاكاة لا يتصل بالخادم (pvApi) — لا يُرسل رمز ولا رسالة، والمرحلة تتبع العميل وهو يتنقل */
function simNow() { try { return new Date().toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' }); } catch (e) { return ''; } }
function phone(kids, cls) { return el('div', { class: 'pq-ph' + (cls ? ' ' + cls : '') }, [el('div', { class: 'pq-ph-sb', 'aria-hidden': 'true' }, [el('b', { text: simNow().replace(/\s?[صم]$/, '') }), el('span', { class: 'pq-ph-nt' }), el('span', { class: 'pq-ph-ic' }, [el('span', { class: 'pq-sgb' }, [el('span'), el('span'), el('span'), el('span')]), el('span', { class: 'pq-bat' }, [el('span')])])]), el('div', { class: 'pq-ph-sc' }, kids)]); }
function simMsg(box, o, x) {
  box.innerHTML = ''; var k = JSON.stringify(o);
  var paintM = function (j) {
    box.innerHTML = '';
    if (!j || !j.ok) { box.appendChild(el('div', { class: 'pq-note', text: (j && j.message) || 'تعذّر تحميل المعاينة.' })); return; }
    var K = kit(), w = j.wa || {}, txt = w.text || [w.title, w.status].concat(w.lines || []).filter(Boolean).join('\n'), via = x.via || 'both', tm = simNow();
    var wa = via === 'email' ? null : phone([el('div', { class: 'pq-wah' }, [el('span', { class: 'pq-wah-b', 'aria-hidden': 'true', text: '‹' }), el('img', { src: '/assets/brand/logo-hd.png', alt: '' }), el('div', {}, [el('b', {}, ['منصة تيرا ', el('i', { class: 'pq-vt', 'aria-label': 'حساب موثّق', text: '✓' })]), el('small', { text: 'حساب أعمال' })])]),
      el('div', { class: 'pq-wab' }, [el('span', { class: 'pq-wad', text: 'اليوم' }), el('div', { class: 'pq-wam' }, [K && K.wa ? K.wa({ img: w.img || '', text: txt, buttons: w.btn ? [w.btn] : [] }) : el('div', { text: txt }), el('small', { class: 'pq-wat', text: tm + ' ✓✓' })])]),
      el('div', { class: 'pq-waf', 'aria-hidden': 'true' }, [el('span', { text: 'رسالة' })])], 'is-wa');
    var mail = null;
    if (via !== 'wa' && j.email && j.email.html) { var fr = el('iframe', { class: 'pq-mlf', title: 'البريد كما يصل العميل', sandbox: 'allow-same-origin', referrerpolicy: 'no-referrer' }); fr.srcdoc = j.email.html;
      mail = el('div', { class: 'pq-ml' }, [el('div', { class: 'pq-ml-tb', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i'), el('span', { text: 'صندوق الوارد' })]),
        el('div', { class: 'pq-ml-h' }, [el('b', { class: 'pq-ml-s', text: j.email.subject || '' }), el('div', { class: 'pq-ml-f' }, [el('img', { src: '/assets/brand/logo-hd.png', alt: '' }), el('div', {}, [el('b', { text: 'منصة تيرا' }), el('small', {}, [ltr('no-reply@tera-services.com.sa'), ' ← ', ltr(x.email || 'بريد العميل')])]), el('small', { class: 'pq-ml-t', text: tm })])]), fr]); }
    else if (via !== 'wa') mail = el('div', { class: 'pq-ml is-none' }, [el('b', { text: 'لا بريد لهذا العميل' }), el('small', { text: 'تصله الرسالة على واتساب فقط.' })]);
    box.appendChild(el('div', { class: 'pq-msgs' }, [wa ? el('figure', {}, [el('figcaption', {}, [ui('chat-circle-dots', 15), 'واتساب على جوال العميل' + (j.code ? ' · ' + j.code : '')]), wa]) : null, mail ? el('figure', { class: 'is-mail' }, [el('figcaption', {}, [ui('envelope-simple', 15), 'البريد الإلكتروني']), mail]) : null]));
  };
  if (PVC[k]) return paintM(PVC[k]);
  box.appendChild(el('div', { class: 'pq-mut', text: 'جارٍ تجهيز المعاينة…' }));
  api('POST', '/admin/api/pq/preview', o).then(function (j) { PVC[k] = j; paintM(j); }, function (e) { paintM({ ok: false, message: e.message }); });
}
function simOpen() {
  var x = ST.x, dec = ST.res.dec || x.decision || 'elig', no = dec === 'no', acc = !!ST.account;
  var stages = [['msg', no ? 'رسالة النتيجة' : 'رسالة العرض', 'chat-circle-dots', 'ما يصله على واتساب' + (x.email ? ' والبريد' : '')], ['verify', 'التحقق', 'shield-check', 'التحقق البشري ثم رمز الجوال'], ['offer', no ? 'صفحة النتيجة' : 'صفحة العرض', 'receipt', no ? 'يرى النتيجة ورد الفريق' : 'النتيجة والعرض وخطة الدفع']]
    .concat(no ? [] : [['approved', 'بعد الموافقة', 'check-circle', acc ? 'يدخل حسابه ويكمل الطلب' : 'ينشئ حسابه ويكمل الطلب'], ['declined', 'بعد الاعتذار', 'x-circle', 'يُغلق الطلب بالسبب الذي اختاره']]);
  var cur = 'msg', fr = el('iframe', { class: 'pq-simf', title: 'صفحة العميل', src: '/pq/?preview=sim' }), ready = false;
  var dev = phone([fr], 'is-web'), mbox = el('div', { class: 'pq-simm' }), stage = el('div', { class: 'pq-sg' }, [mbox, dev]);
  var post = function () { if (!ready || cur === 'msg') return; try { fr.contentWindow.postMessage({ type: 'pq-sim', page: cur, d: simData() }, location.origin); } catch (e) { void e; } };
  var onMsg = function (ev) { if (ev.origin !== location.origin || !ev.data || ev.source !== fr.contentWindow) return; if (ev.data.type === 'pq-sim-ready') { ready = true; post(); } else if (ev.data.type === 'pq-sim-at' && ev.data.page && ev.data.page !== cur && stages.some(function (s2) { return s2[0] === ev.data.page; })) { cur = ev.data.page; paintS(true); } };
  window.addEventListener('message', onMsg);
  var rail = el('ol', { class: 'pq-rail', 'aria-label': 'مراحل رحلة العميل' });
  var paintS = function (quiet) {
    var at = stages.findIndex(function (s2) { return s2[0] === cur; });
    rail.innerHTML = ''; stages.forEach(function (s2, i) { var on = i === at; rail.appendChild(el('li', { class: on ? 'is-on' : i < at ? 'is-dn' : '' }, [el('button', { type: 'button', 'aria-current': on ? 'step' : null, onclick: function () { cur = s2[0]; paintS(); } }, [el('span', { class: 'pq-rail-t', 'aria-hidden': 'true' }, [tile3(s2[2], on ? 'k-teal' : i < at ? 'k-green' : 'slate')]), el('span', { class: 'pq-rail-x' }, [el('small', { text: 'المرحلة ' + (i + 1) }), el('b', { text: s2[1] }), el('em', { text: s2[3] })])])])); });
    mbox.hidden = cur !== 'msg'; dev.hidden = cur === 'msg'; /* الإطار لا يُزال من الصفحة فلا يُعاد تحميله */
    if (cur === 'msg') simMsg(mbox, { slot: no ? 'noelig' : 'offer', id: x.id, note: fillNote(ST.res.note || x.team_note || '', x, calc((ST.cfg && ST.cfg.cfg) || {}, ST.qt)) }, x); else if (!quiet) post();
  };
  var close = function () { window.removeEventListener('message', onMsg); document.removeEventListener('keydown', esc); ov.remove(); };
  var esc = function (e) { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
  var ov = el('div', { class: 'pq-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'معاينة قبل الإرسال' }, [el('div', { class: 'pq-dlg pq-sim2' }, [
    el('div', { class: 'hd' }, [tile('device-mobile', 'teal'), el('div', { class: 'pq-sim2-t' }, [el('b', { text: 'معاينة قبل الإرسال — ' + x.no }), el('small', { text: 'ببيانات هذا الطلب والحسبة والرد الحاليين · تتنقل كالعميل تمامًا · رمز التحقق أي 6 أرقام · لا يُرسل شيء' })]), el('span', { class: 'pq-sp' }, [btn('', { ic: 'x', aria: 'إغلاق', on: close })])]),
    el('div', { class: 'pq-sim2-b' }, [rail, stage])])]);
  /* الإطار يُحمَّل مرة واحدة ويبقى — تنقل المراحل لا يعيد تحميله */
  document.body.appendChild(ov); paintS();
}
/* مكوّنات محرّر «عرض سعر منتج» في الأهلية (platform.js eqKit) — نفس الحقول والمقاطع وحقل المبلغ ريال/هللة والتقويم */
function kit() { try { return window.__teraApp && window.__teraApp.eqKit ? window.__teraApp.eqKit() : null; } catch (e) { return null; } }
function nn(v) { return (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function dmy(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; }
/* عقود العميل المفتوحة (admin_client_open_plans — نفس eqOpenPlans) لمن له حساب */
function openPlans() { var uid = ST.uid; if (!uid) return { st: 'ok', L: [] }; var S0 = (ST.opc = ST.opc || {})[uid] || (ST.opc[uid] = { st: '', L: [] });
  if (!S0.st && window.__teraApp && window.__teraApp.rpc) { S0.st = 'load'; window.__teraApp.rpc('admin_client_open_plans', { p_user: uid }).then(function (j) { S0.L = j && j.ok ? (j.contracts || []) : []; S0.st = 'ok'; draw(); }, function () { S0.st = 'err'; draw(); }); }
  return S0; }
/* موضع المنتج في قوائم النموذج من رمزه */
function prodLoc(l) { var CAT = (ST.cfg || {}).cat || {}, sku = l.sku || ''; l.type = ''; l.br = ''; l.other = false;
  if (/^pp:/.test(sku)) { l.type = 'prepaid'; return; }
  Object.keys(CAT.cats || {}).forEach(function (k) { (CAT.cats[k].br || []).forEach(function (b) { if (sku && (b.p || []).some(function (p) { return p.sku === sku; })) { l.type = k; l.br = b.n; } }); });
  if (!l.type && l.name) { l.type = 'custom'; } }
/* eg11QtyCalc نفسها: قيمة المنتج هي الأساس — سعر الوحدة يحسب الكمية، والكمية أو القيمة تحسب سعر الوحدة، وإن لم تنقسم تُرفع القيمة (لا تُنقص) مع ملاحظة */
function qtyCalc(l, src) {
  if (src === 'value' || !(Number(l.vbase) > 0)) l.vbase = Number(l.value) || 0;
  var V = Number(l.vbase) || 0, q = Number(l.qty) || 0, u = Number(l.unit) || 0; l.qnote = null;
  var up = function (n) { return Math.ceil(n * 100 - 1e-6) / 100; };
  var put = function (nv) { l.value = String(nv); if (Math.abs(nv - V) > 0.004) l.qnote = { from: V, to: nv, q: q, u: u }; };
  /* بطاقات مسبقة الدفع: سعر البطاقة ثابت والعدد صحيح دائمًا — القيمة تُقرَّب لأقرب عدد كامل من البطاقات (للأعلى افتراضيًا، ويمكن اختيار الأقل) */
  if (l.type === 'prepaid' && u > 0 && src !== 'unit') {
    if (src === 'value' && V > 0) { q = Math.max(1, Math.ceil(V / u - 1e-9)); l.qty = String(q); put(r2(q * u)); if (l.qnote && q > 1) l.qnote.down = { q: q - 1, v: r2((q - 1) * u) }; }
    else { if (!(q > 0)) { q = 1; l.qty = '1'; } l.value = String(r2(q * u)); l.vbase = r2(q * u); }
    return;
  }
  if (src === 'unit') { if (V > 0 && u > 0) { q = Math.max(1, Math.ceil(V / u - 1e-9)); l.qty = String(q); put(r2(q * u)); if (l.type === 'prepaid' && l.qnote && q > 1) l.qnote.down = { q: q - 1, v: r2((q - 1) * u) }; } }
  else { if (!(q > 0)) { q = 1; l.qty = '1'; } if (V > 0) { u = up(V / q); l.unit = String(u); put(r2(q * u)); } else if (src === 'qty' && u > 0) l.value = String(r2(q * u)); }
}
/* «توزيع مبلغ» — نفس eg11Dist وخوارزمية elig_quote_calc (dist): مبلغ واحد يوزَّع على البنود المختارة بالتساوي أو حسب مبالغها، بالهللة والباقي للأولى، والأساس البنود أو الإجمالي شامل الضريبة */
function distRun(Q, c, Z) {
  var V = c.value, rt = c.vat_rate / 100, pb = c.pvat ? V : 0, pv = r2(pb * rt), A = Number(Z.amt) || 0;
  if (!(V > 0)) return 'أدخل قيمة المنتج أولًا.'; if (!(A > 0)) return 'أدخل المبلغ المراد توزيعه.';
  var R = c.items.filter(function (i) { return i.cfg || String(i.t || '').trim().length >= 2; }); if (!R.length) return 'اختر بندًا واحدًا على الأقل في «البنود» ليُوزَّع عليه المبلغ.';
  var T = Z.vat === 'inc' ? (Z.prod === 'inc' ? A : r2(V + pv + A)) : (Z.prod === 'inc' ? r2(A - V) : A);
  if (T <= 0 || (Z.vat === 'inc' && Z.prod === 'inc' && A <= V + pv)) return 'المبلغ أقل من قيمة المنتج' + (pv ? ' وضريبتها' : '') + ' (' + nn(r2(V + (Z.vat === 'inc' ? pv : 0))) + ' ر.س) — لا يبقى شيء للبنود.';
  var prop = Z.how === 'prop', W = R.reduce(function (a, i) { return a + Math.max(0, i.amt); }, 0), cnt = R.length; if (prop && !(W > 0)) prop = false;
  var split = function (h) { var a = R.map(function (i) { return prop ? Math.floor(h * Math.max(0, i.amt) / W) : Math.floor(h / cnt); }), left = h - a.reduce(function (x, y) { return x + y; }, 0); for (var k = 0; k < a.length && left > 0; k++) { a[k]++; left--; } return a; };
  var S = T;
  if (Z.vat === 'inc') {
    var frac = prop ? R.filter(function (i) { return i.vat; }).reduce(function (a, i) { return a + Math.max(0, i.amt); }, 0) / W : R.filter(function (i) { return i.vat; }).length / cnt;
    var S0 = r2((T - V - pb * rt) / (1 + rt * frac)), best = S0, bd = null;
    for (var t = -6; t <= 6; t++) { var tr = r2(S0 + t * 0.01); if (tr < 0) continue; var a2 = split(Math.round(tr * 100)), hh = 0; a2.forEach(function (v, k) { if (R[k].vat) hh += v; });
      var off = T - (V + tr + r2((pb + hh / 100) * rt)); if (bd === null || Math.abs(off) < bd) { bd = Math.abs(off); best = tr; } }
    S = best;
  }
  if (S < 0.01 * cnt) return 'المبلغ لا يكفي للبنود المختارة.';
  var out = split(Math.round(S * 100));
  R.forEach(function (i, k) { var l = Q.items.filter(function (y) { return y.id === i.id; })[0]; if (l) { l.amt = String(out[k] / 100); l.man = true; } });
  var c2 = calc((ST.cfg && ST.cfg.cfg) || {}, Q);
  Z.res = 'وُزّع على ' + (cnt === 1 ? 'بند واحد' : cnt === 2 ? 'بندين' : cnt + (cnt <= 10 ? ' بنود' : ' بندًا')) + ' — قبل الضريبة ' + nn(c2.sub) + ' · الإجمالي شامل الضريبة ' + nn(c2.total) + ' ر.س';
  return '';
}
function distBox(Q, c, K) {
  var UD = K.dist ? K.dist() : { on: true, prod: 'inc', vat: 'inc', how: 'eq' }; if (!UD.on) return null;
  var Z = ST.ds || (ST.ds = { on: false, amt: '', prod: UD.prod, vat: UD.vat, how: UD.how, err: '', res: '' });
  var head = el('div', { class: 'eg13-ds-h' }, [K.seg(Z.on ? 'd' : 'm', [['m', 'إدخال يدوي'], ['d', 'توزيع مبلغ']], function (v) { Z.on = v === 'd'; Z.err = ''; draw(); })]);
  if (!Z.on) return el('div', { class: 'eg13-ds' }, [head]);
  var pv = c.pvat ? r2(c.value * c.vat_rate / 100) : 0, n = c.items.filter(function (i) { return i.cfg || String(i.t || '').trim().length >= 2; }).length;
  var what = Z.prod === 'inc' ? (Z.vat === 'inc' ? 'المبلغ = الإجمالي الذي يدفعه العميل (المنتج والبنود والضريبة).' : 'المبلغ = قيمة المنتج والبنود قبل الضريبة، وتُضاف الضريبة عليه.') : (Z.vat === 'inc' ? 'المبلغ = البنود وضريبتها فوق قيمة المنتج' + (pv ? ' وضريبته' : '') + '.' : 'المبلغ = البنود قبل الضريبة فوق قيمة المنتج، وتُضاف الضريبة.');
  var sg = function (k, opts) { return K.seg(Z[k], opts, function (v) { Z[k] = v; Z.res = ''; draw(); }); };
  return el('div', { class: 'eg13-ds is-on' }, [head,
    el('div', { class: 'eg12-g2' }, [K.fld('المبلغ (ر.س)', K.money(Z.amt, function (v) { Z.amt = v; Z.res = ''; }, { label: 'المبلغ المراد توزيعه' }), 'مثال: 5000'), K.fld('طريقة التوزيع', sg('how', [['eq', 'بالتساوي'], ['prop', 'حسب المبالغ الحالية']]))]),
    el('div', { class: 'eg12-g2' }, [K.fld('قيمة المنتج', sg('prod', [['inc', 'المبلغ يشملها'], ['exc', 'خارج المبلغ']])), K.fld('الضريبة', sg('vat', [['inc', 'شامل الضريبة'], ['exc', 'قبل الضريبة']]))]),
    el('small', { class: 'eg9-hint', text: what + ' يُوزَّع على البنود المختارة في «البنود»: ' + (n === 1 ? 'بند واحد' : n === 2 ? 'بندان' : n + (n <= 10 ? ' بنود' : ' بندًا')) + '.' }),
    Z.err ? el('div', { class: 'eg10-warn', role: 'alert', text: Z.err }) : null, Z.res ? el('div', { class: 'eg13-ds-ok' }, [ui('check-circle', 16), Z.res]) : null,
    K.acts([K.main('توزيع المبلغ', { ic: 'coins', on: function () { Z.res = ''; Z.err = distRun(Q, calc((ST.cfg && ST.cfg.cfg) || {}, Q), Z); saveQuote(); draw(); } })])]);
}
/* عرض السعر: نفس محرّر «عرض سعر منتج» في طلبات التحقق من الأهلية — المنتج ← البنود ← خطة الدفع، والملخص الجانبي «ما يظهر للعميل» و«تفصيل البنود»، والإجمالي الحي في شريط الحفظ */
function qtTab(x) {
  var cfg = (ST.cfg && ST.cfg.cfg) || { fees: [] }, edit = x.st === 'filled' && !!x.recv_at, K = kit();
  if (x.st === 'sent') return card('currency-circle-dollar', 'teal', 'عرض السعر', [el('div', { class: 'pq-note', text: 'تُفتح الحسبة بعد أن يعبّئ العميل بياناته ويستلم الفريق الطلب.' })]);
  if (x.st === 'filled' && !x.recv_at) return card('currency-circle-dollar', 'teal', 'عرض السعر', [el('div', { class: 'pq-note', text: 'استلم الطلب أولًا (زر «استلام الطلب» أعلى الصفحة) — تصل العميل رسالة «استلمنا طلبك» وتُفتح الحسبة.' })]);
  if (!K) return card('currency-circle-dollar', 'teal', 'عرض السعر', [el('div', { class: 'pq-note', text: 'جارٍ التحميل…' })]);
  var Q = edit ? ST.qt : initQt(x), RD = rulesOf(cfg);
  if (!Array.isArray(Q.items)) Q.items = RD.filter(function (r) { return r.kind !== 'manual'; }).map(function (r) { return { id: r.k, man: false }; }); /* عرض جديد: البنود المحسوبة مختارة تلقائيًا (كالأهلية) */
  var c = calc(cfg, Q), rt = c.vat_rate / 100, pct = Math.round(c.vat_rate) + '%';
  var ch = function () { saveQuote(); draw(); }, set = function () { saveQuote(); updLive(); };
  var fld = K.fld, ro = function (v) { return el('div', { class: 'eg11-in is-ro', dir: 'ltr', text: v }); };
  var blk = function (t, ic, body) { return el('section', { class: 'eg13-blk' }, [el('h4', {}, [ui(ic, 17), el('span', { text: t })]), body]); };
  var mo = function (v) { return ltr(nn(v)); };
  /* ── المنتج: بنفس قوائم نموذج العميل (نوع المنتج ← الفرع ← اسم المنتج · مسبقة الدفع ← الشركة · حسب الطلب ← الوصف)، وقيمة المنتج هي الأساس كالأهلية (eg11QtyCalc): تكتب القيمة فيُحسب سعر الوحدة من الكمية، أو تكتب سعر الوحدة فتُحسب الكمية ── */
  var L = Q.lines = Q.lines || [], CAT = (ST.cfg || {}).cat || {}, CAR = (ST.cfg || {}).carriers || [];
  L.forEach(function (l) { if (l.type === undefined) prodLoc(l); if (l.value === undefined) l.value = Number(l.unit) > 0 ? String(r2((Number(l.unit) || 0) * (Number(l.qty) || 1))) : ''; });
  var prodRows = L.map(function (l, i) { var cl = c.lines[i] || { amt: 0 }, C0 = (CAT.cats || {})[l.type], br = C0 ? (C0.br || []).filter(function (b) { return b.n === l.br; })[0] : null;
    var pick = edit ? [fld('نوع المنتج', K.sel(l.type || '', CAT.types || [], function (v) { l.type = v; l.br = ''; l.sku = ''; l.name = ''; ch(); }, { label: 'نوع المنتج', ph: 'اختر نوع المنتج' })),
      l.type === 'prepaid' ? fld('الشركة', K.sel((l.sku || '').replace(/^pp:/, ''), CAR, function (v) { l.sku = 'pp:' + v; l.name = 'بطاقات مسبقة الدفع — ' + (CAR.filter(function (o) { return o[0] === v; })[0] || [0, v])[1]; ch(); }, { label: 'الشركة', ph: 'اختر الشركة' })) : null,
      l.type === 'custom' ? fld('وصف الخدمة', K.inp(l.name, function (v) { l.name = v; set(); }, { max: '120', ph: 'اكتب الخدمة المطلوبة', label: 'وصف الخدمة', change: function () { ch(); } })) : null,
      C0 ? fld('الفرع', K.sel(l.br || '', (C0.br || []).map(function (b) { return [b.n, b.n]; }), function (v) { l.br = v; l.sku = ''; l.name = ''; ch(); }, { label: 'الفرع', ph: 'اختر الفرع' })) : null,
      C0 && l.br ? fld('اسم المنتج', K.sel(l.sku && l.sku !== '__other_p' ? l.sku : l.other ? '__other_p' : '', (br ? br.p.map(function (x) { return [x.sku, x.t]; }) : []).concat([['__other_p', 'منتج آخر غير مدرج في هذا الفرع']]), function (v) { if (v === '__other_p') { l.other = true; l.sku = ''; l.name = ''; } else { l.other = false; l.sku = v; l.name = ((br && br.p.filter(function (x) { return x.sku === v; })[0]) || {}).t || ''; } ch(); }, { label: 'اسم المنتج', ph: 'اختر المنتج' })) : null,
      C0 && l.br && l.other ? fld('اسم المنتج كما يظهر للعميل', K.inp(l.name, function (v) { l.name = v; set(); }, { max: '120', ph: 'اكتب اسم المنتج', label: 'اسم المنتج', change: function () { ch(); } })) : null].filter(Boolean)
      : [fld('اسم المنتج', el('div', { class: 'eg11-in is-ro', text: l.name || '—' }))];
    return el('div', { class: 'pq-pl1' }, [L.length > 1 ? el('div', { class: 'pq-pl1-h' }, [el('b', { text: 'المنتج ' + (i + 1) }), edit ? el('button', { type: 'button', class: 'eg13-it-x', 'aria-label': 'حذف المنتج', 'data-live-ok': '', onclick: function () { L.splice(i, 1); ch(); } }, [ui('trash', 16)]) : null]) : null,
      el('div', { class: 'eg12-g2' }, pick),
      fld('قيمة المنتج', edit ? K.money(l.value, function (v) { l.value = v; }, { label: 'قيمة المنتج', change: function () { qtyCalc(l, 'value'); ch(); } }) : ro(nn(cl.amt))),
      el('div', { class: 'eg12-g2' }, [fld(l.type === 'prepaid' ? 'عدد البطاقات' : 'الكمية', edit ? K.inp(l.qty, function (v) { l.qty = String(v).replace(/[^0-9]/g, ''); }, { num: true, ph: '1', label: 'الكمية', change: function () { qtyCalc(l, 'qty'); ch(); } }) : ro(String(l.qty))),
        i === 0 ? fld('ضريبة المنتج', edit ? K.sel(Q.pvat !== false ? 'yes' : 'no', [['yes', pct], ['no', 'بلا ضريبة']], function (v) { Q.pvat = v === 'yes'; ch(); }, { label: 'ضريبة المنتج' }) : ro(Q.pvat !== false ? pct : 'بلا ضريبة')) : el('span')]),
      fld(l.type === 'prepaid' ? 'سعر البطاقة' : 'سعر الوحدة', edit ? K.money(l.unit, function (v) { l.unit = v; }, { label: 'سعر الوحدة', change: function () { qtyCalc(l, 'unit'); ch(); } }) : ro(nn(l.unit)), l.type === 'prepaid' ? 'ثابت — يحدد عدد البطاقات' : 'يُحسب من القيمة والكمية'),
      l.qnote ? el('div', { class: 'eg10-warn pq-qn' }, [el('span', { text: (l.type === 'prepaid' ? 'عدد البطاقات صحيح دائمًا — ' : '') + 'رُفعت قيمة المنتج من ' + nn(l.qnote.from) + ' إلى ' + nn(l.qnote.to) + ' ر.س: ' + (l.qty) + ' × ' + nn(l.unit) + ' ر.س.' }),
        edit && l.qnote.down ? btn('بدلًا منه: ' + l.qnote.down.q + ' بطاقة = ' + nn(l.qnote.down.v) + ' ر.س', { ic: 'arrow-down', on: function () { l.qty = String(l.qnote.down.q); l.value = String(l.qnote.down.v); l.vbase = l.qnote.down.v; l.qnote = null; ch(); } }) : null]) : null,
      l.type === 'prepaid' && edit ? el('small', { class: 'eg9-hint', text: document.querySelector('.rqx') ? 'اكتب سعر البطاقة، ثم القيمة أو عدد البطاقات، ويُحسب الباقي تلقائيًا.' : 'بطاقات مسبقة الدفع: اكتب سعر البطاقة ثم القيمة أو العدد — العدد يبقى صحيحًا والقيمة = العدد × سعر البطاقة.' }) : null]); });
  var prodB = blk('المنتج', 'storefront', el('div', { class: 'eg13-f' }, prodRows.concat([edit ? el('button', { type: 'button', class: 'eg13-it-add', 'data-live-ok': '', onclick: function () { L.push({ type: '', br: '', name: '', sku: '', unit: '', qty: 1, value: '' }); draw(); } }, [ui('plus', 16), el('span', { text: 'إضافة منتج' })]) : null])));
  /* ── البنود ── */
  var IT = Q.items, H = Q.hide = Q.hide || [];
  var isHid = function (id) { return H.indexOf(id) >= 0; }, itOf = function (id) { return IT.filter(function (y) { return y.id === id; })[0]; }, cOf = function (id) { return c.items.filter(function (y) { return y.id === id; })[0]; };
  var ctl = function (l, ci) { var calc0 = ci ? ci.calc : null; return el('div', { class: 'eg13-it2-c' }, [
    fld('المبلغ', el('div', { class: 'eg13-it2-amt' }, [K.money(ci ? ci.amt : l.amt, function (v) { l.amt = v; l.man = true; set(); }, { label: 'مبلغ ' + ((ci && ci.t) || l.t || 'البند'), change: function () { ch(); } }),
      calc0 !== null && ci && ci.man && Math.abs(ci.amt - calc0) > 0.005 ? el('button', { type: 'button', class: 'eg13-it2-rs', 'data-live-ok': '', onclick: function () { l.man = false; delete l.amt; ch(); } }, [ui('arrow-counter-clockwise', 13), 'المحسوب ' + nn(calc0)]) : null])),
    fld('الضريبة', K.seg((ci ? ci.vat : l.vat !== false) ? 'y' : 'n', [['y', 'خاضع'], ['n', 'غير خاضع']], function (v) { l.vat = v === 'y'; ch(); })),
    fld('في عرض العميل', K.seg(isHid(l.id) ? 'm' : 's', [['s', 'بند مستقل'], ['m', 'مدمج']], function (v) { Q.hide = H.filter(function (k) { return k !== l.id; }); if (v === 'm') Q.hide.push(l.id); ch(); }))]); };
  var tog = function (r) { var i = IT.findIndex(function (y) { return y.id === r.k; }); if (i >= 0) { IT.splice(i, 1); Q.hide = H.filter(function (k) { return k !== r.k; }); } else IT.push(r.kind === 'manual' ? { id: r.k, man: true, amt: '' } : { id: r.k, man: false }); ch(); };
  var rdRows = RD.map(function (r) { var l = itOf(r.k), on = !!l, ci = on ? cOf(r.k) : null, c0 = r.kind === 'manual' ? null : readyAmt(r, c.value);
    return el('div', { class: 'eg13-it2' + (on ? ' is-on' : '') }, [
      el('label', { class: 'eg13-it2-h' }, [el('input', { type: 'checkbox', 'aria-label': 'احتساب ' + r.name, checked: on ? 'checked' : null, disabled: edit ? null : true, onchange: function () { tog(r); } }),
        el('span', { class: 'eg13-it-t' }, [el('b', { text: r.name }), el('small', { text: ruleTxt(r) + (c0 !== null ? ' · المحسوب ' + nn(c0) : '') })]),
        on && ci ? el('span', { class: 'eg13-it2-tg' }, [el('em', { class: ci.vat ? 'is-v' : 'is-nv', text: ci.vat ? 'خاضع' : 'غير خاضع' }), el('em', { class: isHid(r.k) ? 'is-m' : 'is-s', text: isHid(r.k) ? 'مدمج' : 'مستقل' }), el('b', { dir: 'ltr', text: nn(ci.amt) })]) : el('b', { class: 'eg13-it-a', text: '—' })]),
      on && edit ? ctl(l, ci) : null]); });
  var cust = IT.filter(function (y) { return /^c_\d{1,3}$/.test(String(y.id)); });
  var custRows = cust.map(function (l) { var ci = cOf(l.id); return el('div', { class: 'eg13-it2 is-on is-c' }, [
    el('div', { class: 'eg13-it2-h' }, [el('span', { class: 'eg13-it2-n' }, [ui('plus', 14)]), edit ? K.inp(l.t, function (v) { l.t = v; set(); }, { max: '60', ph: 'مسمّى البند كما يظهر للعميل', label: 'مسمّى البند', change: function () { ch(); } }) : el('b', { text: l.t || 'بند' }),
      edit ? el('button', { type: 'button', class: 'eg13-it-x', 'aria-label': 'حذف البند', 'data-live-ok': '', onclick: function () { IT.splice(IT.indexOf(l), 1); Q.hide = H.filter(function (k) { return k !== l.id; }); ch(); } }, [ui('trash', 16)]) : el('b', { class: 'eg13-it-a', dir: 'ltr', text: nn(ci ? ci.amt : l.amt) })]),
    edit ? ctl(l, ci) : null]); });
  var mrgN = c.L.filter(function (i) { return isHid(i.id); }).length;
  var mrgFld = mrgN ? el('div', { class: 'eg13-mrg' }, [fld('اسم السطر المدمج — يظهر للعميل', edit ? K.inp(Q.svc_label || K.svc, function (v) { Q.svc_label = v; set(); }, { max: '60', ph: K.svc, label: 'اسم السطر المدمج', change: function () { ch(); } }) : ro(c.svc_label), mrgN + (mrgN > 2 ? ' بنود مدمجة' : mrgN === 2 ? ' بندان مدمجان' : ' بند مدمج'))]) : null;
  var addIt = edit ? el('button', { type: 'button', class: 'eg13-it-add', 'data-live-ok': '', onclick: function () { var k = 1; while (IT.some(function (y) { return y.id === 'c_' + k; })) k++; IT.push({ id: 'c_' + k, t: '', amt: '', vat: true, man: true }); draw(); } }, [ui('plus', 16), el('span', { text: 'إضافة بند' })]) : null;
  var itB = blk('البنود', 'list', el('div', { class: 'eg13-its' }, [edit ? distBox(Q, c, K) : null].concat(RD.length ? rdRows : [K.wait('لا بنود في إعدادات «عرض سعر مبدئي» ← البنود والأسعار.')]).concat(custRows, [addIt, mrgFld])));
  /* ── خطة الدفع ── */
  var ns = []; for (var n0 = 1; n0 <= 36; n0++) ns.push([String(n0), n0 === 1 ? 'دفعة واحدة' : n0 + ' دفعات']);
  /* خطة الدفع بمحرّر الأهلية نفسه (eg11PlanEd): «بالتساوي» أو «توزيع يدوي» — تكتب مبلغ أي دفعة فتُثبَّت والباقي بالتساوي، مع العقود المفتوحة للعميل إن كان له حساب */
  var man = c.pm === 'man', O = openPlans(), mon = {};
  (O.L || []).forEach(function (k0) { (k0.pays || []).forEach(function (y) { var mk = String(y.due || '').slice(0, 7); mon[mk] = r2((mon[mk] || 0) + (Number(y.amt) || 0)); }); });
  var ocard = O.st === 'load' ? K.wait('جارٍ قراءة العقود المفتوحة…') : (O.L || []).length ? el('div', { class: 'eg16-oc' }, [el('div', { class: 'eg16-oc-h' }, [el('b', { text: 'العقود المفتوحة للعميل' }), el('small', {}, ['الالتزام الشهري الآن ', el('b', { text: nn((O.L || []).reduce(function (a, k0) { return a + (Number(k0.amount) || 0); }, 0)) })])]),
    el('div', { class: 'eg16-oc-l' }, O.L.map(function (k0) { return el('div', { class: 'eg16-oc-i' }, [el('div', {}, [ltr(k0.no || '—'), el('span', { text: nn(k0.amount) + ' / شهر' })]), el('small', { text: 'متبقٍ ' + k0.rem_n + ' من ' + k0.n + ' دفعات · آخر دفعة ' + dmy(k0.last_due) })]); }))]) : null;
  var ptog = edit ? el('div', { class: 'eg16-tog' }, [K.btn('بالتساوي', { cls: man ? '' : 'is-on', on: function () { Q.pm = 'eq'; ch(); } }), K.btn('توزيع يدوي', { cls: man ? 'is-on' : '', on: function () { Q.pm = 'man'; Q.pins = Q.pins || {}; ch(); } })]) : null;
  var hasOC = (O.L || []).length > 0;
  var prow = c.plan.map(function (y) { var no = y.no, oc = mon[String(y.due || '').slice(0, 7)] || 0, pinned = man && !!(Q.pins || {})[no], cell;
    if (man && edit) { var inp = el('input', { class: 'eg11-in eg16-amt' + (pinned ? ' is-pin' : ''), type: 'text', inputmode: 'decimal', dir: 'ltr', 'aria-label': 'مبلغ الدفعة ' + no, value: y.amount ? String(y.amount) : '' });
      inp.addEventListener('change', function () { var v = r2(Number(String(inp.value).replace(/[^0-9.]/g, '')) || 0); Q.pins = Q.pins || {}; if (v > 0) Q.pins[no] = v; else delete Q.pins[no]; ch(); });
      cell = el('div', { class: 'eg16-ac' }, [inp, pinned ? el('button', { type: 'button', class: 'eg16-unpin', 'aria-label': 'إلغاء تثبيت الدفعة ' + no, title: 'إلغاء التثبيت', 'data-live-ok': '', text: '×', onclick: function () { delete Q.pins[no]; ch(); } }) : null]); }
    else cell = mo(y.amount);
    return el('tr', { class: pinned ? 'is-pin' : '' }, [el('td', { text: String(no) }), el('td', {}, [ltr(dmy(y.due))]), el('td', {}, [cell])].concat(hasOC ? [el('td', {}, [oc ? mo(oc) : '—']), el('td', {}, [el('b', {}, [mo(r2((Number(y.amount) || 0) + oc))])])] : [])); });
  var ptbl = el('div', { class: 'eg12-tw' }, [el('table', { class: 'eg11-tbl eg16-pt' }, [el('thead', {}, [el('tr', {}, ['#', 'الاستحقاق', 'الدفعة'].concat(hasOC ? ['العقود المفتوحة', 'على العميل'] : []).map(function (h) { return el('th', { scope: 'col', text: h }); }))]), el('tbody', {}, prow)])]);
  var psum = man ? (c.planErr ? el('div', { class: 'eg10-warn', text: c.planErr }) : el('div', { class: 'eg16-ok', text: 'مجموع الخطة ' + nn(c.planSum) + ' = الإجمالي شامل الضريبة' + (Object.keys(c.pins).length ? ' · المثبّت ' + Object.keys(c.pins).length + ' والباقي بالتساوي' : ' · اكتب مبلغ أي دفعة لتثبيتها') })) : null;
  var planB = blk('خطة الدفع', 'calendar-blank', el('div', {}, [el('div', { class: 'eg12-g2' }, [fld('عدد الدفعات', edit ? K.sel(String(c.n), ns, function (v) { Q.n = v; ch(); }, { label: 'عدد الدفعات' }) : ro(String(c.n))),
    fld('تاريخ أول دفعة', edit ? K.inp(c.first, function (v) { Q.first = v; }, { type: 'date', label: 'أول دفعة', change: function () { ch(); } }) : ro(dmy(c.first)))]), el('div', { class: 'eg16-plan' }, [ocard, ptog, ptbl, psum].filter(Boolean))]));
  /* ── الملخص الجانبي ── */
  var sr = function (t, v, cls, sub) { return el('div', { class: 'eg13-sr' + (cls ? ' is-' + cls : '') }, [el('span', {}, [t, sub ? el('small', { text: sub }) : null]), el('b', {}, [v])]); };
  var ciCard = function (nm, q, u, a, t) { return el('div', { class: 'eg13-ci' }, [el('b', { class: 'eg13-ci-n', text: nm }), el('div', { class: 'eg13-ci-g' }, [el('span', {}, [el('small', { text: 'العدد' }), el('b', { text: String(q) })]), el('span', {}, [el('small', { text: 'سعر الوحدة' }), el('b', {}, [mo(u)])]), el('span', {}, [el('small', { text: 'المبلغ' }), el('b', {}, [mo(a)])]), el('span', {}, [el('small', { text: 'الضريبة' }), el('b', {}, [t > 0.004 ? mo(t) : 'غير خاضع'])])])]); };
  var clSec = el('section', { class: 'eg13-ss is-cl' }, [el('h5', {}, [ui('eye', 15), 'ما يظهر للعميل في العرض']), el('div', { class: 'eg13-ss-b' }, [
    el('h6', { text: 'البنود والرسوم' }), el('div', { class: 'eg13-cis' }, c.lines.map(function (l) { return ciCard(l.name || 'المنتج', l.qty, l.unit, l.amt, c.pvat ? r2(l.amt * rt) : 0); }).concat(c.cl.map(function (i) { return ciCard(i.t, 1, i.amt, i.amt, i.tax); }))),
    sr('المجموع قبل الضريبة', mo(c.sub)), c.vat > 0.004 ? sr('ضريبة القيمة المضافة (' + pct + ')', mo(c.vat)) : null, sr('الإجمالي شامل ضريبة القيمة المضافة', mo(c.total), 'tt'),
    el('h6', { text: 'خطة الدفع' }), sr('عدد الدفعات', c.n + (c.n > 2 ? ' دفعات' : c.n === 2 ? ' دفعتان' : ' دفعة')), sr('قيمة الدفعة', mo(c.per), 'k', c.lastAmt !== c.per ? 'الأخيرة ' + nn(c.lastAmt) : ''), sr('أول دفعة', ltr(dmy(c.first))), c.n > 1 ? sr('آخر دفعة', ltr(dmy(c.last))) : null].filter(Boolean))]);
  var detSec = el('section', { class: 'eg13-ss' }, [el('h5', {}, [ui('list', 15), 'تفصيل البنود (لك)']), el('div', { class: 'eg13-ss-b' }, c.L.length ? c.L.map(function (i) { return sr(i.t || 'بند', mo(i.amt), '', (i.vat ? 'خاضع للضريبة' : 'غير خاضع') + ' · ' + (isHid(i.id) ? 'مدمج في «' + c.svc_label + '»' : 'بند مستقل') + (i.man ? ' · معدَّل عن المحسوب' : '')); }) : [el('small', { class: 'eg9-hint', text: 'لا بنود محتسبة.' })])]);
  var sum = c.value > 0 ? [clSec, detSec] : [el('small', { class: 'eg9-hint', text: 'أدخل سعر المنتج تظهر الحسبة.' })];
  /* ── الإجمالي الحي في شريط الحفظ ── */
  var liveV = {}, liveC = function (k, t, cls) { liveV[k] = el('b', { dir: 'ltr', text: '—' }); return el('span', { class: 'eg13-live-c' + (cls ? ' is-' + cls : '') }, [el('small', { text: t }), liveV[k]]); };
  var live = el('div', { class: 'eg13-live', role: 'status', 'aria-live': 'polite', 'aria-label': 'الحسبة الحية' }, [el('span', { class: 'eg13-live-i', 'aria-hidden': 'true' }, [ui('receipt', 16)]),
    liveC('sub', 'قبل الضريبة'), liveC('vat', 'الضريبة (' + pct + ')'), liveC('tot', 'الإجمالي شامل الضريبة', 'tot'), liveC('inst', 'قيمة الدفعة')]);
  function updLive() { var L2 = calc(cfg, Q), ok = L2.value > 0; liveV.sub.textContent = ok ? nn(L2.sub) : '—'; liveV.vat.textContent = ok ? nn(L2.vat) : '—'; liveV.tot.textContent = ok ? nn(L2.total) : '—'; liveV.inst.textContent = ok ? nn(L2.per) : '—'; live.classList.toggle('is-empty', !ok); }
  updLive();
  var note = el('small', { class: 'eg12-foot-n', id: 'pq-save', text: edit ? (ST.saveMsg || 'تُحفظ الحسبة تلقائيًا.') : x.st === 'offered' ? 'أُرسل العرض — للقراءة فقط. لتعديله «سحب العرض للتعديل» أعلى الصفحة.' : 'للقراءة فقط.' });
  var foot = el('div', { class: 'eg12-foot' }, [edit ? K.acts([K.main(ST.saving ? 'جارٍ الحفظ…' : 'حفظ الحسبة', { ic: 'download-simple', disabled: !!ST.saving, on: saveNowQ })]) : null, live, note]); /* الإرسال والمحاكاة مكانهما «النتيجة المبدئية» وحدها — لا تكرار */
  return el('section', { class: 'eg9-card pq-qt' }, [el('div', { class: 'eg9-card-h' }, [el('span', { class: 'eg9-card-ic', 'aria-hidden': 'true' }, [ui('receipt', 18)]), el('h3', { text: 'عرض سعر مبدئي' })]),
    el('div', { class: 'eg13-qg' }, [el('div', { class: 'eg13-qm' }, [prodB, itB, planB]), el('aside', { class: 'eg13-qs' }, sum)]), foot]);
}

async function saveNowQ() {
  clearTimeout(ST.saveT); ST.saving = true; draw();
  try { await api('POST', '/admin/api/pq/req/' + ST.id + '/quote', ST.qt); ST.saving = false; ST.saveMsg = 'حُفظت الحسبة ✓ ' + new Date().toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }); draw(); pop(true, 'حُفظت الحسبة', ['ترجع لها متى شئت وتكملها من «عرض السعر».']); }
  catch (e) { ST.saving = false; draw(); pop(false, 'تعذّر حفظ الحسبة', [e.message]); }
}
async function saveRes() {
  ST.busy = true; draw();
  try { await api('POST', '/admin/api/pq/req/' + ST.id + '/res-save', { decision: ST.res.dec || null, note: ST.res.note || '', internal: ST.res.internal || '' }); ST.busy = false; ST.x.decision = ST.res.dec; ST.x.team_note = ST.res.note; ST.x.internal_note = ST.res.internal; draw(); pop(true, 'حُفظت النتيجة', ['لم يُرسل شيء للعميل — ترجع لها وتكملها ثم ترسلها.']); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الحفظ', [e.message]); }
}
function saveQuote() {
  clearTimeout(ST.saveT); ST.saveMsg = 'جارٍ الحفظ…';
  ST.saveT = setTimeout(async function () { try { await api('POST', '/admin/api/pq/req/' + ST.id + '/quote', ST.qt); ST.saveMsg = 'حُفظت الحسبة ✓'; } catch (e) { ST.saveMsg = 'تعذّر حفظ الحسبة: ' + e.message; } var m = document.getElementById('pq-save'); if (m) m.textContent = ST.saveMsg; }, 600);
}
function resTab(x) {
  var cfg = (ST.cfg && ST.cfg.cfg) || {}, sent = ['offered', 'noelig', 'approved', 'declined', 'done'].indexOf(x.st) >= 0, can = x.st === 'filled';
  var D = [['elig', 'مؤهَّل مبدئيًا', 'check-circle', 'k-green'], ['less', 'مؤهَّل مبدئيًا بمبلغ أقل', 'minus', 'k-yellow'], ['no', 'غير مؤهَّل', 'x-circle', 'k-red']];
  var LB = ((cfg.lib || {})[ST.res.dec] || []).filter(function (r) { return r.on !== false; }), IN = (cfg.inner || {})[ST.res.dec] || [];
  var cards = ST.res.dec && can ? el('div', { class: 'pq-rl' }, LB.map(function (r) { var on = ST.res.pick === r.t; return el('button', { type: 'button', class: 'pq-rc' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: function () { ST.res.pick = r.t; ST.res.note = r.b; draw(); } }, [el('b', { text: r.t }), el('span', { text: r.b })]); })
    .concat([el('button', { type: 'button', class: 'pq-rc is-o' + (ST.res.pick === '__o' ? ' is-on' : ''), onclick: function () { ST.res.pick = '__o'; ST.res.note = ''; draw(); } }, [el('b', { text: 'أخرى' }), el('span', { text: 'أكتب الرد بنفسي' })])])) : null;
  var chips = ST.res.dec && can && IN.length ? el('div', { class: 'pq-chp' }, IN.map(function (t) { var on = String(ST.res.internal || '').indexOf(t) >= 0; return el('button', { type: 'button', class: on ? 'is-on' : '', onclick: function () { if (on) return; ST.res.internal = (String(ST.res.internal || '').trim() ? String(ST.res.internal).trim() + '\n' : '') + t; draw(); } }, [t]); })) : null;
  return card('seal-check', 'teal', 'النتيجة المبدئية', [el('div', { class: 'pq-note', text: 'مبدئية قبل المرفقات والتقرير الائتماني — القرار النهائي يصدر في «طلبات التحقق من الأهلية».' }),
    sent ? el('div', { class: 'pq-now is-ok', text: 'أُرسلت للعميل: ' + (x.dec_t || '') + (x.decline_reason ? ' · سبب الاعتذار: ' + x.decline_reason : '') }) : null,
    el('div', { class: 'pq-dec', role: 'radiogroup', 'aria-label': 'النتيجة' }, D.map(function (d) { var on = ST.res.dec === d[0]; return el('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', class: 'egl-kpi is-' + d[3] + (on ? ' is-on' : ''), disabled: !can, 'data-live-ok': '', onclick: function () { ST.res.dec = d[0]; ST.res.note = ''; ST.res.pick = ''; draw(); } }, [tile(d[2], d[3]), el('span', { class: 'egl-kpi-t' }, [el('b', { style: 'font-size:15px', text: d[1] })])]); })),
    ST.res.dec && can ? el('div', { class: 'pq-ch', text: 'الردود الجاهزة' }) : null, cards,
    ST.res.dec || ST.res.note ? el('label', { class: 'pq-fld' }, ['نص الرد للعميل', el('small', { text: 'عدّل عليه إن احتجت — {الاسم} و{رقم الطلب} و{المبلغ} تُستبدل عند الإرسال' }), el('textarea', { disabled: !can, rows: '3', maxlength: '600', oninput: function (e) { ST.res.note = e.target.value; } }, [ST.res.note || ''])]) : null,
    el('label', { class: 'pq-fld' }, ['ملاحظة داخلية', el('small', { text: 'لا تصل العميل' }), chips, el('textarea', { disabled: !can, maxlength: '1000', oninput: function (e) { ST.res.internal = e.target.value; } }, [ST.res.internal])]),
    can ? el('div', { class: 'pq-acts2' }, [ST.res.dec ? btn('معاينة قبل الإرسال', { ic: 'device-mobile', on: simOpen }) : null, btn(ST.res.dec === 'no' ? 'إرسال النتيجة للعميل' : 'إرسال العرض والنتيجة للعميل', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: !ST.res.dec || ST.busy, on: offer }),
      btn('حفظ والإكمال لاحقًا', { ic: 'download-simple', disabled: ST.busy, on: saveRes })]) : null,
    x.st === 'sent' ? el('div', { class: 'pq-note', text: 'يتاح بعد أن يعبّئ العميل بياناته.' }) : null]);
}
async function offer() {
  var x = ST.x, note = String(ST.res.note || '').trim();
  if (!note) { ST.tab = 'res'; draw(); return pop(false, 'اختر ردًا للعميل', ['اختر ردًا من «الردود الجاهزة» أو اكتب ردك.']); }
  if (ST.res.dec !== 'no' && !(calc((ST.cfg && ST.cfg.cfg) || {}, ST.qt).value > 0)) { ST.tab = 'qt'; draw(); return pop(false, 'أدخل سعر المنتج', ['جهّز الحسبة أولًا من تبويب «عرض السعر».']); }
  ST.busy = true; draw();
  try { var j = await api('POST', '/admin/api/pq/req/' + x.id + '/offer', { decision: ST.res.dec, note: note, internal: ST.res.internal, quote: ST.qt }); ST.busy = false; pop(sentOk(j), ST.res.dec === 'no' ? 'أُرسلت النتيجة' : 'أُرسل العرض والنتيجة', sentLines(j)); openReq(x.id); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الإرسال', [e.message]); }
}
async function resend() { try { var j = await api('POST', '/admin/api/pq/req/' + ST.id + '/resend', {}); pop(sentOk(j), 'أُعيد إرسال الرابط', sentLines(j)); openReq(ST.id); } catch (e) { pop(false, 'تعذّر الإرسال', [e.message]); } }
async function withdraw() { try { await api('POST', '/admin/api/pq/req/' + ST.id + '/withdraw', {}); pop(true, 'سُحب العرض', ['عدّل الحسبة أو النتيجة ثم أرسل من جديد.']); openReq(ST.id); } catch (e) { pop(false, 'تعذّر السحب', [e.message]); } }
function cancel() {
  var box = el('div', { class: 'pq-ov', role: 'dialog', 'aria-modal': 'true' }, [el('div', { class: 'pq-pop' }, [tile('x-circle', 'red', true), el('b', { text: 'إلغاء الطلب ' + ST.x.no + '؟' }), el('span', { class: 'pq-mut', text: 'يُغلق الطلب ويتوقف الرابط.' }), el('div', { class: 'pq-row' }, [
    btn('نعم، ألغِ الطلب', { cls: 'is-pri', on: async function () { box.remove(); try { await api('POST', '/admin/api/pq/req/' + ST.id + '/cancel', {}); pop(true, 'أُلغي الطلب'); openReq(ST.id); } catch (e) { pop(false, 'تعذّر الإلغاء', [e.message]); } } }), btn('تراجع', { on: function () { box.remove(); } })])])]);
  document.body.appendChild(box);
}

/* ── إرسال رابط ── */
function sendDlg() {
  var s = ST.send, close = function () { ST.dlg = null; draw(); };
  /* نموذج «عرض جديد» في القسم الجديد (rq-kinds.js): العرض هناك، والإرسال من هنا */
  try { var NV = R.closest('.rqm-mk') && window.__rqKinds && window.__rqKinds.send && window.__rqKinds.send({ s: s, close: function () { ST.send = { name: '', phone: '', email: '', via: 'both' }; close(); }, post: function (o) { return api('POST', '/admin/api/pq/send', o); }, after: loadList, page: pvLink('verify'), pv: msgPreview }); if (NV) return el('div', { class: 'pq-ov' }, [NV]); } catch (e) { try { console.error('[rq-new]', e); } catch (z) { void z; } }
  return el('div', { class: 'pq-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'إرسال رابط عرض سعر' }, [el('div', { class: 'pq-dlg' }, [
    el('div', { class: 'hd' }, [tile('paper-plane-tilt', 'navy'), el('b', { text: 'إرسال رابط عرض سعر' }), el('span', { class: 'pq-sp' }, [btn('', { ic: 'x', aria: 'إغلاق', on: close })])]),
    el('div', { class: 'bd' }, [el('label', { class: 'pq-fld' }, ['اسم العميل', el('small', { text: 'اختياري' }), el('input', { value: s.name, maxlength: '80', oninput: function (e) { s.name = e.target.value; } })]),
      el('label', { class: 'pq-fld' }, ['رقم الجوال', el('div', { class: 'pq-cc' }, [el('input', { dir: 'ltr', inputmode: 'numeric', placeholder: '5XXXXXXXX', value: s.phone, oninput: function (e) { s.phone = e.target.value; } }), el('span', { dir: 'ltr', text: '+966' })]), el('small', { text: 'بدون صفر في البداية' })]),
      el('label', { class: 'pq-fld' }, ['البريد الإلكتروني', el('small', { text: 'اختياري' }), el('input', { dir: 'ltr', value: s.email, oninput: function (e) { s.email = e.target.value; } })]),
      el('label', { class: 'pq-fld' }, ['وسيلة الإرسال', el('select', { onchange: function (e) { s.via = e.target.value; } }, [['both', 'واتساب والبريد'], ['wa', 'واتساب'], ['email', 'البريد']].map(function (o) { return el('option', { value: o[0], text: o[1], selected: s.via === o[0] ? 'selected' : null }); }))]),
      el('div', { class: 'pq-note', text: 'الرسالة من قالب «إرسال الرابط» المعتمد في الإعدادات، والرابط في زرّها. يدخل العميل برمز على جواله ثم رمز على بريده (إن أدخلت البريد)، ثم ينتقل مباشرة إلى النموذج وبياناته معبأة.' }),
      el('div', { class: 'pq-row' }, [btn('معاينة الرسالة', { ic: 'eye', on: function () { var bx = document.getElementById('pq-sdpv'); if (bx) msgPreview(bx, { slot: 'link', name: s.name || 'اسم العميل' }); } }),
        el('a', { class: 'eg9-btn', href: pvLink('verify'), target: '_blank', rel: 'noopener' }, [ui('link-simple', 16), 'معاينة صفحة الرابط'])]), el('div', { id: 'pq-sdpv' })]),
    el('div', { class: 'ft' }, [btn('إرسال الرابط', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: ST.busy, on: doSend }), btn('إلغاء', { on: close })])])]);
}
async function doSend() {
  var s = ST.send; ST.busy = true; draw();
  try {
    var j = await api('POST', '/admin/api/pq/send', { name: s.name, phone: s.phone, email: s.email, via: s.via });
    ST.busy = false; ST.dlg = null; ST.send = { name: '', phone: '', email: '', via: 'both' };
    pop(sentOk(j), 'أُرسل الرابط — ' + j.no, sentLines(j)); loadList();
  } catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الإرسال', [e.message]); }
}

/* ── مركز الإعدادات ── */
var SECS = [['fees', 'البنود والأسعار', 'currency-circle-dollar', 'k-teal'], ['replies', 'ردود الفريق', 'chat-circle-dots', 'k-blue'], ['reasons', 'أسباب الاعتذار', 'x-circle', 'k-red'], ['msgs', 'قوالب الإرسال', 'paper-plane-tilt', 'k-purple'], ['link', 'الرابط', 'link-simple', 'k-char'], ['fields', 'حقول النموذج', 'clipboard-text', 'k-green'], ['acks', 'الإقرارات', 'seal-check', 'k-orange'], ['pages', 'معاينة صفحات الرابط', 'eye', 'k-blue'], ['num', 'الترقيم', 'hash', 'k-yellow']];
/* صفحات رابط العميل — تُفتح معاينتها بالإعدادات الحالية وبيانات مثال، ولا يُرسل شيء */
var PAGES = [['verify', 'الدخول: التحقق البشري ← رمز الجوال ← رمز البريد', 'shield-check', 'k-char'], ['again', 'العودة لإكمال الطلب: رمز واحد بوسيلة يختارها', 'arrows-clockwise', 'k-char'], ['form', 'نموذج الطلب (8 خطوات) والإقرارات', 'clipboard-text', 'k-blue'], ['filled', 'تم الإرسال — مع «تعديل بياناتي»', 'check-circle', 'k-teal'], ['offer', 'العرض والنتيجة — الموافقة أو الاعتذار', 'receipt', 'k-purple'], ['approved_new', 'بعد الموافقة — عميل جديد (أنشئ حسابك)', 'user-circle', 'k-green'], ['approved_old', 'بعد الموافقة — عميل حالي (ادخل حسابك)', 'users-three', 'k-green'], ['noelig', 'نتيجة «غير مؤهَّل»', 'x-circle', 'k-red'], ['declined', 'تأكيد الاعتذار', 'chat-circle-dots', 'k-grey']];
function pvLink(page) { return '/pq/?preview=' + page; }
async function openSet() { await loadCfg(true); ST.set = clone(ST.cfg ? ST.cfg.cfg : {}); ST.pad = ST.cfg && ST.cfg.num ? ST.cfg.num.padding : 4; ST.base = setSnap(); draw(); }
/* إعدادات العرض المبدئي في القسم الجديد «العروض والأسعار» (rq-kinds.js): العرض هناك، والبيانات والحفظ من هنا */
function setSnap() { var C = ST.set || {}; C.lib = C.lib || {}; C.inner = C.inner || {}; ['elig', 'less', 'no'].forEach(function (k) { C.lib[k] = C.lib[k] || []; C.inner[k] = C.inner[k] || []; }); C.fees = C.fees || []; C.reasons = C.reasons || []; C.acks = C.acks || []; C.fields = C.fields || {}; FLD.forEach(function (f) { C.fields[f[0]] = C.fields[f[0]] || [1, 1]; }); C.link = C.link || {}; C.offer = C.offer || {}; C.msgs = C.msgs || {}; Object.keys(MSG_T).forEach(function (k) { C.msgs[k] = C.msgs[k] || { key: '', product: 'عرض سعر مبدئي' }; }); return JSON.stringify([C, ST.pad]); }
var ONS = null; window.__pqSX = { ST: ST, FLD: FLD, PAGES: PAGES, KT: KIND_T, MT: MSG_T, page: pvLink, pv: msgPreview, on: function (f) { ONS = f; }, load: function () { if (ST.base && ST.set && ST.cfg) return; ST.err = ''; openSet(); }, dirty: function () { return !!ST.base && JSON.stringify([ST.set, ST.pad]) !== ST.base; }, undo: function () { var b = JSON.parse(ST.base); ST.set = b[0]; ST.pad = b[1]; draw(); }, save: function () { return saveSet(); } };
function setView() {
  var back = el('div', { class: 'pq-row' }, [btn('قائمة الطلبات', { ic: 'caret-right', on: function () { ST.view = 'list'; loadList(); } })]);
  if (!ST.set || !ST.cfg) return [back, ST.err ? el('div', { class: 'pq-note pq-err', role: 'alert', text: ST.err }) : el('div', { class: 'egl-card pq-mut', text: 'جارٍ التحميل…' })];
  var C = ST.set, can = !!ST.cfg.can_edit, dis = can ? null : true, b = [];
  var inp = function (o, k, a) { return el('input', Object.assign({ value: o[k] == null ? '' : o[k], disabled: dis, oninput: function (e) { o[k] = e.target.value; } }, a || {})); };
  var chk = function (o, k) { return el('input', { type: 'checkbox', class: 'pq-sw', checked: !!o[k], disabled: dis, onchange: function (e) { o[k] = e.target.checked; } }); };
  var listEd = function (arr, ph) { return [el('div', { style: 'display:flex;flex-direction:column;gap:8px' }, arr.map(function (t, i) { return el('div', { class: 'pq-row pq-fld', style: 'flex-wrap:nowrap' }, [el('input', { value: t, disabled: dis, oninput: function (e) { arr[i] = e.target.value; } }), can ? btn('حذف', { ic: 'trash', on: function () { arr.splice(i, 1); draw(); } }) : null]); })), can ? el('div', {}, [btn(ph, { ic: 'plus', on: function () { arr.push(''); draw(); } })]) : null]; };
  if (ST.sec === 'fees') {
    b = [el('div', { style: 'overflow-x:auto' }, [el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, ['البند', 'الطريقة', 'القيمة', 'الشريحة', 'خاضع للضريبة', 'مفعّل', ''].map(function (t) { return el('th', { text: t }); }))]), el('tbody', {}, (C.fees || []).map(function (f, i) {
      return el('tr', {}, [el('td', {}, [inp(f, 'name')]), el('td', {}, [el('select', { disabled: dis, onchange: function (e) { f.kind = e.target.value; draw(); } }, Object.keys(KIND_T).map(function (k) { return el('option', { value: k, text: KIND_T[k], selected: f.kind === k ? 'selected' : null }); }))]),
        el('td', {}, [f.kind === 'manual' ? '—' : inp(f, 'value', { type: 'number', min: '0', step: '0.01', dir: 'ltr' })]), el('td', {}, [f.kind === 'step' ? inp(f, 'step', { type: 'number', min: '0', dir: 'ltr' }) : '—']), el('td', {}, [chk(f, 'taxable')]), el('td', {}, [chk(f, 'active')]),
        el('td', {}, [can ? btn('', { ic: 'trash', aria: 'حذف البند', on: function () { C.fees.splice(i, 1); draw(); } }) : null])]);
    }))])]), can ? el('div', {}, [btn('إضافة بند', { ic: 'plus', on: function () { C.fees.push({ k: 'u' + Date.now().toString(36), name: '', kind: 'manual', value: 0, step: 0, taxable: true, active: true }); draw(); } })]) : null,
      el('div', { class: 'pq-note', text: 'بدأت القيم منسوخة من إعدادات الأهلية، وتعديلها هنا لا يغيّر الأهلية. «لكل شريحة»: القيمة × عدد الشرائح الكاملة من قيمة المنتج. الضريبة ' + Math.round(((ST.cfg.cfg || {}).vat || {}).rate || 0) + '% من إعداد المنصة الموحّد.' })];
  }
  if (ST.sec === 'replies') { /* مكتبة الردود الجاهزة لكل نتيجة + ملاحظات داخلية جاهزة */
    C.lib = C.lib || { elig: [], less: [], no: [] }; C.inner = C.inner || { elig: [], less: [], no: [] };
    var rk = ST.rsec || 'elig', RL = C.lib[rk] = C.lib[rk] || [], IL = C.inner[rk] = C.inner[rk] || [];
    b = [el('div', { class: 'pq-seg', role: 'tablist' }, [['elig', 'مؤهَّل مبدئيًا'], ['less', 'بمبلغ أقل'], ['no', 'غير مؤهَّل']].map(function (o) { return el('button', { type: 'button', role: 'tab', 'aria-selected': rk === o[0] ? 'true' : 'false', class: rk === o[0] ? 'is-on' : '', onclick: function () { ST.rsec = o[0]; draw(); } }, [o[1] + ' (' + (C.lib[o[0]] || []).length + ')']); })),
      el('div', { class: 'pq-note', text: 'تظهر بطاقات للموظف عند اختيار النتيجة، ويصل نص الرد للعميل. المتغيرات: {الاسم} · {رقم الطلب} · {المبلغ} (قيمة المنتج المعتمدة).' })]
      .concat(RL.map(function (r, i) { return el('div', { class: 'egl-card' }, [el('div', { class: 'pq-row', style: 'justify-content:space-between' }, [el('label', { class: 'pq-fld', style: 'flex:1' }, ['العنوان', inp(r, 't')]), el('label', { class: 'pq-row', style: 'gap:6px' }, [chk(r, 'on'), 'مفعّل'])]),
        el('label', { class: 'pq-fld' }, ['النص الذي يصل العميل', el('textarea', { disabled: dis, rows: '3', oninput: function (e) { r.b = e.target.value; } }, [r.b || ''])]), can ? el('div', {}, [btn('حذف', { ic: 'trash', on: function () { RL.splice(i, 1); draw(); } })]) : null]); }),
      [can ? el('div', {}, [btn('إضافة رد', { ic: 'plus', on: function () { RL.push({ t: '', b: '', on: true }); draw(); } })]) : null, el('div', { class: 'pq-ch', style: 'margin-top:8px', text: 'ملاحظات داخلية جاهزة (لا تصل العميل)' })], listEd(IL, 'إضافة ملاحظة'));
  }
  if (ST.sec === 'reasons') b = [(C.reasons || []).length ? null : el('div', { class: 'pq-note', text: 'لا أسباب بعد — يظهر للعميل «أخرى» فقط ويكتب سببه.' })].concat(listEd(C.reasons = C.reasons || [], 'إضافة سبب'), [el('div', { class: 'pq-note', text: '«أخرى» تظهر دائمًا في آخر القائمة.' })]);
  if (ST.sec === 'msgs') {
    var tp = ST.cfg.tpls || [];
    b = Object.keys(MSG_T).map(function (slot) {
      var m = (C.msgs = C.msgs || {})[slot] = C.msgs[slot] || { key: '', product: 'عرض سعر مبدئي' }, need = MSG_T[slot][1], list = tp.filter(function (t) { return !need || t.link; });
      var box = el('div', {});
      msgPreview(box, { slot: slot, key: m.key, product: m.product });
      return el('div', { class: 'pq-g2', style: 'align-items:start;border-bottom:1px solid #EEF2F6;padding-bottom:14px' }, [el('div', { style: 'display:flex;flex-direction:column;gap:10px' }, [el('b', { text: MSG_T[slot][0] }),
        el('label', { class: 'pq-fld' }, ['القالب من فهرس القوالب (المعتمد فقط)', el('select', { disabled: dis, onchange: function (e) { m.key = e.target.value; draw(); } }, list.map(function (t) { return el('option', { value: t.key, text: t.code + ' · ' + t.title, selected: t.key === m.key ? 'selected' : null }); }))]),
        el('label', { class: 'pq-fld' }, ['قيمة المتغير {product}', inp(m, 'product', { maxlength: '80', onchange: function () { draw(); } }), slot !== 'link' ? el('small', { text: 'اكتب {منتج العميل} ليُستبدل باسم المنتج الذي كتبه العميل (المعاينة بمثال).' }) : null]),
        need ? el('small', { class: 'pq-mut', text: 'تظهر هنا القوالب التي يحمل زرّها الرابط فقط.' }) : null,
        el('a', { class: 'eg9-btn', href: pvLink(slot === 'link' ? 'verify' : slot === 'offer' ? 'offer' : slot === 'noelig' ? 'noelig' : 'declined'), target: '_blank', rel: 'noopener' }, [ui('eye', 16), 'معاينة الصفحة التي يفتحها العميل'])]), box]);
    }).concat([el('div', { class: 'pq-note', text: 'لا يُنشأ هنا أي قالب: تختار من القوالب المعتمدة في فهرس القوالب وتغيّر قيمة المتغير فقط. المعاينة كما تصل العميل على واتساب والبريد.' })]);
  }
  if (ST.sec === 'acks') {
    var AK = C.acks = (C.acks && C.acks.length ? C.acks : clone(ST.cfg.cfg.acks || []));
    b = AK.map(function (a) { return el('div', { class: 'egl-card' }, [el('div', { class: 'pq-row' }, [el('b', { text: a.k === 'bureau' ? 'الاستعلام من سمة' : a.k === 'limit' ? 'المبلغ قيد الدراسة' : a.k === 'binding' ? 'عدم الإلزام' : 'صحة البيانات ومشاركتها' }),
      el('label', { class: 'pq-row pq-sp' }, [el('input', { type: 'checkbox', class: 'pq-sw', checked: a.on !== false, disabled: dis || a.k === 'bureau' ? true : null, onchange: function (e) { a.on = e.target.checked; } }), a.k === 'bureau' ? 'إلزامي دائمًا' : 'يظهر للعميل'])]),
      el('label', { class: 'pq-fld' }, ['نص الإقرار', el('textarea', { disabled: dis, maxlength: '400', oninput: function (e) { a.t = e.target.value; } }, [a.t || ''])])]); })
      .concat([el('div', { class: 'egl-card' }, [el('b', { text: 'إقرار صفحة العرض' }), el('label', { class: 'pq-fld' }, ['قبل «أوافق على العرض»', el('textarea', { disabled: dis, maxlength: '300', oninput: function (e) { C.offer_ack = e.target.value; } }, [C.offer_ack || ''])])]),
        el('div', { class: 'pq-row' }, [el('a', { class: 'eg9-btn', href: pvLink('form'), target: '_blank', rel: 'noopener' }, [ui('eye', 16), 'معاينة النموذج والإقرارات']), el('a', { class: 'eg9-btn', href: pvLink('offer'), target: '_blank', rel: 'noopener' }, [ui('eye', 16), 'معاينة صفحة العرض'])]),
        el('div', { class: 'pq-note', text: 'تظهر الإقرارات في آخر خطوة من النموذج، ولا يُرسل الطلب إلا بالموافقة عليها كلها. إقرار الاستعلام من الشركة السعودية للمعلومات الائتمانية (سمة) إلزامي ولا يُلغى.' })]);
  }
  if (ST.sec === 'pages') b = [el('div', { class: 'pq-pg' }, PAGES.map(function (p) { return el('a', { class: 'egl-kpi is-' + p[3], href: pvLink(p[0]), target: '_blank', rel: 'noopener', style: 'text-decoration:none' }, [tile(p[2], p[3]), el('span', { class: 'egl-kpi-t' }, [el('b', { style: 'font-size:14px', text: p[1] }), el('small', { text: 'فتح المعاينة' })])]); })),
    el('div', { class: 'pq-note', text: 'كل صفحة تُفتح في تبويب جديد بالإعدادات الحالية (الحقول · الإقرارات · التحقق البشري · مدة الرابط) وببيانات مثال — لا يُرسل أي رمز أو رسالة.' })];
  if (ST.sec === 'link') b = [el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['مدة صلاحية رابط التعبئة', el('select', { disabled: dis, onchange: function (e) { (C.link = C.link || {}).hours = Number(e.target.value); } }, [12, 24, 48, 72, 96, 168].map(function (n) { return el('option', { value: String(n), text: n + ' ساعة', selected: (C.link || {}).hours === n ? 'selected' : null }); }))]),
    el('label', { class: 'pq-fld' }, ['مدة صلاحية العرض للرد', el('select', { disabled: dis, onchange: function (e) { (C.offer = C.offer || {}).hours = Number(e.target.value); } }, [12, 24, 48, 72, 96, 168].map(function (n) { return el('option', { value: String(n), text: n + ' ساعة', selected: (C.offer || {}).hours === n ? 'selected' : null }); }))])]),
    el('label', { class: 'pq-fld' }, ['بقاء الدخول بعد الخروج من الرابط', el('select', { disabled: dis, onchange: function (e) { (C.link = C.link || {}).keep = Number(e.target.value); } }, [3, 5, 10, 15, 30].map(function (n) { return el('option', { value: String(n), text: n + ' دقائق', selected: ((C.link || {}).keep || 5) === n ? 'selected' : null }); })), el('small', { text: 'إذا خرج العميل ورجع خلال هذه المدة يكمل بلا رمز جديد، وتتجدد مع نشاطه.' })]),
    el('div', { class: 'pq-note', text: 'التحقق البشري والرمز لهذا الرابط يُضبطان من «مركز الأمان ← البوابة ← المداخل». أول دخول: التحقق البشري ← رمز الجوال (واتساب) ← رمز البريد إن كان للطلب بريد. عند العودة بعد ذلك: التحقق البشري ← رمز واحد بالوسيلة التي يختارها. الرمز 6 أرقام بعدّاد صلاحية، وما يكتبه العميل يُحفظ تلقائيًا ليكمل لاحقًا.' })];
  if (ST.sec === 'fields') b = [el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, [el('th', { text: 'الحقل' }), el('th', { text: 'ظاهر' }), el('th', { text: 'إلزامي' })])]), el('tbody', {}, FLD.map(function (x) { var F = (C.fields = C.fields || {}), v = F[x[0]] = F[x[0]] || [1, 1]; return el('tr', {}, [el('td', { text: x[1] }), el('td', {}, [el('input', { type: 'checkbox', class: 'pq-sw', checked: !!v[0], disabled: dis, onchange: function (e) { v[0] = e.target.checked ? 1 : 0; if (!v[0]) v[1] = 0; draw(); } })]), el('td', {}, [el('input', { type: 'checkbox', class: 'pq-sw', checked: !!v[1], disabled: dis || !v[0] ? true : null, onchange: function (e) { v[1] = e.target.checked ? 1 : 0; } })])]); }))]),
    el('div', { class: 'pq-note', text: 'الحقول من نموذج الأهلية الفعلي. المنتج والحالة الوظيفية ثابتان. الحقول الوظيفية تظهر للموظفين فقط.' })];
  if (ST.sec === 'num') { var N = ST.cfg.num || {}; b = [el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['البادئة', el('input', { value: N.prefix || 'TR-PQ-', dir: 'ltr', disabled: true }), el('small', { text: 'معتمدة — لا تتشابه مع أي ترقيم آخر في المنصة' })]), el('label', { class: 'pq-fld' }, ['عدد الخانات', el('select', { disabled: dis, onchange: function (e) { ST.pad = Number(e.target.value); draw(); } }, [3, 4, 5, 6].map(function (n) { return el('option', { value: String(n), text: String(n), selected: ST.pad === n ? 'selected' : null }); }))])]),
    el('div', { class: 'egl-card pq-row' }, [el('span', { text: 'الرقم التالي' }), el('b', { class: 'pq-sp', dir: 'ltr', style: 'font-size:16px', text: (N.prefix || 'TR-PQ-') + (N.counter_year || new Date().getFullYear()) + '-' + String(N.next_number || 1).padStart(ST.pad || 4, '0') })]), el('div', { class: 'pq-note', text: 'يبدأ العدّاد من جديد كل سنة، ولا يُعاد استخدام أي رقم.' })]; }
  var cur = SECS.filter(function (s) { return s[0] === ST.sec; })[0];
  return [el('div', { class: 'pq-row' }, [btn('قائمة الطلبات', { ic: 'caret-right', on: function () { ST.view = 'list'; loadList(); } }), can ? el('span', { class: 'pq-sp' }, [btn('حفظ الإعدادات', { cls: 'is-pri', ic: 'check', disabled: ST.busy, on: saveSet })]) : el('span', { class: 'pq-mut pq-sp', text: 'للقراءة — الحفظ لصاحب صلاحية إعدادات النظام' })]),
    el('div', { class: 'egl-head' }, [el('div', { class: 'egl-head-t' }, [tile('gear-six', 'teal', true), el('div', {}, [el('b', { text: 'إعدادات عرض السعر المبدئي' }), el('small', { text: 'كل ما يخص «عرض سعر مبدئي» هنا — مستقل عن إعدادات الأهلية.' })])])]),
    el('div', { class: 'egl-kpis pq-k7', role: 'tablist', 'aria-label': 'أقسام الإعدادات' }, SECS.map(function (s) { var on = ST.sec === s[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'egl-kpi is-' + s[3] + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { ST.sec = s[0]; draw(); } }, [tile(s[2], s[3]), el('span', { class: 'egl-kpi-t' }, [el('b', { style: 'font-size:14px', text: s[1] })])]); })),
    el('section', { class: 'egl-card', 'aria-label': cur[1] }, b)];
}
/* معاينة الرسالة كما تصل العميل: واتساب (الصورة والنص والزر) والبريد — من الخادم بالقالب المعتمد */
var PVC = {};
function msgPreview(box, o) {
  var k = JSON.stringify(o); box.innerHTML = '';
  var paintPv = function (j) {
    box.innerHTML = '';
    if (!j || !j.ok) { box.appendChild(el('div', { class: 'pq-note', text: (j && j.message) || 'تعذّر تحميل المعاينة.' })); return; }
    var w = j.wa || {}, K = kit(), txt = w.text || [w.title, w.status].concat(w.lines || []).filter(Boolean).join('\n'); /* نص واتساب كما يُرسل فعلًا (render().wa.text) */
    /* قالب معاينة المنصة نفسه: فقاعة واتساب (scWaMsg) والبريد في إطاره بصوره (comm-mail-f) */
    var wa = K && K.wa ? el('div', { class: 'comm-wa sc-wa' }, [K.wa({ img: w.img || '', text: txt, buttons: w.btn ? [w.btn] : [] })])
      : el('div', { class: 'pq-wa' }, [el('div', { class: 'pq-bub' }, [el('div', { class: 't', text: txt })])]);
    var mail = null; if (j.email && j.email.html) { mail = el('iframe', { class: 'comm-mail-f', title: 'معاينة البريد', sandbox: 'allow-same-origin', referrerpolicy: 'no-referrer' }); mail.srcdoc = j.email.html; }
    box.appendChild(el('div', { class: 'pq-pv2' }, [el('div', {}, [el('small', { class: 'pq-pvh' }, [ui('chat-circle-dots', 15), 'واتساب كما يصل العميل' + (j.code ? ' · ' + j.code : '')]), wa]),
      mail ? el('div', {}, [el('small', { class: 'pq-pvh' }, [ui('envelope-simple', 15), 'البريد كما يصل العميل' + (j.email.subject ? ' — ' + j.email.subject : '')]), mail]) : null]));
  };
  if (PVC[k]) return paintPv(PVC[k]);
  box.appendChild(el('div', { class: 'pq-mut', text: 'جارٍ تحميل المعاينة…' }));
  api('POST', '/admin/api/pq/preview', o).then(function (j) { PVC[k] = j; paintPv(j); }, function (e) { paintPv({ ok: false, message: e.message }); });
}
async function saveSet() {
  ST.busy = true; draw();
  try { await api('POST', '/admin/api/pq/settings', { cfg: ST.set, padding: ST.pad }); ST.busy = false; pop(true, 'حُفظت الإعدادات', ['تنعكس على الطلبات والرسائل الجديدة.']); await openSet(); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الحفظ', [e.message]); }
}

/* مسار الصفحة (الرئيسية › … › عرض سعر مبدئي › الطلب) — من هذه الصفحة وحدها، لا يبقى مسار صفحة أخرى */
function crumbs() { if (window.__rqHost === 'pq') return; /* مسار الصفحة للقسم الجديد حين يُفتح منه */ window.__tqnSub = function () { if (!document.body.contains(R)) return null; var back = function () { ST.view = 'list'; ST.x = null; loadList(); };
  if (ST.view === 'req') { var A = [[ST.x ? ST.x.no + ' — ' + (ST.x.name || '') : 'الطلب', null]]; A.root = back; return A; }
  if (ST.view === 'set') { var B = [['الإعدادات', null]]; B.root = back; return B; } return null; }; }
function draw() {
  if (ONS) try { ONS(); } catch (e) { void e; }
  crumbs();
  css(); R.innerHTML = '';
  var kids = ST.view === 'req' ? reqView() : ST.view === 'set' ? setView() : listView();
  kids.forEach(function (k) { if (k) R.appendChild(k); });
  if (ST.dlg === 'send') R.appendChild(sendDlg());
}
function run() { if (!ST.loaded) { ST.loaded = true; ST.view = 'list'; loadList(); loadCfg(); } draw(); return R; }
function reg() { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page(KEY, TITLE, PICON, run, UP); return true; } return false; }
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
})();
