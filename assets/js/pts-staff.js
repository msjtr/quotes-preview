/* العضويات والنقاط (staff/next/) — تصميم جديد كامل: الأعضاء · اعتماد النقاط · الإعدادات. الأرقام والتبويبات ثابتة فوق، وكل ما يُفتح يظهر تحتها في الصفحة نفسها، والإجراء وحده في نافذة.
 * المكوّنات من window.__cmxKit (comm-staff.js) وأشكال syx-* (sys-staff.css). القراءة والحفظ: admin_memberships_list · loyalty_admin_* · admin_membership_set (stf_815/816).
 * الإعدادات نسخ لا تُعدَّل؛ والمعلّق يبقى بمعدل وقت الشراء كما تحفظه القاعدة. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, pill = U.pill, ltr = U.ltr, tile = U.tile, ic = U.ic, W = U.W, norm = U.norm, IC = U.IC;
var MY = { crown: 'M4 18h16M4.500 15L3 7l5 3.500L12 5l4 5.500L21 7l-1.500 8z', gem: 'M7 4h10l4 5.500L12 20 3 9.500zM3 9.500h18M9 9.500L12 20l3-10.500', coins: 'M9 12c3.300 0 6-1.300 6-3S12.300 6 9 6 3 7.300 3 9s2.700 3 6 3zM3 9v5c0 1.700 2.700 3 6 3s6-1.300 6-3V9M15 11.500c3.300 0 6 1.200 6 2.800S18.300 17 15 17M21 14.300V18c0 1.600-2.700 2.800-6 2.800-1.700 0-3.200-.3-4.300-.9',
  gift: 'M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C9 7.500 7.500 6.500 7.500 5S9.500 3 12 7.500C14.500 3 16.500 3.500 16.500 5S15 7.500 12 7.500', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', ain: 'M12 4v13M6.500 11.500L12 17l5.500-5.500M5 20.500h14', aout: 'M12 20V7M6.500 12.500L12 7l5.500 5.500M5 3.500h14',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', pause: 'M8 5v14M16 5v14', play: 'M7 4.500l12 7.500-12 7.500z', power: 'M12 3v9M7 6.500a8 8 0 1 0 10 0', hour: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9', slid: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  lap: 'M5 5h14v10H5zM3 19h18', home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', pad: 'M7 8h10a4 4 0 0 1 4 4.500l-.6 4a2.300 2.300 0 0 1-4.200.900L15 15.500H9l-1.200 1.900a2.300 2.300 0 0 1-4.200-.9l-.6-4A4 4 0 0 1 7 8zM8 10.500v3M6.500 12h3M16 11.500h.01', card: 'M3 6h18v12H3zM3 10.500h18M7 15h3', link2: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1' };
Object.keys(MY).forEach(function (k) { if (!IC[k]) IC[k] = MY[k]; });

/* ════════ الجسر والأرقام ════════ */
function A() { return window.__teraApp || {}; }
function rpc(f, a) { return A().rpc(f, a || {}); }
function perm(k) { try { return !!A().cmx().perm(k); } catch (e) { return false; } }
function copy(o) { return JSON.parse(JSON.stringify(o)); }
function errT(e) { return String((e && e.message) || '') || 'تعذّر التنفيذ.'; }
function n0(n) { return Math.floor((Number(n) || 0) + 1e-9).toLocaleString('en-US'); }
function n2(n) { n = Math.round((Number(n) || 0) * 100) / 100; return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
function AN(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[٬,]/g, '').replace(/٫/g, '.').replace(/[^\d.]/g, ''); }
function N(v) { return v === '' || v == null || !isFinite(Number(v)) ? NaN : Number(v); }
function day(t) { var d = t instanceof Date ? t : new Date(t); if (isNaN(d)) return ''; try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch (e) { return d.toISOString().slice(0, 10); } }
function today() { return day(new Date()); }

/* ════════ الثوابت ════════ */
var TK = ['plus', 'premium', 'elite'], TN = { plus: 'بلس', premium: 'بريميوم', elite: 'إيليت' }, TI = { plus: ['crown', 'teal'], premium: ['star', 'saffron'], elite: ['gem', 'violet'] };
var PT = [['phones', 'الجوالات', 'mob', 'sky'], ['electronics', 'الإلكترونيات', 'lap', 'violet'], ['home_appliances', 'الأجهزة المنزلية', 'home', 'teal'], ['games', 'الألعاب', 'pad', 'red'], ['sawa_card', 'بطاقات سوا', 'card', 'violet'], ['zain_card', 'بطاقات زين', 'card', 'green'], ['mobily_card', 'بطاقات موبايلي', 'card', 'sky']];
var FR = [['carry', 'تُحفظ وتتراكم حتى تكتمل نقطة'], ['floor', 'تُحذف في كل طلب'], ['round', 'تُقرَّب لأقرب نقطة']];
/* الحقل: [المسار في القاعدة، الاسم، الوحدة] */
var LM = { exp: ['expiry_months', 'صلاحية النقاط', 'شهر'], wait: ['wait_days', 'انتظار قبل الاعتماد', 'يوم'], eMin: ['earn.min_order', 'أقل قيمة منتج تكسب نقاطًا', 'ر.س'], eMax: ['earn.max_amount', 'أعلى قيمة منتج تُحتسب', 'ر.س'], eOrd: ['earn.max_points_order', 'أقصى نقاط للطلب الواحد', 'نقطة'], eDay: ['earn.max_points_day', 'أقصى نقاط في اليوم', 'نقطة'], eMon: ['earn.max_points_month', 'أقصى نقاط في الشهر', 'نقطة'],
  uPct: ['redeem.max_pct', 'أقصى نسبة من قيمة المنتج', '٪'], uVal: ['redeem.max_reward_txn', 'أقصى خصم في العملية', 'ر.س'], uTxn: ['redeem.max_points_txn', 'أقصى نقاط في العملية', 'نقطة'], uDay: ['redeem.max_points_day', 'أقصى استخدام في اليوم', 'نقطة'], uMon: ['redeem.max_points_month', 'أقصى استخدام في الشهر', 'نقطة'] };
var NOLIM = { exp: 'لا تنتهي', wait: 'بلا انتظار' };
var RG = [['give', 'منح نقاط', 'coins', 'teal'], ['take', 'خصم نقاط', 'aout', 'red'], ['up', 'ترقية المستوى', 'up', 'violet'], ['down', 'تخفيض المستوى', 'down', 'saffron'], ['stop', 'إيقاف العضوية', 'pause', 'red'], ['start', 'إعادة التفعيل', 'play', 'green'], ['no', 'رفض النقاط', 'x', 'red'], ['pull', 'سحب النقاط', 'undo', 'slate']];
var RS0 = { give: ['تعويض عن تأخر الشحنة', 'هدية من الإدارة', 'مكافأة على السداد المنتظم', 'نقاط طلب لم تُحتسب'], take: ['نقاط أُضيفت بالخطأ', 'نقاط احتُسبت مرتين', 'إلغاء طلب بعد احتساب نقاطه'], up: ['سجل سداد منتظم', 'زيادة في قيمة المشتريات', 'ترقية بقرار الإدارة'], down: ['تأخر متكرر في السداد', 'عدم استيفاء شروط المستوى', 'تصحيح مستوى أُدخل بالخطأ'],
  stop: ['مراجعة استخدام البطاقة', 'تعثّر في السداد', 'بطلب من العميل'], start: ['سُوّيت الملاحظات', 'انتهت المراجعة', 'بطلب من العميل'], no: ['الطلب ملغى أو مسترد', 'الطلب استُبدل بطلب آخر', 'قيمة المنتج غير صحيحة'], pull: ['أُلغي الطلب بعد الاعتماد', 'استُرد مبلغ الطلب', 'نقاط غير مستحقة'] };
var CARDS = [['run', 'التشغيل والصلاحية', 'power', 'green', function (d) { return (d.on ? 'البرنامج يعمل' : 'البرنامج موقوف') + ' · ' + (d.exp ? W(d.exp, 'شهر واحد', 'شهران', 'أشهر', 'شهرًا') : 'لا تنتهي'); }], ['earn', 'كسب النقاط', 'ain', 'teal', function (d) { return 'النقطة مقابل ' + TK.map(function (t) { return d.e[t]; }).join(' / ') + ' ر.س'; }],
  ['use', 'استخدام النقاط', 'gift', 'saffron', function (d) { return '500 نقطة = ' + TK.map(function (t) { return d.r[t]; }).join(' / ') + ' ر.س'; }], ['prod', 'المنتجات', 'bag', 'violet', function (d) { var c = function (o) { return PT.filter(function (p) { return o[p[0]]; }).length; }; return c(d.pe) + ' تكسب · ' + c(d.pu) + ' تقبل الخصم'; }],
  ['why', 'الأسباب الجاهزة', 'list', 'red', function (d) { return W(RG.reduce(function (a, g) { return a + d.rs[g[0]].length; }, 0), 'سبب واحد', 'سببان', 'أسباب', 'سببًا') + ' في ' + RG.length + ' قوائم'; }], ['calc', 'جرّب الحساب', 'calc', 'sky', function () { return 'كم يكسب وكم يُخصم له'; }], ['log', 'سجل التغييرات', 'hist', 'navy', function () { return 'النسخة ' + (VER.cur || 1) + ' هي السارية'; }]];
var AS = { pending: ['بانتظارك', 'saffron', 'hour'], approved: ['معتمدة', 'green', 'check'], rejected: ['مرفوضة', 'red', 'x'], reversed: ['مسحوبة', 'slate', 'undo'], cancelled: ['ملغاة', 'slate', 'x'], reversal_review: ['تحتاج مراجعة', 'red', 'alert'] };
var KD = { welcome: 'مكافأة ترحيبية', earn: 'نقاط طلب', redeem: 'استخدام نقاط', adjust: 'تعديل من الإدارة', expire: 'انتهاء صلاحية', reverse: 'سحب أو إعادة' };

/* ════════ الحالة ════════ */
var ST = { key: 'cu-mem', tab: 'mem', id: '', mt: 'led', pg: '', q: '', ft: 'all', fs: 'all', so: 'name', af: 'pending', ao: '', size: '10', p: 1, xe: 1000, xr: 5000, mr: '', rg: '', lg: 0, dlg: null, busy: false, opn: {}, calc: { t: 'plus', v: '3000', n: '500', p: 'phones' } };
var DB = { at: 0, mem: [], acc: [], cnt: {}, meta: {}, wal: {}, err: '' }, VER = { list: [], cur: 0, raw: null }, B = null, D = null, R = el('div', { class: 'cmx syx ptx', dir: 'rtl' });
var canS = function () { return perm('loyalty.settings'); }, canA = function () { return perm('loyalty.approve'); };

/* ════════ الإعدادات: من القاعدة وإليها ════════ */
function gp(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
function sp(o, p, v) { var K = p.split('.'); K.slice(0, -1).forEach(function (k) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); o[K[K.length - 1]] = v; }
function fromDB(s) {
  s = s || {}; var str = function (v) { return v == null || v === '' ? '' : String(Number(v)); }, d = { on: s.enabled !== false, eOn: s.earn_enabled !== false, uOn: s.redeem_enabled !== false, e: {}, r: {}, min: str(s.min_redeem == null ? 500 : s.min_redeem), frac: s.fraction || 'carry', ofr: gp(s, 'redeem.allow_with_coupons') !== false, pe: {}, pu: {}, rs: {} };
  TK.forEach(function (t) { d.e[t] = str(gp(s, 'tiers.' + t + '.earn_spend')); d.r[t] = str(gp(s, 'tiers.' + t + '.redeem_per_500')); });
  Object.keys(LM).forEach(function (k) { d[k] = str(gp(s, LM[k][0])); });
  PT.forEach(function (p) { [['pe', 'earn'], ['pu', 'redeem']].forEach(function (x) { var i = gp(s, x[1] + '.include_types'), e = gp(s, x[1] + '.exclude_types'); d[x[0]][p[0]] = !(Array.isArray(i) && i.indexOf(p[0]) < 0) && !(Array.isArray(e) && e.indexOf(p[0]) >= 0); }); });
  RG.forEach(function (g) { var L = s.reasons && s.reasons[g[0]]; d.rs[g[0]] = Array.isArray(L) && L.length ? L.slice() : RS0[g[0]].slice(); });
  return d;
}
function toDB(d) {
  var s = copy(VER.raw || {}); s.enabled = d.on; s.earn_enabled = d.eOn; s.redeem_enabled = d.uOn; s.min_redeem = N(d.min); s.fraction = d.frac;
  TK.forEach(function (t) { sp(s, 'tiers.' + t + '.earn_spend', N(d.e[t])); sp(s, 'tiers.' + t + '.redeem_per_500', N(d.r[t])); });
  Object.keys(LM).forEach(function (k) { sp(s, LM[k][0], d[k] === '' ? null : N(d[k])); });
  [['pe', 'earn'], ['pu', 'redeem']].forEach(function (x) { sp(s, x[1] + '.include_types', null); sp(s, x[1] + '.exclude_types', PT.filter(function (p) { return !d[x[0]][p[0]]; }).map(function (p) { return p[0]; })); });
  sp(s, 'redeem.allow_with_coupons', d.ofr); sp(s, 'redeem.mode', 'discount'); s.reasons = {}; RG.forEach(function (g) { s.reasons[g[0]] = clean(d.rs[g[0]]); }); return s;
}
function clean(L) { return L.map(function (x) { return x.trim(); }).filter(Boolean); }
function dif(a, b) {
  var o = [], yn = function (v) { return v ? 'مفعّل' : 'موقوف'; }, p = function (l, x, y) { if (x !== y) o.push([l, x || 'فارغ', y || 'فارغ']); }, lv = function (k, v) { return v === '' ? NOLIM[k] || 'بلا حد' : n2(v) + ' ' + LM[k][2]; }, fr = function (k) { return (FR.filter(function (f) { return f[0] === k; })[0] || [k, k])[1]; };
  p('برنامج النقاط', yn(a.on), yn(b.on)); p('كسب النقاط', yn(a.eOn), yn(b.eOn)); p('استخدام النقاط', yn(a.uOn), yn(b.uOn));
  TK.forEach(function (t) { p(TN[t] + ': يدفع لكل نقطة', a.e[t] + ' ر.س', b.e[t] + ' ر.س'); p(TN[t] + ': خصم كل 500 نقطة', a.r[t] + ' ر.س', b.r[t] + ' ر.س'); }); p('أقل عدد للاستخدام', a.min + ' نقطة', b.min + ' نقطة');
  Object.keys(LM).forEach(function (k) { p(LM[k][1], lv(k, a[k]), lv(k, b[k])); }); p('كسور النقطة', fr(a.frac), fr(b.frac)); p('الاستخدام مع خصم آخر', yn(a.ofr), yn(b.ofr));
  PT.forEach(function (x) { p(x[1] + ': تكسب نقاطًا', yn(a.pe[x[0]]), yn(b.pe[x[0]])); p(x[1] + ': تقبل الخصم', yn(a.pu[x[0]]), yn(b.pu[x[0]])); });
  RG.forEach(function (g) { p('أسباب ' + g[1], clean(a.rs[g[0]]).join('، '), clean(b.rs[g[0]]).join('، ')); }); return o;
}
function diffs() { return B && D ? dif(B, D) : []; }
function isOn(k) { return D[k] !== '' || !!ST.opn[k]; }
function bad() {
  var o = []; TK.forEach(function (t) { if (!(N(D.e[t]) > 0)) o.push('كسب النقاط: اكتب رقم ' + TN[t]); if (!(N(D.r[t]) >= 0)) o.push('استخدام النقاط: اكتب رقم ' + TN[t]); }); if (!(N(D.min) >= 1)) o.push('اكتب أقل عدد نقاط للاستخدام');
  Object.keys(LM).forEach(function (k) { if (D[k] === '' && ST.opn[k]) o.push('اكتب رقم «' + LM[k][1] + '» أو أوقفه'); else if (D[k] !== '' && !(N(D[k]) > 0)) o.push('«' + LM[k][1] + '» رقم غير صحيح'); });
  if (D.exp !== '' && (N(D.exp) > 120 || N(D.exp) % 1)) o.push('صلاحية النقاط أشهر كاملة من 1 إلى 120'); if (N(D.uPct) > 100) o.push('النسبة لا تتجاوز 100٪');
  [['eMin', 'eMax', 'أقل قيمة منتج أكبر من أعلى قيمة'], ['eOrd', 'eDay', 'حد الطلب أكبر من حد اليوم'], ['eDay', 'eMon', 'حد اليوم أكبر من حد الشهر'], ['uTxn', 'uDay', 'حد العملية أكبر من حد اليوم'], ['uDay', 'uMon', 'حد الاستخدام اليومي أكبر من الشهري'], ['min', 'uTxn', 'أقل عدد للاستخدام أكبر من حد العملية']].forEach(function (x) { if (N(D[x[0]]) > N(D[x[1]])) o.push(x[2]); });
  RG.forEach(function (g) { var L = clean(D.rs[g[0]]); if (!L.length) o.push('اكتب سببًا واحدًا على الأقل في «' + g[1] + '»'); else if (L.some(function (x) { return x.length < 6; })) o.push('سبب قصير جدًا في «' + g[1] + '» (6 أحرف على الأقل)'); }); return o;
}
function warns() {
  var o = []; TK.forEach(function (t) { var a = N(B.r[t]), b = N(D.r[t]), c = N(B.e[t]), d = N(D.e[t]); if (a > 0 && b >= a * 2) o.push('خصم 500 نقطة في ' + TN[t] + ' يرتفع من ' + n2(a) + ' إلى ' + n2(b) + ' ر.س'); if (d > 0 && d <= c / 2) o.push(TN[t] + ': منتج بـ 3,000 ر.س يعطي ' + n0(3000 / d) + ' نقطة بدل ' + n0(3000 / c)); });
  if (N(D.e.plus) < N(D.e.premium) || N(D.e.premium) < N(D.e.elite)) o.push('مستوى أقل صار يكسب أكثر من المستوى الذي فوقه'); if (N(D.r.plus) > N(D.r.premium) || N(D.r.premium) > N(D.r.elite)) o.push('مستوى أقل صار خصمه أعلى من المستوى الذي فوقه');
  if (B.on && !D.on) o.push('إيقاف البرنامج يوقف الكسب والاستخدام لكل العملاء'); if (!PT.some(function (p) { return D.pe[p[0]]; })) o.push('لا يوجد منتج يكسب نقاطًا'); return o;
}
/* الحساب نفسه المعمول به في القاعدة (loyalty_calc_earn · loyalty_quote_max) */
function earn(t, v, p) { if (!D.on || !D.eOn) return { n: 0, m: 'الكسب موقوف' }; if (!D.pe[p]) return { n: 0, m: 'هذا المنتج لا يكسب نقاطًا' }; if (D.eMin !== '' && v < N(D.eMin)) return { n: 0, m: 'أقل من القيمة المؤهلة' }; var m = ''; if (D.eMax !== '' && v > N(D.eMax)) { v = N(D.eMax); m = 'احتُسب ' + n0(v) + ' ر.س فقط'; } var n = v / N(D.e[t]); if (!isFinite(n)) n = 0; if (D.eOrd !== '' && n > N(D.eOrd)) { n = N(D.eOrd); m = 'طُبّق حد الطلب'; } return { n: D.frac === 'round' ? Math.round(n) : Math.floor(n + 1e-9), m: m }; }
function use(t, n, v, p) { var r = Math.round(n * (N(D.r[t]) || 0) / 500 * 100) / 100, x = function (m) { return { ok: false, r: 0, m: m }; }; if (!D.on || !D.uOn) return x('الاستخدام موقوف'); if (!D.pu[p]) return x('هذا المنتج لا يقبل الخصم بالنقاط'); if (!(n >= N(D.min))) return x('أقل عدد ' + n0(D.min) + ' نقطة'); if (D.uTxn !== '' && n > N(D.uTxn)) return x('الحد في العملية ' + n0(D.uTxn) + ' نقطة'); if (D.uVal !== '' && r > N(D.uVal)) return x('أقصى خصم ' + n2(D.uVal) + ' ر.س'); if (D.uPct !== '' && r > v * N(D.uPct) / 100) return x('تتجاوز ' + D.uPct + '٪ من قيمة المنتج'); if (r > v) return x('الخصم أكبر من قيمة المنتج'); return { ok: true, r: r, m: '' }; }

/* ════════ التحميل ════════ */
function per(t) { return Number(gp(DB.meta, 'tiers.' + t + '.redeem_per_500')) || 0; }
function rsn(k) { var L = DB.meta.reasons && DB.meta.reasons[k]; return Array.isArray(L) && L.length ? L : RS0[k]; }
function setVer(s) {
  if (!s) return; var H = (s.history || []).slice().sort(function (a, b) { return a.id - b.id; }), cid = s.current && s.current.id, now = Date.now(); VER.raw = (s.current && s.current.settings) || {}; VER.cur = 0;
  VER.list = H.map(function (h, i) { if (h.id === cid) VER.cur = i + 1; return { id: h.id, n: i + 1, at: h.created_at, ef: h.effective_from, by: h.by, nt: h.note === 'الإعدادات الافتراضية (loy_01)' ? '' : h.note || '', st: h.id === cid ? 'cur' : h.off ? 'off' : new Date(h.effective_from) > now ? 'sch' : 'old', ch: i ? dif(fromDB(h.prev), fromDB(h.settings)) : [] }; }).reverse();
  var dirty = B && D && JSON.stringify(B) !== JSON.stringify(D); B = fromDB(VER.raw); if (!dirty) D = copy(B);
}
function load(force) {
  if (load.p && !force) return load.p; DB.err = '';
  var J = [rpc('admin_memberships_list'), rpc('loyalty_admin_meta')]; var no = function (e) { if (e && (e.code === 'forbidden' || /صلاحي/.test(e.message || ''))) return null; throw e; }; J.push(rpc('loyalty_admin_accruals', { p_status: null, p_search: null, p_limit: 200, p_offset: 0 }).then(null, no)); J.push(rpc('loyalty_admin_settings').then(null, no)); /* الخادم هو الحكم في الصلاحية */
  load.p = Promise.all(J).then(function (r) { DB.mem = (r[0] && r[0].rows) || []; DB.mem.forEach(function (m) { try { m.name = String(m.name || '').normalize('NFKC'); } catch (e) { void e; } }); DB.meta = r[1] || {}; DB.acc = (r[2] && r[2].rows) || []; DB.cnt = (r[2] && r[2].counts) || {}; setVer(r[3]); DB.wal = {}; DB.at = Date.now(); }, function (e) { if (e && e.message === 'auth') return; DB.err = errT(e); }).then(function () { load.p = null; draw(); });
  return load.p;
}
function wallet(id) { if (DB.wal[id]) return; DB.wal[id] = { wait: true }; rpc('loyalty_admin_wallet', { p_user: id }).then(function (w) { DB.wal[id] = w || {}; draw(); }, function () { DB.wal[id] = {}; draw(); }); }
function M() { return DB.mem.filter(function (m) { return m.user_id === ST.id; })[0] || null; }
function AX() { return DB.acc.filter(function (a) { return a.id === ST.ao; })[0] || null; }

/* ════════ عناصر الشكل ════════ */
function inp(id, v, on, o) { o = o || {}; return el('input', { class: 'cmx-in' + (o.cls ? ' ' + o.cls : ''), dir: o.txt ? null : 'ltr', inputmode: o.txt ? null : 'decimal', value: v == null ? '' : String(v), placeholder: o.ph || null, maxlength: o.max || null, 'aria-label': o.t || null, 'data-fk': id, disabled: o.lock ? true : null, oninput: function (e) { var x = e.target.value; if (!o.txt) { x = AN(x); if (x !== e.target.value) e.target.value = x; } on(x, e.target); } }); }
function unit(n, u) { return el('div', { class: 'syx-un' }, [n, el('i', {}, [u])]); }
function fld(t, c, w) { return el('div', { class: 'cmx-fld' + (w ? ' is-w' : '') }, [el('span', {}, [t]), c]); }
function sec(on, g, c, t, s, body, f, side) { return el('section', { class: 'cmx-ac syx-ac' + (on ? ' is-open' : ''), 'data-s': t }, [el('button', { type: 'button', class: 'cmx-ac-h', 'aria-expanded': on ? 'true' : 'false', 'data-live-ok': '', onclick: f }, [tile(g, c, 38), el('span', { class: 'syx-ac-t' }, [el('b', {}, [t]), s ? el('small', {}, [].concat(s)) : null]), side || null, ic(on ? 'up' : 'down', 18, 2.4)]), on ? el('div', { class: 'syx-ac-b' }, [].concat(body()).filter(Boolean)) : null]); }
function nil(t, g, c) { return el('div', { class: 'cmx-card syx-no' }, [tile(g || 'check', c || 'green', 52, true), el('b', {}, [t])]); }
function pager(tot) { var all = ST.size === 'all', z = all ? Math.max(tot, 1) : Number(ST.size), P = Math.max(1, Math.ceil(tot / z)); if (ST.p > P) ST.p = P; if (tot <= 10) return null; return el('div', { class: 'cmx-pg' }, [el('div', { class: 'ptx-sz' }, [U.sel(ST.size, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'الكل']], function (v) { ST.size = v; ST.p = 1; draw(); }, 'عدد الصفوف')]), el('div', { class: 'cmx-row' }, [btn('السابق', { disabled: ST.p <= 1, on: function () { ST.p--; draw(); top(); } }), el('span', {}, [ST.p + ' من ' + P]), btn('التالي', { disabled: ST.p >= P, on: function () { ST.p++; draw(); top(); } })])]); }
function cut(L) { return ST.size === 'all' ? L : L.slice((ST.p - 1) * Number(ST.size), ST.p * Number(ST.size)); }
function chs(L, cur, f, aria) { return el('div', { class: 'ptx-chs', role: 'group', 'aria-label': aria }, L.map(function (x) { return el('button', { type: 'button', class: x[0] === cur ? 'is-on' : '', 'aria-pressed': x[0] === cur ? 'true' : 'false', 'data-live-ok': '', onclick: function () { f(x[0]); } }, [x[1], x[2] != null ? el('i', {}, [String(x[2])]) : null]); })); }
function flow(L) { return el('div', { class: 'ptx-fl' }, L.map(function (x) { return el('div', { class: x[2] ? 'is-r' : '' }, [el('b', {}, [x[0]]), el('small', {}, [x[1]])]); })); }
function ph(t, g, c, s, back) { return el('header', { class: 'cmx-card syx-ph' }, [btn('', { cls: 'ic', ic: 'right', aria: 'رجوع', on: back }), tile(g, c, 44, true), el('div', { class: 'ptx-ph' }, [el('h2', {}, [t]), s ? el('small', {}, [].concat(s)) : null])]); }
function ln(g, c, a, b, side) { return el('div', { class: 'syx-ln' }, [tile(g, c, 34), el('span', { class: 'cmx-nm' }, [el('b', {}, [a]), b ? el('small', { class: 'is-wrap' }, [].concat(b)) : null]), side || null]); }

/* ════════ الأعضاء ════════ */
function tabMem() {
  if (ST.id && M()) return memPage(M());
  var q = norm(ST.q), L = DB.mem.filter(function (m) { return (ST.ft === 'all' || m.tier === ST.ft) && (ST.fs === 'all' || (m.status === 'suspended') === (ST.fs === 'off')) && (!q || norm([m.name, m.member_no, m.tera_id].join(' ')).indexOf(q) >= 0); });
  L.sort(function (a, b) { return ST.so === 'bal' ? (b.balance || 0) - (a.balance || 0) : ST.so === 'new' ? String(b.launched_at || b.issued_at || '').localeCompare(String(a.launched_at || a.issued_at || '')) : String(a.name || '').localeCompare(String(b.name || ''), 'ar'); });
  var F = function (k) { return function (v) { ST[k] = v; ST.p = 1; draw(); }; };
  return [el('div', { class: 'cmx-q' }, [ic('search', 18), el('input', { type: 'search', value: ST.q, placeholder: 'اسم العميل أو رقم العضوية', 'aria-label': 'بحث في الأعضاء', 'data-fk': 'pt:q', oninput: function (e) { ST.q = e.target.value; ST.p = 1; clearTimeout(tabMem.t); tabMem.t = setTimeout(draw, 160); } })]),
    el('div', { class: 'syx-fl' }, [U.sel(ST.ft, [['all', 'كل المستويات']].concat(TK.map(function (t) { return [t, 'تيرا ' + TN[t]]; })), F('ft'), 'المستوى'), U.sel(ST.fs, [['all', 'كل الحالات'], ['on', 'نشطة'], ['off', 'موقوفة']], F('fs'), 'الحالة'), U.sel(ST.so, [['name', 'حسب الاسم'], ['bal', 'الأعلى رصيدًا'], ['new', 'الأحدث تدشينًا']], F('so'), 'الترتيب')]),
    L.length ? el('div', { class: 'ptx-ls' }, cut(L).map(function (m) { var off = m.status === 'suspended'; return el('button', { type: 'button', class: 'cmx-rc ptx-m', 'data-live-ok': '', onclick: function () { ST.id = m.user_id; ST.mt = 'led'; ST.p = 1; wallet(m.user_id); draw(); top(); } }, [el('span', { class: 'ptx-av is-' + m.tier }, [String(m.name || '؟').trim().slice(0, 1)]), el('span', { class: 'cmx-nm' }, [el('b', {}, [m.name || '—']), el('small', {}, ['تيرا ' + (TN[m.tier] || m.tier)]), off || m.pending ? el('span', { class: 'cmx-row' }, [off ? pill('موقوفة', 'red') : null, m.pending ? pill(n0(m.pending) + ' معلّقة', 'saffron') : null]) : null]), el('span', { class: 'ptx-n' }, [el('b', {}, [n0(m.balance)]), el('small', {}, [n2((m.balance || 0) * per(m.tier) / 500) + ' ر.س'])]), ic('left', 18, 2.4)]); })) : nil(DB.mem.length ? 'لا أعضاء بهذه التصفية' : 'لا عضويات بعد', 'users', 'slate'), pager(L.length)];
}
function memPage(m) {
  var off = m.status === 'suspended', w = DB.wal[m.user_id] || {}, L = w.ledger ? w.ledger.map(function (x) { return { n: x.points, k: x.kind, t: x.note, at: x.at, ex: x.expires_at }; }) : (m.ledger || []).map(function (x) { return { n: x.n, k: x.kind, t: x.note, at: x.at }; }), H = (m.history || []).slice().reverse();
  wallet(m.user_id);
  var led = function () { return L.length ? cut(L).map(function (x) { return ln(x.n > 0 ? 'ain' : 'aout', x.n > 0 ? 'teal' : 'saffron', KD[x.k] || x.k, [x.t && x.t !== KD[x.k] ? x.t + ' · ' : '', ltr(day(x.at)), x.ex && x.n > 0 ? ' · تنتهي ' : '', x.ex && x.n > 0 ? ltr(day(x.ex)) : ''], el('b', { dir: 'ltr', class: 'ptx-d ' + (x.n > 0 ? 'is-p' : 'is-m') }, [(x.n > 0 ? '+' : '−') + n0(Math.abs(x.n))])); }).concat([pager(L.length)]) : [ln('list', 'slate', 'لا حركات بعد')]; };
  var his = function () { return H.length ? H.map(function (x) { var t = (x.changes || []).map(function (c) { return c.f === 'tier' ? 'من ' + (TN[c.from] || c.from) + ' إلى ' + (TN[c.to] || c.to) : c.to === 'suspended' ? 'إيقاف العضوية' : 'إعادة التفعيل'; }).join(' · ') || (x.kind === 'launch' ? 'تدشين الحساب' : 'تغيير'); return ln('crown', 'navy', t, [x.reason || x.note ? (x.reason || x.note) + ' · ' : '', x.by_name ? x.by_name + ' · ' : '', ltr(day(x.at))]); }) : [ln('hist', 'slate', 'لا تغييرات على المستوى أو الحالة')]; };
  return [ph(m.name || '—', TI[m.tier] ? TI[m.tier][0] : 'crown', TI[m.tier] ? TI[m.tier][1] : 'teal', ['تيرا ' + (TN[m.tier] || ''), m.member_no ? ' · ' : '', m.member_no ? ltr(m.member_no) : '', off ? ' · موقوفة' : ''], function () { ST.id = ''; ST.p = 1; draw(); top(); }),
    flow([[n0(m.balance), 'الرصيد', 1], [n2((m.balance || 0) * per(m.tier) / 500) + ' ر.س', 'يساوي'], [n0(m.pending), 'معلّقة']]), off && m.suspend_reason ? el('div', { class: 'cmx-note is-warn' }, [ic('alert', 20), el('span', {}, ['سبب الإيقاف: ' + m.suspend_reason])]) : null,
    canA() ? el('div', { class: 'ptx-ac' }, [btn('منح أو خصم', { cls: 'pri', ic: 'coins', on: function () { ask('pts'); } }), btn('تغيير المستوى', { ic: 'crown', on: function () { ask('tier'); } }), btn(off ? 'إعادة التفعيل' : 'إيقاف العضوية', { cls: off ? '' : 'redl', ic: off ? 'play' : 'pause', on: function () { ask('stat'); } })]) : null,
    chs([['led', 'حركات النقاط'], ['his', 'سجل العضوية']], ST.mt, function (v) { ST.mt = v; ST.p = 1; draw(); }, 'تفاصيل العضو'), el('div', { class: 'cmx-card syx-ls' }, (ST.mt === 'led' ? led() : his()).filter(Boolean))];
}

/* ════════ اعتماد النقاط ════════ */
function pts(a) { return a.points_awarded != null && a.status !== 'pending' ? a.points_awarded : a.points; }
function tabApp() {
  var c = function (k) { return k === 'all' ? DB.acc.length : DB.acc.filter(function (a) { return grp(a) === k; }).length; }, L = DB.acc.filter(function (a) { return ST.af === 'all' || grp(a) === ST.af; });
  return [chs([['pending', 'بانتظارك', c('pending')], ['approved', 'معتمدة', c('approved')], ['rejected', 'مرفوضة', c('rejected')], ['reversed', 'مسحوبة', c('reversed')], ['all', 'الكل', c('all')]], ST.af, function (v) { ST.af = v; ST.ao = ''; ST.p = 1; draw(); }, 'حالة العمليات')].concat(L.length ? cut(L).map(function (a) {
    var s = AS[a.status] || AS.pending, on = ST.ao === a.id, wait = a.status === 'pending' && a.eligible_from && new Date(a.eligible_from) > Date.now();
    return sec(on, s[2], s[1], a.client || 'غير مرتبطة بعميل', [ltr(a.quote_number || '—'), ' · ', ltr(day(a.executed_at))], function () {
      return [flow([[n2(a.product_value) + ' ر.س', 'قيمة المنتج'], [a.spend_rate ? n2(a.spend_rate) + ' ر.س' : '—', 'لكل نقطة' + (TN[a.tier] ? '، ' + TN[a.tier] : '')], [n0(pts(a)) + ' نقطة', 'الناتج', 1]]), a.product_type ? ln('bag', 'violet', a.product_type, 'المنتج') : null,
        a.decision_reason || (a.status === 'pending' && a.note) ? ln('chat', 'slate', a.decision_reason || a.note, a.decided_by_name ? [a.decided_by_name, ' · ', ltr(day(a.decided_at))] : null) : a.decided_by_name ? ln('user', 'slate', a.decided_by_name, [AS[a.status] ? AS[a.status][0] + ' · ' : '', ltr(day(a.decided_at))]) : null,
        wait ? el('div', { class: 'cmx-note is-warn' }, [ic('hour', 20), el('span', {}, ['مدة الانتظار تنتهي ', ltr(day(a.eligible_from))])]) : null,
        !canA() ? null : a.status === 'pending' ? !a.user_id ? fld('اربطها بحساب العميل', U.sel('', [['', 'اختر العميل']].concat(DB.mem.map(function (m) { return [m.user_id, m.name]; })), function (v) { if (v) act(function () { return rpc('loyalty_admin_link', { p_id: a.id, p_user: v }); }, 'رُبطت بحساب العميل'); }, 'العميل')) : el('div', { class: 'ptx-ac' }, [btn('اعتماد', { cls: 'pri', ic: 'check', disabled: wait || !a.tier, on: function () { ask('ok'); } }), btn('رفض', { cls: 'redl', ic: 'x', on: function () { ask('no'); } })])
          : a.status === 'approved' && a.user_id ? el('div', { class: 'ptx-ac' }, [btn('تصحيح', { ic: 'edit', on: function () { ask('fix'); } }), btn('سحب النقاط', { cls: 'redl', ic: 'undo', on: function () { ask('pull'); } })]) : null];
    }, function () { ST.ao = on ? '' : a.id; draw(); }, el('b', { class: 'ptx-d is-p' }, [n0(pts(a)) + ' نقطة']));
  }) : [nil(ST.af === 'pending' ? 'لا نقاط بانتظار اعتمادك' : 'لا عمليات هنا')], [pager(L.length)]);
}
function grp(a) { return a.status === 'reversal_review' || a.status === 'cancelled' ? (a.status === 'cancelled' ? 'rejected' : 'reversed') : a.status; }

/* ════════ الإعدادات ════════ */
function lim(k) { var on = isOn(k); return el('div', { class: 'ptx-lim' }, [el('b', {}, [LM[k][1]]), on ? unit(inp('D.' + k, D[k], function (v) { D[k] = v; bar(); }, { t: LM[k][1], ph: 'الرقم', lock: !canS() }), LM[k][2]) : el('small', {}, [NOLIM[k] || 'بلا حد']), swi(on, LM[k][1], function () { if (on) { D[k] = ''; delete ST.opn[k]; } else { ST.opn[k] = 1; D[k] = B[k]; } draw(); if (!on) { var n = R.querySelector('[data-fk="D.' + k + '"]'); if (n) n.focus(); } })]); }
function swi(on, t, f) { return el('button', { type: 'button', role: 'switch', class: 'ptx-sw' + (on ? ' is-on' : ''), 'aria-checked': on ? 'true' : 'false', 'aria-label': t, disabled: canS() ? null : true, 'data-live-ok': '', onclick: f }, [el('i', { class: 'cmx-sw' }, [el('i')])]); }
function flag(k, t) { var v = N(D[k][t]), o = N(B[k][t]); return !(k === 'e' ? v > 0 : v >= 0) ? el('div', { class: 'ptx-was is-bad' }, ['اكتب الرقم']) : v === o ? null : el('div', { class: 'ptx-was' }, ['كان ' + n2(o) + ' ر.س']); }
function exR(k, t) { var v = N(D[k][t]), a = ST['x' + k]; return k === 'e' ? (v > 0 ? n0(a / v) + ' نقطة' : '—') : (v >= 0 ? n2(a * v / 500) + ' ر.س' : '—'); }
function lvl(k, t) {
  var hold = el('div', { class: 'ptx-fg' }, [flag(k, t)]), f = el('span', { class: 'syx-un' }, [inp('D.' + k + '.' + t, D[k][t], function (v, n) { D[k][t] = v; hold.replaceChildren.apply(hold, [flag(k, t)].filter(Boolean)); var x = R.querySelector('[data-x="' + k + t + '"]'); if (x) x.textContent = exR(k, t); void n; bar(); }, { t: (k === 'e' ? 'كم يدفع ليكسب نقطة، ' : 'الخصم مقابل 500 نقطة، ') + TN[t], lock: !canS() }), el('i', {}, ['ر.س'])]);
  return el('section', { class: 'ptx-lv is-' + t }, [el('header', {}, [tile(TI[t][0], TI[t][1], 34), el('b', {}, ['تيرا ' + TN[t]])]), el('div', { class: 'ptx-say' }, k === 'e' ? [el('div', {}, [el('small', {}, ['يدفع']), f]), ic('left', 22, 2.6), el('div', {}, [el('small', {}, ['يكسب']), el('b', {}, ['نقطة واحدة'])])] : [el('div', {}, [el('small', {}, ['يستخدم']), el('b', {}, ['500 نقطة'])]), ic('left', 22, 2.6), el('div', {}, [el('small', {}, ['يُخصم له']), f])]), hold]);
}
function example(k) { return el('section', { class: 'cmx-card ptx-ex' }, [el('header', {}, [tile('calc', 'sky', 34), el('b', {}, [k === 'e' ? 'مثال: عميل اشترى بـ' : 'مثال: عميل استخدم'])]), chs((k === 'e' ? [1000, 3000, 10000] : [500, 5000, 10000]).map(function (n) { return [n, n0(n) + (k === 'e' ? ' ر.س' : ' نقطة')]; }), ST['x' + k], function (n) { ST['x' + k] = n; draw(); }, 'قيمة المثال'), el('div', { class: 'syx-ls' }, TK.map(function (t) { return ln(TI[t][0], TI[t][1], 'تيرا ' + TN[t], k === 'e' ? 'يكسب' : 'يُخصم له', el('b', { class: 'ptx-d is-p', 'data-x': k + t }, [exR(k, t)])); }))]); }
function more(id, t, L) { var n = L.filter(isOn).length; return sec(ST.mr === id, 'slid', 'slate', t, n ? W(n, 'حد واحد مفعّل', 'حدّان مفعّلان', 'حدود مفعّلة', 'حدًا مفعّلًا') : 'كلها بلا حد', function () { return [el('div', { class: 'ptx-g' }, L.map(lim))].concat(id === 'e' ? [fld('كسور النقطة', U.sel(D.frac, FR, function (v) { D.frac = v; draw(); }, 'كسور النقطة', !canS()))] : []); }, function () { ST.mr = ST.mr === id ? '' : id; draw(); }); }
var PG = {
  run: function () { var L = (DB.meta.launch || {}), lp = TK.map(function (t) { return L[t] == null ? 500 : L[t]; }), same = lp.every(function (x) { return x === lp[0]; });
    return [el('div', { class: 'cmx-sws' }, [['on', 'برنامج النقاط', 'يوقف الكسب والاستخدام معًا'], ['eOn', 'كسب النقاط', 'على المشتريات الجديدة'], ['uOn', 'استخدام النقاط', 'في عروض الأسعار والسداد المبكر']].map(function (x) { return U.sw(D[x[0]], x[1], x[2], function (v) { D[x[0]] = v; draw(); }, !canS() || (x[0] !== 'on' && !D.on)); })), el('div', { class: 'ptx-g' }, [lim('exp'), lim('wait')]),
      el('div', { class: 'cmx-card syx-ls' }, [ln('shield', 'green', 'اعتمادك مطلوب دائمًا', 'لا تدخل نقاط شراء رصيد عميل دون موافقة'), ln('rocket', 'violet', 'نقاط التدشين: ' + (same ? n0(lp[0]) : TK.map(function (t, i) { return TN[t] + ' ' + n0(lp[i]); }).join(' · ')), 'تُضبط من طلبات الحسابات ← إعدادات القسم')])]; },
  earn: function () { return [el('div', { class: 'ptx-3' }, TK.map(function (t) { return lvl('e', t); })), example('e'), more('e', 'حدود الكسب', ['eMin', 'eMax', 'eOrd', 'eDay', 'eMon'])]; },
  use: function () { return [el('div', { class: 'ptx-3' }, TK.map(function (t) { return lvl('r', t); })), example('r'), el('div', { class: 'ptx-g' }, [el('div', { class: 'ptx-lim' }, [el('b', {}, ['أقل عدد للاستخدام']), unit(inp('D.min', D.min, function (v) { D.min = v; bar(); }, { t: 'أقل عدد للاستخدام', lock: !canS() }), 'نقطة')]), el('div', { class: 'ptx-lim' }, [el('b', {}, ['يُستخدم مع خصم آخر']), swi(D.ofr, 'يُستخدم مع خصم آخر', function () { D.ofr = !D.ofr; draw(); })])]), more('r', 'حدود الاستخدام', ['uPct', 'uVal', 'uTxn', 'uDay', 'uMon'])]; },
  prod: function () { return [el('div', { class: 'cmx-card ptx-pr' }, [el('div', { class: 'is-h' }, [el('span', {}, ['المنتج']), el('span', {}, ['يكسب']), el('span', {}, ['يُخصم'])])].concat(PT.map(function (p) { return el('div', {}, [el('b', {}, [tile(p[2], p[3], 32), p[1]]), swi(D.pe[p[0]], p[1] + ': يكسب نقاطًا', function () { D.pe[p[0]] = !D.pe[p[0]]; draw(); }), swi(D.pu[p[0]], p[1] + ': يقبل الخصم بالنقاط', function () { D.pu[p[0]] = !D.pu[p[0]]; draw(); })]); }))), el('div', { class: 'cmx-card syx-ls' }, [ln('ain', 'teal', 'يكسب', 'شراؤه يعطي العميل نقاطًا'), ln('gift', 'saffron', 'يُخصم', 'يقبل استخدام النقاط خصمًا عليه')])]; },
  why: function () { return RG.map(function (g) { var L = D.rs[g[0]]; return sec(ST.rg === g[0], g[2], g[3], g[1], W(L.length, 'سبب واحد', 'سببان', 'أسباب', 'سببًا'), function () { return [el('ul', { class: 'syx-nms' }, L.map(function (x, i) { return el('li', {}, [el('span', {}, [inp('R.' + g[0] + '.' + i, x, function (v) { L[i] = v; bar(); }, { txt: 1, ph: 'اكتب السبب', t: 'السبب ' + (i + 1), max: 120, lock: !canS() })]), canS() ? btn('', { cls: 'ic redl', ic: 'trash', aria: 'حذف السبب', on: function () { L.splice(i, 1); draw(); } }) : null]); })), canS() ? el('div', { class: 'cmx-row' }, [btn('إضافة سبب', { ic: 'plus', on: function () { L.push(''); draw(); var n = R.querySelector('[data-fk="R.' + g[0] + '.' + (L.length - 1) + '"]'); if (n) n.focus(); } })]) : null]; }, function () { ST.rg = ST.rg === g[0] ? '' : g[0]; draw(); }); }); },
  calc: function () {
    var c = ST.calc, box = el('div', { class: 'ptx-stack' }), pn = function () {
      var v = N(c.v) || 0, n = Math.floor(N(c.n) || 0), u = use(c.t, n, v, c.p), e = earn(c.t, v - u.r, c.p), rw = function (a, b) { return el('div', { class: 'ptx-rw' }, [el('span', {}, [a]), el('b', {}, [b])]); };
      box.replaceChildren(el('div', { class: 'ptx-res' }, [el('div', {}, [el('small', {}, ['يكسب من هذا الشراء']), el('b', {}, [n0(e.n) + ' نقطة']), el('small', {}, [e.m || 'بعد الاعتماد'])]), el('div', { class: u.ok ? 'is-g' : 'is-x' }, [el('small', {}, ['يُخصم له الآن']), el('b', {}, [n2(u.r) + ' ر.س']), el('small', {}, [u.m || 'من قيمة المنتج'])])]),
        el('div', { class: 'cmx-card' }, [rw('قيمة المنتج', n2(v) + ' ر.س'), rw('خصم النقاط', '− ' + n2(u.r) + ' ر.س'), rw('القيمة بعد الخصم', n2(v - u.r) + ' ر.س'), rw('كل نقطة مقابل', (D.e[c.t] || '—') + ' ر.س'), rw('النقاط المكسوبة', n0(e.n) + ' نقطة')])); };
    pn(); return [el('div', { class: 'cmx-card' }, [el('div', { class: 'cmx-form' }, [fld('العضوية', U.sel(c.t, TK.map(function (t) { return [t, 'تيرا ' + TN[t]]; }), function (v) { c.t = v; draw(); }, 'العضوية')), fld('المنتج', U.sel(c.p, PT, function (v) { c.p = v; draw(); }, 'المنتج')), fld('قيمة المنتج', unit(inp('C.v', c.v, function (v) { c.v = v; pn(); }, { t: 'قيمة المنتج' }), 'ر.س')), fld('نقاط يستخدمها', unit(inp('C.n', c.n, function (v) { c.n = v; pn(); }, { t: 'نقاط يستخدمها' }), 'نقطة'))])]), diffs().length ? el('div', { class: 'cmx-note' }, [ic('edit', 20), el('span', {}, ['الحساب بتعديلاتك التي لم تُحفظ'])]) : null, box];
  },
  log: function () { var S = { cur: ['السارية', 'green', 'check'], sch: ['مجدولة', 'saffron', 'cal'], off: ['أُلغيت', 'red', 'x'], old: ['سابقة', 'slate', 'hist'] };
    return cut(VER.list).map(function (v) { var s = S[v.st]; return sec(ST.lg === v.n, s[2], s[1], 'النسخة ' + v.n, [ltr(day(v.ef)), ' · ' + (v.ch.length ? W(v.ch.length, 'تغيير واحد', 'تغييران', 'تغييرات', 'تغييرًا') : v.n === 1 ? 'القيم الأولى' : 'بلا تغيير')], function () { return [ln('user', 'slate', v.by || 'النظام', ['تسري من ', ltr(day(v.ef)), v.nt ? ' · ' + v.nt : ''])].concat(v.ch.map(function (c) { return el('div', { class: 'ptx-ch' }, [el('b', {}, [c[0]]), el('small', {}, ['قبل: ' + c[1]]), el('small', { class: 'is-n' }, ['بعد: ' + c[2]])]); }), v.st === 'sch' && canS() ? [el('div', { class: 'ptx-ac' }, [btn('إلغاء الجدولة', { cls: 'redl', ic: 'x', on: function () { act(function () { return rpc('loyalty_admin_sched_off', { p_id: v.id }); }, 'أُلغيت جدولة النسخة ' + v.n); } })])] : []); }, function () { ST.lg = ST.lg === v.n ? 0 : v.n; draw(); }, pill(s[0], s[1])); }).concat([pager(VER.list.length)]); }
};
function tabSet() {
  if (!B) return [nil('لا تملك صلاحية عرض إعدادات النقاط', 'lock', 'slate')];
  var c = CARDS.filter(function (x) { return x[0] === ST.pg; })[0], sch = VER.list.filter(function (v) { return v.st === 'sch'; })[0];
  if (!c) return [sch ? el('div', { class: 'cmx-note is-warn' }, [ic('cal', 20), el('span', {}, ['النسخة ' + sch.n + ' مجدولة وتسري من ', ltr(day(sch.ef))])]) : null, el('div', { class: 'syx-g' }, CARDS.map(function (x) { return el('button', { type: 'button', class: 'cmx-rc syx-c', 'data-live-ok': '', onclick: function () { ST.pg = x[0]; ST.p = 1; ST.lg = 0; ST.rg = ''; draw(); top(); } }, [tile(x[2], x[3], 48, true), el('span', { class: 'cmx-nm' }, [el('b', {}, [x[1]]), el('small', {}, [x[4](D)])]), ic('left', 18, 2.4)]); })), saveBar()];
  return [ph(c[1], c[2], c[3], canS() || c[0] === 'calc' || c[0] === 'log' ? null : 'للعرض فقط', function () { ST.pg = ''; draw(); top(); })].concat(PG[ST.pg](), [ST.pg === 'log' ? null : saveBar()]);
}
function saveBar() { return canS() ? el('div', { class: 'syx-bar', hidden: true }, [el('b', {}, ['']), btn('تراجع', { on: function () { D = copy(B); ST.opn = {}; draw(); } }), btn('مراجعة وحفظ', { cls: 'pri', ic: 'check', on: function () { ask('save'); } })]) : null; }
function bar() { var b = R.querySelector('.syx-bar'); if (!b) return; var n = diffs().length, y = n || Object.keys(ST.opn).some(function (k) { return D[k] === ''; }); b.hidden = !y; if (y) b.firstChild.textContent = n ? W(n, 'تعديل واحد', 'تعديلان', 'تعديلات', 'تعديلًا') : 'حد بلا رقم'; }

/* ════════ النوافذ ════════ */
function ask(k) { ST.dlg = { k: k, w: '', n: '', o: 1, t: '', e: '' }; drawOv(); }
function shut() { ST.dlg = null; drawOv(); }
function dh(g, c, t) { return el('header', { class: 'ptx-dh' }, [tile(g, c, 46, true), el('h2', {}, [t]), btn('', { cls: 'ic', ic: 'x', aria: 'إغلاق', on: shut })]); }
function why(k, t) { var d = ST.dlg, L = rsn(k); return el('div', { class: 'cmx-fld is-w' }, [el('span', {}, [t || 'السبب']), el('div', { class: 'ptx-rs' }, L.map(function (x) { var on = !d.oth && d.w === x; return el('button', { type: 'button', class: on ? 'is-on' : '', 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { d.oth = false; d.w = x; d.e = ''; drawOv(); } }, [on ? ic('check', 15, 3) : null, x]); }).concat([el('button', { type: 'button', class: d.oth ? 'is-on' : '', 'aria-pressed': d.oth ? 'true' : 'false', 'data-live-ok': '', onclick: function () { d.oth = true; d.w = ''; d.e = ''; drawOv(); var n = document.querySelector('[data-fk="pt:w"]'); if (n) n.focus(); } }, [ic('edit', 15), 'سبب آخر'])])), d.oth ? inp('pt:w', d.w, function (v) { d.w = v; }, { txt: 1, ph: 'اكتب السبب', t: 'السبب', max: 200 }) : null]); }
function need() { if (String(ST.dlg.w || '').trim().length < 6) { ST.dlg.e = ST.dlg.oth ? 'اكتب السبب (6 أحرف على الأقل)' : 'اختر السبب'; drawOv(); return true; } }
function ft(t, f, c) { return el('div', { class: 'ptx-ft' }, [btn('إلغاء', { cls: 'big', on: shut }), btn(ST.busy ? 'جارٍ التنفيذ…' : t, { cls: 'big ' + (c || 'pri'), disabled: ST.busy, on: f })]); }
function er() { return ST.dlg.e ? el('div', { class: 'ptx-er', role: 'alert' }, [ST.dlg.e]) : null; }
function act(f, t, s, x) { if (ST.busy) return; ST.busy = true; drawOv(); return Promise.resolve().then(f).then(function (r) { return load(true).then(function () { ST.busy = false; ST.dlg = { k: 'done', t: typeof t === 'function' ? t(r) : t, s: s ? s(r) : '', x: x ? x(r) : null }; draw(); drawOv(); }); }, function (e) { ST.busy = false; if (e && e.message === 'auth') return; if (ST.dlg && ST.dlg.k !== 'done') ST.dlg.e = errT(e); else ST.dlg = { k: 'done', bad: 1, t: 'لم يُنفَّذ', s: errT(e) }; draw(); drawOv(); }); }
function balT(id) { var m = DB.mem.filter(function (x) { return x.user_id === id; })[0]; return m ? 'رصيد ' + m.name + ' الآن ' + n0(m.balance) + ' نقطة' : ''; }
function val() { return DB.mem.reduce(function (a, m) { return a + (m.balance || 0) * per(m.tier) / 500; }, 0); }
function dlg() {
  var d = ST.dlg; if (!d) return null; var m = M(), a = AX(), K = [];
  if (d.k === 'done') return el('div', { class: 'cmx-ok syx-ok', role: 'status' }, [tile(d.bad ? 'alert' : 'check', d.bad ? 'red' : 'green', 72, true), el('b', {}, [d.t]), d.s ? el('span', {}, [d.s]) : null, d.x && d.x.length ? el('ul', {}, d.x.map(function (x) { return el('li', {}, [el('strong', {}, [x[0]]), el('span', {}, [x[1] + ' ← ', el('b', {}, [x[2]])])]); })) : null, btn('حسنًا', { cls: 'big pri', on: shut })]);
  if (d.k === 'leave') K = [dh('alert', 'saffron', 'عندك تعديلات لم تُحفظ'), el('div', { class: 'ptx-ft' }, [btn('تجاهلها', { cls: 'big redl', on: function () { var f = d.f; D = copy(B); ST.opn = {}; ST.dlg = null; drawOv(); f(); } }), btn('أكمل التعديل', { cls: 'big pri', on: shut })])];
  else if (d.k === 'save') {
    var b = bad(), w = warns(), C = diffs();
    K = b.length ? [dh('alert', 'red', 'أكمل هذه الحقول'), el('ul', { class: 'ptx-dl' }, b.map(function (x) { return el('li', {}, [x]); })), el('div', { class: 'ptx-ft' }, [btn('رجوع للتعديل', { cls: 'big pri', on: shut })])]
      : [dh('list', 'teal', 'مراجعة قبل الحفظ')].concat(w.map(function (x) { return el('div', { class: 'cmx-note is-warn' }, [ic('alert', 20), el('span', {}, ['انتبه: ' + x + '. إن أردت فأكمل.'])]); }), [C.length ? el('ul', { class: 'ptx-dl' }, C.map(function (x) { return el('li', {}, [el('b', {}, [x[0]]), el('span', {}, [x[1] + ' ← ', el('b', {}, [x[2]])])]); })) : el('span', {}, ['لا تغييرات.']),
        chs([['now', 'يسري الآن'], ['later', 'يسري بتاريخ لاحق']], d.l ? 'later' : 'now', function (v) { d.l = v === 'later'; d.e = ''; drawOv(); }, 'السريان'), d.l ? fld('تاريخ السريان', dateBox(d.ef, function (v) { d.ef = v; d.f = 0; d.e = ''; }), 1) : null, fld('ملاحظة (اختياري)', inp('pt:nt', d.nt || '', function (v) { d.nt = v; }, { txt: 1, ph: 'سبب التعديل', t: 'ملاحظة', max: 200 }), 1), er(), C.length ? ft('حفظ', doSave) : null]);
  } else if (d.k === 'pts' || d.k === 'fix') {
    var id = d.k === 'pts' ? m : DB.mem.filter(function (x) { return a && x.user_id === a.user_id; })[0]; if (!id) return null; var af = el('b', {}, ['']), pa = function () { af.textContent = n0((id.balance || 0) + d.o * (N(d.n) || 0)) + ' نقطة'; }; if ((id.balance || 0) + d.o * (N(d.n) || 0) < 0) af.classList.add('is-m'); pa();
    K = [dh(d.k === 'pts' ? 'coins' : 'edit', d.k === 'pts' ? 'teal' : 'sky', d.k === 'pts' ? 'منح أو خصم نقاط' : 'تصحيح النقاط'), chs([[1, d.k === 'pts' ? 'منح' : 'إضافة'], [-1, 'خصم']], d.o, function (v) { d.o = v; d.w = ''; d.oth = false; d.e = ''; drawOv(); }, 'العملية'), fld('عدد النقاط', inp('pt:n', d.n, function (v) { d.n = v.split('.')[0]; pa(); }, { t: 'عدد النقاط' }), 1), el('div', { class: 'ptx-af' }, [el('span', {}, ['الرصيد بعدها']), af]), why(d.o > 0 ? 'give' : 'take'), er(),
      ft(d.k === 'fix' ? 'تسجيل التصحيح' : d.o > 0 ? 'منح النقاط' : 'خصم النقاط', function () { var n = Math.floor(N(d.n) || 0); if (n < 1) { d.e = 'اكتب عدد النقاط'; return drawOv(); } if (d.o < 0 && n > (id.balance || 0)) { d.e = 'الرصيد لا يسمح بهذا الخصم'; return drawOv(); } if (need()) return; var u = id.user_id, o = d.o, w0 = d.w.trim(); d.key = d.key || (d.k === 'fix' ? 'adj:' + a.id : 'mem:' + u) + ':' + Date.now(); act(function () { return rpc('loyalty_admin_adjust', { p_user: u, p_points: o * n, p_reason: d.k === 'fix' ? 'تصحيح ' + (a.quote_number || '') + ': ' + w0 : w0, p_key: d.key }); }, (d.k === 'fix' ? 'سُجّل التصحيح: ' : o > 0 ? 'مُنحت ' : 'خُصمت ') + n0(n) + ' نقطة', function () { return balT(u); }); })];
  } else if (d.k === 'tier' && m) {
    var nt = d.t || m.tier;
    K = [dh('crown', 'violet', 'تغيير المستوى'), el('div', { class: 'ptx-stack' }, TK.map(function (t) { var on = nt === t; return el('button', { type: 'button', class: 'cmx-rc ptx-tr' + (on ? ' is-sel' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { d.t = t; d.w = ''; d.oth = false; d.e = ''; drawOv(); } }, [tile(TI[t][0], TI[t][1], 38), el('span', { class: 'cmx-nm' }, [el('b', {}, ['تيرا ' + TN[t]]), el('small', { class: 'is-wrap' }, ['خصم ' + n2(per(t)) + ' ر.س لكل 500 نقطة'])]), m.tier === t ? pill('الحالي', 'slate') : null]); })), nt === m.tier ? null : why(TK.indexOf(nt) > TK.indexOf(m.tier) ? 'up' : 'down'), er(),
      ft('تطبيق المستوى', function () { if (nt === m.tier) { d.e = 'اختر مستوى مختلفًا عن الحالي'; return drawOv(); } if (need()) return; var w1 = d.w.trim(); act(function () { return rpc('admin_membership_set', { p_user: m.user_id, p_tier: nt, p_status: null, p_reason: w1 }); }, 'تغيّر المستوى إلى ' + TN[nt], function () { return m.name; }); })];
  } else if (d.k === 'stat' && m) { var off = m.status === 'suspended';
    K = [dh(off ? 'play' : 'pause', off ? 'green' : 'red', off ? 'إعادة تفعيل العضوية' : 'إيقاف العضوية'), off ? null : el('div', { class: 'cmx-note is-warn' }, [ic('alert', 20), el('span', {}, ['لن يكسب العميل نقاطًا ولن يستخدم رصيده حتى تعيد تفعيلها.'])]), why(off ? 'start' : 'stop'), er(), ft(off ? 'تفعيل' : 'إيقاف', function () { if (need()) return; var w2 = d.w.trim(); act(function () { return rpc('admin_membership_set', { p_user: m.user_id, p_tier: null, p_status: off ? 'active' : 'suspended', p_reason: w2 }); }, off ? 'العضوية نشطة الآن' : 'أُوقفت العضوية', function () { return m.name; }); }, off ? 'pri' : 'redl')];
  } else if (d.k === 'ok' && a) { var bm = DB.mem.filter(function (x) { return x.user_id === a.user_id; })[0];
    K = [dh('check', 'green', 'اعتماد النقاط'), el('div', { class: 'ptx-af' }, [el('span', {}, [a.client]), el('b', { dir: 'ltr' }, ['+' + n0(a.points)])]), el('ul', { class: 'ptx-dl' }, [bm ? el('li', {}, [el('b', {}, ['الرصيد بعدها']), el('span', {}, [n0((bm.balance || 0) + a.points) + ' نقطة'])]) : null, el('li', {}, [el('b', {}, ['تصل العميل رسالة']), el('span', {}, ['تمت إضافة نقاطك'])])].filter(Boolean)), er(), ft('اعتماد', function () { act(function () { return rpc('loyalty_admin_decide', { p_id: a.id, p_approve: true, p_reason: null }); }, function (r) { return 'أُضيفت ' + n0(r && r.points_awarded) + ' نقطة'; }, function () { return balT(a.user_id); }); })];
  } else if (d.k === 'no' && a) K = [dh('x', 'red', 'رفض النقاط'), why('no', 'سبب الرفض'), er(), ft('رفض', function () { if (need()) return; act(function () { return rpc('loyalty_admin_decide', { p_id: a.id, p_approve: false, p_reason: d.w.trim() }); }, 'رُفضت النقاط'); }, 'redl')];
  else if (d.k === 'pull' && a) K = [dh('undo', 'red', 'سحب النقاط'), el('div', { class: 'ptx-af' }, [el('span', {}, [a.client]), el('b', { dir: 'ltr', class: 'is-m' }, ['−' + n0(a.points_awarded)])]), why('pull', 'سبب السحب'), er(), ft('سحب', function () { if (need()) return; act(function () { return rpc('loyalty_admin_pull', { p_id: a.id, p_reason: d.w.trim() }); }, function (r) { return 'سُحبت ' + n0(r && r.points) + ' نقطة'; }, function () { return balT(a.user_id); }); }, 'redl')];
  return el('div', { class: 'ptx-md', role: 'dialog', 'aria-modal': 'true' }, K.filter(Boolean));
}
function dateBox(v, on) { var K = null; try { K = A().kit && A().kit(); } catch (e) { K = null; } return K && K.datePick ? el('div', { class: 't2 cmx-dp' }, [K.datePick({ value: v || '', min: today(), title: 'تاريخ السريان', onChange: function (x) { on(x || ''); } })]) : el('input', { type: 'date', class: 'cmx-in', value: v || '', min: today(), onchange: function (e) { on(e.target.value); } }); }
function doSave() {
  var d = ST.dlg, ef = null; if (d.l) { if (!d.ef) { d.e = 'اختر تاريخ السريان'; return drawOv(); } if (d.ef <= today() && !d.f) { d.f = 1; d.e = 'انتبه: هذا التاريخ اليوم أو قبله، فتسري النسخة الآن. اضغط «حفظ» مرة ثانية إن أردت.'; return drawOv(); } if (d.ef > today()) ef = d.ef; }
  RG.forEach(function (g) { D.rs[g[0]] = clean(D.rs[g[0]]); }); var s = toDB(D), v0 = val();
  act(function () { return rpc('loyalty_admin_settings_save', { p_settings: s, p_effective_from: ef ? new Date(ef + 'T00:00:00+03:00').toISOString() : null, p_note: (d.nt || '').trim() || null }).then(function (r) { ST.opn = {}; D = copy(B); return r; }); }, 'تم الحفظ', function () { return ef ? 'تسري النسخة الجديدة من ' + ef : 'النسخة ' + VER.cur + ' سارية الآن على كل طلب جديد'; }, function () { var v1 = val(); return !ef && Math.abs(v1 - v0) > .004 ? [['قيمة أرصدة الأعضاء', n2(v0) + ' ر.س', n2(v1) + ' ر.س']] : []; });
}
function drawOv() {
  var h = document.getElementById('ptx-ovh'), n = null; if (!h) { h = el('div', { id: 'ptx-ovh', class: 'cmx syx ptx', dir: 'rtl' }); document.body.appendChild(h); }
  if (R.isConnected && ST.dlg) n = dlg(); var o = h.firstChild, y = o && o.firstChild ? o.firstChild.scrollTop : 0;
  U.keep(function () { h.replaceChildren.apply(h, n ? [el('div', { class: 'cmx-ov' + (o ? ' is-still' : ''), onclick: function (e) { if (e.target === e.currentTarget && ST.dlg && ST.dlg.k === 'done') shut(); } }, [n])] : []); }); if (n) { n.scrollTop = y; if (!o) { var b = n.querySelector('button'); if (b) b.focus({ preventScroll: true }); } }
}

/* ════════ الرسم ════════ */
var TABS = [['mem', 'الأعضاء', 'users', 'sky', 'cu-mem'], ['app', 'اعتماد النقاط', 'check', 'green', 'sys-loy-appr'], ['set', 'الإعدادات', 'gear', 'slate', 'sys-loy']];
function leave(f) { if (B && D && ST.tab === 'set' && diffs().length) { ST.dlg = { k: 'leave', f: f }; drawOv(); } else f(); }
function head() {
  var pn = DB.acc.filter(function (a) { return a.status === 'pending'; }).length, tot = DB.mem.reduce(function (a, m) { return a + (m.balance || 0); }, 0), hc = function (g, c, v, t) { return el('div', { class: 'cmx-hc' }, [tile(g, c, 46, true), el('span', {}, [el('b', {}, [DB.at ? v : '—']), el('small', {}, [t])])]); };
  return [el('section', { class: 'cmx-hero', 'aria-label': 'ملخص العضويات والنقاط' }, [el('div', { class: 'cmx-hero-g ptx-hg' }, [hc('users', 'sky', n0(DB.mem.length), 'الأعضاء'), hc('coins', 'saffron', n0(tot), 'نقاطهم'), hc('gift', 'green', n2(val()), 'قيمتها ر.س'), hc('hour', 'red', n0(pn), 'للاعتماد')])]),
    el('div', { class: 'cmx-tabs is-3 ptx-tabs', role: 'tablist', 'aria-label': 'العضويات والنقاط' }, TABS.map(function (t) { var on = ST.tab === t[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'cmx-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { leave(function () { ST.id = ''; ST.pg = ''; ST.ao = ''; ST.p = 1; if (ST.key === t[4]) { draw(); top(); } else A().go('other', t[4]); }); } }, [tile(t[2], t[3], 36), el('span', { class: 'syx-tt' }, [t[1]]), t[0] === 'app' && pn ? el('i', { class: 'ptx-bd' }, [String(pn)]) : null]); }))];
}
function body() {
  if (DB.err) return [el('div', { class: 'cmx-card syx-no' }, [tile('alert', 'red', 48), el('b', {}, [DB.err]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { load(true); draw(); } })])];
  if (!DB.at) return [el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])];
  return ST.tab === 'mem' ? tabMem() : ST.tab === 'app' ? tabApp() : tabSet();
}
function paint() { var y = window.scrollY, K; try { K = head().concat([el('div', { class: 'cmx-body' }, body().filter(Boolean))]); } catch (e) { try { console.error('[pts]', e); } catch (x) { void x; } K = [nil('تعذّر عرض الصفحة، حدّثها ثم حاول', 'alert', 'red')]; } var ch = R.querySelector('.ptx-chs'), sx = ch ? ch.scrollLeft : 0; U.keep(function () { R.replaceChildren.apply(R, K); }); ch = R.querySelector('.ptx-chs'); if (ch) ch.scrollLeft = sx; bar(); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); }
function draw() { if (R.isConnected || draw.first) paint(); }
function top() { requestAnimationFrame(function () { var n = R.querySelector('.ptx-tabs'); if (!n) return; var t = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--tqn-top'), 10) || 70) + 6, b = R.querySelector('.cmx-body').getBoundingClientRect().top; if (b < t + n.offsetHeight) window.scrollBy({ top: b - t - n.offsetHeight - 12, behavior: 'auto' }); }); }
function run(key) {
  var t = TABS.filter(function (x) { return x[4] === key; })[0] || TABS[0]; if (ST.key !== key || !R.isConnected) { if (ST.key !== key) { ST.id = ''; ST.pg = ''; ST.ao = ''; ST.p = 1; } ST.dlg = null; ST.key = key; ST.tab = t[0]; }
  window.__tqnSub = function () { if (!R.isConnected) return null; var m = ST.id && M(), c = CARDS.filter(function (x) { return x[0] === ST.pg; })[0], a = ST.tab === 'mem' && !m ? null : [[t[1], function () { ST.id = ''; ST.pg = ''; draw(); }]]; if (!a) return null; if (m) a.push([m.name, null]); else if (ST.tab === 'set' && c) a.push([c[1], null]); a.root = function () { A().go('other', 'cu-mem'); }; a.noBack = true; return a; };
  if (!DB.at || Date.now() - DB.at > 20000) load(); draw.first = true; paint(); draw.first = false; setTimeout(drawOv, 0); return R;
}
function reg() { var a = window.__teraApp; if (!a || typeof a.page !== 'function' || typeof a.cmx !== 'function') return false; TABS.forEach(function (t) { a.page(t[4], 'العضويات والنقاط', ['crown-simple', 'blue'], function () { return run(t[4]); }, ''); }); return true; }
window.__ptsState = { ST: ST, DB: DB, VER: VER, get D() { return D; } }; /* للفحص فقط */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ST.dlg && !ST.busy) shut(); });
window.addEventListener('beforeunload', function (e) { if (B && D && diffs().length) { e.preventDefault(); e.returnValue = ''; } });
if (!reg()) (window.__crqQ = window.__crqQ || []).push(reg);
document.addEventListener('tq-key', function () { if (!ST.busy) ST.dlg = null; }); /* v2158: النافذة المفتوحة تُغلق عند مغادرة القسم */
})();
