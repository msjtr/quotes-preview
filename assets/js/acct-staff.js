/* v2076 — «طلبات الحسابات» (قسم العملاء) — مطابقة للتصوّر المعتمد بألوانه وأشكاله (البلاطات ثلاثية الأبعاد والأيقونات الخطية)، للويب والجوال.
 * وحدة مستقلة كـ crq-staff.js وpq-staff.js: المنصة تعطي مكان الصفحة ورأسها ورمز الجلسة، والقاعدة تفرض كل قاعدة وصلاحية.
 * الرأس: «يحتاج إجراءً الآن» + إعدادات القسم، ثم أربعة تبويبات تبقى ظاهرة في كل الصفحات الداخلية للرجوع منها.
 * تحت كل تبويب تبويبات فرعية (لا قوائم مكدّسة): لم يُكملوا التسجيل (جدد · منقولون) · طلبات التوثيق (بحالاتها) · تحديث الملف · التدشين.
 * صفحة طلب التوثيق: الحقائق والمسار و«المطلوب الآن»، ثم المطابقة (الأقسام جانبًا + نسبة الإنجاز + البند) · المستندات · المراسلات · السجل.
 * كل إجراء يُنهى بشاشة تأكيد في الوسط. الأسباب والقيم من المنصة نفسها — لا خيارات مخترعة. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;

var KOF = { 'new': 'cu-new', ver: 'cu-pf-ver', upd: 'cu-pf-req', lnc: 'cu-pf-launch' };
var TOF = { 'cu-new': 'new', 'cu-pf-ver': 'ver', 'cu-pf-req': 'upd', 'cu-pf-launch': 'lnc' };
var TITLE = 'طلبات الحسابات';

/* ── الأيقونات الخطية والبلاطة ثلاثية الأبعاد — كما في التصوّر المعتمد، ولكل إجراء أيقونته وحده ── */
var IC = {
  user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 4-8 11-9-1 7-5 10-9 11zM15 9.5h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', inbox: 'M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z', pin: 'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 11a3 3 0 1 0-1-5.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.4', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', alert: 'M12 3l9.5 17H2.5L12 3zM12 10v4M12 17.5v.01',
  ret: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4', chat: 'M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.2A8 8 0 1 1 21 12z',
  hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2', assign: 'M15 21a6 6 0 0 0-12 0M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6', send: 'M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', down: 'M6 9l6 6 6-6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  film: 'M4 4h16v16H4zM4 9h16M4 15h16M9 4v5M15 4v5M9 15v5M15 15v5', crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z', layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  note: 'M5 4h14v12l-4 4H5zM15 20v-4h4M8 9h8M8 13h5',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', resend: 'M4 11a8 8 0 0 1 14.3-4.9M20 13a8 8 0 0 1-14.3 4.9M19 3v4h-4M5 21v-4h4', up: 'M12 19V6M6 12l6-6 6 6',
  idcard: 'M3 5h18v14H3zM7 15a2.5 2.5 0 0 1 5 0M9.5 11.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM14.5 9.5H18M14.5 13H18', undo: 'M3 7v6h6M3.5 13A9 9 0 1 0 6 6.3L3 9',
  bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18', play: 'M7 4l13 8-13 8z', pause: 'M7 4h3v16H7zM14 4h3v16h-3z', mon: 'M3 4h18v12H3zM8 20h8M12 16v4', mob: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2', siren: 'M7 18v-6a5 5 0 0 1 10 0v6M5 21h14M12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4'
};
var TONE = { teal: ['axTeal', '#06707A', '#63E2E0', '#0AA5AD'], navy: ['axNavy', '#14295C', '#6C8FDC', '#1D3F86'], saffron: ['axSaf', '#B8650F', '#FFD27A', '#F0962A'],
  sky: ['axSky', '#1C5F94', '#A4E0F8', '#2E8FD0'], green: ['axGreen', '#137148', '#5EE0A0', '#22A86B'], red: ['axRed', '#A8321F', '#FF8A75', '#EB5A45'],
  violet: ['axVio', '#4B35B0', '#A18BFF', '#7559F0'], slate: ['axSlate', '#5A6577', '#AAB4C3', '#7C8899'] };
function defs() {
  if (document.getElementById('ax-defs')) return;
  var h = '<svg id="ax-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="axgsh"><stop offset="0" stop-color="#07152E" stop-opacity=".34"/><stop offset="1" stop-color="#07152E" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="axrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    Object.keys(TONE).map(function (k) { var t = TONE[k]; return '<linearGradient id="' + t[0] + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[2] + '"/><stop offset="1" stop-color="' + t[3] + '"/></linearGradient>'; }).join('') +
    '<clipPath id="axclip"><rect x="10" y="7" width="80" height="80" rx="25"/></clipPath></defs></svg>';
  document.body.insertAdjacentHTML('afterbegin', h);
}
function svg(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
function tile(g, tone, w) { defs(); var t = TONE[tone] || TONE.teal; w = w || 40; var hh = Math.round(w * 1.12);
  return svg('<svg class="ax-tile" viewBox="0 0 100 112" width="' + w + '" height="' + hh + '" aria-hidden="true"><ellipse cx="50" cy="101" rx="38" ry="8" fill="url(#axgsh)"/><rect x="10" y="17" width="80" height="80" rx="25" fill="' + t[1] + '"/><rect x="10" y="7" width="80" height="80" rx="25" fill="url(#' + t[0] + ')"/><g clip-path="url(#axclip)"><ellipse cx="34" cy="14" rx="58" ry="30" fill="#fff" opacity=".2"/></g><rect x="11.5" y="8.5" width="77" height="77" rx="23.5" fill="none" stroke="url(#axrim)" stroke-width="2"/><g transform="translate(29,26) scale(1.75)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + (IC[g] || IC.check) + '"/></g></svg>'); }
function ic(g, sz, sw) { return svg('<svg class="ax-i" width="' + (sz || 18) + '" height="' + (sz || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[g] || IC.check) + '"/></svg>'); }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function add(c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) { c.forEach(add); return; } n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
  return n;
}
/* زر: cls = pri (كحلي) · ok · red · out (أبيض) · teal (فيروزي محدد) · vio (بنفسجي) · ic (مربع أيقونة) · big · wide · full · grow */
function btn(label, o) { o = o || {}; return el('button', { type: 'button', class: 'ax-b' + (o.cls ? ' ' + o.cls.split(' ').map(function (c) { return 'is-' + c; }).join(' ') : ''), disabled: o.disabled ? true : null, title: o.title || null, 'aria-label': o.aria || null, 'data-live-ok': '',
  onclick: function (ev) { if (o.stop) ev.stopPropagation(); if (o.on) o.on(ev); } }, [o.ic ? ic(o.ic, o.sz || 18, o.sw) : null, label ? el('span', {}, [label]) : null]); }
function pill(t, fg, bg) { return el('span', { class: 'ax-pill', style: 'background:' + bg + ';color:' + fg }, [t]); }
function ltr(t) { return el('bdi', { dir: 'ltr' }, [String(t == null ? '' : t)]); }
function day(t) { if (!t) return '—'; try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); } catch (e) { return String(t).slice(0, 10); } }
function dt(t) { if (!t) return '—'; try { return day(t) + ' ' + new Date(t).toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit' }); } catch (e) { return String(t); } }
function rel(t) {
  if (!t) return '—'; var d = (Date.now() - new Date(t).getTime()) / 6e4; if (!(d >= 0)) return day(t);
  if (d < 1) return 'الآن'; if (d < 60) { var m = Math.round(d); return 'قبل ' + (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? m + ' دقائق' : m + ' دقيقة'); }
  var h = Math.round(d / 60); if (h < 24) return 'قبل ' + (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? h + ' ساعات' : h + ' ساعة');
  var n = Math.round(h / 24); if (n === 1) return 'أمس'; return 'قبل ' + (n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يومًا');
}
function num(n) { return (Number(n) || 0).toLocaleString('en-US'); }
var ONE = { 'بندًا بانتظار المطابقة': 'بند بانتظار المطابقة', 'بندًا غير مطابق': 'بند غير مطابق', 'بندًا متبقيًا': 'بند متبقٍ', 'بندًا مطابقًا': 'بند مطابق', 'بندًا': 'بند', 'تذكيرًا مُرسلًا': 'تذكير مُرسل',
  'تعديلًا': 'تعديل', 'حقلًا معدّلًا': 'حقل معدّل', 'حقلًا ناقصًا': 'حقل ناقص', 'حقلًا': 'حقل', 'مرفقًا': 'مرفق' };
function cnt(n, one, many) { n = Number(n) || 0; return n + ' ' + (n >= 3 && n <= 10 ? many : n <= 2 ? (ONE[one] || one) : one); }
var ERR = { not_pending: 'الطلب ليس قيد المراجعة.', self_decision: 'لا يراجع صاحب الملف ملفه بنفسه.', staff_required: 'الإسناد لموظف نشط فقط.', no_permission: 'لا تملك صلاحية هذا الإجراء.',
  not_received: 'استلم الطلب أولًا.', note_required: 'اكتب الملاحظة أولًا.', not_found: 'الطلب غير موجود.', reason_required: 'اكتب السبب أولًا.', value_required: 'أدخل القيمة الجديدة.', same_value: 'القيمة لم تتغيّر.',
  bad_option: 'القيمة ليست من خيارات الحقل.', bad_date: 'التاريخ غير صالح.', no_file: 'لا يوجد ملف مرفوع لهذا البند.', recent: 'أُرسل له طلب الإكمال خلال آخر 20 ساعة.', no_phone: 'لا يوجد رقم جوال صالح.',
  no_contact: 'الرقم غير مسجّل في واتساب المنصة بعد.', opted_out: 'أوقف صاحب الرقم استقبال رسائل المنصة.', not_allowed: 'الرقم لم يوافق على استقبال الرسائل.', already_submitted: 'أرسل العميل ملفه للتوثيق — لا حاجة للتذكير.',
  rate_limited: 'بلغت حد الإرسال لهذه الساعة — حاول لاحقًا.', too_soon: 'أُرسل له طلب الإكمال خلال آخر ساعة — انتظر قليلًا.', day_cap: 'أُرسلت له 3 رسائل خلال 24 ساعة — يكفي اليوم، تواصل معه هاتفيًا.',
  migrated: 'عميل منقول من النظام السابق — له رسالته الخاصة.', session_invalid: 'انتهت الجلسة — أعد الدخول.', not_authenticated: 'انتهت الجلسة — أعد الدخول.', not_approved: 'الملف غير معتمد بعد.',
  already_launched: 'الحساب مُدشَّن مسبقًا.', not_active: 'الحساب غير نشط.', not_client: 'الحساب ليس عميلًا.', not_launched: 'الحساب غير مُدشَّن.', forbidden: 'لا تملك الصلاحية.', bad_points: 'النقاط أعداد من 0 إلى 100000.',
  has_pending: 'بنود بانتظار المطابقة.', has_mismatch: 'بنود غير مطابقة — الأنسب «إعادة للعميل».', identity_field: 'حقول الهوية تُصحَّح من صاحب الملف.', not_editable: 'المرفقات تُستبدل من صاحب الملف.' };
function code(e) { var m = String((e && e.message) || ''); return (m.match(/\(([a-z_]+)\)\.?$/) || [])[1] || (/^[a-z_]+$/.test(m) ? m : ''); }
function why(e) { var c = code(e), m = String((e && e.message) || ''); return c && ERR[c] ? ERR[c] : (m || 'تعذّر تنفيذ الإجراء.'); }
function A() { return window.__teraApp || {}; }
function rpc(fn, args) { return A().rpc(fn, args || {}); }
function X() { return A().acx || {}; }
function meId() { try { var m = A().me() || {}; return m.id || m.user_id || ''; } catch (e) { return ''; } }

/* ── الحالة ── */
var ST = { missMsg: {}, asgDet: {}, asgOpen: '', asgPick: {}, tab: 'ver', sub: { 'new': 'new', ver: '', upd: 'pending', lnc: 'wait' }, view: '', id: '', D: null, loading: false, err: '', busy: '', modal: null, toast: null,
  f: { q: '', type: 'all', asg: 'all', sort: 'new', size: '10' }, pg: {}, rq: {}, miss: {}, missQ: {} };
var R = el('div', { class: 'ax', dir: 'rtl' });

var VST = { submitted: ['بانتظار الاستلام', '#8A4E08', '#FFF1DC', 'saffron', 'clock'], review: ['قيد المطابقة', '#1D4ED8', '#E6EEF8', 'sky', 'shield'], escalated: ['بانتظار قرار المشرف العام', '#5B3FD0', '#EFEBFF', 'violet', 'crown'],
  returned: ['أُعيد للعميل', '#B42318', '#FDECEA', 'red', 'ret'], approved: ['معتمد', '#12795C', '#E4F5EE', 'green', 'check'], rejected: ['مرفوض', '#B42318', '#FDECEA', 'red', 'x'] };
function vst(r) { var s = r.status; if (s === 'received' || s === 'under_review' || s === 'in_review') return r.escalated_at ? 'escalated' : 'review'; return s; }
function typeOf(r) { return r.role === 'staff' ? ['موظف', '#1E3A8A', '#E6ECF7'] : r.migrated ? ['منقول', '#5B3FD0', '#EFEBFF'] : ['جديد', '#067A82', '#E2F4F5']; }
var TIER = { plus: ['تيرا بلس', 'Terra Plus'], premium: ['تيرا بريميوم', 'Terra Premium'], elite: ['تيرا إيليت', 'Terra Elite'] };
var BLK = { personal: ['المعلومات الشخصية', 'teal', 'user'], address: ['العنوان الوطني', 'navy', 'home'], contact: ['بيانات التواصل', 'sky', 'phone'], emergency: ['جهة الطوارئ', 'red', 'siren'], bank: ['الحساب البنكي', 'saffron', 'bank'], docs: ['المستندات', 'violet', 'file'] };
var EVK = { item_edit: 'تعديل قيمة من المراجِع', item_reset: 'إلغاء مطابقة بند', section_reset: 'إلغاء مطابقة قسم', created: 'أُنشئ الطلب', submitted: 'أرسل العميل الملف للتوثيق', resubmitted: 'أعاد العميل إرسال الملف', received: 'استُلم للمراجعة',
  assigned: 'إسناد', unassigned: 'إلغاء الإسناد', item_match: 'بند مطابق', item_mismatch: 'بند غير مطابق', approved: 'اعتُمد الملف', returned: 'أُعيد للعميل', rejected: 'رُفض الطلب', note: 'ملاحظة داخلية', client_note: 'رسالة للعميل',
  reopened: 'أُعيد فتحه', seed_refill: 'تحديث البنود', escalated: 'رُفع للمشرف العام', reclaimed: 'سُحب من العميل' };
var EVC = { approved: '#12795C', item_match: '#12795C', returned: '#B42318', rejected: '#B42318', item_mismatch: '#B42318', received: '#0AA5AD', assigned: '#5B3FD0', escalated: '#5B3FD0', submitted: '#3B74E8', resubmitted: '#3B74E8', client_note: '#0AA5AD', note: '#8A4E08' };
var RET = ['بيانات غير مطابقة للمستندات — راجع البنود المحددة', 'مستند غير واضح أو ناقص — أعد رفعه', 'مستند منتهي الصلاحية — ارفع نسخة سارية', 'حقول مطلوبة ناقصة — أكملها ثم أعد الإرسال'];
var REJ = ['المستندات غير صحيحة أو لا تخص صاحب الملف', 'صاحب الملف غير مؤهل للخدمة', 'طلب مكرر لحساب آخر'];
var RCL = ['البنود المتبقية يطابقها الفريق', 'صحّح صاحب الملف ولم يُعِد الإرسال', 'تأخر صاحب الملف في الاستكمال', 'طلب صاحب الملف المساعدة'];
var UPJ = ['البيانات لا تطابق المستندات', 'المستند المرفق غير واضح', 'التعديل غير مسموح بعد الاعتماد'];
var CLOSE = { idle: 'خمول', silent: 'انقطاع الاتصال', superseded: 'دخول من جهاز آخر', location: 'تعذّر تحديد الموقع', vpn: 'شبكة خاصة', logout: 'تسجيل خروج', expired: 'انتهاء المدة', revoked: 'إنهاء من الإدارة' };
var STG = { manual: 'تذكير يدوي', '1h': 'تذكير بعد ساعة', '1d': 'تذكير بعد يوم', '3d': 'تذكير بعد 3 أيام', preview: 'معاينة' };
function whyList(it) { try { if (typeof X().why === 'function') return X().why(it); } catch (e) { void e; } return ['غير مطابق للمستند المرفوع', 'غير واضح أو ناقص', 'صيغة غير صحيحة']; }

/* ── التحميل ── */
function safe(p) { return p.then(function (j) { return j; }, function (e) { return { ok: false, _err: why(e) }; }); }
function load(force) {
  if (ST.loading) return; if (ST.D && !force && Date.now() - ST.D.at < 45000) return;
  ST.loading = true; ST.err = ''; if (!ST.D) draw();
  Promise.all([safe(rpc('admin_verification_list', { p: { status: 'all' } })), safe(rpc('admin_acct_drafts')), safe(rpc('admin_profile_update_requests', { p_status: 'all', p_limit: 50, p_offset: 0 })),
    safe(rpc('admin_launch_list_ex')), safe(rpc('admin_launch_settings')), ST.D && ST.D.staff ? Promise.resolve(ST.D.staff) : safe(rpc('staff_directory')), safe(rpc('admin_launch_films'))]).then(function (L) {
    ST.D = { at: Date.now(), ver: ((L[0] && L[0].rows) || []).filter(function (r) { return r.status !== 'draft'; }), verErr: L[0] && L[0]._err,
      drafts: (L[1] && L[1].rows) || [], dAuto: !!(L[1] && L[1].auto), dCan: !!(L[1] && L[1].can_toggle), dErr: L[1] && L[1]._err,
      upd: (L[2] && L[2].rows) || [], uErr: L[2] && L[2]._err,
      lnc: ((L[3] && L[3].rows) || []).filter(function (x) { return x.approved_at || x.launched; }), lErr: L[3] && L[3]._err,
      lset: (L[4] && L[4].settings) || { default_tier: 'plus', points: { plus: 500, premium: 500, elite: 500 }, film_on: true }, lCan: !!(L[4] && L[4].can),
      staff: Array.isArray(L[5]) ? L[5] : [] };
    filmsSet(L[6]); /* v2057 */
    if (!ST.sub.ver) { var c = counts(); ST.sub.ver = c.submitted ? 'submitted' : c.review ? 'review' : c.escalated ? 'escalated' : c.returned ? 'returned' : 'approved'; }
    ST.loading = false; draw(); missFill(); if (ST.after) { var af = ST.after; ST.after = null; af(); }
  }, function (e) { ST.loading = false; ST.err = why(e); draw(); });
}
function missFill() {
  if (!ST.D) return; var Q = ST.D.drafts.filter(function (d) { return ST.miss[d.user_id] === undefined && !ST.missQ[d.user_id]; });
  var next = function () { var d = Q.shift(); if (!d) return; ST.missQ[d.user_id] = 1;
    rpc('admin_acct_missing', { p_user: d.user_id }).then(function (j) { ST.miss[d.user_id] = (j && j.rows) || []; ST.missMsg[d.user_id] = { msg: (j && j.msg) || '', req: (j && j.req) || '', hidden: (j && j.hidden) || [] }; }, function () { ST.miss[d.user_id] = null; ST.missMsg[d.user_id] = { err: true }; }).then(function () { delete ST.missQ[d.user_id]; if (ST.modal || ST.tab === 'new') draw(); next(); }); };
  for (var i = 0; i < 4; i++) next();
}
function refresh() { if (ST.D) ST.D.at = 0; load(true); }

/* ── شاشة التأكيد في الوسط ── */
function done(title, sub, bad) { ST.toast = { t: title, s: sub || '', bad: !!bad }; draw(); clearTimeout(done.t); done.t = setTimeout(function () { ST.toast = null; draw(); }, 4500); }
async function act(fn, args, okT, okS, after) {
  if (ST.busy) return false; ST.busy = fn; draw();
  try { var j = await rpc(fn, args); if (j && j.ok === false) throw new Error(j.error || 'failed');
    if (/^admin_verification_(assign|receive|escalate)$/.test(fn)) { var ev = fn === 'admin_verification_assign' ? (args.p_user ? 'assigned' : '') : fn === 'admin_verification_receive' ? 'received' : 'escalated';
      if (ev && typeof A().post === 'function') A().post('/admin/api/notify/assigned', { id: args.p_id, ev: ev }).catch(function () { /* الإشعار لا يوقف الإجراء */ }); }
    ST.busy = ''; ST.modal = null; if (after) await after(j); done(okT, okS); return j;
  } catch (e) { ST.busy = ''; if (ST.modal) { ST.modal.err = why(e); draw(); } else done('لم يُنفَّذ', why(e), true); return false; }
}

/* ════════ الأجزاء المشتركة ════════ */
function avatar(name, tone, big) { var t = TONE[tone] || TONE.teal; return el('span', { class: 'ax-av' + (big ? ' is-big' : ''), 'aria-hidden': 'true', style: 'background:linear-gradient(135deg,' + t[2] + ',' + t[3] + ');box-shadow:0 ' + (big ? 6 : 4) + 'px 0 ' + t[1] }, [String(name || '؟').trim().charAt(0) || '؟']); }
function fact(k, v, s, col) { return el('div', { class: 'ax-fact' }, [el('span', { class: 'ax-fact-k' }, [k]), el('b', { style: col ? 'color:' + col : null }, [v == null || v === '' ? '—' : v]), s ? el('span', { class: 'ax-fact-s' }, [s]) : null]); }
function facts(L) { L = L.filter(Boolean); return el('div', { class: 'ax-facts is-' + L.length, style: '--n:' + L.length }, L); }
function note(tone, t, s) { var C = { ok: ['#12795C', '#E4F5EE', '#BFE5CF'], warn: ['#8A4E08', '#FFF1DC', '#F4E2C4'], bad: ['#B42318', '#FDECEA', '#F5B5AE'], info: ['#132E5E', '#E6EEF8', '#C9D8EE'] }[tone] || ['#132E5E', '#E6EEF8', '#C9D8EE'];
  return el('div', { class: 'ax-note', role: tone === 'bad' ? 'alert' : null, style: 'color:' + C[0] + ';background:' + C[1] + ';border-color:' + C[2] }, [ic(tone === 'ok' ? 'check' : 'alert', 20), el('div', {}, [el('b', {}, [t]), s ? el('div', { class: 'ax-pre' }, [s]) : null])]); }
function empty(t, s, g, tone) { return el('div', { class: 'ax-empty' }, [tile(g || 'check', tone || 'teal', 52), el('div', {}, [el('b', {}, [t]), s ? el('span', {}, [s]) : null])]); }
function stepper(names, cur, red, warn) {
  var out = [];
  names.forEach(function (n, i) { var dn = i < cur, now = i === cur, c = dn ? '#12795C' : now ? (red ? '#B42318' : warn ? '#F0A12B' : '#0AA5AD') : '#BFCDDE', tc = dn ? '#12795C' : now ? (red ? '#B42318' : warn ? '#8A4E08' : '#0AA5AD') : '#5A6B85';
    out.push(el('span', { class: 'ax-st' + (now ? ' is-now' : '') }, [el('span', { class: 'ax-st-d', style: 'background:' + (dn ? '#12795C' : now ? '#fff' : '#EEF3F8') + ';border-color:' + c + ';color:' + (dn ? '#fff' : tc) }, [dn ? ic('check', 13, 3.2) : String(i + 1)]),
      el('span', { class: 'ax-st-t', style: 'color:' + tc + ';font-weight:' + (now ? 700 : 500) }, [n])]));
    if (i < names.length - 1) out.push(el('span', { class: 'ax-st-b', style: 'background:' + (i < cur ? '#12795C' : '#D4DEEA') }));
  });
  return el('div', { class: 'ax-steps', 'aria-label': 'المسار' }, out);
}
function pager(key, total, size) {
  if (total <= size) return null; var p = ST.pg[key] || 1, pages = Math.ceil(total / size);
  return el('div', { class: 'ax-pager' }, [btn('السابق', { cls: 'out', disabled: p <= 1, on: function () { ST.pg[key] = p - 1; draw(); } }), el('span', {}, ['صفحة ' + p + ' من ' + pages]),
    btn('التالي', { cls: 'out', disabled: p >= pages, on: function () { ST.pg[key] = p + 1; draw(); } })]);
}
function slice(key, L) { var size = ST.f.size === 'all' ? 1e9 : Number(ST.f.size); var p = ST.pg[key] || 1; if ((p - 1) * size >= L.length) p = ST.pg[key] = 1; return { rows: L.slice((p - 1) * size, p * size), pager: pager(key, L.length, size) }; }
function sel(val, opts, on, aria) { return el('select', { class: 'ax-sel', 'aria-label': aria || null, onchange: function (e) { on(e.target.value); } }, opts.map(function (o) { return el('option', { value: o[0], selected: String(o[0]) === String(val) ? true : null }, [o[1]]); })); }
function fld(label, ctl) { return el('label', { class: 'ax-fld' }, [label, ctl]); }
function hit(s) { var q = String(ST.f.q || '').trim().toLowerCase(); return !q || String(s || '').toLowerCase().indexOf(q) >= 0; }
function srt(L, k) { var m = ST.f.sort === 'old' ? 1 : -1; return L.slice().sort(function (a, b) { return String(a[k] || '').localeCompare(String(b[k] || '')) * m; }); }

/* ════════ الرأس — يحتاج إجراءً الآن + التبويبات (ظاهرة في كل الصفحات) ════════ */
function counts() {
  var D = ST.D || { ver: [], drafts: [], upd: [], lnc: [] }, c = { submitted: 0, review: 0, escalated: 0, returned: 0, approved: 0, rejected: 0 };
  D.ver.forEach(function (r) { var s = vst(r); if (c[s] != null) c[s]++; });
  c.lncW = D.lnc.filter(function (x) { return !x.launched; }).length; c.updW = D.upd.filter(function (u) { return u.status === 'pending'; }).length;
  c.verOpen = c.submitted + c.review + c.escalated + c.returned; c.drafts = D.drafts.length; return c;
}
function goTab(tab, sub) { ST.view = ''; ST.id = ''; if (sub) { ST.sub[tab] = sub; ST.pg = {}; } if (ST.tab === tab) { draw(); try { window.scrollTo({ top: 0 }); } catch (e) { void e; } return; } ST.tab = tab; try { if (A().go) A().go('other', KOF[tab]); else draw(); } catch (e) { draw(); } }
function tabsBar() {
  var c = counts(), T = [['new', 'لم يُكملوا التسجيل', c.drafts, 'user', 'navy'], ['ver', 'طلبات التوثيق', c.verOpen, 'shield', 'teal'], ['upd', 'تحديث الملف', c.updW, 'edit', 'saffron'], ['lnc', 'التدشين', c.lncW, 'rocket', 'violet']];
  return el('div', { class: 'ax-tabs', role: 'tablist', 'aria-label': 'أقسام طلبات الحسابات' }, T.map(function (t) { var on = ST.tab === t[0];
    return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'ax-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { goTab(t[0]); } },
      [tile(t[3], t[4], 34), el('span', { class: 'ax-tab-n' }, [t[1]]), el('span', { class: 'ax-tab-c' + (t[2] ? ' is-hot' : '') }, [num(t[2])])]); }));
}
function head() {
  var c = counts(), G = [['بانتظار الاستلام', c.submitted, 'clock', 'saffron', 'ver', 'submitted'], ['قيد المطابقة', c.review + c.escalated, 'shield', 'sky', 'ver', 'review'],
    ['أُعيدت للعميل', c.returned, 'ret', 'red', 'ver', 'returned'], ['بانتظار التدشين', c.lncW, 'rocket', 'violet', 'lnc', 'wait']];
  return [el('section', { class: 'ax-sum', 'aria-label': 'يحتاج إجراءً الآن' }, [
      el('div', { class: 'ax-sum-h' }, [el('span', {}, ['يحتاج إجراءً الآن']), el('span', { class: 'ax-sum-a' }, [btn('', { cls: 'out ic', ic: 'refresh', aria: 'تحديث البيانات', title: 'تحديث البيانات', disabled: ST.loading, on: refresh }),
        btn('إعدادات القسم', { cls: 'out', ic: 'gear', on: function () { ST.modal = { k: 'settings' }; draw(); } })])]),
      el('div', { class: 'ax-sum-g' }, G.map(function (g) { return el('button', { type: 'button', class: 'ax-sum-i', 'data-live-ok': '', onclick: function () { goTab(g[4], g[5]); } },
        [tile(g[2], g[3], 48), el('span', { class: 'ax-sum-t' }, [el('b', {}, [num(g[1])]), el('span', {}, [g[0]])])]); }))]),
    tabsBar()];
}
function subs(tab, L) {
  return el('div', { class: 'ax-subs', role: 'tablist', 'aria-label': 'تصفية' }, L.map(function (s) { var on = ST.sub[tab] === s[0];
    return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'ax-sub' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { ST.sub[tab] = s[0]; ST.pg = {}; draw(); } },
      [s[1], el('b', { style: on ? null : 'color:' + (s[3] || '#0A1F44') }, [num(s[2])])]); }));
}
function toolbar(o) {
  var f = ST.f, staff = (ST.D && ST.D.staff) || [];
  var q = el('input', { type: 'search', placeholder: o.ph || 'ابحث باسم العميل أو رقم تيرا', value: f.q, 'aria-label': 'بحث', oninput: function (e) { f.q = e.target.value; ST.pg = {}; clearTimeout(ST.qT); ST.qT = setTimeout(function () { draw(); var n = document.querySelector('.ax-q input'); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (x) { void x; } } }, 300); } });
  return el('div', { class: 'ax-bar' }, [el('label', { class: 'ax-q' }, [ic('search', 18, 2), q]),
    o.type ? sel(f.type, [['all', 'كل الأنواع'], ['new', 'جديد'], ['mig', 'منقول'], ['staff', 'موظف']], function (v) { f.type = v; ST.pg = {}; draw(); }, 'النوع') : null,
    o.asg ? sel(f.asg, [['all', 'كل المسؤولين'], ['none', 'غير مُسند'], ['me', 'مُسند إليّ']].concat(staff.map(function (s) { return [s.id, s.full_name]; })), function (v) { f.asg = v; ST.pg = {}; draw(); }, 'المسؤول') : null,
    sel(f.sort, [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا']], function (v) { f.sort = v; draw(); }, 'الترتيب'),
    sel(f.size, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']], function (v) { f.size = v; ST.pg = {}; draw(); }, 'عدد المعروض')]);
}
function crumbs(L) { return el('nav', { class: 'ax-crumb', 'aria-label': 'المسار' }, L.map(function (x, i) { var last = i === L.length - 1;
  return [i ? el('span', { 'aria-hidden': 'true' }, ['›']) : null, x[1] && !last ? el('a', { href: '#', onclick: function (e) { e.preventDefault(); x[1](); } }, [x[0]]) : el('span', { class: last ? 'is-cur' : '' }, [x[0]])]; })); }

/* ════════ لم يُكملوا التسجيل ════════ */
/* صندوق «التذكير» في بطاقة «لم يُكملوا التسجيل» — مراحل التذكير الآلي من سجله الفعلي */
function remBox(d) {
  var D = ST.D, log = Array.isArray(d.log) ? d.log : [], sent = function (st) { return log.filter(function (g) { return g.stage === st && g.result === 'queued'; })[0]; };
  var failed = log[0] && log[0].result && log[0].result !== 'queued' ? log[0] : null, auto = !!D.dAuto;
  var S = [['1h', 'بعد ساعة'], ['1d', 'بعد يوم'], ['3d', 'بعد 3 أيام']].map(function (z, i, a) { var g = sent(z[0]), prev = i === 0 || sent(a[i - 1][0]);
    return { n: z[1], g: 'bell', st: g ? 'ok' : auto && prev ? 'now' : auto ? 'todo' : 'skip', t: g ? day(g.at) : auto ? (prev ? 'التالي' : '') : 'موقوف' }; });
  var man = log.filter(function (g) { return g.stage === 'manual' && g.result === 'queued'; }).length;
  var tone = failed ? 'red' : d.reminders ? 'green' : 'saffron';
  var title = d.reminders ? cnt(d.reminders, 'تذكيرًا مُرسلًا', 'تذكيرات مُرسلة') + (man ? ' · منها ' + man + ' يدوي' : '') : 'لم يُذكَّر بعد';
  var chip = failed ? { t: 'تعذّر آخر تذكير', c: 'red' } : d.last_seen ? { t: 'آخر دخول ' + rel(d.last_seen), c: 'blue', i: 'user' } : { t: 'لم يدخل منذ التسجيل', c: 'saffron', i: 'user' };
  var F = [['التسجيل', dt(d.created_at)], ['آخر دخول', d.last_seen ? dt(d.last_seen) : 'لم يدخل بعد'], ['الجلسات', num(d.sessions) + (d.last_close ? ' · آخرها: ' + (CLOSE[d.last_close] || d.last_close) : '')], ['التذكير الآلي', auto ? 'مفعّل' : 'موقوف']];
  var L = log.map(function (g) { var ok = g.result === 'queued'; return { k: ok ? 'received' : 'unassigned', t: (STG[g.stage] || 'تذكير') + (ok ? ' — أُرسل' : ' — تعذّر: ' + (ERR[String(g.result || '').replace(/^failed:/, '')] || 'خطأ')), at: g.at }; });
  return fbox({ key: 'r:' + d.user_id, tone: tone, g: 'bell', title: title, chip: chip, S: auto ? S : null, trackLabel: 'مراحل التذكير الآلي', F: F, log: L, logT: 'سجل التذكيرات', logE: 'لم يُرسل له تذكير بعد.',
    act: d.migrated ? null : btn('طلب إكمال الملف', { cls: 'teal', ic: 'send', sz: 16, on: function () { ST.modal = { k: 'remind', d: d }; draw(); } }) });
}
/* صندوق «القرار» في بطاقة «تحديث الملف» */
function updBox(u) {
  var pend = u.status === 'pending', rej = u.status === 'rejected', ch = Array.isArray(u.changes) ? u.changes : [];
  var S = [{ n: 'الطلب', g: 'edit', st: 'ok', t: day(u.requested_at) }, { n: 'المراجعة', g: 'shield', st: pend ? 'now' : 'ok', t: pend ? 'بانتظارك' : 'تمت' }, { n: 'القرار', g: 'crown', st: pend ? 'todo' : rej ? 'stop' : 'ok', t: pend ? '' : rej ? 'رُفض' : 'اعتُمد' }];
  var F = [['القسم', (BLK[u.block] || [u.block || 'الملف'])[0]], ['التعديلات', cnt(ch.length, 'تعديلًا', 'تعديلات')], ['المرفقات', (u.files || []).length ? cnt(u.files.length, 'مرفقًا', 'مرفقات') : 'بلا مرفقات'], ['تاريخ الطلب', dt(u.requested_at)]];
  if (!pend) F.push(['القرار', (rej ? 'رُفض ' : 'اعتُمد ') + dt(u.decided_at)]); if (rej && u.note) F.push(['السبب', u.note]);
  return fbox({ key: 'u:' + u.id, tone: pend ? (u.is_self ? 'slate' : 'saffron') : rej ? 'red' : 'green', g: 'crown', title: pend ? (u.is_self ? 'طلبك أنت — يقرّره غيرك' : 'بانتظار قرارك') : rej ? 'رُفض الطلب' : 'اعتُمد التحديث',
    chip: pend ? { t: 'منذ ' + dur(u.requested_at), c: 'saffron' } : { t: day(u.decided_at), c: rej ? 'red' : 'green' }, S: S, trackLabel: 'مسار الطلب', F: F });
}
/* صندوق «التدشين» في بطاقة الحسابات المدشّنة */
function lncBox(x) {
  var S = [{ n: 'الاعتماد', g: 'check', st: x.approved_at ? 'ok' : 'todo', t: x.approved_at ? day(x.approved_at) : '' }, { n: 'التدشين', g: 'rocket', st: 'ok', t: day(x.launched_at) }, { n: 'مشاهدة الفيلم', g: 'film', st: x.launch_seen ? 'ok' : 'now', t: x.launch_seen ? 'شاهده' : 'لم يشاهده' }];
  var F = [['دشّنه', x.launched_by || '—'], ['تاريخ التدشين', dt(x.launched_at)], ['نقاط التدشين', x.launch_points != null ? num(x.launch_points) + ' نقطة' : '—'], ['العضوية تنتهي', day(x.expires_at)], ['طلب التوثيق', x.req_no || '—']];
  return fbox({ key: 'l:' + x.user_id, tone: x.launch_seen ? 'green' : 'violet', g: 'rocket', title: 'دشّنه ' + (x.launched_by || '—'), chip: { t: rel(x.launched_at), c: x.launch_seen ? 'green' : 'blue' }, S: S, trackLabel: 'مسار التدشين', F: F });
}
function tabNew() {
  var D = ST.D; if (D.dErr) return [note('bad', 'تعذّر جلب الحسابات', D.dErr)];
  var A0 = D.drafts.filter(function (d) { return hit([d.name, d.tera_id].join(' ')); }), nw = A0.filter(function (d) { return !d.migrated; }), mg = A0.filter(function (d) { return d.migrated; });
  var L = srt(ST.sub['new'] === 'mig' ? mg : nw, 'created_at'), S = slice('d' + ST.sub['new'], L);
  var card = function (d) {
    var M = ST.miss[d.user_id], miss = M ? M.length : 0, blocks = M ? Object.keys(M.reduce(function (o, m) { o[m.block] = 1; return o; }, {})) : null, open = function () { ST.view = 'draft'; ST.id = d.user_id; draw(); };
    var T = typeOf({ migrated: d.migrated }), done1 = M && !miss;
    var nx = M === undefined ? 'جارٍ حساب الناقص…' : done1 ? 'التالي: يرسل العميل ملفه للتوثيق' : 'التالي: يكمل العميل ' + cnt(miss, 'حقلًا', 'حقول') + (d.migrated ? ' ويؤكد بياناته' : ' ثم يرسل ملفه');
    return el('article', { class: 'ax-vcard' }, [
      el('button', { type: 'button', class: 'ax-vcard-b', 'data-live-ok': '', onclick: open }, [
        el('span', { class: 'ax-vcard-h' }, [avatar(d.name, d.migrated ? 'violet' : 'navy'), el('span', { class: 'ax-nm' }, [el('b', {}, [d.name || '—']), el('span', {}, ['سجّل ' + day(d.created_at), el('i', { class: 'ax-rel' }, [' · ' + rel(d.created_at)])])]),
          el('span', { class: 'ax-row' }, [pill(T[0], T[1], T[2]), M && miss ? pill(miss + ' ناقص', '#8A4E08', '#FFF1DC') : M ? pill('مكتمل', '#12795C', '#E4F5EE') : pill('…', '#5A6B85', '#EEF3F8')])]),
        blocks && blocks.length ? el('span', { class: 'ax-tags' }, [el('span', { class: 'ax-tags-k' }, ['الناقص في:'])].concat(blocks.map(function (b) { return el('span', {}, [(BLK[b] || [b])[0]]); }))) : null,
        stepper(['التسجيل', d.migrated ? 'تأكيد البيانات' : 'إكمال الملف', 'إرسال التوثيق', 'المراجعة', 'التدشين'], done1 ? 2 : 1, false, true),
        el('span', { class: 'ax-vnext' }, [nx])]),
      remBox(d)]);
  };
  return [subs('new', [['new', 'عملاء جدد', nw.length, '#1D3F86'], ['mig', 'منقولون من النظام السابق', mg.length, '#5B3FD0']]), toolbar({}), autoStrip(),
    L.length ? el('div', { class: 'ax-grid is-360' }, S.rows.map(card)) : empty(ST.sub['new'] === 'mig' ? 'لا منقولين ينتظرون تأكيد بياناتهم' : 'لا عملاء جدد ينتظرون إكمال ملفاتهم', null, 'user', 'navy'), S.pager];
}
function autoStrip() {
  var D = ST.D; return el('div', { class: 'ax-strip' }, [tile('bell', D.dAuto ? 'green' : 'slate', 34), el('span', { class: 'ax-strip-t' }, [el('b', {}, ['التذكير الآلي لإكمال الملف: ' + (D.dAuto ? 'مفعّل' : 'موقوف')]), el('span', {}, ['بعد ساعة · بعد يوم · بعد 3 أيام — من 9 صباحًا إلى 9 مساءً'])]),
    btn('تغيير', { cls: 'out', ic: 'gear', sz: 16, on: function () { ST.modal = { k: 'settings' }; draw(); } })]);
}
function pageDraft(uid) {
  var d = (ST.D.drafts || []).filter(function (x) { return x.user_id === uid; })[0];
  var cr = crumbs([['طلبات الحسابات', function () { goTab('new'); }], [d && d.migrated ? 'منقولون' : 'لم يُكملوا التسجيل', function () { goTab('new', d && d.migrated ? 'mig' : 'new'); }], [d ? d.name : '—']]);
  if (!d) return [cr, empty('أرسل العميل ملفه أو لم يعد في القائمة', 'حدّث البيانات لترى حالته الآن.', 'alert', 'saffron')];
  var M = ST.miss[uid]; if (M === undefined && !ST.missQ[uid]) missFill();
  var by = {}; (M || []).forEach(function (m) { (by[m.block] = by[m.block] || []).push(m.label); });
  var log = Array.isArray(d.log) ? d.log : [], miss = M ? M.length : 0;
  return [cr,
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(d.name, d.migrated ? 'violet' : 'navy', true),
      el('div', { class: 'ax-hero-n' }, [el('h1', {}, [d.name]), el('div', { class: 'ax-row' }, [pill(d.migrated ? 'منقول' : 'جديد', '#3A4D6E', '#EEF3F8'), pill('لم يُرسل الملف', '#8A4E08', '#FFF1DC'), d.tera_id ? pill(d.tera_id, '#3A4D6E', '#F7F9FC') : null])])]),
      facts([fact('التسجيل', day(d.created_at), rel(d.created_at)), fact('آخر دخول', d.last_seen ? rel(d.last_seen) : 'لم يدخل بعد', 'الجلسات: ' + num(d.sessions) + (d.last_close ? ' · ' + (CLOSE[d.last_close] || '') : '')),
        fact('الناقص', M === undefined ? '…' : miss ? cnt(miss, 'حقلًا', 'حقول') : 'لا نواقص', 'مطلوب للإرسال', '#8A4E08'), fact('التذكيرات', num(d.reminders), 'مرسلة')]),
      stepper(['التسجيل', 'إكمال الملف', 'إرسال التوثيق', 'المراجعة', 'التدشين'], M && !miss ? 2 : 1, false, true),
      el('div', { class: 'ax-next is-warn' }, [ic('alert', 22), el('b', {}, [M && !miss ? 'التالي: يرسل العميل ملفه للتوثيق' : 'التالي: يكمل العميل ' + (miss ? cnt(miss, 'حقلًا', 'حقول') : 'الناقص') + ' ثم يرسل ملفه']),
        btn('ملف العميل', { cls: 'out', ic: 'idcard', on: function () { if (A().clientFile) A().clientFile(uid); } }),
        null])]),
    el('div', { class: 'ax-two' }, [
      el('section', { class: 'ax-box is-main' }, [el('b', { class: 'ax-h' }, ['أقسام الملف']), el('div', { class: 'ax-grid is-240' }, Object.keys(BLK).filter(function (b) { return b !== 'emergency' /* لا تُطلب للعميل */ && ((ST.missMsg[uid] || {}).hidden || []).indexOf(b) < 0; }).map(function (b) { var ms = by[b] || [];
        return el('div', { class: 'ax-sec' }, [tile(BLK[b][2], BLK[b][1], 38), el('span', { class: 'ax-sec-t' }, [el('b', {}, [BLK[b][0]]), ms.length ? el('span', {}, [ms.join('، ')]) : null]),
          M === undefined ? pill('…', '#5A6B85', '#EEF3F8') : ms.length ? pill(ms.length + ' ناقص', '#8A4E08', '#FFF1DC') : pill('مكتمل', '#12795C', '#E4F5EE')]); }))]),
      el('section', { class: 'ax-box is-side' }, [el('b', { class: 'ax-h' }, ['سجل التذكيرات']), log.length ? el('div', { class: 'ax-rems' }, log.map(function (g) { var ok = g.result === 'queued';
        return el('div', { class: 'ax-rem' }, [el('span', { class: 'ax-rem-d', style: 'background:' + (ok ? '#0AA5AD' : '#E5484D') }), el('span', {}, [el('span', { class: 'ax-mute' }, [dt(g.at)]), el('b', {}, [(STG[g.stage] || 'تذكير') + (ok ? ' — أُرسل' : ' — تعذّر: ' + (ERR[String(g.result || '').replace(/^failed:/, '')] || 'خطأ'))])])]); }))
        : el('div', { class: 'ax-dash' }, ['لم يُرسل له تذكير بعد'])])])];
}

/* ════════ طلبات التوثيق ════════ */
function lncOf(uid) { return ((ST.D && ST.D.lnc) || []).filter(function (x) { return x.user_id === uid; })[0] || null; }
function curStep(s, uid) { var ln = lncOf(uid); return s === 'submitted' ? 1 : s === 'review' ? 2 : s === 'escalated' ? 3 : s === 'returned' ? 2 : s === 'rejected' ? 3 : (ln && ln.launched ? 5 : 4); }
function stepNames(s) { var n = ['التقديم', 'الاستلام', 'المطابقة', 'القرار', 'التدشين']; if (s === 'returned') n[2] = 'أُعيد للعميل'; if (s === 'rejected') n[3] = 'مرفوض'; return n; }
function verCard(r) {
  var s = vst(r), S = VST[s] || [s, '#5A6B85', '#EEF3F8'], T = typeOf(r), tot = Number(r.total) || 0, m = Number(r.match) || 0, x = Number(r.mismatch) || 0, rv = m + x, closed = s === 'approved' || s === 'rejected', ln = lncOf(r.user_id);
  var nx = s === 'submitted' ? 'التالي: استلام الطلب' : s === 'review' ? (tot - rv > 0 ? 'التالي: مطابقة ' + cnt(tot - rv, 'بندًا متبقيًا', 'بنود متبقية') : 'التالي: القرار أو الرفع للمشرف العام')
    : s === 'escalated' ? 'التالي: قرار المشرف العام' : s === 'returned' ? 'بانتظار تصحيح العميل — ' + cnt(x, 'بندًا', 'بنود') : s === 'rejected' ? 'أُغلق الطلب' : (ln && ln.launched ? 'اكتمل — الحساب مدشّن' : 'التالي: تدشين الحساب');
  var pm = tot ? Math.round(m / tot * 100) : 0, px = tot ? Math.round(x / tot * 100) : 0;
  return el('article', { class: 'ax-vcard' }, [
    el('button', { type: 'button', class: 'ax-vcard-b', 'data-live-ok': '', onclick: function () { openReq(r.id); } }, [
      el('span', { class: 'ax-vcard-h' }, [avatar(r.name, 'teal'), el('span', { class: 'ax-nm' }, [el('b', {}, [r.name || '—']), el('span', {}, ['قدّم ' + day(r.submitted_at), el('i', { class: 'ax-rel' }, [' · ' + rel(r.submitted_at)]), r.resubmitted ? ' · أُعيد إرساله' : ''])]),
        el('span', { class: 'ax-row' }, [pill(T[0], T[1], T[2]), pill(S[0], S[1], S[2])])]),
      s === 'submitted' ? el('span', { class: 'ax-prog' }, [el('span', { class: 'ax-prog-k' }, [cnt(tot, 'بندًا', 'بنود') + ' · لم تبدأ المطابقة'])]) : el('span', { class: 'ax-prog' }, [el('span', { class: 'ax-prog-k' }, ['المطابقة ', ltr(rv + '/' + tot)]), el('span', { class: 'ax-prog-b' }, [el('i', { style: 'width:' + (pm + px) + '%;background:' + (x ? 'linear-gradient(90deg,#12795C ' + Math.round(pm / Math.max(1, pm + px) * 100) + '%,#E5484D 0)' : '#12795C') })]),
        x ? el('span', { class: 'ax-prog-x' }, [x + ' غير مطابق']) : null]),
      stepper(stepNames(s), curStep(s, r.user_id), s === 'returned' || s === 'rejected'),
      el('span', { class: 'ax-vnext' }, [nx])]),
    asgLine(r)]);
}
/* ── سطر الإسناد في البطاقة — على نمط إسناد طلبات الأهلية: الرأس (الحالة والوقت) · المسار · التفاصيل والسجل · الإجراء ── */
var ASGT = { saffron: '#F0A12B', orange: '#F07A2B', blue: '#3B74E8', green: '#22A86B', red: '#EB5A45', slate: '#7C8899', violet: '#7559F0' };
var TKS = { draft: 'مسودة', sent: 'أُرسل', awaiting_accept: 'بانتظار القبول', accepted: 'مقبول', in_progress: 'جارٍ التنفيذ', delivered: 'سُلِّم', in_review: 'قيد المراجعة', completed: 'مكتمل', on_hold: 'معلّق', returned: 'أُعيد', rejected: 'رُفض', cancelled: 'أُلغي', stalled: 'متعثّر' };
function dur(t) { var d = new Date(t); if (!t || isNaN(d)) return ''; var m = Math.max(0, Math.round((Date.now() - d) / 6e4)); return m < 60 ? m + ' د' : m < 2880 ? Math.round(m / 60) + ' ساعة' : Math.round(m / 1440) + ' يوم'; }
/* ── صندوق الحالة الموحّد في البطاقات (نمط إسناد طلبات الأهلية): الرأس · المسار · التفاصيل والسجل · الإجراء ── */
function tnOf(c) { return c === 'green' ? 'green' : c === 'red' ? 'red' : c === 'slate' ? 'slate' : c === 'blue' ? 'navy' : c === 'violet' ? 'violet' : 'saffron'; }
function ftrack(S, tone, label) {
  return el('div', { class: 'ax-atrk' + (S.length === 3 ? ' is-3' : ''), role: 'list', 'aria-label': label || 'المسار' }, S.map(function (z) {
    var c = z.st === 'ok' ? 'green' : z.st === 'stop' ? (z.c || 'red') : z.st === 'now' ? tone : 'slate';
    return el('div', { class: 'ax-ast is-' + z.st, role: 'listitem', style: '--c:' + ASGT[c] }, [el('span', { class: 'ax-ast-h' }, [tile(z.st === 'stop' ? 'x' : z.g, z.st === 'todo' || z.st === 'skip' ? 'slate' : tnOf(c), 24), el('span', {}, [z.n]), z.st === 'now' || z.st === 'stop' ? el('i', { class: 'ax-ast-pin', 'aria-label': 'هنا' }, [ic('pin', 14, 2.2)]) : null]),
      el('span', { class: 'ax-ast-b' }), z.t ? el('span', { class: 'ax-ast-t' }, [ltr(z.t)]) : null]); }));
}
function fbox(o) {
  var det = !!ST.asgDet[o.key];
  return el('div', { class: 'ax-asg is-' + o.tone, style: '--c:' + ASGT[o.tone] }, [
    el('div', { class: 'ax-asg-hd' }, [tile(o.g, tnOf(o.tone), 32),
      el('span', { class: 'ax-asg-t' }, [el('b', {}, [o.title]), o.chip ? el('span', { class: 'ax-asg-ck is-' + o.chip.c }, [ic(o.chip.c === 'red' ? 'alert' : o.chip.i || 'clock', 13, 2.4), o.chip.t]) : null]),
      o.F && o.F.length || o.log ? el('button', { type: 'button', class: 'ax-asg-lnk', 'aria-expanded': det ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.asgDet[o.key] = !det; draw(); } }, [ic('list', 16), det ? 'إخفاء التفاصيل' : 'التفاصيل']) : null,
      o.act || null]),
    o.S ? ftrack(o.S, o.tone, o.trackLabel) : null,
    det ? el('div', { class: 'ax-asg-det' }, [o.F && o.F.length ? el('dl', { class: 'ax-asg-facts' }, [].concat.apply([], o.F.map(function (f) { return [el('dt', {}, [f[0]]), el('dd', {}, [f[1]])]; }))) : null,
      o.log ? el('b', { class: 'ax-asg-lt' }, [o.logT || 'السجل']) : null, o.log ? (o.log.length ? el('ol', { class: 'ax-asg-log' }, o.log.map(function (v) { return el('li', { class: 'is-' + (v.k || 'x') }, [el('i', { 'aria-hidden': 'true', style: v.c ? 'background:' + v.c : null }), el('b', {}, [v.t]), el('small', {}, [ltr(dt(v.at))])]); })) : el('div', { class: 'ax-asg-n' }, [o.logE || 'لا شيء بعد.'])) : null]) : null,
    o.rows && o.rows.length ? el('div', { class: 'ax-asg-acts' }, o.rows) : null]);
}
function asgState(r) {
  var s = vst(r), closed = s === 'approved' || s === 'rejected', on = !!r.assigned_to, T = r.task && r.task.staff === r.assigned_to ? r.task : null, self = on && r.assigned_by === r.assigned_to;
  var tot = Number(r.total) || 0, rv = (Number(r.match) || 0) + (Number(r.mismatch) || 0);
  var S = [['الإسناد', 'assign'], ['قبول التكليف', 'check'], ['المطابقة', 'shield'], ['القرار', 'crown']].map(function (z) { return { n: z[0], g: z[1], st: 'todo', t: '' }; });
  if (on) { S[0].st = 'ok'; S[0].t = r.assigned_to_name || 'موظف'; } else if (closed) { S[0].st = 'skip'; S[0].t = 'بلا إسناد'; } else { S[0].st = 'now'; S[0].t = 'غير مسنَد'; }
  if (self) { S[1].st = 'skip'; S[1].t = 'إسناد ذاتي'; } else if (T && T.accepted_at) { S[1].st = 'ok'; S[1].t = 'قُبل'; } else if (T && T.status === 'completed') { S[1].st = 'ok'; S[1].t = 'اكتمل'; } else if (on && !closed) { S[1].st = 'now'; S[1].t = 'لم يُقبل'; } else if (closed) { S[1].st = 'skip'; S[1].t = 'لا يلزم'; }
  if (tot && rv >= tot) { S[2].st = 'ok'; S[2].t = 'اكتملت'; } else if (s === 'submitted') { S[2].t = 'لم يُستلم'; } else if (s === 'review' || s === 'escalated') { S[2].st = 'now'; S[2].t = rv + '/' + tot; } else if (s === 'returned') { S[2].st = 'ok'; S[2].t = rv + '/' + tot; }
  if (s === 'approved') { S[3].st = 'ok'; S[3].t = 'اعتُمد'; } else if (s === 'rejected') { S[3].st = 'stop'; S[3].t = 'رُفض'; } else if (s === 'returned') { S[3].st = 'stop'; S[3].t = 'أُعيد للعميل'; } else if (s === 'escalated') { S[3].st = 'now'; S[3].t = 'عند المشرف العام'; } else if (tot && rv >= tot) { S[3].st = 'now'; S[3].t = 'بانتظار القرار'; }
  var title, chip = null, tone, F = [];
  if (closed) { title = (s === 'approved' ? 'أنجزه ' : 'أغلقه ') + (r.assigned_to_name || r.decided_by_name || '—'); tone = s === 'approved' ? 'green' : 'slate'; chip = r.decided_at || r.approved_at ? { t: day(r.decided_at || r.approved_at), c: tone } : null; }
  else if (!on) { title = 'غير مسنَد'; tone = 'saffron'; var last = (r.asg_log || []).filter(function (e) { return e.k === 'unassigned'; })[0]; chip = { t: 'بلا مسؤول منذ ' + dur((last && last.at) || r.submitted_at || r.created_at), c: 'saffron' }; }
  else { title = 'مسنَد إلى ' + (r.assigned_to_name || 'موظف'); tone = 'blue';
    var due = T && T.ends_on ? new Date(T.ends_on + 'T23:59:59+03:00') : null;
    if (T && !T.accepted_at && !self) { chip = { t: 'لم يُقبل التكليف منذ ' + dur(r.assigned_at || T.created_at), c: 'orange' }; tone = 'orange'; }
    else if (due && due < Date.now() && s !== 'returned') { chip = { t: 'تجاوز موعد التسليم ' + day(T.ends_on), c: 'red' }; tone = 'red'; }
    else if (due) chip = { t: 'التسليم ' + day(T.ends_on), c: 'green' };
    if (s === 'returned') { tone = 'orange'; chip = { t: 'بانتظار تصحيح العميل', c: 'orange' }; } }
  if (on) { F.push(['المسنَد إليه', r.assigned_to_name || '—'], ['أسنده', (self ? 'إسناد ذاتي' : (r.assigned_by_name || '—')) + (r.assigned_at ? ' · ' + dt(r.assigned_at) : '')]);
    if (T) { F.push(['التكليف', T.ref + ' · ' + (TKS[T.status] || T.status)]); if (T.ends_on) F.push(['موعد التسليم', day(T.ends_on)]); if (T.accepted_at) F.push(['قبِل التكليف', dt(T.accepted_at)]); } }
  if (r.received_at) F.push(['استلم الطلب', (r.received_by_name || '—') + ' · ' + dt(r.received_at)]);
  if (closed && (r.decided_by_name || r.decided_at)) F.push([s === 'approved' ? 'اعتمده' : 'رفضه', (r.decided_by_name || '—') + (r.decided_at ? ' · ' + dt(r.decided_at) : '')]);
  return { S: S, title: title, chip: chip, tone: tone, F: F, closed: closed, s: s };
}
function asgLog(r) { return (r.asg_log || []).map(function (e) { var by = e.by || 'الفريق';
  return { k: e.k, t: e.k === 'assigned' ? 'أُسند إلى ' + (e.to || 'موظف') + (e.by && e.by !== e.to ? ' — أسنده ' + e.by : ' (إسناد ذاتي)') : e.k === 'unassigned' ? 'سُحب الإسناد — بواسطة ' + by : 'استلمه ' + by, at: e.at }; }); }
function asgLine(r) {
  var G = asgState(r), L = asgLog(r), id = r.id, det = !!ST.asgDet[id], open = ST.asgOpen === id, me = meId(), staff = (ST.D && ST.D.staff) || [];
  var lock = !!r.assigned_to && r.assigned_by_sup && r.assigned_by !== me, can = !G.closed && G.s !== 'returned' && !lock;
  var trk = el('div', { class: 'ax-atrk', role: 'list', 'aria-label': 'مسار الإسناد' }, G.S.map(function (z) {
    var c = z.st === 'ok' ? 'green' : z.st === 'stop' ? (G.s === 'returned' ? 'orange' : 'red') : z.st === 'now' ? G.tone : 'slate';
    return el('div', { class: 'ax-ast is-' + z.st, role: 'listitem', style: '--c:' + ASGT[c] }, [el('span', { class: 'ax-ast-h' }, [tile(z.st === 'stop' ? 'x' : z.g, z.st === 'todo' || z.st === 'skip' ? 'slate' : c === 'green' ? 'green' : c === 'red' ? 'red' : c === 'orange' || c === 'saffron' ? 'saffron' : 'navy', 24), el('span', {}, [z.n]), z.st === 'now' || z.st === 'stop' ? el('i', { class: 'ax-ast-pin', 'aria-label': 'هنا' }, [ic('pin', 14, 2.2)]) : null]),
      el('span', { class: 'ax-ast-b' }), z.t ? el('span', { class: 'ax-ast-t' }, [ltr(z.t)]) : null]); }));
  var rows = [];
  if (open) {
    if (lock) rows.push(el('div', { class: 'ax-asg-n' }, [ic('lock', 16), 'بإسناد المشرف العام — لا يغيّره ولا يسحبه إلا المشرف العام.']));
    else if (staff.length) { var cur = r.assigned_to || '';
      var sl = sel(ST.asgPick[id] != null ? ST.asgPick[id] : '', [['', 'اختر الموظف…']].concat(staff.filter(function (x) { return x.id !== r.user_id; }).map(function (x) { return [x.id, (x.id === me ? 'أنا — ' : '') + x.full_name + (x.id === cur ? ' (الحالي)' : '')]; })), function (v) { ST.asgPick[id] = v; draw(); }, 'الموظف');
      var pk = ST.asgPick[id] || '';
      rows.push(el('div', { class: 'ax-asg-form' }, [sl, el('span', { class: 'ax-mute' }, [pk && pk === me ? 'إسناد ذاتي — لا يُنشأ تكليف.' : 'يصل الموظف تكليف «مراجعة طلب توثيق» مدته يومان، وإشعار به.']), el('div', { class: 'ax-row is-end' }, [
        cur ? btn('سحب الإسناد', { cls: 'out', ic: 'undo', sz: 16, disabled: !!ST.busy, on: function () { if (!window.confirm('سحب إسناد طلب ' + (r.name || '') + '؟')) return; act('admin_verification_assign', { p_id: id, p_user: null }, 'سُحب الإسناد', 'الطلب الآن بلا مسؤول.', function () { ST.asgOpen = ''; load(true); }); } }) : null,
        btn(cur ? 'تحويل' : 'إسناد', { cls: 'teal', ic: 'assign', sz: 16, disabled: !!ST.busy || !pk || pk === cur, on: function () { var nm = (staff.filter(function (x) { return x.id === pk; })[0] || {}).full_name || 'الموظف';
          act('admin_verification_assign', { p_id: id, p_user: pk }, cur ? 'حُوِّل الطلب' : 'أُسند الطلب', 'إلى ' + nm + (pk === me ? ' — إسناد ذاتي.' : ' — يصله تكليف «مراجعة طلب توثيق» وإشعار.'), function () { ST.asgOpen = ''; delete ST.asgPick[id]; load(true); }); } })])]));
    } else rows.push(el('div', { class: 'ax-asg-form' }, [el('span', { class: 'ax-mute' }, ['قائمة الموظفين لا تظهر لصلاحيتك — يمكنك إسناده لنفسك.']), el('div', { class: 'ax-row is-end' }, [btn('إسناده لي', { cls: 'teal', ic: 'assign', sz: 16, disabled: !!ST.busy || r.assigned_to === me, on: function () { act('admin_verification_assign', { p_id: id, p_user: me }, 'أُسند الطلب إليك', '', function () { ST.asgOpen = ''; load(true); }); } })])]));
  }
  var lbl = open ? 'إغلاق' : r.assigned_to ? 'تحويل أو سحب' : 'إسناد';
  return el('div', { class: 'ax-asg is-' + G.tone, style: '--c:' + ASGT[G.tone] }, [
    el('div', { class: 'ax-asg-hd' }, [tile('user', G.tone === 'green' ? 'green' : G.tone === 'red' ? 'red' : G.tone === 'slate' ? 'slate' : G.tone === 'blue' ? 'navy' : 'saffron', 32),
      el('span', { class: 'ax-asg-t' }, [el('b', {}, [G.title]), G.chip ? el('span', { class: 'ax-asg-ck is-' + G.chip.c }, [ic(G.chip.c === 'red' ? 'alert' : 'clock', 13, 2.4), G.chip.t]) : null]),
      el('button', { type: 'button', class: 'ax-asg-lnk', 'aria-expanded': det ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.asgDet[id] = !det; draw(); } }, [ic('list', 16), det ? 'إخفاء التفاصيل' : 'التفاصيل']),
      can ? btn(lbl, { cls: open ? 'out' : 'teal', ic: open ? 'up' : 'users', sz: 16, on: function () { ST.asgOpen = open ? '' : id; if (!open) ST.asgPick[id] = ''; draw(); } }) : lock ? el('span', { class: 'ax-asg-lk', title: 'بإسناد المشرف العام' }, [ic('lock', 16)]) : null]),
    trk,
    det ? el('div', { class: 'ax-asg-det' }, [G.F.length ? el('dl', { class: 'ax-asg-facts' }, [].concat.apply([], G.F.map(function (f) { return [el('dt', {}, [f[0]]), el('dd', {}, [f[1]])]; }))) : null,
      el('b', { class: 'ax-asg-lt' }, ['سجل الإسناد']), L.length ? el('ol', { class: 'ax-asg-log' }, L.map(function (v) { return el('li', { class: 'is-' + v.k }, [el('i', { 'aria-hidden': 'true' }), el('b', {}, [v.t]), el('small', {}, [ltr(dt(v.at))])]); })) : el('div', { class: 'ax-asg-n' }, ['لا خطوات إسناد بعد.'])]) : null,
    rows.length ? el('div', { class: 'ax-asg-acts' }, rows) : null]);
}
function tabVer() {
  var D = ST.D, f = ST.f, me = meId(); if (D.verErr) return [note('bad', 'تعذّر جلب طلبات التوثيق', D.verErr)];
  var L = D.ver.filter(function (r) { var t = r.role === 'staff' ? 'staff' : r.migrated ? 'mig' : 'new';
    return (f.type === 'all' || f.type === t) && (f.asg === 'all' || (f.asg === 'none' ? !r.assigned_to : f.asg === 'me' ? r.assigned_to === me : r.assigned_to === f.asg)) && hit([r.name, r.tera_id].join(' ')); });
  var k = ST.sub.ver || 'submitted', cs = function (s) { return L.filter(function (r) { return vst(r) === s; }).length; };
  var G = srt(L.filter(function (r) { return k === 'all' || vst(r) === k; }), 'submitted_at'), S = slice('v' + k, G);
  return [subs('ver', ['submitted', 'review', 'escalated', 'returned', 'approved', 'rejected'].map(function (s) { return [s, VST[s][0], cs(s), VST[s][1]]; }).concat([['all', 'الكل', L.length, '#0A1F44']])),
    toolbar({ type: true, asg: true }),
    G.length ? el('div', { class: 'ax-grid is-440' }, S.rows.map(verCard)) : empty('لا طلبات هنا', 'تظهر هنا الطلبات بهذه الحالة فور وصولها.', (VST[k] || [0, 0, 0, 0, 'shield'])[4], (VST[k] || [0, 0, 0, 'teal'])[3]), S.pager];
}

/* ── صفحة طلب التوثيق ── */
function openReq(id) { ST.view = 'req'; ST.id = id; var Q = ST.rq[id] || (ST.rq[id] = { V: null, F: null, tab: 'match', idx: -1, open: {}, err: '' }); Q.V = null; draw(); loadReq(id); try { window.scrollTo({ top: 0 }); } catch (e) { void e; } }
function loadReq(id) {
  var Q = ST.rq[id]; return Promise.all([rpc('verification_view', { p_id: id, p_detail: true }), rpc('admin_verification_flow', { p_id: id }).catch(function () { return null; })]).then(function (L) {
    Q.V = L[0]; Q.F = L[1] && L[1].ok !== false ? L[1] : null; Q.err = '';
    var I = itemsOf(Q.V); if (Q.idx < 0 || !I[Q.idx]) { var p = I.findIndex(function (x) { return !x.it.verdict; }); Q.idx = p < 0 ? 0 : p; }
    if (I[Q.idx]) Q.open[I[Q.idx].b.block] = true;
    if (ST.view === 'req' && ST.id === id) draw();
  }, function (e) { Q.err = why(e); if (ST.id === id) draw(); });
}
function itemsOf(V) { var out = []; ((V && V.blocks) || []).forEach(function (b) { (b.items || []).forEach(function (it) { out.push({ b: b, it: it }); }); }); return out; }
function valOf(it) { var v = it.value_ar != null && it.value_ar !== '' ? it.value_ar : it.value; return v == null ? '' : String(v); }
function isFile(it) { return it.kind === 'file' || !!it.doc_id; }
function viewDoc(it) { if (typeof X().doc === 'function') X().doc(it); else done('لم يُفتح المرفق', 'حدّث الصفحة ثم حاول مرة أخرى.', true); }
function vdPill(v) { return v === 'match' ? pill('مطابق', '#12795C', '#E4F5EE') : v === 'mismatch' ? pill('غير مطابق', '#B42318', '#FDECEA') : pill('بانتظار المطابقة', '#8A4E08', '#FFF1DC'); }
async function reqAct(id, fn, args, okT, okS, close) {
  return act(fn, args, okT, okS, async function () { if (ST.D) ST.D.at = 0; if (close) { ST.view = ''; ST.id = ''; load(true); } else { await loadReq(id); load(true); } });
}
function reqState(id) {
  var Q = ST.rq[id] || {}, V = Q.V, F = Q.F, I = itemsOf(V);
  var s = V ? vst({ status: V.status, escalated_at: F && F.escalated_at }) : '', nM = I.filter(function (x) { return x.it.verdict === 'match'; }).length, nX = I.filter(function (x) { return x.it.verdict === 'mismatch'; }).length;
  return { Q: Q, V: V, F: F, I: I, s: s, nM: nM, nX: nX, nP: I.length - nM - nX, canRev: !!V && V.can_review !== false, inRev: s === 'review' || s === 'escalated', canDec: !F || !!F.can_decide };
}
function pageReq(id) {
  var X0 = reqState(id), Q = X0.Q, V = X0.V, F = X0.F, r = (ST.D.ver || []).filter(function (x) { return x.id === id; })[0] || {};
  var s0 = V ? X0.s : vst(r), cr = crumbs([['طلبات الحسابات', function () { goTab('ver'); }], [(VST[s0] || ['طلبات التوثيق'])[0], function () { goTab('ver', s0); }], [(V && V.name) || r.name || '—']]);
  if (Q.err) return [cr, note('bad', 'تعذّر فتح الطلب', Q.err)];
  if (!V) return [cr, el('div', { class: 'ax-wait' }, ['جارٍ فتح الطلب…'])];
  var s = X0.s, S = VST[s] || [V.status, '#5A6B85', '#EEF3F8'], T = typeOf({ role: V.role, migrated: r.migrated }), ln = lncOf(V.user_id), I = X0.I, files = I.filter(function (x) { return isFile(x.it); }).length;
  var act0 = null, nxt, red = s === 'returned' || s === 'rejected';
  if (s === 'submitted') { nxt = 'التالي: استلام الطلب لتبدأ المطابقة'; if (X0.canRev) act0 = ['استلام الطلب', 'check', function () { reqAct(id, 'admin_verification_receive', { p_id: id }, 'استُلم الطلب', 'ابدأ مطابقة البنود — أول بند مفتوح أمامك.'); }]; }
  else if (X0.inRev && X0.nP) nxt = 'التالي: مطابقة ' + cnt(X0.nP, 'بندًا متبقيًا', 'بنود متبقية') + ' — ثم يُفتح القرار';
  else if (X0.inRev && X0.canDec) { nxt = X0.nX ? 'اكتملت المطابقة — ' + cnt(X0.nX, 'بندًا غير مطابق', 'بنود غير مطابقة') : 'اكتملت المطابقة — كل البنود مطابقة'; act0 = ['اتخاذ القرار', 'crown', function () { ST.modal = { k: 'decide', id: id, mode: X0.nX ? 'return' : 'approve', why: '', txt: '' }; draw(); }]; }
  else if (X0.inRev && F && F.escalated_at) nxt = 'رُفع للمشرف العام ' + rel(F.escalated_at) + ' — بانتظار قراره';
  else if (X0.inRev) { nxt = X0.nX ? 'اكتملت المطابقة — ' + cnt(X0.nX, 'بندًا غير مطابق', 'بنود غير مطابقة') : 'اكتملت المطابقة — ارفعه للمشرف العام'; act0 = X0.nX ? ['إعادة للعميل', 'ret', function () { ST.modal = { k: 'decide', id: id, mode: 'return', why: '', txt: '' }; draw(); }] : ['الرفع للمشرف العام', 'up', function () { ST.modal = { k: 'escalate', id: id, rec: 'اعتماد الملف', txt: '' }; draw(); }]; }
  else if (s === 'returned') { nxt = 'بانتظار تصحيح العميل وإعادة الإرسال'; if (X0.canRev) act0 = ['سحب الطلب من العميل', 'undo', function () { ST.modal = { k: 'reclaim', id: id, pick: RCL[0], txt: '' }; draw(); }]; }
  else if (s === 'approved') { nxt = ln && ln.launched ? 'اكتمل — الحساب مدشّن ' + day(ln.launched_at) : 'اعتُمد الملف — التالي تدشين الحساب'; if (ln && !ln.launched) act0 = ['تدشين الحساب', 'rocket', function () { openLaunch(ln); }]; }
  else nxt = 'أُغلق الطلب بالرفض';
  if (Q.tab === 'docs' && !files) Q.tab = 'match';
  var tabs = [['match', 'المطابقة', 'shield', (X0.nM + X0.nX) + '/' + I.length], files ? ['docs', 'المستندات', 'file', String(files)] : null, ['chat', 'المراسلات', 'chat', String((V.events || []).filter(function (e) { return (e.kind === 'note' || e.kind === 'client_note') && e.body; }).length)], ['log', 'السجل', 'hist', String((V.events || []).length)]];
  return [cr,
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(V.name, 'teal', true),
      el('div', { class: 'ax-hero-n' }, [el('h1', {}, [V.name || '—']), el('div', { class: 'ax-row' }, [pill(T[0], '#3A4D6E', '#EEF3F8'), pill(S[0], S[1], S[2]), r.tera_id ? pill(r.tera_id, '#3A4D6E', '#F7F9FC') : null])])]),
      facts([fact('تاريخ التقديم', day(V.submitted_at), rel(V.submitted_at)), fact(s === 'approved' || s === 'rejected' ? 'أنجزه' : 'المسؤول', V.assigned_to_name || (s === 'approved' || s === 'rejected' ? '—' : 'غير مُسند'), V.received_at ? 'استُلم ' + rel(V.received_at) : 'الإسناد من قائمة الطلبات'),
        fact('البنود', cnt(I.length, 'بندًا', 'بنود'), files ? 'منها ' + cnt(files, 'مرفقًا', 'مرفقات') : 'بلا مرفقات')]),
      stepper(stepNames(s), curStep(s, V.user_id), red),
      el('div', { class: 'ax-next' + (red ? ' is-red' : s === 'approved' ? ' is-ok' : '') }, [ic(s === 'approved' ? 'check' : 'alert', 22), el('b', {}, [nxt]), act0 ? btn(ST.busy ? 'جارٍ…' : act0[0], { cls: 'pri big', ic: act0[1], disabled: !!ST.busy, on: act0[2] }) : null]),
      V.decision_note && !X0.inRev ? note(red ? 'bad' : 'info', 'ملاحظة القرار', String(V.decision_note)) : null]),
    el('div', { class: 'ax-rtabs', role: 'tablist', 'aria-label': 'محتوى الطلب' }, tabs.filter(Boolean).map(function (t) { var on = Q.tab === t[0];
      return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'ax-rtab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { Q.tab = t[0]; draw(); } }, [ic(t[2], 17), t[1], el('span', {}, [ltr(t[3])])]); })),
    Q.tab === 'match' ? reqMatch(id, X0) : Q.tab === 'docs' ? reqDocs(I) : Q.tab === 'chat' ? reqChat(id, Q, V, X0.canRev) : reqLog(V)];
}
function reqMatch(id, X0) {
  var Q = X0.Q, V = X0.V, I = X0.I, canAct = X0.canRev && X0.inRev && !(X0.s === 'escalated' && !X0.canDec);
  if (!I.length) return empty('لا بنود في هذا الطلب', null, 'shield');
  var x = I[Q.idx] || I[0], it = x.it, b = x.b, bi = I.filter(function (y) { return y.b.block === b.block; }), pos = bi.indexOf(x) + 1;
  var goI = function (k) { if (k < 0 || k >= I.length) return; Q.idx = k; Q.open[I[k].b.block] = true; draw(); };
  var aside = el('aside', { class: 'ax-blocks', 'aria-label': 'أقسام الطلب' }, [el('b', { class: 'ax-blocks-h' }, ['كل البنود'])].concat((V.blocks || []).filter(function (bb) { return (bb.items || []).length; }).map(function (bb) {
    var its = bb.items, dn = its.filter(function (i) { return i.verdict; }).length, op = !!Q.open[bb.block], B = BLK[bb.block] || [bb.title, 'slate', 'layers'], pend = its.filter(function (i) { return !i.verdict; });
    return el('div', { class: 'ax-blk' }, [el('button', { type: 'button', class: 'ax-blk-h', 'aria-expanded': op ? 'true' : 'false', 'data-live-ok': '', onclick: function () { Q.open[bb.block] = !op; draw(); } },
      [tile(B[2], B[1], 30), el('b', {}, [bb.title || B[0]]), el('span', { class: 'ax-blk-c', style: dn === its.length ? 'background:#E4F5EE;color:#12795C' : null }, [ltr(dn + '/' + its.length)]), ic('down', 16)]),
      op ? el('div', { class: 'ax-blk-b' }, its.map(function (i) { var k = I.findIndex(function (y) { return y.it.id === i.id; });
        return el('button', { type: 'button', class: 'ax-it' + (k === Q.idx ? ' is-sel' : ''), 'data-live-ok': '', onclick: function () { goI(k); } }, [el('span', { class: 'ax-dot', style: 'background:' + (i.verdict === 'match' ? '#12795C' : i.verdict === 'mismatch' ? '#E5484D' : '#F0A12B') }), i.label || i.field_key]); })
        .concat(canAct && pend.length > 1 ? [btn('مطابقة المتبقي في القسم (' + pend.length + ')', { cls: 'okline', disabled: !!ST.busy, on: function () { matchRest(id, Q, pend); } })] : [])) : null]);
  })));
  var tot = I.length, pM = Math.round(X0.nM / tot * 360), pX = Math.round((X0.nM + X0.nX) / tot * 360), pct = Math.round((X0.nM + X0.nX) / tot * 100);
  var ring = el('div', { class: 'ax-ringc' }, [el('span', { class: 'ax-ring', style: 'background:conic-gradient(#12795C 0 ' + pM + 'deg,#E5484D 0 ' + pX + 'deg,#E1E8F0 0)' }, [el('span', {}, [ltr(pct + '%')])]),
    el('span', { class: 'ax-rk' }, [el('b', { style: 'color:#12795C' }, [num(X0.nM)]), el('span', {}, ['مطابق'])]), el('span', { class: 'ax-rk' }, [el('b', { style: 'color:#B42318' }, [num(X0.nX)]), el('span', {}, ['غير مطابق'])]),
    el('span', { class: 'ax-rk' }, [el('b', { style: 'color:#8A4E08' }, [num(X0.nP)]), el('span', {}, ['متبقٍ'])])]);
  var lock = canAct ? null : el('div', { class: 'ax-lock' }, [ic('alert', 20), V.status === 'submitted' ? 'استلم الطلب أولًا لتبدأ المطابقة' : X0.s === 'escalated' && !X0.canDec ? 'مرفوع للمشرف العام — المطابقة للعرض فقط' : 'المطابقة مقفلة في هذه الحالة — للعرض فقط']);
  var notes = (V.events || []).filter(function (e) { return e.kind === 'note' && e.field_key === it.field_key && e.block === b.block; }), val = valOf(it), topc = it.verdict === 'match' ? '#12795C' : it.verdict === 'mismatch' ? '#E5484D' : '#F0A12B';
  var art = el('article', { class: 'ax-item' }, [el('div', { class: 'ax-item-top', style: 'background:' + topc }), el('div', { class: 'ax-item-b' }, [
    el('div', { class: 'ax-row' }, [el('span', { class: 'ax-mute' }, [(b.title || (BLK[b.block] || [b.block])[0]) + ' · البند ' + pos + ' من ' + bi.length]), el('span', { style: 'flex:1' }), vdPill(it.verdict)]),
    el('h2', {}, [it.label || it.field_key]),
    isFile(it) ? el('div', { class: 'ax-filebox' }, [el('span', { class: 'ax-thumb' }, [ic('file', 40, 1.6)]), el('span', { class: 'ax-nm' }, [el('b', { dir: 'auto' }, [val || 'مرفق']), el('span', {}, [it.doc_id ? 'مربوط بالبند' : 'لا ملف مرتبط بالبند'])]),
      btn('عرض المرفق', { cls: 'teal', ic: 'eye', disabled: !it.doc_id, on: function () { viewDoc(it); } })]) : el('div', { class: 'ax-valbox', dir: 'auto' }, [val || '—']),
    it.value_off ? el('div', { class: 'ax-msg is-warn' }, ['القيمة ليست من خيارات الحقل — صحّحها بـ«تصحيح القيمة»']) : null,
    it.prev_value ? el('div', { class: 'ax-msg' }, ['القيمة السابقة: ', el('bdi', {}, [String(it.prev_value)])]) : null,
    it.client_note ? el('div', { class: 'ax-msg is-c' }, ['ملاحظة العميل: ' + it.client_note]) : null,
    it.reason ? el('div', { class: 'ax-msg is-bad' }, [(it.verdict === 'mismatch' ? 'سبب عدم المطابقة: ' : 'السبب السابق: ') + it.reason]) : null,
    notes.map(function (n) { return el('div', { class: 'ax-msg is-note' }, ['ملاحظة داخلية (' + (n.actor || '—') + '): ' + (n.body || '')]); }),
    !canAct ? el('div', { class: 'ax-msg is-res ' + (it.verdict === 'match' ? 'is-ok' : it.verdict === 'mismatch' ? 'is-bad' : 'is-warn') }, [ic(it.verdict === 'match' ? 'check' : it.verdict === 'mismatch' ? 'x' : 'clock', 18, 2.6), it.verdict === 'match' ? 'الحكم: مطابق' : it.verdict === 'mismatch' ? 'الحكم: غير مطابق' : 'لم يُحكم على هذا البند بعد']) : el('div', { class: 'ax-verd' }, [btn('مطابق', { cls: 'okbig', ic: 'check', sz: 22, sw: 3, disabled: !canAct || !!ST.busy || it.verdict === 'match', on: function () { itemDo(id, Q, 'admin_verification_item_decide', { p_item: it.id, p_verdict: 'match', p_reason: null }, true); } }),
      btn('غير مطابق', { cls: 'nobig', ic: 'x', sz: 20, sw: 3, disabled: !canAct || !!ST.busy, on: function () { ST.modal = { k: 'mis', id: id, it: it, pick: whyList(it)[0], txt: '' }; draw(); } })]),
    el('div', { class: 'ax-row is-acts' }, [
      isFile(it) || !canAct ? null : btn('تصحيح القيمة', { cls: 'out', ic: 'edit', sz: 16, on: function () { openEdit(id, it); } }),
      btn('ملاحظة داخلية', { cls: 'out', ic: 'note', sz: 16, disabled: !X0.canRev, on: function () { ST.modal = { k: 'inote', id: id, it: it, txt: '' }; draw(); } }),
      it.verdict && canAct ? btn('إلغاء الحكم', { cls: 'out', ic: 'undo', sz: 16, disabled: !!ST.busy, on: function () { itemDo(id, Q, 'admin_verification_reset', { p_id: id, p_block: null, p_item: it.id }, false, 'أُلغي الحكم', 'البند بانتظار المطابقة من جديد.'); } }) : null,
      el('span', { style: 'flex:1' }),
      btn('', { cls: 'out ic', ic: 'right', aria: 'البند السابق', disabled: Q.idx <= 0, on: function () { goI(Q.idx - 1); } }), btn('', { cls: 'out ic', ic: 'left', aria: 'البند التالي', disabled: Q.idx >= I.length - 1, on: function () { goI(Q.idx + 1); } })])])]);
  return el('div', { class: 'ax-match' }, [aside, el('div', { class: 'ax-match-m' }, [ring, lock, art])]);
}
function openEdit(id, it) {
  var M = ST.modal = { k: 'edit', id: id, it: it, ed: null, r: '' }; draw();
  rpc('admin_verification_item_options', { p_item: it.id }).then(function (j) { if (ST.modal !== M) return; M.ed = j.editable === false ? { why: ERR[j.why] || j.why || 'هذا البند لا يُعدَّل من هنا.' } : { kind: j.kind, val: j.value || '', opts: (j.options || []).map(function (o) { return typeof o === 'object' ? [o.value != null ? o.value : o.key, o.label || o.value] : [o, o]; }) }; draw(); },
    function (e) { if (ST.modal === M) { M.ed = { why: why(e) }; draw(); } });
}
async function itemDo(id, Q, fn, args, adv, okT, okS) {
  if (ST.busy) return false; ST.busy = 'it'; draw();
  try { var j = await rpc(fn, args); if (j && j.ok === false) throw new Error(j.error);
    await loadReq(id); ST.busy = ''; ST.modal = null;
    if (adv) { var I = itemsOf(Q.V), k = I.findIndex(function (y, n) { return n > Q.idx && !y.it.verdict; }); if (k < 0) k = I.findIndex(function (y) { return !y.it.verdict; }); if (k >= 0) { Q.idx = k; Q.open[I[k].b.block] = true; } }
    if (ST.D) ST.D.at = 0; if (okT) done(okT, okS); else draw(); return true;
  } catch (e) { ST.busy = ''; if (ST.modal) { ST.modal.err = why(e); draw(); } else done('لم يُنفَّذ', why(e), true); return false; }
}
async function matchRest(id, Q, L) {
  if (ST.busy) return; ST.busy = 'it'; draw(); var n = 0, err = '';
  for (var i = 0; i < L.length; i++) { try { var j = await rpc('admin_verification_item_decide', { p_item: L[i].id, p_verdict: 'match', p_reason: null }); if (j && j.ok === false) throw new Error(j.error); n++; } catch (e) { err = why(e); break; } }
  await loadReq(id); ST.busy = ''; var I = itemsOf(Q.V), k = I.findIndex(function (y) { return !y.it.verdict; }); if (k >= 0) { Q.idx = k; Q.open[I[k].b.block] = true; }
  done(err ? 'طوبق ' + n + ' وتوقّف' : 'طوبق المتبقي في القسم', err || cnt(n, 'بندًا مطابقًا', 'بنود مطابقة'), !!err);
}
function reqDocs(I) {
  var F = I.filter(function (x) { return isFile(x.it); }); if (!F.length) return empty('لا مستندات مرفقة بهذا الطلب', null, 'file', 'violet');
  return el('div', { class: 'ax-grid is-260' }, F.map(function (x) { var it = x.it;
    return el('article', { class: 'ax-doc' }, [el('div', { class: 'ax-doc-p' }, [ic('file', 64, 1.3)]), el('div', { class: 'ax-doc-b' }, [el('div', { class: 'ax-row' }, [el('b', { style: 'flex:1' }, [it.label || it.field_key]), vdPill(it.verdict)]),
      el('span', { class: 'ax-mute ax-ell', dir: 'auto' }, [valOf(it) || '—']), btn('عرض المرفق', { cls: 'teal full', ic: 'eye', disabled: !it.doc_id, on: function () { viewDoc(it); } })])]); }));
}
function reqChat(id, Q, V, canRev) {
  var E = (V.events || []).filter(function (e) { return (e.kind === 'note' || e.kind === 'client_note') && e.body; });
  var k = Q.mk || 'client';
  return el('div', { class: 'ax-two' }, [
    el('section', { class: 'ax-box is-main' }, [el('b', { class: 'ax-h' }, ['المراسلات']), E.length ? el('div', { class: 'ax-msgs' }, E.map(function (e) { var c = e.kind === 'client_note';
      return el('div', { class: 'ax-bub' + (c ? '' : ' is-in') }, [el('span', { class: 'ax-bub-h' }, [(c ? 'للعميل' : 'ملاحظة داخلية') + ' · ' + (e.actor || '—') + ' · ' + dt(e.at)]), el('span', { class: 'ax-pre' }, [String(e.body)])]); }))
      : el('div', { class: 'ax-dash' }, ['لا مراسلات على هذا الطلب بعد'])]),
    canRev ? el('section', { class: 'ax-box is-side' }, [el('b', { class: 'ax-h' }, ['رسالة جديدة']),
      fld('النوع', sel(k, [['client', 'رسالة للعميل — تظهر له دون إعادة الطلب'], ['note', 'ملاحظة داخلية — للفريق فقط']], function (v) { Q.mk = v; draw(); }, 'النوع')),
      fld('النص', el('textarea', { rows: '4', class: 'ax-ta', placeholder: k === 'client' ? 'اكتب ما تريد إبلاغ العميل به' : 'اكتب الملاحظة', oninput: function (e) { Q.mtxt = e.target.value; } }, [Q.mtxt || ''])),
      btn(k === 'client' ? 'معاينة قبل الإرسال' : 'حفظ الملاحظة', { cls: 'pri full', ic: k === 'client' ? 'eye' : 'note', on: function () { var t = String(Q.mtxt || '').trim(); if (!t) { done('اكتب النص أولًا', '', true); return; }
        if (k === 'client') { ST.modal = { k: 'msg', id: id, txt: t, name: V.name }; draw(); } else reqAct(id, 'admin_verification_note', { p_id: id, p_body: t }, 'حُفظت الملاحظة الداخلية', '').then(function (j) { if (j) { Q.mtxt = ''; draw(); } }); } })]) : null]);
}
function reqLog(V) {
  var E = (V.events || []).slice().reverse(); if (!E.length) return empty('لا سجل بعد', null, 'hist', 'slate');
  return el('section', { class: 'ax-box ax-log' }, E.map(function (e) { var c = EVC[e.kind] || '#7C8899';
    return el('div', { class: 'ax-ev' }, [el('div', { class: 'ax-ev-l' }, [el('span', { style: 'background:' + c + ';box-shadow:0 0 0 2px ' + c }), el('i')]),
      el('div', { class: 'ax-ev-b' }, [el('span', { class: 'ax-mute' }, [dt(e.at) + (e.actor ? ' · ' + e.actor : '')]), el('b', {}, [(EVK[e.kind] || e.kind) + (e.field_key ? ' — ' + ((BLK[e.block] || [e.block || ''])[0]) : '')]), e.body ? el('span', { class: 'ax-pre' }, [String(e.body)]) : null])]); }));
}

/* ════════ تحديث الملف ════════ */
var UST = { pending: ['بانتظار المراجعة', '#8A4E08', '#FFF1DC'], approved: ['معتمد', '#12795C', '#E4F5EE'], rejected: ['مرفوض', '#B42318', '#FDECEA'] };
function tabUpd() {
  var D = ST.D; if (D.uErr) return [note('bad', 'تعذّر جلب طلبات التحديث', D.uErr)];
  var A0 = D.upd.filter(function (u) { return hit(u.name); }), k = ST.sub.upd, L = srt(A0.filter(function (u) { return u.status === k; }), 'requested_at'), S = slice('u' + k, L);
  return [subs('upd', ['pending', 'approved', 'rejected'].map(function (s) { return [s, UST[s][0], A0.filter(function (u) { return u.status === s; }).length, UST[s][1]]; })), toolbar({}),
    L.length ? el('div', { class: 'ax-grid is-440' }, S.rows.map(function (u) { var ch = Array.isArray(u.changes) ? u.changes : [], U = UST[u.status] || UST.pending, fv = function (v) { return v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? (v.name || v.label || 'مرفق') : String(v); };
      return el('article', { class: 'ax-vcard' }, [el('button', { type: 'button', class: 'ax-vcard-b', 'data-live-ok': '', onclick: function () { ST.view = 'upd'; ST.id = u.id; draw(); } }, [
        el('span', { class: 'ax-vcard-h' }, [avatar(u.name, 'saffron'), el('span', { class: 'ax-nm' }, [el('b', {}, [u.name || '—']), el('span', {}, ['طلب ' + day(u.requested_at), el('i', { class: 'ax-rel' }, [' · ' + rel(u.requested_at)])])]),
          el('span', { class: 'ax-row' }, [pill((BLK[u.block] || [u.block || 'الملف'])[0], '#3A4D6E', '#EEF3F8'), pill(U[0], U[1], U[2])])]),
        ch.length ? el('span', { class: 'ax-chg' }, ch.slice(0, 2).map(function (c) { return el('span', { class: 'ax-chg-r' }, [el('b', {}, [c.label || c.key]), el('s', { dir: 'auto' }, [fv(c.before)]), ic('left', 14), el('span', { dir: 'auto' }, [fv(c.after)])]); })
          .concat(ch.length > 2 ? [el('span', { class: 'ax-mute' }, [ch.length - 2 === 1 ? 'وتعديل آخر' : ch.length - 2 === 2 ? 'وتعديلان آخران' : 'و' + cnt(ch.length - 2, 'تعديلًا آخر', 'تعديلات أخرى')])] : [])) : null]),
        updBox(u)]); })) : empty('لا طلبات هنا', null, 'edit', 'saffron'), S.pager];
}
function pageUpd(id) {
  var u = (ST.D.upd || []).filter(function (x) { return x.id === id; })[0];
  var cr = crumbs([['طلبات الحسابات', function () { goTab('upd'); }], ['تحديث الملف', function () { goTab('upd', u ? u.status : 'pending'); }], [u ? u.name : '—']]);
  if (!u) return [cr, empty('الطلب غير موجود', null, 'alert', 'saffron')];
  var ch = Array.isArray(u.changes) ? u.changes : [], pend = u.status === 'pending', U = UST[u.status] || UST.pending;
  var fv = function (v) { return v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? (v.name || v.label || 'مرفق') : String(v); };
  return [cr,
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(u.name, 'saffron', true), el('div', { class: 'ax-hero-n' }, [el('h1', {}, [u.name || '—']), el('div', { class: 'ax-row' }, [pill('تحديث ' + (BLK[u.block] || [u.block || 'الملف'])[0], '#3A4D6E', '#EEF3F8'), pill(U[0], U[1], U[2])])])]),
      facts([fact('تاريخ الطلب', day(u.requested_at), rel(u.requested_at)), fact('الحقول المعدّلة', num(ch.length), (u.files || []).length ? cnt(u.files.length, 'مرفقًا', 'مرفقات') : 'بلا مرفقات'), fact('القرار', pend ? 'بانتظار قرارك' : U[0], pend ? '' : day(u.decided_at))]),
      el('div', { class: 'ax-next' + (pend ? ' is-warn' : u.status === 'rejected' ? ' is-red' : ' is-ok') }, [ic(pend || u.status === 'rejected' ? 'alert' : 'check', 22), el('b', {}, [pend ? (u.is_self ? 'طلبك أنت — يقرّره غيرك' : 'قارن القيم ثم قرّر') : u.status === 'approved' ? 'اعتُمد التحديث وحُفظت القيم في ملف العميل' : 'رُفض الطلب ووصل العميل السبب']),
        btn('ملف العميل', { cls: 'out', ic: 'idcard', on: function () { if (A().clientFile) A().clientFile(u.user_id); } }),
        pend && !u.is_self ? btn('اتخاذ القرار', { cls: 'pri big', ic: 'crown', on: function () { ST.modal = { k: 'upd', u: u, mode: 'approved', pick: '', txt: '' }; draw(); } }) : null]),
      !pend && u.status === 'rejected' && u.note ? el('div', { class: 'ax-msg is-bad' }, ['سبب الرفض: ' + u.note]) : null]),
    el('section', { class: 'ax-box' }, [el('b', { class: 'ax-h' }, ['المقارنة']), ch.length ? ch.map(function (c) {
      return el('div', { class: 'ax-cmp' }, [el('b', {}, [c.label || c.key]), el('span', { class: 'ax-cmp-a' }, [el('span', {}, ['الحالي في الملف']), el('span', { dir: 'auto' }, [fv(c.before)])]), el('span', { class: 'ax-cmp-b' }, [el('span', {}, ['المطلوب']), el('span', { dir: 'auto' }, [fv(c.after)])])]); })
      : el('div', { class: 'ax-dash' }, ['لا تفاصيل للتعديلات'])])];
}

/* ════════ التدشين ════════ */
function tabLnc() {
  var D = ST.D; if (D.lErr) return [note('bad', 'تعذّر جلب حسابات التدشين', D.lErr)];
  var A0 = D.lnc.filter(function (x) { return hit([x.name, x.tera_id, x.card_no].join(' ')); }), W = srt(A0.filter(function (x) { return !x.launched; }), 'approved_at'), Dn = srt(A0.filter(function (x) { return x.launched; }), 'launched_at');
  var set = D.lset || {}, k = ST.sub.lnc, out = [subs('lnc', [['wait', 'بانتظار التدشين', W.length, '#5B3FD0'], ['done', 'الحسابات المدشّنة', Dn.length, '#12795C']]), toolbar({ ph: 'ابحث بالاسم أو رقم تيرا أو رقم العضوية' }),
    el('div', { class: 'ax-strip' }, [tile('crown', 'violet', 34), el('span', { class: 'ax-strip-t' }, [el('b', {}, ['التدشين الافتراضي: ' + (TIER[set.default_tier] || TIER.plus)[0] + ' · ' + num(((set.points || {})[set.default_tier || 'plus']) || 500) + ' نقطة']), el('span', {}, [(set.film_on === false ? 'إنتاج الفيلم يدوي' : 'الفيلم يُنتَج تلقائيًا عند اعتماد الملف') + ' · ' + (set.auto_launch ? 'التدشين تلقائي عند جهوزية الفيلم' : 'التدشين بعد مشاهدتك الفيلم')])]),
      btn('تغيير', { cls: 'out', ic: 'gear', sz: 16, on: function () { ST.modal = { k: 'settings' }; draw(); } })])];
  if (k === 'wait') { var S1 = slice('lw', W); filmPoll();
    var nR = W.filter(function (x) { var f = filmOf(x); return f && (f.status === 'queued' || f.status === 'rendering'); }).length;
    if (nR) out.push(note('info', 'لا تنتظر في الصفحة', 'الفيلم يُنتَج في الخلفية — أغلق النافذة أو تنقّل، ويصلك إشعار «فيلم التدشين جاهز» فتفتحه وتدشّن.'));
    out.push(W.length ? el('div', { class: 'ax-grid is-360' }, S1.rows.map(lcard))
      : el('div', { class: 'ax-emptyv' }, [tile('rocket', 'violet', 52), el('div', {}, [el('b', {}, ['لا حسابات بانتظار التدشين']), el('span', {}, ['كل ملف تعتمده في «طلبات التوثيق» يظهر هنا مباشرة'])])]), S1.pager);
  } else { var S2 = slice('ld', Dn);
    out.push(Dn.length ? el('div', { class: 'ax-grid is-440' }, S2.rows.map(function (x) { var Tr = TIER[x.tier] || TIER.plus;
      return el('article', { class: 'ax-vcard' }, [el('button', { type: 'button', class: 'ax-vcard-b', 'data-live-ok': '', onclick: function () { ST.view = 'lnc'; ST.id = x.user_id; draw(); } }, [
        el('span', { class: 'ax-vcard-h' }, [avatar(x.name, 'violet'), el('span', { class: 'ax-nm' }, [el('b', {}, [x.name || '—']), el('span', {}, ['دُشّن ' + day(x.launched_at), el('i', { class: 'ax-rel' }, [' · ' + rel(x.launched_at)])])]),
          el('span', { class: 'ax-row' }, [pill(Tr[0], '#0A1F44', '#FFC861'), pill('مدشّن', '#12795C', '#E4F5EE')])]),
        el('span', { class: 'ax-mstrip', style: 'background:linear-gradient(135deg,' + (TCOL[x.tier] || TCOL.plus)[0] + ',' + (TCOL[x.tier] || TCOL.plus)[1] + ')' }, [el('span', {}, [el('small', {}, ['رقم العضوية']), el('b', {}, [ltr(x.card_no || x.member_no || '—')])]), el('span', {}, [el('small', {}, ['نقاط التدشين']), el('b', {}, [x.launch_points != null ? num(x.launch_points) : '—'])]),
          el('span', {}, [el('small', {}, ['تنتهي']), el('b', {}, [day(x.expires_at)])])])]),
        lncBox(x)]); })) : empty('لا حسابات مدشّنة بعد', null, 'rocket', 'violet'), S2.pager);
  }
  return out;
}
function pageLnc(uid) {
  var x = lncOf(uid), cr = crumbs([['طلبات الحسابات', function () { goTab('lnc'); }], ['الحسابات المدشّنة', function () { goTab('lnc', 'done'); }], [x ? x.name : '—']]);
  if (!x) return [cr, empty('الحساب غير موجود', null, 'alert', 'violet')];
  var cards = [fact('تاريخ التدشين', dt(x.launched_at), x.launched_by ? 'دشّنه ' + x.launched_by : ''), fact('نقاط التدشين', x.launch_points != null ? num(x.launch_points) + ' نقطة' : '—', '', '#8A4E08'),
    fact('مشاهدة فيلم التدشين', x.launch_seen ? 'شاهده' : 'لم يشاهده بعد', '', x.launch_seen ? '#12795C' : '#8A4E08'), fact('العضوية تنتهي', day(x.expires_at), 'طلب التوثيق ' + (x.req_no || '—'))];
  cards.forEach(function (c) { c.classList.add('is-card'); });
  return [cr,
    el('section', { class: 'ax-lhero' }, [avatar(x.name, 'violet', true), el('div', { class: 'ax-hero-n' }, [el('h1', {}, [x.name || '—']), el('div', { class: 'ax-row' }, [pill((TIER[x.tier] || TIER.plus)[0], '#0A1F44', '#FFC861'),
      el('span', { class: 'ax-pill is-glass' }, [ltr(x.card_no || x.member_no || '—')]), pill('مدشّن', '#12795C', '#E4F5EE')])])]),
    el('div', { class: 'ax-grid is-220' }, cards),
    x.launch_note ? el('div', { class: 'ax-msg' }, ['ملاحظة التدشين: ' + x.launch_note]) : null,
    el('div', { class: 'ax-next is-vio' }, [el('b', {}, ['الحساب مفتوح للعميل بكل خدماته']), btn('ملف العميل', { cls: 'out', ic: 'idcard', on: function () { if (A().clientFile) A().clientFile(uid); } }),
      btn('إعادة إرسال رسالة التدشين', { cls: 'vio big', ic: 'resend', on: function () { ST.modal = { k: 'resend', x: x }; draw(); } })])];
}
function openLaunch(x) { var set = (ST.D && ST.D.lset) || {}, f = filmOf(x), pl = f && f.plan, t = (pl && pl.tier) || set.default_tier || 'plus'; ST.modal = { k: 'launch', x: x, step: 1, max: 1, tier: t, pts: String(pl && pl.points != null ? pl.points : (((set.points || {})[t]) || 500)), note: '', seen: false, ok: false, film: f ? { row: f } : null, dev: window.matchMedia && window.matchMedia('(max-width: 640px)').matches ? 'p' : 'l', w: { l: 0, p: 0 } }; draw(); filmLoad(); }
function filmLoad() {
  var M = ST.modal; if (!M || M.k !== 'launch') return; M.film = { busy: true }; draw();
  rpc('admin_launch_films').then(function (j) { filmsSet(j); if (ST.modal !== M) return; var L = ((j && j.rows) || []).filter(function (r) { return !r.test && M.x.tera_id && r.tera_id === M.x.tera_id; }); var was = M.film && M.film.row; M.film = { row: L[0] || null }; var pl = L[0] && L[0].plan; if (pl && !M.touched && (!was || was.status !== 'ready')) { M.tier = pl.tier || M.tier; if (pl.points != null) M.pts = String(pl.points); } draw();
    var st = L[0] && L[0].status; clearTimeout(M.poll); if (st === 'queued' || st === 'rendering') M.poll = setTimeout(function () { if (ST.modal === M) filmLoad(); }, 15000); }, function (e) { if (ST.modal === M) { M.film = { err: why(e) }; draw(); } });
}


/* معاينة الرسالة الحقيقية من «الكتالوج المعتمد» (msgcat.render نفسه الذي يُرسل به) — بقيم هذا الطلب */
var PVC = {};
function catPrev(key, row, name, ref, fallback) {
  var ck = key + '|' + JSON.stringify(row || {}) + '|' + (name || '') + '|' + (ref || ''), c = PVC[ck];
  if (!c) { c = PVC[ck] = { st: 'busy' };
    (typeof A().post === 'function' ? A().post('/admin/api/msg/preview', { key: key, row: row || null, name: name || '', ref: ref || '' }) : Promise.reject(new Error('x'))).then(function (j) {
      if (j && j.ok && j.preview) { c.st = 'ok'; c.p = j.preview; } else c.st = 'no'; draw(); }, function () { c.st = 'no'; draw(); }); }
  var lines = c.st === 'ok' ? (c.p.lines || []).map(function (l) { return String(l == null ? '' : l).replace(/\*/g, '').trim(); }).filter(Boolean) : [];
  var body = c.st === 'ok' ? [el('div', { class: 'ax-wa-t' }, [el('b', {}, [c.p.title || '']), c.p.status ? el('span', { class: 'ax-wa-st' }, [c.p.status]) : null]),
      lines.length ? el('ol', { class: 'ax-wa-l' }, lines.map(function (l) { return el('li', { dir: 'auto' }, [l]); })) : el('div', { class: 'ax-pre' }, [String((c.p.app && c.p.app.text) || '')]),
      c.p.button ? el('span', { class: 'ax-wa-btn' }, [c.p.button.label]) : null]
    : c.st === 'busy' ? [el('span', { class: 'ax-mute' }, ['جارٍ تجهيز المعاينة…'])] : (fallback || []);
  return el('div', { class: 'ax-wa' }, [el('span', { class: 'ax-wa-k' }, [c.st === 'ok' ? 'الرسالة كما تصل العميل (المنصة · البريد · واتساب)' : 'معاينة الرسالة']), el('div', { class: 'ax-wa-b' }, body)]);
}
function reqNo(id) { var r = ((ST.D && ST.D.ver) || []).filter(function (x) { return x.id === id; })[0]; return (r && r.req_no) || ''; }

/* ════════ النوافذ — كما في التصوّر: زر إغلاق، عنوان، محتوى، زر رئيسي عريض ════════ */
function modal() {
  var M = ST.modal; if (!M) return null;
  var close = function () { if (M.poll) clearTimeout(M.poll); ST.modal = null; draw(); };
  var F = { decide: mDecide, escalate: mEscalate, reclaim: mReclaim, remind: mRemind, settings: mSettings, launch: mLaunch, upd: mUpd, resend: mResend, mis: mMis, edit: mEdit, inote: mNote, msg: mMsg }[M.k];
  var body = F ? F(M) : null; if (!body) return null;
  return el('div', { class: 'ax-ov', onclick: function (e) { if (e.target === e.currentTarget && !ST.busy) close(); } }, [
    el('div', { class: 'ax-md is-' + M.k, role: 'dialog', 'aria-modal': 'true', 'aria-label': body.t }, [el('div', { class: 'ax-md-x' }, [btn('', { cls: 'out ic', ic: 'x', aria: 'إغلاق', disabled: !!ST.busy, on: close })]),
      el('h2', {}, [body.t]), body.s ? el('span', { class: 'ax-mute ax-md-s' }, [body.s]) : null].concat(body.b, [M.err ? note('bad', 'لم يُنفَّذ', M.err) : null], body.f && body.f.length ? [el('div', { class: 'ax-md-f' }, body.f)] : []))]);
}
function big(label, cls, on, icn) { return btn(ST.busy ? 'جارٍ…' : label, { cls: (cls || 'pri') + ' wide', ic: icn, disabled: !!ST.busy, on: on }); }
function opt3(L, cur, on) { return el('div', { class: 'ax-opts3' }, L.map(function (o) { var sel0 = cur === o[0];
  return el('button', { type: 'button', class: 'ax-opt3' + (sel0 ? ' is-on' : ''), 'aria-pressed': sel0 ? 'true' : 'false', disabled: o[4] ? true : null, title: o[4] || null, style: sel0 ? 'border-color:' + o[2] + ';color:' + o[2] + ';background:' + o[2] + '12' : null, 'data-live-ok': '', onclick: function () { on(o[0]); } },
    [ic(o[4] ? 'lock' : o[3], 24, 2.6), o[1], o[4] ? el('small', {}, [o[4]]) : null]); })); }
/* ملخص «غير المطابق» مجمّعًا حسب القسم والسبب — للعرض وللرسالة (سطر واحد قصير بدل تكرار السبب لكل بند) */
function mmGroups(mm) { var G = [], at = {}; mm.forEach(function (x) { var k = x.b.block + '|' + (x.it.reason || ''); if (!at[k]) { at[k] = { blk: x.b.title || (BLK[x.b.block] || [x.b.block])[0], why: x.it.reason || '', labels: [] }; G.push(at[k]); } at[k].labels.push(x.it.label || x.it.field_key); }); return G; }
function mmLine(g) { var who = g.labels.length <= 3 ? g.labels.join('، ') : g.blk + ' (' + cnt(g.labels.length, 'بندًا', 'بنود') + ')'; return who + (g.why ? ': ' + g.why : ''); }
function cut200(t) { t = String(t || '').trim(); if (t.length <= 200) return t; return t.slice(0, 199).replace(/\s+\S*$/, '') + '…'; }
function mMis(M) {
  var L = whyList(M.it).concat(['أخرى']);
  return { t: 'تسجيل «غير مطابق»', s: M.it.label || '', b: [valOf(M.it) ? el('div', { class: 'ax-msg', dir: 'auto' }, ['القيمة: ', el('b', {}, [isFile(M.it) ? 'مرفق' : valOf(M.it)])]) : null, fld('السبب (يصل العميل عند الإعادة)', sel(M.pick, L.map(function (x) { return [x, x]; }), function (v) { M.pick = v; draw(); }, 'السبب')),
    M.pick === 'أخرى' ? el('textarea', { rows: '3', class: 'ax-ta', placeholder: 'اكتب السبب', 'aria-label': 'سبب آخر', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']) : null],
    f: [big('تسجيل «غير مطابق» والانتقال للتالي', 'red', function () { var w = M.pick === 'أخرى' ? String(M.txt || '').trim() : M.pick; if (!w) { M.err = 'اكتب السبب.'; draw(); return; }
      itemDo(M.id, ST.rq[M.id], 'admin_verification_item_decide', { p_item: M.it.id, p_verdict: 'mismatch', p_reason: w }, true); })] };
}
function mEdit(M) {
  var E = M.ed, it = M.it, t = 'تصحيح القيمة', sub = it.label || '';
  if (!E) return { t: t, s: sub, b: [el('div', { class: 'ax-wait' }, ['جارٍ تحميل الحقل…'])] };
  if (E.why) return { t: t, s: sub, b: [note('warn', 'لا يُعدَّل هذا البند من هنا', E.why)] };
  return { t: t, s: sub, b: [el('div', { class: 'ax-msg', dir: 'auto' }, ['القيمة الحالية: ', el('b', {}, [valOf(it) || '—'])]),
    E.opts.length ? sel(E.val, [['', '— اختر القيمة الصحيحة —']].concat(E.opts), function (v) { E.val = v; }, 'القيمة الصحيحة') : el('input', { class: 'ax-in', type: E.kind === 'date' ? 'date' : 'text', dir: 'auto', value: E.val || '', 'aria-label': 'القيمة الصحيحة', oninput: function (e) { E.val = e.target.value; } }),
    fld('سبب التصحيح — يُسجَّل باسمك', el('input', { class: 'ax-in', type: 'text', value: M.r || '', placeholder: 'مثال: حسب صورة الهوية', oninput: function (e) { M.r = e.target.value; } })),
    el('span', { class: 'ax-warnt' }, ['يُحفظ التصحيح في ملف العميل ويُوثَّق في سجل الطلب، ويُعتبر البند مطابقًا'])],
    f: [big('حفظ التصحيح', 'pri', function () { if (!String(E.val || '').trim() || !String(M.r || '').trim()) { M.err = 'أدخل القيمة الصحيحة والسبب.'; draw(); return; }
      itemDo(M.id, ST.rq[M.id], 'admin_verification_item_edit', { p_item: it.id, p_value: String(E.val).trim(), p_reason: String(M.r).trim() }, true, 'حُفظ التصحيح', 'طوبق البند بالقيمة الصحيحة.'); })] };
}
function mNote(M) {
  return { t: 'ملاحظة داخلية', s: (M.it.label || '') + ' · لا تظهر للعميل', b: [el('textarea', { rows: '4', class: 'ax-ta', 'aria-label': 'الملاحظة', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || ''])],
    f: [big('حفظ الملاحظة', 'pri', function () { var t = String(M.txt || '').trim(); if (!t) { M.err = 'اكتب الملاحظة أولًا.'; draw(); return; } itemDo(M.id, ST.rq[M.id], 'admin_verification_item_note', { p_item: M.it.id, p_body: t }, false, 'حُفظت الملاحظة', ''); })] };
}
function mDecide(M) {
  var X0 = reqState(M.id), mm = X0.I.filter(function (x) { return x.it.verdict === 'mismatch'; }), G = mmGroups(mm), blocked = X0.nP || X0.nX;
  var r0 = ((ST.D && ST.D.ver) || []).filter(function (x) { return x.id === M.id; })[0] || {}, rq = reqNo(M.id), nm0 = (X0.V && X0.V.name) || r0.name || '';
  var whyA = X0.nP ? cnt(X0.nP, 'بندًا بانتظار المطابقة', 'بنود بانتظار المطابقة') : X0.nX ? cnt(X0.nX, 'بندًا غير مطابق', 'بنود غير مطابقة') : '';
  var O = X0.canDec ? [['approve', 'اعتماد الملف', '#12795C', 'check', blocked ? whyA : ''], ['return', 'إعادة للعميل', '#B42318', 'ret'], ['reject', 'رفض الطلب', '#3A4D6E', 'x']] : [['return', 'إعادة للعميل', '#B42318', 'ret']];
  if (M.mode === 'approve' && blocked) M.mode = 'return';
  var b = [el('div', { class: 'ax-cnt2' }, [el('span', { style: 'background:#E4F5EE;color:#12795C' }, [el('b', {}, [num(X0.nM)]), 'مطابق']), el('span', { style: 'background:#FDECEA;color:#B42318' }, [el('b', {}, [num(X0.nX)]), 'غير مطابق']),
      X0.nP ? el('span', { style: 'background:#FFF1DC;color:#8A4E08' }, [el('b', {}, [num(X0.nP)]), 'متبقٍ']) : null]),
    opt3(O, M.mode, function (k) { M.mode = k; M.err = ''; M.why = ''; M.txt = ''; draw(); })];
  var why0 = function () { return M.why === 'أخرى' ? String(M.txt || '').trim() : M.why; };
  var noteOf = function () { var w = why0(), L = M.mode === 'return' ? G.map(mmLine) : []; if (w) L.push(w); return L.length > 1 ? L.map(function (x) { return '• ' + x; }).join('\n') : (L[0] || ''); };
  var reasonSel = function (lbl, list, ph) { var o = [fld(lbl, sel(M.why, [['', ph]].concat(list.concat(['أخرى']).map(function (x) { return [x, x]; })), function (v) { M.why = v; draw(); }, lbl))];
    if (M.why === 'أخرى') o.push(el('textarea', { rows: '3', class: 'ax-ta', placeholder: 'اكتب السبب كما سيصل العميل', 'aria-label': 'سبب آخر', oninput: function (e) { M.txt = e.target.value; }, onchange: function () { draw(); } }, [M.txt || '']));
    return o; };
  var row = { l1: rq ? 'رقم الطلب: ' + rq : null };
  if (M.mode === 'approve') {
    b.push(note('ok', 'يُعتمد الملف وينتقل الحساب إلى «التدشين»', 'لا يُفتح للعميل شيء قبل أن تدشّن حسابه.'));
    b.push(fld('ملاحظة القرار (اختيارية)', el('textarea', { rows: '2', class: 'ax-ta', placeholder: 'تُحفظ مع القرار في سجل الطلب', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || ''])));
    if (r0.tera_id) row.l3 = 'معرّف الحساب: ' + r0.tera_id;
    b.push(catPrev('pv_approved', row, nm0, rq));
  } else if (M.mode === 'return') {
    if (G.length) b.push(el('div', { class: 'ax-mmg' }, [el('b', {}, ['يصحّح العميل ' + cnt(mm.length, 'بندًا', 'بنود') + ':'])].concat(G.map(function (g) {
      return el('div', { class: 'ax-mmg-i' }, [el('span', { class: 'ax-mmg-h' }, [g.blk, g.why ? el('i', {}, [g.why]) : null]), el('span', { class: 'ax-tags' }, g.labels.map(function (l) { return el('span', {}, [l]); }))]); }))));
    else b.push(note('info', 'لا توجد بنود غير مطابقة', 'اختر سببًا عامًا يصل العميل.'));
    b.push.apply(b, reasonSel(G.length ? 'سبب عام إضافي (اختياري)' : 'السبب', RET, G.length ? '— بلا سبب إضافي —' : '— اختر السبب —'));
    var tq = noteOf(); if (tq) { row.l2 = 'السبب: ' + cut200(tq.replace(/\n+/g, ' ')); b.push(catPrev('pv_returned', row, nm0, rq)); }
  } else {
    b.push(note('bad', 'رفض الطلب نهائي', 'يُغلق الطلب ويصل العميل السبب، ولا يُدشَّن حسابه.'));
    b.push.apply(b, reasonSel('سبب الرفض (يصل العميل)', REJ, '— اختر السبب —'));
    var tr = noteOf(); if (tr) { row.l2 = 'السبب: ' + cut200(tr.replace(/\n+/g, ' ')); b.push(catPrev('pv_rejected', row, nm0, rq)); }
  }
  var ready = M.mode === 'approve' ? !blocked : !!noteOf();
  var lbl = M.mode === 'approve' ? 'اعتماد الملف' : M.mode === 'return' ? 'إعادة للعميل وإرسال الرسالة' : 'رفض الطلب وإرسال السبب';
  return { t: X0.canDec ? 'قرار المشرف العام' : 'إعادة الطلب للعميل', s: nm0 + (rq ? ' · ' + rq : ''), b: b,
    f: [!ready && M.mode !== 'approve' ? el('span', { class: 'ax-mute ax-md-h' }, ['اختر السبب لتظهر الرسالة ويُفعَّل الزر']) : null,
      btn(ST.busy ? 'جارٍ…' : lbl, { cls: (M.mode === 'reject' ? 'red' : M.mode === 'approve' ? 'okbig' : 'pri') + ' wide', ic: M.mode === 'approve' ? 'check' : M.mode === 'return' ? 'ret' : 'x', disabled: !!ST.busy || !ready, on: function () {
      if (M.mode === 'approve') { reqAct(M.id, 'admin_verification_approve', { p_id: M.id, p_note: String(M.txt || '').trim() || null }, 'اعتُمد الملف', 'انتقل الحساب إلى «التدشين» بانتظار قرارك.', true); return; }
      var t = noteOf(); if (!t) { M.err = 'اختر السبب أو اكتبه.'; draw(); return; }
      if (M.mode === 'return') reqAct(M.id, 'admin_verification_return', { p_id: M.id, p_note: t }, 'أُعيد الطلب للعميل', 'وصله ما يلزم تصحيحه برابط الاستكمال.', true);
      else reqAct(M.id, 'admin_verification_reject', { p_id: M.id, p_note: t }, 'رُفض الطلب', 'وصل العميل سبب الرفض.', true); } })] };
}
function mEscalate(M) {
  return { t: 'الرفع للمشرف العام', s: 'القرار النهائي للمشرف العام وحده؛ توصيتك تصله مع الطلب', b: [fld('توصيتك', sel(M.rec, [['اعتماد الملف', 'اعتماد الملف'], ['إعادة للعميل للتصحيح', 'إعادة للعميل للتصحيح'], ['رفض الطلب', 'رفض الطلب']], function (v) { M.rec = v; }, 'توصيتك')),
    fld('ملاحظة للمشرف العام (اختيارية)', el('textarea', { rows: '2', class: 'ax-ta', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']))],
    f: [big('رفع الطلب', 'vio', function () { reqAct(M.id, 'admin_verification_escalate', { p_id: M.id, p_note: 'التوصية: ' + M.rec + (String(M.txt || '').trim() ? ' — ' + String(M.txt).trim() : '') }, 'رُفع الطلب للمشرف العام', 'وصله إشعار للاعتماد النهائي.'); }, 'up')] };
}
function mReclaim(M) {
  return { t: 'سحب الطلب من العميل', s: 'يعود الطلب للفريق قيد المراجعة، ويتوقف تعديل العميل عليه', b: [fld('السبب', sel(M.pick, RCL.concat(['أخرى']).map(function (x) { return [x, x]; }), function (v) { M.pick = v; draw(); }, 'السبب')),
    M.pick === 'أخرى' ? el('textarea', { rows: '2', class: 'ax-ta', placeholder: 'اكتب السبب', 'aria-label': 'السبب', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']) : null],
    f: [big('سحب الطلب', 'pri', function () { var w = M.pick === 'أخرى' ? String(M.txt || '').trim() : M.pick; if (!w) { M.err = 'اكتب السبب.'; draw(); return; } reqAct(M.id, 'admin_verification_reclaim', { p_id: M.id, p_note: w }, 'سُحب الطلب من العميل', 'عاد قيد المراجعة.'); }, 'undo')] };
}
function mMsg(M) {
  return { t: 'معاينة الرسالة', s: M.name || '', b: [catPrev('pv_note', { l2: 'الملاحظة: ' + String(M.txt).replace(/\n+/g, ' · ') }, M.name, reqNo(M.id), [el('b', {}, ['منصة تيرا']), el('div', { class: 'ax-pre' }, [M.txt])]), el('span', { class: 'ax-mute' }, ['تصل العميل في مركز إشعاراته وبريده دون إعادة الطلب.'])],
    f: [big('إرسال للعميل', 'pri', function () { reqAct(M.id, 'admin_verification_client_note', { p_id: M.id, p_body: M.txt }, 'أُرسلت الرسالة للعميل', '').then(function (j) { if (j && ST.rq[M.id]) { ST.rq[M.id].mtxt = ''; draw(); } }); }, 'send')] };
}
function mRemind(M) {
  var d = M.d, send = async function (to, force) {
    if (ST.busy) return; ST.busy = 'rm'; M.err = ''; draw();
    try { var j = await rpc('admin_profile_remind', { p_user: d.user_id, p_to: to, p_force: !!force }); if (j && j.ok === false) throw new Error(j.error);
      ST.busy = ''; if (to === 'me') { M.prev = (j && j.preview) || ''; M.sentMe = (j && j.to) || ''; draw(); return; }
      ST.modal = null; done('أُرسل «طلب إكمال الملف»', 'وصل ' + (d.name || 'العميل') + ' في واتساب.'); load(true);
    } catch (e) { ST.busy = ''; if (code(e) === 'recent' && to === 'client' && !force) { M.recent = true; draw(); return; } M.err = why(e); draw(); } };
  return { t: 'طلب إكمال الملف', s: (d.name || '') + ' · واتساب', b: [
    M.prev ? el('div', { class: 'ax-wa' }, [el('span', { class: 'ax-wa-k' }, ['الرسالة كما تصل العميل' + (M.sentMe ? ' — وصلت معاينتها رقمك' : '')]),
      el('div', { class: 'ax-wa-b', dir: 'rtl' }, String(M.prev).replace(/\{\{\d\}\} /g, '').split('\n').map(function (t) { return el('div', { dir: /^https?:/.test(t) ? 'ltr' : 'auto' }, [t]); }))]) : null,
    M.prev ? null : ST.missMsg[d.user_id] && ST.missMsg[d.user_id].err ? note('warn', 'تعذّر تجهيز المعاينة', 'اضغط «تجربة على رقمي أولًا» لتصلك الرسالة نفسها.') : ST.missMsg[d.user_id] ? catPrev('pf_complete', { l2: 'الناقص: ' + (ST.missMsg[d.user_id].msg || 'لا شيء') }, d.name, '', [el('span', {}, ['اضغط «تجربة على رقمي أولًا» لتصلك الرسالة نفسها.'])])
      : (missFill(), el('div', { class: 'ax-wa' }, [el('span', { class: 'ax-mute' }, ['جارٍ تجهيز المعاينة…'])])),
    M.recent ? note('warn', 'أُرسل له طلب الإكمال خلال آخر 20 ساعة', 'اضغط «تأكيد الإرسال مرة أخرى» إن أردت.') : null],
    f: [big(M.recent ? 'تأكيد الإرسال مرة أخرى' : 'إرسال', 'pri', function () { send('client', !!M.recent); }, 'send'),
      btn(ST.busy ? 'جارٍ…' : 'تجربة على رقمي أولًا', { cls: 'out wide2', ic: 'phone', disabled: !!ST.busy, on: function () { send('me'); } })] };
}
function mSettings(M) {
  if (!ST.D) return { t: 'إعدادات القسم', b: [el('div', { class: 'ax-mute', role: 'status' }, ['جارٍ التحميل…'])], f: [] }; /* v2137: تُفتح من رابط مباشر قبل وصول البيانات */
  var D = ST.D, set = D.lset || {}, S = M.s || (M.s = { auto: D.dAuto, tier: set.default_tier || 'plus', p: { plus: String((set.points || {}).plus || 500), premium: String((set.points || {}).premium || 500), elite: String((set.points || {}).elite || 500) }, film: set.film_on !== false, al: set.auto_launch === true });
  var sw = function (on, can, flip, aria) { return el('button', { type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': aria, class: 'ax-sw' + (on ? ' is-on' : ''), disabled: can ? null : true, 'data-live-ok': '', onclick: function () { flip(); draw(); } }, [el('span')]); };
  return { t: 'إعدادات القسم', b: [
    el('div', { class: 'ax-setc' }, [el('div', { class: 'ax-row' }, [tile('bell', 'teal', 30), el('b', { style: 'flex:1' }, ['التذكير الآلي لإكمال الملف']), el('span', { class: 'ax-mute' }, [S.auto ? 'مفعّل' : 'موقوف']), sw(S.auto, D.dCan, function () { S.auto = !S.auto; }, 'التذكير الآلي')]),
      el('span', { class: 'ax-mute' }, ['بعد ساعة · بعد يوم · بعد 3 أيام — من 9 صباحًا إلى 9 مساءً، ويتوقف فور إرسال الملف']), D.dCan ? null : el('span', { class: 'ax-warnt' }, ['تغييره يحتاج صلاحية «إعدادات النظام»'])]),
    el('div', { class: 'ax-setc' }, [el('div', { class: 'ax-row' }, [tile('rocket', 'violet', 30), el('b', {}, ['التدشين الافتراضي'])]), el('div', { class: 'ax-g2' }, [fld('المستوى', sel(S.tier, Object.keys(TIER).map(function (k) { return [k, TIER[k][0]]; }), function (v) { S.tier = v; draw(); }, 'المستوى')),
      fld('النقاط', el('input', { class: 'ax-in', inputmode: 'numeric', dir: 'ltr', value: S.p[S.tier], disabled: !D.lCan, oninput: function (e) { S.p[S.tier] = e.target.value.replace(/[^\d]/g, ''); } }))]),
      el('div', { class: 'ax-row' }, [el('b', { style: 'flex:1;font-weight:600' }, ['إنتاج الفيلم تلقائيًا عند اعتماد الملف']), el('span', { class: 'ax-mute' }, [S.film ? 'مفعّل' : 'موقوف']), sw(S.film, D.lCan, function () { S.film = !S.film; }, 'إنتاج الفيلم تلقائيًا عند اعتماد الملف')]),
      el('span', { class: 'ax-mute' }, ['مثال: تعتمد ملف العميل الساعة 4:00 فيجهز فيلمه نحو 4:06، بالمستوى والنقاط الافتراضية أعلاه.']),
      el('div', { class: 'ax-row' }, [el('b', { style: 'flex:1;font-weight:600' }, ['التدشين تلقائيًا عند جهوزية الفيلم']), el('span', { class: 'ax-mute' }, [S.al ? 'مفعّل' : 'موقوف']), sw(S.al, D.lCan, function () { S.al = !S.al; }, 'التدشين تلقائيًا عند جهوزية الفيلم')]),
      el('span', { class: 'ax-mute' }, [S.al ? 'يُدشَّن الحساب وتصل العميل رسالته فور جهوز الفيلم — بلا مشاهدة منك، ويصلك إشعار بالتدشين.' : 'لا يُدشَّن الحساب حتى تشاهد الفيلم وتعتمده من صفحة «التدشين».']),
      D.lCan ? null : el('span', { class: 'ax-warnt' }, ['تغيير التدشين الافتراضي يحتاج صلاحية «إدارة الحسابات»'])]),
    /* v2137: «أفلام التدشين» انتقلت من «إعدادات النظام» إلى إعدادات القسم نفسه */
    A().sysx ? el('div', { class: 'ax-setc' }, [el('div', { class: 'ax-row' }, [tile('rocket', 'teal', 30), el('b', { style: 'flex:1' }, ['أفلام التدشين']), btn(M.films ? 'إخفاء' : 'عرض', { cls: 'out', on: function () { M.films = !M.films; draw(); } })]), M.films ? A().sysx().film() : null]) : null],
    f: [big('حفظ', 'pri', async function () {
      var pts = { plus: Number(S.p.plus), premium: Number(S.p.premium), elite: Number(S.p.elite) };
      if (Object.keys(pts).some(function (k) { return !isFinite(pts[k]) || pts[k] < 0 || pts[k] > 100000; })) { M.err = ERR.bad_points; draw(); return; }
      ST.busy = 'set'; M.err = ''; draw();
      try { if (D.dCan && S.auto !== D.dAuto) await rpc('admin_profile_remind_auto', { p_on: S.auto });
        if (D.lCan) { var j = await rpc('admin_launch_settings_save', { p: { default_tier: S.tier, points: pts, film_on: S.film, auto_launch: S.al } }); if (j && j.ok === false) throw new Error(j.error); }
        ST.busy = ''; ST.modal = null; done('حُفظت إعدادات القسم', 'التذكير الآلي ' + (S.auto ? 'مفعّل' : 'موقوف') + ' · التدشين الافتراضي ' + TIER[S.tier][0] + ' و' + num(pts[S.tier]) + ' نقطة'); load(true);
      } catch (e) { ST.busy = ''; M.err = why(e); draw(); } }, 'check')] };
}
/* ════════ v2057 · stf_796: التدشين — بطاقة حية · الفيلم بنسبة ووقت متوقع · مشاهدة بمقياس · احتفال ════════ */
var TCOL = { plus: ['#0B4F6C', '#0AA5AD', '#F3D98B'], premium: ['#1B1B1F', '#6A5326', '#E7C46A'], elite: ['#2A1F7A', '#6B4FE0', '#E4E9F2'] };
function filmsSet(j) { if (!ST.D || !j || j.ok === false) return; var old = {}; (ST.D.films || []).forEach(function (r) { old[r.id] = r.status; });
  ST.D.films = (j.rows || []).filter(function (r) { return !r.test; }); ST.D.fAvg = Number(j.avg_render_s) || 360; ST.D.fSkew = j.now ? Date.parse(j.now) - Date.now() : 0;
  if (ST.D.fSeen) ST.D.films.forEach(function (r) { if (r.status === 'ready' && old[r.id] && old[r.id] !== 'ready') { var x = (ST.D.lnc || []).filter(function (q) { return q.tera_id === r.tera_id && !q.launched; })[0]; if (x && !(ST.modal && ST.modal.k === 'launch')) done('جهز فيلم ' + String(x.name || '').split(' ')[0], 'افتح «التدشين» وشاهده ثم دشّن الحساب.'); } });
  ST.D.fSeen = true; }
function filmOf(x) { var F = (ST.D && ST.D.films) || []; return F.filter(function (r) { return x && x.tera_id && r.tera_id === x.tera_id; })[0] || null; }
function fEta(r) { var avg = (ST.D && ST.D.fAvg) || 360, st = r && (r.started_at || r.requested_at), now = Date.now() + ((ST.D && ST.D.fSkew) || 0);
  if (!r || r.status === 'queued' || !r.started_at) return { p: 3, left: avg + 30 };
  var e2 = Math.max(0, (now - Date.parse(st)) / 1000); return { p: Math.max(3, Math.min(97, Math.round(e2 / avg * 100))), left: Math.max(20, Math.round(avg - e2)) }; }
function mmss(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function clk(t) { var d = new Date(Date.now() + t * 1000), h = d.getHours(); return (h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + (h >= 12 ? 'م' : 'ص'); }
function fStg(p, rd) { return el('span', { class: 'ax-fstg' }, [['تجهيز البيانات', 8], ['إنتاج المشاهد', 82], ['الرفع والنشر', 100]].map(function (q, i, a) { var d = rd || p >= q[1], on = !d && (i === 0 || p >= a[i - 1][1]); return el('i', { class: d ? 'is-d' : on ? 'is-a' : '' }, [(d ? '✓ ' : '') + q[0]]); })); }
function fRing(p, t, c) { return el('span', { class: 'ax-fring' + (c ? ' ' + c : ''), style: '--p:' + p }, [el('b', {}, [t])]); }
function fEtaTxt(r) { var e2 = fEta(r); return el('small', { 'data-feta': r && r.id || '' }, [r && r.status === 'queued' ? 'في دور الإنتاج · يجهز نحو ' + clk(e2.left) : 'يجهز خلال ' + mmss(e2.left) + ' · نحو ' + clk(e2.left)]); }
function filmBox(x, r) {
  var st = r ? r.status : 'none', pl = (r && r.plan) || {}, tl = pl.tier ? (TIER[pl.tier] || TIER.plus)[0] + ' · ' + num(pl.points) + ' نقطة' : '';
  if (st === 'ready') { var took = r.ready_at && r.started_at ? mmss((Date.parse(r.ready_at) - Date.parse(r.started_at)) / 1000) : '';
    return el('div', { class: 'ax-fbox' }, [fRing(100, '✓', 'is-ok'), el('span', { class: 'ax-fbox-t' }, [el('b', {}, ['الفيلم جاهز — بانتظار مشاهدتك']), el('small', {}, [[tl, took ? 'أُنتج خلال ' + took : ''].filter(Boolean).join(' · ')])])]); }
  if (st === 'queued' || st === 'rendering') { var e2 = fEta(r);
    return el('div', { class: 'ax-fbox' }, [fRing(e2.p, e2.p + '%'), el('span', { class: 'ax-fbox-t' }, [el('b', {}, [st === 'queued' ? 'الفيلم في دور الإنتاج' : 'الفيلم يُنتَج الآن']), fEtaTxt(r), fStg(e2.p)])]); }
  return el('div', { class: 'ax-fbox is-bad' }, [fRing(0, '!'), el('span', { class: 'ax-fbox-t' }, [el('b', {}, [st === 'failed' ? 'تعذّر إنتاج الفيلم' : st === 'expired' ? 'انتهت مدة الفيلم' : 'لا فيلم لهذا الحساب بعد']), el('small', {}, [st === 'failed' && r.error ? String(r.error).slice(0, 90) : 'أنتجه الآن بالمستوى والنقاط الافتراضية — أو غيّرهما من «تدشين»'])])]);
}
function filmGen(x, force) { var set = (ST.D && ST.D.lset) || {}, t = set.default_tier || 'plus', p = ((set.points || {})[t]) || 500;
  ST.busy = 'fg'; draw(); rpc('admin_launch_film_prepare_plan', { p_user: x.user_id, p_force: !!force, p_tier: t, p_points: p }).then(function (j) { ST.busy = ''; if (j && j.ok === false) done('لم يُنتَج الفيلم', ERR[j.error] || j.error, true); rpc('admin_launch_films').then(function (k) { filmsSet(k); draw(); filmPoll(); }); }, function (e) { ST.busy = ''; done('لم يُنتَج الفيلم', why(e), true); }); }
function filmPoll() { if (filmPoll.t) return; var busy = ((ST.D && ST.D.films) || []).some(function (r) { return r.status === 'queued' || r.status === 'rendering'; }); if (!busy) return;
  filmPoll.t = setTimeout(function () { filmPoll.t = null; rpc('admin_launch_films').then(function (j) { filmsSet(j); if (ST.tab === 'lnc' && (!ST.modal || (ST.modal.k === 'launch' && ST.modal.step !== 2 && !ST.modal.launched))) draw(); /* لا إعادة رسم أثناء المشاهدة */ filmPoll(); }, function () { filmPoll(); }); }, 15000);
  if (!filmPoll.k) filmPoll.k = setInterval(function () { [].forEach.call(document.querySelectorAll('[data-feta]'), function (n) { var r = ((ST.D && ST.D.films) || []).filter(function (q) { return q.id === n.getAttribute('data-feta'); })[0]; if (r) n.replaceWith(fEtaTxt(r)); }); }, 1000); }
function lcard(x) { var r = filmOf(x), st = r ? r.status : 'none';
  var go = st === 'ready' ? btn('مشاهدة الفيلم والتدشين', { cls: 'vio', ic: 'rocket', on: function () { openLaunch(x); } })
    : st === 'queued' || st === 'rendering' ? btn('متابعة الإنتاج', { cls: 'out', ic: 'film', on: function () { openLaunch(x); } })
    : btn(ST.busy === 'fg' ? 'جارٍ…' : st === 'none' ? 'إنتاج الفيلم' : 'إعادة إنتاج الفيلم', { cls: 'out', ic: 'refresh', disabled: !!ST.busy, on: function () { filmGen(x, st !== 'none'); } });
  return el('article', { class: 'ax-lcard' + (st === 'ready' ? ' is-ready' : st === 'failed' || st === 'expired' ? ' is-bad' : '') }, [
    el('div', { class: 'ax-lcard-h' }, [avatar(x.name, 'violet'), el('span', { class: 'ax-nm' }, [el('b', {}, [x.name || '—']), el('span', {}, ['اعتُمد ' + day(x.approved_at) + ' · بانتظار قرارك'])]),
      st === 'ready' ? pill('جاهز', '#12795C', '#E4F5EE') : st === 'queued' || st === 'rendering' ? pill('يُنتَج', '#5B3FD0', '#EFEBFD') : pill(st === 'none' ? 'بلا فيلم' : 'تعذّر', '#B42318', '#FDECEA')]),
    filmBox(x, r), go]); }
function mcard(x, t, p) { var C = TCOL[t] || TCOL.plus, T = TIER[t] || TIER.plus, exp = new Date(Date.now() + 365 * 864e5);
  return el('div', { class: 'ax-mcard', style: '--a:' + C[0] + ';--b:' + C[1] + ';--t:' + C[2] }, [el('div', { class: 'ax-mc-tl' }, [el('span', { class: 'ax-mc-br' }, ['تيرا · TERA']), el('span', { class: 'ax-mc-tr' }, [T[1].toUpperCase(), el('small', {}, [T[0]])])]),
    el('div', { class: 'ax-mc-nm' }, [el('b', {}, [x.name || '—']), el('small', {}, [x.name_en || ''])]),
    el('div', { class: 'ax-mc-ft' }, [el('span', {}, ['NO. ', el('b', {}, [x.card_no || x.member_no || 'TP-········'])]), el('span', {}, ['POINTS ', el('b', {}, [num(p)])]), el('span', {}, ['VALID ', el('b', {}, [String(exp.getMonth() + 1).padStart(2, '0') + '/' + String(exp.getFullYear()).slice(2)])])])]); }
function mLaunch(M) {
  var x = M.x, FL = M.film || { busy: true }, fr = FL.row, fx = (fr && fr.files) || {}, fst = fr ? fr.status : 'none', ptsN = Math.round(Number(String(M.pts || '').replace(/[^\d]/g, '')) || 0);
  var pl = (fr && fr.plan) || {}, planOk = !!(fr && fr.plan && fr.plan.tier === M.tier && Number(fr.plan.points) === ptsN);
  var gen = function (force) { M.film = { busy: true }; M.seen = false; M.ok = false; M.w = { l: 0, p: 0 }; draw(); rpc('admin_launch_film_prepare_plan', { p_user: x.user_id, p_force: !!force, p_tier: M.tier, p_points: ptsN }).then(function (j) { if (j && j.ok === false) M.err = ERR[j.error] || j.error; filmLoad(); }, function (e) { M.film = { err: why(e) }; draw(); }); };
  var stp = function (n, t) { var cls = M.step > n ? 'is-done' : M.step === n ? 'is-on' : ''; return [el('span', { class: 'ax-ls ' + cls }, [M.step > n ? ic('check', 14, 3) : String(n)]), el('span', { class: 'ax-ls-t' }, [t])]; };
  if (M.launched) { var L = M.launched;
    return { t: 'دُشِّن الحساب', b: [el('div', { class: 'ax-cel' }, [el('div', { class: 'ax-conf', 'aria-hidden': 'true' }, Array.from({ length: 36 }, function (_, i) { return el('i', { style: 'inset-inline-start:' + (i * 2.8) + '%;background:' + ['#F3D98B', '#3CD6A5', '#6B4FE0', '#0AA5AD', '#E0464E'][i % 5] + ';animation-delay:' + (i % 9 * 0.13) + 's' }); })),
      tile('rocket', 'violet', 56), el('b', {}, [x.name || '']), el('span', {}, [(TIER[L.tier] || TIER.plus)[0] + ' · ' + num(L.points) + ' نقطة — وصلته رسالة التدشين ورابط فيلمه']), mcard(Object.assign({}, x, { card_no: L.member_no || x.card_no }), L.tier || M.tier, L.points != null ? L.points : ptsN)])],
      f: [big('العودة إلى قائمة التدشين', 'pri', function () { ST.modal = null; draw(); }, 'check')] };
  }
  var b = [el('div', { class: 'ax-lsteps' }, [stp(1, 'البطاقة'), el('i'), stp(2, 'الفيلم'), el('i'), stp(3, 'التأكيد')])], f = [];
  if (FL.busy && !fr) { b.push(el('div', { class: 'ax-film' }, [el('b', {}, ['جارٍ جلب حالة الفيلم…'])])); return { t: 'تدشين الحساب — ' + (x.name || ''), b: b, f: f }; }
  if (FL.err) b.push(note('bad', 'تعذّر جلب الفيلم', FL.err));
  if (fst === 'queued' || fst === 'rendering') { var e2 = fEta(fr);
    b.push(el('div', { class: 'ax-fwait' }, [fRing(e2.p, e2.p + '%', 'is-big'), el('b', {}, [fst === 'queued' ? 'الفيلم في دور الإنتاج' : 'فيلم ' + String(x.name || '').split(' ')[0] + ' يُنتَج الآن']),
      el('span', { class: 'ax-feta' }, [mmss(e2.left)]), fEtaTxt(fr), fStg(e2.p)]));
    b.push(note('info', 'لا داعي للانتظار هنا', 'أغلق النافذة وأكمل عملك — يصلك إشعار «فيلم التدشين جاهز»، فتعود وتشاهده وتدشّن.' + ((ST.D.lset || {}).auto_launch ? ' (التدشين التلقائي مفعّل: يُدشَّن الحساب فور الجهوزية.)' : '')));
    b.push(el('span', { class: 'ax-lbl' }, ['ما يُنتَج: ' + (pl.tier ? (TIER[pl.tier] || TIER.plus)[0] + ' · ' + num(pl.points) + ' نقطة' : '')]), mcard(x, pl.tier || M.tier, pl.points != null ? pl.points : ptsN));
    f.push(big('إغلاق — يصلني إشعار عند الجهوزية', 'out', function () { ST.modal = null; draw(); }, 'bell'));
    return { t: 'تدشين الحساب — ' + (x.name || ''), b: b, f: f };
  }
  if (M.step === 1) {
    var chg = fst === 'ready' && !planOk;
    b.push(el('div', { class: 'ax-lgrid' }, [el('div', {}, [el('span', { class: 'ax-lbl' }, ['بطاقة العضوية كما تصله']), mcard(x, M.tier, ptsN)]),
      el('div', {}, [el('span', { class: 'ax-lbl' }, ['المستوى']), el('div', { class: 'ax-tier3' }, Object.keys(TIER).map(function (k) { var C = TCOL[k];
          return el('button', { type: 'button', class: 'ax-tier' + (M.tier === k ? ' is-on' : ''), 'aria-pressed': M.tier === k ? 'true' : 'false', 'data-live-ok': '', onclick: function () { M.touched = true; M.tier = k; M.pts = String((((ST.D.lset || {}).points || {})[k]) || 500); draw(); } }, [el('span', { class: 'ax-sw3', style: 'background:linear-gradient(135deg,' + C[0] + ',' + C[1] + ')' }), TIER[k][0]]); })),
        el('span', { class: 'ax-lbl' }, ['نقاط التدشين']), el('div', { class: 'ax-stepn' }, [btn('−', { cls: 'out', aria: 'إنقاص 100', on: function () { M.touched = true; M.pts = String(Math.max(0, ptsN - 100)); draw(); } }),
          el('input', { class: 'ax-in', inputmode: 'numeric', dir: 'ltr', value: M.pts, 'aria-label': 'نقاط التدشين', oninput: function (e) { M.touched = true; M.pts = e.target.value.replace(/[^\d]/g, ''); }, onchange: function () { draw(); } }),
          btn('+', { cls: 'out', aria: 'زيادة 100', on: function () { M.touched = true; M.pts = String(Math.min(100000, ptsN + 100)); draw(); } })]),
        el('div', { class: 'ax-qk' }, [250, 500, 1000, 2000].map(function (v) { return el('button', { type: 'button', class: ptsN === v ? 'is-on' : '', 'data-live-ok': '', onclick: function () { M.touched = true; M.pts = String(v); draw(); } }, [num(v)]); })),
        fld('ملاحظة على التدشين (اختيارية — داخلية)', el('textarea', { rows: '2', class: 'ax-ta', oninput: function (e) { M.note = e.target.value; } }, [M.note || '']))])]));
    if (chg) { b.push(note('warn', 'الفيلم الجاهز أُنتج بـ ' + (TIER[pl.tier] || TIER.plus)[0] + ' · ' + num(pl.points) + ' نقطة', 'المتابعة باختيارك الجديد تعيد إنتاج الفيلم (نحو ' + mmss((ST.D && ST.D.fAvg) || 360) + ') — يصلك إشعار عند الجهوزية.'));
      f.push(el('div', { class: 'ax-row' }, [btn('إبقاء ما في الفيلم', { cls: 'out', on: function () { M.tier = pl.tier; M.pts = String(pl.points); draw(); } }), btn('إعادة إنتاج الفيلم بالاختيار الجديد', { cls: 'vio grow', ic: 'film', on: function () { if (ptsN < 0 || ptsN > 100000) { M.err = ERR.bad_points; draw(); return; } gen(true); } })]));
    } else if (fst !== 'ready') f.push(big(fst === 'none' ? 'إنتاج الفيلم' : 'إعادة إنتاج الفيلم', 'vio', function () { if (ptsN < 0 || ptsN > 100000) { M.err = ERR.bad_points; draw(); return; } gen(fst !== 'none'); }, 'film'));
    else f.push(big('التالي: مشاهدة الفيلم', 'vio', function () { M.err = ''; M.step = 2; M.max = Math.max(M.max || 1, 2); draw(); }, 'film'));
  } else if (M.step === 2) {
    var dv = M.dev || 'l', src = dv === 'p' ? fx.portrait : fx.landscape, poster = dv === 'p' ? fx.portrait_poster : fx.landscape_poster, dur = M.dur || 32, wmax = Math.max(M.w.l, M.w.p);
    b.push(el('div', { class: 'ax-dev', role: 'group', 'aria-label': 'نسخة الفيلم' }, [['l', 'الشاشة الكبيرة', 'mon'], ['p', 'الجوال', 'mob']].map(function (q) { return el('button', { type: 'button', class: dv === q[0] ? 'is-on' : '', 'aria-pressed': dv === q[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { M.dev = q[0]; draw(); } }, [ic(q[2], 16), q[1], M.w[q[0]] >= (M.dur || 32) - 1.5 ? el('span', { class: 'ax-okm' }, ['✓']) : null]); })));
    if (src) { var v = el('video', { class: 'ax-vid' + (dv === 'p' ? ' is-p' : ''), src: src, poster: poster || null, controls: true, preload: 'metadata', playsinline: true });
      var last = 0; v.addEventListener('loadedmetadata', function () { if (v.duration && isFinite(v.duration)) M.dur = v.duration; });
      v.addEventListener('timeupdate', function () { var t = v.currentTime; if (t - last > 0 && t - last < 1.6) M.w[dv] = Math.max(M.w[dv], t); last = t; var mx = Math.max(M.w.l, M.w.p), d0 = M.dur || 32, bar = document.getElementById('ax-wbar'), tx = document.getElementById('ax-wtx'); if (bar) bar.style.width = Math.min(100, mx / d0 * 100) + '%'; if (tx) tx.textContent = Math.min(Math.round(d0), Math.floor(mx)) + ' من ' + Math.round(d0) + ' ث'; });
      v.addEventListener('ended', function () { if (M.w[dv] >= (M.dur || 32) - 1.5 && !M.seen) { M.seen = true; draw(); } });
      b.push(el('div', { class: 'ax-player' + (dv === 'p' ? ' is-p' : '') }, [v]));
    } else b.push(note('warn', 'هذه النسخة غير متوفرة', 'اختر النسخة الأخرى.'));
    b.push(el('div', { class: 'ax-watch' }, [el('span', {}, ['شاهدت']), el('span', { class: 'ax-wtr' }, [el('i', { id: 'ax-wbar', style: 'width:' + Math.min(100, wmax / dur * 100) + '%' })]), el('b', { id: 'ax-wtx' }, [Math.min(Math.round(dur), Math.floor(wmax)) + ' من ' + Math.round(dur) + ' ث'])]));
    b.push(el('button', { type: 'button', class: 'ax-chk' + (M.ok ? ' is-on' : ''), disabled: M.seen ? null : true, 'data-live-ok': '', onclick: function () { M.ok = !M.ok; draw(); } }, [el('span', {}, [ic('check', 14, 3.4)]), M.seen ? 'شاهدت الفيلم كاملًا — البطاقة والاسم والنقاط صحيحة، وأعتمده' : 'يُفتح الاعتماد بعد مشاهدة نسخة واحدة حتى نهايتها (بلا تقديم)']));
    f.push(el('div', { class: 'ax-row' }, [btn('رجوع', { cls: 'out', on: function () { M.step = 1; draw(); } }), btn('التالي: التأكيد', { cls: 'vio grow', disabled: !(fst === 'ready' && planOk && M.seen && M.ok), on: function () { M.step = 3; M.max = 3; draw(); } })]));
  } else {
    var exp2 = new Date(Date.now() + 365 * 864e5);
    b.push(el('div', { class: 'ax-kpi4' }, [['المستوى', (TIER[M.tier] || TIER.plus)[0]], ['نقاط التدشين', num(ptsN)], ['رقم العضوية', x.card_no || x.member_no || '—'], ['صالحة حتى', day(exp2)]].map(function (k) { return el('div', {}, [el('small', {}, [k[0]]), el('b', {}, [k[1]])]); })));
    b.push(mcard(x, M.tier, ptsN));
    b.push(note('warn', 'لا يمكن التراجع عن التدشين', 'يُفتح للعميل حسابه وتصله رسالة التدشين ورابط فيلمه فورًا.'));
    f.push(el('div', { class: 'ax-row' }, [btn('رجوع', { cls: 'out', on: function () { M.step = 2; draw(); } }), btn(ST.busy ? 'جارٍ…' : 'تدشين وإرسال رسالة الترحيب', { cls: 'vio grow', ic: 'rocket', disabled: !!ST.busy, on: function () {
      ST.busy = 'lnc'; M.err = ''; draw();
      rpc('admin_account_launch_ex', { p_user: x.user_id, p_tier: M.tier, p_points: ptsN, p_note: [String(M.note || '').trim(), 'اعتُمد فيلم التدشين بعد مشاهدته'].filter(Boolean).join(' · ') }).then(function (j) {
        ST.busy = ''; if (j && j.ok === false) { M.err = ERR[j.error] || j.error; draw(); return; } M.launched = { tier: (j && j.tier) || M.tier, points: j && j.points != null ? j.points : ptsN, member_no: j && j.member_no }; draw(); load(true); }, function (e) { ST.busy = ''; M.err = why(e); draw(); }); } })]));
  }
  return { t: 'تدشين الحساب — ' + (x.name || ''), b: b, f: f };
}
function mUpd(M) {
  var u = M.u, ok = M.mode === 'approved', ch = Array.isArray(u.changes) ? u.changes : [], fv = function (v) { return v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? (v.name || v.label || 'مرفق') : String(v); };
  var w = ok ? null : M.pick === 'أخرى' ? String(M.txt || '').trim() : M.pick, ready = ok || !!w;
  return { t: 'قرار تحديث الملف', s: (u.name || '') + ' · ' + (BLK[u.block] || [u.block || 'الملف'])[0], b: [
    ch.length ? el('div', { class: 'ax-chg is-md' }, [el('b', { class: 'ax-asg-lt' }, [cnt(ch.length, 'حقلًا معدّلًا', 'حقول معدّلة')])].concat(ch.map(function (c) { return el('span', { class: 'ax-chg-r' }, [el('b', {}, [c.label || c.key]), el('s', { dir: 'auto' }, [fv(c.before)]), ic('left', 14), el('span', { dir: 'auto' }, [fv(c.after)])]); }))) : null,
    opt3([['approved', 'اعتماد التعديل', '#12795C', 'check'], ['rejected', 'رفض التعديل', '#B42318', 'x']], M.mode, function (k) { M.mode = k; M.err = ''; draw(); }),
    ok ? note('ok', 'تحلّ القيم الجديدة محل الحالية في ملف العميل', '') : fld('سبب الرفض (يصل العميل)', sel(M.pick, [['', '— اختر السبب —']].concat(UPJ.concat(['أخرى']).map(function (x) { return [x, x]; })), function (v) { M.pick = v; draw(); }, 'سبب الرفض')),
    !ok && M.pick === 'أخرى' ? el('textarea', { rows: '3', class: 'ax-ta', placeholder: 'اكتب السبب كما سيصل العميل', 'aria-label': 'سبب آخر', oninput: function (e) { M.txt = e.target.value; }, onchange: function () { draw(); } }, [M.txt || '']) : null,
    ok ? catPrev('upd_approved', null, u.name, '') : w ? catPrev('upd_rejected', { l2: 'السبب: ' + w }, u.name, '') : null],
    f: [!ready ? el('span', { class: 'ax-mute ax-md-h' }, ['اختر السبب لتظهر الرسالة ويُفعَّل الزر']) : null,
      btn(ST.busy ? 'جارٍ…' : ok ? 'اعتماد التعديل' : 'رفض التعديل وإرسال السبب', { cls: (ok ? 'okbig' : 'red') + ' wide', ic: ok ? 'check' : 'x', disabled: !!ST.busy || !ready, on: function () {
      act('admin_profile_update_decide', { p_id: u.id, p_decision: M.mode, p_note: w }, ok ? 'اعتُمد التحديث' : 'رُفض الطلب', ok ? 'حُفظت القيم في ملف العميل.' : 'وصل العميل سبب الرفض.', function () { load(true); }); } })] };
}
function mResend(M) {
  var x = M.x; return { t: 'إعادة إرسال رسالة التدشين', s: (x.name || '') + ' · المنصة + البريد + واتساب', b: [catPrev('launched', null, x.name, '', [el('b', {}, ['منصة تيرا']), el('div', {}, ['تم تدشين حسابك في منصة تيرا'])]),
    el('span', { class: 'ax-mute' }, ['واتساب يُرسل بعد اعتماد Meta للقالب.'])],
    f: [big('إرسال', 'vio', function () { act('admin_launch_welcome_resend', { p_user: x.user_id }, 'أُرسلت رسالة التدشين', x.name || ''); }, 'resend')] };
}

/* ════════ الرسم ════════ */
function toast() { var T = ST.toast; if (!T) return null; return el('div', { class: 'ax-ov is-toast', onclick: function () { ST.toast = null; draw(); } }, [el('div', { class: 'ax-done', role: 'status' }, [tile(T.bad ? 'alert' : 'check', T.bad ? 'red' : 'green', 72), el('b', {}, [T.t]), T.s ? el('span', {}, [T.s]) : null, btn('حسنًا', { cls: 'out', on: function () { ST.toast = null; draw(); } })])]); }
function draw() {
  var y = window.scrollY, kids;
  if (!ST.D) kids = ST.err ? [note('bad', 'تعذّر التحميل', ST.err), btn('إعادة المحاولة', { cls: 'pri', on: refresh })] : [el('div', { class: 'ax-wait' }, ['جارٍ تحميل طلبات الحسابات…'])];
  else if (ST.view) kids = [tabsBar()].concat(ST.view === 'req' ? pageReq(ST.id) : ST.view === 'draft' ? pageDraft(ST.id) : ST.view === 'upd' ? pageUpd(ST.id) : pageLnc(ST.id));
  else kids = head().concat(ST.tab === 'new' ? tabNew() : ST.tab === 'upd' ? tabUpd() : ST.tab === 'lnc' ? tabLnc() : tabVer());
  R.innerHTML = ''; kids.concat([modal(), toast()]).forEach(function (k) { if (k) R.appendChild(k); });
  try { if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); } catch (e) { void e; }
}
function runFor(key) { return function () { var t = TOF[key]; if (ST.tab !== t) { ST.tab = t; ST.view = ''; ST.id = ''; } load(false); draw(); return R; }; }
function reg() {
  var a = window.__teraApp; if (!a || typeof a.page !== 'function' || typeof a.rpc !== 'function') return false;
  Object.keys(TOF).forEach(function (k) { a.page(k, TITLE, [k === 'cu-new' ? 'user-circle' : k === 'cu-pf-ver' ? 'seal-check' : k === 'cu-pf-req' ? 'note-pencil' : 'rocket-launch', 'teal'], runFor(k), 'cu'); });
  return true;
}
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }

/* فتح طلب بعينه من الإشعارات والروابط القديمة (admVerOpen2 في المنصة تُحوَّل هنا) */
window.__acxOpen = function (r) {
  if (!r || (!r.id && !r.uid)) return false;
  var openIt = function () { var id = r.id; if (!id && ST.D) { var v = ST.D.ver.filter(function (x) { return x.user_id === r.uid; }).sort(function (a, b) { return String(b.submitted_at || '').localeCompare(String(a.submitted_at || '')); })[0]; id = v && v.id; }
    if (id) openReq(id); else draw(); };
  ST.tab = 'ver'; ST.view = r.id ? 'req' : ''; ST.id = r.id || '';
  try { if (A().go) A().go('other', 'cu-pf-ver'); } catch (e) { void e; }
  if (r.id || ST.D) openIt(); else ST.after = openIt;
  return true;
};
window.__acxState = ST; /* للفحص فقط */
document.addEventListener('tq-key', function () { if (!ST.busy) { ST.modal = ST.nextModal || null; ST.nextModal = null; } }); /* v2158: النافذة المفتوحة تُغلق عند مغادرة القسم */
})();
