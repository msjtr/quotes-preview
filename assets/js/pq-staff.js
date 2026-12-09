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
function ui(g, sz) { var d = (window.__PGL || {})[g]; return d ? svgOf('<svg class="t2-ui-ic" width="' + (sz || 16) + '" height="' + (sz || 16) + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>') : null; }
function tile(g, tone, lg) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, TONEK[tone] || tone || 'teal') : ''; return el('span', { class: 'egl-kpi-ic' + (lg ? ' is-lg' : ''), 'aria-hidden': 'true' }, [h ? svgOf(h) : ui(g, 22)]); }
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
/* الحسبة نفسها في الخادم (pqapi.calc) — هنا للمعاينة الحيّة فقط، والمحفوظ ما يحسبه الخادم */
function calc(cfg, q) {
  var unit = r2(Math.max(0, Number(q.unit) || 0)), qty = Math.max(1, Math.floor(Number(q.qty) || 1)), n = Math.max(1, Math.floor(Number(q.n) || 1)), first = q.first || addMonths(new Date().toISOString().slice(0, 10), 1), value = r2(unit * qty), man = q.man || {};
  var items = (cfg.fees || []).filter(function (f) { return f.active !== false; }).map(function (f) { var v = Number(f.value) || 0, st = Number(f.step) || 0; var amt = f.kind === 'fixed' ? v : f.kind === 'step' ? (st > 0 ? Math.floor(value / st + 1e-9) * v : 0) : f.kind === 'pct' ? value * v / 100 : Math.max(0, Number(man[f.k]) || 0); return { k: f.k, t: f.name, kind: f.kind, tax: f.taxable !== false, amt: r2(amt) }; });
  var shown = items.filter(function (x) { return x.kind !== 'manual' || x.amt > 0; });
  var fees = r2(shown.reduce(function (a, x) { return a + x.amt; }, 0)), rate = cfg.vat && cfg.vat.on ? (Number(cfg.vat.rate) || 0) / 100 : 0;
  var vat = r2((value + shown.filter(function (x) { return x.tax; }).reduce(function (a, x) { return a + x.amt; }, 0)) * rate), total = r2(value + fees + vat), base = r2(Math.floor(total / n * 100) / 100);
  return { value: value, items: items, fees: fees, vat: vat, vat_rate: rate * 100, total: total, n: n, per: base, last: addMonths(first, n - 1), lastAmt: r2(total - base * (n - 1)), first: first };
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

function tile3(g, c) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, TONEK[c] || c) : ''; return h ? svgOf(h) : ui(g, 16); }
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

async function loadList() { try { var j = await api('GET', '/admin/api/pq/list'); ST.rows = j.rows || []; ST.err = ''; } catch (e) { ST.err = e.message; ST.rows = ST.rows || []; } draw(); }
async function loadCfg(force) { if (ST.cfg && !force) return; try { ST.cfg = await api('GET', '/admin/api/pq/settings'); } catch (e) { ST.err = e.message; } }
async function openReq(id) {
  ST.view = 'req'; ST.id = id; ST.x = null; ST.err = ''; draw();
  try {
    await loadCfg(); var j = await api('GET', '/admin/api/pq/req/' + id); ST.x = j.row; ST.log = j.log || [];
    var q = ST.x.quote || {}; ST.qt = { unit: q.unit || '', qty: q.qty || (ST.x.form && ST.x.form.qty) || 1, n: q.n || 12, first: q.first || addMonths(new Date().toISOString().slice(0, 10), 1), man: q.man || {} };
    ST.res = { dec: ST.x.decision || '', note: ST.x.team_note || '', other: '', internal: ST.x.internal_note || '' };
    ST.tab = ST.x.st === 'sent' ? 'req' : ST.x.st === 'filled' ? 'qt' : 'res';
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
      el('div', { class: 'egl-l1 egl-l1v' }, [el('b', { class: 'egl-nm', text: r.name }), el('span', { class: 'egl-tags' }, [el('span', { class: 'egl-tag' }, [ltr(r.no)]), el('span', { class: 'egl-tag is-dt' }, [ui('calendar-blank', 13), 'أُرسل ', ltr(at(r.at))]), r.by ? el('span', { class: 'egl-tag is-mut' }, [ui('user', 13), r.by]) : null, r.edited ? el('span', { class: 'egl-tag is-un', text: 'عدّل بياناته' }) : null])]),
      r.product || r.total || r.dec_t ? el('div', { class: 'egl-l2' }, [r.product ? el('span', { class: 'egl-mny' }, [el('small', { text: 'المنتج' }), el('b', { text: r.product })]) : null, r.total ? el('span', { class: 'egl-mny' }, [el('small', { text: 'الإجمالي' }), el('b', {}, [ltr(money(r.total))])]) : null,
        r.dec_t ? el('span', { class: 'egl-mny' + (r.decision === 'no' ? ' is-rej' : ' is-ok') }, [el('b', { text: r.dec_t })]) : null]) : null,
      trk(r),
      el('div', { class: 'egl-cap is-' + tone }, [el('b', { text: r.st_t }), el('span', { text: 'التالي: ' + (NEXT[r.st] || '') })])]),
    el('div', { class: 'egl-go4' }, [btn(['sent', 'filled', 'offered'].indexOf(r.st) >= 0 ? 'فتح الطلب' : 'عرض الطلب', { cls: ['sent', 'filled', 'offered'].indexOf(r.st) >= 0 ? 'is-pri' : '', on: open })])]);
}
function listView() {
  var rows = ST.rows || [], f = KPI.filter(function (c) { return c[0] === (ST.f || 'all'); })[0], q = ST.q.trim();
  var vis = rows.filter(function (r) { return (!f[4] || f[4].indexOf(r.st) >= 0) && (!q || [r.name, r.no, r.phone, r.product].join(' ').indexOf(q) >= 0); });
  var kpis = el('div', { class: 'egl-kpis pq-k6', role: 'group', 'aria-label': 'تصفية حسب الحالة' }, KPI.map(function (c) {
    var n = c[4] ? rows.filter(function (r) { return c[4].indexOf(r.st) >= 0; }).length : rows.length, on = (ST.f || 'all') === c[0];
    return el('button', { type: 'button', class: 'egl-kpi is-' + c[3] + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.f = c[0]; draw(); } }, [tile(c[2], c[3]), el('span', { class: 'egl-kpi-t' }, [el('b', { text: String(n) }), el('small', { text: c[1] })])]);
  }));
  var qIn = el('input', { class: 'egl-q-in', type: 'search', placeholder: 'ابحث بالاسم أو رقم الطلب أو الجوال أو المنتج', 'aria-label': 'بحث في طلبات عرض السعر المبدئي', value: ST.q, oninput: function (e) { ST.q = e.target.value; clearTimeout(ST.qT); ST.qT = setTimeout(function () { draw(); var i = R.querySelector('.egl-q-in'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
  var list = el('div', { class: 'egl-list' }, ST.rows === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : vis.length ? vis.map(row)
    : [el('div', { class: 'egl-empty' }, [tile('check-circle', 'green'), el('b', { text: rows.length ? 'لا طلبات في «' + f[1] + '»' : 'لا طلبات بعد' }), el('small', { text: rows.length ? 'لا شيء هنا الآن.' : 'ابدأ بـ«إرسال رابط عرض سعر».' })])]);
  return [ST.err ? el('div', { class: 'pq-note pq-err', role: 'alert', text: ST.err }) : null, head(), kpis, el('section', { class: 'egl-card' }, [el('div', { class: 'egl-tools' }, [el('label', { class: 'egl-q' }, [ui('magnifying-glass', 18), qIn])]), list])];
}

/* ── صفحة الطلب ── */
function kv(a, b) { return el('div', { class: 'pq-kv' }, [el('span', { text: a }), el('span', {}, [b === null || b === undefined || b === '' ? '—' : b])]); }
function card(g, c, t, kids, cls) { return el('section', { class: 'egl-card' + (cls ? ' ' + cls : '') }, [el('div', { class: 'pq-ch' }, [tile(g, c, false), t])].concat(kids)); }
function reqView() {
  var x = ST.x; if (!x) return [el('div', { class: 'egl-card pq-mut', text: ST.err || 'جارٍ التحميل…' })];
  var f = x.form || {}, open = ['sent', 'filled', 'offered'].indexOf(x.st) >= 0, done = ['approved', 'done', 'noelig'].indexOf(x.st) >= 0;
  var top = el('div', { class: 'pq-row' }, [btn('قائمة الطلبات', { ic: 'caret-right', on: function () { ST.view = 'list'; ST.x = null; loadList(); } }), el('span', { class: 'pq-sp pq-row' }, [
    x.st === 'sent' ? btn('إعادة إرسال الرابط', { ic: 'paper-plane-tilt', on: resend }) : null, x.st === 'offered' ? btn('سحب العرض للتعديل', { ic: 'arrow-counter-clockwise', on: withdraw }) : null, open ? btn('إلغاء الطلب', { ic: 'x-circle', on: cancel }) : null])]);
  var hd = el('div', { class: 'egl-head' }, [el('div', { class: 'egl-head-t' }, [tile('user-circle', 'navy', true), el('div', {}, [el('b', { text: x.name }), el('small', {}, [ltr('+' + x.phone), x.email ? ' · ' : '', x.email ? ltr(x.email) : '', ' · ', ltr(x.no), x.by ? ' · أرسله ' + x.by : ''])])]), el('div', { class: 'egl-head-a' }, [pill(x.st, x.st_t)])]);
  var path = el('section', { class: 'egl-card' }, [trk(x), el('div', { class: 'pq-now' + (done ? ' is-ok' : ''), text: 'المطلوب الآن: ' + (NEXT[x.st] || '') })]);
  var TABS = [['req', 'الطلب'], ['qt', 'عرض السعر'], ['res', 'النتيجة المبدئية'], ['log', 'السجل']];
  var tabs = el('div', { class: 'egl-seg', role: 'tablist', 'aria-label': 'أقسام الطلب' }, TABS.map(function (t) { return el('button', { type: 'button', role: 'tab', 'aria-selected': ST.tab === t[0] ? 'true' : 'false', class: ST.tab === t[0] ? 'is-on' : '', 'data-live-ok': '', text: t[1], onclick: function () { ST.tab = t[0]; draw(); } }); }));
  var body;
  if (ST.tab === 'req') body = !x.form ? el('div', { class: 'egl-card' }, [el('div', { class: 'egl-empty' }, [tile('hourglass-medium', 'amber'), el('b', { text: 'لم يعبّئ العميل بياناته بعد' }), el('small', { text: 'تظهر هنا فور إرسالها.' })])]) : formCards(x);
  else if (ST.tab === 'qt') body = qtTab(x);
  else if (ST.tab === 'res') body = resTab(x);
  else body = card('list-bullets', 'navy', 'السجل', ST.log.slice().reverse().map(function (l) { return el('div', { class: 'pq-lg' }, [tile(l.kind === 'client' ? 'user' : l.kind === 'msg' ? 'chat-circle-dots' : 'clock', l.kind === 'client' ? 'blue' : l.kind === 'msg' ? 'purple' : 'teal'), el('div', {}, [el('b', { style: 'font-size:13.5px', text: l.text }), el('div', { class: 'pq-mut', text: at(l.at) + (l.by ? ' · ' + l.by : l.kind === 'client' ? ' · العميل' : '') })])]); }));
  return [top, hd, path, tabs, body];
}
function formCards(x) {
  var f = x.form || {}, sal = !!f.salary, R = function (v) { return v ? money(v) : ''; };
  return el('div', {}, [f.edited_at ? el('div', { class: 'pq-now', style: 'margin-bottom:12px', text: 'عدّل العميل بياناته بعد الإرسال — ' + at(f.edited_at) + '. راجعها قبل تجهيز العرض.' }) : null, el('div', { class: 'pq-g3' }, [
    card('user-circle', 'navy', 'البيانات الشخصية', [kv('الاسم', f.name), kv('البريد', f.email ? ltr(f.email) : ''), kv('المدينة', f.city), kv('الحالة الوظيفية', WORK[f.job])]),
    card('wallet', 'green', 'المالية', (sal ? [kv('الراتب المودع', R(f.salary)), kv('تاريخ نزول الراتب', f.salaryStart === 'last' ? 'آخر يوم في الشهر' : f.salaryStart === 'var' ? 'غير ثابت' : /^\d+$/.test(f.salaryStart || '') ? 'يوم ' + f.salaryStart + ' من كل شهر' : f.salaryStart)] : (f.src || []).map(function (k) { return kv(INCOME[k] || k, R((f.srcAmt || {})[k])); }))
      .concat([kv('إجمالي الدخل', R(f.total)), kv('التزامات شهرية', f.obl === 'yes' ? R(f.totObl) : f.obl === 'no' ? 'لا' : ''), kv('المصروفات الشخصية', R(f.expenses))])),
    card('device-mobile', 'teal', 'المنتج والمبلغ', [kv('المنتج', f.product), kv('الكمية', f.qQty || ''), f.qMore ? kv('تفاصيل إضافية', f.qMore) : null, kv('المبلغ المطلوب', R(f.amt)), kv('أول دفعة', f.payDate), kv('الاستلام', RECV[f.recv])]),
    card('coins', 'amber', 'الدخل الإضافي والإيقاف', [kv('دخل إضافي', f.add === 'yes' ? (f.oinc || []).map(function (k) { var o = (f.oi || {})[k] || {}; return (INCOME[k] || k) + ' ' + money(o.amt || 0) + (o.method ? ' · ' + OINM[o.method] : '') + (o.entity ? ' · ' + o.entity : ''); }).join('، ') : f.add === 'no' ? 'لا' : ''),
      kv('إيقاف خدمات', f.susp === 'yes' ? (f.suspT || []).map(function (k) { return SUSP[k] + (k === 'traffic_violations' && f.suspTraffic ? ' ' + money(f.suspTraffic) : k === 'financial_claims' && f.suspClaims ? ' ' + money(f.suspClaims) : ''); }).join('، ') : f.susp === 'no' ? 'لا' : '')]),
    card('megaphone-simple', 'purple', 'كيف عرفت عنا', [kv('المصدر', REF[f.ref]), f.empCode ? kv('رمز الموظف', ltr(f.empCode)) : null, f.mktCode ? kv('رمز المسوق', ltr(f.mktCode)) : null, f.frName ? kv('الصديق أو المعرف', f.frName) : null]),
    card('seal-check', 'green', 'الإقرارات', [kv('المبلغ قيد الدراسة', f.acks ? '✓' : ''), kv('عدم الإلزام', f.acks ? '✓' : ''), kv('صحة البيانات ومشاركتها', f.acks ? '✓' : ''), kv('الاستعلام من سمة', f.acks && f.acks.bureau ? '✓ موافق' : '')])])]);
}
function qtTab(x) {
  var cfg = (ST.cfg && ST.cfg.cfg) || { fees: [] }, edit = x.st === 'filled', Q = edit || !x.quote ? ST.qt : x.quote, c = calc(cfg, Q);
  var set = function (k) { return function (e) { ST.qt[k] = e.target.value; saveQuote(); draw(); }; };
  var inputs = el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['سعر الوحدة (ريال)', el('input', { type: 'number', min: '0', step: '0.01', dir: 'ltr', value: Q.unit, disabled: !edit, onchange: set('unit') })]), el('label', { class: 'pq-fld' }, ['الكمية', el('input', { type: 'number', min: '1', dir: 'ltr', value: Q.qty, disabled: !edit, onchange: set('qty') })]),
    el('label', { class: 'pq-fld' }, ['عدد الدفعات', el('select', { disabled: !edit, onchange: set('n') }, Array.from({ length: 36 }, function (_, i) { return el('option', { value: String(i + 1), text: String(i + 1), selected: Number(Q.n) === i + 1 ? 'selected' : null }); }))]),
    el('label', { class: 'pq-fld' }, ['تاريخ أول دفعة', el('input', { type: 'date', value: Q.first, disabled: !edit, onchange: set('first') })])]);
  var rows = [el('tr', {}, [el('td', { text: 'قيمة المنتج' }), el('td', { class: 'n' }, [ltr(money(c.value))]), el('td', { text: 'خاضع' })])].concat(c.items.map(function (i) {
    return el('tr', {}, [el('td', {}, [i.t, i.kind === 'manual' ? el('small', { class: 'pq-mut', text: ' (يدوي)' }) : null]), el('td', { class: 'n' }, [i.kind === 'manual' && edit ? el('input', { type: 'number', min: '0', step: '0.01', dir: 'ltr', value: (Q.man || {})[i.k] || '', style: 'max-width:130px', onchange: function (e) { ST.qt.man = ST.qt.man || {}; ST.qt.man[i.k] = e.target.value; saveQuote(); draw(); } }) : ltr(money(i.amt))]), el('td', { text: i.tax ? 'خاضع' : 'غير خاضع' })]);
  }));
  return el('div', { class: 'pq-g3' }, [card('currency-circle-dollar', 'teal', 'الحاسبة', [x.st === 'sent' ? el('div', { class: 'pq-note', text: 'تُفتح الحاسبة بعد أن يعبّئ العميل بياناته.' }) : null, !edit && x.st !== 'sent' ? el('div', { class: 'pq-note', text: x.st === 'offered' ? 'أُرسل العرض — للقراءة فقط. لتعديله اسحبه أولًا.' : 'للقراءة فقط.' }) : null, inputs,
    el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, [el('th', { text: 'البند' }), el('th', { text: 'المبلغ' }), el('th', { text: 'الضريبة' })])]), el('tbody', {}, rows)]), el('div', { class: 'pq-mut', id: 'pq-save', text: ST.saveMsg || 'البنود من إعدادات «عرض سعر مبدئي».' })], 'pq-span2'),
    card('receipt', 'green', 'الملخص', [kv('قبل الضريبة', ltr(money(c.value + c.fees))), kv('الضريبة ' + Math.round(c.vat_rate) + '%', ltr(money(c.vat))), kv('الإجمالي', el('b', {}, [ltr(money(c.total))])), kv('عدد الدفعات', String(c.n)), kv('قيمة الدفعة', el('b', {}, [ltr(money(c.per))])), kv('أول دفعة', ltr(c.first)), kv('آخر دفعة', ltr(c.last))])]);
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
    can && ST.res.dec ? el('div', { class: 'pq-row' }, [btn('معاينة الرسالة قبل الإرسال', { ic: 'eye', on: function () { var bx = document.getElementById('pq-ofpv'); if (bx) msgPreview(bx, { slot: ST.res.dec === 'no' ? 'noelig' : 'offer', id: x.id, note: ST.res.note }); } }),
      el('a', { class: 'eg9-btn', href: pvLink(ST.res.dec === 'no' ? 'noelig' : 'offer'), target: '_blank', rel: 'noopener' }, [ui('link-simple', 16), 'معاينة الصفحة التي يفتحها العميل'])]) : null,
    el('div', { id: 'pq-ofpv' }),
    can ? el('div', { class: 'pq-row' }, [btn(ST.res.dec === 'no' ? 'إرسال النتيجة للعميل' : 'إرسال العرض والنتيجة للعميل', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: !ST.res.dec || ST.busy, on: offer })]) : null,
    x.st === 'sent' ? el('div', { class: 'pq-note', text: 'يتاح بعد أن يعبّئ العميل بياناته.' }) : null]);
}
async function offer() {
  var x = ST.x, note = String(ST.res.note || '').trim();
  if (!note) { ST.tab = 'res'; draw(); return pop(false, 'اختر ردًا للعميل', ['اختر ردًا من «الردود الجاهزة» أو اكتب ردك.']); }
  if (ST.res.dec !== 'no' && !(Number(ST.qt.unit) > 0)) { ST.tab = 'qt'; draw(); return pop(false, 'أدخل سعر المنتج', ['جهّز الحسبة أولًا من تبويب «عرض السعر».']); }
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
async function openSet() { await loadCfg(true); ST.set = clone(ST.cfg ? ST.cfg.cfg : {}); ST.pad = ST.cfg && ST.cfg.num ? ST.cfg.num.padding : 4; draw(); }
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
    el('label', { class: 'pq-row egl-card' }, [chk(C.link = C.link || {}, 'human'), el('span', {}, [el('b', { text: 'التحقق البشري' }), ' قبل رمز التحقق (مسألة جمع، والتحقق من Cloudflare إن كان مفعّلًا)'])]), el('label', { class: 'pq-fld' }, ['بقاء الدخول بعد الخروج من الرابط', el('select', { disabled: dis, onchange: function (e) { (C.link = C.link || {}).keep = Number(e.target.value); } }, [3, 5, 10, 15, 30].map(function (n) { return el('option', { value: String(n), text: n + ' دقائق', selected: ((C.link || {}).keep || 5) === n ? 'selected' : null }); })), el('small', { text: 'إذا خرج العميل ورجع خلال هذه المدة يكمل بلا رمز جديد، وتتجدد مع نشاطه.' })]),
    el('div', { class: 'pq-note', text: 'أول دخول: التحقق البشري ← رمز الجوال (واتساب) ← رمز البريد إن كان للطلب بريد. عند العودة بعد ذلك: التحقق البشري ← رمز واحد بالوسيلة التي يختارها. الرمز 6 أرقام بعدّاد صلاحية، وما يكتبه العميل يُحفظ تلقائيًا ليكمل لاحقًا.' })];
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
    var w = j.wa || {};
    box.appendChild(el('div', { class: 'pq-pvw' }, [el('div', { class: 'pq-pvh' }, [ui('whatsapp-logo', 16), 'واتساب', el('small', { text: j.code ? ' · ' + j.code : '' })]),
      el('div', { class: 'pq-wa' }, [el('div', { class: 'pq-bub' }, [w.img ? el('img', { src: w.img, alt: '', style: 'display:block;width:100%;max-height:160px;object-fit:cover' }) : null, el('div', { class: 't' }, [el('b', { text: w.title || '' }), el('br'), w.status || ''].concat((w.lines || []).map(function (l) { return el('div', { text: l }); }))), w.btn ? el('div', { class: 'b', text: w.btn }) : null])])]));
    if (j.email) { var fr = el('iframe', { class: 'pq-mail', title: 'معاينة البريد', sandbox: '', referrerpolicy: 'no-referrer' }); fr.srcdoc = j.email.html; box.appendChild(el('div', { class: 'pq-pvw' }, [el('div', { class: 'pq-pvh' }, [ui('envelope-simple', 16), 'البريد', el('small', { text: ' · ' + (j.email.subject || '') })]), fr])); }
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

function draw() {
  css(); R.innerHTML = '';
  var kids = ST.view === 'req' ? reqView() : ST.view === 'set' ? setView() : listView();
  kids.forEach(function (k) { if (k) R.appendChild(k); });
  if (ST.dlg === 'send') R.appendChild(sendDlg());
}
function run() { if (!ST.loaded) { ST.loaded = true; ST.view = 'list'; loadList(); loadCfg(); } draw(); return R; }
function reg() { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page(KEY, TITLE, PICON, run, UP); return true; } return false; }
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
})();
