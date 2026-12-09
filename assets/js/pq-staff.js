/* stf_657 — «عرض سعر مبدئي» (الطلبات والعقود ← عرض سعر مبدئي) — صفحة الفريق.
 * وحدة مستقلة كـ crq-staff.js: المنصة تعطي مكان الصفحة ورأسها ورمز الجلسة، والخادم (/admin/api/pq/*) والقاعدة يفرضان كل قاعدة.
 * القائمة (بطاقات الملخص هي الفلتر) ← صفحة الطلب (الطلب · عرض السعر · النتيجة المبدئية · السجل) ← مركز الإعدادات الخاص بها.
 * الرسائل من قوالب الكتالوج المعتمدة فقط (تُختار في الإعدادات ويُغيَّر متغيرها) — لا تُنشأ قوالب. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var KEY = 'cu-quote', TITLE = 'عرض سعر مبدئي', PICON = ['file-text', 'teal'], UP = 'cu';
var NS = 'http://www.w3.org/2000/svg';
var IC = { send: 'M22 2 11 13M22 2 15 22l-4-9-9-4z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5', ok: 'M5 12l5 5 9-10', x: 'M6 6l12 12M18 6 6 18', minus: 'M5 12h14',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1', calc: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M8 11h2M14 11h2M8 15h2M14 15h2',
  chat: 'M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z', link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1', form: 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h8M8 12h8M8 16h5',
  hash: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18', phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2', bag: 'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM9 7V5h6v2', cash: 'M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' };
var TONE = { teal: ['#20B2A6', '#0E7C74'], blue: ['#4C8DF6', '#1D4FD1'], green: ['#34B66A', '#1A7F45'], amber: ['#F2A93B', '#C77700'], red: ['#E2645A', '#B0342B'], purple: ['#8B6FE0', '#5A3FB0'], navy: ['#3B4F8F', '#0E2A47'], gray: ['#9AA8B8', '#5B6B7C'] };
var STAGES = ['إرسال الرابط', 'تعبئة العميل', 'المراجعة', 'العرض والنتيجة', 'رد العميل', 'حساب / أهلية'];
var SI = { sent: 1, filled: 2, offered: 4, approved: 5, done: 6, noelig: 3, declined: 4, expired: -1, cancelled: -1 };
var NEXT = { sent: 'العميل يعبّئ بياناته من الرابط', filled: 'راجع البيانات وجهّز عرض السعر والنتيجة', offered: 'بانتظار رد العميل على العرض', approved: 'العميل يسجّل حسابه ويقدّم طلب الأهلية', done: 'انتقل إلى طلبات التحقق من الأهلية', noelig: 'أُبلغ العميل بالنتيجة — اكتمل', declined: 'اعتذر العميل — اكتمل', expired: 'انتهت المدة دون إكمال', cancelled: 'أُلغي الطلب' };
var PILL = { sent: ['#FFF1DA', '#8A5300'], filled: ['#EAF1FE', '#1D4FD1'], offered: ['#F0EBFF', '#5A3FB0'], approved: ['#E5F6EC', '#1A7F45'], done: ['#E5F6EC', '#1A7F45'], noelig: ['#FCE9E7', '#B0342B'], declined: ['#FCE9E7', '#B0342B'], expired: ['#EEF2F6', '#5B6B7C'], cancelled: ['#EEF2F6', '#5B6B7C'] };
var WORK = { gov_civil: 'موظف مدني', gov_military: 'موظف عسكري', company: 'موظف قطاع خاص', investor: 'مستثمر', retired: 'متقاعد', housewife: 'ربة منزل', student: 'طالب' };
var INCOME = { salary: 'راتب', assets_investments: 'أصول / استثمارات', student_reward: 'مكافأة طلاب', citizen_account: 'حساب المواطن', social_security: 'الضمان' };
var SUSP = { traffic_violations: 'مخالفات مرورية', financial_claims: 'مطالبات مالية' };
var FLD = [['spec', 'التفاصيل والمواصفات'], ['dept', 'الإدارة التابع لها'], ['region', 'منطقة العمل'], ['join', 'تاريخ الالتحاق بالعمل'], ['salary', 'قيمة الراتب المودع'], ['income', 'مصدر الدخل'], ['total', 'إجمالي الدخل الشهري'], ['hasObl', 'الالتزامات الشهرية'], ['susp', 'إيقاف الخدمات']];
var KIND_T = { fixed: 'مبلغ ثابت', step: 'لكل شريحة', pct: 'نسبة من القيمة', manual: 'يدوي في كل عرض' };
var MSG_T = { link: ['إرسال الرابط', true], offer: ['إرسال العرض', true], noelig: ['نتيجة «غير مؤهَّل»', false], declined: ['تأكيد الاعتذار', false] };

function icon(n) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'pq-ic'); var p = document.createElementNS(NS, 'path'); p.setAttribute('d', IC[n] || ''); s.appendChild(p); return s; }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function (c) { if (c === null || c === undefined || c === false) return; n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return n;
}
function tile(ic, tone, sm) { var t = TONE[tone] || TONE.teal; return el('span', { class: 'pq-tile' + (sm ? ' is-s' : ''), style: '--a:' + t[0] + ';--b:' + t[1] }, [icon(ic)]); }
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

var ST = { view: 'list', rows: null, err: '', f: '', q: '', id: null, x: null, log: [], tab: 'req', busy: false, cfg: null, set: null, sec: 'fees', dlg: null, send: { name: '', phone: '', email: '', via: 'both' }, qt: null, res: { dec: '', note: '', other: '', internal: '' }, saveT: null };
var R = el('div', { class: 'pq', dir: 'rtl' });

function css() {
  if (document.getElementById('pq-css')) return;
  var s = document.createElement('style'); s.id = 'pq-css';
  s.textContent = '.pq{display:flex;flex-direction:column;gap:18px;font-family:"IBM Plex Sans Arabic",sans-serif;color:#1B2A3A}'
    + '.pq-ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}'
    + '.pq-tile{width:40px;height:40px;flex:0 0 40px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(150deg,var(--a),var(--b));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 4px 0 -1px var(--b),0 10px 16px -8px rgba(14,42,71,.45)}'
    + '.pq-tile.is-s{width:32px;height:32px;flex-basis:32px;border-radius:10px}.pq-tile.is-s .pq-ic{width:17px;height:17px}'
    + '.pq-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}.pq-sp{margin-inline-start:auto}'
    + '.pq-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid #CFD8E3;background:#fff;color:#33475B;font:inherit;font-weight:700;font-size:14px;cursor:pointer}'
    + '.pq-btn.is-pri{background:#0E2A47;border-color:#0E2A47;color:#fff}.pq-btn.is-teal{border-color:#0E7C74;color:#0E7C74}.pq-btn.is-bad{border-color:#E2B4AF;color:#B0342B}.pq-btn[disabled]{opacity:.45;cursor:not-allowed}'
    + '.pq-sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}'
    + '.pq-sc{background:#fff;border:1px solid #E1E7EE;border-radius:16px;padding:12px;display:flex;align-items:center;gap:10px;text-align:right;font:inherit;cursor:pointer;color:inherit}.pq-sc.is-on{border:2px solid #0E7C74}.pq-sc b{display:block;font-size:20px;color:#0E2A47;line-height:1.2}.pq-sc span{font-size:12px;color:#5B6B7C}'
    + '.pq-card{background:#fff;border:1px solid #E1E7EE;border-radius:18px;padding:18px;box-shadow:0 8px 20px -18px rgba(14,42,71,.6);display:flex;flex-direction:column;gap:12px;min-width:0}'
    + '.pq-nm{font-size:16px;font-weight:800;color:#0E2A47}.pq-mut{font-size:12.5px;color:#5B6B7C}.pq-pill{font-size:12px;font-weight:800;border-radius:999px;padding:4px 12px}'
    + '.pq-path{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.pq-path div{display:flex;flex-direction:column;gap:5px;font-size:11px;color:#5B6B7C;text-align:center}.pq-path i{display:block;height:6px;border-radius:4px;background:#E3E8EF}'
    + '.pq-path .d{color:#1A7F45}.pq-path .d i{background:#1A7F45}.pq-path .c{color:#1D4FD1;font-weight:800}.pq-path .c i{background:#1D4FD1}.pq-path .x{color:#B0342B;font-weight:800}.pq-path .x i{background:#B0342B}'
    + '.pq-hero{background:linear-gradient(150deg,#16406A,#0E2A47);color:#fff;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:14px}.pq-hero h2{margin:0;font-family:Alexandria,sans-serif;font-size:22px;color:#fff}'
    + '.pq-hero .pq-path div{color:#C9D6E5}.pq-hero .pq-path i{background:rgba(255,255,255,.18)}.pq-hero .pq-path .d{color:#9FE3C1}.pq-hero .pq-path .d i{background:#3DD68C}.pq-hero .pq-path .c{color:#fff}.pq-hero .pq-path .c i{background:#7FB2FF}.pq-hero .pq-path .x i{background:#FF7B6E}'
    + '.pq-now{background:#FFF3DE;color:#7A4A00;border-radius:12px;padding:10px 14px;font-weight:800;font-size:13px}'
    + '.pq-tabs{display:flex;flex-wrap:wrap;gap:4px;background:#E7ECF2;border:1px solid #DCE3EB;border-radius:999px;padding:4px;align-self:flex-start}.pq-tabs button{border:0;background:transparent;border-radius:999px;min-height:42px;padding:0 18px;font:inherit;font-weight:700;color:#33475B;cursor:pointer}.pq-tabs button.is-on{background:#fff;color:#0E7C74;box-shadow:0 2px 6px rgba(14,42,71,.15)}'
    + '.pq-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.pq-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pq-span2{grid-column:span 2}@media(max-width:900px){.pq-g3,.pq-g2{grid-template-columns:minmax(0,1fr)}.pq-span2{grid-column:auto}}'
    + '.pq-kv{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #EEF2F6;font-size:13.5px}.pq-kv:last-child{border-bottom:0}.pq-kv>span:first-child{color:#5B6B7C}'
    + '.pq-ch{display:flex;align-items:center;gap:10px;font-weight:800;color:#0E2A47}'
    + '.pq-fld{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700}.pq-fld input,.pq-fld select,.pq-fld textarea{min-height:44px;border:1px solid #CFD8E3;border-radius:12px;padding:0 12px;background:#fff;font:inherit;font-weight:500;font-size:14px;width:100%;box-sizing:border-box}.pq-fld textarea{min-height:70px;padding:10px 12px}.pq-fld small{font-weight:500;color:#5B6B7C}'
    + '.pq-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.pq-tbl th{background:#F3F6F9;color:#5B6B7C;font-weight:700;text-align:right;padding:9px 10px}.pq-tbl td{padding:9px 10px;border-top:1px solid #EEF2F6;vertical-align:middle}.pq-tbl td.n{white-space:nowrap}.pq-tbl input{min-height:38px;border:1px solid #CFD8E3;border-radius:8px;padding:0 8px;font:inherit;width:100%;box-sizing:border-box}'
    + '.pq-dec{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.pq-dec button{border:1px solid #E1E7EE;background:#fff;border-radius:16px;padding:14px;display:flex;align-items:center;gap:10px;font:inherit;font-weight:800;text-align:right;min-height:64px;cursor:pointer}.pq-dec button.is-on{border:2px solid #0E7C74;background:#EFFAF8}@media(max-width:760px){.pq-dec{grid-template-columns:minmax(0,1fr)}}'
    + '.pq-note{font-size:12.5px;color:#5B6B7C;background:#F3F6F9;border-radius:10px;padding:8px 12px;line-height:1.7}'
    + '.pq-lg{display:flex;gap:12px;padding:10px 0;border-top:1px solid #EEF2F6}.pq-lg:first-child{border:0}.pq-lg i{width:10px;height:10px;border-radius:50%;margin-top:6px;flex:0 0 10px;background:#1A7F45}'
    + '.pq-ov{position:fixed;inset:0;background:rgba(11,22,38,.45);display:flex;align-items:center;justify-content:center;z-index:9000;padding:16px}.pq-dlg{background:#fff;border-radius:22px;width:min(560px,100%);max-height:92vh;overflow:auto;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}'
    + '.pq-dlg .hd{display:flex;align-items:center;gap:12px;padding:18px 20px;border-bottom:1px solid #E1E7EE}.pq-dlg .hd b{font-family:Alexandria,sans-serif;font-size:18px;color:#0E2A47}.pq-dlg .bd{padding:18px 20px;display:flex;flex-direction:column;gap:14px}.pq-dlg .ft{display:flex;gap:10px;padding:14px 20px 20px;border-top:1px solid #E1E7EE}'
    + '.pq-pop{background:#fff;border-radius:22px;padding:26px 28px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;min-width:280px;max-width:440px}.pq-pop b{font-size:17px;color:#0E2A47}'
    + '.pq-wa{background:#E9DFD5;border-radius:14px;padding:12px}.pq-bub{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.12)}.pq-bub .t{padding:10px 12px;font-size:13px;line-height:1.75}.pq-bub .b{border-top:1px solid #EEE;min-height:40px;display:flex;align-items:center;justify-content:center;color:#0B7FD1;font-weight:700;font-size:13px}'
    + '.pq-sw{width:20px;height:20px;accent-color:#0E7C74}';
  document.head.appendChild(s);
}

/* شاشة تأكيد في وسط الشاشة لكل إجراء */
function pop(ok, title, lines) {
  var box = el('div', { class: 'pq-ov', role: 'dialog' }, [el('div', { class: 'pq-pop' }, [tile(ok === true ? 'ok' : ok === 'warn' ? 'clock' : 'x', ok === true ? 'green' : ok === 'warn' ? 'amber' : 'red'), el('b', { text: title })].concat((lines || []).map(function (l) { return el('span', { class: 'pq-mut', text: l }); }), [el('button', { type: 'button', class: 'pq-btn is-pri', text: 'حسنًا', onclick: function () { box.remove(); } })]))]);
  document.body.appendChild(box);
}
function sentLines(j) { var s = j.sent || {}; return ['واتساب: ' + (s.whatsapp ? 'وصل ✓' : 'لم يصل ✗') + ' · البريد: ' + (s.email ? 'وصل ✓' : 'لم يصل ✗')].concat(j.code && !s.whatsapp && !s.email ? ['السبب: ' + j.code] : []); }

function pathEl(st) {
  var i = SI[st]; return el('div', { class: 'pq-path' }, STAGES.map(function (s, k) {
    var c = i < 0 ? '' : k < i ? 'd' : k === i ? 'c' : '';
    if (st === 'declined' && k === 4) c = 'x'; if (st === 'noelig' && k === 3) c = 'x'; if (st === 'noelig' && k > 3) c = ''; if (st === 'done') c = 'd';
    return el('div', { class: c }, [s, el('i')]);
  }));
}
function pill(st, t) { var p = PILL[st] || PILL.expired; return el('span', { class: 'pq-pill', style: 'background:' + p[0] + ';color:' + p[1], text: t }); }

async function loadList() { try { var j = await api('GET', '/admin/api/pq/list'); ST.rows = j.rows || []; ST.err = ''; } catch (e) { ST.err = e.message; ST.rows = ST.rows || []; } draw(); }
async function loadCfg(force) { if (ST.cfg && !force) return; try { var j = await api('GET', '/admin/api/pq/settings'); ST.cfg = j; } catch (e) { ST.err = e.message; } }
async function openReq(id) {
  ST.view = 'req'; ST.id = id; ST.x = null; ST.err = ''; draw();
  try {
    await loadCfg(); var j = await api('GET', '/admin/api/pq/req/' + id); ST.x = j.row; ST.log = j.log || [];
    var q = ST.x.quote || {}; ST.qt = { unit: q.unit || '', qty: q.qty || (ST.x.form && ST.x.form.qty) || 1, n: q.n || 12, first: q.first || addMonths(new Date().toISOString().slice(0, 10), 1), man: q.man || {} };
    ST.res = { dec: ST.x.decision || '', note: ST.x.team_note || '', other: '', internal: ST.x.internal_note || '' };
    ST.tab = ST.x.st === 'sent' ? 'req' : ST.x.st === 'filled' ? 'qt' : ST.tab === 'log' ? 'log' : 'res';
  } catch (e) { ST.err = e.message; }
  draw();
}

/* ── القائمة ── */
var CARDS = [['sent', 'بانتظار تعبئة العميل', 'clock', 'amber', ['sent']], ['filled', 'بانتظار المراجعة', 'search', 'blue', ['filled']], ['offered', 'أُرسل العرض', 'send', 'purple', ['offered']], ['approved', 'وافق العميل', 'ok', 'green', ['approved', 'done']], ['closed', 'مغلقة', 'x', 'gray', ['declined', 'noelig', 'expired', 'cancelled']]];
function listView() {
  var rows = ST.rows || [], f = CARDS.filter(function (c) { return c[0] === ST.f; })[0], q = ST.q.trim();
  var vis = rows.filter(function (r) { return (!f || f[4].indexOf(r.st) >= 0) && (!q || [r.name, r.no, r.phone, r.product].join(' ').indexOf(q) >= 0); });
  return [
    el('div', { class: 'pq-row' }, [el('span', { class: 'pq-mut', text: 'عرض سعر مبدئي لعميل محتمل: رابط ← تعبئة ← عرض ونتيجة ← رد العميل' }), el('button', { type: 'button', class: 'pq-btn pq-sp', onclick: function () { ST.view = 'set'; ST.set = null; draw(); openSet(); } }, [icon('gear'), 'الإعدادات']),
      el('button', { type: 'button', class: 'pq-btn is-pri', onclick: function () { ST.dlg = 'send'; draw(); } }, [icon('send'), 'إرسال رابط عرض سعر'])]),
    el('div', { class: 'pq-sum' }, CARDS.map(function (c) { var n = rows.filter(function (r) { return c[4].indexOf(r.st) >= 0; }).length; return el('button', { type: 'button', class: 'pq-sc' + (ST.f === c[0] ? ' is-on' : ''), onclick: function () { ST.f = ST.f === c[0] ? '' : c[0]; draw(); } }, [tile(c[2], c[3], true), el('div', {}, [el('b', { text: String(n) }), el('span', { text: c[1] })])]); })),
    el('label', { class: 'pq-fld' }, [el('input', { type: 'search', placeholder: 'ابحث بالاسم أو رقم الطلب أو الجوال أو المنتج', value: ST.q, oninput: function (e) { ST.q = e.target.value; clearTimeout(ST.qt0); ST.qt0 = setTimeout(draw, 250); } })]),
    ST.rows === null ? el('div', { class: 'pq-card pq-mut', text: 'جارٍ التحميل…' }) : !vis.length ? el('div', { class: 'pq-card pq-mut', style: 'text-align:center', text: rows.length ? 'لا طلبات في هذا التصنيف.' : 'لا طلبات بعد — ابدأ بـ«إرسال رابط عرض سعر».' }) : null
  ].concat(vis.map(function (r) {
    return el('div', { class: 'pq-card' }, [
      el('div', { class: 'pq-row' }, [el('span', { class: 'pq-nm', text: r.name }), el('span', { class: 'pq-mut' }, [ltr(r.no)]), el('span', { class: 'pq-mut', text: at(r.at) }), r.by ? el('span', { class: 'pq-mut', text: 'أرسله ' + r.by }) : null, el('span', { class: 'pq-sp' }, [pill(r.st, r.st_t)])]),
      r.product || r.total ? el('div', { class: 'pq-row pq-mut' }, [r.product ? el('span', {}, ['المنتج: ', el('b', { style: 'color:#1B2A3A', text: r.product })]) : null, r.total ? el('span', {}, ['الإجمالي: ', el('b', { style: 'color:#1B2A3A', text: money(r.total) })]) : null, r.dec_t ? el('span', { text: r.dec_t }) : null]) : null,
      pathEl(r.st),
      el('div', { class: 'pq-row' }, [el('span', { class: 'pq-mut', text: 'التالي: ' + (NEXT[r.st] || '') }), el('button', { type: 'button', class: 'pq-btn is-teal pq-sp', text: 'فتح الطلب', onclick: function () { openReq(r.id); } })])]);
  }));
}

/* ── صفحة الطلب ── */
function kv(a, b) { return el('div', { class: 'pq-kv' }, [el('span', { text: a }), el('span', {}, [b === null || b === undefined || b === '' ? '—' : b])]); }
function reqView() {
  var x = ST.x; if (!x) return [el('div', { class: 'pq-card pq-mut', text: ST.err || 'جارٍ التحميل…' })];
  var f = x.form || {}, open = ['sent', 'filled', 'offered'].indexOf(x.st) >= 0;
  var acts = [x.st === 'sent' ? el('button', { type: 'button', class: 'pq-btn', onclick: resend }, [icon('send'), 'إعادة إرسال الرابط']) : null, x.st === 'offered' ? el('button', { type: 'button', class: 'pq-btn', onclick: withdraw, text: 'سحب العرض للتعديل' }) : null, open ? el('button', { type: 'button', class: 'pq-btn is-bad', onclick: cancel, text: 'إلغاء الطلب' }) : null];
  var hero = el('div', { class: 'pq-hero' }, [el('div', { class: 'pq-row' }, [el('div', {}, [el('h2', { text: x.name }), el('div', { style: 'font-size:12.5px;color:#C9D6E5' }, [ltr('+' + x.phone), x.email ? ' · ' : '', x.email ? ltr(x.email) : '', ' · ', ltr(x.no), x.by ? ' · أرسله ' + x.by : ''])]), el('span', { class: 'pq-sp' }, [pill(x.st, x.st_t)])]),
    pathEl(x.st), el('div', { class: 'pq-now', text: 'المطلوب الآن: ' + (NEXT[x.st] || '') })]);
  var tabs = [['req', 'الطلب'], ['qt', 'عرض السعر'], ['res', 'النتيجة المبدئية'], ['log', 'السجل']];
  var body;
  if (ST.tab === 'req') {
    body = !x.form ? el('div', { class: 'pq-card pq-mut', style: 'text-align:center', text: 'لم يعبّئ العميل بياناته بعد — تظهر هنا فور إرسالها.' }) :
      el('div', { class: 'pq-g3' }, [
        el('div', { class: 'pq-card' }, [el('div', { class: 'pq-ch' }, [tile('phone', 'teal', true), 'المنتج']), kv('اسم المنتج / الموديل', f.product), kv('الكمية', f.qty), kv('التفاصيل والمواصفات', f.spec)]),
        el('div', { class: 'pq-card' }, [el('div', { class: 'pq-ch' }, [tile('bag', 'blue', true), 'البيانات الوظيفية']), kv('الحالة الوظيفية', WORK[f.work]), f.dept ? kv('الإدارة التابع لها', f.dept) : null, f.region ? kv('منطقة العمل', f.region) : null, f.join ? kv('تاريخ الالتحاق', f.join) : null]),
        el('div', { class: 'pq-card' }, [el('div', { class: 'pq-ch' }, [tile('cash', 'green', true), 'البيانات المالية']), f.salary ? kv('الراتب المودع', money(f.salary)) : null, kv('مصدر الدخل', (f.income || []).map(function (k) { return INCOME[k]; }).join('، ')), kv('إجمالي الدخل الشهري', f.total ? money(f.total) : ''),
          kv('التزامات شهرية', f.hasObl === 'yes' ? 'نعم · ' + money(f.obl || 0) : f.hasObl === 'no' ? 'لا' : ''), kv('إيقاف خدمات', f.susp === 'yes' ? 'نعم · ' + (f.suspT || []).map(function (k) { return SUSP[k]; }).join('، ') : f.susp === 'no' ? 'لا' : '')])]);
  } else if (ST.tab === 'qt') body = qtTab(x);
  else if (ST.tab === 'res') body = resTab(x);
  else body = el('div', { class: 'pq-card' }, ST.log.slice().reverse().map(function (l) { return el('div', { class: 'pq-lg' }, [el('i', { style: l.kind === 'client' ? 'background:#1D4FD1' : l.kind === 'msg' ? 'background:#5A3FB0' : '' }), el('div', {}, [el('b', { style: 'font-size:13.5px', text: l.text }), el('div', { class: 'pq-mut', text: at(l.at) + (l.by ? ' · ' + l.by : l.kind === 'client' ? ' · العميل' : '') })])]); }));
  return [el('div', { class: 'pq-row' }, [el('button', { type: 'button', class: 'pq-btn', text: '← قائمة الطلبات', onclick: function () { ST.view = 'list'; ST.x = null; loadList(); } }), el('span', { class: 'pq-sp pq-row' }, acts)]), hero,
    el('div', { class: 'pq-tabs', role: 'tablist' }, tabs.map(function (t) { return el('button', { type: 'button', role: 'tab', class: ST.tab === t[0] ? 'is-on' : '', text: t[1], onclick: function () { ST.tab = t[0]; draw(); } }); })), body];
}
function qtTab(x) {
  var cfg = (ST.cfg && ST.cfg.cfg) || { fees: [] }, edit = x.st === 'filled', Q = ST.qt, c = calc(cfg, Q);
  if (!edit && x.quote) { Q = x.quote; c = calc(cfg, x.quote); }
  var set = function (k) { return function (e) { ST.qt[k] = e.target.value; saveQuote(); draw(); }; };
  var inputs = el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['سعر الوحدة (ريال)', el('input', { type: 'number', min: '0', step: '0.01', value: Q.unit, disabled: !edit, onchange: set('unit') })]), el('label', { class: 'pq-fld' }, ['الكمية', el('input', { type: 'number', min: '1', value: Q.qty, disabled: !edit, onchange: set('qty') })]),
    el('label', { class: 'pq-fld' }, ['عدد الدفعات', el('select', { disabled: !edit, onchange: set('n') }, Array.from({ length: 36 }, function (_, i) { return el('option', { value: String(i + 1), text: String(i + 1), selected: Number(Q.n) === i + 1 ? 'selected' : null }); }))]),
    el('label', { class: 'pq-fld' }, ['تاريخ أول دفعة', el('input', { type: 'date', value: Q.first, disabled: !edit, onchange: set('first') })])]);
  var rows = [el('tr', {}, [el('td', { text: 'قيمة المنتج' }), el('td', { class: 'n', text: money(c.value) }), el('td', { text: 'خاضع' })])].concat(c.items.map(function (i) {
    return el('tr', {}, [el('td', {}, [i.t, i.kind === 'manual' ? el('small', { class: 'pq-mut', text: ' (يدوي)' }) : null]), el('td', { class: 'n' }, [i.kind === 'manual' && edit ? el('input', { type: 'number', min: '0', step: '0.01', value: (Q.man || {})[i.k] || '', style: 'max-width:130px', onchange: function (e) { ST.qt.man = ST.qt.man || {}; ST.qt.man[i.k] = e.target.value; saveQuote(); draw(); } }) : money(i.amt)]), el('td', { text: i.tax ? 'خاضع' : 'غير خاضع' })]);
  }));
  return el('div', { class: 'pq-g3' }, [el('div', { class: 'pq-card pq-span2' }, [el('div', { class: 'pq-ch' }, [tile('calc', 'teal', true), 'الحاسبة', el('span', { class: 'pq-mut', style: 'font-weight:500', text: '— البنود من إعدادات «عرض سعر مبدئي»' })]),
    x.st === 'sent' ? el('div', { class: 'pq-note', text: 'تُفتح الحاسبة بعد أن يعبّئ العميل بياناته.' }) : null, !edit && x.st !== 'sent' ? el('div', { class: 'pq-note', text: 'أُرسل العرض — للقراءة فقط. لتعديله اسحبه أولًا.' }) : null, inputs,
    el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, [el('th', { text: 'البند' }), el('th', { text: 'المبلغ' }), el('th', { text: 'الضريبة' })])]), el('tbody', {}, rows)]),
    el('div', { class: 'pq-mut', id: 'pq-save', text: ST.saveMsg || '' })]),
    el('div', { class: 'pq-card', style: 'border:2px solid #0E7C74' }, [el('div', { class: 'pq-ch', text: 'الملخص' }), kv('قبل الضريبة', money(c.value + c.fees)), kv('الضريبة ' + Math.round(c.vat_rate) + '%', money(c.vat)), kv('الإجمالي', el('b', { text: money(c.total) })), kv('عدد الدفعات', String(c.n)), kv('قيمة الدفعة', el('b', { text: money(c.per) })), kv('أول دفعة', c.first), kv('آخر دفعة', c.last)])]);
}
function saveQuote() {
  clearTimeout(ST.saveT); ST.saveMsg = 'جارٍ الحفظ…';
  ST.saveT = setTimeout(async function () { try { await api('POST', '/admin/api/pq/req/' + ST.id + '/quote', ST.qt); ST.saveMsg = 'حُفظت الحسبة'; } catch (e) { ST.saveMsg = 'تعذّر حفظ الحسبة: ' + e.message; } var m = document.getElementById('pq-save'); if (m) m.textContent = ST.saveMsg; }, 600);
}
function resTab(x) {
  var cfg = (ST.cfg && ST.cfg.cfg) || {}, sent = ['offered', 'noelig', 'approved', 'declined', 'done'].indexOf(x.st) >= 0, can = x.st === 'filled', D = [['elig', 'مؤهَّل مبدئيًا', 'ok', 'green'], ['less', 'مؤهَّل مبدئيًا بمبلغ أقل', 'minus', 'amber'], ['no', 'غير مؤهَّل', 'x', 'red']];
  var opts = (ST.res.dec === 'less' ? (cfg.less || []).map(function (t) { return [t, t]; }) : (cfg.replies || []).map(function (r) { return [r.b || r.t, r.t]; }));
  var known = opts.some(function (o) { return o[0] === ST.res.note; });
  var noteSel = el('select', { disabled: !can, onchange: function (e) { ST.res.note = e.target.value; draw(); } }, [el('option', { value: '', text: 'اختر' })].concat(opts.map(function (o) { return el('option', { value: o[0], text: o[1], selected: ST.res.note === o[0] ? 'selected' : null }); }), [el('option', { value: '__o', text: 'أخرى', selected: ST.res.note === '__o' || (ST.res.note && !known) ? 'selected' : null })]));
  return el('div', { class: 'pq-card' }, [el('div', { class: 'pq-ch', text: 'النتيجة المبدئية' }), el('div', { class: 'pq-note', text: 'مبدئية قبل المرفقات والتقرير الائتماني — القرار النهائي يصدر في «طلبات التحقق من الأهلية».' }),
    sent ? el('div', { class: 'pq-now', style: 'background:#E5F6EC;color:#14603A', text: 'أُرسلت للعميل: ' + (x.dec_t || '') + (x.decline_reason ? ' · سبب الاعتذار: ' + x.decline_reason : '') }) : null,
    el('div', { class: 'pq-dec' }, D.map(function (d) { return el('button', { type: 'button', class: ST.res.dec === d[0] ? 'is-on' : '', disabled: !can, onclick: function () { ST.res.dec = d[0]; ST.res.note = ''; draw(); } }, [tile(d[2], d[3], true), d[1]]); })),
    el('label', { class: 'pq-fld' }, [ST.res.dec === 'less' ? 'سبب المبلغ الأقل' : 'رأي الفريق', el('small', { text: 'يظهر للعميل في الرابط' }), noteSel]),
    ST.res.note === '__o' || (ST.res.note && !known) ? el('label', { class: 'pq-fld' }, ['اكتب النص', el('textarea', { disabled: !can, maxlength: '600', oninput: function (e) { ST.res.other = e.target.value; } }, [ST.res.note && ST.res.note !== '__o' ? ST.res.note : ST.res.other])]) : null,
    el('label', { class: 'pq-fld' }, ['ملاحظة داخلية', el('small', { text: 'لا تصل العميل' }), el('textarea', { disabled: !can, maxlength: '1000', oninput: function (e) { ST.res.internal = e.target.value; } }, [ST.res.internal])]),
    can ? el('div', { class: 'pq-row' }, [el('button', { type: 'button', class: 'pq-btn is-pri', disabled: !ST.res.dec || ST.busy ? true : null, onclick: offer }, [icon('send'), ST.res.dec === 'no' ? 'إرسال النتيجة للعميل' : 'إرسال العرض والنتيجة للعميل'])]) : null,
    x.st === 'sent' ? el('div', { class: 'pq-note', text: 'يتاح بعد أن يعبّئ العميل بياناته.' }) : null]);
}
async function offer() {
  var x = ST.x, note = ST.res.note === '__o' ? ST.res.other : ST.res.note;
  if (ST.res.dec !== 'no' && !(Number(ST.qt.unit) > 0)) { ST.tab = 'qt'; draw(); return pop(false, 'أدخل سعر المنتج', ['جهّز الحسبة أولًا من تبويب «عرض السعر».']); }
  ST.busy = true; draw();
  try { var j = await api('POST', '/admin/api/pq/req/' + x.id + '/offer', { decision: ST.res.dec, note: note, internal: ST.res.internal, quote: ST.qt }); ST.busy = false; pop(j.sent && (j.sent.whatsapp || j.sent.email) ? true : 'warn', ST.res.dec === 'no' ? 'أُرسلت النتيجة' : 'أُرسل العرض والنتيجة', sentLines(j)); openReq(x.id); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الإرسال', [e.message]); }
}
async function resend() { try { var j = await api('POST', '/admin/api/pq/req/' + ST.id + '/resend', {}); pop(j.sent && (j.sent.whatsapp || j.sent.email) ? true : 'warn', 'أُعيد إرسال الرابط', sentLines(j)); openReq(ST.id); } catch (e) { pop(false, 'تعذّر الإرسال', [e.message]); } }
async function withdraw() { try { await api('POST', '/admin/api/pq/req/' + ST.id + '/withdraw', {}); pop(true, 'سُحب العرض', ['عدّل الحسبة أو النتيجة ثم أرسل من جديد.']); openReq(ST.id); } catch (e) { pop(false, 'تعذّر السحب', [e.message]); } }
async function cancel() { var box = el('div', { class: 'pq-ov' }, [el('div', { class: 'pq-pop' }, [tile('x', 'red'), el('b', { text: 'إلغاء الطلب ' + ST.x.no + '؟' }), el('span', { class: 'pq-mut', text: 'يُغلق الطلب ويتوقف الرابط.' }), el('div', { class: 'pq-row' }, [el('button', { type: 'button', class: 'pq-btn is-bad', text: 'نعم، ألغِ الطلب', onclick: async function () { box.remove(); try { await api('POST', '/admin/api/pq/req/' + ST.id + '/cancel', {}); pop(true, 'أُلغي الطلب'); openReq(ST.id); } catch (e) { pop(false, 'تعذّر الإلغاء', [e.message]); } } }), el('button', { type: 'button', class: 'pq-btn', text: 'تراجع', onclick: function () { box.remove(); } })])])]); document.body.appendChild(box); }

/* ── إرسال رابط ── */
function sendDlg() {
  var s = ST.send;
  var close = function () { ST.dlg = null; draw(); };
  return el('div', { class: 'pq-ov', role: 'dialog', 'aria-label': 'إرسال رابط عرض سعر' }, [el('div', { class: 'pq-dlg' }, [
    el('div', { class: 'hd' }, [tile('send', 'navy'), el('b', { text: 'إرسال رابط عرض سعر' }), el('button', { type: 'button', class: 'pq-btn pq-sp', 'aria-label': 'إغلاق', onclick: close }, [icon('x')])]),
    el('div', { class: 'bd' }, [el('label', { class: 'pq-fld' }, ['اسم العميل', el('input', { value: s.name, maxlength: '80', oninput: function (e) { s.name = e.target.value; } })]),
      el('label', { class: 'pq-fld' }, ['رقم الجوال', el('div', { class: 'pq-row', style: 'flex-wrap:nowrap;gap:8px' }, [el('input', { dir: 'ltr', inputmode: 'numeric', placeholder: '5XXXXXXXX', value: s.phone, oninput: function (e) { s.phone = e.target.value; }, style: 'flex:1' }), el('span', { class: 'pq-btn', dir: 'ltr', text: '+966' })]), el('small', { text: 'بدون صفر في البداية' })]),
      el('label', { class: 'pq-fld' }, ['البريد الإلكتروني', el('small', { text: 'اختياري' }), el('input', { dir: 'ltr', value: s.email, oninput: function (e) { s.email = e.target.value; } })]),
      el('label', { class: 'pq-fld' }, ['وسيلة الإرسال', el('select', { onchange: function (e) { s.via = e.target.value; } }, [['both', 'واتساب والبريد'], ['wa', 'واتساب'], ['email', 'البريد']].map(function (o) { return el('option', { value: o[0], text: o[1], selected: s.via === o[0] ? 'selected' : null }); }))]),
      el('div', { class: 'pq-note', text: 'الرسالة من قالب «إرسال الرابط» المعتمد في الإعدادات، والرابط في زر تحتها. مدة صلاحية الرابط من الإعدادات.' })]),
    el('div', { class: 'ft' }, [el('button', { type: 'button', class: 'pq-btn is-pri', disabled: ST.busy ? true : null, onclick: doSend }, [icon('send'), 'إرسال الرابط']), el('button', { type: 'button', class: 'pq-btn', text: 'إلغاء', onclick: close })])])]);
}
async function doSend() {
  var s = ST.send; ST.busy = true; draw();
  try {
    var j = await api('POST', '/admin/api/pq/send', { name: s.name, phone: s.phone, email: s.email, via: s.via });
    ST.busy = false; ST.dlg = null; ST.send = { name: '', phone: '', email: '', via: 'both' };
    pop(j.sent && (j.sent.whatsapp || j.sent.email) ? true : 'warn', 'أُرسل الرابط — ' + j.no, sentLines(j)); loadList();
  } catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الإرسال', [e.message]); }
}

/* ── مركز الإعدادات ── */
var SECS = [['fees', 'البنود والأسعار', 'calc', 'teal'], ['replies', 'ردود الفريق', 'chat', 'blue'], ['reasons', 'أسباب الاعتذار', 'x', 'red'], ['msgs', 'قوالب الإرسال', 'send', 'purple'], ['link', 'الرابط', 'link', 'navy'], ['fields', 'حقول النموذج', 'form', 'green'], ['num', 'الترقيم', 'hash', 'amber']];
async function openSet() { await loadCfg(true); ST.set = clone(ST.cfg ? ST.cfg.cfg : {}); ST.pad = ST.cfg && ST.cfg.num ? ST.cfg.num.padding : 4; draw(); }
function setView() {
  if (!ST.set || !ST.cfg) return [el('div', { class: 'pq-card pq-mut', text: ST.err || 'جارٍ التحميل…' })];
  var C = ST.set, can = !!ST.cfg.can_edit, dis = can ? null : true, b = [];
  var inp = function (o, k, a) { return el('input', Object.assign({ value: o[k] == null ? '' : o[k], disabled: dis, oninput: function (e) { o[k] = e.target.value; } }, a || {})); };
  var chk = function (o, k, onc) { return el('input', { type: 'checkbox', class: 'pq-sw', checked: !!o[k], disabled: dis, onchange: function (e) { o[k] = e.target.checked; if (onc) onc(); } }); };
  var listEd = function (arr, ph) { return [el('div', { style: 'display:flex;flex-direction:column;gap:8px' }, arr.map(function (t, i) { return el('div', { class: 'pq-row', style: 'flex-wrap:nowrap' }, [el('input', { value: t, disabled: dis, style: 'flex:1;min-height:42px;border:1px solid #CFD8E3;border-radius:10px;padding:0 10px;font:inherit', oninput: function (e) { arr[i] = e.target.value; } }), can ? el('button', { type: 'button', class: 'pq-btn is-bad', text: 'حذف', onclick: function () { arr.splice(i, 1); draw(); } }) : null]); })), can ? el('button', { type: 'button', class: 'pq-btn is-teal', style: 'align-self:flex-start', text: '+ ' + ph, onclick: function () { arr.push(''); draw(); } }) : null]; };
  if (ST.sec === 'fees') {
    b = [el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, ['البند', 'الطريقة', 'القيمة', 'الشريحة', 'خاضع للضريبة', 'مفعّل', ''].map(function (t) { return el('th', { text: t }); }))]), el('tbody', {}, (C.fees || []).map(function (f, i) {
      return el('tr', {}, [el('td', {}, [inp(f, 'name')]), el('td', {}, [el('select', { disabled: dis, style: 'min-height:38px;border:1px solid #CFD8E3;border-radius:8px', onchange: function (e) { f.kind = e.target.value; draw(); } }, Object.keys(KIND_T).map(function (k) { return el('option', { value: k, text: KIND_T[k], selected: f.kind === k ? 'selected' : null }); }))]),
        el('td', {}, [f.kind === 'manual' ? '—' : inp(f, 'value', { type: 'number', min: '0', step: '0.01' })]), el('td', {}, [f.kind === 'step' ? inp(f, 'step', { type: 'number', min: '0' }) : '—']), el('td', {}, [chk(f, 'taxable')]), el('td', {}, [chk(f, 'active')]),
        el('td', {}, [can ? el('button', { type: 'button', class: 'pq-btn is-bad', text: 'حذف', onclick: function () { C.fees.splice(i, 1); draw(); } }) : null])]);
    }))]), can ? el('button', { type: 'button', class: 'pq-btn is-teal', style: 'align-self:flex-start', text: '+ إضافة بند', onclick: function () { C.fees.push({ k: 'u' + Date.now().toString(36), name: '', kind: 'manual', value: 0, step: 0, taxable: true, active: true }); draw(); } }) : null,
      el('div', { class: 'pq-note', text: 'بدأت القيم منسوخة من إعدادات الأهلية، وتعديلها هنا لا يغيّر الأهلية. «لكل شريحة»: القيمة × عدد الشرائح الكاملة من قيمة المنتج. الضريبة ' + Math.round(((ST.cfg.cfg || {}).vat || {}).rate || 0) + '% من إعداد المنصة الموحّد.' })];
  }
  if (ST.sec === 'replies') b = [el('div', { class: 'pq-ch', text: 'ردود «مؤهَّل مبدئيًا»' })].concat((C.replies || []).map(function (r, i) { return el('div', { class: 'pq-card', style: 'padding:12px' }, [el('label', { class: 'pq-fld' }, ['العنوان', inp(r, 't')]), el('label', { class: 'pq-fld' }, ['النص الذي يظهر للعميل', el('textarea', { disabled: dis, oninput: function (e) { r.b = e.target.value; } }, [r.b || ''])]), can ? el('button', { type: 'button', class: 'pq-btn is-bad', style: 'align-self:flex-start', text: 'حذف', onclick: function () { C.replies.splice(i, 1); draw(); } }) : null]); }),
    [can ? el('button', { type: 'button', class: 'pq-btn is-teal', style: 'align-self:flex-start', text: '+ إضافة رد', onclick: function () { C.replies.push({ t: '', b: '' }); draw(); } }) : null, el('div', { class: 'pq-ch', style: 'margin-top:8px', text: 'أسباب «بمبلغ أقل»' })], listEd(C.less = C.less || [], 'إضافة سبب'));
  if (ST.sec === 'reasons') b = [(C.reasons || []).length ? null : el('div', { class: 'pq-note', text: 'لا أسباب بعد — يظهر للعميل «أخرى» فقط ويكتب سببه.' })].concat(listEd(C.reasons = C.reasons || [], 'إضافة سبب'), [el('div', { class: 'pq-note', text: '«أخرى» تظهر دائمًا في آخر القائمة.' })]);
  if (ST.sec === 'msgs') {
    var tp = ST.cfg.tpls || [];
    b = Object.keys(MSG_T).map(function (slot) {
      var m = (C.msgs = C.msgs || {})[slot] = C.msgs[slot] || { key: '', product: 'عرض سعر مبدئي' }, need = MSG_T[slot][1], list = tp.filter(function (t) { return !need || t.link; }), cur = tp.filter(function (t) { return t.key === m.key; })[0], pv = cur && cur.pv;
      var sub = function (s) { return String(s || '').split('عرض سعر مبدئي').join(m.product || ''); };
      return el('div', { class: 'pq-g2', style: 'align-items:start;border-bottom:1px solid #EEF2F6;padding-bottom:14px' }, [el('div', { style: 'display:flex;flex-direction:column;gap:10px' }, [el('b', { text: MSG_T[slot][0] }),
        el('label', { class: 'pq-fld' }, ['القالب من فهرس القوالب (المعتمد فقط)', el('select', { disabled: dis, onchange: function (e) { m.key = e.target.value; draw(); } }, list.map(function (t) { return el('option', { value: t.key, text: t.code + ' · ' + t.title, selected: t.key === m.key ? 'selected' : null }); }))]),
        el('label', { class: 'pq-fld' }, ['قيمة المتغير {product}', inp(m, 'product', { maxlength: '80', onchange: function () { draw(); } })]), need ? el('small', { class: 'pq-mut', text: 'تظهر هنا القوالب التي يحمل زرّها الرابط فقط.' }) : null]),
        el('div', { class: 'pq-wa' }, [pv ? el('div', { class: 'pq-bub' }, [el('div', { class: 't' }, [el('b', { text: sub(pv.title) }), el('br'), sub(pv.status)].concat(pv.lines.filter(Boolean).map(function (l) { return el('div', { text: sub(l) }); }))), pv.btn ? el('div', { class: 'b', text: pv.btn }) : null]) : el('div', { class: 'pq-mut', text: 'اختر قالبًا لتظهر معاينته.' })])]);
    }).concat([el('div', { class: 'pq-note', text: 'لا يُنشأ هنا أي قالب: تختار من القوالب المعتمدة في فهرس القوالب وتغيّر قيمة المتغير فقط. المعاينة كما تصل العميل.' })]);
  }
  if (ST.sec === 'link') b = [el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['مدة صلاحية رابط التعبئة', el('select', { disabled: dis, onchange: function (e) { C.link.hours = Number(e.target.value); } }, [12, 24, 48, 72, 96, 168].map(function (n) { return el('option', { value: String(n), text: n + ' ساعة', selected: (C.link || {}).hours === n ? 'selected' : null }); }))]),
    el('label', { class: 'pq-fld' }, ['مدة صلاحية العرض للرد', el('select', { disabled: dis, onchange: function (e) { (C.offer = C.offer || {}).hours = Number(e.target.value); } }, [12, 24, 48, 72, 96, 168].map(function (n) { return el('option', { value: String(n), text: n + ' ساعة', selected: (C.offer || {}).hours === n ? 'selected' : null }); }))])]),
    el('label', { class: 'pq-row pq-card', style: 'padding:12px' }, [chk(C.link = C.link || {}, 'human'), el('span', {}, [el('b', { text: 'التحقق البشري' }), ' (مسألة جمع والتحقق من Cloudflare إن كان مفعّلًا) قبل رمز التحقق'])]), el('div', { class: 'pq-note', text: 'رمز التحقق 6 أرقام وصلاحيته 5 دقائق — موحّد في المنصة. الرابط لا يُعبّأ مرتين.' })];
  if (ST.sec === 'fields') b = [el('table', { class: 'pq-tbl' }, [el('thead', {}, [el('tr', {}, [el('th', { text: 'الحقل' }), el('th', { text: 'ظاهر' }), el('th', { text: 'إلزامي' })])]), el('tbody', {}, FLD.map(function (x) { var F = (C.fields = C.fields || {}), v = F[x[0]] = F[x[0]] || [1, 1]; return el('tr', {}, [el('td', { text: x[1] }), el('td', {}, [el('input', { type: 'checkbox', class: 'pq-sw', checked: !!v[0], disabled: dis, onchange: function (e) { v[0] = e.target.checked ? 1 : 0; if (!v[0]) v[1] = 0; draw(); } })]), el('td', {}, [el('input', { type: 'checkbox', class: 'pq-sw', checked: !!v[1], disabled: dis || !v[0] ? true : null, onchange: function (e) { v[1] = e.target.checked ? 1 : 0; } })])]); }))]),
    el('div', { class: 'pq-note', text: 'الحقول من نموذج الأهلية الفعلي. المنتج والحالة الوظيفية ثابتان. الحقول الوظيفية تظهر للموظفين فقط.' })];
  if (ST.sec === 'num') { var N = ST.cfg.num || {}; b = [el('div', { class: 'pq-g2' }, [el('label', { class: 'pq-fld' }, ['البادئة', el('input', { value: N.prefix || 'TR-PQ-', dir: 'ltr', disabled: true }), el('small', { text: 'معتمدة — لا تتشابه مع أي ترقيم آخر في المنصة' })]), el('label', { class: 'pq-fld' }, ['عدد الخانات', el('select', { disabled: dis, onchange: function (e) { ST.pad = Number(e.target.value); draw(); } }, [3, 4, 5, 6].map(function (n) { return el('option', { value: String(n), text: String(n), selected: ST.pad === n ? 'selected' : null }); }))])]),
    el('div', { class: 'pq-card pq-row', style: 'padding:12px' }, [el('span', { text: 'الرقم التالي' }), el('b', { class: 'pq-sp', dir: 'ltr', style: 'font-size:16px;color:#0E2A47', text: (N.prefix || 'TR-PQ-') + (N.counter_year || new Date().getFullYear()) + '-' + String(N.next_number || 1).padStart(ST.pad || 4, '0') })]), el('div', { class: 'pq-note', text: 'يبدأ العدّاد من جديد كل سنة، ولا يُعاد استخدام أي رقم.' })]; }
  var cur = SECS.filter(function (s) { return s[0] === ST.sec; })[0];
  return [el('div', { class: 'pq-row' }, [el('button', { type: 'button', class: 'pq-btn', text: '← قائمة الطلبات', onclick: function () { ST.view = 'list'; loadList(); } }), can ? el('button', { type: 'button', class: 'pq-btn is-pri pq-sp', disabled: ST.busy ? true : null, text: 'حفظ الإعدادات', onclick: saveSet }) : el('span', { class: 'pq-mut pq-sp', text: 'للقراءة — الحفظ لصاحب صلاحية إعدادات النظام' })]),
    el('div', { class: 'pq-sum' }, SECS.map(function (s) { return el('button', { type: 'button', class: 'pq-sc' + (ST.sec === s[0] ? ' is-on' : ''), onclick: function () { ST.sec = s[0]; draw(); } }, [tile(s[2], s[3], true), el('div', {}, [el('b', { style: 'font-size:14px', text: s[1] })])]); })),
    el('div', { class: 'pq-card' }, [el('div', { class: 'pq-ch' }, [tile(cur[2], cur[3], true), cur[1]])].concat(b))];
}
async function saveSet() {
  ST.busy = true; draw();
  try { await api('POST', '/admin/api/pq/settings', { cfg: ST.set, padding: ST.pad }); ST.busy = false; pop(true, 'حُفظت الإعدادات', ['تنعكس على الطلبات والرسائل الجديدة.']); await openSet(); }
  catch (e) { ST.busy = false; draw(); pop(false, 'تعذّر الحفظ', [e.message]); }
}

function draw() {
  css(); R.innerHTML = '';
  var kids = ST.view === 'req' ? reqView() : ST.view === 'set' ? setView() : listView();
  if (ST.err && ST.view === 'list') kids.unshift(el('div', { class: 'pq-note', style: 'color:#B0342B', text: ST.err }));
  kids.forEach(function (k) { if (k) R.appendChild(k); });
  if (ST.dlg === 'send') R.appendChild(sendDlg());
}
function run() { if (ST.rows === null && !ST.loading) { ST.loading = true; loadList(); loadCfg(); } draw(); return R; }
function reg() { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page(KEY, TITLE, PICON, run, UP); return true; } return false; }
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
})();
