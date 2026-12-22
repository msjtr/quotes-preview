/* مركز التواصل (staff/next/) — تصميم جديد كامل لقسم التواصل، بلا أي بناء على الشاشات السابقة.
 * صفحة واحدة بأربعة أقسام ثابتة فوق، وكل ما يتغيّر تحتها: الإرسال · التذاكر والمراسلات · جهات الاتصال · تجربة العملاء.
 * لكل قسم تبويبات فرعية (عمل واحد لكل تبويب)، والتفاصيل تُفتح داخل الصفحة نفسها، وشاشة تأكيد في الوسط بعد كل إجراء.
 * وحدة مستقلة كـ acct-staff.js: الخادم والقاعدة والصلاحيات كما هي (المسارات والدوال القائمة نفسها) — بلا هجرة.
 * رسائل الأقسام المالية (1–7) في «المالية ← التحصيل» وحده، والقوالب والإعدادات في «إعدادات النظام». */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname) && !window.__CMX_SIM) return;

/* ════════ الأيقونات والبلاطة ثلاثية الأبعاد بطبقات ════════ */
var IC = {
  send: 'M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z', ticket: 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.2a1.8 1.8 0 0 0 0 3.6V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.2a1.8 1.8 0 0 0 0-3.6zM14 6v12',
  users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 11a3 3 0 1 0-1-5.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.4', star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z',
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', userx: 'M15 21a6 6 0 0 0-12 0M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 9l5 5M22 9l-5 5', assign: 'M15 21a6 6 0 0 0-12 0M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6',
  chat: 'M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.2A8 8 0 1 1 21 12z', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', tray: 'M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z', mob: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  flag: 'M5 21V4M5 4h12l-2.5 4L17 12H5', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', alert: 'M12 3l9.5 17H2.5L12 3zM12 10v4M12 17.5v.01', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', plus: 'M12 5v14M5 12h14', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', box: 'M4 4h16v5H4zM6 9v11h12V9M10 13h4', head: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1zM17 20c0 1.5-2 2-4 2', hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2',
  uplo: 'M12 16V4M7 9l5-5 5 5M4 17v3h16v-3', dl: 'M12 4v12M7 11l5 5 5-5M4 17v3h16v-3', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', trend: 'M3 17l6-6 4 4 8-9M15 6h6v6', heart: 'M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z', mega: 'M3 10v4h4l9 5V5L7 10H3zM19.5 9a4 4 0 0 1 0 6',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', eyex: 'M3 3l18 18M10 5.3A10 10 0 0 1 12 5c6.500 0 10 7 10 7a17 17 0 0 1-3.200 4M6 7.500A17 17 0 0 0 2 12s3.500 7 10 7a10 10 0 0 0 4-.8', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', repeat: 'M4 11a8 8 0 0 1 14.3-4.900M20 13a8 8 0 0 1-14.300 4.900M19 3v4h-4M5 21v-4h4',
  rocket: 'M5 15c-1.500 1.500-2 5-2 5s3.500-.5 5-2M9 15l-3-3c1-4 4-8 11-9-1 7-5 10-9 11zM15 9.500h.01', shield: 'M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6l8-3zM8.500 12l2.500 2.500 4.500-5', bag: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5', lock: 'M6 11h12v10H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  clip: 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7', bot: 'M5 9h14v10H5zM12 9V5M9 13v2M15 13v2M12 5h.01', hand: 'M3 12l4-4 5 2 5-2 4 4-7 7-3-2-3 1zM12 10l-3 4'
};
var TONE = { teal: ['cxTeal', '#06707A', '#63E2E0', '#0AA5AD'], navy: ['cxNavy', '#14295C', '#6C8FDC', '#1D3F86'], saffron: ['cxSaf', '#B8650F', '#FFD27A', '#F0962A'], sky: ['cxSky', '#1C5F94', '#A4E0F8', '#2E8FD0'],
  green: ['cxGreen', '#137148', '#5EE0A0', '#22A86B'], red: ['cxRed', '#A8321F', '#FF8A75', '#EB5A45'], violet: ['cxVio', '#4B35B0', '#A18BFF', '#7559F0'], slate: ['cxSlate', '#5A6577', '#AAB4C3', '#7C8899'] };
function defs() {
  if (document.getElementById('cmx-defs')) return;
  document.body.insertAdjacentHTML('afterbegin', '<svg id="cmx-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="cxgsh"><stop offset="0" stop-color="#07152E" stop-opacity=".36"/><stop offset="1" stop-color="#07152E" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="cxrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    Object.keys(TONE).map(function (k) { var t = TONE[k]; return '<linearGradient id="' + t[0] + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[2] + '"/><stop offset="1" stop-color="' + t[3] + '"/></linearGradient>'; }).join('') +
    '<clipPath id="cxclip"><rect x="10" y="7" width="80" height="80" rx="25"/></clipPath></defs></svg>');
}
function svg(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
/* البلاطة: ظل · لوح خلفي مائل (الطبقة) · قاعدة · وجه متدرّج · لمعة · حافة · رمز بظله */
function tile(g, tone, w, layered) {
  defs(); var t = TONE[tone] || TONE.teal, d = IC[g] || IC.check; w = w || 40;
  return svg('<svg class="cmx-tile" viewBox="0 0 100 112" width="' + w + '" height="' + Math.round(w * 1.12) + '" aria-hidden="true"><ellipse cx="50" cy="102" rx="40" ry="8" fill="url(#cxgsh)"/>' +
    (layered ? '<g transform="rotate(9 50 52)"><rect class="cmx-tb" x="12" y="9" width="80" height="80" rx="25" fill="' + t[2] + '" opacity=".42"/></g><g transform="rotate(4.500 50 52)"><rect class="cmx-tb" x="11" y="11" width="80" height="82" rx="25" fill="' + t[3] + '" opacity=".5"/></g>' : '') +
    '<g class="cmx-tf"><rect x="10" y="17" width="80" height="80" rx="25" fill="' + t[1] + '"/><rect x="10" y="7" width="80" height="80" rx="25" fill="url(#' + t[0] + ')"/><g clip-path="url(#cxclip)"><ellipse cx="34" cy="14" rx="58" ry="30" fill="#fff" opacity=".22"/></g><rect x="11.500" y="8.500" width="77" height="77" rx="23.500" fill="none" stroke="url(#cxrim)" stroke-width="2"/>' +
    '<g transform="translate(29,28.500) scale(1.75)" fill="none" stroke="' + t[1] + '" stroke-opacity=".55" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></g><g transform="translate(29,26) scale(1.75)" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></g></g></svg>');
}
function ic(g, sz, sw) { return svg('<svg class="cmx-i" width="' + (sz || 18) + '" height="' + (sz || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[g] || IC.check) + '"/></svg>'); }

/* ════════ أدوات البناء ════════ */
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return;
    if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else if (k === 'srcdoc') n.srcdoc = v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function add(c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) { c.forEach(add); return; } n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
  return n;
}
function btn(label, o) { o = o || {}; return el('button', { type: 'button', class: 'cmx-b' + (o.cls ? ' ' + o.cls.split(' ').map(function (c) { return 'is-' + c; }).join(' ') : ''), disabled: o.disabled ? true : null, title: o.title || null, 'aria-label': o.aria || null, 'data-live-ok': '',
  onclick: function (ev) { if (o.stop) ev.stopPropagation(); if (o.on) o.on(ev); } }, [o.ic ? ic(o.ic, o.sz || 18) : null, label ? el('span', {}, [label]) : null]); }
function pill(t, tone, g) { return el('span', { class: 'cmx-pill is-' + (tone || 'slate') }, [g ? ic(g, 13, 2.6) : null, t]); }
function ltr(t) { return el('bdi', { dir: 'ltr' }, [String(t == null ? '' : t)]); }
function num(n) { return (Number(n) || 0).toLocaleString('en-US'); }
function dec(v, d) { return v === null || v === undefined || v === '' || isNaN(Number(v)) ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
function sar(v) { return (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ريال'; }
function day(t) { if (!t) return '—'; try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); } catch (e) { return String(t).slice(0, 10); } }
function per(h) { return h < 12 ? 'صباحًا' : h === 12 ? 'ظهرًا' : 'مساءً'; }
function clock(h, m) { return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + per(h); }
function tm(t) { try { var p = new Date(t).toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit' }).split(':'); return clock(Number(p[0]), Number(p[1])); } catch (e) { return ''; } }
function dt(t) { return t ? day(t) + ' · ' + tm(t) : '—'; }
function W(n, one, two, few, many) { n = Number(n) || 0; return n === 1 ? one : n === 2 ? two : num(n) + ' ' + (n >= 3 && n <= 10 ? few : many); }
function rel(t) {
  if (!t) return '—'; var d = (Date.now() - new Date(t).getTime()) / 6e4; if (!(d >= 0)) return day(t); if (d < 1) return 'الآن';
  if (d < 60) return 'قبل ' + W(Math.round(d), 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'); var h = Math.round(d / 60); if (h < 24) return 'قبل ' + W(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
  var n = Math.round(h / 24); return n === 1 ? 'أمس' : n <= 30 ? 'قبل ' + W(n, 'يوم', 'يومين', 'أيام', 'يومًا') : day(t);
}
function norm(s) { return String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').trim(); }
function copy(o) { return JSON.parse(JSON.stringify(o)); }

/* ════════ الجسر إلى المنصة ════════ */
function A() { return window.__teraApp || {}; }
var BR = null;
function X() { if (!BR && typeof A().cmx === 'function') BR = A().cmx(); return BR || {}; }
function rpc(fn, a) { return A().rpc(fn, a || {}); }
function get(p) { return X().get(p); }
function post(p, b) { return X().post(p, b || {}).then(function (j) { if (!j || j.ok === false || j.ok === undefined && j.error) { var e = new Error((j && j.message) || 'تعذّر التنفيذ.'); e.code = j && j.error; throw e; } return j; }); }
function meId() { try { return (A().me() || {}).id || ''; } catch (e) { return ''; } }
var ERR = { name_required: 'اكتب الاسم.', phone_or_email_required: 'أدخل الجوال أو البريد.', bad_phone: 'رقم الجوال غير صحيح.', bad_email: 'البريد غير صحيح.', duplicate: 'موجودة مسبقًا بالجوال أو البريد نفسه.', forbidden: 'لا تملك صلاحية هذا الإجراء.',
  no_consent: 'العميل لم يوافق على النشر.', reason_required: 'اكتب السبب أو الملاحظة (4 أحرف على الأقل).', not_published: 'التمييز للمنشور فقط.', rejected: 'التقييم مرفوض.', bad_template: 'الاستبانة موقوفة.', channel_required: 'اختر واتساب أو البريد.', audience_required: 'حدّد المستلمين.', file_size: 'الملف أكبر من 2 ميغابايت.' };
function why(e) { var m = String((e && e.message) || ''), c = (m.match(/\(([a-z_]+)\)/) || [])[1] || (/^[a-z_]+$/.test(m) ? m : ''); return ERR[c] || m || 'تعذّر تنفيذ الإجراء.'; }

/* ════════ الحالة ════════ */
var TABS = [['send', 'الإرسال', 'send', 'red', 'comm-send', 'comm'], ['tk', 'التذاكر والمراسلات', 'ticket', 'sky', 'cs-tickets', 'cs-tickets'], ['dir', 'جهات الاتصال', 'users', 'teal', 'comm-dir', 'comm'], ['cx', 'تجربة العملاء', 'star', 'saffron', 'cx', 'cx']];
var KEYS = { 'comm-hub': ['', ''], comm: ['', ''], 'comm-send': ['send', ''], 'comm-rep': ['send', 'log'], 'cx-log': ['send', 'inv'], 'cx-send': ['send', 'new'], 'sys-push': ['send', 'new'], 'cu-comms': ['send', 'new'], 'cs-tickets': ['tk', ''], 'cs-complaints': ['tk', ''],
  'comm-dir': ['dir', ''], cx: ['cx', ''], 'cx-dash': ['cx', 'kpi'], 'cx-review': ['cx', 'rev'], 'cx-rate': ['cx', 'rate'] };
var ST = { tab: '', key: '', sub: { send: 'new', tk: 'open', dir: 'all', cx: 'kpi' }, view: { send: '', tk: '', dir: '', cx: '' }, vt: {}, f: {}, pg: {}, D: {}, L: {}, E: {}, busy: '', modal: null, toast: null };
function F(k) { return ST.f[k] || (ST.f[k] = { q: '', sort: 'new', size: '10' }); }
function newSend() { return { step: 1, mode: 'grp', grp: '', ids: [], nm: {}, ex: [], q: '', hits: null, P: null, pk: '', tpl: '', sec: '', tq: '', cv: {}, items: {}, more: {}, rq: null, chs: ['whatsapp', 'email', 'push'], pv: 'whatsapp', V: null, vk: '', verr: '', res: null, err: '' }; }
var SN = newSend();
var PD = {}, PAY = {}, REQ = {};
var R = el('div', { class: 'cmx', dir: 'rtl' });

/* التحميل: مرة لكل مجموعة بيانات، والخطأ يظهر في مكانه مع إعادة المحاولة */
function need(k, fn, ttl) {
  var o = ST.D[k];
  if (o !== undefined && !ST.L[k] && ttl && Date.now() - (o.at || 0) > ttl) load(k, fn);
  if (o !== undefined) return o.v;
  if (ST.E[k]) return null; if (!ST.L[k]) load(k, fn); return null;
}
function load(k, fn) {
  if (ST.L[k]) return ST.L[k]; delete ST.E[k];
  return (ST.L[k] = Promise.resolve().then(fn).then(function (v) { ST.D[k] = { v: v, at: Date.now() }; }, function (e) { if (e && e.message === 'auth') return; ST.E[k] = why(e); }).then(function () { delete ST.L[k]; draw(); }));
}
function drop() { [].forEach.call(arguments, function (k) { delete ST.D[k]; delete ST.E[k]; }); }
var Q = {
  tk: function () { return need('tk', function () { return Promise.all([get('/api/desk/admin/threads?status=all'), get('/api/desk/admin/staff')]).then(function (r) { ST.cat = r[1].catalog || {}; ST.staff = r[1].staff || []; return (r[0].threads || []).filter(function (t) { return t && t.status !== 'draft'; }); }); }, 60000); },
  ct: function () { return need('ct', function () { return Promise.all([rpc('admin_contacts_list'), rpc('admin_contact_lists')]).then(function (r) { return { rows: r[0].rows || [], lists: r[1].lists || [] }; }); }); },
  imp: function () { return need('imp', function () { return rpc('admin_contacts_import_files').then(function (j) { return j.rows || []; }); }); },
  bat: function () { return need('bat', function () { return get('/admin/api/send-center/batches').then(function (j) { return j.rows || []; }); }, 30000); },
  msg: function () { return need('msg', function () { return rpc('admin_msg_list').then(function (j) { return j.rows || []; }); }); },
  set: function () { return need('set', function () { return rpc('admin_survey_settings'); }); },
  inv: function () { return need('inv', function () { return rpc('admin_survey_invites', { p: { limit: 500 } }); }); },
  kpi: function (d, t) { return need('kpi|' + d + '|' + t, function () { return rpc('admin_survey_stats', { p: { days: Number(d) || 0, tpl: t || '' } }); }); }
};
function dropCx() { Object.keys(ST.D).forEach(function (k) { if (/^(kpi|rev)\|/.test(k)) delete ST.D[k]; }); }

function ok(k) { try { return typeof X().can === 'function' ? !!X().can(k) : true; } catch (e) { return true; } }
function tabs() { return TABS.filter(function (t) { return ok(t[5]); }); }
function top() { try { window.scrollTo({ top: 0 }); } catch (e) { void e; } }
function goTab(tab, sub, view) {
  ST.view[tab] = view || ''; if (sub) ST.sub[tab] = sub; ST.modal = null;
  var t = TABS.filter(function (x) { return x[0] === tab; })[0];
  if (ST.tab === tab || !A().go) { ST.tab = tab; draw(); return; }
  ST.tab = tab; ST.hop = true; A().go('other', t[4]);
}
function open(tab, id, vt) { ST.view[tab] = id; ST.vt[tab] = vt || ''; draw(); toTabs(); }
function back(tab) { ST.view[tab] = ''; draw(); toTabs(); }
/* فتح التفاصيل يبقي التبويبات في مكانها: لا قفز إلى أعلى الصفحة إلا إن كانت التبويبات فوق الشاشة */
function toTabs() { try { var n = R.querySelector('.cmx-tabs'); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: 'start' }); } catch (e) { void e; } }

/* ════════ شاشة التأكيد والتنفيذ ════════ */
function done(t, s, bad) { ST.toast = { t: t, s: s || '', bad: !!bad }; draw(); clearTimeout(done.t); done.t = setTimeout(function () { ST.toast = null; drawOv(); }, 5000); }
function act(name, fn, okT, okS, after) {
  if (ST.busy) return; ST.busy = name; draw();
  Promise.resolve().then(fn).then(function (j) { ST.busy = ''; ST.modal = null; if (after) after(j); done(typeof okT === 'function' ? okT(j) : okT, typeof okS === 'function' ? okS(j) : okS); },
    function (e) { ST.busy = ''; if (e && e.message === 'auth') return; if (ST.modal) { ST.modal.err = why(e); draw(); } else done('لم يُنفَّذ', why(e), true); });
}
function ask(o) { ST.modal = Object.assign({ k: 'ask' }, o); drawOv(); }

/* ════════ أجزاء مشتركة ════════ */
var TN = ['teal', 'navy', 'violet', 'sky', 'saffron', 'green'];
function toneOf(s) { var h = 0; String(s || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return TN[h % TN.length]; }
function avatar(name, big) { var t = TONE[toneOf(name)]; return el('span', { class: 'cmx-av' + (big ? ' is-big' : ''), 'aria-hidden': 'true', style: 'background:linear-gradient(135deg,' + t[2] + ',' + t[3] + ');box-shadow:0 ' + (big ? 6 : 4) + 'px 0 ' + t[1] }, [String(name || '؟').trim().charAt(0) || '؟']); }
function empty(t, s, g, tone) { return el('div', { class: 'cmx-empty' }, [tile(g || 'check', tone || 'teal', 62, true), el('b', {}, [t]), s ? el('span', {}, [s]) : null]); }
function wait() { return el('div', { class: 'cmx-sk', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')]); }
function note(tone, t, s) { return el('div', { class: 'cmx-note is-' + tone, role: tone === 'bad' ? 'alert' : null }, [ic(tone === 'ok' ? 'check' : tone === 'info' ? 'bell' : 'alert', 20), el('div', {}, [el('b', {}, [t]), s ? el('span', {}, [s]) : null])]); }
function fail(k, retry) { return el('div', { class: 'cmx-empty' }, [tile('alert', 'red', 62, true), el('b', {}, ['تعذّر التحميل']), el('span', {}, [ST.E[k] || '']), btn('إعادة المحاولة', { cls: 'pri', ic: 'refresh', on: function () { drop(k); if (retry) retry(); draw(); } })]); }
function box(t, g, tone, kids, side) { return el('section', { class: 'cmx-box' }, [t ? el('header', { class: 'cmx-box-h' }, [tile(g, tone, 34), el('h2', {}, [t]), side || null]) : null].concat(kids)); }
function facts(L) { return el('div', { class: 'cmx-facts' }, L.filter(Boolean).map(function (f) { return el('div', { class: 'cmx-fact' + (f[2] === 'mail' ? ' is-w' : '') }, [tile(f[2] || 'file', f[3] || 'teal', 32), el('span', {}, [el('small', {}, [f[0]]), el('b', {}, [f[1] == null || f[1] === '' ? '—' : f[1]])])]); })); }
function sel(val, opts, on, aria) { return el('select', { class: 'cmx-sel', 'aria-label': aria || null, 'data-live-ok': '', onchange: function (e) { on(e.target.value); } }, opts.map(function (o) { return el('option', { value: o[0], selected: String(o[0]) === String(val) ? true : null }, [o[1]]); })); }
function fld(label, ctl) { return el('label', { class: 'cmx-fld' }, [el('span', {}, [label]), ctl]); }
function dateFld(label, val, on, min) { var K = null; try { K = A().kit && A().kit(); } catch (e) { K = null; }
  return el('div', { class: 'cmx-fld' }, [el('span', {}, [label]), K && K.datePick ? el('div', { class: 't2 cmx-dp' }, [K.datePick({ value: val || '', min: min || '', title: label, onChange: function (v) { on(v || ''); } })]) : el('input', { type: 'date', class: 'cmx-in', value: val || '', min: min || null, 'aria-label': label, onchange: function (e) { on(e.target.value); } })]); }
var qT = 0;
function search(val, ph, on, fk, now) { return el('label', { class: 'cmx-q' }, [ic('search', 18, 2), el('input', { type: 'search', placeholder: ph, value: val, 'aria-label': ph, autocomplete: 'off', 'data-fk': fk, oninput: function (e) { var v = e.target.value; on(v); clearTimeout(qT); qT = setTimeout(draw, now ? 0 : 280); } })]); }
var SIZES = [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']];
function bar(k, ph, extra, sorts) { var f = F(k), re = function (n) { return function (v) { f[n] = v; ST.pg[k] = 1; draw(); }; };
  return el('div', { class: 'cmx-bar' }, [search(f.q, ph, function (v) { f.q = v; ST.pg[k] = 1; }, 'q:' + k), el('div', { class: 'cmx-bar-s' }, (extra || []).filter(Boolean).map(function (x) { return sel(f[x[0]] || 'all', x[2], re(x[0]), x[1]); }).concat([sel(f.sort, sorts || [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا']], re('sort'), 'الترتيب'), sel(f.size, SIZES, re('size'), 'عدد المعروض')]))]); }
function page(k, L) {
  var f = F(k), size = f.size === 'all' ? 1e9 : Number(f.size), n = Math.max(1, Math.ceil(L.length / size)), p = Math.min(ST.pg[k] || 1, n); ST.pg[k] = p;
  return { rows: L.slice((p - 1) * size, p * size), nav: n < 2 ? null : el('nav', { class: 'cmx-pager', 'aria-label': 'الصفحات' }, [btn('السابق', { ic: 'right', disabled: p <= 1, on: function () { ST.pg[k] = p - 1; draw(); toTabs(); } }), el('span', {}, ['صفحة ' + p + ' من ' + n]), btn('التالي', { cls: 'rev', ic: 'left', disabled: p >= n, on: function () { ST.pg[k] = p + 1; draw(); toTabs(); } })]) };
}
function byDate(L, k, sort) { return L.slice().sort(function (a, b) { return String(b[k] || '').localeCompare(String(a[k] || '')) * (sort === 'old' ? -1 : 1); }); }
function subs(tab, L) { return el('div', { class: 'cmx-subs', role: 'tablist' }, L.map(function (s) { var on = ST.sub[tab] === s[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'cmx-sub' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { ST.sub[tab] = s[0]; ST.view[tab] = ''; draw(); } }, [ic(s[2], 17), el('span', {}, [s[1]]), s[3] == null ? null : el('i', {}, [num(s[3])])]); })); }
function vtabs(tab, L) { var cur = ST.vt[tab] || L[0][0]; return el('div', { class: 'cmx-vt', role: 'tablist' }, L.map(function (s) { var on = cur === s[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: on ? 'is-on' : '', 'data-live-ok': '', onclick: function () { ST.vt[tab] = s[0]; draw(); } }, [ic(s[2], 17), s[1], s[3] ? el('i', {}, [num(s[3])]) : null]); })); }
function backB(tab, t) { return el('div', { class: 'cmx-back' }, [btn(t, { ic: 'right', on: function () { back(tab); } })]); }

/* ════════ الرأس الثابت: ما ينتظرك الآن + الأقسام ════════ */
var OPEN = ['new', 'review', 'processing', 'waiting_customer', 'replied', 'waiting_other'];
function head() {
  var C = [], tk = ok('cs-tickets') ? Q.tk() : null, k = ok('cx') ? Q.kpi('0', '') : null, K = (k && k.kpi) || {}, v = function (o, n) { return o ? num(n) : '…'; };
  if (ok('cs-tickets')) { var T = tk || [];
    C.push(['تذاكر جديدة', v(tk, T.filter(function (t) { return t.status === 'new'; }).length), 'ticket', 'sky', function () { F('tk').asg = 'all'; F('tk').kind = 'all'; F('tk').q = ''; goTab('tk', 'new'); }],
      ['بلا مسؤول', v(tk, T.filter(function (t) { return OPEN.indexOf(t.status) >= 0 && !t.assignee_id; }).length), 'userx', 'red', function () { F('tk').asg = '-'; F('tk').kind = 'all'; F('tk').q = ''; goTab('tk', 'open'); }]); }
  if (ok('cx')) C.push(['تقييمات للمراجعة', v(k, K.pending), 'star', 'saffron', function () { F('rev').f = 'new'; F('rev').q = ''; F('rev').tpl = 'all'; goTab('cx', 'rev'); }],
    ['تقييمات للمتابعة', v(k, K.low), 'flag', 'violet', function () { F('rev').f = 'low'; F('rev').q = ''; F('rev').tpl = 'all'; goTab('cx', 'rev'); }]);
  return [el('section', { class: 'cmx-hero', 'aria-label': 'ينتظر إجراءك الآن' }, [
      el('div', { class: 'cmx-hero-h' }, [el('span', { class: 'cmx-live' }, [el('i'), 'ينتظر إجراءك الآن']), el('span', { class: 'cmx-hero-a' }, [btn('', { cls: 'glass ic', ic: 'refresh', aria: 'تحديث البيانات', title: 'تحديث البيانات', on: refresh }), btn('الإعدادات', { cls: 'glass', ic: 'gear', on: function () { ST.modal = { k: 'set' }; drawOv(); } })])]),
      el('div', { class: 'cmx-hero-g is-' + C.length }, C.map(function (c) { return el('button', { type: 'button', class: 'cmx-hc' + (c[1] === '0' ? ' is-zero' : ''), 'data-live-ok': '', onclick: c[4] }, [tile(c[2], c[3], 52, true), el('span', {}, [el('b', {}, [c[1]]), el('small', {}, [c[0]])])]); }))]),
    el('nav', { class: 'cmx-tabs is-' + tabs().length, 'aria-label': 'أقسام مركز التواصل' }, tabs().map(function (t) { var on = ST.tab === t[0]; return el('button', { type: 'button', class: 'cmx-tab' + (on ? ' is-on' : ''), 'aria-current': on ? 'page' : null, 'data-live-ok': '', onclick: function () { goTab(t[0]); } }, [tile(t[2], t[3], 38, on), el('span', {}, [t[0] === 'tk' ? ['التذاكر', el('i', {}, [' والمراسلات'])] : t[1]])]); }))];
}
function refresh() { ST.D = {}; ST.E = {}; PAY = {}; REQ = {}; ST.TH = {}; ST.BI = {}; ST.RA = null; draw(); }

/* ════════════════ 1) الإرسال ════════════════ */
var GRP = [['clients', 'كل العملاء النشطين', 'users', 'teal'], ['launched', 'العملاء المدشَّنون', 'rocket', 'violet'], ['contracts', 'عملاء لديهم عقود', 'hand', 'green'], ['new_prelaunch', 'جدد قبل التدشين', 'user', 'sky'], ['mig', 'كل المرحّلين', 'layers', 'navy'], ['mig_never', 'مرحّلون لم يدخلوا', 'lock', 'slate'], ['mig_pending', 'مرحّلون لم يُدشَّنوا', 'clock', 'saffron'], ['staff', 'الموظفون', 'bag', 'navy']];
var CHS = { whatsapp: ['واتساب', 'chat', 'green'], email: ['البريد', 'mail', 'sky'], push: ['إشعار الجوال والويب', 'bell', 'saffron'], inbox: ['داخل المنصة', 'tray', 'navy'] };
var SECI = { 8: ['file', 'violet'], 9: ['star', 'saffron'], 10: ['user', 'teal'], 11: ['rocket', 'violet'], 12: ['shield', 'green'], 13: ['edit', 'sky'], 14: ['clip', 'navy'], 15: ['head', 'sky'], 16: ['mega', 'red'], 18: ['chat', 'teal'], 19: ['bag', 'saffron'] };
var AUTO = ['name', 'ref', 'phone', 'email', 'link'], PAYV = ['amount', 'payment', 'contract', 'due', 'days', 'paid', 'remaining'], PAYN = ['payment', 'contract', 'days', 'paid', 'remaining'];
var LB = { l1: 'السطر 1', l2: 'السطر 2', l3: 'السطر 3', l4: 'السطر 4', due: 'الموعد', note: 'الملاحظة', product: 'المنتج أو الخدمة', req: 'رقم الطلب', service: 'الخدمة', bank: 'البنك', amount: 'المبلغ', method: 'طريقة السداد', prev: 'المهلة السابقة' };
var REQK = ['sr_received', 'sr_approved', 'sr_rejected', 'req_fix', 'req_offer', 'req_done', 'req_declined', 'req_expired', 'req_cancelled', 'req_preparing', 'req_shipped', 'req_transit', 'req_pickup', 'req_delivered'];
var SVK = { rate_pay: 'pay', rate_launch: 'launch' };
var UUID = { 'a4980000-0498-4498-8498-000000000498': 'cat:acct_ready', 'a5100000-0510-4510-8510-000000000001': 'cat:launch_films' };
function secName(n) { return (X().sec || {})[n] || 'القسم ' + n; }
function vars(r) { return ([r.title, r.status, r.l1, r.l2, r.l3, r.l4, r.btn_path].join(' ').match(/\{([a-z0-9_]+)\}/g) || []).map(function (x) { return x.slice(1, -1); }).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
/* القوالب المعتمدة للعملاء من الفهرس نفسه — ما عدا الأقسام المالية (1–7) فمكانها «التحصيل» */
function cat() {
  var M = Q.msg(), S = Q.set(); if (!M || !S) return null; if (ST.CAT && ST.CAT.m === M && ST.CAT.s === S) return ST.CAT.v;
  var sv = (S.templates || []).filter(function (t) { return t && t.active; }), used = {}, L = [];
  M.filter(function (r) { var n = Number(r.sec); return r && r.state === 'approved' && r.audience === 'client' && !(n >= 1 && n <= 7); })
    .sort(function (a, b) { return Number(a.sec) - Number(b.sec) || String(a.code).localeCompare(String(b.code), 'en', { numeric: true }); }).forEach(function (r) {
      var src = String(r.src || '').trim(), sk = /^survey:/.test(src) ? src.slice(7).split(/\s/)[0] : (SVK[r.key] || '');
      if (sk) { var s = sv.filter(function (t) { return t.key === sk; })[0]; if (s && used[sk]) return; if (s) used[sk] = 1; L.push({ id: (s ? 'sv:' : 'off:') + sk, kind: s ? 'survey' : 'off', key: sk, code: r.code, sec: 9, name: r.title, sub: s ? 'استبانة' : 'الاستبانة موقوفة', T: s }); return; }
      var V = vars(r), k = r.key, pay = V.some(function (x) { return PAYN.indexOf(x) >= 0; }), rq = REQK.indexOf(k) >= 0;
      var rest = V.filter(function (x) { return AUTO.indexOf(x) < 0 && !(pay && PAYV.indexOf(x) >= 0) && !(rq && ['product', 'req', 'service', 'link', 'valid'].indexOf(x) >= 0); });
      var f = rest.filter(function (x) { return LB.hasOwnProperty(x); }), bad = rest.filter(function (x) { return !LB.hasOwnProperty(x); }).concat(k === 'film' ? ['الفيلم'] : []);
      L.push({ id: 'cat:' + k, kind: 'cat', key: k, code: r.code, sec: Number(r.sec), name: r.title, pay: pay, reqk: rq, fields: f, bad: bad, attach: /^pdf_/.test(String(r.attach || '')), sub: bad.length ? 'يُرسل تلقائيًا عند حدثه' : rq ? 'مرتبط بطلب العميل' : pay ? 'مرتبط بعقد ودفعة' : f.length ? 'تكمل بياناته' : 'جاهز للإرسال' });
    });
  sv.forEach(function (t) { if (!used[t.key]) L.push({ id: 'sv:' + t.key, kind: 'survey', key: t.key, code: '', sec: 9, name: t.name, sub: 'استبانة', T: t }); });
  ST.CAT = { m: M, s: S, v: L }; return L;
}
function tpl() { if (UUID[SN.tpl]) SN.tpl = UUID[SN.tpl]; if (!SN.tpl) return null; return (cat() || []).filter(function (t) { return t.id === SN.tpl; })[0] || null; }
function ctGroups() {
  var c = Q.ct(); if (!c) return []; var A0 = c.rows.filter(function (x) { return !x.archived; }), role = function (r) { return function (x) { return (x.roles || []).indexOf(r) >= 0; }; };
  return [['ct:fav', 'المفضلة', 'star', 'saffron', function (x) { return x.favorite; }], ['ct:marketer', 'المسوّقون', 'mega', 'red', role('marketer')], ['ct:investor', 'المستثمرون', 'trend', 'green', role('investor')]]
    .concat(c.lists.map(function (l) { return ['ct:L:' + l.id, l.name, 'list', 'violet', function (x) { return (l.members || []).indexOf(x.id) >= 0; }]; }))
    .map(function (g) { var ids = []; A0.filter(g[4]).forEach(function (x) { if (x.user_id && ids.indexOf(x.user_id) < 0) ids.push(x.user_id); }); return { k: g[0], t: g[1], g: g[2], c: g[3], ids: ids }; });
}
function audIds() { var x = SN.ids.slice(); if (SN.mode === 'grp' && /^ct:/.test(SN.grp)) { var g = ctGroups().filter(function (y) { return y.k === SN.grp; })[0]; if (g) x = x.concat(g.ids); } return x.filter(function (v, i) { return x.indexOf(v) === i; }); }
function audGrp() { return SN.mode === 'grp' && SN.grp && !/^ct:/.test(SN.grp) ? [SN.grp] : []; }
function audLoad() {
  var k = JSON.stringify([audGrp(), audIds(), SN.ex]); if (SN.pk === k || SN.pb) return; SN.pb = true; var S0 = SN;
  rpc('admin_send_audience_preview', { p_groups: audGrp(), p_ids: audIds(), p_exclude: SN.ex, p_q: null }).then(function (j) { S0.P = j; S0.perr = ''; }, function (e) { S0.P = null; S0.perr = why(e); }).then(function () { S0.pk = k; S0.pb = false; draw(); });
}
function people() { var ids = SN.ids.filter(function (i) { return !PD[i] || PD[i].wa === undefined || PD[i].off === undefined; }); if (!ids.length || SN.pp) return; SN.pp = true; var S0 = SN;
  post('/admin/api/send-center/people', { ids: ids }).then(function (j) { (j.rows || []).forEach(function (r) { PD[r.id] = r; }); }, function () { ids.forEach(function (i) { PD[i] = Object.assign({ name: S0.nm[i], off: {} }, PD[i] || {}); if (PD[i].off === undefined) PD[i].off = {}; }); }).then(function () { ids.forEach(function (i) { PD[i] = PD[i] || { id: i, name: S0.nm[i], off: {} }; }); S0.pp = false; draw(); }); }
function find(v) { SN.q = v; clearTimeout(find.t); var S0 = SN, q = String(v || '').trim(); if (q.length < 2) { SN.hits = null; return; }
  find.t = setTimeout(function () { get('/admin/api/send-center/people?q=' + encodeURIComponent(q)).then(function (j) { if (S0.q.trim() === q) S0.hits = j.rows || []; }, function () { S0.hits = []; }).then(draw); }, 320); }
function audChanged() { SN.V = null; SN.vk = ''; SN.err = ''; }
function pick(h) { var i = SN.ids.indexOf(h.id); if (i >= 0) { SN.ids.splice(i, 1); Object.keys(SN.items).forEach(function (k) { if (SN.items[k].user_id === h.id) delete SN.items[k]; }); if (SN.rq && SN.rq.user_id === h.id) SN.rq = null; } else { SN.ids.push(h.id); SN.nm[h.id] = h.name; PD[h.id] = Object.assign({}, h, PD[h.id] || {}); SN.ex = SN.ex.filter(function (x) { return x !== h.id; }); } audChanged(); draw(); }
function items() { return Object.keys(SN.items).map(function (k) { return SN.items[k]; }).filter(function (it) { return SN.mode === 'pick' && SN.ids.indexOf(it.user_id) >= 0; }); }
function chans(T) { var L = ['whatsapp', 'email', 'push'].filter(function (c) { return SN.chs.indexOf(c) >= 0; }); return T && T.kind === 'survey' ? L.filter(function (c) { return c !== 'push'; }) : L; }
function cvars(T) { return T && T.reqk && SN.rq ? Object.assign({}, SN.cv, { product: SN.rq.product, req: SN.rq.no, service: SN.rq.product }) : SN.cv; }
function count() { return SN.P && (audGrp().length || audIds().length) ? Number(SN.P.count) || 0 : 0; }
/* ما ينقص كل خطوة — نص قصير واحد يظهر على الزر */
function miss(n) {
  var T = tpl(); if (n === 1) return count() ? '' : SN.pb ? 'جارٍ تحديد المستلمين…' : SN.mode === 'pick' ? 'اختر الأشخاص' : 'اختر الفئة';
  if (n === 2) { if (!T) return 'اختر الرسالة'; if (T.kind === 'off') return 'الاستبانة موقوفة'; if (T.kind === 'cat') { if (T.bad.length) return 'هذا القالب يُرسل تلقائيًا فقط'; if ((T.pay || T.reqk) && SN.mode !== 'pick') return 'اختر أشخاصًا محددين'; if (T.pay && !items().length) return 'اختر الدفعة'; if (T.pay && items().length > 100) return 'الحد 100 رسالة في المرة'; if (T.reqk && !(SN.rq && SN.ids.indexOf(SN.rq.user_id) >= 0)) return 'اختر الطلب'; if (T.fields.some(function (k) { return !String(SN.cv[k] || '').trim(); })) return 'أكمل بيانات الرسالة'; } return ''; }
  if (n === 3) return T && T.kind === 'survey' && !chans(T).length ? 'اختر واتساب أو البريد' : '';
  return miss(1) || miss(2) || miss(3);
}
function step(n) { SN.step = n; draw(); try { var x = R.querySelector('.cmx-st.is-open'); if (x) { var r = x.getBoundingClientRect(); if (r.top < 60 || r.top > window.innerHeight * .6) x.scrollIntoView({ block: 'start', behavior: 'smooth' }); } } catch (e) { void e; } }

function sendNew() {
  if (SN.res) return sendDone();
  audLoad(); if (SN.ids.length) people();
  var T = tpl(), n = count();
  var sum1 = n ? (SN.mode === 'pick' ? SN.ids.slice(0, 2).map(function (i) { return (PD[i] && PD[i].name) || SN.nm[i] || '—'; }).join('، ') + (SN.ids.length > 2 ? ' و' + num(SN.ids.length - 2) + ' غيرهم' : '') : (GRP.concat(ctGroups().map(function (g) { return [g.k, g.t]; })).filter(function (g) { return g[0] === SN.grp; })[0] || ['', ''])[1]) + ' · ' + W(n, 'مستلم واحد', 'مستلمان', 'مستلمين', 'مستلمًا') : '';
  var sum2 = T ? (T.code ? T.code + ' · ' : '') + T.name : '';
  var sum3 = chans(T).concat(['inbox']).map(function (c) { return CHS[c][0]; }).join(' · ');
  var S = [[1, 'لمن؟', 'users', 'teal', sum1, stWho], [2, 'ماذا تقول؟', 'chat', 'violet', sum2, stWhat], [3, 'كيف تصل؟', 'send', 'saffron', sum3, stHow]];
  return [el('div', { class: 'cmx-send' }, [
    el('div', { class: 'cmx-steps' }, S.map(function (s) { var on = SN.step === s[0], good = !miss(s[0]) && (s[0] < 3 || (!miss(1) && !miss(2))), can = s[0] === 1 || !miss(s[0] - 1) && (s[0] < 3 || !miss(1));
      return el('section', { class: 'cmx-st' + (on ? ' is-open' : '') + (good ? ' is-ok' : '') }, [
        el('button', { type: 'button', class: 'cmx-st-h', 'aria-expanded': on ? 'true' : 'false', disabled: can ? null : true, 'data-live-ok': '', onclick: function () { step(on ? 0 : s[0]); } }, [tile(s[2], can ? s[3] : 'slate', 42, on), el('span', { class: 'cmx-st-t' }, [el('b', {}, [s[1]]), !on && good && s[4] ? el('small', {}, [s[4]]) : null]), good ? el('i', { class: 'cmx-okm' }, [ic('check', 14, 3.4)]) : el('i', { class: 'cmx-stn' }, [String(s[0])])]),
        on ? el('div', { class: 'cmx-st-b' }, s[5](T).concat([s[0] < 3 ? el('div', { class: 'cmx-st-f' }, [btn(miss(s[0]) || 'التالي', { cls: 'pri big rev', ic: miss(s[0]) ? null : 'left', disabled: !!miss(s[0]), on: function () { step(s[0] + 1); } })]) : null])) : null]); })),
    sendSide(T, n)])];
}
function gCard(k, t, g, c, n) { var on = SN.grp === k; return el('button', { type: 'button', class: 'cmx-g' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { SN.grp = on ? '' : k; SN.ex = []; audChanged(); draw(); } }, [tile(g, c, 40, on), el('span', {}, [el('b', {}, [t]), el('small', {}, [n == null ? '…' : num(n)])]), on ? el('i', { class: 'cmx-okm' }, [ic('check', 13, 3.4)]) : null]); }
function stWho() {
  var G = (SN.P && SN.P.groups) || {}, rows = (SN.P && SN.P.rows) || [];
  var seg = el('div', { class: 'cmx-seg is-2', role: 'group' }, [['grp', 'فئة كاملة', 'users'], ['pick', 'أشخاص محددون', 'user']].map(function (m) { var on = SN.mode === m[0]; return el('button', { type: 'button', class: on ? 'is-on' : '', 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (on) return; SN.mode = m[0]; SN.ex = []; SN.items = {}; SN.rq = null; if (m[0] === 'pick') SN.grp = ''; else SN.ids = []; audChanged(); draw(); } }, [ic(m[2], 18), m[1]]); }));
  var out = [seg];
  if (SN.mode === 'grp') {
    out.push(el('div', { class: 'cmx-gg' }, GRP.map(function (g) { return gCard(g[0], g[1], g[2], g[3], G[g[0]]); }).concat(ctGroups().map(function (g) { return gCard(g.k, g.t, g.g, g.c, g.ids.length); }))));
    if (count() || SN.ex.length) out.push(el('details', { class: 'cmx-ex', open: SN.exo ? true : null, ontoggle: function (e) { SN.exo = e.target.open; } }, [el('summary', {}, [ic('users', 17), 'المستلمون واستبعاد من تريد', SN.ex.length ? pill('مستبعد ' + num(SN.ex.length), 'red') : null]),
      el('div', { class: 'cmx-exl' }, rows.slice(0, 200).map(function (r) { return el('div', { class: 'cmx-pr' }, [avatar(r.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [r.name || '—']), el('small', {}, [ltr(r.tera_id || '')])]), btn('استبعاد', { cls: 'sm', on: function () { SN.ex.push(r.id); audChanged(); draw(); } })]); }).concat([SN.ex.length ? btn('إعادة المستبعدين', { cls: 'sm', ic: 'repeat', on: function () { SN.ex = []; audChanged(); draw(); } }) : null, count() > 200 ? el('small', { class: 'cmx-mute' }, ['يظهر أول 200.']) : null]))]));
  } else {
    var hits = (SN.hits || []).filter(function (h) { return SN.ids.indexOf(h.id) < 0; });
    out.push(el('label', { class: 'cmx-q is-lg' }, [ic('search', 20, 2), el('input', { type: 'search', placeholder: 'الاسم أو رقم تيرا أو الجوال أو البريد', value: SN.q, 'aria-label': 'ابحث عن شخص', autocomplete: 'off', 'data-fk': 'q:who', oninput: function (e) { find(e.target.value); } })]));
    if (SN.hits) out.push(hits.length ? el('div', { class: 'cmx-ppl' }, hits.map(function (h) { return el('button', { type: 'button', class: 'cmx-pr is-btn', 'data-live-ok': '', onclick: function () { pick(h); } }, [avatar(h.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [h.name || '—']), el('small', {}, [ltr(h.tera_id || ''), h.type === 'staff' ? ' · موظف' : ''])]), el('i', { class: 'cmx-plus' }, [ic('plus', 16, 3)])]); })) : el('p', { class: 'cmx-mute' }, ['لا نتائج جديدة بهذا البحث.']));
    if (SN.ids.length) out.push(el('div', { class: 'cmx-lbl' }, ['المختارون ', el('i', {}, [num(SN.ids.length)])]), el('div', { class: 'cmx-ppl' }, SN.ids.map(function (id) { var p = PD[id] || { id: id, name: SN.nm[id] }, off = p.off || {};
      return el('div', { class: 'cmx-pr is-on' }, [avatar(p.name || SN.nm[id]), el('span', { class: 'cmx-nm' }, [el('b', {}, [p.name || SN.nm[id] || '—']), el('span', { class: 'cmx-chm' }, [['whatsapp', p.wa, off.whatsapp], ['email', p.mail, off.email], ['push', p.push, off.push]].map(function (c) { return el('i', { class: c[1] && !c[2] ? 'is-ok' : 'is-no', title: CHS[c[0]][0] + (c[2] ? ' — أوقفه العميل' : c[1] ? ' — متاح' : c[1] == null ? ' — غير معروف' : ' — غير متاح') }, [ic(CHS[c[0]][1], 14)]); }))]), btn('', { cls: 'ic sm', ic: 'x', aria: 'إزالة ' + (p.name || ''), on: function () { pick(p.id ? p : { id: id }); } })]); })));
  }
  if (SN.perr) out.push(note('bad', 'تعذّر تحديد المستلمين', SN.perr));
  else if (count()) out.push(el('div', { class: 'cmx-tot' }, [[num(count()), 'مستلم', 'users'], [num(SN.P.email_n), 'لهم بريد', 'mail'], [num(SN.P.phone_n), 'لهم جوال', 'phone']].map(function (x) { return el('span', {}, [ic(x[2], 17), el('b', {}, [x[0]]), x[1]]); })));
  return out;
}
function setTpl(id) { SN.tpl = id; SN.cv = {}; SN.items = {}; SN.rq = null; SN.tq = ''; audChanged(); draw(); }
function stWhat(T) {
  var L = cat(); if (!L) return [ST.E.msg ? fail('msg') : ST.E.set ? fail('set') : wait()];
  if (T) return [el('div', { class: 'cmx-tcur' }, [tile((SECI[T.sec] || ['chat'])[0], (SECI[T.sec] || ['', 'teal'])[1], 46, true), el('span', { class: 'cmx-nm' }, [el('small', {}, [secName(T.sec)]), el('b', {}, [T.name])]), btn('تغيير', { cls: 'sm', ic: 'repeat', on: function () { SN.sec = String(T.sec); setTpl(''); } })])].concat(tplNeeds(T));
  var secs = []; L.forEach(function (t) { if (secs.indexOf(t.sec) < 0) secs.push(t.sec); });
  var q = norm(SN.tq), show = L.filter(function (t) { return q ? norm(t.code + ' ' + t.name + ' ' + secName(t.sec)).indexOf(q) >= 0 : String(t.sec) === SN.sec; });
  return [search(SN.tq, 'ابحث باسم الرسالة أو رقمها', function (v) { SN.tq = v; }, 'q:tpl'),
    q ? null : el('div', { class: 'cmx-secs' }, secs.map(function (s) { var on = String(s) === SN.sec, i = SECI[s] || ['chat', 'teal']; return el('button', { type: 'button', class: 'cmx-sec' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { SN.sec = on ? '' : String(s); draw(); } }, [tile(i[0], i[1], 34, on), el('b', {}, [secName(s)]), el('i', {}, [num(L.filter(function (t) { return t.sec === s; }).length)])]); })),
    show.length ? el('div', { class: 'cmx-tl' }, show.map(function (t) { var no = t.kind === 'off' || (t.bad && t.bad.length); return el('button', { type: 'button', class: 'cmx-t' + (no ? ' is-off' : ''), disabled: no ? true : null, 'data-live-ok': '', onclick: function () { setTpl(t.id); } }, [t.code ? el('i', {}, [t.code]) : null, el('span', {}, [el('b', {}, [t.name]), el('small', {}, [t.sub])]), t.attach ? ic('clip', 16) : null]); })) : q ? el('p', { class: 'cmx-mute' }, ['لا رسالة بهذا الاسم أو الرقم.']) : null,
    ok('fin') ? el('button', { type: 'button', class: 'cmx-lnk', 'data-live-ok': '', onclick: function () { A().go('other', 'fin-send'); } }, [ic('bag', 16), 'رسائل الدفعات والسداد في «التحصيل»', ic('left', 14)]) : null];
}
function tplNeeds(T) {
  if (T.kind !== 'cat') return []; var out = [];
  if ((T.pay || T.reqk) && SN.mode !== 'pick') return [note('warn', T.reqk ? 'هذه الرسالة مرتبطة بطلب' : 'هذه الرسالة مرتبطة بدفعة', 'ارجع إلى «لمن؟» واختر «أشخاص محددون».')];
  if (T.reqk) SN.ids.forEach(function (u) { var D = REQ[u]; if (!D) { REQ[u] = { b: 1 }; get('/admin/api/send-center/reqs?user=' + encodeURIComponent(u)).then(function (j) { REQ[u] = { rows: j.rows || [] }; }, function (e) { REQ[u] = { rows: [], err: why(e) }; }).then(draw); }
    out.push(uBox(u, !D || D.b ? wait() : (function (L) { return L.length ? el('div', { class: 'cmx-its' }, L.map(function (r) { var on = SN.rq && SN.rq.id === r.id && SN.rq.src === r.src; return itm(on, r.product || 'طلب', ltr(r.no || '—'), pill(r.state_t || '—', 'sky'), function () { SN.rq = on ? null : { user_id: u, src: r.src, id: r.id, no: r.no, product: r.product }; audChanged(); draw(); }); })) : el('p', { class: 'cmx-mute' }, [D.err || (T.key === 'req_offer' ? 'لا عرض بانتظار موافقته.' : 'لا طلبات لهذا العميل.')]); })(D.rows.filter(function (r) { return T.key !== 'req_offer' || r.offer; })))); });
  if (T.pay) SN.ids.forEach(function (u) { var D = PAY[u]; if (!D) { PAY[u] = { b: 1 }; get('/admin/api/send-center/pays?user=' + encodeURIComponent(u)).then(function (j) { PAY[u] = { rows: j.rows || [] }; }, function (e) { PAY[u] = { rows: [], err: why(e) }; }).then(draw); }
    out.push(uBox(u, !D || D.b ? wait() : payList(u, D))); });
  if (T.fields.length) out.push(el('div', { class: 'cmx-form' }, T.fields.map(function (k) { return fld(LB[k], el(/^(note|l\d)$/.test(k) ? 'textarea' : 'input', { class: 'cmx-in', rows: '2', value: SN.cv[k] || '', 'data-fk': 'cv:' + k, placeholder: LB[k], oninput: function (e) { SN.cv[k] = e.target.value; clearTimeout(qT); qT = setTimeout(function () { SN.vk = ''; draw(); }, 600); } }, [])); })));
  if (T.attach) out.push(note('info', 'يصل معها مستند PDF', ''));
  return out;
}
function uBox(u, body) { return el('div', { class: 'cmx-ub' }, [el('div', { class: 'cmx-ub-h' }, [avatar((PD[u] && PD[u].name) || SN.nm[u]), el('b', {}, [(PD[u] && PD[u].name) || SN.nm[u] || '—'])]), body]); }
function itm(on, t, s, end, f) { return el('button', { type: 'button', class: 'cmx-it' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: f }, [el('i', { class: 'cmx-ck' }, [on ? ic('check', 13, 3.6) : null]), el('span', { class: 'cmx-nm' }, [el('b', {}, [t]), el('small', {}, [s])]), end]); }
function payList(u, D) {
  var L = D.rows.filter(function (p) { return !p.paid && !p.closed; }).sort(function (a, b) { return String(a.due || '9').localeCompare(String(b.due || '9')); }), t0 = Date.parse(day(Date.now())), dd = function (p) { return Math.round((Date.parse(String(p.due).slice(0, 10)) - t0) / 864e5); };
  if (!L.length) return el('p', { class: 'cmx-mute' }, [D.err || 'لا دفعات غير مسدّدة في عقود قائمة.']);
  var near = L.filter(function (p) { return !(dd(p) > 30); }), far = L.filter(function (p) { return dd(p) > 30; }), sh = SN.more[u] ? near.concat(far) : near;
  return el('div', { class: 'cmx-its' }, sh.map(function (p) { var k = 'p:' + p.pid, on = !!SN.items[k], d = dd(p); return itm(on, 'الدفعة ' + p.seq + ' من ' + p.n + ' · ' + sar(p.left), ['العقد ', ltr(p.contract || '—'), ' · ', ltr(day(p.due))], pill(d < 0 ? 'متأخرة ' + W(-d, 'يومًا', 'يومين', 'أيام', 'يومًا') : d === 0 ? 'تستحق اليوم' : 'بعد ' + W(d, 'يوم', 'يومين', 'أيام', 'يومًا'), d < 0 ? 'red' : d <= 7 ? 'saffron' : 'sky'), function () { if (on) delete SN.items[k]; else SN.items[k] = { user_id: u, pid: p.pid }; audChanged(); draw(); }); })
    .concat([far.length ? btn(SN.more[u] ? 'إخفاء الدفعات اللاحقة' : 'الدفعات اللاحقة (' + num(far.length) + ')', { cls: 'sm', ic: SN.more[u] ? 'up' : 'down', on: function () { SN.more[u] = !SN.more[u]; draw(); } }) : null]));
}
function stHow(T) {
  return [el('div', { class: 'cmx-ch' }, ['whatsapp', 'email', 'push'].map(function (c) { var no = c === 'push' && T && T.kind === 'survey', on = !no && SN.chs.indexOf(c) >= 0; return el('button', { type: 'button', role: 'switch', class: 'cmx-chc' + (on ? ' is-on' : ''), 'aria-checked': on ? 'true' : 'false', disabled: no ? true : null, 'data-live-ok': '', onclick: function () { SN.chs = on ? SN.chs.filter(function (x) { return x !== c; }) : SN.chs.concat([c]); if (on && SN.pv === c) SN.pv = chans(T)[0] || 'inbox'; else if (!on) SN.pv = c; draw(); } }, [tile(CHS[c][1], on ? CHS[c][2] : 'slate', 50, on), el('b', {}, [CHS[c][0]]), no ? el('small', {}, ['لا يحمل الاستبانة']) : el('span', { class: 'cmx-sw' }, [el('i')])]); })
    .concat([el('div', { class: 'cmx-chc is-on is-fix' }, [tile('tray', 'navy', 50, true), el('b', {}, ['داخل المنصة']), el('small', {}, ['نسخة دائمة'])])]))];
}
/* المعاينة: جوال حيّ بجانب الخطوات — من الخادم نفسه الذي يرسل */
function sendSide(T, n) {
  var tb = chans(T).concat(T && T.kind === 'survey' ? [] : ['inbox']); if (tb.indexOf(SN.pv) < 0) SN.pv = tb[0] || 'inbox';
  var m = miss(4), msgs = T && T.pay ? items().length : n;
  return el('aside', { class: 'cmx-side' }, [
    el('div', { class: 'cmx-ph-t', role: 'tablist', 'aria-label': 'المعاينة' }, tb.map(function (c) { var on = SN.pv === c; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: on ? 'is-on' : '', title: CHS[c][0], 'aria-label': 'معاينة ' + CHS[c][0], 'data-live-ok': '', onclick: function () { SN.pv = c; draw(); } }, [ic(CHS[c][1], 19), el('span', {}, [c === 'push' ? 'الإشعار' : CHS[c][0]])]); })),
    phone(T), SN.err ? note('bad', 'لم يُرسل', SN.err) : null,
    el('div', { class: 'cmx-go' }, [btn(m || 'إرسال ' + (T.pay || T.reqk ? W(T.pay ? msgs : 1, 'رسالة واحدة', 'رسالتين', 'رسائل', 'رسالة') : 'إلى ' + W(n, 'مستلم واحد', 'مستلمين', 'مستلمين', 'مستلمًا')), { cls: 'send', ic: m ? null : 'send', disabled: !!m || !!ST.busy, on: function () { SN.err = ''; ST.modal = { k: 'send' }; drawOv(); } })])]);
}
function pvUser() { var it = items()[0]; return (it && it.user_id) || (SN.rq && SN.rq.user_id) || SN.ids[0] || (SN.P && count() && SN.P.rows && SN.P.rows[0] && SN.P.rows[0].id) || ''; }
function pvLoad(T) {
  var u = pvUser(), it = T.pay ? items()[0] : null, k = JSON.stringify([T.id, u, cvars(T), it]); if (SN.vk === k || SN.vb) return; SN.vb = true; var S0 = SN;
  X().post('/admin/api/send-center/preview', { tpl_id: T.id, user_id: u || null, vars: cvars(T), items: it ? [it] : undefined }).then(function (j) { S0.V = j && j.ok ? j : null; S0.verr = j && j.ok ? '' : (j && j.message) || 'تعذّرت المعاينة.'; }, function (e) { S0.V = null; S0.verr = why(e); }).then(function () { S0.vb = false; S0.vk = k; draw(); });
}
function rich(t) { return String(t || '').split('\n').map(function (ln) { return el('p', {}, ln.split(/\*([^*\n]+)\*/).map(function (p, j) { return j % 2 ? el('b', {}, [p]) : p; })); }); }
function svFill(t) { var n = (PD[pvUser()] || {}).name || (SN.P && SN.P.rows && SN.P.rows[0] && SN.P.rows[0].name) || 'اسم العميل', s = ((Q.set() || {}).settings || {}).team_title || ''; return String(t || '').replace(/\{name\}/g, n).replace(/\{first\}/g, String(n).split(' ')[0]).replace(/\{service\}/g, 'خدمتك').replace(/\{link\}/g, 'رابط الاستبانة').replace(/\{team\}/g, s); }
function wa(m) { return el('div', { class: 'cmx-wa' }, [el('div', { class: 'cmx-wa-m' }, [m.img ? el('img', { src: m.img, alt: '', loading: 'lazy', onerror: function (e) { e.target.remove(); } }) : null, el('div', { class: 'cmx-wa-x' }, rich(m.text)), m.foot ? el('small', {}, [m.foot]) : null, el('time', {}, [tm(Date.now())])]), (m.buttons || []).slice(0, 3).map(function (b) { return el('div', { class: 'cmx-wa-b' }, [b]); })]); }
function screen(c, V) {
  if (c === 'whatsapp') return V.whatsapp && !V.whatsapp.error && V.whatsapp.first ? [wa(V.whatsapp.first)].concat((V.whatsapp.after || []).map(wa)) : [note('warn', 'لا معاينة لواتساب', (V.whatsapp && V.whatsapp.error) || '')];
  if (c === 'email') return V.email && V.email.html ? [el('div', { class: 'cmx-ml-s' }, [V.email.subject || '']), el('iframe', { class: 'cmx-ml', title: 'معاينة البريد', sandbox: 'allow-same-origin', srcdoc: V.email.html })] : V.email && V.email.text ? [el('div', { class: 'cmx-ml-s' }, [V.email.subject || '']), el('div', { class: 'cmx-ml-x' }, rich(V.email.text))] : [note('warn', 'لا معاينة للبريد', (V.email && V.email.error) || '')];
  var N = (c === 'push' ? V.push : V.inbox) || {};
  return [el('div', { class: 'cmx-lock' + (c === 'push' ? '' : ' is-in') }, [c === 'push' ? el('div', { class: 'cmx-lock-c' }, [el('b', {}, [tm(Date.now()).replace(/ .*/, '')]), el('small', {}, [new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' })])]) : el('div', { class: 'cmx-in-h' }, ['الإشعارات']),
    el('div', { class: 'cmx-psh' }, [tile(c === 'push' ? 'bell' : 'tray', 'teal', 32), el('div', {}, [el('b', {}, [N.title || '—'])].concat(rich(N.text || N.body || '')))])])];
}
function phone(T) {
  var in1;
  if (!T) in1 = [el('div', { class: 'cmx-ph-e' }, [tile('chat', 'slate', 66, true), el('b', {}, ['معاينة حيّة']), el('span', {}, ['تظهر عند اختيار الرسالة'])])];
  else if (T.kind === 'survey') { var b = svFill(T.T.wa_body || T.T.email_body); in1 = screen(SN.pv, { whatsapp: { first: { text: b, buttons: ['ابدأ الاستبانة'] } }, email: { subject: svFill(T.T.email_subject || T.T.name), text: svFill(T.T.email_body || b).replace(/\*/g, '') } }); }
  else if (T.kind === 'off') in1 = [note('warn', 'الاستبانة موقوفة', '')];
  else { pvLoad(T); in1 = SN.V ? screen(SN.pv, SN.V) : SN.verr && !SN.vb ? [note('bad', 'تعذّرت المعاينة', SN.verr)] : [wait()]; }
  return el('div', { class: 'cmx-ph is-' + (T ? SN.pv : 'none') + (SN.vb ? ' is-busy' : '') }, [el('div', { class: 'cmx-ph-n' }), T && SN.pv === 'whatsapp' ? el('div', { class: 'cmx-ph-bar' }, [el('span', {}, ['ت']), el('b', {}, ['منصة تيرا']), ic('shield', 15)]) : null, el('div', { class: 'cmx-ph-s' }, in1)]);
}
function doSend() {
  var T = tpl(), C = chans(T), S0 = SN; if (ST.busy || miss(4)) return; ST.busy = 'send'; drawOv();
  var p = T.kind === 'survey' ? rpc('admin_survey_send', { p: { template: T.key, channels: C, users: S0.P.ids || [] } }).then(function (j) { return { sv: true, n: j.created || 0, skip: j.skipped || 0 }; })
    : T.reqk && T.key === 'req_offer' ? (S0.rq.src !== 'crq' ? Promise.reject(new Error('العرض يُرسل لطلبات العقود وحدها.')) : post('/admin/api/crq/' + S0.rq.id + '/resend', {}).then(function () { return { n: 1 }; }))
    : post('/admin/api/send-center/send', { groups: T.reqk ? [] : audGrp(), ids: T.reqk ? [S0.rq.user_id] : audIds(), exclude: T.reqk ? [] : S0.ex, tpl_id: T.id, vars: cvars(T), items: T.pay ? items() : undefined, channels: C.length ? C : ['inbox'] }).then(function (j) { return { n: j.total, batch: j.batch }; });
  p.then(function (r) { S0.res = Object.assign(r, { name: T.name, ch: C.concat(T.kind === 'survey' ? [] : ['inbox']) }); drop('bat', 'inv'); }, function (e) { if (e && e.message === 'auth') return; S0.err = why(e); }).then(function () { ST.busy = ''; ST.modal = null; draw(); toTabs(); });
}
function sendDone() { var r = SN.res; return [el('section', { class: 'cmx-fin' }, [tile('send', 'green', 92, true), el('h2', {}, [r.sv ? 'أُنشئت دعوات الاستبانة' : 'بدأ الإرسال']), el('p', {}, ['«' + r.name + '»']),
  el('div', { class: 'cmx-tot' }, [el('span', {}, [ic('users', 17), el('b', {}, [num(r.n)]), r.sv ? 'دعوة' : 'رسالة']), r.skip ? el('span', {}, [ic('x', 17), el('b', {}, [num(r.skip)]), 'لديه دعوة مفتوحة']) : null].concat(r.ch.map(function (c) { return el('span', {}, [ic(CHS[c][1], 17), CHS[c][0]]); }))),
  el('div', { class: 'cmx-row' }, [btn(r.sv ? 'متابعة الدعوات' : 'متابعة الوصول', { cls: 'pri big', ic: 'eye', on: function () { var b = r.batch; SN = newSend(); ST.sub.send = r.sv ? 'inv' : 'log'; ST.view.send = b ? 'b:' + b : ''; draw(); } }), btn('إرسال جديد', { cls: 'big', ic: 'plus', on: function () { SN = newSend(); draw(); } })])])]; }

/* سجل الإرسال */
var BST = { running: ['جارٍ الإرسال', 'sky'], done: ['اكتمل', 'green'], failed: ['تعذّر', 'red'] };
var FIN_OLD = /دفع|سداد|تحويل|إيصال|متأخر|مهلة|قانون/;
function batches() { var B = Q.bat(), M = Q.msg(); if (!B || !M) return null; var ft = {}; M.forEach(function (r) { var n = Number(r.sec); if (n >= 1 && n <= 7) ft[String(r.title || '').trim()] = 1; });
  return B.filter(function (b) { var nm = String(b.tpl_name || '').replace(/^تلقائي — /, '').trim(), m = nm.match(/^(\d+)\.\d+\s*—/); return m ? !(Number(m[1]) >= 1 && Number(m[1]) <= 7) : !(ft[nm] || FIN_OLD.test(nm)); }); }
function bName(b) { var s = String(b.tpl_name || 'إرسال').replace(/^تلقائي — /, ''), m = s.match(/^(\d+\.\d+)\s*—\s*([\s\S]*)$/); return m ? [m[1], m[2]] : ['', s]; }
function chBars(b) { var K = (b.channels || []).slice(), o = b.ok || {}; Object.keys(o).forEach(function (k) { if (K.indexOf(k) < 0) K.push(k); }); K = K.filter(function (k) { return CHS[k]; }); var t = Number(b.total) || 0;
  return el('div', { class: 'cmx-cb' }, K.map(function (k) { var v = Number(o[k]) || 0, p = t ? Math.min(100, Math.round(v / t * 100)) : 0; return el('span', { class: 'cmx-cb-i' + (p >= 100 ? '' : k === 'push' ? ' is-na' : p ? ' is-low' : ' is-no'), title: CHS[k][0] }, [ic(CHS[k][1], 15), el('span', { class: 'cmx-cb-b' }, [el('i', { style: 'width:' + p + '%' })]), el('b', {}, [ltr(num(v) + '/' + num(t))])]); })); }
function sendLog() {
  var B = batches(); if (!B) return [ST.E.bat ? fail('bat') : ST.E.msg ? fail('msg') : wait()];
  var id = ST.view.send; if (/^b:/.test(id)) return batchView(B, id.slice(2));
  var f = F('log'), q = norm(f.q), L = byDate(B.filter(function (b) { var au = /^تلقائي/.test(b.tpl_name || ''); return (!q || norm(b.tpl_name).indexOf(q) >= 0) && ((f.st || 'all') === 'all' || b.status === f.st) && ((f.src || 'all') === 'all' || (f.src === 'auto') === au); }), 'created_at', f.sort), P = page('log', L);
  return [bar('log', 'ابحث باسم الرسالة أو رقمها', [['st', 'الحالة', [['all', 'كل الحالات'], ['running', 'جارٍ الإرسال'], ['done', 'اكتمل'], ['failed', 'تعذّر']]], ['src', 'المصدر', [['all', 'تلقائي ويدوي'], ['auto', 'تلقائي'], ['man', 'يدوي']]]]),
    P.rows.length ? el('div', { class: 'cmx-list' }, P.rows.map(function (b) { var n = bName(b), s = BST[b.status] || [b.status, 'slate'], au = /^تلقائي/.test(b.tpl_name || ''), sc = SECI[Number(n[0].split('.')[0])] || ['send', 'teal']; return el('button', { type: 'button', class: 'cmx-r', 'data-live-ok': '', onclick: function () { open('send', 'b:' + b.id); } }, [tile(sc[0], sc[1], 46), el('span', { class: 'cmx-nm' }, [el('b', {}, [n[1]]), el('small', {}, [n[0] ? [ltr(n[0]), ' · '] : '', dt(b.created_at)])]), el('span', { class: 'cmx-r-p' }, [pill(W(b.total, 'مستلم واحد', 'مستلمان', 'مستلمين', 'مستلمًا'), 'navy', 'users'), au ? pill('تلقائي', 'violet') : null, pill(s[0], s[1])]), chBars(b)]); })) : empty('لا إرسال هنا', f.q ? 'جرّب بحثًا آخر.' : null, 'send', 'red'), P.nav];
}
function good(r) { return !!(r && (r.ok || (r.state && !/فشل|لم ي|تعذّر|مرفوض|failed|undeliver|error/i.test(String(r.state))))); }
function batchView(B, id) {
  var b = B.filter(function (x) { return x.id === id; })[0], out = [backB('send', 'سجل الإرسال')]; if (!b) return out.concat([empty('الإرسال غير موجود في السجل', null, 'alert', 'saffron')]);
  ST.BI = ST.BI || {}; var I = ST.BI[id]; if (!I) { ST.BI[id] = I = { b: 1 }; get('/admin/api/send-center/batch/' + encodeURIComponent(id)).then(function (j) { ST.BI[id] = { rows: j.rows || [] }; }, function (e) { ST.BI[id] = { rows: [], err: why(e) }; }).then(draw); }
  var n = bName(b), s = BST[b.status] || [b.status, 'slate'], f = F('bi'), q = norm(f.q), isBad = function (x) { var r = x.results || {}; return Object.keys(r).some(function (k) { return k.charAt(0) !== '_' && !good(r[k]); }); };
  var L = (I.rows || []).filter(function (x) { return (!q || norm(x.name).indexOf(q) >= 0) && ((f.st || 'all') === 'all' || (f.st === 'bad') === isBad(x)); }), P = page('bi', L);
  return out.concat([el('section', { class: 'cmx-vh' }, [tile('send', 'red', 60, true), el('div', { class: 'cmx-nm' }, [el('h1', {}, [n[1]]), el('span', { class: 'cmx-row' }, [n[0] ? pill(ltr(n[0]), 'navy') : null, pill(s[0], s[1]), pill(dt(b.created_at), 'slate', 'clock')])]), chBars(b)]),
    I.b ? wait() : I.err ? note('bad', 'تعذّر جلب المستلمين', I.err) : el('div', { class: 'cmx-stk' }, [bar('bi', 'ابحث باسم المستلم', [['st', 'الوصول', [['all', 'كل المستلمين'], ['ok', 'وصلتهم'], ['bad', 'فيها تعذّر']]]], [['new', 'الترتيب الأصلي']]),
      el('div', { class: 'cmx-list' }, P.rows.map(function (x) { var r = x.results || {}, it = r._it, K = Object.keys(r).filter(function (k) { return k.charAt(0) !== '_'; }), rk = id + x.user_id + ((it && (it.pid || it.cid)) || '');
        return el('article', { class: 'cmx-rc' }, [avatar(x.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [x.name || '—']), el('span', { class: 'cmx-row' }, K.map(function (k) { var g = good(r[k]), st = g && r[k].state ? String(r[k].state).replace(/\s*·\s*[a-z0-9_]+\s*$/i, '') : ''; return pill((CHS[k] || [k === 'skipped' ? 'تخطٍّ' : 'الإرسال'])[0] + (st ? ' · ' + st : ''), g ? 'green' : r[k] && r[k].off ? 'saffron' : 'red', g ? 'check' : 'x'); })), K.filter(function (k) { return !good(r[k]) && r[k] && r[k].message; }).map(function (k) { return el('small', { class: 'cmx-why' }, [(CHS[k] || ['الإرسال'])[0] + ': ' + r[k].message]); })]),
          it && it.key && x.user_id ? btn((ST.rs || {})[rk] ? 'أُعيد الإرسال' : 'إعادة الإرسال', { cls: 'sm', ic: 'repeat', disabled: !!(ST.rs || {})[rk] || !!ST.busy, on: function () { ask({ t: 'إعادة إرسال الرسالة؟', s: 'تصل الرسالة نفسها إلى «' + x.name + '» مرة أخرى.', ic: 'repeat', yes: 'نعم، أعد الإرسال', on: function () { act('rs', function () { return post('/admin/api/send-center/send', { groups: [], ids: [x.user_id], exclude: [], tpl_id: 'cat:' + it.key, vars: it.vars || {}, items: it.cid ? [{ user_id: x.user_id, cid: it.cid }] : it.pid ? [{ user_id: x.user_id, pid: it.pid }] : undefined, channels: it.channels && it.channels.length ? it.channels : ['whatsapp', 'email', 'push', 'inbox'] }); }, 'أُعيد الإرسال', x.name, function () { ST.rs = ST.rs || {}; ST.rs[rk] = 1; drop('bat'); }); } }); } }) : null]); })), L.length ? null : empty('لا مستلمين بهذه التصفية', null, 'users', 'navy'), P.nav])]);
}
/* دعوات الاستبانة */
var IST = { held: ['بانتظار إجابته', 'saffron', 'clock'], sent: ['بانتظار إجابته', 'saffron', 'clock'], answered: ['أجاب', 'green', 'check'], expired: ['انتهت', 'slate', 'hist'], cancelled: ['ملغاة', 'slate', 'x'] };
function tn(k) { var s = Q.set(), t = s && (s.templates || []).filter(function (x) { return x.key === k; })[0]; return (t && t.name) || k; }
function invs() {
  var j = Q.inv(); if (!j || !Q.set()) return [ST.E.inv ? fail('inv') : ST.E.set ? fail('set') : wait()]; var A0 = j.rows || [], id = ST.view.send;
  if (/^i:/.test(id)) { var x = A0.filter(function (r) { return r.id === id.slice(2); })[0]; if (x) { var s = IST[x.status] || [x.status, 'slate'], v = ST.vt.inv || x.channels[0] || 'whatsapp';
    return [backB('send', 'دعوات الاستبانة'), el('section', { class: 'cmx-vh' }, [avatar(x.name, true), el('div', { class: 'cmx-nm' }, [el('h1', {}, [x.name || '—']), el('span', { class: 'cmx-row' }, [pill(s[0], s[1], s[2]), pill(x.auto ? 'تلقائية' : 'يدوية', 'violet'), pill(ltr(x.no), 'navy')])])]),
      el('div', { class: 'cmx-two' }, [el('div', {}, [facts([['الاستبانة', tn(x.tpl), 'star', 'saffron'], ['السبب', x.label, 'flag', 'violet'], ['أُنشئت', dt(x.at), 'cal', 'sky'], ['صالحة حتى', day(x.expires), 'clock', 'red'], ['أُجيبت', x.answered_at ? dt(x.answered_at) : 'لم يُجب', 'check', 'green'], ['أنشأها', x.by || 'النظام', 'user', 'navy']])]),
        el('aside', { class: 'cmx-side' }, [el('div', { class: 'cmx-ph-t' }, x.channels.map(function (c) { return el('button', { type: 'button', class: v === c ? 'is-on' : '', 'data-live-ok': '', onclick: function () { ST.vt.inv = c; draw(); } }, [ic(CHS[c][1], 19), el('span', {}, [CHS[c][0]])]); })), el('div', { class: 'cmx-ph is-' + v }, [el('div', { class: 'cmx-ph-n' }), v === 'whatsapp' ? el('div', { class: 'cmx-ph-bar' }, [el('span', {}, ['ت']), el('b', {}, ['منصة تيرا'])]) : null, el('div', { class: 'cmx-ph-s' }, screen(v, { whatsapp: { first: { text: x.wa } }, email: { subject: x.subject, text: String(x.email || '') } }))])])])]; } }
  var f = F('inv'), q = norm(f.q), L = byDate(A0.filter(function (r) { return (!q || norm([r.name, r.no, r.label].join(' ')).indexOf(q) >= 0) && ((f.st || 'all') === 'all' || r.status === f.st || (f.st === 'held' && r.status === 'sent')) && ((f.tpl || 'all') === 'all' || r.tpl === f.tpl); }), 'at', f.sort), P = page('inv', L);
  return [bar('inv', 'ابحث بالاسم أو رقم الدعوة', [['st', 'الحالة', [['all', 'كل الحالات'], ['held', 'بانتظار الإجابة'], ['answered', 'أجابوا'], ['expired', 'انتهت']]], ['tpl', 'الاستبانة', tplOpts()]]),
    P.rows.length ? el('div', { class: 'cmx-grid' }, P.rows.map(function (r) { var s = IST[r.status] || [r.status, 'slate']; return el('button', { type: 'button', class: 'cmx-c', 'data-live-ok': '', onclick: function () { ST.vt.inv = ''; open('send', 'i:' + r.id); } }, [el('span', { class: 'cmx-c-h' }, [avatar(r.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [r.name || '—']), el('small', {}, [tn(r.tpl)])]), pill(s[0], s[1], s[2])]), el('span', { class: 'cmx-c-f' }, [ic('clock', 15), rel(r.at), el('span', { class: 'cmx-gr' }), r.channels.map(function (c) { return ic((CHS[c] || ['', 'send'])[1], 16); })])]); })) : empty('لا دعوات هنا', null, 'star', 'saffron'), P.nav];
}
function tplOpts() { return [['all', 'كل الاستبانات']].concat(((Q.set() || {}).templates || []).map(function (t) { return [t.key, t.name]; })); }
function tabSend() { var B = ST.D.bat && ST.D.msg ? batches().length : null, s = ST.sub.send, I = ST.D.inv ? (ST.D.inv.v.rows || []).length : null;
  if (s !== 'new') { Q.bat(); Q.msg(); if (ok('cx') || s === 'inv') Q.inv(); }
  return [subs('send', [['new', 'إرسال جديد', 'plus'], ['log', 'سجل الإرسال', 'hist', B], ['inv', 'دعوات الاستبانة', 'star', I]])].concat(s === 'log' ? sendLog() : s === 'inv' ? invs() : sendNew()); }

/* ════════════════ 2) التذاكر والمراسلات ════════════════ */
var TS = { new: ['جديدة', 'red'], review: ['قيد المراجعة', 'sky'], processing: ['قيد المعالجة', 'violet'], waiting_customer: ['بانتظار العميل', 'saffron'], replied: ['تم الرد', 'teal'], waiting_other: ['بانتظار جهة أخرى', 'saffron'], resolved: ['تم الحل', 'green'], closed: ['مغلقة', 'slate'] };
var TK = { request: ['طلب', 'file', 'teal'], complaint: ['شكوى', 'flag', 'red'], support: ['دعم', 'head', 'sky'] }, TP = { normal: ['عادية', 'slate'], medium: ['متوسطة', 'sky'], high: ['عالية', 'saffron'], urgent: ['عاجلة', 'red'] };
var AUD = { create: ['أُنشئت المراسلة', 'plus', 'teal'], draft: ['حُفظت مسودة', 'edit', 'slate'], draft_update: ['عُدّلت المسودة', 'edit', 'slate'], update: ['تحديث من الفريق', 'gear', 'violet'], staff_reply: ['ردّ الفريق', 'send', 'teal'], customer_reply: ['ردّ العميل', 'chat', 'sky'], reopen: ['أُعيد فتحها', 'repeat', 'saffron'], rating: ['قيّم العميل الخدمة', 'star', 'saffron'], mail_failed: ['تعذّر إرسال البريد', 'x', 'red'], phone_failed: ['تعذّرت رسالة الجوال', 'x', 'red'] };
function fitT(t, k) { return k === 'all' || (k === 'open' ? OPEN.indexOf(t.status) >= 0 : k === 'done' ? t.status === 'resolved' || t.status === 'closed' : t.status === k); }
function tabTk() {
  var T = Q.tk(); if (ST.view.tk) return tkView(ST.view.tk); if (!T) return [ST.E.tk ? fail('tk') : wait()];
  var n = function (k) { return T.filter(function (t) { return fitT(t, k); }).length; }, f = F('tk'), q = norm(f.q), me = meId(), asg = f.asg || 'all', names = {};
  T.forEach(function (t) { if (t.assignee_id) names[t.assignee_id] = t.assignee_name || '—'; });
  var L = byDate(T.filter(function (t) { return fitT(t, ST.sub.tk) && (!q || norm([t.ref, t.subject, t.name, t.email, t.phone, t.order_ref].join(' ')).indexOf(q) >= 0) && ((f.kind || 'all') === 'all' || t.kind === f.kind) && (asg === 'all' || (asg === '-' ? !t.assignee_id : asg === 'me' ? t.assignee_id === me : t.assignee_id === asg)); }), 'updated_at', f.sort), P = page('tk', L);
  return [subs('tk', [['open', 'المفتوحة', 'tray', n('open')], ['new', 'الجديدة', 'bell', n('new')], ['waiting_customer', 'بانتظار العميل', 'clock', n('waiting_customer')], ['done', 'المنتهية', 'check', n('done')], ['all', 'الكل', 'list', n('all')]]),
    bar('tk', 'ابحث بالاسم أو الموضوع أو الرقم', [['kind', 'النوع', [['all', 'كل الأنواع'], ['request', 'طلب'], ['complaint', 'شكوى'], ['support', 'دعم']]], ['asg', 'المسؤول', [['all', 'كل المسؤولين'], ['-', 'بلا مسؤول'], ['me', 'تذاكري']].concat(Object.keys(names).filter(function (k) { return k !== me; }).map(function (k) { return [k, names[k]]; }))]]),
    P.rows.length ? el('div', { class: 'cmx-list' }, P.rows.map(function (t) { var s = TS[t.status] || [t.status, 'slate'], k = TK[t.kind] || TK.request, p = TP[t.priority]; return el('button', { type: 'button', class: 'cmx-r is-tk is-' + s[1], 'data-live-ok': '', onclick: function () { open('tk', t.ref); } }, [tile(k[1], k[2], 46), el('span', { class: 'cmx-nm' }, [el('b', {}, [t.subject || '—']), el('small', {}, [t.name || 'عميل', ' · ', ltr(t.ref)])]),
      el('span', { class: 'cmx-r-p' }, [p && t.priority !== 'normal' ? pill(p[0], p[1], 'flag') : null, t.assignee_id ? pill(t.assignee_name, 'navy', 'user') : pill('بلا مسؤول', 'red', 'userx'), pill(s[0], s[1])]), el('span', { class: 'cmx-r-e' }, [rel(t.updated_at || t.created_at), ic('left', 18)])]); })) : empty('لا تذاكر هنا', f.q || asg !== 'all' || (f.kind || 'all') !== 'all' ? 'غيّر البحث أو التصفية.' : 'كل شيء منجز.', 'ticket', 'sky'), P.nav];
}
function th(ref, force) { ST.TH = ST.TH || {}; var D = ST.TH[ref]; if (!D || force) { D = ST.TH[ref] = Object.assign({ reply: '', patch: {} }, D || {}, { b: 1, err: '' }); get('/api/desk/admin/threads/' + encodeURIComponent(ref)).then(function (j) { D.t = j.thread; }, function (e) { D.err = why(e); }).then(function () { D.b = 0; draw(); }); } return D; }
function tkView(ref) {
  var D = th(ref), t = D.t, out = [backB('tk', 'كل التذاكر')]; if (!t) return out.concat([D.err ? note('bad', 'تعذّر فتح المراسلة', D.err) : wait()]);
  var s = TS[t.status] || [t.status_label, 'slate'], k = TK[t.kind] || TK.request, v = ST.vt.tk || 'chat', closed = t.status === 'closed' || t.status === 'resolved';
  var N = t.status === 'new' ? ['المطلوب: حدّد المسؤول ثم ردّ على العميل', 'red', 'bell'] : t.status === 'waiting_customer' ? ['بانتظار معلومات من العميل', 'saffron', 'clock'] : t.status === 'waiting_other' ? ['بانتظار جهة أخرى', 'saffron', 'clock'] : t.status === 'replied' ? ['وصل ردّك — أغلقها إن انتهت حاجة العميل', 'teal', 'check'] : closed ? ['انتهت هذه المراسلة', 'green', 'check'] : ['المطلوب: أكمل المعالجة وردّ على العميل', 'violet', 'edit'];
  var wm = (t.wa || []).map(function (m) { return Object.assign({ wa: 1 }, m); }), M = (t.messages || []).concat(wm).sort(function (a, b) { return String(a.at || '').localeCompare(String(b.at || '')); }), AT = (t.attachments || []).concat([].concat.apply([], (t.messages || []).map(function (m) { return m.attachments || []; }))).filter(function (a, i, L) { return a && L.map(function (x) { return x && x.id; }).indexOf(a.id) === i; });
  out.push(el('section', { class: 'cmx-vh' }, [tile(k[1], k[2], 60, true), el('div', { class: 'cmx-nm' }, [el('h1', {}, [t.subject || '—']), el('span', { class: 'cmx-row' }, [pill(s[0], s[1]), pill(k[0], 'navy'), pill(ltr(t.ref), 'slate'), t.priority && t.priority !== 'normal' ? pill((TP[t.priority] || [t.priority])[0], (TP[t.priority] || ['', 'red'])[1], 'flag') : null])]), el('div', { class: 'cmx-nx is-' + N[1] }, [ic(N[2], 19), el('b', {}, [N[0]])])]),
    vtabs('tk', [['chat', 'المحادثة', 'chat', M.length], ['info', 'التفاصيل', 'file', AT.length], ['mng', 'الإدارة', 'gear'], ['log', 'السجل', 'hist']]));
  if (v === 'chat') out.push(tkChat(ref, D, t, M));
  else if (v === 'info') out.push(facts([['العميل', t.customer_name, 'user', 'teal'], ['الجوال', t.customer_phone ? ltr(t.customer_phone) : '', 'phone', 'green'], ['البريد', t.customer_email ? ltr(t.customer_email) : '', 'mail', 'sky'], ['التصنيف', t.request_type || t.complaint_type || t.support_type || t.service, 'list', 'violet'], t.order_ref ? ['الطلب المرتبط', ltr(t.order_ref), 'clip', 'navy'] : null, ['أُرسلت', dt(t.created_at), 'cal', 'saffron'], ['آخر تحديث', dt(t.updated_at), 'clock', 'slate']]),
    t.extra || t.action_requested ? box('ما طلبه العميل', 'edit', 'violet', [t.action_requested ? el('p', { class: 'cmx-p' }, [t.action_requested]) : null, t.extra ? el('p', { class: 'cmx-p' }, [t.extra]) : null]) : null,
    box('المرفقات', 'clip', 'navy', [AT.length ? el('div', { class: 'cmx-list' }, AT.map(function (a) { return el('div', { class: 'cmx-rc' }, [tile('file', 'navy', 38), el('span', { class: 'cmx-nm' }, [el('b', {}, [a.name || 'ملف']), a.size ? el('small', {}, [num(Math.max(1, Math.round(a.size / 1024))) + ' KB']) : null]), btn('عرض', { cls: 'sm', ic: 'eye', on: function () { X().view(function () { return X().file('/api/desk/admin/threads/' + encodeURIComponent(ref) + '/files/' + encodeURIComponent(a.id), a.type); }, a.name || 'مرفق'); } })]); })) : el('p', { class: 'cmx-mute' }, ['لا مرفقات من العميل.'])]));
  else if (v === 'mng') out.push(tkMng(ref, D, t));
  else out.push(tkLog(t));
  return out;
}
function tkChat(ref, D, t, M) {
  var rp = (Q.msg() || []).filter(function (r) { return r && r.state === 'approved' && /^rp_/.test(r.key || ''); }), off = t.status === 'closed';
  return el('section', { class: 'cmx-box is-chat' }, [el('ol', { class: 'cmx-msgs' }, M.length ? M.map(function (m) { var st = m.role === 'staff'; return el('li', { class: st ? 'is-us' : '' }, [avatar(st ? 'ت' : t.customer_name), el('div', {}, [el('small', {}, [st ? 'فريق تيرا' + (m.staff_name ? ' · ' + m.staff_name : '') : t.customer_name || 'العميل', m.wa ? el('i', {}, [ic('chat', 12), 'واتساب']) : null]), el('p', {}, [m.body || '']), el('time', {}, [dt(m.at)])])]); }) : [el('li', {}, [avatar(t.customer_name), el('div', {}, [el('small', {}, [t.customer_name || 'العميل']), el('p', {}, [t.details || '—']), el('time', {}, [dt(t.created_at)])])])]),
    t.wa_err ? note('warn', 'تعذّر جلب رسائل واتساب العميل', 'حدّث البيانات لإعادة المحاولة.') : null,
    off ? note('info', 'المراسلة مغلقة', 'غيّر حالتها من «الإدارة» للرد عليها.') : el('div', { class: 'cmx-comp' }, [rp.length ? sel('', [['', 'رد جاهز…']].concat(rp.map(function (r) { return [r.key, (r.code ? r.code + ' — ' : '') + r.title]; })), function (k) { var r = rp.filter(function (x) { return x.key === k; })[0]; if (!r) return; var V = { name: t.customer_name || '', req: ref }, put = function () { D.reply = [r.title, r.l1, r.l2, r.l3, r.l4].map(function (x) { return String(x || '').replace(/\{([a-z0-9_]+)\}/g, function (a, n) { return V[n] || a; }); }).filter(function (x) { return x.trim(); }).join('\n'); ST.modal = null; draw(); }; if (String(D.reply || '').trim()) ask({ t: 'استبدال ما كتبته؟', s: 'يحل الرد الجاهز محل النص المكتوب.', ic: 'edit', yes: 'نعم، استبدله', on: put }); else put(); }, 'رد جاهز') : null,
      el('textarea', { rows: '4', class: 'cmx-in', placeholder: 'اكتب ردك — يصل العميل بالبريد وواتساب', 'aria-label': 'الرد على العميل', value: D.reply || '', 'data-fk': 'reply', oninput: function (e) { D.reply = e.target.value; } }),
      btn(ST.busy === 'reply' ? 'جارٍ الإرسال…' : 'إرسال الرد', { cls: 'pri big', ic: 'send', disabled: !!ST.busy, on: function () { var v = String(D.reply || '').trim(); if (v.length < 2) return done('اكتب الرد أولًا', '', true); if (/\{[a-z0-9_]+\}/.test(v)) return done('أكمل ما بين القوسين { }', 'في الرد خانة لم تُملأ بعد.', true); act('reply', function () { return post('/api/desk/admin/threads/' + encodeURIComponent(ref) + '/reply', { text: v }); }, 'أُرسل الرد', 'وصل إلى ' + (t.customer_name || 'العميل') + '.', function (j) { D.reply = ''; if (j.thread) D.t = Object.assign({}, j.thread, { wa: j.thread.wa || t.wa }); drop('tk'); }); } })])]);
}
function tkMng(ref, D, t) {
  Q.tk(); var C = ST.cat || {}, P = D.patch, set = function (k) { return function (v) { P[k] = v; if (String(v) === String(t[k] || '')) delete P[k]; draw(); }; }, val = function (k, d) { return P[k] !== undefined ? P[k] : (t[k] || d); }, ent = function (o) { return Object.keys(o || {}).filter(function (x) { return x !== 'draft'; }).map(function (x) { return [x, o[x]]; }); };
  var n = Object.keys(P).length, asg = val('assignee_id', '');
  return box('إدارة التذكرة', 'gear', 'violet', [
    el('div', { class: 'cmx-lbl' }, ['المسؤول']), el('div', { class: 'cmx-chips' }, [['', 'بلا مسؤول']].concat((ST.staff || []).map(function (s) { return [String(s.id), s.name]; })).map(function (s) { var on = String(asg) === s[0]; return el('button', { type: 'button', class: 'cmx-chip' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { set('assignee_id')(s[0]); } }, [s[0] ? avatar(s[1]) : tile('userx', 'slate', 30), s[1]]); })),
    el('div', { class: 'cmx-form is-3' }, [fld('الحالة', sel(val('status', 'new'), ent(C.statuses), set('status'), 'الحالة')), fld('الأولوية', sel(val('priority', 'normal'), ent(C.priorities), set('priority'), 'الأولوية')), fld('الجهة المختصة', sel(val('department', ''), (t.department ? [] : [['', '—']]).concat((C.departments || []).map(function (x) { return [x, x]; })), set('department'), 'الجهة المختصة'))]),
    P.status ? note('warn', 'يُبلَّغ العميل بالحالة الجديدة', 'تصله بالبريد وواتساب عند الحفظ.') : null,
    el('div', { class: 'cmx-row' }, [btn(ST.busy === 'mng' ? 'جارٍ الحفظ…' : 'حفظ التغييرات', { cls: 'pri big', ic: 'check', disabled: !n || !!ST.busy, on: function () { act('mng', function () { return post('/api/desk/admin/threads/' + encodeURIComponent(ref), P); }, 'حُفظت التغييرات', 'التذكرة ' + ref, function (j) { D.patch = {}; if (j.thread) D.t = Object.assign({}, j.thread, { wa: j.thread.wa || t.wa }); drop('tk'); }); } }), n ? btn('تراجع', { cls: 'big', on: function () { D.patch = {}; draw(); } }) : null])]);
}
function tkLog(t) { var L = (t.audit || []).filter(Boolean).slice().reverse(); return box('سجل التذكرة', 'hist', 'navy', [L.length ? el('ol', { class: 'cmx-tm' }, L.map(function (a) { var k = String(a.action || ''), x = AUD[k] || (/^mail_/.test(k) ? ['أُرسل بريد للعميل', 'mail', 'sky'] : /^phone_/.test(k) ? ['أُرسلت رسالة جوال للعميل', 'mob', 'green'] : [k, 'file', 'slate']); return el('li', {}, [tile(x[1], x[2], 36), el('span', { class: 'cmx-nm' }, [el('b', {}, [x[0]]), a.note && !/^(mail|phone)_/.test(k) ? el('span', {}, [a.note]) : null, el('small', {}, [dt(a.at)])])]); })) : el('p', { class: 'cmx-mute' }, ['لا أحداث مسجّلة.'])]); }

/* ════════════════ 3) جهات الاتصال ════════════════ */
var ROLE = { client: 'عميل', staff: 'موظف', marketer: 'مسوّق', investor: 'مستثمر' }, SRC = { auto: ['حساب في المنصة', 'teal'], device: ['من الجوال', 'sky'], file: ['من ملف', 'violet'], manual: ['يدوية', 'navy'] };
var SEL = {}, ED = null, IM = null;
function rolesT(c) { return (c.roles || []).map(function (r) { return ROLE[r] || r; }).join('، '); }
function ctFit(c, k) { return k === 'arch' ? c.archived : !c.archived && (k === 'all' || (k === 'fav' ? c.favorite : k === 'man' ? c.source !== 'auto' : (c.roles || []).indexOf(k) >= 0)); }
function reCt(j) { drop('ct'); return j; }
function starB(c) { return el('button', { type: 'button', class: 'cmx-star' + (c.favorite ? ' is-on' : ''), 'aria-pressed': c.favorite ? 'true' : 'false', 'aria-label': (c.favorite ? 'إزالة ' : 'إضافة ') + c.name + (c.favorite ? ' من المفضلة' : ' إلى المفضلة'), 'data-live-ok': '', onclick: function (e) { e.stopPropagation(); var on = !c.favorite; c.favorite = on; draw(); rpc('admin_contact_flag', { p_id: c.id, p_flag: 'favorite', p_on: on }).catch(function (x) { c.favorite = !on; done('لم يُنفَّذ', why(x), true); }); } }, [ic('star', 20)]); }
function ctRow(c, o) { o = o || {}; var can = !!c.user_id && !c.archived, on = !!SEL[c.id];
  return el('article', { class: 'cmx-rc is-ct' + (on ? ' is-sel' : '') }, [o.noSel ? null : el('button', { type: 'button', class: 'cmx-ck' + (on ? ' is-on' : ''), disabled: can ? null : true, title: can ? null : 'بلا حساب في المنصة', 'aria-pressed': on ? 'true' : 'false', 'aria-label': 'تحديد ' + c.name, 'data-live-ok': '', onclick: function () { if (on) delete SEL[c.id]; else SEL[c.id] = 1; draw(); } }, [on ? ic('check', 14, 3.6) : null]),
    el('button', { type: 'button', class: 'cmx-rc-m', 'data-live-ok': '', onclick: function () { ST.sub.dir = 'all'; ED = null; open('dir', 'c:' + c.id); } }, [avatar(c.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [c.name || '—']), el('small', {}, [c.phone ? ltr('+' + c.phone) : c.email ? ltr(c.email) : 'بلا جوال'])]), el('span', { class: 'cmx-r-p' }, [(c.roles || []).map(function (r) { return pill(ROLE[r] || r, 'navy'); }), can || c.archived ? null : pill('بلا حساب', 'slate'), c.file_status === 'suspended' ? pill('موقوف', 'red') : null])]), starB(c), o.end || null]); }
function tabDir() {
  var c = Q.ct(); if (!c) return [ST.E.ct ? fail('ct') : wait()]; var A0 = c.rows.filter(function (x) { return !x.archived; });
  var out = [subs('dir', [['all', 'الدليل', 'users', A0.length], ['lists', 'القوائم', 'list', c.lists.length + 1], ['imp', 'الاستيراد', 'uplo']])], v = ST.view.dir;
  if (ST.sub.dir === 'imp') return out.concat(dirImp());
  if (ST.sub.dir === 'lists') return out.concat(/^l:/.test(v) ? listView(c, v.slice(2)) : dirLists(c));
  if (v === 'new' || /^c:/.test(v)) return out.concat(ctView(c, v));
  var f = F('dir'), q = norm(f.q), role = f.role || 'all', R0 = [['all', 'كل الجهات'], ['client', 'العملاء'], ['staff', 'الموظفون'], ['marketer', 'المسوّقون'], ['investor', 'المستثمرون'], ['man', 'أُضيفت يدويًا'], ['arch', 'المؤرشفة']].map(function (x) { return [x[0], x[1] + ' (' + num(c.rows.filter(function (y) { return ctFit(y, x[0]); }).length) + ')']; });
  var L = c.rows.filter(function (x) { return ctFit(x, role) && (!q || norm([x.name, x.phone, x.email, x.ident, x.partner_type].join(' ')).indexOf(q) >= 0); });
  L = f.sort === 'name' ? L.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); }) : byDate(L, 'created_at', f.sort); var P = page('dir', L), pk = L.filter(function (x) { return x.user_id && !x.archived; }), all = pk.length && pk.every(function (x) { return SEL[x.id]; });
  return out.concat([bar('dir', 'ابحث بالاسم أو الجوال أو البريد', [['role', 'الفئة', R0]], [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا'], ['name', 'الاسم (أ–ي)']]),
    el('div', { class: 'cmx-row is-sp' }, [pk.length ? btn(all ? 'إلغاء التحديد' : 'تحديد الكل (' + num(pk.length) + ')', { ic: 'check', on: function () { pk.forEach(function (x) { if (all) delete SEL[x.id]; else SEL[x.id] = 1; }); draw(); } }) : el('span'), btn('جهة جديدة', { cls: 'pri', ic: 'plus', on: function () { ED = null; open('dir', 'new'); } })]),
    P.rows.length ? el('div', { class: 'cmx-list' }, P.rows.map(function (x) { return ctRow(x); })) : empty('لا جهات هنا', f.q ? 'جرّب الاسم أو الجوال أو البريد.' : null, 'users', 'teal'), P.nav, selBar(c)]);
}
function toSend(ids) { SEL = {}; SN = newSend(); SN.mode = 'pick'; SN.ids = ids; SN.step = 2; (ST.D.ct ? ST.D.ct.v.rows : []).forEach(function (x) { if (x.user_id) SN.nm[x.user_id] = x.name; }); goTab('send', 'new'); top(); }
function selBar(c) {
  var S = c.rows.filter(function (x) { return SEL[x.id] && x.user_id && !x.archived; }); if (!S.length) return null; var fav = S.every(function (x) { return x.favorite; });
  return el('div', { class: 'cmx-sbar', role: 'region', 'aria-label': 'المحدد' }, [el('b', {}, [W(S.length, 'جهة واحدة', 'جهتان', 'جهات', 'جهة')]), btn('إرسال', { cls: 'teal', ic: 'send', on: function () { var ids = []; S.forEach(function (x) { if (ids.indexOf(x.user_id) < 0) ids.push(x.user_id); }); toSend(ids); } }),
    c.lists.length ? btn('إلى قائمة', { cls: 'glass fold', aria: 'إضافة إلى قائمة', ic: 'list', on: function () { ST.modal = { k: 'tolist', S: S }; drawOv(); } }) : null,
    btn(fav ? 'إزالة النجمة' : 'المفضلة', { cls: 'glass fold', aria: fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة', ic: 'star', on: function () { act('fav', function () { return S.filter(function (x) { return !!x.favorite === fav; }).reduce(function (p, x) { return p.then(function () { return rpc('admin_contact_flag', { p_id: x.id, p_flag: 'favorite', p_on: !fav }); }); }, Promise.resolve()); }, fav ? 'أُزيلت من المفضلة' : 'أُضيفت إلى المفضلة', W(S.length, 'جهة واحدة', 'جهتان', 'جهات', 'جهة'), function () { SEL = {}; reCt(); }); } }),
    btn('', { cls: 'glass ic', ic: 'x', aria: 'إلغاء التحديد', on: function () { SEL = {}; draw(); } })]);
}
function ctView(c, v) {
  var x = v === 'new' ? null : c.rows.filter(function (y) { return y.id === v.slice(2); })[0], out = [backB('dir', 'الدليل')]; if (v !== 'new' && !x) return out.concat([empty('جهة الاتصال غير موجودة', null, 'alert', 'saffron')]);
  if (!x || ED) return out.concat([ctForm(x)]);
  var auto = x.source === 'auto', s = SRC[x.source] || SRC.manual;
  return out.concat([el('section', { class: 'cmx-vh' }, [avatar(x.name, true), el('div', { class: 'cmx-nm' }, [el('h1', {}, [x.name]), el('span', { class: 'cmx-row' }, [pill(rolesT(x) || '—', 'navy'), pill(s[0], s[1]), x.archived ? pill('مؤرشفة', 'slate', 'box') : null])]), starB(x),
      el('div', { class: 'cmx-row' }, [x.user_id && !x.archived ? btn('إرسال رسالة', { cls: 'pri', ic: 'send', on: function () { toSend([x.user_id]); } }) : null, x.phone ? el('a', { class: 'cmx-b', href: 'tel:+' + x.phone }, [ic('phone', 18), el('span', {}, ['اتصال'])]) : null, btn('تعديل', { ic: 'edit', on: function () { ED = { name: x.name, phone: x.phone ? '+' + x.phone : '', email: x.email || '', ident: x.ident || '', partner_type: x.partner_type || '', roles: (x.roles || ['client']).slice(), note: x.note || '', favorite: !!x.favorite }; draw(); } }),
        auto ? null : btn(x.archived ? 'إعادة من الأرشيف' : 'أرشفة', { ic: 'box', on: function () { ask({ t: x.archived ? 'إعادة «' + x.name + '» إلى الدليل؟' : 'أرشفة «' + x.name + '»؟', s: x.archived ? '' : 'تختفي من الدليل والقوائم دون حذف، ويمكن إعادتها.', ic: 'box', yes: x.archived ? 'نعم، أعدها' : 'نعم، أرشفها', red: !x.archived, on: function () { act('arch', function () { return rpc('admin_contact_flag', { p_id: x.id, p_flag: 'archived', p_on: !x.archived }); }, x.archived ? 'أُعيدت إلى الدليل' : 'أُرشفت جهة الاتصال', x.name, function () { ST.view.dir = ''; reCt(); }); } }); } })])]),
    facts([['الجوال', x.phone ? ltr('+' + x.phone) : '', 'phone', 'green'], ['البريد', x.email ? ltr(x.email) : '', 'mail', 'sky'], ['المعرّف', x.ident ? ltr(x.ident) : '', 'file', 'navy'], x.partner_type ? ['نوع الشريك', x.partner_type, 'hand', 'violet'] : null, x.note ? ['ملاحظة', x.note, 'edit', 'saffron'] : null]),
    c.lists.length ? box('قوائمه', 'list', 'violet', [el('div', { class: 'cmx-chips' }, c.lists.map(function (l) { var on = (l.members || []).indexOf(x.id) >= 0; return el('button', { type: 'button', class: 'cmx-chip' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: ST.busy ? true : null, 'data-live-ok': '', onclick: function () { act('ls', function () { return rpc('admin_contact_list_set', { p_list: l.id, p_contact: x.id, p_on: !on }); }, on ? 'أُزيلت من القائمة' : 'أُضيفت إلى القائمة', '«' + l.name + '»', reCt); } }, [on ? ic('check', 15, 3) : ic('plus', 15, 3), l.name]); }))]) : null]);
}
function ctForm(x) {
  var D = ED || (ED = { name: '', phone: '', email: '', ident: '', partner_type: '', roles: ['client'], note: '', favorite: false }), auto = x && x.source === 'auto', inp = function (k, ph, type, lock) { return el('input', { class: 'cmx-in', type: type || 'text', dir: type && type !== 'text' ? 'ltr' : null, value: D[k], placeholder: ph, disabled: lock ? true : null, 'data-fk': 'ct:' + k, oninput: function (e) { D[k] = e.target.value; } }); };
  return box(x ? 'تعديل «' + x.name + '»' : 'جهة اتصال جديدة', x ? 'edit' : 'plus', 'teal', [auto ? note('info', 'مرتبطة بحساب في المنصة', 'بياناتها الأساسية من الحساب نفسه.') : null,
    el('div', { class: 'cmx-form' }, [fld('الاسم', inp('name', 'الاسم الكامل', '', auto)), fld('الجوال', inp('phone', '+9665XXXXXXXX', 'tel', auto)), fld('البريد', inp('email', 'name@example.com', 'email', auto)), fld('المعرّف', inp('ident', 'رقم الهوية أو السجل', '', auto)), fld('نوع الشريك', inp('partner_type', 'مثال: مورد، وكيل')), fld('ملاحظة', inp('note', 'اختياري'))]),
    auto ? null : el('div', { class: 'cmx-lbl' }, ['الدور']), auto ? null : el('div', { class: 'cmx-chips' }, Object.keys(ROLE).map(function (r) { var on = D.roles.indexOf(r) >= 0; return el('button', { type: 'button', class: 'cmx-chip' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { D.roles = on ? D.roles.filter(function (y) { return y !== r; }) : D.roles.concat([r]); if (!D.roles.length) D.roles = [r]; draw(); } }, [on ? ic('check', 15, 3) : null, ROLE[r]]); })),
    el('div', { class: 'cmx-row' }, [btn(ST.busy ? 'جارٍ الحفظ…' : 'حفظ', { cls: 'pri big', ic: 'check', disabled: !!ST.busy, on: function () { if (String(D.name).trim().length < 2) return done('اكتب الاسم', '', true); act('ct', function () { return rpc('admin_contact_save', { p_id: x ? x.id : null, p_data: D }); }, x ? 'حُفظت جهة الاتصال' : 'أُضيفت جهة الاتصال', D.name, function () { ED = null; if (!x) ST.view.dir = ''; reCt(); }); } }), btn('إلغاء', { cls: 'big', on: function () { ED = null; if (!x) ST.view.dir = ''; draw(); } })])]);
}
function dirLists(c) {
  var A0 = c.rows.filter(function (x) { return !x.archived; }), fav = A0.filter(function (x) { return x.favorite; }), card = function (id, t, g, tone, M) { return el('button', { type: 'button', class: 'cmx-lc', 'data-live-ok': '', onclick: function () { open('dir', 'l:' + id); } }, [tile(g, tone, 58, true), el('b', {}, [t]), el('span', { class: 'cmx-stack' }, M.slice(0, 4).map(function (x) { return avatar(x.name); }).concat([el('i', {}, [W(M.length, 'جهة واحدة', 'جهتان', 'جهات', 'جهة')])]))]); };
  return [el('div', { class: 'cmx-lg' }, [card('fav', 'المفضلة', 'star', 'saffron', fav)].concat(c.lists.map(function (l) { return card(l.id, l.name, 'list', 'violet', A0.filter(function (x) { return (l.members || []).indexOf(x.id) >= 0; })); })).concat([el('button', { type: 'button', class: 'cmx-lc is-new', 'data-live-ok': '', onclick: function () { ST.modal = { k: 'list', name: '' }; drawOv(); } }, [tile('plus', 'teal', 58, true), el('b', {}, ['قائمة جديدة'])])]))];
}
function listView(c, id) {
  var l = id === 'fav' ? { id: 'fav', name: 'المفضلة' } : c.lists.filter(function (x) { return x.id === id; })[0], out = [backB('dir', 'كل القوائم')]; if (!l) return out.concat([empty('القائمة غير موجودة', null, 'alert', 'saffron')]);
  var fav = id === 'fav', M = c.rows.filter(function (x) { return !x.archived && (fav ? x.favorite : (l.members || []).indexOf(x.id) >= 0); }), ids = []; M.forEach(function (x) { if (x.user_id && ids.indexOf(x.user_id) < 0) ids.push(x.user_id); });
  var f = F('ls'), q = norm(f.q), P = page('ls', M.filter(function (x) { return !q || norm([x.name, x.phone, x.email].join(' ')).indexOf(q) >= 0; }));
  return out.concat([el('section', { class: 'cmx-vh' }, [tile(fav ? 'star' : 'list', fav ? 'saffron' : 'violet', 60, true), el('div', { class: 'cmx-nm' }, [el('h1', {}, [l.name]), el('span', { class: 'cmx-row' }, [pill(W(M.length, 'جهة واحدة', 'جهتان', 'جهات', 'جهة'), 'navy', 'users'), ids.length < M.length ? pill(num(M.length - ids.length) + ' بلا حساب', 'slate') : null])]),
      el('div', { class: 'cmx-row' }, [ids.length ? btn('إرسال للقائمة', { cls: 'pri', ic: 'send', on: function () { toSend(ids); } }) : null, fav ? null : btn('إعادة التسمية', { ic: 'edit', on: function () { ST.modal = { k: 'list', id: l.id, name: l.name }; drawOv(); } }), fav ? null : btn('حذف', { cls: 'redl', ic: 'trash', on: function () { ask({ t: 'حذف «' + l.name + '»؟', s: 'تبقى جهات الاتصال نفسها في الدليل.', ic: 'trash', yes: 'نعم، احذف القائمة', red: true, on: function () { act('ld', function () { return rpc('admin_contact_list_delete', { p_id: l.id }); }, 'حُذفت القائمة', '«' + l.name + '»', function () { ST.view.dir = ''; reCt(); }); } }); } })])]),
    M.length ? bar('ls', 'ابحث في القائمة', [], [['new', 'ترتيب الدليل']]) : null,
    M.length ? el('div', { class: 'cmx-list' }, P.rows.map(function (x) { return ctRow(x, { noSel: true, end: fav ? null : btn('', { cls: 'ic sm', ic: 'x', aria: 'إزالة ' + x.name + ' من القائمة', disabled: !!ST.busy, on: function () { act('lx', function () { return rpc('admin_contact_list_set', { p_list: l.id, p_contact: x.id, p_on: false }); }, 'أُزيلت من القائمة', x.name, reCt); } }) }); })) : empty('القائمة فارغة', fav ? 'اضغط النجمة بجانب أي جهة في الدليل.' : 'من الدليل حدّد الجهات ثم «إلى قائمة».', fav ? 'star' : 'list', fav ? 'saffron' : 'violet'), P.nav]);
}
function dirImp() {
  if (IM) return impView(); var I = X().imp || {}, L = Q.imp(), fin = el('input', { type: 'file', hidden: true, accept: '.xlsx,.csv,.vcf', onchange: function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) impRead(f); } });
  var way = function (g, tone, t, s, B) { return el('div', { class: 'cmx-way' }, [tile(g, tone, 62, true), el('b', {}, [t]), el('span', {}, [s]), el('div', { class: 'cmx-row' }, B)]); }, dev = typeof navigator !== 'undefined' && navigator.contacts && navigator.contacts.select;
  return [el('div', { class: 'cmx-lg is-2' }, [way('uplo', 'teal', 'من ملف', 'Excel أو CSV أو vCard', [btn('رفع الملف', { cls: 'pri', ic: 'uplo', on: function () { fin.click(); } }), btn('نموذج Excel', { ic: 'dl', on: function () { I.tpl('xlsx'); } }), btn('نموذج CSV', { ic: 'dl', on: function () { I.tpl('csv'); } }), fin]),
      way('mob', 'violet', 'من الجوال', dev ? 'اختر من جهات اتصالك مباشرة' : 'صدّر جهاتك ملف vCard ثم ارفعه', [dev ? btn('اختيار الجهات', { cls: 'pri', ic: 'mob', on: function () { navigator.contacts.select(['name', 'tel', 'email'], { multiple: true }).then(function (R0) { impSet({ rows: R0.map(function (x) { return { name: ((x.name || [])[0] || '').trim(), phone: ((x.tel || [])[0] || '').trim(), email: ((x.email || [])[0] || '').trim() }; }).filter(function (x) { return x.name && (x.phone || x.email); }), role: true }); }, function () { done('لم يُمنح الوصول إلى جهات الاتصال', '', true); }); } }) : btn('رفع ملف vCard', { ic: 'uplo', on: function () { fin.click(); } })])]),
    box('الملفات المرفوعة', 'file', 'navy', [!L ? (ST.E.imp ? note('bad', 'تعذّر التحميل', ST.E.imp) : wait()) : L.length ? el('div', { class: 'cmx-list' }, L.map(function (f) { return el('div', { class: 'cmx-rc' }, [tile('file', 'navy', 38), el('span', { class: 'cmx-nm' }, [el('b', {}, [ltr(f.name)]), el('small', {}, [dt(f.at), f.by ? ' · ' + f.by : ''])]), el('span', { class: 'cmx-r-p' }, [pill('أُضيف ' + num(f.added), 'green'), Number(f.skipped) ? pill('تُخطّي ' + num(f.skipped), 'saffron') : null]), btn('تنزيل', { cls: 'sm', ic: 'dl', on: function () { rpc('admin_contacts_import_file_get', { p_id: f.id }).then(function (j) { I.save(j); }).catch(function (e) { done('تعذّر التنزيل', why(e), true); }); } })]); })) : el('p', { class: 'cmx-mute' }, ['لا ملفات بعد.'])])];
}
function impSet(o) { IM = Object.assign({ q: '', off: {}, r: 'client' }, o); if (!IM.err && !(IM.rows || []).length && !(IM.bad || []).length) { IM = null; return done('لا جهات صالحة', 'لم يُعثر على اسم مع جوال أو بريد.', true); } draw(); }
function impRead(f) { ST.busy = 'imp'; draw(); X().imp.parse(f).then(function (o) { ST.busy = ''; impSet(o); }, function (e) { ST.busy = ''; done('تعذّرت قراءة الملف', why(e), true); }); }
function impView() {
  var q = norm(IM.q), L = IM.rows || [], on = L.filter(function (x, i) { return !IM.off[i]; }), B = IM.bad || [];
  return [el('div', { class: 'cmx-back' }, [btn('إلغاء الاستيراد', { ic: 'right', on: function () { IM = null; draw(); } })]), IM.err ? note('bad', 'لم يُقبل الملف', IM.err) : null,
    L.length ? box('راجع الجهات قبل إضافتها', 'check', 'green', [el('div', { class: 'cmx-bar' }, [search(IM.q, 'ابحث في الجهات', function (v) { IM.q = v; }, 'q:imp'), IM.role ? sel(IM.r, Object.keys(ROLE).map(function (r) { return [r, 'الدور: ' + ROLE[r]]; }), function (v) { IM.r = v; }, 'الدور') : null, btn(on.length ? 'إلغاء تحديد الكل' : 'تحديد الكل', { on: function () { IM.off = {}; if (on.length) L.forEach(function (x, i) { IM.off[i] = 1; }); draw(); } })]),
      el('div', { class: 'cmx-its is-scroll' }, L.map(function (x, i) { if (q && norm([x.name, x.phone, x.email].join(' ')).indexOf(q) < 0) return null; return itm(!IM.off[i], x.name, [ltr(x.phone || x.email || '')], x.roles ? pill(rolesT(x), 'navy') : null, function () { if (IM.off[i]) delete IM.off[i]; else IM.off[i] = 1; draw(); }); })),
      btn(ST.busy ? 'جارٍ الإضافة…' : 'إضافة ' + W(on.length, 'جهة واحدة', 'جهتين', 'جهات', 'جهة'), { cls: 'pri big', ic: 'plus', disabled: !on.length || !!ST.busy, on: function () { var rows = on.map(function (x) { return { name: x.name, phone: x.phone, email: x.email, ident: x.ident || '', partner_type: x.partner_type || '', note: x.note || '', roles: IM.role ? [IM.r] : x.roles }; }), file = IM.file; act('imp', function () { return file ? rpc('admin_contacts_import_file', { p_rows: rows, p_file: file }) : rpc('admin_contacts_import', { p_rows: rows }); }, 'تم الاستيراد', function (j) { return 'أُضيف ' + num(j.added) + (j.skipped ? ' · تُخطّي ' + num(j.skipped) + ' (مكرر أو ناقص)' : ''); }, function () { IM = null; drop('imp'); reCt(); }); } })]) : null,
    B.length ? box('صفوف لن تُضاف', 'alert', 'saffron', [el('div', { class: 'cmx-list' }, B.slice(0, 200).map(function (x) { return el('div', { class: 'cmx-rc' }, [pill('الصف ' + x.row, 'slate'), el('span', { class: 'cmx-nm' }, [el('b', {}, [x.name || '—'])]), pill(x.why, 'red')]); }))]) : null];
}

/* ════════════════ 4) تجربة العملاء ════════════════ */
var FACE = { 5: '😍', 4: '🙂', 3: '😐', 2: '😕', 1: '😞' }, SCALE = { 5: 'ممتاز', 4: 'جيد جدًا', 3: 'جيد', 2: 'مقبول', 1: 'يحتاج إلى تحسين' }, RS = { new: ['للمراجعة', 'saffron'], approved: ['معتمد', 'green'], rejected: ['مرفوض', 'red'] }, REC = { promoter: ['مروّج', 'green'], passive: ['محايد', 'sky'], detractor: ['منتقد', 'red'] };
function face(v) { return FACE[Math.max(1, Math.min(5, Math.round(Number(v) || 3)))]; }
function ring(p, t, val, tone, s) { var c = TONE[tone], d = Math.max(0, Math.min(100, Number(p) || 0)); return el('div', { class: 'cmx-ring' }, [el('div', { class: 'cmx-ring-c', style: '--p:' + d + ';--a:' + c[2] + ';--b:' + c[3] + ';--d:' + c[1] }, [el('b', {}, [ltr(val)])]), el('span', {}, [el('b', {}, [t]), el('small', {}, [s])])]); }
function hbar(l, p, val, tone) { return el('div', { class: 'cmx-hb' }, [el('span', {}, [l]), el('i', { class: 'is-' + tone }, [el('b', { style: 'width:' + Math.max(0, Math.min(100, p || 0)) + '%' })]), el('em', {}, [val])]); }
function tabCx() { var s = ST.sub.cx, k = Q.kpi('0', ''), n = k && k.kpi ? k.kpi.responses : null; return [subs('cx', [['kpi', 'المؤشرات', 'chart'], ['rev', 'التقييمات', 'star', n], ['rate', 'إعادة الدعوة', 'repeat']])].concat(s === 'rev' ? revs() : s === 'rate' ? rate() : kpis()); }
function kpis() {
  var f = F('kpi'), d = f.d || '0', t = f.tpl && f.tpl !== 'all' ? f.tpl : '', S = Q.kpi(d, t), set = Q.set(), k0 = 'kpi|' + d + '|' + t;
  var bar0 = el('div', { class: 'cmx-bar is-end' }, [el('div', { class: 'cmx-seg', role: 'group', 'aria-label': 'الفترة' }, [['0', 'الكل'], ['30', '30 يومًا'], ['90', '90 يومًا'], ['365', 'سنة']].map(function (x) { return el('button', { type: 'button', class: d === x[0] ? 'is-on' : '', 'aria-pressed': d === x[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { f.d = x[0]; draw(); } }, [x[1]]); })), sel(f.tpl || 'all', tplOpts(), function (v) { f.tpl = v; draw(); }, 'الاستبانة')]);
  if (!S || !set) return [bar0, ST.E[k0] ? fail(k0) : ST.E.set ? fail('set') : wait()]; var K = S.kpi || {}; if (!Number(K.responses)) return [bar0, empty('لا تقييمات في هذه الفترة', null, 'star', 'saffron')];
  var mx = Math.max.apply(null, (S.dist || []).map(function (x) { return Number(x.n); }).concat([1])), P = [['المروّجون', Number(K.promoters) || 0, 'green'], ['المحايدون', Number(K.passives) || 0, 'sky'], ['المنتقدون', Number(K.detractors) || 0, 'red']], tot = P.reduce(function (a, x) { return a + x[1]; }, 0) || 1;
  var qs = (S.questions || []).filter(function (q) { return q.type !== 'text' && (q.avg != null || q.yes != null) && (!t || q.tpl === t); }).map(function (q) { var p = q.type === 'yesno' ? Number(q.yes) : q.type === 'nps10' ? q.avg * 10 : q.avg * 20; return { t: q.t, tpl: q.tpl, p: p, v: q.type === 'yesno' ? dec(q.yes, 0) + '% نعم' : dec(q.avg, 2) + (q.type === 'nps10' ? ' / 10' : ' / 5') }; }).sort(function (a, b) { return a.p - b.p; }), sh = ST.qall ? qs : qs.slice(0, 6);
  return [bar0, el('div', { class: 'cmx-rings' }, [ring(K.csat, 'رضا العملاء', dec(K.csat, 0) + '%', 'green', 'قيّموا 4 فأعلى'), ring((Number(K.nps) + 100) / 2, 'صافي الترويج', dec(K.nps, 0), 'violet', 'من ‎-100 إلى 100'), ring(K.avg * 20, 'متوسط التقييم', dec(K.avg, 2), 'saffron', 'من 5'), ring(K.rate, 'معدل الاستجابة', dec(K.rate, 0) + '%', 'sky', num(K.answered) + ' من ' + num(K.invites) + ' دعوة')]),
    el('div', { class: 'cmx-g2' }, [box('كيف قيّمونا', 'star', 'saffron', [5, 4, 3, 2, 1].map(function (b) { var x = (S.dist || []).filter(function (y) { return Number(y.b) === b; })[0] || { n: 0 }; return hbar(FACE[b] + ' ' + SCALE[b], x.n / mx * 100, num(x.n), b >= 4 ? 'green' : b === 3 ? 'saffron' : 'red'); })),
      box('ولاء العملاء', 'heart', 'red', [el('div', { class: 'cmx-loy' }, P.map(function (x) { return x[1] ? el('i', { class: 'is-' + x[2], style: 'flex:' + x[1] }, [Math.round(x[1] / tot * 100) >= 12 ? Math.round(x[1] / tot * 100) + '%' : '']) : null; })), el('div', { class: 'cmx-leg' }, P.map(function (x) { return el('span', { class: 'is-' + x[2] }, [el('i'), x[0], el('b', {}, [num(x[1])])]); }))]),
      box('الاتجاه الشهري', 'trend', 'teal', [el('div', { class: 'cmx-col' }, (S.trend || []).slice(-8).map(function (m) { return el('div', { title: W(m.n, 'تقييم واحد', 'تقييمان', 'تقييمات', 'تقييمًا') }, [el('b', {}, [dec(m.csat, 0) + '%']), el('i', {}, [el('span', { style: 'height:' + Math.max(4, Number(m.csat) || 0) + '%' })]), el('small', {}, [ltr(m.m)])]); }))]),
      box('حسب الاستبانة', 'layers', 'navy', (S.by_tpl || []).map(function (x) { return hbar(tn(x.tpl), Number(x.avg) * 20, dec(x.avg, 2) + ' · ' + num(x.n), Number(x.avg) >= 4 ? 'green' : Number(x.avg) >= 3 ? 'saffron' : 'red'); }))]),
    sh.length ? box('محاور الأسئلة — الأضعف أولًا', 'list', 'violet', [el('div', { class: 'cmx-hbs' }, sh.map(function (q) { return hbar(q.t, q.p, q.v, q.p >= 80 ? 'green' : q.p >= 60 ? 'saffron' : 'red'); })), qs.length > 6 ? btn(ST.qall ? 'عرض أقل' : 'كل المحاور (' + num(qs.length) + ')', { cls: 'mid', ic: ST.qall ? 'up' : 'down', on: function () { ST.qall = !ST.qall; draw(); } }) : null]) : null];
}
function revs() {
  var f = F('rev'), rf = f.f || 'all', rt = f.tpl && f.tpl !== 'all' ? f.tpl : '', key = 'rev|' + rf + '|' + rt; if (!Q.set()) return [ST.E.set ? fail('set') : wait()];
  var j = need(key, function () { return rpc('admin_survey_responses', { p: { f: rf, tpl: rt, q: '', limit: 200, offset: 0 } }); }), id = ST.view.cx;
  if (/^r:/.test(id)) { var r0 = null; Object.keys(ST.D).forEach(function (k) { if (!r0 && /^rev\|/.test(k)) r0 = (ST.D[k].v.rows || []).filter(function (x) { return x.id === id.slice(2); })[0]; }); if (r0) ST.rv = r0; else r0 = ST.rv && ST.rv.id === id.slice(2) ? ST.rv : null; if (r0) return revView(r0, j ? j.can : true); }
  var b = bar('rev', 'ابحث بالاسم أو رقم تيرا أو التعليق', [['f', 'التصفية', [['all', 'كل التقييمات'], ['new', 'للمراجعة'], ['low', 'تحتاج متابعة'], ['consent', 'يوافق على النشر'], ['published', 'منشورة'], ['comment', 'بتعليق'], ['promoter', 'المروّجون'], ['detractor', 'المنتقدون'], ['rejected', 'المرفوضة']]], ['tpl', 'الاستبانة', tplOpts()]], [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا'], ['low', 'الأقل تقييمًا'], ['high', 'الأعلى تقييمًا']]);
  if (!j) return [b, ST.E[key] ? fail(key) : wait()]; var q = norm(f.q), L = (j.rows || []).filter(function (r) { return !q || norm([(r.person || {}).display, r.tera_id, r.comment].join(' ')).indexOf(q) >= 0; });
  L = f.sort === 'low' || f.sort === 'high' ? L.slice().sort(function (x, y) { return (x.avg - y.avg) * (f.sort === 'low' ? 1 : -1); }) : byDate(L, 'at', f.sort); var P = page('rev', L);
  return [b, P.rows.length ? el('div', { class: 'cmx-grid' }, P.rows.map(function (r) { var s = RS[r.status] || [r.status, 'slate'], low = r.avg != null && Number(r.avg) < Number(j.follow_below) && !r.followed_up, p = r.person || {}; return el('button', { type: 'button', class: 'cmx-c is-rev' + (low ? ' is-low' : ''), 'data-live-ok': '', onclick: function () { ST.rn = ''; open('cx', 'r:' + r.id); } }, [el('span', { class: 'cmx-c-h' }, [el('span', { class: 'cmx-face' }, [face(r.avg)]), el('span', { class: 'cmx-nm' }, [el('b', {}, [p.display || '—']), el('small', {}, [tn(r.tpl)])]), el('span', { class: 'cmx-sc' }, [dec(r.avg, 1)])]),
      r.comment ? el('q', {}, [r.comment]) : null, el('span', { class: 'cmx-c-f' }, [pill(s[0], s[1]), r.published ? pill('منشور', 'teal', 'mega') : null, low ? pill('متابعة', 'red', 'flag') : null, el('span', { class: 'cmx-gr' }), rel(r.at)])]); })) : empty('لا تقييمات بهذه التصفية', null, 'star', 'saffron'), P.nav, Number(j.total) > 200 ? el('p', { class: 'cmx-mute' }, ['يظهر أحدث 200 من ' + num(j.total) + '.']) : null];
}
function revView(r, can) {
  var p = r.person || {}, s = RS[r.status] || [r.status, 'slate'], T = ((Q.set() || {}).templates || []).filter(function (t) { return t.key === r.tpl; })[0] || { questions: [] }, v = ST.vt.cx || 'ans';
  var doA = function (a, t, okS, req) { return function () { var n = String(ST.rn || '').trim(); if (req && n.length < 4) return done(a === 'reject' ? 'اكتب سبب الرفض' : 'اكتب ما تم في المتابعة', '4 أحرف على الأقل.', true); act(a, function () { return rpc('admin_survey_review', { p_id: r.id, p_action: a, p_note: n || null }).then(function (x) { return rpc('admin_survey_responses', { p: { f: 'all', q: r.tera_id || '', limit: 200 } }).then(function (y) { var z = (y.rows || []).filter(function (w) { return w.id === r.id; })[0]; if (z) ST.rv = z; return x; }, function () { return x; }); }); }, t, okS || p.display, function () { ST.rn = ''; dropCx(); }); }; };
  return [backB('cx', 'كل التقييمات'), el('section', { class: 'cmx-vh' }, [el('span', { class: 'cmx-face is-big' }, [face(r.avg)]), el('div', { class: 'cmx-nm' }, [el('h1', {}, [p.display || '—']), el('span', { class: 'cmx-row' }, [pill(dec(r.avg, 2) + ' من 5', 'saffron', 'star'), pill(s[0], s[1]), r.rec && REC[r.rec] ? pill(REC[r.rec][0], REC[r.rec][1]) : null, r.published ? pill(r.featured ? 'منشور ومميّز' : 'منشور', 'teal', 'mega') : null])])]),
    vtabs('cx', [['ans', 'الإجابات', 'list'], ['act', 'المراجعة والنشر', 'mega']]),
    v === 'ans' ? el('div', { class: 'cmx-stk' }, [r.comment ? el('blockquote', { class: 'cmx-quote' }, [r.comment]) : null, box('إجاباته', 'list', 'violet', [(T.questions || []).map(function (q) { var a = (r.answers || {})[q.k]; return el('div', { class: 'cmx-qa' }, [el('span', {}, [q.t]), a === undefined || a === '' ? el('b', {}, ['—']) : q.type === 'scale5' ? el('b', {}, [(FACE[Number(a)] || '') + ' ' + (SCALE[Number(a)] || a)]) : q.type === 'nps10' ? el('b', {}, [a + ' من 10']) : q.type === 'yesno' ? pill(a === 'yes' ? 'نعم' : 'لا', a === 'yes' ? 'green' : 'red') : el('b', {}, [a])]); })]),
      facts([['الاستبانة', tn(r.tpl), 'star', 'saffron'], ['المناسبة', r.ref_label, 'flag', 'violet'], ['رقم تيرا', r.tera_id ? ltr(r.tera_id) : '', 'user', 'teal'], ['المدينة', r.city || p.city, 'layers', 'green'], ['الوسيلة', { whatsapp: 'واتساب', email: 'البريد', platform: 'المنصة' }[r.channel] || r.channel, 'chat', 'sky'], ['التاريخ', dt(r.at), 'cal', 'navy']])])
    : el('div', { class: 'cmx-g2' }, [box('كما يظهر في الرئيسية', 'eye', 'teal', [r.consent_publish ? el('figure', { class: 'cmx-fig' }, [el('span', {}, [face(r.avg)]), el('blockquote', {}, [r.comment || 'بلا تعليق']), el('figcaption', {}, [el('b', {}, [r.consent_name ? p.first_last || '—' : 'عميل منصة تيرا']), r.consent_name && r.city ? ' · ' + r.city : ''])]) : note('info', 'لم يوافق على النشر', 'يبقى تقييمه للاطلاع الداخلي.'), r.reviewed_by ? el('p', { class: 'cmx-mute' }, ['راجعه ' + r.reviewed_by + ' · ' + dt(r.reviewed_at)]) : null, r.note ? note('info', 'ملاحظة المراجعة', r.note) : null]),
      box('القرار', 'check', 'green', !can ? [el('p', { class: 'cmx-mute' }, ['المراجعة لصاحب الصلاحية.'])] : [fld('ملاحظة أو سبب', el('textarea', { rows: '3', class: 'cmx-in', value: ST.rn || '', 'data-fk': 'rn', placeholder: 'سبب الرفض، أو ما تم في المتابعة', oninput: function (e) { ST.rn = e.target.value; } })), el('div', { class: 'cmx-row' }, [
        r.consent_publish && !r.published && r.status !== 'rejected' ? btn('اعتماد ونشر', { cls: 'pri', ic: 'mega', disabled: !!ST.busy, on: doA('publish', 'نُشر التقييم', 'يظهر الآن في الصفحة الرئيسية.') }) : null, r.status === 'new' ? btn('اعتماد بلا نشر', { ic: 'check', disabled: !!ST.busy, on: doA('approve', 'اعتُمد التقييم') }) : null,
        r.published ? btn(r.featured ? 'إلغاء التمييز' : 'تمييز في المقدمة', { ic: 'star', disabled: !!ST.busy, on: doA('feature', 'حُدّث التمييز') }) : null, r.published ? btn('إلغاء النشر', { ic: 'eyex', disabled: !!ST.busy, on: doA('unpublish', 'أُلغي النشر') }) : null,
        !r.followed_up ? btn('تسجيل المتابعة', { ic: 'flag', disabled: !!ST.busy, on: doA('follow', 'سُجّلت المتابعة', '', true) }) : pill('تمت المتابعة', 'green', 'check'), r.status !== 'rejected' ? btn('رفض', { cls: 'redl', ic: 'x', disabled: !!ST.busy, on: doA('reject', 'رُفض التقييم', 'لن يُنشر.', true) }) : null])])])];
}
/* إعادة دعوة التقييم: لمن سدّد ولم يقيّم */
function rk(x) { return x.user_id + ':' + x.contract_no + ':' + x.seq; }
function RA() { return ST.RA || (ST.RA = { per: '90', chk: {}, sel: {}, v: 'who' }); }
function rate() {
  var a = RA(), f = F('ra'), today = day(Date.now()), from = day(Date.now() - (Number(a.per) - 1) * 864e5), rkey = 'ra|' + a.per, rows = need(rkey, function () { return get('/admin/api/reminders/report?from=' + from + '&to=' + today).then(function (j) { return (j.report && j.report.rows) || []; }); });
  var LG = need('ralog', function () { return get('/admin/api/reminders/rate-again/log').then(function (j) { return j.rows || []; }); });
  var sw = el('div', { class: 'cmx-seg is-2' }, [['who', 'لم يقيّموا بعد', 'users'], ['log', 'المُرسل والمجدول', 'hist']].map(function (x) { return el('button', { type: 'button', class: a.v === x[0] ? 'is-on' : '', 'aria-pressed': a.v === x[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { a.v = x[0]; draw(); } }, [ic(x[2], 18), x[1]]); }));
  if (a.v === 'log') return [sw].concat(rateLog(LG)); if (!rows) return [sw, ST.E[rkey] ? fail(rkey) : wait()];
  var U = {}, B = rows.filter(function (x) { if (!x.paid || x.rating || !x.user_id || !x.contract_no || U[rk(x)]) return false; U[rk(x)] = 1; return true; }), nd = B.filter(function (x) { return !a.chk[rk(x)]; }).slice(0, 200);
  if (nd.length && !a.b) { a.b = 1; X().post('/admin/api/reminders/rate-again', { items: nd.map(function (x) { return { user_id: x.user_id, contract_no: x.contract_no, seq: x.seq }; }), dry: true }).then(function (j) { ((j && j.rows) || []).forEach(function (o) { a.chk[rk(o)] = o; }); return (j && j.message) || ''; }, function (e) { return why(e); }).then(function (m) { nd.forEach(function (x) { if (!a.chk[rk(x)]) a.chk[rk(x)] = { can: false, why: m || 'تعذّر الفحص' }; }); a.b = 0; draw(); }); }
  var q = norm(f.q), st = f.st || 'all', L = B.filter(function (x) { var o = a.chk[rk(x)] || {}; return (!q || norm([x.name, x.tera_id, x.contract_no].join(' ')).indexOf(q) >= 0) && (st === 'all' || (st === 'ready' ? o.can : st === 'first' ? o.can && o.first : o.can === false)); }); L = byDate(L, 'at', f.sort); var P = page('ra', L), can = L.filter(function (x) { return (a.chk[rk(x)] || {}).can; }), S = B.filter(function (x) { return a.sel[rk(x)]; }), all = can.length && can.every(function (x) { return a.sel[rk(x)]; });
  return [sw, bar('ra', 'ابحث بالاسم أو رقم العقد', [['st', 'الحالة', [['all', 'كل الحالات'], ['ready', 'جاهزة'], ['first', 'دعوته الأولى'], ['not', 'غير جاهزة']]]]),
    el('div', { class: 'cmx-row is-sp' }, [el('div', { class: 'cmx-seg', role: 'group', 'aria-label': 'فترة السداد' }, [['30', '30 يومًا'], ['90', '90 يومًا'], ['365', 'سنة']].map(function (x) { return el('button', { type: 'button', class: a.per === x[0] ? 'is-on' : '', 'data-live-ok': '', onclick: function () { a.per = x[0]; a.sel = {}; draw(); } }, [x[1]]); })), can.length ? btn(all ? 'إلغاء التحديد' : 'تحديد الجاهزين (' + num(can.length) + ')', { ic: 'check', on: function () { can.forEach(function (x) { if (all) delete a.sel[rk(x)]; else a.sel[rk(x)] = 1; }); draw(); } }) : null]),
    P.rows.length ? el('div', { class: 'cmx-list' }, P.rows.map(function (x) { var o = a.chk[rk(x)], on = !!a.sel[rk(x)]; return el('article', { class: 'cmx-rc is-ct' + (on ? ' is-sel' : '') }, [el('button', { type: 'button', class: 'cmx-ck' + (on ? ' is-on' : ''), disabled: o && o.can ? null : true, 'aria-pressed': on ? 'true' : 'false', 'aria-label': 'تحديد ' + x.name, 'data-live-ok': '', onclick: function () { if (on) delete a.sel[rk(x)]; else a.sel[rk(x)] = 1; draw(); } }, [on ? ic('check', 14, 3.6) : null]), avatar(x.name), el('span', { class: 'cmx-nm' }, [el('b', {}, [x.name || '—']), el('small', {}, [ltr(x.contract_no), ' · الدفعة ' + x.seq + ' · ' + sar(x.amount)])]), el('span', { class: 'cmx-r-p' }, [!o ? pill('جارٍ الفحص…', 'slate') : o.can ? pill(o.first ? 'دعوته الأولى' : 'جاهزة', 'green', 'check') : pill(o.why || 'غير جاهزة', 'slate')]), btn('معاينة', { cls: 'sm', ic: 'eye', on: function () { ratePv(x); } })]); })) : empty(B.length ? 'لا نتائج بهذه التصفية' : 'لا أحد بانتظار التقييم', B.length ? null : 'اختر فترة أطول.', 'star', 'saffron'), P.nav,
    S.length ? el('div', { class: 'cmx-sbar' }, [el('b', {}, [W(S.length, 'دعوة واحدة', 'دعوتان', 'دعوات', 'دعوة')]), btn('إرسال أو جدولة', { cls: 'teal', ic: 'send', on: function () { ST.modal = { k: 'rate', S: S, m: 'now', d: today, to: day(Date.now() + 6 * 864e5), h: 10, mi: 0, ev: 2 }; drawOv(); } }), btn('', { cls: 'glass ic', ic: 'x', aria: 'إلغاء التحديد', on: function () { a.sel = {}; draw(); } })]) : null];
}
function ratePv(x) { var M = ST.modal = { k: 'ratepv', x: x, c: 'whatsapp' }; drawOv(); X().post('/admin/api/reminders/rate-again/preview', { user_id: x.user_id, contract_no: x.contract_no, seq: x.seq }).then(function (j) { if (j && j.ok) M.V = j; else M.err = (j && j.message) || 'تعذّرت المعاينة.'; }, function (e) { M.err = why(e); }).then(drawOv); }
function rateRuns(M) { var p = function (n) { return (n < 10 ? '0' : '') + n; }, t = 'T' + p(M.h) + ':' + p(M.mi) + ':00+03:00', out = []; if (M.m === 'at') return Date.parse(M.d + t) > Date.now() - 6e4 ? [M.d + t] : []; for (var d = Date.parse(M.d + 'T12:00:00Z'), e = Date.parse(M.to + 'T12:00:00Z'), i = 0; d <= e && i < 60; d += M.ev * 864e5, i++) { var k = new Date(d).toISOString().slice(0, 10) + t; if (Date.parse(k) > Date.now() - 6e4) out.push(k); } return out; }
function rateSend(M, force) {
  var I = M.S.map(function (x) { return { user_id: x.user_id, contract_no: x.contract_no, seq: x.seq }; }), after = function () { var a = RA(); a.sel = {}; a.chk = {}; drop('ralog'); };
  if (M.m !== 'now') { var r = rateRuns(M); if (!r.length || r.length > 30) { M.err = r.length ? 'الحد 30 موعدًا — قصّر الفترة.' : 'اختر موعدًا قادمًا.'; return drawOv(); } return act('rate', function () { return post('/admin/api/reminders/rate-again/queue', { items: I, runs: r, rep: M.m === 'rep' }); }, 'جُدولت الدعوات', W(r.length, 'موعد واحد', 'موعدان', 'مواعيد', 'موعدًا') + ' تبدأ ' + r[0].slice(0, 10), after); }
  act('rate', function () { var out = [], go = function (i) { if (i >= I.length) return Promise.resolve(out); return X().post('/admin/api/reminders/rate-again', { items: I.slice(i, i + 50), force: !!force }).then(function (j) { if (j && j.error === 'quiet_hours') { M.quiet = true; throw new Error(j.message || 'الوقت الآن خارج أوقات الإرسال للعملاء.'); } if (!j || j.ok !== true) throw new Error((j && j.message) || 'تعذّر الإرسال.'); out = out.concat(j.rows || []); return go(i + 50); }); }; return go(0); }, function (o) { return o.some(function (x) { return x.ok; }) ? 'أُرسلت دعوات التقييم' : 'لم تُرسل أي دعوة'; }, function (o) { return 'وصلت ' + num(o.filter(function (x) { return x.ok; }).length) + ' من ' + num(o.length) + '.'; }, after);
}
function rateLog(L) {
  if (!L) return [ST.E.ralog ? fail('ralog') : wait()]; if (!L.length) return [empty('لا دعوات مُرسلة أو مجدولة', null, 'hist', 'navy')]; var S = { pending: ['بانتظار موعده', 'saffron', 'clock'], running: ['جارٍ الإرسال', 'sky', 'send'], done: ['نُفّذ', 'green', 'check'], cancelled: ['أُلغي', 'slate', 'x'] }, P = page('ral', L), seen = {};
  var cx = function (u, t, s) { return function () { ask({ t: t, s: s, ic: 'x', yes: 'نعم، ألغِ', red: true, on: function () { act('rx', function () { return post(u, {}); }, 'أُلغي الإرسال المجدول', '', function () { drop('ralog'); }); } }); }; };
  return [el('div', { class: 'cmx-list' }, P.rows.map(function (q) { var s = S[q.status] || [q.status, 'slate'], fs = q.series && q.status === 'pending' && !seen[q.series]; if (fs) seen[q.series] = 1; return el('article', { class: 'cmx-rc' }, [tile(q.series ? 'repeat' : 'cal', q.series ? 'violet' : 'sky', 42), el('span', { class: 'cmx-nm' }, [el('b', {}, [dt(q.run_at)]), el('small', {}, [W(q.n, 'عميل واحد', 'عميلان', 'عملاء', 'عميلًا') + (q.status === 'done' ? ' · وصلت ' + num(q.ok) + ' من ' + num(q.sent) : '') + (q.error ? ' · ' + q.error : '')])]), el('span', { class: 'cmx-r-p' }, [q.series ? pill('متكرر', 'violet') : null, pill(s[0], s[1], s[2])]),
    q.status === 'pending' ? el('span', { class: 'cmx-row' }, [btn('إلغاء', { cls: 'sm', on: cx('/admin/api/reminders/queue/' + encodeURIComponent(q.id) + '/cancel', 'إلغاء هذا الموعد؟', dt(q.run_at)) }), fs ? btn('إلغاء السلسلة', { cls: 'sm redl', on: cx('/admin/api/reminders/rate-again/series/' + encodeURIComponent(q.series) + '/cancel', 'إلغاء كل المواعيد القادمة؟', 'تتوقف السلسلة كاملة.') }) : null]) : null]); })), el('div', { class: 'cmx-bar is-end' }, [sel(F('ral').size, SIZES, function (v) { F('ral').size = v; ST.pg.ral = 1; draw(); }, 'عدد المعروض')]), P.nav];
}

/* ════════ النوافذ الوسطى ════════ */
function modal() {
  var M = ST.modal; if (!M) return null; var t, b = [], f = [], g = 'check', tone = 'teal', x = function () { if (ST.busy) return; ST.modal = null; draw(); };
  if (M.k === 'ask') { t = M.t; g = M.ic; tone = M.red ? 'red' : 'teal'; if (M.s) b = [el('p', { class: 'cmx-md-s' }, [M.s])]; f = [btn('تراجع', { cls: 'big', disabled: !!ST.busy, on: x }), btn(ST.busy ? 'جارٍ…' : M.yes, { cls: 'big grow ' + (M.red ? 'red' : 'pri'), disabled: !!ST.busy, on: M.on })]; }
  else if (M.k === 'set') { t = 'إعدادات التواصل'; g = 'gear'; tone = 'slate'; b = [el('div', { class: 'cmx-lg is-2' }, [['قوالب الرسائل', 'file', 'navy', 'sys-msgc'], ['أوقات الإرسال', 'clock', 'saffron', 'sys-csend'], ['تجربة العملاء', 'star', 'violet', 'sys-cx'], ['الرد الآلي', 'bot', 'teal', 'sys-bot']].map(function (s) { return el('button', { type: 'button', class: 'cmx-lc', 'data-live-ok': '', onclick: function () { ST.modal = null; drawOv(); A().go('other', s[3]); } }, [tile(s[1], s[2], 52, true), el('b', {}, [s[0]])]); }))]; f = [btn('إغلاق', { cls: 'big grow', on: x })]; }
  else if (M.k === 'send') { var T = tpl(), C = chans(T).concat(T.kind === 'survey' ? [] : ['inbox']), n = count(), it = T.pay ? items().length : 0; t = 'تأكيد الإرسال'; g = 'send'; tone = 'red'; b = [facts([['الرسالة', T.name, 'chat', 'violet'], ['المستلمون', T.reqk ? (PD[SN.rq.user_id] || {}).name || SN.nm[SN.rq.user_id] : W(n, 'مستلم واحد', 'مستلمان', 'مستلمين', 'مستلمًا'), 'users', 'teal'], it ? ['الرسائل', W(it, 'رسالة واحدة', 'رسالتان مستقلتان', 'رسائل مستقلة', 'رسالة مستقلة'), 'layers', 'saffron'] : null, ['الوسائل', C.map(function (c) { return CHS[c][0]; }).join(' · '), 'send', 'sky']]), note('warn', 'لا يمكن التراجع بعد الإرسال', 'تصل الرسالة للمستلمين فورًا.')]; f = [btn('رجوع', { cls: 'big', disabled: !!ST.busy, on: x }), btn(ST.busy ? 'جارٍ الإرسال…' : 'نعم، أرسل الآن', { cls: 'big grow pri', ic: 'send', disabled: !!ST.busy, on: doSend })]; }
  else if (M.k === 'list') { t = M.id ? 'إعادة تسمية القائمة' : 'قائمة جديدة'; g = 'list'; tone = 'violet'; b = [fld('اسم القائمة', el('input', { class: 'cmx-in', maxlength: '60', value: M.name, 'data-fk': 'ln', placeholder: 'مثال: عملاء الرياض المميزون', oninput: function (e) { M.name = e.target.value; } }))]; f = [btn('إلغاء', { cls: 'big', on: x }), btn(ST.busy ? 'جارٍ…' : 'حفظ', { cls: 'big grow pri', ic: 'check', disabled: !!ST.busy, on: function () { var v = String(M.name).trim(); if (!v) { M.err = 'اكتب اسم القائمة.'; return drawOv(); } act('ls', function () { return rpc('admin_contact_list_save', { p_id: M.id || null, p_name: v }); }, M.id ? 'حُفظ الاسم' : 'أُنشئت القائمة', '«' + v + '»', reCt); } })]; }
  else if (M.k === 'tolist') { t = 'إضافة إلى قائمة'; g = 'list'; tone = 'violet'; b = [el('div', { class: 'cmx-its' }, ST.D.ct.v.lists.map(function (l) { return itm(M.id === l.id, l.name, W((l.members || []).length, 'جهة واحدة', 'جهتان', 'جهات', 'جهة'), null, function () { M.id = l.id; drawOv(); }); }))]; f = [btn('إلغاء', { cls: 'big', on: x }), btn(ST.busy ? 'جارٍ…' : 'إضافة ' + W(M.S.length, 'جهة واحدة', 'جهتين', 'جهات', 'جهة'), { cls: 'big grow pri', ic: 'plus', disabled: !M.id || !!ST.busy, on: function () { act('tl', function () { return M.S.reduce(function (p, c) { return p.then(function () { return rpc('admin_contact_list_set', { p_list: M.id, p_contact: c.id, p_on: true }); }); }, Promise.resolve()); }, 'أُضيفت إلى القائمة', '', function () { SEL = {}; reCt(); }); } })]; }
  else if (M.k === 'ratepv') { var V = M.V && M.V.preview, CH = [['whatsapp', 'wa'], ['email', 'email'], ['push', 'push'], ['inbox', 'inbox']].filter(function (c) { return V && V[c[1]]; }); t = 'كما تصل ' + (M.x.name || 'العميل'); g = 'eye'; tone = 'saffron';
    b = [!V ? (M.err ? null : wait()) : el('div', { class: 'cmx-side' }, [el('div', { class: 'cmx-ph-t' }, CH.map(function (c) { return el('button', { type: 'button', class: M.c === c[0] ? 'is-on' : '', 'data-live-ok': '', onclick: function () { M.c = c[0]; drawOv(); } }, [ic(CHS[c[0]][1], 19), el('span', {}, [c[0] === 'push' ? 'الإشعار' : CHS[c[0]][0]])]); })), el('div', { class: 'cmx-ph is-' + M.c }, [el('div', { class: 'cmx-ph-n' }), M.c === 'whatsapp' ? el('div', { class: 'cmx-ph-bar' }, [el('span', {}, ['ت']), el('b', {}, ['منصة تيرا'])]) : null, el('div', { class: 'cmx-ph-s' }, screen(M.c, { whatsapp: { first: { img: (V.wa || {}).img, text: [(V.wa || {}).head ? '*' + V.wa.head + '*' : '', (V.wa || {}).body || ''].filter(Boolean).join('\n'), foot: (V.wa || {}).footer, buttons: (V.wa || {}).buttons || ['ابدأ الاستبانة'] } }, email: V.email, push: V.push, inbox: { title: (V.inbox || {}).title, body: (V.inbox || {}).text || (V.inbox || {}).body } }))])])]; f = [btn('إغلاق', { cls: 'big grow', on: x })]; }
  else if (M.k === 'rate') { t = 'إعادة دعوة التقييم'; g = 'repeat'; tone = 'violet'; var rr = M.m === 'now' ? [] : rateRuns(M), H = []; for (var h = 0; h < 24; h++) H.push([h, clock(h, 0)]);
    b = [el('div', { class: 'cmx-seg is-3' }, [['now', 'الآن', 'send'], ['at', 'في موعد', 'cal'], ['rep', 'متكررة', 'repeat']].map(function (m) { return el('button', { type: 'button', class: M.m === m[0] ? 'is-on' : '', 'aria-pressed': M.m === m[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { M.m = m[0]; M.err = ''; M.quiet = false; drawOv(); } }, [ic(m[2], 17), m[1]]); })),
      M.m === 'now' ? note('info', W(M.S.length, 'عميل واحد', 'عميلان', 'عملاء', 'عميلًا'), 'من قيّم لا تصله الدعوة.') : el('div', { class: 'cmx-form' }, [dateFld(M.m === 'rep' ? 'من تاريخ' : 'اليوم', M.d, function (v) { M.d = v; drawOv(); }, day(Date.now())), M.m === 'rep' ? dateFld('إلى تاريخ', M.to, function (v) { M.to = v; drawOv(); }, M.d) : null, fld('الساعة', sel(M.h, H, function (v) { M.h = Number(v); drawOv(); }, 'الساعة')), M.m === 'rep' ? fld('التكرار', sel(M.ev, [[1, 'يوميًا'], [2, 'كل يومين'], [3, 'كل 3 أيام'], [7, 'أسبوعيًا']], function (v) { M.ev = Number(v); drawOv(); }, 'التكرار')) : null]),
      M.m !== 'now' ? note(rr.length && rr.length <= 30 ? 'info' : 'warn', rr.length ? W(rr.length, 'موعد واحد', 'موعدان', 'مواعيد', 'موعدًا') : 'لا مواعيد قادمة', rr.length > 30 ? 'الحد 30 موعدًا.' : M.m === 'rep' ? 'تتوقف تلقائيًا لمن يقيّم.' : '') : null];
    f = [btn('إلغاء', { cls: 'big', disabled: !!ST.busy, on: x }), M.quiet ? btn('أرسل رغم ذلك', { cls: 'big grow red', ic: 'send', disabled: !!ST.busy, on: function () { M.quiet = false; M.err = ''; rateSend(M, true); } }) : btn(ST.busy ? 'جارٍ…' : M.m === 'now' ? 'أرسل الآن' : 'جدولة', { cls: 'big grow pri', ic: M.m === 'now' ? 'send' : 'cal', disabled: !!ST.busy || (M.m !== 'now' && (!rr.length || rr.length > 30)), on: function () { rateSend(M); } })]; }
  return el('div', { class: 'cmx-ov', onmousedown: function (e) { if (e.target === e.currentTarget) x(); } }, [el('div', { class: 'cmx-md', role: 'dialog', 'aria-modal': 'true', 'aria-label': t }, [el('header', {}, [tile(g, tone, 58, true), el('h2', {}, [t])]), el('div', { class: 'cmx-md-b' }, b.concat([M.err ? note('bad', 'لم يُنفَّذ', M.err) : null])), el('footer', {}, f)])]);
}
function toast() { var T = ST.toast; return !T ? null : el('div', { class: 'cmx-ov is-t', onclick: function () { ST.toast = null; drawOv(); } }, [el('div', { class: 'cmx-ok', role: 'status' }, [tile(T.bad ? 'alert' : 'check', T.bad ? 'red' : 'green', 84, true), el('b', {}, [T.t]), T.s ? el('span', {}, [T.s]) : null, btn('حسنًا', { cls: 'big', on: function () { ST.toast = null; drawOv(); } })])]); }

/* ════════ الرسم ════════ */
function keep(fn) { var a = document.activeElement, k = a && a.getAttribute && a.getAttribute('data-fk'), s = null, e = null; if (k) { try { s = a.selectionStart; e = a.selectionEnd; } catch (x) { void x; } } fn(); if (k) { var n = document.querySelector('[data-fk="' + k + '"]'); if (n && n !== document.activeElement) { n.focus({ preventScroll: true }); try { if (s != null) n.setSelectionRange(s, e); } catch (x) { void x; } } } }
function drawOv() {
  var h = document.getElementById('cmx-ovh'), on = R.isConnected; if (!h) { h = el('div', { id: 'cmx-ovh', class: 'cmx', dir: 'rtl' }); document.body.appendChild(h); }
  keep(function () { h.innerHTML = ''; if (!on) return; var m = modal(), t = toast(); if (m) h.appendChild(m); if (t) h.appendChild(t); });
}
function body() { return ST.tab === 'tk' ? tabTk() : ST.tab === 'dir' ? tabDir() : ST.tab === 'cx' ? tabCx() : tabSend(); }
function paint() {
  var K; try { K = head().concat([el('div', { class: 'cmx-body', 'data-tab': ST.tab }, body())]); } catch (e) { try { console.error('[comm]', e); } catch (x) { void x; } K = [note('bad', 'تعذّر عرض الصفحة', 'حدّث الصفحة ثم حاول مرة أخرى.')]; }
  var y = window.scrollY, sc = {}; [].forEach.call(R.querySelectorAll('.cmx-ph-s,.cmx-subs,.cmx-exl,.cmx-its.is-scroll,.cmx-msgs,.cmx-tabs'), function (n, i) { sc[n.className + i] = [n.scrollTop, n.scrollLeft]; });
  keep(function () { R.innerHTML = ''; K.forEach(function (k) { if (k) R.appendChild(k); }); });
  [].forEach.call(R.querySelectorAll('.cmx-ph-s,.cmx-subs,.cmx-exl,.cmx-its.is-scroll,.cmx-msgs,.cmx-tabs'), function (n, i) { var p = sc[n.className + i]; if (p) { n.scrollTop = p[0]; n.scrollLeft = p[1]; } });
  try { if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); } catch (e) { void e; }
}
function draw() { if (!R.isConnected && !draw.first) return; paint(); drawOv(); }
function run(key) {
  var m = KEYS[key] || ['', ''], T = tabs(); if (!T.length) return el('div', { class: 'cmx' }, [empty('لا أقسام متاحة لصلاحيتك هنا', null, 'lock', 'slate')]);
  if (ST.key !== key) { if (!ST.hop && m[0]) { ST.view[m[0]] = ''; if (m[1]) ST.sub[m[0]] = m[1]; } ST.key = key; ST.modal = null; }
  ST.hop = false; if (m[0]) ST.tab = m[0]; if (!T.some(function (t) { return t[0] === ST.tab; })) ST.tab = T[0][0];
  try { var ad = X().adm; if (ad && ad.tst && ST.tab === 'tk') { ST.view.tk = ''; ST.sub.tk = ad.tst === 'new' ? 'new' : ad.tst === 'all' ? 'all' : 'open'; F('tk').q = ''; F('tk').asg = 'all'; ad.tst = ''; } } catch (e) { void e; }
  draw.first = true; paint(); draw.first = false; setTimeout(drawOv, 0); return R;
}
function reg() {
  var a = window.__teraApp; if (!a || typeof a.page !== 'function' || typeof a.cmx !== 'function') return false;
  Object.keys(KEYS).forEach(function (k) { if (k === 'cu-comms') return; a.page(k, 'مركز التواصل', ['chat-circle-dots', 'sky'], function () { return run(k); }, ''); }); return true;
}
window.__commRun = run;
/* فتح مركز الإرسال بمستلمين أو قالب محددين — من أي مكان في المنصة */
window.__commSend = function (o) { o = o || {}; SN = newSend(); if (o.ids && o.ids.length) { SN.mode = 'pick'; SN.ids = o.ids.slice(); SN.step = 2; } if (o.grp) { SN.grp = o.grp; SN.step = 2; } if (o.tpl) SN.tpl = o.tpl; if (o.ch === 'whatsapp' || o.ch === 'email' || o.ch === 'push') SN.chs = [o.ch]; else if (o.ch === 'whatsapp_email') SN.chs = ['whatsapp', 'email']; goTab('send', 'new'); };
/* فتح مراسلة بعينها — من ملف العميل والإشعارات */
window.__commTicket = function (ref) { if (ref) goTab('tk', '', ref); };
window.__commState = ST; /* للفحص فقط */
/* مغادرة القسم تُغلق نوافذه */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (ST.modal || ST.toast) && !ST.busy) { ST.modal = null; ST.toast = null; draw(); } });
if (!reg()) (window.__crqQ = window.__crqQ || []).push(reg);
})();
