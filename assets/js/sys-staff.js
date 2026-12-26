/* إعدادات النظام (staff/next/) — تصميم جديد كامل، بلا أي بناء على الشاشات السابقة.
 * الإعدادات العامة وحدها في أربعة أقسام: المنشأة · المالية · المستندات · التشغيل (الوصول في «مركز الأمان»). الأرقام والتبويبات ثابتة فوق، وكل ما يُفتح يظهر تحتها في الصفحة نفسها.
 * ما يخص قسمًا واحدًا مكانه القسم نفسه (HOME) — لا بطاقة له هنا، والبحث يدل على مكانه.
 * المكوّنات (بلاطات · قوائم · مفاتيح · نوافذ) من مركز التواصل نفسه (window.__cmxKit)، والقراءة والحفظ بدوال المنصة القائمة (__teraApp.sysx) — بلا هجرة. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, pill = U.pill, ltr = U.ltr, num = U.num, tile = U.tile, ic = U.ic, W = U.W, norm = U.norm, dt = U.dt, IC = U.IC;
/* رموز هذا القسم بأسلوب المكتبة نفسها */
var MY = { bld: 'M4 21V5l8-3v19M12 8h8v13M3 21h18M7.5 8v.01M7.5 12v.01M7.5 16v.01M16 12v.01M16 16v.01', coins: 'M9 12c3.300 0 6-1.300 6-3S12.300 6 9 6 3 7.300 3 9s2.700 3 6 3zM3 9v5c0 1.700 2.700 3 6 3s6-1.300 6-3V9M15 11.500c3.300 0 6 1.200 6 2.800S18.300 17 15 17M21 14.300V18c0 1.600-2.700 2.800-6 2.800-1.700 0-3.200-.3-4.300-.9',
  bank: 'M3 9.500L12 4l9 5.500H3zM5.500 10v7M10 10v7M14 10v7M18.500 10v7M3 20h18', key: 'M8 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 12l9-9M16.500 6.500l3 3M13.500 9.500l2 2', pct: 'M19 5L5 19M7.500 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM16.500 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', tax: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9.500 8h5M9.500 12h5',
  tbl: 'M4 5h16v14H4zM4 10h16M4 14.500h16M10 10v9', sign: 'M3 17c3-7 6-11 8-10s-3 9-1 9 3-5 5-5 0 5 2 5 2-1 4-2M3 21h18', tag: 'M3 12V4h8l10 10-8 8L3 12zM7.500 8.500h.01', badge: 'M5 4h14v16H5zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.500 17c.5-2 1.800-3 3.500-3s3 1 3.500 3', pin: 'M12 21s7-6.300 7-11.500A7 7 0 0 0 5 9.500C5 14.700 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', wallet: 'M4 7h15v12H4zM4 7l11-4v4M15 12h4v3h-4z', out: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4' };
Object.keys(MY).forEach(function (k) { IC[k] = MY[k]; });

/* ════════ الجسر ════════ */
function A() { return window.__teraApp || {}; }
var BR = null; function X() { if (!BR && typeof A().sysx === 'function') BR = A().sysx(); return BR || {}; }
function C() { return A().cmx(); }
function rpc(f, a) { return A().rpc(f, a || {}); }
function perm(k) { try { return !!C().perm(k); } catch (e) { return false; } }
function copy(o) { return JSON.parse(JSON.stringify(o)); }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function errT(e) { return String((e && e.message) || '') || 'تعذّر التنفيذ.'; }

/* ════════ الأقسام — كل إعداد مرة واحدة، والمفتاح هو مفتاح الصفحة نفسه في المنصة ════════ */
var TABS = [['org', 'المنشأة', 'bld', 'sky'], ['fin', 'المالية', 'coins', 'saffron'], ['doc', 'المستندات', 'file', 'violet'], ['ops', 'التشغيل', 'clock', 'green']];
var ITEMS = {
  'sys-org': { tab: 'org', t: 'بيانات المنشأة', g: 'bld', c: 'sky', w: 'الاسم السجل العنوان الهاتف واتساب البريد الموقع المفوض التوقيع' }, 'sys-iban': { tab: 'org', t: 'حسابات الاستلام البنكية', g: 'bank', c: 'green', w: 'آيبان ايبان مستفيد تحويل' }, 'sys-tax': { tab: 'org', t: 'الضريبة في المستندات', g: 'tax', c: 'saffron', w: 'الرقم الضريبي شهادة التسجيل المكلف' }, 'sys-acts': { tab: 'org', t: 'أنشطة الموقع', g: 'badge', c: 'violet', w: 'نشاط ترخيص رخصة وثيقة العمل الحر سجل رقم أسفل الموقع' },
  'sys-fees': { tab: 'fin', t: 'الرسوم والضرائب', g: 'pct', c: 'saffron', w: 'ضريبة القيمة المضافة بنود مسوق موظف مصاريف' }, 'sys-banks': { tab: 'fin', t: 'البنوك والمحافظ', g: 'wallet', c: 'green', w: 'بنك محفظة قائمة' },
  'sys-es': { tab: 'doc', t: 'قوالب المستندات', g: 'file', c: 'violet', w: 'عرض سعر عقد فاتورة إيصال ختم شعار' }, 'sys-tbl': { tab: 'doc', t: 'تنسيق الجداول', g: 'tbl', c: 'sky', w: 'نمط لون خطوط' }, 'sys-vf': { tab: 'doc', t: 'صفحة التحقق', g: 'shield', c: 'green', w: 'رمز باركود' }, 'sys-sig': { tab: 'doc', t: 'التواقيع المعتمدة', g: 'sign', c: 'navy', w: 'توقيع مكان' },
  'sys-sla': { tab: 'ops', t: 'مدد الإنجاز', g: 'clock', c: 'green', w: 'أيام تأخر' }, 'sys-log': { tab: 'ops', t: 'سجل الإعدادات', g: 'hist', c: 'navy', w: 'تغييرات' }
};
var ALIAS = { sys: '' };
/* ما يخص قسمًا واحدًا — مكانه الوحيد — نتيجة البحث تفتحه هناك: [الاسم, المكان, كلمات, الصفحة, البند في القائمة] */
var HOME = [['الأدوار والصلاحيات', 'الموظفون ← الهيكل', 'دور صلاحية منح', 'sys-roles', 'team-hub'], ['الإدارات والأقسام والمسمّيات', 'الموظفون ← الهيكل', 'إدارة قسم مسمى وظيفة هيكل', 'sys-titles', 'team-hub'], ['مدة الجلسة', 'مركز الأمان ← الجلسات', 'خمول انقطاع موقع دولة', 'sys-session', 'cu-secc'], ['إعدادات الدفع الإلكتروني', 'المالية ← بوابة الدفع Paymob', 'بوابة وسائل الدفع روابط', 'sys-pay', 'fin-xfer'], ['التذكير التلقائي', 'المالية ← التحصيل', 'قواعد تذكير دفعات جدولة', 'comm-rem', 'fin-due'],
  ['إعدادات تدشين الحساب', 'قسم العملاء ← طلبات الحسابات', 'فيلم المستوى نقاط', 'sys-launch', 'cu-new'], ['إعدادات ملف العميل', 'قسم العملاء ← ملفات العملاء', 'إخفاء مستندات أقسام', 'sys-cpf', 'cu-list'], ['إعدادات النقاط', 'قسم العملاء ← العضويات والنقاط', 'استبدال اكتساب كسب عضوية مكافآت', 'sys-loy', 'cu-mem'],
  ['مركز إعدادات الأهلية', 'الطلبات ← الأهلية ← الإعدادات', 'مرفقات تقييم معايير تسعير', 'sys-jobdocs', 'cu-elig'], ['الخصم في العروض', 'العروض والأسعار ← الإعدادات', 'خصم سبب نسبة حد', 'sys-disc', 'cu-rq-qt'], ['إعدادات السداد المبكر', 'الطلبات ← السداد المبكر ← الإعدادات', 'خصم العضوية إعفاء سداد قيمة المنتج', 'sys-settle', 'fin-req'],
  ['الردود الجاهزة', 'مركز التواصل ← الإعدادات', 'رد تذاكر', 'sys-rp', 'comm-hub'], ['مواضيع التواصل', 'مركز التواصل ← الإعدادات', 'موضوع تذاكر', 'sys-top', 'comm-hub'], ['إعدادات التذاكر', 'مركز التواصل ← الإعدادات', 'جهات حالات أولويات مرفقات وجوه تقييم مدة الرد', 'sys-dsk', 'comm-hub'], ['إشعارات التذاكر', 'مركز التواصل ← الإعدادات', 'واتساب بريد إشعار تذكرة رد', 'sys-dnt', 'comm-hub'], ['إعدادات الدعوات', 'مركز التواصل ← الإعدادات', 'دعوة تسجيل', 'sys-inv', 'comm-hub'], ['قوالب الرسائل', 'مركز التواصل ← الإعدادات', 'واتساب بريد إشعار قالب', 'sys-msgc', 'comm-hub'], ['أوقات الإرسال', 'مركز التواصل ← الإعدادات', 'هدوء وقت', 'sys-csend', 'comm-hub'], ['الرد الآلي', 'مركز التواصل ← الإعدادات', 'بوت واتساب', 'sys-bot', 'comm-hub'], ['إعدادات تجربة العملاء', 'مركز التواصل ← الإعدادات', 'استبانة تقييم', 'sys-cx', 'comm-hub'],
  ['إعدادات الشراكات', 'قسم الشركاء ← الشراكات', 'شريك فرصة', 'par-set-inv', 'par-set-inv'], ['إعدادات مالية الشركاء', 'قسم الشركاء ← مالية الشركاء', 'شريك إيداع سحب', 'par-set-pf', 'par-set-pf']];
/* البحث العام: كل إعداد باسمه ومكانه — ما لا يملك صاحب الحساب قسمه لا يظهر له */
window.__sysIndex = function (has) {
  var T = function (g, c) { return tile(g, c, 36).outerHTML; }, L = [];
  if (has('sys')) Object.keys(ITEMS).forEach(function (k) { var i = ITEMS[k]; L.push({ k: k, set: 1, t: i.t, w: i.w, at: 'إعدادات النظام ← ' + TABS.filter(function (t) { return t[0] === i.tab; })[0][1], ic: T(i.g, i.c), go: function () { go(k); } }); });
  HOME.forEach(function (h) { if (has(h[4]) && h[3] !== h[4]) L.push({ k: h[3], set: 1, t: h[0], w: h[2], at: h[1], ic: T('gear', 'slate'), go: function () { go(h[3]); } }); }); return L;
};

/* ════════ الحالة ════════ */
var ST = { key: '', tab: 'org', q: '', D: {}, B: {}, L: {}, E: {}, open: {}, busy: false, bad: {}, ask: null, toast: null, pg: 1, size: '10', lf: 'all', ls: 'new', tq: '', ie: null, dc: 'rc', sc: 'rc' };
var LAB = {}, R = el('div', { class: 'cmx syx', dir: 'rtl' });
function it() { return ITEMS[ST.key] || null; }
function D() { return ST.D[ST.key]; }
function dirtyOf(k) { return !!DEF[k] && !!DEF[k].save && ST.D[k] !== undefined && !eq(clean(ST.D[k]), clean(ST.B[k])); }
function clean(o) { return copy(o === undefined ? null : o); }
/* كل تغيير باسمه: من ← إلى */
function diffs(k) {
  var out = [], L = LAB[k] || {}, go = function (a, b, p) {
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) === !Array.isArray(b)) { if (Array.isArray(a) && a.length !== b.length) { var n = p.join('.'); out.push([(L[n] || [DEF[k].arr && DEF[k].arr[p[0]] || 'القائمة'])[0], num(a.length), num(b.length)]); return; } Object.keys(Object.assign({}, a, b)).forEach(function (x) { go(a[x], b[x], p.concat(x)); }); return; }
    if (eq(a, b)) return; var m = L[p.join('.')]; if (!m) return; var f = m[1] || String; out.push([m[0], f(a === undefined || a === null ? '' : a) || 'فارغ', f(b === undefined || b === null ? '' : b) || 'فارغ']);
  };
  go(clean(ST.B[k]), clean(ST.D[k]), []); return out;
}
function load(k, force) {
  var f = DEF[k]; if (!f || !f.load || ST.L[k] || (ST.D[k] !== undefined && !force)) return; delete ST.E[k];
  ST.L[k] = Promise.resolve().then(f.load).then(function (v) { ST.D[k] = v; ST.B[k] = copy(v); }, function (e) { if (e && e.message === 'auth') return; ST.E[k] = errT(e); }).then(function () { delete ST.L[k]; draw(); });
}

/* ════════ الحقول ════════ */
function get(p) { return p.reduce(function (o, x) { return o == null ? o : o[x]; }, D()); }
function set(p, v) { var o = D(); p.slice(0, -1).forEach(function (x) { if (o[x] == null) o[x] = {}; o = o[x]; }); o[p[p.length - 1]] = v; }
function lab(p, t, f) { (LAB[ST.key] = LAB[ST.key] || {})[p.join('.')] = [t, f]; }
function can() { var f = DEF[ST.key]; return !f.can || !!f.can(); }
function fld(t, c, o) { o = o || {}; var b = o.p && ST.bad[o.p.join('.')]; return el('div', { class: 'cmx-fld' + (o.wide ? ' is-w' : '') + (b ? ' is-bad' : '') }, [el('span', {}, [t]), c, el('em', { class: 'syx-er', role: b ? 'alert' : null }, [b || ''])]); }
function inp(p, t, o) {
  o = o || {}; lab(p, t, o.unit ? function (v) { return v + ' ' + o.unit; } : null); var id = ST.key + ':' + p.join('.'), v = get(p);
  var n = el(o.area ? 'textarea' : 'input', { class: 'cmx-in', rows: o.area || null, dir: o.ltr || o.num ? 'ltr' : null, inputmode: o.num ? 'decimal' : null, value: v == null ? '' : String(v), placeholder: o.ph || null, maxlength: o.max || null, disabled: can() ? null : true, 'data-fk': id, 'aria-label': t,
    oninput: function (e) { var x = e.target.value; if (o.num) { x = x.replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[٫,]/g, '.').replace(/[^\d.]/g, ''); if (x !== e.target.value) e.target.value = x; } set(p, x); var w = e.target.closest('.cmx-fld'); if (w && w.classList.contains('is-bad')) { delete ST.bad[p.join('.')]; w.classList.remove('is-bad'); w.querySelector('.syx-er').textContent = ''; } bar(); if (o.live) o.live(); } });
  return fld(t, o.unit ? el('div', { class: 'syx-un' }, [n, el('i', {}, [o.unit])]) : n, { wide: o.wide || o.area, p: p });
}
function yes(p, t, s, d) { lab(p, t, function (v) { return v === '' ? (d ? 'مفعّل' : 'موقوف') : v ? 'مفعّل' : 'موقوف'; }); var v = get(p); if (v === undefined) v = !!d; return U.sw(!!v, t, s || '', function (n) { set(p, n); draw(); }, !can()); }
function pick(p, t, opts, o) { o = o || {}; var nm = function (v) { var x = opts.filter(function (z) { return String(z[0]) === String(v); })[0]; return x ? x[1] : String(v); }; lab(p, t, nm); var c = get(p); return fld(t, U.sel(c == null ? '' : c, opts, function (v) { set(p, o.num ? Number(v) : v); if (o.on) o.on(v); draw(); }, t, !can()), { wide: o.wide, p: p }); }
function color(p, t) { lab(p, t); var v = get(p); return fld(t, el('div', { class: 'syx-col' }, [el('input', { type: 'color', value: v, disabled: can() ? null : true, 'aria-label': t, oninput: function (e) { set(p, e.target.value); e.target.nextSibling.textContent = e.target.value; bar(); smp(); }, onchange: draw }), el('bdi', { dir: 'ltr' }, [v])])); }
function form(L, c) { return el('div', { class: 'cmx-form' + (c ? ' ' + c : '') }, L); }
function sws(L) { return el('div', { class: 'cmx-sws' }, L); }
function add(t, on) { return can() ? el('div', { class: 'cmx-row' }, [btn(t, { ic: 'plus', on: on })]) : null; }
function rm(on, t) { return can() ? btn('', { cls: 'ic redl', ic: 'trash', aria: t || 'حذف', on: on }) : null; }
/* قسم مطوي: بلاطة واسم وملخص — وفتح قسم يطوي ما قبله */
function sec(id, t, g, c, sum, body, warn) {
  var on = ST.open[ST.key] === id, hot = Object.keys(ST.bad).some(function (b) { return ST.badS && ST.badS[b] === id; });
  return el('section', { class: 'cmx-ac syx-ac' + (on ? ' is-open' : '') + (hot ? ' is-hot' : ''), 'data-s': id }, [el('button', { type: 'button', class: 'cmx-ac-h', 'aria-expanded': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.open[ST.key] = on ? '' : id; draw(); if (!on) see('[data-s="' + id + '"]'); } },
    [tile(g, c, 38), el('span', { class: 'syx-ac-t' }, [el('b', {}, [t]), on || !sum ? null : el('small', {}, [sum])]), warn ? pill(warn, 'saffron', 'alert') : null, ic(on ? 'up' : 'down', 18, 2.4)]), on ? el('div', { class: 'syx-ac-b' }, [].concat(typeof body === 'function' ? body() : body)) : null]);
}
function facts(L) { return el('div', { class: 'syx-ls' }, L); }
function lineR(a, b, c) { return el('div', { class: 'syx-ln' }, [el('span', { class: 'cmx-nm' }, [el('b', {}, [a]), b ? el('small', { class: 'is-wrap' }, [b]) : null]), c || null]); }
function E2() { var o = {}; o.need = function (p, n, m, s) { if (String(get(p) == null ? '' : get(p)).trim().length < n) o.bad(p, m, s); }; o.L = {}; o.S = {}; o.W = []; o.bad = function (p, m, s) { o.L[p.join('.')] = m; o.S[p.join('.')] = s; }; o.rng = function (p, a, b, s) { var v = Number(get(p)); if (String(get(p)).trim() === '' || isNaN(v) || v < a || v > b) o.bad(p, 'بين ' + num(a) + ' و' + num(b), s); }; return o; }

/* ════════ تعريف كل إعداد: التحميل · العرض · الفحص · الحفظ ════════ */
function pset(k) { return { load: function () { return X().ready().then(function () { return copy(X().sets[k][0]()); }); } }; }
var ORG = ['legal_name', 'brand_name', 'cr_number', 'unified_number', 'freelance_doc_number', 'main_activity', 'city', 'region', 'district', 'street', 'building_number', 'postal_code', 'phone', 'mobile', 'whatsapp', 'email', 'website', 'signatory_name', 'signatory_title'];
var isMail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); };
var SGN = function (d, k) { return d.docs[k] || (d.docs[k] = { on: k === 'tl', uid: '', pos: 'apr-end', label: 'التوقيع', name: '', title: '' }); };
/* v2275: أنشطة الموقع (platform_settings: acts) — ثلاثة أنشطة أسفل صفحات الموقع وحدها؛ الزائر لا يصله إلا الظاهر منها (public_site_acts) */
var ACT_N = ['النشاط الأول', 'النشاط الثاني', 'النشاط الثالث'], ACT_G = [['trend', 'green'], ['layers', 'violet'], ['gear', 'sky']], ACT_LB = ['ترخيص النشاط', 'رقم ترخيص النشاط', 'ترخيص', 'رقم الترخيص', 'وثيقة العمل الحر', 'سجل النشاط', 'رقم سجل النشاط'];
function actSt(a) { return !a.on ? ['مخفي', 'slate'] : a.sn && a.so ? ['ظاهر', 'green'] : a.sn ? ['الاسم فقط', 'sky'] : a.so ? ['الرقم فقط', 'sky'] : ['لا يظهر شيء', 'saffron']; }
var CRQF = null, PAD = null;
var DEF = {
  'sys-org': { can: function () { return perm('settings.org'); },
    load: function () { return X().sb('org_settings?select=' + ORG.join(',') + ',vat_number,updated_at&limit=1').then(function (L) { if (!Array.isArray(L) || !L[0]) throw new Error('تعذّر تحميل بيانات المنشأة.'); ST.orgV = L[0].vat_number; ST.orgAt = L[0].updated_at; var o = {}; ORG.forEach(function (k) { o[k] = L[0][k] == null ? '' : String(L[0][k]).trim(); }); return o; }); },
    sum: function (d) { return d ? d.brand_name + (d.city ? ' · ' + d.city : '') : ''; }, warn: function (d) { return d && d.email && !isMail(d.email) ? 'البريد غير صحيح' : ''; },
    body: function (d) { return [sec('id', 'الهوية النظامية', 'bld', 'sky', d.legal_name, function () { return form([inp(['legal_name'], 'الاسم النظامي', { max: 120 }), inp(['brand_name'], 'الاسم التجاري', { max: 120 }), inp(['cr_number'], 'السجل التجاري', { ltr: 1 }), inp(['unified_number'], 'الرقم الموحّد', { ltr: 1 }), inp(['freelance_doc_number'], 'وثيقة العمل الحر', { ltr: 1 }), inp(['main_activity'], 'النشاط الرئيسي')]); }),
      sec('ad', 'العنوان', 'pin', 'teal', [d.city, d.district, d.street].filter(Boolean).join(' · '), function () { return form([inp(['city'], 'المدينة'), inp(['region'], 'المنطقة'), inp(['district'], 'الحي'), inp(['street'], 'الشارع'), inp(['building_number'], 'رقم المبنى', { ltr: 1 }), inp(['postal_code'], 'الرمز البريدي', { ltr: 1 })]); }),
      sec('co', 'التواصل', 'phone', 'green', d.mobile || d.phone, function () { return form([inp(['mobile'], 'الجوال', { ltr: 1 }), inp(['phone'], 'الهاتف', { ltr: 1 }), inp(['whatsapp'], 'واتساب', { ltr: 1 }), inp(['email'], 'البريد', { ltr: isMail(d.email) || !d.email }), inp(['website'], 'الموقع', { ltr: 1 })]); }, DEF['sys-org'].warn(d)),
      sec('sg', 'المفوّض بالتوقيع', 'sign', 'violet', d.signatory_name, function () { return form([inp(['signatory_name'], 'الاسم'), inp(['signatory_title'], 'الصفة')]); })]; },
    check: function (e) { var d = D(); e.need(['legal_name'], 3, 'أدخل الاسم النظامي', 'id'); e.need(['brand_name'], 2, 'أدخل الاسم التجاري', 'id'); if (d.email && !isMail(d.email)) e.W.push(['البريد', 'ليس بريدًا صحيحًا']); ['mobile', 'phone', 'whatsapp'].forEach(function (k) { if (d[k] && !/^\+?[\d\s-]{8,16}$/.test(d[k])) e.W.push([{ mobile: 'الجوال', phone: 'الهاتف', whatsapp: 'واتساب' }[k], 'الرقم يبدو غير صحيح']); }); },
    save: function (d, b) { var p = {}; ORG.forEach(function (k) { if (d[k] !== b[k]) p[k] = String(d[k]).trim(); }); return rpc('admin_org_save', { p_settings: p, p_assets: {} }); }, note: 'تظهر في العقود والمستندات الجديدة.' },
  'sys-acts': { can: function () { return perm('settings.org') || perm('system.settings'); },
    load: function () { return rpc('platform_settings_get').then(function (j) { var L = (((j || {}).values || {}).acts || {}).L || []; return { L: ACT_N.map(function (n, i) { var a = L[i] || {}; return { on: a.on === true, name: String(a.name || ''), sn: a.sn !== false, lb: ACT_LB.indexOf(a.lb) >= 0 ? a.lb : ACT_LB[0], no: String(a.no || ''), so: a.so !== false }; }) }; }); },
    sum: function (d) { if (!d) return 'أسفل صفحات الموقع'; var n = d.L.filter(function (a) { return a.on; }).length; return n ? 'الظاهر ' + num(n) + ' من ' + num(d.L.length) : 'كلها مخفية'; },
    body: function (d) { return d.L.map(function (a, i) { var s = actSt(a), p = function (k) { return ['L', i, k]; }, nm = function (k, t, f) { lab(p(k), ACT_N[i] + ' · ' + t, f); }, vis = function (v) { return v ? 'ظاهر' : 'مخفي'; };
      var n = sec('a' + i, ACT_N[i], ACT_G[i][0], ACT_G[i][1], a.name, function () { var B = [sws([yes(p('on'), 'إظهار النشاط', 'في كل صفحات الموقع')]), a.on ? sws([yes(p('sn'), 'إظهار الاسم'), yes(p('so'), 'إظهار الرقم')]) : null, form([inp(p('name'), 'اسم النشاط', { wide: 1, max: 120 }), pick(p('lb'), 'مسمى الرقم', ACT_LB.map(function (x) { return [x, x]; })), inp(p('no'), 'الرقم', { ltr: 1, max: 40 })])]; nm('on', 'النشاط', vis); nm('sn', 'الاسم', vis); nm('so', 'الرقم', vis); nm('name', 'اسم النشاط'); nm('lb', 'مسمى الرقم'); nm('no', 'الرقم'); return B; });
      var h = n.querySelector('.cmx-ac-h'); h.insertBefore(pill(s[0], s[1]), h.lastChild); return n; }); },
    check: function (e) { D().L.forEach(function (a, i) { if (!a.on) return; if (a.sn) e.need(['L', i, 'name'], 3, 'أدخل اسم النشاط', 'a' + i); if (a.so) e.need(['L', i, 'no'], 2, 'أدخل الرقم', 'a' + i); if (!a.sn && !a.so) e.W.push([ACT_N[i], 'الاسم والرقم مخفيان، فلن يظهر']); else if (a.so && String(a.no).trim() && !/^FL-\d{9}$/.test(String(a.no).trim())) e.W.push([ACT_N[i], 'الرقم لا يشبه رقم وثيقة العمل الحر']); }); },
    save: function (d, b, s) { d.L.forEach(function (a) { a.name = a.name.trim(); a.no = a.no.trim(); }); return rpc('platform_settings_save', { p_key: 'acts', p_value: d, p_summary: s }); }, note: 'تظهر أسفل صفحات الموقع عند فتحها من جديد.' },
  'sys-iban': { can: function () { return perm('system.settings'); }, load: function () { return C().get('/admin/api/banks').then(function (j) { return (j && j.banks) || []; }); },
    sum: function (d) { return d ? W(d.length, 'حساب واحد', 'حسابان', 'حسابات', 'حسابًا') : 'يظهر الافتراضي للعميل أولًا'; }, body: ibans },
  'sys-tax': Object.assign(pset('tax'), { can: function () { return perm('settings.qtpl'); }, sum: function (d) { return d ? 'الرقم الضريبي ' + d.v.vat : 'بيانات شهادة التسجيل'; },
    warn: function (d) { return d && ST.orgV !== undefined && String(ST.orgV || '') !== String(d.v.vat || '') ? 'الرقم يختلف عن المنشأة' : ''; },
    body: function (d) { var F = X().tax.F, K = X().tax.keys(), L = { vat: 1, tin: 1, cert: 1, lic: 1 };
      return [sec('v', 'بيانات شهادة التسجيل', 'tax', 'saffron', d.v.trade, function () { return form(F.map(function (f) { var k = f[0]; if (k === 'eff') { lab(['v', k], f[1]); return fld(f[1], can() ? A().kit().datePick({ value: d.v.eff, onChange: function (v) { d.v.eff = v; bar(); } }) : ltr(d.v.eff), { p: ['v', 'eff'] }); }
          return k === 'period' ? pick(['v', k], f[1], [['شهري', 'شهري'], ['ربع سنوي', 'ربع سنوي']]) : inp(['v', k], f[1], { ltr: L[k] }); })); }),
        sec('at', 'أين تظهر', 'file', 'violet', 'لكل بيان مستنداته', function () { return facts(F.map(function (f) { var on = d.at[f[0]] || (d.at[f[0]] = []); lab(['at', f[0]], 'ظهور ' + f[1], function (v) { return num((v || []).length); }); return el('div', { class: 'syx-at' }, [el('b', {}, [f[1]]), el('div', { class: 'cmx-chs' }, K.map(function (z) { var i = on.indexOf(z[0]), y = i >= 0; return el('button', { type: 'button', class: y ? 'is-on' : '', 'aria-pressed': y ? 'true' : 'false', disabled: can() ? null : true, 'data-live-ok': '', onclick: function () { if (y) on.splice(i, 1); else on.push(z[0]); draw(); } }, [y ? ic('check', 14, 3) : null, el('span', {}, [z[1]])]); }))]); })); })]; },
    check: function (e) { var d = D(); if (!/^3\d{13}3$/.test(String(d.v.vat).trim())) e.bad(['v', 'vat'], '15 رقمًا يبدأ وينتهي بالرقم 3', 'v'); e.need(['v', 'trade'], 3, 'أدخل الاسم التجاري', 'v'); e.need(['v', 'name'], 3, 'أدخل اسم المكلف', 'v'); e.need(['v', 'addr'], 5, 'أدخل العنوان', 'v'); if (d.v.tin && !/^\d{10}$/.test(String(d.v.tin).trim())) e.bad(['v', 'tin'], '10 أرقام', 'v'); if (!d.v.eff) e.bad(['v', 'eff'], 'اختر التاريخ', 'v');
      X().tax.req.forEach(function (k) { if ((d.at[k] || []).indexOf('si') < 0) e.W.push([X().tax.F.filter(function (f) { return f[0] === k; })[0][1], 'إلزامي في الفاتورة وهو مخفي منها']); }); },
    save: function (d, b, s) { Object.keys(d.v).forEach(function (k) { d.v[k] = String(d.v[k] || '').trim(); }); return X().saveTax(d, s).then(function () { if (d.v.vat !== b.v.vat && perm('system.settings')) return rpc('admin_org_save', { p_settings: { vat_number: d.v.vat }, p_assets: {} }).then(function () { ST.orgV = d.v.vat; }); }); }, note: 'تظهر في القوالب المختارة.' }),
  'sys-fees': { can: function () { return X().fee.S.can; }, arr: { ch: 'بنود الرسوم', mk: 'المسوّقون', ex: 'المصاريف العامة' },
    load: function () { return X().fee.load().then(function () { var S = X().fee.S, s = S.st || {}; if (S.err) throw new Error(S.err); var t = function (v) { return v === null || v === undefined ? '' : String(Number(v)); }; return { vat: t(s.vat_rate == null ? 15 : s.vat_rate), mkt: t(s.mkt_rate || 0), mktOn: s.mkt_on !== false, emp: t(s.emp_rate || 0), empOn: s.emp_on !== false,
      ch: S.ch.map(function (x) { return { id: x.id, name: x.name, kind: x.kind, value: t(x.value), step: Number(x.step) ? t(x.step) : '', taxable: x.taxable !== false, active: !!x.active }; }), mk: S.mk.map(function (m) { return { id: m.id, name: m.name, rate: t(m.rate), active: !!m.active }; }), ex: S.ex.map(function (x) { return { id: x.id, name: x.name, kind: x.kind, value: t(x.value), active: !!x.active }; }) }; }); },
    sum: function (d) { return d ? 'الضريبة ' + d.vat + '٪ · ' + W(d.ch.length, 'بند واحد', 'بندان', 'بنود', 'بندًا') : 'الضريبة والبنود'; }, body: fees,
    check: function (e) { var d = D(); e.rng(['vat'], 0, 100, 'vat');
      d.ch.forEach(function (x, i) { var s = 'c' + i; e.need(['ch', i, 'name'], 2, 'اكتب اسم البند', s); if (x.kind !== 'manual') e.rng(['ch', i, 'value'], x.kind === 'step' ? 0.01 : 0, x.kind === 'pct' ? 100 : 1000000, s); if (x.kind === 'step') e.rng(['ch', i, 'step'], 1, 1000000, s); });
      d.mk.forEach(function (m, i) { e.need(['mk', i, 'name'], 2, 'اكتب الاسم', 'mk'); if (String(m.rate).trim() !== '') e.rng(['mk', i, 'rate'], 0, 100, 'mk'); }); d.ex.forEach(function (x, i) { e.need(['ex', i, 'name'], 2, 'اكتب اسم المصروف', 'ex'); e.rng(['ex', i, 'value'], x.active ? 0.01 : 0, x.kind === 'pct' ? 100 : 1000000, 'ex'); });
      if (d.vat !== ST.B['sys-fees'].vat) e.W.push(['ضريبة القيمة المضافة', 'من ' + ST.B['sys-fees'].vat + '٪ إلى ' + d.vat + '٪ على كل عقد جديد']); },
    save: function (d) { return X().fee.load().then(function () { var s0 = X().fee.S.st || {}; if (X().fee.S.err) throw new Error(X().fee.S.err); return s0; }).then(function (s0) { return X().fee.save({ vat_rate: d.vat, mkt_rate: String(s0.mkt_rate || 0), mkt_on: s0.mkt_on !== false, emp_rate: String(s0.emp_rate || 0), emp_on: s0.emp_on !== false, charges: d.ch.map(function (x) { return { id: x.id || '', name: x.name.trim(), kind: x.kind, value: x.kind === 'manual' ? '0' : String(x.value), step: x.kind === 'step' ? String(x.step) : '0', taxable: x.taxable, active: x.active }; }), marketers: d.mk.map(function (m) { return { id: m.id || '', name: m.name.trim(), rate: String(m.rate).trim(), active: m.active }; }), expenses: d.ex.map(function (x) { return { id: x.id || '', name: x.name.trim(), kind: x.kind, value: String(x.value), active: x.active }; }) }); }).then(function () { return DEF['sys-fees'].load(); }).then(function (v) { ST.D['sys-fees'] = v; }); }, note: 'تُطبَّق على العقود الجديدة.' },
  'sys-banks': { can: function () { return perm('settings.org'); }, arr: { b: 'البنوك', w: 'المحافظ' }, load: function () { return X().banks.load(true).then(function (j) { if (!j || !Array.isArray(j.banks)) throw new Error('تعذّر تحميل القائمة.'); return { b: j.banks.slice(), w: (j.wallets || []).slice() }; }); },
    sum: function (d) { return d ? num(d.b.length) + ' بنكًا · ' + num(d.w.length) + ' محافظ' : 'قائمة واحدة للمنصة كلها'; },
    body: function (d) { return [sec('b', 'البنوك', 'bank', 'green', num(d.b.length) + ' بنكًا', function () { return names('b', 'اسم البنك', 'إضافة بنك'); }), sec('w', 'المحافظ الإلكترونية', 'mob', 'violet', num(d.w.length) + ' محافظ', function () { return names('w', 'اسم المحفظة', 'إضافة محفظة'); })]; },
    check: function (e) { ['b', 'w'].forEach(function (k) { var s = {}; D()[k].forEach(function (x, i) { e.need([k, i], 2, 'اكتب الاسم', k); var n = norm(x); if (n && s[n]) e.bad([k, i], 'مكرر', k); s[n] = 1; }); }); if (!D().b.length) e.W.push(['البنوك', 'القائمة فارغة']); },
    save: function (d) { return rpc('admin_sys_banks_save', { p: { banks: d.b.map(function (x) { return x.trim(); }), wallets: d.w.map(function (x) { return x.trim(); }) } }).then(function (j) { X().banks.apply(j); }); }, note: 'تظهر في كل قوائم المنصة ورابط الأهلية.' },
  'sys-es': { sum: function () { return 'كل المستندات والختم والشعار'; }, raw: function () { return X().es(); } },
  'sys-tbl': Object.assign(pset('tbl'), { can: function () { return perm('settings.qtpl'); }, sum: function (d) { return d ? pre(d.preset) : 'نمط الجداول وألوانها'; },
    body: function (d) { var P = X().tb.P.map(function (p) { return [p[0], p[1].split(' (')[0]]; }), P2 = [['', 'النمط العام']].concat(P); if (!d.per) d.per = {};
      return [el('div', { class: 'cmx-card syx-pv' }, [sample(d)]), sec('p', 'النمط والألوان', 'tbl', 'sky', pre(d.preset), function () { return form([pick(['preset'], 'النمط العام', P), color(['acc'], 'رأس الجدول والإطار'), color(['line'], 'الخطوط'), color(['zb'], 'الصفوف المتناوبة')]); }),
        sec('d', 'نمط خاص لكل مستند', 'file', 'violet', W(Object.keys(d.per).filter(function (k) { return d.per[k]; }).length, 'مستند واحد', 'مستندان', 'مستندات', 'مستندًا').replace(/^0 .*/, 'كلها على النمط العام'), function () { return form(X().tb.D.map(function (x) { return pick(['per', x[0]], x[1], P2); })); })]; },
    save: function (d, b, s) { Object.keys(d.per).forEach(function (k) { if (!d.per[k]) delete d.per[k]; }); return X().saveSet('tbl', d, s); }, note: 'يُطبَّق على المستندات من الآن.' }),
  'sys-vf': Object.assign(pset('vf'), { can: function () { return perm('settings.qtpl'); }, sum: function (d) { return d ? (d.on !== false ? 'مفعّلة' : 'موقوفة') : 'ما يظهر عند مسح الرمز'; },
    body: function (d) { return [sec('p', 'الصفحة ونصوصها', 'shield', 'green', d.title, function () { return [sws([yes(['on'], 'تفعيل صفحة التحقق', '', true)]), form([inp(['title'], 'عنوان الصفحة'), inp(['origin'], 'عنوان الموقع في الرمز', { ltr: 1, ph: 'https://tera-services.com.sa' }), inp(['intro'], 'التمهيد', { area: 3 }), inp(['okText'], 'عبارة المستند الصحيح', { wide: 1 }), inp(['noText'], 'عبارة عدم العثور', { area: 2 }), inp(['contact'], 'سطر التواصل', { wide: 1 })])]; }),
      sec('s', 'ما يظهر عند التحقق', 'list', 'teal', W(Object.keys(d.show).filter(function (k) { return d.show[k] !== false; }).length, 'بيان واحد', 'بيانان', 'بيانات', 'بيانًا'), function () { return sws([['type', 'نوع المستند'], ['date', 'تاريخ الإصدار'], ['status', 'الحالة'], ['holder', 'اسم صاحب المستند', 'مقنّعًا'], ['amount', 'المبلغ'], ['ref', 'المرجع'], ['issuer', 'الجهة المُصدِرة']].map(function (x) { return yes(['show', x[0]], x[1], x[2], true); })); }),
      el('div', { class: 'cmx-row' }, [btn('فتح الصفحة', { ic: 'eye', on: function () { window.open(location.origin + '/verify/', '_blank', 'noopener'); } })])]; },
    check: function (e) { e.need(['title'], 3, 'أدخل عنوان الصفحة', 'p'); var o = String(D().origin || '').trim(); if (o && !/^https:\/\/[a-z0-9.-]+\/*$/i.test(o)) e.bad(['origin'], 'يبدأ بـ https:// بلا مسار', 'p'); if (D().on === false && ST.B['sys-vf'].on !== false) e.W.push(['صفحة التحقق', 'رموز المستندات المطبوعة لن تفتح']); },
    save: function (d, b, s) { d.origin = String(d.origin || '').trim().replace(/\/+$/, ''); return X().saveSet('vf', d, s); }, note: 'تظهر في صفحة التحقق خلال دقيقة.' }),
  'sys-sig': { can: function () { return perm('settings.qtpl'); }, load: function () { return Promise.all([X().ready(), X().sig.load(true), X().sig.id()]).then(function (r) { ST.uid = r[2]; ST.mine = null; var d = copy(X().sets.sgn[0]()); if (!d.docs) d.docs = {}; X().sgn.docs.forEach(function (x) { SGN(d, x[0]); }); return d; }); },
    sum: function () { var n = X().sig ? X().sig.S.list.length : 0; return n ? W(n, 'توقيع واحد محفوظ', 'توقيعان محفوظان', 'تواقيع محفوظة', 'توقيعًا محفوظًا') : 'التوقيع ومكانه في المستندات'; }, body: signs, save: function (d, b, s) { return X().saveSet('sgn', d, s); }, note: 'يظهر حسب إعداد كل مستند.' },
  'sys-sla': Object.assign(pset('sla'), { can: function () { return perm('settings.sla'); }, sum: function (d) { return d ? 'من يوم إلى ' + Math.max.apply(null, slaAll().map(function (x) { return Number((x[2] === 'req' ? d.req : d.sla)[x[0]]) || 1; })) + ' أيام' : 'المدة المسموحة لكل عمل'; },
    body: function (d) { var g = ['user', 'shield', 'ticket'], c = ['sky', 'teal', 'red']; return X().sla.rows.map(function (r, i) { return sec('s' + i, r[0], g[i] || 'clock', c[i] || 'green', W(r[1].length, 'مدة واحدة', 'مدتان', 'مدد', 'مدة'), function () { return form(r[1].map(function (x) { return inp(['sla', x[0]], x[1], { num: 1, unit: 'يوم' }); })); }); }).concat([sec('req', 'الطلبات والعقود', 'file', 'violet', W(X().sla.req().length, 'مدة واحدة', 'مدتان', 'مدد', 'مدة'), function () { return form(X().sla.req().map(function (x) { return inp(['req', x[0]], x[1], { num: 1, unit: 'يوم' }); })); })]); },
    check: function (e) { X().sla.rows.forEach(function (r, i) { r[1].forEach(function (x) { e.rng(['sla', x[0]], 1, 30, 's' + i); }); }); X().sla.req().forEach(function (x) { e.rng(['req', x[0]], 1, 30, 'req'); }); },
    save: function (d, b, s) { ['sla', 'req'].forEach(function (g) { Object.keys(d[g]).forEach(function (k) { d[g][k] = Math.round(Number(d[g][k])); }); }); return X().saveSet('sla', d, s); }, note: 'بعدها يظهر العمل «متأخر».' }),
  'sys-log': { load: function () { return X().ready().then(function () { return true; }); }, sum: function () { var L = X().log ? X().log() : []; return L.length ? W(L.length, 'تغيير واحد', 'تغييران', 'تغييرات', 'تغييرًا') : 'من غيّر ماذا ومتى'; }, body: logs }
};
/* ════════ مركز النسخ (server/lib/bkapi.js · deploy/backup_agent.py) ════════
 * الحالة من السيرفر نفسه لا من القاعدة. النسخة التي تتوقف تُكمل من القطعة التي وقفت عندها. */
IC.dl = 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4 19.500h16'; IC.db = 'M12 4c4.400 0 8 1.300 8 3s-3.600 3-8 3-8-1.300-8-3 3.600-3 8-3zM4 7v10c0 1.700 3.600 3 8 3s8-1.300 8-3V7M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3';
var BK = { v: null, f: 'all', ask: false, t: 0, was: '', n: 10 }, BKD = [['5', 'الجمعة'], ['6', 'السبت'], ['0', 'الأحد'], ['1', 'الاثنين'], ['2', 'الثلاثاء'], ['3', 'الأربعاء'], ['4', 'الخميس']], BKH = [['2', '2:30 فجرًا'], ['3', '3:30 فجرًا'], ['4', '4:30 فجرًا'], ['23', '11:30 مساءً']], BKE = [['7', 'كل أسبوع'], ['14', 'كل أسبوعين'], ['30', 'كل شهر']],
  BKW = { net: 'انقطع الاتصال بالقاعدة', pass: 'كلمة مرور القاعدة تغيّرت', space: 'مساحة السيرفر لا تكفي', limit: 'Supabase أوقفت الاتصال لتجاوز الحد', short: 'النسخة ناقصة', other: 'خلل غير متوقع' }, BKS = [['structure', 'هيكل القاعدة'], ['data', 'البيانات'], ['files', 'الملفات'], ['save', 'الحفظ']];
function bkN(L, v) { return (L.filter(function (x) { return x[0] === String(v); })[0] || ['', ''])[1]; }
function bkMb(n) { n = (Number(n) || 0) / 1048576; return n >= 1024 ? (n / 1024).toFixed(1) + ' ج.ب' : num(Math.max(n ? 1 : 0, Math.round(n))) + ' م.ب'; }
function bkDur(s) { return s < 90 ? 'دقيقة' : W(Math.round(s / 60), 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'); }
function bkS() { return (BK.v && BK.v.state) || {}; }
/* الحالة: run يعمل · wait طُلبت · stop توقفت · off غير متصل · late فات موعدها · today موعدها اليوم · none لا نسخة · ok */
function bkSt() {
  var v = BK.v, s = bkS(), k = s.cur, h = (s.hist || [])[0]; if (!v) return ''; if (!v.ready) return 'off'; if (k && k.st === 'run') return 'run'; if (v.asked) return 'wait'; if (k) return 'stop';
  if (Date.now() - new Date(s.updated) > 30 * 6e4) return 'off'; if (!h) return 'none'; if (Date.now() - new Date(h.at) > (Number(v.cfg.every) + 1) * 864e5) return 'late';
  return s.next && new Date(s.next) - Date.now() < 864e5 / 2 ? 'today' : 'ok';
}
function bkTake(j) {
  if (!j || !j.ok) throw new Error((j && j.message) || 'تعذّر قراءة حالة النسخ.'); var a = BK.was; BK.v = j; var b = bkSt(); BK.was = b;
  if (a === 'run' && (b === 'ok' || b === 'today')) { var h = bkS().hist[0]; done('اكتملت النسخة', [['قاعدة البيانات', '', bkMb(h.db)], ['الملفات المحفوظة', '', num(h.nf || 0)], ['التحقق', '', 'سليمة']], h.stops ? 'توقفت أثناء العمل ثم أكملت من حيث وقفت.' : ''); } return j;
}
document.addEventListener('visibilitychange', function () { if (!document.hidden && ST.key === 'sys-bk' && BK.v) bkPoll(600); }); /* الرجوع للصفحة يحدّث الحالة فورًا */
function bkPoll(q) { clearTimeout(BK.t); if (ST.key !== 'sys-bk' || !R.isConnected) return; var s = bkSt(), ms = q > 0 ? q : s === 'run' || s === 'wait' ? 7000 : 90000; BK.t = setTimeout(function () { if (document.hidden || ST.busy) return bkPoll(); C().get('/admin/api/backup').then(bkTake).then(function () { if (!R.contains(document.activeElement) || !/INPUT|SELECT/.test(document.activeElement.tagName)) draw(); }, function () { }).then(function () { bkPoll(); }); }, ms); }
function bkRun() { BK.ask = false; bkOv(); ST.busy = true; draw(); C().post('/admin/api/backup/run', {}).then(bkTake).then(function () { ST.busy = false; ST.open['sys-bk'] = ''; draw(); see('.bk-top'); bkPoll(); }, function (e) { ST.busy = false; ST.toast = { bad: 1, t: 'لم يبدأ النسخ', s: errT(e), L: [] }; draw(); drawOv(); }); }
function bkOv() {
  var h = document.getElementById('bk-ovh'); if (!h) { h = el('div', { id: 'bk-ovh', class: 'cmx syx', dir: 'rtl' }); document.body.appendChild(h); }
  var x = function () { BK.ask = false; bkOv(); }, last = (bkS().hist || []).filter(function (y) { return y.sec; })[0];
  h.replaceChildren.apply(h, BK.ask && R.isConnected ? [el('div', { class: 'cmx-ov', onclick: function (e) { if (e.target === e.currentTarget) x(); } }, [el('div', { class: 'cmx-ok syx-ok', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'نسخ البيانات الآن' }, [tile('dl', 'sky', 72, true), el('b', {}, ['نسخ البيانات الآن؟']), el('ul', {}, [['قاعدة البيانات', 'كاملة'], ['الملفات', 'الجديد منها'], last ? ['آخر نسخة استغرقت', bkDur(last.sec)] : null, ['الموعد التلقائي', 'يبقى كما هو']].filter(Boolean).map(function (r) { return el('li', {}, [el('strong', {}, [r[0]]), el('span', {}, [el('b', {}, [r[1]])])]); })), el('div', { class: 'cmx-row' }, [btn('إلغاء', { cls: 'big', on: x }), btn('انسخ الآن', { cls: 'big pri', on: bkRun })])])])] : []);
  var b = h.querySelector('button'); if (b) b.focus({ preventScroll: true });
}
function bkTop() {
  var s = bkS(), k = s.cur, c = BK.v.cfg, h = (s.hist || [])[0], st = bkSt(), when = h ? 'آخر نسخة ' + U.rel(new Date(h.at)) : '', M = { run: ['refresh', 'sky', k && k.tries > 1 ? 'يكمل النسخ من حيث وقف' : 'النسخ يعمل الآن', 'يستمر حتى لو خرجت من الصفحة'], wait: ['clock', 'sky', 'طُلبت النسخة', 'تبدأ خلال لحظات'], stop: ['alert', 'red', 'توقف النسخ', k ? (BKW[k.why] || BKW.other) + '. ' + (k.why === 'pass' ? 'حدّث الكلمة على السيرفر، ثم أكمل.' : 'ما اكتمل محفوظ، ويكمل من حيث وقف.') : ''], off: ['alert', 'red', 'السيرفر لا يرد', 'لم تصل حالة النسخ منذ مدة'], late: ['alert', 'saffron', 'فات موعد النسخ', when], today: ['bell', 'violet', 'موعد النسخ قريب', 'يبدأ تلقائيًا ' + bkN(BKH, c.hour)], none: ['alert', 'saffron', 'لا توجد نسخة بعد', 'خذ أول نسخة الآن'], ok: ['check', 'green', 'بياناتك محفوظة', when] }[st];
  var at = k ? BKS.map(function (x) { return x[0]; }).indexOf(k.step) : -1, P = (k && k.prog) || {}, sub = function (i) { if (i !== at || st !== 'run') return ''; if (k.step === 'files') return P.all ? num(P.ok + (P.miss || 0)) + ' من ' + num(P.all) : ''; return P.pct ? num(P.pct) + '٪' : P.b ? bkMb(P.b) : 'جارٍ القراءة'; }, busy = st === 'run' || st === 'wait' || ST.busy;
  return el('section', { class: 'cmx-card bk-top is-' + M[1], 'aria-live': 'polite' }, [el('div', { class: 'bk-hd' }, [tile(M[0], M[1], 58, true), el('span', { class: 'cmx-nm' }, [el('b', {}, [M[2]]), el('small', { class: 'is-wrap' }, [M[3]])]), busy || st === 'off' ? null : btn(st === 'stop' ? 'أكمل الآن' : 'انسخ الآن', { cls: 'pri big', ic: st === 'stop' ? 'refresh' : 'dl', on: function () { if (st === 'stop') return bkRun(); BK.ask = true; bkOv(); } })]),
    k ? el('ol', { class: 'bk-st' }, BKS.map(function (x, i) { var ok = (k.done || []).indexOf(x[0]) >= 0, now = !ok && i === at, u = sub(i); return el('li', { class: ok ? 'is-ok' : now ? (st === 'stop' ? 'is-bad' : 'is-now') : '' }, [el('i', {}, [ok ? ic('check', 14, 3) : num(i + 1)]), el('span', {}, [el('b', {}, [x[1]]), u ? el('small', {}, [u]) : null])]); })) : null,
    st === 'stop' && k.retry ? el('p', { class: 'bk-nt' }, ['المحاولة التلقائية القادمة ' + dt(new Date(k.retry))]) : null,
    k ? null : el('div', { class: 'bk-kv' }, [['آخر نسخة', h ? dt(new Date(h.at)) : '—'], ['النسخة القادمة', c.on ? s.next ? dt(new Date(s.next)) : '—' : 'التلقائي موقوف'], ['محفوظ على سيرفرك', bkMb(s.used)]].map(function (x) { return el('span', {}, [el('small', {}, [x[0]]), el('b', {}, [x[1]])]); }))]);
}
function bkLog() {
  var H = (bkS().hist || []).filter(function (x) { return BK.f === 'all' || x.k === BK.f; });
  return [el('div', { class: 'syx-fl' }, [U.sel(BK.f, [['all', 'كل النسخ'], ['a', 'التلقائية'], ['m', 'اليدوية']], function (v) { BK.f = v; draw(); }, 'النوع'), U.sel(String(BK.n), [['10', 'عرض 10'], ['20', 'عرض 20'], ['60', 'عرض الكل']], function (v) { BK.n = Number(v); draw(); }, 'العدد')]),
    H.length ? el('ol', { class: 'cmx-card syx-log bk-lg' }, H.slice(0, BK.n).map(function (x) { return el('li', {}, [tile('check', 'green', 38), el('span', { class: 'cmx-nm' }, [el('b', {}, [x.k === 'a' ? 'نسخة تلقائية' : 'نسخة يدوية']), el('small', {}, [dt(new Date(x.at))]), el('small', { class: 'is-wrap' }, [num(x.nf || 0) + ' ملفًا محفوظًا' + (x.stops ? ' · توقفت وأكملت' : '')])]), el('span', { class: 'bk-sz' }, [el('b', {}, [bkMb(x.db)]), el('small', {}, [bkDur(x.sec || 0)])])]); })) : none('لا نسخ من هذا النوع')];
}
ITEMS['sys-bk'] = { tab: 'ops', t: 'مركز النسخ', g: 'db', c: 'sky', w: 'نسخة احتياطية نسخ بيانات سيرفر حفظ قاعدة' };
DEF['sys-bk'] = {
  load: function () { return C().get('/admin/api/backup').then(function (j) { bkTake(j); bkPoll(); return copy(j.cfg); }); },
  sum: function () { var s = bkSt(), h = (bkS().hist || [])[0]; return s === 'run' ? 'النسخ يعمل الآن' : h ? 'آخر نسخة ' + U.rel(new Date(h.at)) : 'نسخ بيانات المنصة إلى سيرفرك'; },
  warn: function () { return { stop: 'توقف النسخ', late: 'فات موعد النسخ', off: 'السيرفر لا يرد', none: 'لا توجد نسخة' }[bkSt()] || ''; },
  body: function (d) { var on = function (g, L) { return L.filter(function (x) { return d[g][x[0]]; }).map(function (x) { return x[1]; }).join(' · '); };
    var WH = [['users', 'sky', 'العملاء والشركاء والموظفون', 'الحسابات والملفات والأدوار'], ['file', 'violet', 'العقود والدفعات والسندات', 'مع الإيصالات والسجل المالي'], ['layers', 'saffron', 'الطلبات والتكليفات', 'كل الأنواع مع سجلها'], ['chat', 'green', 'الرسائل والإشعارات', 'والقوالب وسجل الإرسال'], ['gear', 'slate', 'إعدادات المنصة', 'والبنود والصلاحيات'], ['dl', 'teal', 'الملفات المرفوعة', 'المستندات والصور والعقود']];
    return [bkTop(), sec('auto', 'النسخ التلقائي', 'clock', 'green', d.on ? bkN(BKE, d.every) + '، ' + bkN(BKD, d.day) + ' ' + bkN(BKH, d.hour) : 'موقوف', function () { return [sws([yes(['on'], 'نسخ تلقائي', 'ينسخ في موعده دون أن تضغط شيئًا')]), d.on ? form([pick(['every'], 'التكرار', BKE, { num: 1 }), pick(['day'], 'اليوم', BKD, { num: 1 }), pick(['hour'], 'الوقت', BKH, { num: 1 }), pick(['keep'], 'النسخ المحفوظة', [['4', 'آخر 4 نسخ'], ['8', 'آخر 8 نسخ'], ['12', 'آخر 12 نسخة']], { num: 1 })]) : null]; }),
      sec('ntf', 'التنبيهات', 'bell', 'saffron', on('ntf', [['before', 'قبل الموعد'], ['done', 'عند الاكتمال'], ['bad', 'إن لم يُنسخ']]) || 'كلها موقوفة', function () { return [sws([yes(['ntf', 'before'], 'قبل الموعد', 'يذكّرك أن عندك نسخًا اليوم'), yes(['ntf', 'done'], 'عند الاكتمال', 'يخبرك أن النسخة تمت'), yes(['ntf', 'bad'], 'إن لم يُنسخ أو توقف', 'يذكّرك كل يوم حتى يكتمل')]), el('h3', { class: 'syx-h' }, ['تصلك على']), sws([yes(['ch', 'app'], 'إشعارات المنصة'), yes(['ch', 'push'], 'إشعار الجوال'), yes(['ch', 'mail'], 'البريد')])]; }),
      sec('log', 'سجل النسخ', 'hist', 'navy', W((bkS().hist || []).length, 'نسخة واحدة', 'نسختان', 'نسخ', 'نسخة').replace(/^0 .*/, 'لا نسخ بعد'), bkLog),
      sec('what', 'ما الذي يُنسخ؟', 'layers', 'violet', 'بيانات المنصة وملفاتها', function () { return el('div', { class: 'bk-wh' }, WH.map(function (w) { return el('div', { class: 'syx-ln' }, [tile(w[0], w[1], 38), el('span', { class: 'cmx-nm' }, [el('b', {}, [w[2]]), el('small', { class: 'is-wrap' }, [w[3]])])]); })); })]; },
  check: function (e) { if (!get(['on'])) e.W.push(['النسخ التلقائي موقوف', 'لن تُؤخذ نسخة إلا إذا ضغطت «انسخ الآن».']); },
  save: function (d) { return C().post('/admin/api/backup/config', d).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || 'تعذّر الحفظ.'); BK.v = j; }); }, note: 'يعمل بها السيرفر خلال دقائق.'
};
function pre(k) { var p = X().tb.P.filter(function (x) { return x[0] === k; })[0]; return p ? p[1].split(' (')[0] : ''; }
function ssp(k, v) { var o = (X().ssp[k] || []).filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : String(v); }
function slaAll() { var L = []; X().sla.rows.forEach(function (r) { r[1].forEach(function (x) { L.push([x[0], x[1], 'sla']); }); }); return L.concat(X().sla.req().map(function (x) { return [x[0], x[1], 'req']; })); }

/* قائمة أسماء: تعديل وترتيب وحذف وإضافة */
function names(k, ph, plus) {
  var L = D()[k];
  return [el('ol', { class: 'syx-nms' }, L.map(function (v, i) { var b = ST.bad[k + '.' + i], mv = function (d) { var x = L.splice(i, 1)[0]; L.splice(i + d, 0, x); draw(); }; lab([k, i], ph + ' ' + (i + 1));
    return el('li', { class: b ? 'is-bad' : '' }, [el('i', { class: 'cmx-stn' }, [num(i + 1)]), el('span', {}, [el('input', { class: 'cmx-in', value: v, placeholder: ph, maxlength: '80', disabled: can() ? null : true, 'data-fk': 'nm:' + k + i, 'aria-label': ph + ' ' + (i + 1), oninput: function (e) { L[i] = e.target.value; bar(); } }), b ? el('em', { class: 'syx-er' }, [b]) : null]),
      can() ? btn('', { cls: 'ic', ic: 'up', aria: 'تقديم', disabled: !i, on: function () { mv(-1); } }) : null, can() ? btn('', { cls: 'ic', ic: 'down', aria: 'تأخير', disabled: i === L.length - 1, on: function () { mv(1); } }) : null, rm(function () { L.splice(i, 1); draw(); }, 'حذف ' + v)]); })), add(plus, function () { L.push(''); draw(); var n = R.querySelector('[data-fk="nm:' + k + (L.length - 1) + '"]'); if (n) n.focus(); })];
}
/* الرسوم */
function fees(d) {
  var FK = X().fee.FK, EK = X().fee.EK.map(function (k) { return [k[0], k[1]]; }), nm = function (x) { return (FK.filter(function (k) { return k[0] === x.kind; })[0] || ['', ''])[1]; };
  var amt = function (x) { return x.kind === 'pct' ? x.value + '٪' : x.kind === 'fixed' ? x.value + ' ر.س' : x.kind === 'step' ? x.value + ' ر.س لكل ' + x.step + ' ر.س' : nm(x); };
  return [sec('vat', 'ضريبة القيمة المضافة', 'tax', 'teal', d.vat + '٪', function () { return form([inp(['vat'], 'النسبة', { num: 1, unit: '٪' })]); }), el('h3', { class: 'syx-h' }, ['بنود الرسوم على العقود'])]
    .concat(d.ch.map(function (x, i) { var p = ['ch', i]; return sec('c' + i, x.name || 'بند جديد', 'coins', 'saffron', amt(x) + (x.active ? '' : ' · موقوف'), function () { return [form([inp(p.concat('name'), 'اسم البند', { max: 120 }), pick(p.concat('kind'), 'طريقة الحساب', FK), x.kind === 'step' ? inp(p.concat('step'), 'لكل (من قيمة المنتج)', { num: 1, unit: 'ر.س' }) : null, x.kind === 'manual' ? null : inp(p.concat('value'), x.kind === 'pct' ? 'النسبة' : 'المبلغ', { num: 1, unit: x.kind === 'pct' ? '٪' : 'ر.س' })]), sws([yes(p.concat('taxable'), 'خاضع للضريبة'), yes(p.concat('active'), 'مفعّل')]), x.id ? null : el('div', { class: 'cmx-row' }, [btn('حذف البند', { cls: 'redl', ic: 'trash', on: function () { d.ch.splice(i, 1); draw(); } })])]; }); }))
    .concat([add('إضافة بند رسوم', function () { d.ch.push({ id: '', name: '', kind: 'fixed', value: '', step: '', taxable: true, active: true }); ST.open[ST.key] = 'c' + (d.ch.length - 1); draw(); }), el('h3', { class: 'syx-h' }, ['بقية الإعدادات المالية']),
      sec('crq', 'رسوم طلبات العقود', 'cal', 'violet', 'التأجيل والتوحيد', function () { if (!CRQF && window.CRQS && window.CRQS.feesSettings) CRQF = window.CRQS.feesSettings(); return [CRQF || none('القائمة غير متاحة الآن')]; }),
/* v2160: نسب عمولات المسوّق والموظف في «الفريق ← الإعدادات» وحدها */
      /* v2156: المسوّقون ونسبهم الخاصة في «الفريق» وحده */
      sec('ex', 'المصاريف العامة', 'wallet', 'slate', W(d.ex.filter(function (x) { return x.active; }).length, 'مصروف مفعّل', 'مصروفان مفعّلان', 'مصاريف مفعّلة', 'مصروفًا مفعّلًا').replace(/^0 .*/, 'كلها موقوفة'), function () { return d.ex.map(function (x, i) { var p = ['ex', i]; return el('div', { class: 'syx-bx' }, [form([inp(p.concat('name'), 'المصروف'), pick(p.concat('kind'), 'طريقة الحساب', EK), inp(p.concat('value'), x.kind === 'pct' ? 'النسبة' : 'المبلغ', { num: 1, unit: x.kind === 'pct' ? '٪' : 'ر.س' })]), el('div', { class: 'syx-bf' }, [yes(p.concat('active'), 'مفعّل'), x.id ? null : rm(function () { d.ex.splice(i, 1); draw(); })])]); }).concat([add('إضافة مصروف', function () { d.ex.push({ id: '', name: '', kind: 'fixed', value: '', active: true }); draw(); })]); })]);
}
/* حسابات الاستلام: كل حساب يُحفظ وحده */
function ibans(L) {
  var E = ST.ie, fmt = function (v) { return String(v || '').replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 '); }, f = function (k, t, o) { o = o || {}; return fld(t, el('input', { class: 'cmx-in', value: E[k] || '', dir: o.ltr ? 'ltr' : null, placeholder: o.ph || null, 'data-fk': 'ib:' + k, 'aria-label': t, oninput: function (e) { E[k] = e.target.value; } })); };
  var ed = function () { return el('div', { class: 'cmx-card syx-ed' }, [form([f('bank', 'اسم البنك'), f('holder', 'اسم المستفيد'), f('iban', 'رقم الآيبان', { ltr: 1, ph: 'SA00 0000 0000 0000 0000 0000' }), f('label', 'وصف داخلي (اختياري)')]), sws([U.sw(!!E.default, 'الحساب الافتراضي', 'يظهر للعميل أولًا', function (v) { E.default = v; draw(); }), U.sw(E.active !== false, 'نشط', '', function (v) { E.active = v; draw(); })]), E.err ? el('p', { class: 'syx-er', role: 'alert' }, [E.err]) : null,
    el('div', { class: 'cmx-row' }, [btn(ST.busy ? 'جارٍ الحفظ…' : 'حفظ الحساب', { cls: 'pri', ic: 'check', disabled: ST.busy, on: function () { var v = String(E.iban || '').replace(/\s/g, '').toUpperCase(); if (String(E.bank || '').trim().length < 2 || String(E.holder || '').trim().length < 3) { E.err = 'أدخل اسم البنك والمستفيد.'; return draw(); } if (!ibOk(v)) { E.err = 'رقم الآيبان غير صحيح.'; return draw(); }
      ST.busy = true; E.err = ''; draw(); C().post('/admin/api/banks', { id: E.id || null, bank: E.bank.trim(), holder: E.holder.trim(), iban: v, label: String(E.label || '').trim(), default: !!E.default, active: E.active !== false }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.message) || 'تعذّر الحفظ.'); return DEF['sys-iban'].load(); }).then(function (N) { ST.D['sys-iban'] = N; ST.ie = null; ST.busy = false; done('تم حفظ الحساب', [[E.bank, '', fmt(v)]]); }, function (e) { ST.busy = false; E.err = errT(e); draw(); }); } }), btn('إلغاء', { disabled: ST.busy, on: function () { ST.ie = null; draw(); } })])]); };
  return [el('div', { class: 'cmx-list' }, L.map(function (a) { return E && E.id === a.id ? ed() : el('div', { class: 'cmx-rc syx-ib' }, [tile('bank', a.active ? 'green' : 'slate', 42), el('span', { class: 'cmx-nm' }, [el('b', {}, [a.bank + (a.label ? ' · ' + a.label : '')]), el('small', { class: 'is-wrap' }, [a.holder]), el('small', {}, [ltr(fmt(a.iban))])]), a.default ? pill('الافتراضي', 'green') : null, a.active ? null : pill('موقوف', 'slate'), can() ? btn('تعديل', { ic: 'edit', on: function () { ST.ie = Object.assign({}, a, { iban: fmt(a.iban) }); draw(); } }) : null]); })), L.length ? null : none('لا حسابات بعد'), E && !E.id ? ed() : E ? null : add('إضافة حساب', function () { ST.ie = { default: !L.length, active: true }; draw(); see('.syx-ed'); })];
}
function ibOk(v) { if (!/^SA\d{22}$/.test(v)) return false; var s = v.slice(4) + '2810' + v.slice(2, 4), r = 0; for (var i = 0; i < s.length; i++) r = (r * 10 + Number(s[i])) % 97; return r === 1; }
/* نموذج الجدول */
function sample(d) { var p = d.preset || 'lines', r = function (a, c) { return el('tr', { class: c || null }, a.map(function (x) { return el(c === 'h' ? 'th' : 'td', {}, [x]); })); }; return el('table', { class: 'syx-tb is-' + p, style: '--a:' + d.acc + ';--l:' + d.line + ';--z:' + d.zb }, [el('thead', {}, [r(['البند', 'الكمية', 'الإجمالي'], 'h')]), el('tbody', {}, [r(['جوال', '1', '4,899']), r(['سماعات', '2', '1,798']), r(['شاحن', '1', '99']), r(['الإجمالي', '', '6,796'], 't')])]); }
function smp() { var n = R.querySelector('.syx-pv'); if (n) n.replaceChildren(sample(D())); }
/* التواقيع */
function signs(d) {
  var S = X().sig.S.list, G = X().sgn, out = [], mine = perm('documents.sign'), M = ST.mine || (ST.mine = (function () { var m = S.filter(function (s) { return s.user_id === ST.uid; })[0]; return { name: (m && m.name) || X().sig.me(), title: (m && m.title) || '', img: m ? m.img : '', has: !!m }; })());
  if (S.length) out.push(sec('l', 'التواقيع المحفوظة', 'sign', 'navy', W(S.length, 'توقيع واحد', 'توقيعان', 'تواقيع', 'توقيعًا'), function () { return facts(S.map(function (s) { return el('div', { class: 'syx-ln' }, [el('img', { class: 'syx-sg', src: s.img, alt: 'توقيع ' + s.name }), el('span', { class: 'cmx-nm' }, [el('b', {}, [s.name]), el('small', {}, [s.title || '—'])])]); })); }));
  if (mine) out.push(sec('m', 'توقيعي', 'edit', 'teal', M.has ? 'محفوظ' : 'لم يُضف بعد', function () {
    var f = function (k, t, ph) { return fld(t, el('input', { class: 'cmx-in', value: M[k], placeholder: ph || null, 'data-fk': 'sg:' + k, 'aria-label': t, oninput: function (e) { M[k] = e.target.value; } })); };
    if (!PAD) PAD = pad(); var file = el('input', { type: 'file', accept: 'image/png,image/jpeg', hidden: true, onchange: function (e) { var x = e.target.files[0]; if (!x) return; if (x.size > 2e6) { M.err = 'الصورة أكبر من 2 ميغابايت.'; return draw(); } var r = new FileReader(); r.onload = function () { X().sig.fit(r.result).then(function (u) { M.img = u; M.err = ''; PAD.clear(); draw(); }, function () { M.err = 'تعذّرت قراءة الصورة.'; draw(); }); }; r.readAsDataURL(x); } });
    return [form([f('name', 'الاسم في الاعتماد'), f('title', 'الصفة', 'مثال: المشرف العام')]), M.img ? el('div', { class: 'syx-ln' }, [el('img', { class: 'syx-sg', src: M.img, alt: 'التوقيع الحالي' }), el('span', { class: 'cmx-nm' }, [el('b', {}, ['التوقيع الحالي'])])]) : null, fld('ارسم توقيعًا جديدًا', PAD.n, { wide: 1 }), file, M.err ? el('p', { class: 'syx-er', role: 'alert' }, [M.err]) : null,
      el('div', { class: 'cmx-row' }, [btn(ST.busy ? 'جارٍ الحفظ…' : 'حفظ التوقيع', { cls: 'pri', ic: 'check', disabled: ST.busy, on: function () { if (String(M.name).trim().length < 2) { M.err = 'أدخل الاسم.'; return draw(); } if (PAD.ink()) M.img = PAD.n.toDataURL('image/png'); if (!M.img) { M.err = 'ارسم التوقيع أو ارفع صورته.'; return draw(); } ST.busy = true; M.err = ''; draw(); X().sig.save({ name: M.name.trim(), title: M.title.trim(), img: M.img }).then(function () { ST.busy = false; ST.mine = null; PAD.clear(); done('تم حفظ التوقيع', [[M.name, '', M.title || '']]); }, function () { ST.busy = false; M.err = 'لم يُحفظ التوقيع.'; draw(); }); } }), btn('مسح الرسم', { ic: 'refresh', on: function () { PAD.clear(); } }), btn('رفع صورة', { ic: 'uplo', on: function () { file.click(); } })])]; }));
  var O = [['', 'خط توقيع فارغ']].concat(S.map(function (s) { return [s.user_id, s.name]; })), k = ST.sc, c = SGN(d, k), p = ['docs', k], N = G.docs.filter(function (x) { return x[0] === k; })[0][1];
  out.push(sec('p', 'مكان التوقيع في المستندات', 'file', 'violet', 'ظاهر في ' + W(G.docs.filter(function (x) { return d.docs[x[0]].on; }).length, 'مستند واحد', 'مستندين', 'مستندات', 'مستندًا'), function () { return [el('div', { class: 'cmx-chs' }, G.docs.map(function (x) { var y = x[0] === k; return el('button', { type: 'button', class: y ? 'is-on' : '', 'aria-pressed': y ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.sc = x[0]; draw(); } }, [el('i', { style: 'background:' + (d.docs[x[0]].on ? '#22A86B' : '#AAB4C3') }), el('span', {}, [x[1]])]); })),
    el('div', { class: 'syx-bx' }, [sws([yes(p.concat('on'), 'إظهار التوقيع', N)]), !c.on ? null : form([k === 'tl' ? null : pick(p.concat('uid'), 'صاحب التوقيع', O), k === 'tl' ? null : pick(p.concat('pos'), 'مكان التوقيع', G.pos), inp(p.concat('label'), 'عنوان الخانة'), inp(p.concat('name'), 'الاسم الظاهر (اختياري)', { ph: 'من التوقيع المحفوظ' }), inp(p.concat('title'), 'الصفة الظاهرة (اختياري)', { ph: 'من التوقيع المحفوظ' })])])]; }));
  return out;
}
function pad() {
  var n = el('canvas', { class: 'syx-pad', width: 600, height: 200, 'aria-label': 'ارسم توقيعك هنا' }), x = n.getContext('2d'), dn = false, ink = false; x.lineWidth = 3; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#0b2552';
  var at = function (e) { var r = n.getBoundingClientRect(); return [(e.clientX - r.left) * n.width / r.width, (e.clientY - r.top) * n.height / r.height]; };
  n.addEventListener('pointerdown', function (e) { dn = true; try { n.setPointerCapture(e.pointerId); } catch (z) { void z; } var p = at(e); x.beginPath(); x.moveTo(p[0], p[1]); }); n.addEventListener('pointermove', function (e) { if (!dn) return; var p = at(e); x.lineTo(p[0], p[1]); x.stroke(); ink = true; }); ['pointerup', 'pointercancel'].forEach(function (z) { n.addEventListener(z, function () { dn = false; }); });
  return { n: n, ink: function () { return ink; }, clear: function () { x.clearRect(0, 0, n.width, n.height); ink = false; } };
}
/* السجل */
function logs() {
  var G = { elig: ['الأهلية', 'idc'], doc: ['المستندات', 'file'], oth: ['عام', 'gear'] }, L = X().log().map(function (x) { return { at: x[0], s: x[1], by: x[2], g: /أهلية|العقد|البنود|eq|stf_4/.test(x[1]) ? 'elig' : /توقيع|الجداول|قالب|مستند|التحقق/.test(x[1]) ? 'doc' : 'oth' }; });
  var F = L.filter(function (x) { return ST.lf === 'all' || x.g === ST.lf; }).sort(function (a, b) { return (b.at - a.at) * (ST.ls === 'old' ? -1 : 1); }), sz = ST.size === 'all' ? Math.max(1, F.length) : Number(ST.size), n = Math.max(1, Math.ceil(F.length / sz)); if (ST.pg > n) ST.pg = n;
  var S = function (k) { return function (v) { ST[k] = v; ST.pg = 1; draw(); }; }, P = F.slice((ST.pg - 1) * sz, ST.pg * sz);
  return [el('div', { class: 'syx-fl' }, [U.sel(ST.lf, [['all', 'كل الأقسام']].concat(Object.keys(G).map(function (k) { return [k, G[k][0]]; })), S('lf'), 'القسم'), U.sel(ST.ls, [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا']], S('ls'), 'الترتيب'), U.sel(ST.size, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']], S('size'), 'العدد')]),
    P.length ? el('ol', { class: 'cmx-card syx-log' }, P.map(function (x) { return el('li', {}, [tile(x.g === 'doc' ? 'file' : x.g === 'elig' ? 'shield' : 'gear', x.g === 'doc' ? 'violet' : x.g === 'elig' ? 'sky' : 'teal', 32), el('span', { class: 'cmx-nm' }, [el('b', {}, [x.s]), el('small', {}, [x.by + ' · ', ltr(dt(x.at))])])]); })) : none('لا تغييرات'),
    n > 1 ? el('div', { class: 'cmx-pager' }, [btn('السابق', { disabled: ST.pg <= 1, on: function () { ST.pg--; draw(); see('.syx-ph'); } }), el('span', {}, [num(ST.pg) + ' من ' + num(n)]), btn('التالي', { disabled: ST.pg >= n, on: function () { ST.pg++; draw(); see('.syx-ph'); } })]) : null];
}

/* ════════ الحفظ: فحص ← تنبيه لا يمنع ← حفظ ← شاشة تأكيد ════════ */
function save(force) {
  var k = ST.key, f = DEF[k], e = E2(); if (ST.busy) return; if (f.check) f.check(e); ST.bad = e.L; ST.badS = e.S;
  var b = Object.keys(e.L); if (b.length) { ST.ask = null; ST.open[k] = e.S[b[0]]; draw(); see('.is-bad'); return; }
  if (e.W.length && !force) { ST.ask = { W: e.W }; return drawOv(); }
  var C1 = diffs(k), s = 'عدّل ' + ITEMS[k].t + (C1.length ? ': ' + C1.slice(0, 4).map(function (c) { return c[0] + ' ' + c[2]; }).join(' · ') : ''); ST.busy = true; ST.ask = null; draw(); drawOv();
  Promise.resolve().then(function () { return f.save(ST.D[k], ST.B[k], s.slice(0, 480)); }).then(function () { ST.B[k] = copy(ST.D[k]); ST.busy = false; done('تم الحفظ', C1, f.note); }, function (x) { ST.busy = false; if (x && x.message === 'auth') return; ST.toast = { bad: 1, t: 'لم يُحفظ', s: errT(x), L: [] }; draw(); drawOv(); });
}
function done(t, L, s) { ST.toast = { t: t, L: L || [], s: s || '' }; draw(); drawOv(); }
function drawOv() {
  var h = document.getElementById('syx-ovh'), n = null; if (!h) { h = el('div', { id: 'syx-ovh', class: 'cmx syx', dir: 'rtl' }); document.body.appendChild(h); }
  if (R.isConnected && ST.ask) n = el('div', { class: 'cmx-ov' }, [el('div', { class: 'cmx-ok syx-ok', role: 'alertdialog', 'aria-modal': 'true' }, [tile('alert', 'saffron', 72, true), el('b', {}, ['انتبه، راجع هذه القيم']), el('ul', {}, ST.ask.W.map(function (w) { return el('li', {}, [el('strong', {}, [w[0]]), el('span', {}, [w[1]])]); })), el('div', { class: 'cmx-row' }, [btn('أراجعها', { cls: 'big', on: function () { ST.ask = null; drawOv(); } }), btn('أكمل الحفظ', { cls: 'big pri', on: function () { save(true); } })])])]);
  else if (R.isConnected && ST.toast) { var T = ST.toast; n = el('div', { class: 'cmx-ov', onclick: function (e) { if (e.target === e.currentTarget) { ST.toast = null; drawOv(); } } }, [el('div', { class: 'cmx-ok syx-ok', role: 'status' }, [tile(T.bad ? 'alert' : 'check', T.bad ? 'red' : 'green', 72, true), el('b', {}, [T.t]), T.L.length ? el('ul', {}, T.L.slice(0, 6).map(function (c) { return el('li', {}, [el('strong', {}, [c[0]]), el('span', {}, [c[1] ? el('s', {}, [cut(c[1])]) : null, c[1] ? ' ' : null, el('b', {}, [cut(c[2])])])]); })) : null, T.L.length > 6 ? el('span', {}, ['و' + W(T.L.length - 6, 'تغيير آخر', 'تغييران آخران', 'تغييرات أخرى', 'تغييرًا آخر')]) : null, T.s ? el('span', {}, [T.s]) : null, btn('حسنًا', { cls: 'big pri', on: function () { ST.toast = null; drawOv(); } })])]); }
  h.replaceChildren.apply(h, n ? [n] : []); if (n) { var b = n.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
}
function cut(t) { t = String(t || ''); return t.length > 60 ? t.slice(0, 58) + '…' : t; }

/* ════════ الرسم ════════ */
function none(t) { return el('div', { class: 'cmx-card syx-no' }, [tile('search', 'slate', 48), el('b', {}, [t])]); }
function search(v, ph, k, on) { return el('div', { class: 'cmx-q' }, [ic('search', 18), el('input', { type: 'search', value: v, placeholder: ph, 'aria-label': ph, 'data-fk': 'q:' + k, oninput: function (e) { on(e.target.value); clearTimeout(search.t); search.t = setTimeout(draw, 160); } })]); }
function warnOf(k) { var f = DEF[k]; try { return f && f.warn ? f.warn(ST.D[k]) : ''; } catch (e) { return ''; } }
function sumOf(k) { try { return DEF[k].sum(ST.D[k]) || ''; } catch (e) { return ''; } }
function card(k) { var i = ITEMS[k], w = warnOf(k), d = dirtyOf(k); return el('button', { type: 'button', class: 'cmx-rc syx-c', 'data-live-ok': '', onclick: function () { go(k); } }, [tile(i.g, i.c, 48, true), el('span', { class: 'cmx-nm' }, [el('b', {}, [i.t]), el('small', {}, [sumOf(k)]), w || d ? el('span', { class: 'cmx-row' }, [w ? pill(w, 'saffron', 'alert') : null, d ? pill('تعديل لم يُحفظ', 'red') : null]) : null]), ic('left', 18, 2.4)]); }
function head() {
  var K = Object.keys(ITEMS), w = K.filter(warnOf), L = X().log ? X().log() : [], last = L.length ? L.reduce(function (a, x) { return x[0] > a[0] ? x : a; }) : null;
  var hc = function (g, c, v, t, on) { return el(on ? 'button' : 'div', { type: on ? 'button' : null, class: 'cmx-hc', 'data-live-ok': '', onclick: on || null }, [tile(g, c, 46, true), el('span', {}, [el('b', {}, [v]), el('small', {}, [t])])]); };
  return [el('section', { class: 'cmx-hero', 'aria-label': 'ملخص الإعدادات' }, [el('div', { class: 'cmx-hero-g syx-hg' }, [hc('gear', 'sky', num(K.length), 'إعدادًا عامًا'), hc(w.length ? 'alert' : 'check', w.length ? 'red' : 'green', num(w.length), w.length ? 'يحتاج تصحيحًا' : 'لا شيء ناقص', w.length ? function () { ST.open[w[0]] = w[0] === 'sys-org' ? 'co' : 'v'; go(w[0]); } : null), hc('hist', 'violet', num(L.length), last ? 'آخر تغيير ' + U.rel(last[0]) : 'تغييرًا مسجّلًا', ST.key === 'sys-log' ? null : function () { go('sys-log'); })])]),
    el('div', { class: 'cmx-tabs syx-tabs is-4', role: 'tablist', 'aria-label': 'أقسام الإعدادات' }, TABS.map(function (t) { var on = ST.tab === t[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'cmx-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { ST.tab = t[0]; ST.q = ''; if (ST.key) go('sys'); else draw(); } }, [tile(t[2], t[3], 36), el('span', { class: 'syx-tt' }, [t[1]])]); }))];
}
function hub() {
  var q = norm(ST.q), K = Object.keys(ITEMS), L = q ? K.filter(function (k) { var i = ITEMS[k]; return norm(i.t + ' ' + i.w).indexOf(q) >= 0; }) : K.filter(function (k) { return ITEMS[k].tab === ST.tab; }), H = q ? HOME.filter(function (h) { return norm(h.slice(0, 3).join(' ')).indexOf(q) >= 0; }) : [];
  return [search(ST.q, 'ابحث في كل الإعدادات', 'hub', function (v) { ST.q = v; }), el('div', { class: 'syx-g' }, L.map(card).concat(H.map(function (h) { return el('button', { type: 'button', class: 'cmx-rc syx-c', 'data-live-ok': '', onclick: function () { go(h[3]); } }, [tile('pin', 'slate', 48), el('span', { class: 'cmx-nm' }, [el('b', {}, [h[0]]), el('small', { class: 'is-wrap' }, [h[1]])]), ic('left', 18, 2.4)]); }))), L.length || H.length ? null : none('لا إعداد بهذا الاسم')];
}
function page() {
  var k = ST.key, i = it(), f = DEF[k], out = [el('header', { class: 'cmx-card syx-ph' }, [btn('', { cls: 'ic', ic: 'right', aria: 'رجوع إلى ' + TABS.filter(function (t) { return t[0] === i.tab; })[0][1], on: function () { go('sys'); } }), tile(i.g, i.c, 44, true), el('h2', {}, [i.t]), f.save && ST.D[k] !== undefined && !can() ? pill('للعرض فقط', 'slate', 'lock') : null])];
  if (f.raw) return out.concat([el('div', { class: 'syx-raw' }, f.raw())]);
  if (ST.E[k]) return out.concat([el('div', { class: 'cmx-card syx-no' }, [tile('alert', 'red', 48), el('b', {}, [ST.E[k]]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { load(k, true); draw(); } })])]);
  if (ST.D[k] === undefined) { load(k); return out.concat([el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])]); }
  return out.concat(f.body(ST.D[k])).concat([f.save ? el('div', { class: 'syx-bar', hidden: true }, [el('b', {}, ['']), btn('تراجع', { on: function () { ST.D[k] = copy(ST.B[k]); ST.bad = {}; draw(); } }), btn(ST.busy ? 'جارٍ الحفظ…' : 'حفظ', { cls: 'pri', ic: 'check', disabled: ST.busy, on: function () { save(); } })]) : null]);
}
function bar() { var b = R.querySelector('.syx-bar'); if (!b) return; var y = dirtyOf(ST.key) && can(); b.hidden = !y; if (y) { var n = diffs(ST.key).length; b.firstChild.textContent = n ? W(n, 'تعديل واحد لم يُحفظ', 'تعديلان لم يُحفظا', 'تعديلات لم تُحفظ', 'تعديلًا لم يُحفظ') : 'تعديل لم يُحفظ'; } }
function paint() { var y = window.scrollY, N = head().concat([el('div', { class: 'cmx-body' }, ST.key ? page() : hub())]); U.keep(function () { R.replaceChildren.apply(R, N); }); bar(); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); }
function draw() { if (R.isConnected || draw.first) paint(); }
function see(s) { requestAnimationFrame(function () { var n = R.querySelector(s); if (!n) return; var top = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--tqn-top'), 10) || 70) + 90, r = n.getBoundingClientRect(); if (r.top < top || r.top > window.innerHeight * .6) window.scrollBy({ top: r.top - top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); }
function go(k) { A().go('other', k); }
function run(key) {
  var k = ALIAS[key] !== undefined ? ALIAS[key] : key; if (!ITEMS[k]) k = '';
  if (k !== ST.key) { ST.key = k; ST.bad = {}; ST.ask = null; ST.ie = null; ST.pg = 1; }
  if (k) { ST.tab = ITEMS[k].tab; ST.q = ''; }
  window.__tqnSub = function () { if (!R.isConnected || !ST.key) return null; var i = it(), a = [[TABS.filter(function (t) { return t[0] === i.tab; })[0][1], function () { go('sys'); }], [i.t, null]]; a.root = function () { ST.tab = 'org'; go('sys'); }; a.noBack = true; return a; };
  if (!run.on) { run.on = 1; X().ready().then(draw, draw); load('sys-org'); }
  if (k === 'sys-bk' && ST.D[k] !== undefined) bkPoll();
  draw.first = true; paint(); draw.first = false; return R;
}
function reg() {
  var a = window.__teraApp; if (!a || typeof a.page !== 'function' || typeof a.sysx !== 'function') return false;
  ['sys'].concat(Object.keys(ITEMS)).forEach(function (k) { a.page(k, 'إعدادات النظام', ['gear-six', 'navy'], function () { return run(k); }, ''); }); return true;
}
window.__sysRun = run; window.__sysState = ST; /* للفحص فقط */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && BK.ask) { BK.ask = false; bkOv(); }
  if (e.key === 'Escape' && (ST.ask || ST.toast)) { ST.ask = null; ST.toast = null; drawOv(); } });
window.addEventListener('beforeunload', function (e) { if (Object.keys(ST.D).some(dirtyOf)) { e.preventDefault(); e.returnValue = ''; } });
if (!reg()) (window.__crqQ = window.__crqQ || []).push(reg);
document.addEventListener('tq-key', function () { if (!ST.busy) ST.ask = null; }); /* v2158: النافذة المفتوحة تُغلق عند مغادرة القسم */
})();
