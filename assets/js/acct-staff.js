/* v2038 — «طلبات الحسابات» (قسم العملاء) — التصميم الجديد المعتمد للقسم كاملًا، للويب والجوال.
 * وحدة مستقلة كـ crq-staff.js وpq-staff.js: المنصة تعطي مكان الصفحة ورأسها ورمز الجلسة، والقاعدة تفرض كل قاعدة وصلاحية.
 * أربعة تبويبات بلاطات ثلاثية الأبعاد: لم يُكملوا التسجيل · طلبات التوثيق · تحديث الملف · التدشين.
 * فوقها «يحتاج إجراءً الآن» وزر «إعدادات القسم». القوائم مطوية تُفتح بالضغط، مع تصفية وترتيب وعرض 10/20/50/100/الكل.
 * صفحة طلب التوثيق: الحقائق والمسار، «المطلوب الآن» بإجراء رئيسي واحد، ثم المطابقة (بندًا بندًا) · المستندات · المراسلات · السجل.
 * كل إجراء يُنهى بشاشة تأكيد في الوسط. لا يُخترع حقل ولا خيار: القيم والأسباب من المنصة نفسها (vr3Why · VR3_RET · VR3_REJ). */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;

var KOF = { 'new': 'cu-new', ver: 'cu-pf-ver', upd: 'cu-pf-req', lnc: 'cu-pf-launch' };
var TOF = { 'cu-new': 'new', 'cu-pf-ver': 'ver', 'cu-pf-req': 'upd', 'cu-pf-launch': 'lnc' };
var TITLE = 'طلبات الحسابات';

/* ── أدوات الرسم (مكتبة أيقونات المنصة __PGL والبلاطة ثلاثية الأبعاد __tqTile) ── */
var ICA = { 'arrow-left': 'caret-left', eye: 'file-text', gear: 'sliders-horizontal', 'chat-circle-text': 'chat-circle-dots', 'warning-circle': 'warning', 'arrow-u-up-left': 'arrows-clockwise', prohibit: 'x-circle', 'user-plus': 'user-circle', note: 'note-pencil' };
function svgOf(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
function icn(g) { var G = window.__PGL || {}; return G[g] ? g : G[ICA[g]] ? ICA[g] : g; }
function ic(g, sz) { g = icn(g); var G = window.__PGL || {}, d = G[g] || G.info || G.check; return d ? svgOf('<svg class="ax-i" width="' + (sz || 16) + '" height="' + (sz || 16) + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>') : null; }
function tile(g, tone, cls) { g = icn(g); var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, tone || 'teal') : ''; return el('span', { class: 'ax-tile' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, [h ? svgOf(h) : ic(g, 22)]); }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function add(c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) { c.forEach(add); return; } n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
  return n;
}
function btn(label, o) { o = o || {}; return el('button', { type: 'button', class: 'ax-btn' + (o.cls ? ' ' + o.cls : ''), disabled: o.disabled ? true : null, title: o.title || null, 'aria-label': o.aria || null, 'data-live-ok': '', onclick: function (ev) { if (o.stop) ev.stopPropagation(); if (o.on) o.on(ev); } }, [o.ic ? ic(o.ic, o.sz || 16) : null, label ? el('span', {}, [label]) : null]); }
function chip(t, tone) { return el('span', { class: 'ax-chip is-' + (tone || 'grey') }, [t]); }
function ltr(t) { return el('bdi', { dir: 'ltr' }, [String(t == null ? '' : t)]); }
function at(t) { if (!t) return '—'; try { return new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(t); } }
function day(t) { if (!t) return '—'; try { return new Date(t).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return String(t).slice(0, 10); } }
function rel(t) {
  if (!t) return '—'; var d = (Date.now() - new Date(t).getTime()) / 6e4; if (!(d >= 0)) return day(t);
  if (d < 1) return 'الآن'; if (d < 60) { var m = Math.round(d); return 'قبل ' + (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? m + ' دقائق' : m + ' دقيقة'); }
  var h = Math.round(d / 60); if (h < 24) return 'قبل ' + (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? h + ' ساعات' : h + ' ساعة');
  var n = Math.round(h / 24); if (n === 1) return 'أمس'; if (n < 30) return 'قبل ' + (n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يومًا');
  return day(t);
}
function num(n) { return (Number(n) || 0).toLocaleString('en-US'); }
var ERR = { not_pending: 'الطلب ليس قيد المراجعة.', self_decision: 'لا يراجع صاحب الملف ملفه بنفسه.', staff_required: 'الإسناد لموظف نشط فقط.', no_permission: 'لا تملك صلاحية هذا الإجراء.',
  not_received: 'استلم الطلب أولًا.', note_required: 'اكتب الملاحظة أولًا.', not_found: 'الطلب غير موجود.', reason_required: 'اكتب السبب أولًا.', value_required: 'أدخل القيمة الجديدة.', same_value: 'القيمة لم تتغيّر.',
  bad_option: 'القيمة ليست من خيارات الحقل.', bad_date: 'التاريخ غير صالح.', no_file: 'لا يوجد ملف مرفوع لهذا البند.', recent: 'أُرسل له طلب الإكمال خلال آخر 20 ساعة.', no_phone: 'لا يوجد رقم جوال صالح.',
  no_contact: 'الرقم غير مسجّل في واتساب المنصة بعد.', opted_out: 'أوقف صاحب الرقم استقبال رسائل المنصة.', not_allowed: 'الرقم لم يوافق على استقبال الرسائل.', already_submitted: 'أرسل العميل ملفه للتوثيق — لا حاجة للتذكير.',
  rate_limited: 'بلغت حد الإرسال لهذه الساعة — حاول لاحقًا.', too_soon: 'أُرسل له طلب الإكمال خلال آخر ساعة — انتظر قليلًا.', day_cap: 'أُرسلت له 3 رسائل خلال 24 ساعة — يكفي اليوم، تواصل معه هاتفيًا.',
  migrated: 'عميل منقول من النظام السابق — له رسالته الخاصة.', session_invalid: 'انتهت الجلسة — أعد الدخول.', not_authenticated: 'انتهت الجلسة — أعد الدخول.', not_approved: 'الملف غير معتمد بعد.',
  already_launched: 'الحساب مُدشَّن مسبقًا.', not_active: 'الحساب غير نشط.', not_client: 'الحساب ليس عميلًا.', not_launched: 'الحساب غير مُدشَّن.', forbidden: 'لا تملك الصلاحية.', bad_points: 'النقاط أعداد من 0 إلى 100000.',
  not_pending_req: 'الطلب ليس بانتظار القرار.', has_pending: 'بنود بانتظار المطابقة.', has_mismatch: 'بنود غير مطابقة — الأنسب «إعادة للعميل».' };
function why(e) { var m = String((e && e.message) || ''); var c = (m.match(/\(([a-z_]+)\)\.?$/) || [])[1] || (/^[a-z_]+$/.test(m) ? m : ''); return c && ERR[c] ? ERR[c] : (m || 'تعذّر تنفيذ الإجراء.'); }
function code(e) { var m = String((e && e.message) || ''); return (m.match(/\(([a-z_]+)\)\.?$/) || [])[1] || (/^[a-z_]+$/.test(m) ? m : ''); }
function A() { return window.__teraApp || {}; }
function rpc(fn, args) { return A().rpc(fn, args || {}); }
function X() { return A().acx || {}; }
function meId() { try { var m = A().me() || {}; return m.id || m.user_id || ''; } catch (e) { return ''; } }

/* ── الحالة ── */
var ST = { tab: 'ver', view: '', id: '', D: null, loading: false, err: '', busy: '', modal: null, toast: null,
  f: { q: '', type: 'all', asg: 'all', sort: 'new', size: '10' }, grp: {}, pg: {}, rq: {}, miss: {}, missQ: {}, films: null };
var R = el('div', { class: 'ax', dir: 'rtl' });

var VST = { submitted: ['بانتظار الاستلام', 'amber'], review: ['قيد المطابقة', 'blue'], escalated: ['بانتظار المشرف العام', 'violet'], returned: ['أُعيد للعميل', 'red'], approved: ['معتمد', 'green'], rejected: ['مرفوض', 'grey'] };
function vst(r) { var s = r.status; if (s === 'received' || s === 'under_review' || s === 'in_review') return r.escalated_at ? 'escalated' : 'review'; return s; }
function typeOf(r) { return r.role === 'staff' ? ['موظف', 'navy'] : r.migrated ? ['منقول', 'violet'] : ['جديد', 'teal']; }
var TIER = { plus: ['تيرا بلس', 'Terra Plus'], premium: ['تيرا بريميوم', 'Terra Premium'], elite: ['تيرا إيليت', 'Terra Elite'] };
var BLK = { personal: ['البيانات الشخصية', 'user-circle'], address: ['العنوان الوطني', 'map-pin'], contact: ['التواصل', 'phone'], emergency: ['جهة الطوارئ', 'phone'], bank: ['البيانات البنكية', 'bank'], docs: ['المستندات', 'files'] };
var EVK = { item_edit: 'تعديل قيمة من المراجِع', item_reset: 'إلغاء مطابقة بند', section_reset: 'إلغاء مطابقة قسم', created: 'أُنشئ الطلب', submitted: 'أُرسل للتوثيق', resubmitted: 'أُعيد إرساله', received: 'استُلم للمراجعة',
  assigned: 'إسناد', unassigned: 'إلغاء الإسناد', item_match: 'بند مطابق', item_mismatch: 'بند غير مطابق', approved: 'اعتُمد', returned: 'أُعيد للعميل', rejected: 'رُفض', note: 'ملاحظة داخلية', client_note: 'رسالة للعميل',
  reopened: 'أُعيد فتحه', seed_refill: 'تحديث البنود', escalated: 'رُفع للمشرف العام', reclaimed: 'سُحب من العميل' };
var RET = ['بيانات غير مطابقة للمستندات — راجع البنود المحددة', 'مستند غير واضح أو ناقص — أعد رفعه', 'مستند منتهي الصلاحية — ارفع نسخة سارية', 'حقول مطلوبة ناقصة — أكملها ثم أعد الإرسال'];
var REJ = ['المستندات غير صحيحة أو لا تخص صاحب الملف', 'صاحب الملف غير مؤهل للخدمة', 'طلب مكرر لحساب آخر'];
var RCL = ['البنود المتبقية يطابقها الفريق', 'صحّح صاحب الملف ولم يُعِد الإرسال', 'تأخر صاحب الملف في الاستكمال', 'طلب صاحب الملف المساعدة'];
var UPJ = ['البيانات لا تطابق المستندات', 'المستند المرفق غير واضح', 'التعديل غير مسموح بعد الاعتماد'];
var CLOSE = { idle: 'خمول', silent: 'انقطاع الاتصال', superseded: 'دخول من جهاز آخر', location: 'تعذّر تحديد الموقع', vpn: 'شبكة خاصة', logout: 'تسجيل خروج', expired: 'انتهاء المدة', revoked: 'إنهاء من الإدارة' };
var STG = { manual: 'يدوي', '1h': 'بعد ساعة', '1d': 'بعد يوم', '3d': 'بعد 3 أيام', preview: 'معاينة' };
function whyList(it) { try { if (typeof X().why === 'function') return X().why(it); } catch (e) { void e; } return ['غير مطابق للمستند المرفوع', 'غير واضح أو ناقص', 'صيغة غير صحيحة']; }

/* ── التحميل ── */
function safe(p) { return p.then(function (j) { return j; }, function (e) { return { ok: false, _err: why(e) }; }); }
function load(force) {
  if (ST.loading) return; if (ST.D && !force && Date.now() - ST.D.at < 45000) return;
  ST.loading = true; ST.err = ''; if (!ST.D) draw();
  Promise.all([safe(rpc('admin_verification_list', { p: { status: 'all' } })), safe(rpc('admin_acct_drafts')), safe(rpc('admin_profile_update_requests', { p_status: 'all', p_limit: 50, p_offset: 0 })),
    safe(rpc('admin_launch_list_ex')), safe(rpc('admin_launch_settings')), ST.D && ST.D.staff ? Promise.resolve(ST.D.staff) : safe(rpc('staff_directory'))]).then(function (L) {
    var ver = (L[0] && L[0].rows) || [];
    ST.D = { at: Date.now(), ver: ver.filter(function (r) { return r.status !== 'draft'; }), verErr: L[0] && L[0]._err,
      drafts: (L[1] && L[1].rows) || [], dAuto: !!(L[1] && L[1].auto), dCan: !!(L[1] && L[1].can_toggle), dErr: L[1] && L[1]._err,
      upd: (L[2] && L[2].rows) || [], uErr: L[2] && L[2]._err,
      lnc: ((L[3] && L[3].rows) || []).filter(function (x) { return x.approved_at || x.launched; }), lErr: L[3] && L[3]._err,
      lset: (L[4] && L[4].settings) || { default_tier: 'plus', points: { plus: 500, premium: 500, elite: 500 }, film_on: true }, lCan: !!(L[4] && L[4].can),
      staff: Array.isArray(L[5]) ? L[5] : [] };
    ST.loading = false; draw(); missFill();
  }, function (e) { ST.loading = false; ST.err = why(e); draw(); });
}
/* الناقص لكل مسودة — يُطلب بالتوازي بعد ظهور القائمة (حسابه ثقيل) */
function missFill() {
  if (!ST.D) return; var Q = ST.D.drafts.filter(function (d) { return !ST.miss[d.user_id] && !ST.missQ[d.user_id]; });
  var n = 0, next = function () { var d = Q.shift(); if (!d) return; n++; ST.missQ[d.user_id] = 1;
    rpc('admin_acct_missing', { p_user: d.user_id }).then(function (j) { ST.miss[d.user_id] = (j && j.rows) || []; }, function () { ST.miss[d.user_id] = null; }).then(function () { delete ST.missQ[d.user_id]; if (ST.tab === 'new') draw(); next(); }); };
  for (var i = 0; i < 4; i++) next();
}
function refresh() { if (ST.D) ST.D.at = 0; load(true); }

/* ── شاشة التأكيد في الوسط بعد كل إجراء ── */
function done(title, sub, tone) { ST.toast = { t: title, s: sub || '', tone: tone || 'ok' }; draw(); clearTimeout(done.t); done.t = setTimeout(function () { ST.toast = null; draw(); }, 4200); }
async function act(key, fn, args, okT, okS, after) {
  if (ST.busy) return false; ST.busy = key; draw();
  try { var j = await rpc(fn, args); if (j && j.ok === false) throw new Error(j.error || 'failed');
    if (fn === 'admin_verification_assign' || fn === 'admin_verification_receive' || fn === 'admin_verification_escalate') { var ev = fn === 'admin_verification_assign' ? (args.p_user ? 'assigned' : '') : fn === 'admin_verification_receive' ? 'received' : 'escalated';
      if (ev && typeof A().post === 'function') A().post('/admin/api/notify/assigned', { id: args.p_id, ev: ev }).catch(function () { /* الإشعار لا يوقف الإجراء */ }); }
    ST.busy = ''; ST.modal = null; if (after) await after(j); done(okT, okS); return j;
  } catch (e) { ST.busy = ''; if (ST.modal) { ST.modal.err = why(e); draw(); } else done('لم يُنفَّذ', why(e), 'bad'); return false; }
}

/* ── الأجزاء المشتركة ── */
function avatar(name, tone) { return el('span', { class: 'ax-av is-' + (tone || 'teal'), 'aria-hidden': 'true' }, [String(name || '؟').trim().charAt(0) || '؟']); }
function pager(key, total, size, kids) {
  if (total <= size) return null; var p = ST.pg[key] || 1, pages = Math.ceil(total / size);
  return el('div', { class: 'ax-pager' }, [btn('السابق', { cls: 'is-sm', ic: 'caret-right', disabled: p <= 1, on: function () { ST.pg[key] = p - 1; draw(); } }), el('span', {}, ['صفحة ' + p + ' من ' + pages]),
    btn('التالي', { cls: 'is-sm', ic: 'caret-left', disabled: p >= pages, on: function () { ST.pg[key] = p + 1; draw(); } })]);
}
function slice(key, L) { var size = ST.f.size === 'all' ? 1e9 : Number(ST.f.size); var p = ST.pg[key] || 1; if ((p - 1) * size >= L.length) p = ST.pg[key] = 1; return { rows: L.slice((p - 1) * size, p * size), pager: pager(key, L.length, size) }; }
function group(key, title, tone, g, n, kids) {
  var open = !!ST.grp[key];
  return el('section', { class: 'ax-grp' + (open ? ' is-open' : ''), id: 'ax-g-' + key }, [
    el('button', { type: 'button', class: 'ax-grp-h', 'aria-expanded': open ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.grp[key] = !open; draw(); } }, [tile(g, tone, 'is-sm'), el('b', {}, [title]), el('span', { class: 'ax-cnt' }, [num(n)]), ic('caret-down', 18)]),
    open ? el('div', { class: 'ax-grp-b' }, kids) : null]);
}
function sel(val, opts, on, aria) { return el('select', { class: 'ax-sel', 'aria-label': aria || null, onchange: function (e) { on(e.target.value); } }, opts.map(function (o) { return el('option', { value: o[0], selected: String(o[0]) === String(val) ? true : null }, [o[1]]); })); }
function field(label, ctl) { return el('label', { class: 'ax-fld' }, [el('small', {}, [label]), ctl]); }
function kv(k, v) { return el('div', { class: 'ax-kv' }, [el('small', {}, [k]), el('b', {}, [v == null || v === '' ? '—' : v])]); }
function note(tone, t, s) { return el('div', { class: 'ax-note is-' + tone, role: tone === 'bad' ? 'alert' : null }, [ic(tone === 'ok' ? 'check-circle' : tone === 'bad' || tone === 'warn' ? 'warning' : 'info', 18), el('div', {}, [el('b', {}, [t]), s ? el('div', {}, [s]) : null])]); }
function empty(t, s, g) { return el('div', { class: 'ax-empty' }, [tile(g || 'check-circle', 'teal'), el('b', {}, [t]), s ? el('small', {}, [s]) : null]); }
function back(label) { return btn(label, { cls: 'is-ghost ax-back', ic: 'caret-right', on: function () { ST.view = ''; ST.id = ''; draw(); try { window.scrollTo({ top: 0 }); } catch (e) { void e; } } }); }
function steps(L, cur) { return el('ol', { class: 'ax-steps' }, L.map(function (s, i) { var c = i < cur ? 'is-done' : i === cur ? 'is-on' : ''; return el('li', { class: c }, [el('i', {}, [i < cur ? ic('check', 13) : String(i + 1)]), el('span', {}, [s])]); })); }

/* ════════ الرأس: يحتاج إجراءً الآن + التبويبات ════════ */
function counts() {
  var D = ST.D || { ver: [], drafts: [], upd: [], lnc: [] }, c = { submitted: 0, review: 0, escalated: 0, returned: 0 };
  D.ver.forEach(function (r) { var s = vst(r); if (c[s] != null) c[s]++; });
  c.lncW = D.lnc.filter(function (x) { return !x.launched; }).length; c.updW = D.upd.filter(function (u) { return u.status === 'pending'; }).length;
  c.verOpen = c.submitted + c.review + c.escalated + c.returned; c.drafts = D.drafts.length; return c;
}
function head() {
  var c = counts();
  var G = [['بانتظار الاستلام', c.submitted, 'clock', 'saffron', 'ver', 'submitted'], ['قيد المطابقة', c.review + c.escalated, 'seal-check', 'blue', 'ver', 'review'],
    ['أُعيدت للعميل', c.returned, 'arrows-clockwise', 'red', 'ver', 'returned'], ['بانتظار التدشين', c.lncW, 'rocket-launch', 'violet', 'lnc', 'wait']];
  var tabs = [['new', 'لم يُكملوا التسجيل', c.drafts, 'user-circle', 'navy'], ['ver', 'طلبات التوثيق', c.verOpen, 'seal-check', 'teal'], ['upd', 'تحديث الملف', c.updW, 'note-pencil', 'saffron'], ['lnc', 'التدشين', c.lncW, 'rocket-launch', 'violet']];
  return [
    el('div', { class: 'ax-top' }, [el('div', { class: 'ax-top-t' }, [el('b', {}, ['يحتاج إجراءً الآن']), el('small', {}, [ST.D ? 'آخر تحديث ' + rel(ST.D.at) : 'جارٍ التحميل…'])]),
      el('div', { class: 'ax-top-a' }, [btn('', { cls: 'is-ghost is-ic', ic: 'arrows-clockwise', aria: 'تحديث', title: 'تحديث', disabled: ST.loading, on: refresh }), btn('إعدادات القسم', { cls: 'is-ghost', ic: 'sliders-horizontal', aria: 'إعدادات القسم', on: function () { ST.modal = { k: 'settings' }; draw(); } })])]),
    el('div', { class: 'ax-sum' }, G.map(function (g) { return el('button', { type: 'button', class: 'ax-sum-i' + (g[1] ? ' is-hot' : ''), 'data-live-ok': '', onclick: function () { ST.view = ''; ST.grp[g[5]] = true; go(g[4]); setTimeout(function () { var x = document.getElementById('ax-g-' + g[5]); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); } },
      [tile(g[2], g[3], 'is-sm'), el('span', {}, [el('b', {}, [num(g[1])]), el('small', {}, [g[0]])])]); })),
    el('div', { class: 'ax-tabs', role: 'tablist' }, tabs.map(function (t) { var on = ST.tab === t[0]; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'ax-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { ST.view = ''; ST.id = ''; go(t[0]); } },
      [tile(t[3], t[4], 'is-sm'), el('span', { class: 'ax-tab-t' }, [t[1]]), el('span', { class: 'ax-cnt' + (t[2] ? ' is-on' : '') }, [num(t[2])])]); }))
  ];
}
function go(tab) { if (ST.tab === tab) { draw(); return; } ST.tab = tab; var k = KOF[tab]; try { if (A().go) A().go('other', k); else draw(); } catch (e) { draw(); } }
function toolbar(o) {
  var f = ST.f, staff = (ST.D && ST.D.staff) || [];
  var q = el('input', { class: 'ax-in', type: 'search', placeholder: o.ph || 'ابحث بالاسم أو رقم تيرا', value: f.q, 'aria-label': 'بحث', onkeydown: function (e) { if (e.key === 'Enter') { f.q = e.target.value; ST.pg = {}; draw(); } }, onsearch: function (e) { f.q = e.target.value; ST.pg = {}; draw(); } });
  return el('div', { class: 'ax-bar' }, [el('div', { class: 'ax-q' }, [ic('magnifying-glass', 16), q]),
    o.type ? sel(f.type, [['all', 'كل الأنواع'], ['new', 'جديد'], ['mig', 'منقول'], ['staff', 'موظف']], function (v) { f.type = v; ST.pg = {}; draw(); }, 'النوع') : null,
    o.asg ? sel(f.asg, [['all', 'كل المسؤولين'], ['none', 'غير مُسند'], ['me', 'مُسند إليّ']].concat(staff.map(function (s) { return [s.id, s.full_name]; })), function (v) { f.asg = v; ST.pg = {}; draw(); }, 'المسؤول') : null,
    sel(f.sort, [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا']], function (v) { f.sort = v; draw(); }, 'الترتيب'),
    sel(f.size, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']], function (v) { f.size = v; ST.pg = {}; draw(); }, 'عدد المعروض')]);
}
function hit(s) { var q = String(ST.f.q || '').trim().toLowerCase(); return !q || String(s || '').toLowerCase().indexOf(q) >= 0; }
function srt(L, k) { var m = ST.f.sort === 'old' ? 1 : -1; return L.slice().sort(function (a, b) { return String(a[k] || '').localeCompare(String(b[k] || '')) * m; }); }

/* ════════ التبويب 1: لم يُكملوا التسجيل ════════ */
function tabNew() {
  var D = ST.D, L = D.drafts.filter(function (d) { return hit([d.name, d.tera_id].join(' ')); });
  if (D.dErr) return [note('bad', 'تعذّر جلب الحسابات', D.dErr)];
  var mk = function (d) {
    var M = ST.miss[d.user_id], blocks = M ? Object.keys(M.reduce(function (o, m) { o[m.block] = 1; return o; }, {})) : null;
    return el('article', { class: 'ax-card is-click', tabindex: '0', onclick: function () { ST.view = 'draft'; ST.id = d.user_id; draw(); }, onkeydown: function (e) { if (e.key === 'Enter') e.currentTarget.click(); } }, [
      el('div', { class: 'ax-card-h' }, [avatar(d.name, d.migrated ? 'violet' : 'navy'), el('div', { class: 'ax-card-n' }, [el('b', {}, [d.name]), el('small', {}, ['سجّل ' + rel(d.created_at), d.tera_id ? ' · ' : '', d.tera_id ? ltr(d.tera_id) : ''])]),
        chip(M === undefined ? 'جارٍ حساب الناقص…' : M === null ? '—' : M.length ? M.length + ' ' + (M.length >= 3 && M.length <= 10 ? 'حقول ناقصة' : 'حقلًا ناقصًا') : 'مكتمل — لم يُرسل', M && M.length ? 'amber' : 'teal')]),
      blocks && blocks.length ? el('div', { class: 'ax-tags' }, blocks.map(function (b) { return el('span', { class: 'ax-tag' }, [ic((BLK[b] || [])[1] || 'list-checks', 13), (BLK[b] || [b])[0]]); })) : null,
      el('div', { class: 'ax-card-f' }, [el('span', { class: 'ax-meta' }, [ic('clock', 14), d.last_seen ? 'آخر دخول ' + rel(d.last_seen) : 'لم يدخل بعد']),
        el('span', { class: 'ax-meta' + (d.reminders ? ' is-ok' : ' is-warn') }, [ic('paper-plane-tilt', 14), d.reminders ? num(d.reminders) + ' تذكير مُرسل' : 'لم يُذكَّر بعد']),
        d.migrated ? null : btn('طلب إكمال الملف', { cls: 'is-sm is-pri', ic: 'paper-plane-tilt', stop: true, on: function () { ST.modal = { k: 'remind', d: d }; draw(); } })])]);
  };
  var out = [toolbar({ ph: 'ابحث بالاسم أو رقم تيرا' }), autoBox()];
  [['dnew', 'عملاء جدد — لم يُرسلوا الملف', false, 'user-circle', 'navy'], ['dmig', 'منقولون من النظام السابق — لم يؤكّدوا بياناتهم', true, 'stack', 'violet']].forEach(function (g) {
    var G = srt(L.filter(function (d) { return !!d.migrated === g[2]; }), 'created_at'), S = slice(g[0], G);
    out.push(group(g[0], g[1], g[4], g[3], G.length, G.length ? [el('div', { class: 'ax-cards' }, S.rows.map(mk)), S.pager] : [empty('لا حسابات هنا', null)]));
  });
  return out;
}
function autoBox() {
  var D = ST.D; return el('div', { class: 'ax-strip' }, [ic('bell-ringing', 18), el('span', {}, ['التذكير الآلي لإكمال الملف: ', el('b', {}, [D.dAuto ? 'مفعّل' : 'موقوف']), ' — بعد ساعة، ثم بعد يوم، ثم بعد 3 أيام، من 9 صباحًا إلى 9 مساءً، ويتوقف فور إرسال الملف.']),
    D.dCan ? btn('تغييره', { cls: 'is-sm is-ghost', on: function () { ST.modal = { k: 'settings' }; draw(); } }) : null]);
}
function pageDraft(uid) {
  var d = (ST.D.drafts || []).filter(function (x) { return x.user_id === uid; })[0];
  if (!d) return [back('لم يُكملوا التسجيل'), empty('أرسل العميل ملفه أو لم يعد في القائمة', 'حدّث الصفحة لترى حالته الآن.', 'info')];
  var M = ST.miss[uid]; if (M === undefined && !ST.missQ[uid]) missFill();
  var by = {}; (M || []).forEach(function (m) { (by[m.block] = by[m.block] || []).push(m.label); });
  var log = Array.isArray(d.log) ? d.log : [];
  return [back('لم يُكملوا التسجيل'),
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(d.name, d.migrated ? 'violet' : 'navy'), el('div', { class: 'ax-card-n' }, [el('b', { class: 'ax-h1' }, [d.name]), el('small', {}, [d.tera_id ? ltr(d.tera_id) : '—', ' · سجّل ', day(d.created_at)])]),
      chip(d.migrated ? 'منقول' : 'جديد', d.migrated ? 'violet' : 'teal')]),
      el('div', { class: 'ax-kvs' }, [kv('آخر دخول', d.last_seen ? rel(d.last_seen) : 'لم يدخل بعد'), kv('الجلسات', num(d.sessions) + (d.last_close ? ' · آخر إغلاق: ' + (CLOSE[d.last_close] || 'أُغلقت') : '')),
        kv('الناقص', M === undefined ? 'جارٍ الحساب…' : M && M.length ? M.length + (M.length >= 3 && M.length <= 10 ? ' حقول' : ' حقلًا') : 'لا نواقص'), kv('التذكيرات', num(d.reminders) + ' مرسلة' + (d.last_remind ? ' · آخرها ' + rel(d.last_remind) : ''))]),
      steps(['التسجيل', 'إكمال الملف', 'الإرسال للتوثيق', 'المراجعة', 'التدشين'], M && !M.length ? 2 : 1),
      el('div', { class: 'ax-now' }, [el('span', { class: 'ax-now-t' }, [ic('info', 16), M && !M.length ? 'التالي: يرسل العميل ملفه للتوثيق' : 'التالي: يكمل العميل الناقص ثم يرسل ملفه']),
        d.migrated ? el('small', {}, ['عميل منقول — يصله تحديث البيانات من «العملاء المنقولون».']) : btn('طلب إكمال الملف', { cls: 'is-pri', ic: 'paper-plane-tilt', on: function () { ST.modal = { k: 'remind', d: d }; draw(); } }),
        btn('فتح ملف العميل', { cls: 'is-ghost', ic: 'identification-card', on: function () { if (A().clientFile) A().clientFile(uid); } })])]),
    el('h3', { class: 'ax-h3' }, ['حالة الأقسام']),
    el('div', { class: 'ax-secs' }, Object.keys(BLK).map(function (b) { var miss = by[b] || [];
      return el('div', { class: 'ax-sec' + (M === undefined ? '' : miss.length ? ' is-warn' : ' is-ok') }, [el('div', { class: 'ax-sec-h' }, [ic(BLK[b][1], 18), el('b', {}, [BLK[b][0]]), chip(M === undefined ? '…' : miss.length ? miss.length + ' ناقص' : 'مكتمل', M === undefined ? 'grey' : miss.length ? 'amber' : 'green')]),
        miss.length ? el('small', {}, [miss.join('، ')]) : null]); })),
    el('h3', { class: 'ax-h3' }, ['سجل التذكيرات']),
    log.length ? el('ul', { class: 'ax-tl' }, log.map(function (g) { var ok = g.result === 'queued'; return el('li', { class: ok ? 'is-ok' : 'is-bad' }, [el('b', {}, [STG[g.stage] || g.stage || 'تذكير', ok ? ' — أُرسل' : ' — تعذّر: ' + (ERR[String(g.result || '').replace(/^failed:/, '')] || 'خطأ')]), el('small', {}, [at(g.at)])]); }))
      : empty('لم يُرسل له تذكير بعد', null, 'paper-plane-tilt')];
}

/* ════════ التبويب 2: طلبات التوثيق ════════ */
function verCard(r) {
  var s = vst(r), S = VST[s] || [s, 'grey'], T = typeOf(r), tot = Number(r.total) || 0, m = Number(r.match) || 0, x = Number(r.mismatch) || 0, rv = m + x, closed = s === 'approved' || s === 'rejected';
  var cur = s === 'submitted' ? 1 : s === 'review' || s === 'escalated' ? (tot && rv >= tot ? 3 : 2) : s === 'returned' ? 3 : s === 'approved' ? (lncOf(r.user_id) && lncOf(r.user_id).launched ? 5 : 4) : 4;
  var nx = s === 'submitted' ? 'التالي: استلام الطلب' : s === 'review' ? (tot - rv > 0 ? 'التالي: مطابقة ' + (tot - rv) + ' ' + (tot - rv >= 3 && tot - rv <= 10 ? 'بنود متبقية' : 'بندًا متبقيًا') : 'التالي: القرار أو الرفع للمشرف العام')
    : s === 'escalated' ? 'التالي: قرار المشرف العام' : s === 'returned' ? 'بانتظار تصحيح العميل — ' + x + ' غير مطابق' : s === 'rejected' ? 'أُغلق الطلب' : (lncOf(r.user_id) && lncOf(r.user_id).launched ? 'اكتمل — الحساب مدشّن' : 'التالي: تدشين الحساب');
  return el('article', { class: 'ax-card is-click', tabindex: '0', onclick: function () { openReq(r.id); }, onkeydown: function (e) { if (e.key === 'Enter') e.currentTarget.click(); } }, [
    el('div', { class: 'ax-card-h' }, [avatar(r.name, T[1]), el('div', { class: 'ax-card-n' }, [el('b', {}, [r.name || '—']), el('small', {}, ['أُرسل ' + rel(r.submitted_at), r.resubmitted ? ' · أُعيد إرساله' : ''])]), chip(T[0], T[1]), chip(S[0], S[1])]),
    el('div', { class: 'ax-prog' }, [el('div', { class: 'ax-bar2', role: 'img', 'aria-label': m + ' مطابق و' + x + ' غير مطابق من ' + tot }, [el('i', { class: 'm', style: 'width:' + (tot ? Math.round(m / tot * 100) : 0) + '%' }), el('i', { class: 'x', style: 'width:' + (tot ? Math.round(x / tot * 100) : 0) + '%' })]),
      el('small', {}, [ltr(rv + ' / ' + tot), x ? el('span', { class: 'ax-bad' }, [' · ' + x + ' غير مطابق']) : null])]),
    steps(['التقديم', 'الاستلام', 'المطابقة', 'القرار', 'التدشين'], cur),
    el('div', { class: 'ax-card-f' }, [el('span', { class: 'ax-next' }, [ic('arrow-left', 14), nx]),
      el('span', { class: 'ax-meta' + (closed || r.assigned_to_name ? '' : ' is-warn') }, [ic('user-circle', 14), closed ? 'أنجزه: ' + (r.assigned_to_name || '—') : r.assigned_to_name ? 'مُسند إلى ' + r.assigned_to_name : 'غير مُسند']),
      !closed && s !== 'returned' ? btn(r.assigned_to ? 'تغيير' : 'إسناد', { cls: 'is-sm is-ghost', ic: 'users', stop: true, on: function () { ST.modal = { k: 'assign', r: r, v: r.assigned_to || '' }; draw(); } }) : null])]);
}
function lncOf(uid) { return ((ST.D && ST.D.lnc) || []).filter(function (x) { return x.user_id === uid; })[0] || null; }
function tabVer() {
  var D = ST.D, f = ST.f, me = meId();
  if (D.verErr) return [note('bad', 'تعذّر جلب طلبات التوثيق', D.verErr)];
  var L = D.ver.filter(function (r) { var t = r.role === 'staff' ? 'staff' : r.migrated ? 'mig' : 'new';
    return (f.type === 'all' || f.type === t) && (f.asg === 'all' || (f.asg === 'none' ? !r.assigned_to : f.asg === 'me' ? r.assigned_to === me : r.assigned_to === f.asg)) && hit([r.name, r.tera_id].join(' ')); });
  L = srt(L, 'submitted_at');
  var defs = [['submitted', 'clock', 'saffron'], ['review', 'seal-check', 'blue'], ['escalated', 'crown-simple', 'violet'], ['returned', 'arrows-clockwise', 'red'], ['approved', 'check-circle', 'green'], ['rejected', 'x-circle', 'slate']];
  var cnt = function (k) { return L.filter(function (r) { return vst(r) === k; }).length; };
  var out = [toolbar({ type: true, asg: true }),
    el('div', { class: 'ax-chips' }, [['الكل', L.length]].concat(defs.map(function (d) { return [VST[d[0]][0], cnt(d[0]), d[0]]; })).map(function (c) {
      return el('button', { type: 'button', class: 'ax-pill' + (c[2] && ST.grp[c[2]] ? ' is-on' : ''), 'data-live-ok': '', disabled: c[2] && !c[1] ? true : null, onclick: function () { if (!c[2]) return; ST.grp[c[2]] = true; draw(); var x = document.getElementById('ax-g-' + c[2]); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, [c[0], el('b', {}, [num(c[1])])]); }))];
  defs.forEach(function (d) { var G = L.filter(function (r) { return vst(r) === d[0]; }); if (!G.length) return; var S = slice('v' + d[0], G);
    out.push(group(d[0], VST[d[0]][0], d[2], d[1], G.length, [el('div', { class: 'ax-cards' }, S.rows.map(verCard)), S.pager])); });
  if (!L.length) out.push(empty('لا طلبات توثيق هنا', 'جرّب تغيير التصفية أو البحث.', 'seal-check'));
  return out;
}

/* ── صفحة طلب التوثيق ── */
function openReq(id) { ST.view = 'req'; ST.id = id; var Q = ST.rq[id] || (ST.rq[id] = { V: null, F: null, tab: 'match', idx: -1, box: '', txt: '', pick: '', msgK: 'client', err: '' }); Q.V = null; draw(); loadReq(id); try { window.scrollTo({ top: 0 }); } catch (e) { void e; } }
function loadReq(id) {
  var Q = ST.rq[id]; return Promise.all([rpc('verification_view', { p_id: id, p_detail: true }), rpc('admin_verification_flow', { p_id: id }).catch(function () { return null; })]).then(function (L) {
    Q.V = L[0]; Q.F = L[1] && L[1].ok !== false ? L[1] : null; Q.err = '';
    if (Q.idx < 0 || !itemsOf(Q.V)[Q.idx]) { var I = itemsOf(Q.V), p = I.findIndex(function (x) { return !x.it.verdict; }); Q.idx = p < 0 ? 0 : p; }
    if (ST.view === 'req' && ST.id === id) draw();
  }, function (e) { Q.err = why(e); if (ST.id === id) draw(); });
}
function itemsOf(V) { var out = []; ((V && V.blocks) || []).forEach(function (b) { (b.items || []).forEach(function (it) { out.push({ b: b, it: it }); }); }); return out; }
function valOf(it) { var v = it.value_ar != null && it.value_ar !== '' ? it.value_ar : it.value; return v == null ? '' : String(v); }
function isFile(it) { return it.kind === 'file' || !!it.doc_id; }
function viewDoc(it) { if (typeof X().doc === 'function') X().doc(it); else done('لم يُفتح المرفق', 'حدّث الصفحة ثم حاول مرة أخرى.', 'bad'); }
async function reqAct(id, fn, args, okT, okS, close) {
  var j = await act('req', fn, args, okT, okS, async function () { if (ST.D) ST.D.at = 0; if (close) { ST.view = ''; ST.id = ''; load(true); } else { await loadReq(id); load(true); } });
  return j;
}
function pageReq(id) {
  var Q = ST.rq[id] || {}, V = Q.V, F = Q.F, r = (ST.D.ver || []).filter(function (x) { return x.id === id; })[0] || {};
  if (Q.err) return [back('طلبات التوثيق'), note('bad', 'تعذّر فتح الطلب', Q.err)];
  if (!V) return [back('طلبات التوثيق'), el('div', { class: 'ax-wait' }, ['جارٍ فتح الطلب…'])];
  var s = vst({ status: V.status, escalated_at: F && F.escalated_at }), S = VST[s] || [V.status, 'grey'], T = typeOf({ role: V.role, migrated: r.migrated });
  var I = itemsOf(V), nM = I.filter(function (x) { return x.it.verdict === 'match'; }).length, nX = I.filter(function (x) { return x.it.verdict === 'mismatch'; }).length, nP = I.length - nM - nX;
  var canRev = V.can_review !== false, inRev = s === 'review' || s === 'escalated', canDec = !F || !!F.can_decide, ln = lncOf(V.user_id);
  var cur = s === 'submitted' ? 1 : inRev ? (nP ? 2 : 3) : s === 'returned' ? 3 : s === 'approved' ? (ln && ln.launched ? 5 : 4) : 4;
  /* المطلوب الآن — إجراء رئيسي واحد */
  var now;
  if (s === 'submitted') now = canRev ? [el('span', { class: 'ax-now-t' }, [ic('clock', 16), 'استلم الطلب لتبدأ المطابقة']), btn(ST.busy ? 'جارٍ…' : 'استلام الطلب', { cls: 'is-pri', ic: 'check', disabled: !!ST.busy, on: function () { reqAct(id, 'admin_verification_receive', { p_id: id }, 'استُلم الطلب', 'ابدأ مطابقة البنود — أول بند مفتوح أمامك.'); } })] : [el('span', { class: 'ax-now-t' }, ['بانتظار الاستلام'])];
  else if (inRev && nP) now = [el('span', { class: 'ax-now-t' }, [ic('list-checks', 16), 'طابق ' + nP + ' ' + (nP >= 3 && nP <= 10 ? 'بنود متبقية' : 'بندًا متبقيًا') + ' — ثم يُفتح القرار'])];
  else if (inRev && canDec) now = [el('span', { class: 'ax-now-t' }, [ic('seal-check', 16), nX ? 'اكتملت المطابقة — ' + nX + ' غير مطابق' : 'اكتملت المطابقة — كل البنود مطابقة']), btn('اتخاذ القرار', { cls: 'is-pri', ic: 'seal-check', on: function () { ST.modal = { k: 'decide', id: id, mode: nX ? 'return' : 'approve', pick: {}, txt: '' }; draw(); } })];
  else if (inRev && F && F.escalated_at) now = [el('span', { class: 'ax-now-t' }, [ic('crown-simple', 16), 'رُفع للمشرف العام ' + rel(F.escalated_at) + ' — بانتظار قراره'])];
  else if (inRev) now = [el('span', { class: 'ax-now-t' }, [ic('seal-check', 16), nX ? 'اكتملت المطابقة — ' + nX + ' غير مطابق' : 'اكتملت المطابقة']),
    nX ? btn('إعادة للعميل', { cls: 'is-pri', ic: 'arrows-clockwise', on: function () { ST.modal = { k: 'decide', id: id, mode: 'return', pick: {}, txt: '', only: true }; draw(); } })
      : btn('الرفع للمشرف العام', { cls: 'is-pri', ic: 'crown-simple', on: function () { ST.modal = { k: 'escalate', id: id, rec: 'اعتماد الملف', txt: '' }; draw(); } })];
  else if (s === 'returned') now = [el('span', { class: 'ax-now-t' }, [ic('arrows-clockwise', 16), 'بانتظار تصحيح العميل وإعادة الإرسال']), canRev ? btn('سحب الطلب من العميل', { cls: 'is-ghost', on: function () { ST.modal = { k: 'reclaim', id: id, pick: '', txt: '' }; draw(); } }) : null];
  else if (s === 'approved') now = ln && ln.launched ? [el('span', { class: 'ax-now-t' }, [ic('check-circle', 16), 'اكتمل — الحساب مدشّن ' + day(ln.launched_at)])] : [el('span', { class: 'ax-now-t' }, [ic('rocket-launch', 16), 'اعتُمد الملف — التالي تدشين الحساب']), ln ? btn('تدشين الحساب', { cls: 'is-pri', ic: 'rocket-launch', on: function () { openLaunch(ln); } }) : null];
  else now = [el('span', { class: 'ax-now-t' }, [ic('x-circle', 16), 'أُغلق الطلب بالرفض'])];
  var tabs = [['match', 'المطابقة', nP], ['docs', 'المستندات', I.filter(function (x) { return isFile(x.it); }).length], ['msg', 'المراسلات', (V.events || []).filter(function (e) { return e.kind === 'note' || e.kind === 'client_note'; }).length], ['log', 'السجل', (V.events || []).length]];
  return [back('طلبات التوثيق'),
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(V.name, T[1]), el('div', { class: 'ax-card-n' }, [el('b', { class: 'ax-h1' }, [V.name || '—']), el('small', {}, [r.tera_id ? ltr(r.tera_id) : (V.job_title || '')])]), chip(T[0], T[1]), chip(S[0], S[1])]),
      el('div', { class: 'ax-kvs' }, [kv('أُرسل', at(V.submitted_at)), kv('استُلم', at(V.received_at)), kv('المسؤول عن المراجعة', V.assigned_to_name || 'غير مُسند'), kv('التقدم', nM + ' مطابق · ' + nX + ' غير مطابق · ' + nP + ' بانتظار')]),
      steps(['التقديم', 'الاستلام', 'المطابقة', 'القرار', 'التدشين'], cur),
      V.decision_note && !inRev ? note('info', 'ملاحظة القرار', String(V.decision_note)) : null,
      el('div', { class: 'ax-now' }, [el('small', { class: 'ax-now-k' }, ['المطلوب الآن'])].concat(now))]),
    el('div', { class: 'ax-stabs', role: 'tablist' }, tabs.map(function (t) { var on = Q.tab === t[0]; return el('button', { type: 'button', role: 'tab', class: 'ax-stab' + (on ? ' is-on' : ''), 'aria-selected': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { Q.tab = t[0]; Q.box = ''; draw(); } }, [t[1], t[2] ? el('span', { class: 'ax-cnt' + (on ? ' is-on' : '') }, [num(t[2])]) : null]); })),
    Q.tab === 'match' ? reqMatch(id, Q, V, I, canRev && inRev) : Q.tab === 'docs' ? reqDocs(I) : Q.tab === 'msg' ? reqMsg(id, Q, V, canRev) : reqLog(V)];
}
function reqMatch(id, Q, V, I, canAct) {
  if (!I.length) return empty('لا بنود في هذا الطلب', null, 'list-checks');
  var x = I[Q.idx] || I[0], it = x.it, b = x.b, bi = I.filter(function (y) { return y.b.block === b.block; }), pos = bi.indexOf(x) + 1;
  var pendB = bi.filter(function (y) { return !y.it.verdict; });
  var goI = function (k) { Q.idx = k; Q.box = ''; Q.txt = ''; Q.pick = ''; draw(); };
  var nextPend = function () { var k = I.findIndex(function (y, j) { return j > Q.idx && !y.it.verdict; }); if (k < 0) k = I.findIndex(function (y) { return !y.it.verdict; }); return k; };
  var rail = el('nav', { class: 'ax-rail', 'aria-label': 'أقسام الطلب' }, (V.blocks || []).filter(function (bb) { return (bb.items || []).length; }).map(function (bb) {
    var its = bb.items, m = its.filter(function (i) { return i.verdict === 'match'; }).length, on = bb.block === b.block;
    return el('div', { class: 'ax-rail-i' + (on ? ' is-on' : '') }, [el('button', { type: 'button', class: 'ax-rail-h', 'data-live-ok': '', onclick: function () { var k = I.findIndex(function (y) { return y.b.block === bb.block && !y.it.verdict; }); goI(k < 0 ? I.findIndex(function (y) { return y.b.block === bb.block; }) : k); } },
      [ic((BLK[bb.block] || [])[1] || 'list-checks', 16), el('b', {}, [bb.title || (BLK[bb.block] || [bb.block])[0]]), el('small', {}, [ltr(m + '/' + its.length)])]),
      el('div', { class: 'ax-dots' }, its.map(function (i) { var k = I.findIndex(function (y) { return y.it.id === i.id; }); return el('button', { type: 'button', class: 'ax-dot is-' + (i.verdict || 'pend') + (k === Q.idx ? ' is-cur' : ''), title: i.label, 'aria-label': i.label, 'data-live-ok': '', onclick: function () { goI(k); } }); }))]);
  }));
  var notes = (V.events || []).filter(function (e) { return e.kind === 'note' && e.field_key === it.field_key && e.block === b.block; });
  var val = valOf(it), box = null;
  if (canAct && Q.box === 'why') {
    var L = whyList(it).concat(['أخرى']);
    box = el('div', { class: 'ax-box' }, [el('small', {}, ['سبب عدم المطابقة — يظهر للعميل عند الإعادة']), el('div', { class: 'ax-opts' }, L.map(function (t) { return el('button', { type: 'button', class: 'ax-opt' + (Q.pick === t ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { Q.pick = t; draw(); } }, [t]); })),
      Q.pick === 'أخرى' ? el('textarea', { class: 'ax-in', rows: '2', placeholder: 'اكتب السبب', 'aria-label': 'سبب آخر', oninput: function (e) { Q.txt = e.target.value; } }, [Q.txt || '']) : null,
      Q.err ? note('bad', Q.err) : null,
      el('div', { class: 'ax-acts' }, [btn('تأكيد: غير مطابق', { cls: 'is-danger', disabled: !!ST.busy, on: function () { var w = Q.pick === 'أخرى' ? String(Q.txt || '').trim() : Q.pick; if (!w) { Q.err = 'اختر سببًا أو اكتبه.'; draw(); return; } Q.err = '';
        itemDo(id, Q, 'admin_verification_item_decide', { p_item: it.id, p_verdict: 'mismatch', p_reason: w }, nextPend); } }), btn('إلغاء', { cls: 'is-ghost', on: function () { Q.box = ''; Q.err = ''; draw(); } })])]);
  } else if (canAct && Q.box === 'edit') {
    var E = Q.ed;
    box = el('div', { class: 'ax-box' }, !E ? ['جارٍ تحميل الحقل…'] : E.why ? [note('warn', 'لا يُعدَّل هذا البند من هنا', E.why), btn('إغلاق', { cls: 'is-ghost', on: function () { Q.box = ''; draw(); } })] : [
      field('القيمة الصحيحة — تُحفظ في ملف العميل ويُطابَق البند', E.opts.length ? sel(E.val, [['', '— اختر —']].concat(E.opts), function (v) { E.val = v; })
        : el('input', { class: 'ax-in', type: E.kind === 'date' ? 'date' : 'text', dir: 'auto', value: E.val || '', oninput: function (e) { E.val = e.target.value; } })),
      field('سبب التعديل — يُسجَّل باسمك', el('input', { class: 'ax-in', type: 'text', value: E.r || '', placeholder: 'مثال: حسب صورة الهوية', oninput: function (e) { E.r = e.target.value; } })),
      Q.err ? note('bad', Q.err) : null,
      el('div', { class: 'ax-acts' }, [btn('حفظ القيمة ومطابقة البند', { cls: 'is-pri', disabled: !!ST.busy, on: function () { if (!String(E.val || '').trim() || !String(E.r || '').trim()) { Q.err = 'أدخل القيمة والسبب.'; draw(); return; } Q.err = '';
        itemDo(id, Q, 'admin_verification_item_edit', { p_item: it.id, p_value: String(E.val).trim(), p_reason: String(E.r).trim() }, nextPend, 'حُفظت القيمة الصحيحة'); } }), btn('إلغاء', { cls: 'is-ghost', on: function () { Q.box = ''; Q.err = ''; draw(); } })])]);
  } else if (canAct && Q.box === 'note') {
    box = el('div', { class: 'ax-box' }, [el('textarea', { class: 'ax-in', rows: '2', placeholder: 'ملاحظة داخلية على هذا البند — لا تظهر للعميل', 'aria-label': 'ملاحظة داخلية', oninput: function (e) { Q.txt = e.target.value; } }, [Q.txt || '']), Q.err ? note('bad', Q.err) : null,
      el('div', { class: 'ax-acts' }, [btn('حفظ الملاحظة', { cls: 'is-pri', disabled: !!ST.busy, on: function () { var t = String(Q.txt || '').trim(); if (!t) { Q.err = 'اكتب الملاحظة أولًا.'; draw(); return; } Q.err = '';
        itemDo(id, Q, 'admin_verification_item_note', { p_item: it.id, p_body: t }, null, 'حُفظت الملاحظة'); } }), btn('إلغاء', { cls: 'is-ghost', on: function () { Q.box = ''; Q.err = ''; draw(); } })])]);
  }
  var card = el('section', { class: 'ax-item is-' + (it.verdict || 'pend') }, [
    el('div', { class: 'ax-item-k' }, [ic((BLK[b.block] || [])[1] || 'list-checks', 16), (b.title || b.block) + ' · البند ' + pos + ' من ' + bi.length, it.verdict ? chip(it.verdict === 'match' ? 'مطابق' : 'غير مطابق', it.verdict === 'match' ? 'green' : 'red') : chip('بانتظار المطابقة', 'amber')]),
    el('small', { class: 'ax-item-l' }, [it.label || it.field_key, it.required ? ' · مطلوب' : '']),
    isFile(it) ? el('div', { class: 'ax-file' }, [tile('files', 'blue', 'is-sm'), el('div', {}, [el('b', { dir: 'auto' }, [val || 'مرفق']), el('small', {}, [it.doc_id ? 'مرفق مرفوع' : 'لا ملف مرتبط'])]), btn('عرض المرفق', { cls: 'is-pri', ic: 'file-text', disabled: !it.doc_id, on: function () { viewDoc(it); } })])
      : el('div', { class: 'ax-item-v', dir: 'auto' }, [val || '—']),
    it.value_off ? note('warn', 'القيمة ليست من خيارات الحقل', 'صحّحها بـ«تصحيح القيمة».') : null,
    it.prev_value ? el('div', { class: 'ax-line' }, [el('small', {}, ['القيمة السابقة: ']), el('span', { dir: 'auto' }, [String(it.prev_value)])]) : null,
    it.client_note ? el('div', { class: 'ax-line is-c' }, [el('small', {}, ['ملاحظة العميل: ']), String(it.client_note)]) : null,
    it.reason ? el('div', { class: 'ax-line is-bad' }, [el('small', {}, [it.verdict === 'mismatch' ? 'السبب: ' : 'السبب السابق: ']), String(it.reason)]) : null,
    notes.length ? el('div', { class: 'ax-notes' }, notes.map(function (n) { return el('div', { class: 'ax-line' }, [el('small', {}, [(n.actor || '—') + ' · ' + rel(n.at) + ': ']), String(n.body || '')]); })) : null,
    box,
    canAct && !Q.box ? el('div', { class: 'ax-verd' }, [btn('مطابق', { cls: 'is-ok is-lg', ic: 'check-circle', disabled: !!ST.busy || it.verdict === 'match', on: function () { itemDo(id, Q, 'admin_verification_item_decide', { p_item: it.id, p_verdict: 'match', p_reason: null }, nextPend); } }),
      btn('غير مطابق', { cls: 'is-danger is-lg', ic: 'x-circle', disabled: !!ST.busy, on: function () { Q.box = 'why'; Q.pick = ''; Q.txt = ''; Q.err = ''; draw(); } })]) : null,
    canAct && !Q.box ? el('div', { class: 'ax-acts is-sec' }, [
      isFile(it) ? null : btn('تصحيح القيمة', { cls: 'is-sm is-ghost', ic: 'pencil-simple', on: function () { Q.box = 'edit'; Q.ed = null; Q.err = ''; draw(); rpc('admin_verification_item_options', { p_item: it.id }).then(function (j) { Q.ed = j.editable === false ? { why: ERR[j.why] || j.why || 'غير قابل للتعديل' } : { kind: j.kind, val: j.value || '', r: '', opts: (j.options || []).map(function (o) { return typeof o === 'object' ? [o.value != null ? o.value : o.key, o.label || o.value] : [o, o]; }) }; draw(); }, function (e) { Q.ed = { why: why(e) }; draw(); }); } }),
      btn('ملاحظة داخلية', { cls: 'is-sm is-ghost', ic: 'note-pencil', on: function () { Q.box = 'note'; Q.txt = ''; Q.err = ''; draw(); } }),
      it.verdict ? btn('إلغاء الحكم', { cls: 'is-sm is-ghost', ic: 'arrows-clockwise', disabled: !!ST.busy, on: function () { itemDo(id, Q, 'admin_verification_reset', { p_id: id, p_block: null, p_item: it.id }, null, 'أُلغي الحكم — البند بانتظار المطابقة'); } }) : null,
      pendB.length > 1 ? btn('مطابقة المتبقي في القسم (' + pendB.length + ')', { cls: 'is-sm is-ghost', ic: 'list-checks', disabled: !!ST.busy, on: function () { matchRest(id, Q, pendB); } }) : null]) : null,
    !canAct && Q.tab === 'match' ? el('small', { class: 'ax-hint' }, [V.status === 'submitted' ? 'استلم الطلب لتظهر أزرار المطابقة.' : 'المطابقة مقفلة في هذه الحالة — للعرض فقط.']) : null,
    el('div', { class: 'ax-nav' }, [btn('السابق', { cls: 'is-ghost', ic: 'caret-right', disabled: Q.idx <= 0, on: function () { goI(Q.idx - 1); } }), el('small', {}, [ltr((Q.idx + 1) + ' / ' + I.length)]), btn('التالي', { cls: 'is-ghost', ic: 'caret-left', disabled: Q.idx >= I.length - 1, on: function () { goI(Q.idx + 1); } })])]);
  return el('div', { class: 'ax-match' }, [rail, card]);
}
async function itemDo(id, Q, fn, args, nextPend, okT) {
  if (ST.busy) return; ST.busy = 'it'; draw();
  try { var j = await rpc(fn, args); if (j && j.ok === false) throw new Error(j.error);
    await loadReq(id); ST.busy = ''; Q.box = ''; Q.txt = ''; Q.pick = '';
    if (nextPend) { var k = nextPend(); if (k >= 0) Q.idx = k; }
    if (ST.D) ST.D.at = 0; if (okT) done(okT, ''); else draw();
  } catch (e) { ST.busy = ''; Q.err = why(e); if (!Q.box) done('لم يُنفَّذ', why(e), 'bad'); else draw(); }
}
async function matchRest(id, Q, L) {
  if (ST.busy) return; ST.busy = 'it'; draw(); var n = 0, err = '';
  for (var i = 0; i < L.length; i++) { try { var j = await rpc('admin_verification_item_decide', { p_item: L[i].it.id, p_verdict: 'match', p_reason: null }); if (j && j.ok === false) throw new Error(j.error); n++; } catch (e) { err = why(e); break; } }
  await loadReq(id); ST.busy = ''; var k = itemsOf(Q.V).findIndex(function (y) { return !y.it.verdict; }); if (k >= 0) Q.idx = k;
  done(err ? 'طوبق ' + n + ' وتوقّف' : 'طوبق المتبقي في القسم', err || (n + ' ' + (n >= 3 && n <= 10 ? 'بنود' : 'بندًا') + ' مطابق'), err ? 'bad' : 'ok');
}
function reqDocs(I) {
  var F = I.filter(function (x) { return isFile(x.it); });
  if (!F.length) return empty('لا مستندات مرفقة', null, 'files');
  return el('div', { class: 'ax-docs' }, F.map(function (x) { var it = x.it;
    return el('div', { class: 'ax-doc' }, [tile('files', it.verdict === 'mismatch' ? 'red' : it.verdict === 'match' ? 'green' : 'blue', 'is-sm'), el('div', { class: 'ax-card-n' }, [el('b', {}, [it.label || it.field_key]), el('small', { dir: 'auto' }, [valOf(it) || '—'])]),
      chip(it.verdict === 'match' ? 'مطابق' : it.verdict === 'mismatch' ? 'غير مطابق' : 'بانتظار', it.verdict === 'match' ? 'green' : it.verdict === 'mismatch' ? 'red' : 'amber'),
      btn('عرض', { cls: 'is-sm', ic: 'file-text', disabled: !it.doc_id, on: function () { viewDoc(it); } })]); }));
}
function reqMsg(id, Q, V, canRev) {
  var E = (V.events || []).filter(function (e) { return (e.kind === 'note' || e.kind === 'client_note' || e.kind === 'returned' || e.kind === 'rejected') && e.body; }).slice().reverse();
  var k = Q.msgK || 'client';
  return el('div', { class: 'ax-msgs' }, [
    canRev ? el('div', { class: 'ax-box' }, [el('div', { class: 'ax-seg' }, [['client', 'رسالة للعميل'], ['note', 'ملاحظة داخلية']].map(function (o) { return el('button', { type: 'button', class: 'ax-seg-i' + (k === o[0] ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { Q.msgK = o[0]; draw(); } }, [o[1]]); })),
      el('small', { class: 'ax-hint' }, [k === 'client' ? 'تصل العميل في مركز إشعاراته دون إعادة الطلب.' : 'للفريق فقط — لا تظهر للعميل.']),
      el('textarea', { class: 'ax-in', rows: '3', 'aria-label': 'نص الرسالة', oninput: function (e) { Q.mtxt = e.target.value; } }, [Q.mtxt || '']),
      el('div', { class: 'ax-acts' }, [btn(k === 'client' ? 'إرسال للعميل' : 'حفظ الملاحظة', { cls: 'is-pri', ic: k === 'client' ? 'paper-plane-tilt' : 'note-pencil', disabled: !!ST.busy, on: function () { var t = String(Q.mtxt || '').trim(); if (!t) { done('اكتب النص أولًا', '', 'bad'); return; }
        reqAct(id, k === 'client' ? 'admin_verification_client_note' : 'admin_verification_note', { p_id: id, p_body: t }, k === 'client' ? 'أُرسلت الرسالة للعميل' : 'حُفظت الملاحظة', '').then(function (j) { if (j) { Q.mtxt = ''; draw(); } }); } })])]) : null,
    E.length ? el('ul', { class: 'ax-tl' }, E.map(function (e) { return el('li', { class: e.kind === 'note' ? '' : 'is-c' }, [el('b', {}, [(EVK[e.kind] || e.kind) + ' — ' + (e.actor || '—')]), el('div', { class: 'ax-pre' }, [String(e.body)]), el('small', {}, [at(e.at)])]); }))
      : empty('لا مراسلات بعد', null, 'chat-circle-dots')]);
}
function reqLog(V) {
  var E = (V.events || []).slice().reverse(); if (!E.length) return empty('لا سجل بعد', null, 'clock');
  return el('ul', { class: 'ax-tl' }, E.map(function (e) { return el('li', { class: /mismatch|returned|rejected/.test(e.kind) ? 'is-bad' : /match|approved/.test(e.kind) ? 'is-ok' : '' }, [
    el('b', {}, [(EVK[e.kind] || e.kind) + (e.actor ? ' — ' + e.actor : '')]), e.body ? el('div', { class: 'ax-pre' }, [String(e.body)]) : null, el('small', {}, [at(e.at), e.field_key ? ' · ' + ((BLK[e.block] || [e.block])[0] || '') : ''])]); }));
}

/* ════════ التبويب 3: تحديث الملف ════════ */
function tabUpd() {
  var D = ST.D; if (D.uErr) return [note('bad', 'تعذّر جلب طلبات التحديث', D.uErr)];
  var L = srt(D.upd.filter(function (u) { return hit(u.name); }), 'requested_at');
  var mk = function (u) { var ch = Array.isArray(u.changes) ? u.changes : [], pend = u.status === 'pending';
    return el('article', { class: 'ax-card is-click', tabindex: '0', onclick: function () { ST.view = 'upd'; ST.id = u.id; draw(); }, onkeydown: function (e) { if (e.key === 'Enter') e.currentTarget.click(); } }, [
      el('div', { class: 'ax-card-h' }, [avatar(u.name, 'saffron'), el('div', { class: 'ax-card-n' }, [el('b', {}, [u.name || '—']), el('small', {}, [(BLK[u.block] || [u.block || 'الملف'])[0] + ' · ' + rel(u.requested_at)])]),
        chip(pend ? 'بانتظار المراجعة' : u.status === 'approved' ? 'معتمد' : 'مرفوض', pend ? 'amber' : u.status === 'approved' ? 'green' : 'grey')]),
      el('div', { class: 'ax-tags' }, ch.slice(0, 4).map(function (c) { return el('span', { class: 'ax-tag' }, [c.label || c.key]); }).concat(ch.length > 4 ? [el('span', { class: 'ax-tag' }, ['+' + (ch.length - 4)])] : []).concat((u.files || []).length ? [el('span', { class: 'ax-tag' }, [ic('files', 13), (u.files || []).length + ' مرفق'])] : [])),
      el('div', { class: 'ax-card-f' }, [el('span', { class: 'ax-next' }, [ic('arrow-left', 14), pend ? (u.is_self ? 'طلبك أنت — يقرّره غيرك' : 'التالي: قرارك') : 'قُرّر ' + rel(u.decided_at)])])]); };
  var out = [toolbar({})];
  [['upend', 'بانتظار المراجعة', function (u) { return u.status === 'pending'; }, 'hourglass-medium', 'saffron'], ['udone', 'تم البتّ فيها', function (u) { return u.status !== 'pending'; }, 'check-circle', 'green']].forEach(function (g) {
    var G = L.filter(g[2]), S = slice(g[0], G); out.push(group(g[0], g[1], g[4], g[3], G.length, G.length ? [el('div', { class: 'ax-cards' }, S.rows.map(mk)), S.pager] : [empty('لا طلبات هنا', null)])); });
  return out;
}
function pageUpd(id) {
  var u = (ST.D.upd || []).filter(function (x) { return x.id === id; })[0];
  if (!u) return [back('تحديث الملف'), empty('الطلب غير موجود', null, 'info')];
  var ch = Array.isArray(u.changes) ? u.changes : [], pend = u.status === 'pending';
  var fv = function (v) { return v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? (v.name || v.label || 'مرفق') : String(v); };
  return [back('تحديث الملف'),
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(u.name, 'saffron'), el('div', { class: 'ax-card-n' }, [el('b', { class: 'ax-h1' }, [u.name || '—']), el('small', {}, [(BLK[u.block] || [u.block || 'الملف'])[0] + ' · طُلب ' + at(u.requested_at)])]),
      chip(pend ? 'بانتظار المراجعة' : u.status === 'approved' ? 'معتمد' : 'مرفوض', pend ? 'amber' : u.status === 'approved' ? 'green' : 'grey')]),
      steps(['طلب العميل', 'المراجعة', 'القرار'], pend ? 1 : 3),
      !pend ? note(u.status === 'approved' ? 'ok' : 'info', u.status === 'approved' ? 'اعتُمد التحديث ' + at(u.decided_at) : 'رُفض ' + at(u.decided_at), u.note || '') : null,
      pend ? el('div', { class: 'ax-now' }, [el('small', { class: 'ax-now-k' }, ['المطلوب الآن']), el('span', { class: 'ax-now-t' }, [ic('note-pencil', 16), u.is_self ? 'طلبك أنت — يقرّره غيرك' : 'قارن القيم ثم قرّر']),
        u.is_self ? null : btn('اتخاذ القرار', { cls: 'is-pri', ic: 'seal-check', on: function () { ST.modal = { k: 'upd', u: u, mode: 'approved', pick: '', txt: '' }; draw(); } })]) : null]),
    el('h3', { class: 'ax-h3' }, ['التعديلات المطلوبة']),
    ch.length ? el('div', { class: 'ax-cmp' }, [el('div', { class: 'ax-cmp-h' }, [el('span', {}, ['الحقل']), el('span', {}, ['الحالي']), el('span', {}, ['المطلوب'])])].concat(ch.map(function (c) {
      return el('div', { class: 'ax-cmp-r' }, [el('b', {}, [c.label || c.key]), el('span', { class: 'is-old', dir: 'auto' }, [fv(c.before)]), el('span', { class: 'is-new', dir: 'auto' }, [fv(c.after)])]); })))
      : empty('لا تفاصيل للتعديلات', null, 'info'),
    (u.files || []).length ? note('info', 'مرفقات مع الطلب', (u.files || []).length + ' مرفق — تظهر في ملف العميل بعد الاعتماد.') : null,
    btn('فتح ملف العميل', { cls: 'is-ghost', ic: 'identification-card', on: function () { if (A().clientFile) A().clientFile(u.user_id); } })];
}

/* ════════ التبويب 4: التدشين ════════ */
function tabLnc() {
  var D = ST.D; if (D.lErr) return [note('bad', 'تعذّر جلب حسابات التدشين', D.lErr)];
  var L = D.lnc.filter(function (x) { return hit([x.name, x.tera_id, x.card_no].join(' ')); });
  var W = srt(L.filter(function (x) { return !x.launched; }), 'approved_at'), Dn = srt(L.filter(function (x) { return x.launched; }), 'launched_at');
  var S1 = slice('lw', W), S2 = slice('ld', Dn), set = D.lset || {};
  return [toolbar({ ph: 'ابحث بالاسم أو رقم تيرا أو رقم العضوية' }),
    el('div', { class: 'ax-strip' }, [ic('crown-simple', 18), el('span', {}, ['الافتراضي: ', el('b', {}, [(TIER[set.default_tier] || TIER.plus)[0]]), ' · ', el('b', {}, [num(((set.points || {})[set.default_tier || 'plus']) || 500)]), ' نقطة · الفيلم ', el('b', {}, [set.film_on === false ? 'موقوف' : 'مفعّل'])]),
      btn('تغييره', { cls: 'is-sm is-ghost', on: function () { ST.modal = { k: 'settings' }; draw(); } })]),
    group('wait', 'بانتظار التدشين', 'violet', 'hourglass-medium', W.length, W.length ? [el('div', { class: 'ax-cards' }, S1.rows.map(function (x) {
      return el('article', { class: 'ax-card' }, [el('div', { class: 'ax-card-h' }, [avatar(x.name, 'violet'), el('div', { class: 'ax-card-n' }, [el('b', {}, [x.name || '—']), el('small', {}, ['اعتُمد ' + rel(x.approved_at), x.tera_id ? ' · ' : '', x.tera_id ? ltr(x.tera_id) : ''])]), chip('بانتظار التدشين', 'violet')]),
        el('div', { class: 'ax-card-f' }, [el('span', { class: 'ax-meta' }, [ic('seal-check', 14), 'طلب ', ltr(x.req_no || '—')]), btn('تدشين الحساب', { cls: 'is-sm is-pri', ic: 'rocket-launch', on: function () { openLaunch(x); } })])]); })), S1.pager] : [empty('لا حسابات بانتظار التدشين', null)]),
    group('done', 'الحسابات المدشّنة', 'teal', 'rocket-launch', Dn.length, Dn.length ? [el('div', { class: 'ax-rows' }, S2.rows.map(function (x) {
      return el('button', { type: 'button', class: 'ax-row', 'data-live-ok': '', onclick: function () { ST.view = 'lnc'; ST.id = x.user_id; draw(); } }, [avatar(x.name, 'teal'), el('b', {}, [x.name || '—']), el('span', {}, [(TIER[x.tier] || TIER.plus)[0]]), el('span', {}, [ltr(x.card_no || x.member_no || '—')]), el('small', {}, [day(x.launched_at)]), chip(x.launch_seen ? 'شاهد الفيلم' : 'لم يشاهده', x.launch_seen ? 'green' : 'amber'), ic('caret-left', 16)]); })), S2.pager] : [empty('لا حسابات مدشّنة بعد', null)])];
}
function pageLnc(uid) {
  var x = lncOf(uid); if (!x) return [back('التدشين'), empty('الحساب غير موجود', null, 'info')];
  return [back('التدشين'),
    el('section', { class: 'ax-hero' }, [el('div', { class: 'ax-hero-h' }, [avatar(x.name, 'teal'), el('div', { class: 'ax-card-n' }, [el('b', { class: 'ax-h1' }, [x.name || '—']), el('small', {}, [x.tera_id ? ltr(x.tera_id) : '—'])]), chip('مُدشَّن', 'green')]),
      memberCard(x.name, x.tier, x.card_no || x.member_no, x),
      el('div', { class: 'ax-kvs' }, [kv('رقم العضوية', ltr(x.card_no || x.member_no || '—')), kv('البطاقة', (TIER[x.tier] || TIER.plus)[0]), kv('نقاط التدشين', x.launch_points != null ? num(x.launch_points) + ' نقطة' : '—'),
        kv('دُشّن', at(x.launched_at)), kv('دشّنه', x.launched_by || '—'), kv('صالحة حتى', day(x.expires_at)), kv('شاهد العميل الفيلم', x.launch_seen ? 'نعم' : 'لم يشاهده بعد'), kv('طلب التوثيق', ltr(x.req_no || '—'))]),
      x.launch_note ? note('info', 'ملاحظة التدشين', x.launch_note) : null,
      el('div', { class: 'ax-acts' }, [btn('إعادة إرسال رسالة التدشين', { cls: 'is-ghost', ic: 'paper-plane-tilt', on: function () { ST.modal = { k: 'resend', x: x }; draw(); } }), btn('فتح ملف العميل', { cls: 'is-ghost', ic: 'identification-card', on: function () { if (A().clientFile) A().clientFile(uid); } })])])];
}
function memberCard(name, tier, no, x) { try { if (typeof X().card === 'function') { var c = X().card(name, tier, no, x); if (c) return el('div', { class: 'ax-mcard' }, [c]); } } catch (e) { void e; } return null; }
function openLaunch(x) { var set = (ST.D && ST.D.lset) || {}, t = set.default_tier || 'plus'; ST.modal = { k: 'launch', x: x, step: 1, tier: t, pts: String(((set.points || {})[t]) || 500), note: '', seen: false, ok: false, film: null }; draw(); filmLoad(); }
function filmLoad() {
  var M = ST.modal; if (!M || M.k !== 'launch') return; M.film = { busy: true }; draw();
  rpc('admin_launch_films').then(function (j) { if (ST.modal !== M) return; var L = ((j && j.rows) || []).filter(function (r) { return !r.test && M.x.tera_id && r.tera_id === M.x.tera_id; }); M.film = { row: L[0] || null }; draw();
    var st = L[0] && L[0].status; clearTimeout(M.poll); if (st === 'queued' || st === 'rendering') M.poll = setTimeout(function () { if (ST.modal === M) filmLoad(); }, 15000); }, function (e) { if (ST.modal === M) { M.film = { err: why(e) }; draw(); } });
}

/* ════════ النوافذ ════════ */
function modal() {
  var M = ST.modal; if (!M) return null;
  var close = function () { if (M.poll) clearTimeout(M.poll); ST.modal = null; draw(); };
  var body = M.k === 'assign' ? mAssign(M) : M.k === 'decide' ? mDecide(M) : M.k === 'escalate' ? mEscalate(M) : M.k === 'reclaim' ? mReclaim(M) : M.k === 'remind' ? mRemind(M) : M.k === 'settings' ? mSettings(M) : M.k === 'launch' ? mLaunch(M) : M.k === 'upd' ? mUpd(M) : M.k === 'resend' ? mResend(M) : null;
  if (!body) return null;
  return el('div', { class: 'ax-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': body.t, onclick: function (e) { if (e.target === e.currentTarget && !ST.busy) close(); } }, [
    el('div', { class: 'ax-md' }, [el('div', { class: 'ax-md-h' }, [tile(body.g, body.tone || 'teal', 'is-sm'), el('b', {}, [body.t]), btn('', { cls: 'is-ghost is-ic', ic: 'x', aria: 'إغلاق', disabled: !!ST.busy, on: close })]),
      el('div', { class: 'ax-md-b' }, body.b.concat([M.err ? note('bad', 'لم يُنفَّذ', M.err) : null])), body.f ? el('div', { class: 'ax-md-f' }, body.f) : null])]);
}
function opts(L, cur, on, multi) { return el('div', { class: 'ax-opts' }, L.map(function (t) { var o = multi ? !!cur[t] : cur === t; return el('button', { type: 'button', class: 'ax-opt' + (o ? ' is-on' : ''), 'aria-pressed': o ? 'true' : 'false', 'data-live-ok': '', onclick: function () { on(t); } }, [t]); })); }
function mAssign(M) {
  var r = M.r, staff = (ST.D.staff || []), me = meId();
  return { t: 'إسناد طلب ' + (r.name || ''), g: 'users', b: [el('small', { class: 'ax-hint' }, ['يصل الموظف إشعار بالإسناد، ويظهر الطلب في «مهامي».']),
    staff.length ? el('div', { class: 'ax-list' }, [['', 'غير مُسند']].concat(staff.map(function (s) { return [s.id, s.full_name + (s.employee_code ? ' · ' + s.employee_code : '') + (s.id === me ? ' (أنا)' : '')]; })).map(function (o) {
      return el('label', { class: 'ax-radio' + (M.v === o[0] ? ' is-on' : '') }, [el('input', { type: 'radio', name: 'ax-asg', checked: M.v === o[0], onchange: function () { M.v = o[0]; draw(); } }), el('span', {}, [o[1]])]); }))
      : note('info', 'لا تظهر قائمة الموظفين لصلاحيتك', 'يمكنك إسناده لنفسك.')],
    f: [btn(ST.busy ? 'جارٍ الإسناد…' : staff.length ? 'تأكيد الإسناد' : 'إسنادها لي', { cls: 'is-pri', ic: 'check', disabled: !!ST.busy || (staff.length && (M.v || '') === (r.assigned_to || '')), on: function () { var v = staff.length ? M.v : me;
      act('asg', 'admin_verification_assign', { p_id: r.id, p_user: v || null }, v ? 'أُسند الطلب' : 'أُلغي الإسناد', v ? 'إلى ' + ((staff.filter(function (s) { return s.id === v; })[0] || {}).full_name || 'الموظف') + ' — وصله إشعار.' : '', function () { load(true); }); } })] };
}
function mDecide(M) {
  var Q = ST.rq[M.id] || {}, I = itemsOf(Q.V), F = Q.F, canDec = !F || !!F.can_decide, X0 = I.filter(function (x) { return x.it.verdict === 'mismatch'; }), P0 = I.filter(function (x) { return !x.it.verdict; });
  var modes = canDec ? [['approve', 'اعتماد الملف'], ['return', 'إعادة للعميل'], ['reject', 'رفض']] : [['return', 'إعادة للعميل']];
  var b = [el('div', { class: 'ax-seg' }, modes.map(function (o) { return el('button', { type: 'button', class: 'ax-seg-i' + (M.mode === o[0] ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { M.mode = o[0]; M.pick = {}; M.txt = ''; M.err = ''; M.ask = false; draw(); } }, [o[1]]); }))];
  var f = [];
  if (M.mode === 'approve') {
    if (P0.length || X0.length) b.push(note('warn', 'لا يمكن الاعتماد بعد', (P0.length ? P0.length + ' بانتظار المطابقة' : '') + (P0.length && X0.length ? ' · ' : '') + (X0.length ? X0.length + ' غير مطابق — الأنسب «إعادة للعميل»' : '')));
    else { b.push(note('ok', 'كل البنود مطابقة', 'يصل العميل إشعار باعتماد ملفه، ثم يُفتح التدشين.')); b.push(el('textarea', { class: 'ax-in', rows: '2', placeholder: 'ملاحظة القرار (اختيارية)', 'aria-label': 'ملاحظة', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']));
      f.push(btn(ST.busy ? 'جارٍ…' : 'تأكيد الاعتماد', { cls: 'is-pri', ic: 'seal-check', disabled: !!ST.busy, on: function () { reqAct(M.id, 'admin_verification_approve', { p_id: M.id, p_note: String(M.txt || '').trim() || null }, 'اعتُمد الملف', 'وصل العميل إشعار الاعتماد — التالي تدشين الحساب.', true); } })); }
  } else {
    var ret = M.mode === 'return';
    if (ret) b.push(X0.length ? el('div', { class: 'ax-box' }, [el('small', {}, ['البنود غير المطابقة — تُذكر للعميل:']), el('ul', { class: 'ax-ul' }, X0.map(function (x) { return el('li', {}, [(x.it.label || x.it.field_key) + (x.it.reason ? ' — ' + x.it.reason : '')]); }))])
      : note('warn', 'لا يوجد بند «غير مطابق»', 'اختر سببًا عامًا ليعرف العميل ما يصلحه.'));
    b.push(el('small', {}, [ret ? 'سبب الإعادة (يصل العميل):' : 'سبب الرفض (يصل العميل):']));
    b.push(opts((ret ? RET : REJ).concat(['أخرى']), M.pick, function (t) { if (!ret) M.pick = {}; M.pick[t] = !M.pick[t]; M.ask = false; draw(); }, true));
    b.push(el('textarea', { class: 'ax-in', rows: '3', placeholder: M.pick['أخرى'] ? 'اكتب السبب' : 'تفاصيل إضافية (اختيارية)', 'aria-label': 'التفاصيل', oninput: function (e) { M.txt = e.target.value; M.ask = false; } }, [M.txt || '']));
    var txt = function () { var L = Object.keys(M.pick).filter(function (k) { return M.pick[k] && k !== 'أخرى'; }); if (ret && X0.length) L.unshift(X0.map(function (x) { return '• ' + (x.it.label || x.it.field_key) + (x.it.reason ? ': ' + x.it.reason : ''); }).join('\n')); var t = String(M.txt || '').trim(); return L.concat(t ? [t] : []).join('\n'); };
    if (M.ask) b.push(el('div', { class: 'ax-box' }, [el('small', {}, ['هذا ما يصل العميل:']), el('div', { class: 'ax-pre' }, [txt()])]));
    f.push(btn(ST.busy ? 'جارٍ…' : M.ask ? (ret ? 'تأكيد: أرسل الإعادة' : 'تأكيد: أرسل الرفض') : 'مراجعة الرسالة', { cls: ret ? 'is-pri' : 'is-danger', ic: ret ? 'arrows-clockwise' : 'x-circle', disabled: !!ST.busy, on: function () {
      var t = txt(); if (!t) { M.err = 'اختر سببًا أو اكتبه.'; draw(); return; } M.err = ''; if (!M.ask) { M.ask = true; draw(); return; }
      reqAct(M.id, ret ? 'admin_verification_return' : 'admin_verification_reject', { p_id: M.id, p_note: t }, ret ? 'أُعيد الطلب للعميل' : 'رُفض الطلب', ret ? 'وصله ما يلزم تصحيحه.' : 'وصل العميل سبب الرفض.', true); } }));
  }
  return { t: 'القرار', g: 'seal-check', b: b, f: f };
}
function mEscalate(M) {
  return { t: 'الرفع للمشرف العام', g: 'crown-simple', tone: 'violet', b: [note('info', 'اكتملت المطابقة', 'يصل المشرف العام إشعار ليعتمد الملف نهائيًا، ويُسلَّم تكليفك.'), el('small', {}, ['توصيتك:']),
    opts(['اعتماد الملف', 'إعادة للعميل', 'رفض'], M.rec, function (t) { M.rec = t; draw(); }), el('textarea', { class: 'ax-in', rows: '2', placeholder: 'ملاحظة للمشرف العام (اختيارية)', 'aria-label': 'ملاحظة', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || ''])],
    f: [btn(ST.busy ? 'جارٍ…' : 'تأكيد الرفع', { cls: 'is-pri', ic: 'crown-simple', disabled: !!ST.busy, on: function () { var t = 'التوصية: ' + M.rec + (String(M.txt || '').trim() ? ' — ' + String(M.txt).trim() : '');
      reqAct(M.id, 'admin_verification_escalate', { p_id: M.id, p_note: t }, 'رُفع الطلب للمشرف العام', 'وصله إشعار للاعتماد النهائي.'); } })] };
}
function mReclaim(M) {
  return { t: 'سحب الطلب من العميل', g: 'arrows-clockwise', tone: 'red', b: [el('small', { class: 'ax-hint' }, ['يعود الطلب للفريق قيد المراجعة، ويتوقف تعديل العميل عليه.']), opts(RCL.concat(['أخرى']), M.pick, function (t) { M.pick = t; draw(); }),
    M.pick === 'أخرى' ? el('textarea', { class: 'ax-in', rows: '2', placeholder: 'اكتب السبب', 'aria-label': 'السبب', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']) : null],
    f: [btn(ST.busy ? 'جارٍ…' : 'تأكيد السحب', { cls: 'is-pri', disabled: !!ST.busy, on: function () { var w = M.pick === 'أخرى' ? String(M.txt || '').trim() : M.pick; if (!w) { M.err = 'اختر سببًا أو اكتبه.'; draw(); return; }
      reqAct(M.id, 'admin_verification_reclaim', { p_id: M.id, p_note: w }, 'سُحب الطلب من العميل', 'عاد قيد المراجعة.'); } })] };
}
function mRemind(M) {
  var d = M.d, send = async function (to, force) {
    if (ST.busy) return; ST.busy = 'rm'; M.err = ''; draw();
    try { var j = await rpc('admin_profile_remind', { p_user: d.user_id, p_to: to, p_force: !!force }); if (j && j.ok === false) throw new Error(j.error);
      ST.busy = ''; if (to === 'me') { M.prev = (j && j.preview) || ''; M.sentMe = j && j.to; draw(); return; }
      ST.modal = null; done('أُرسل «طلب إكمال الملف»', 'وصل ' + (d.name || 'العميل') + ' في واتساب.'); load(true);
    } catch (e) { ST.busy = ''; if (code(e) === 'recent' && to === 'client' && !force) { M.recent = true; draw(); return; } M.err = why(e); draw(); } };
  return { t: 'طلب إكمال الملف', g: 'paper-plane-tilt', b: [
    el('small', { class: 'ax-hint' }, ['يصل ' + (d.name || 'العميل') + ' في واتساب ما ينقصه بالتحديد ورابط إكمال ملفه. جرّبه على رقمك أولًا لترى الرسالة كما تصل.']),
    M.prev ? el('div', { class: 'ax-wa' }, [el('small', {}, ['الرسالة كما تصل العميل' + (M.sentMe ? ' — أُرسلت معاينتها إلى رقمك' : '') + ':']), el('div', { class: 'ax-bub', dir: 'rtl' }, String(M.prev).replace(/\{\{\d\}\} /g, '').split('\n').map(function (t) { return el('div', { dir: /^https?:/.test(t) ? 'ltr' : 'auto' }, [t]); }))]) : null,
    M.recent ? note('warn', 'أُرسل له طلب الإكمال خلال آخر 20 ساعة', 'هل تريد إرساله مرة أخرى الآن؟') : null],
    f: [btn(ST.busy === 'rm' ? 'جارٍ…' : 'تجربة على رقمي أولًا', { cls: 'is-ghost', ic: 'file-text', disabled: !!ST.busy, on: function () { send('me'); } }),
      btn(ST.busy === 'rm' ? 'جارٍ…' : M.recent ? 'نعم، أرسله مرة أخرى' : 'إرسال للعميل', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: !!ST.busy || (!M.prev && !M.recent && !M.skip), on: function () { send('client', !!M.recent); } }),
      !M.prev && !M.skip ? btn('تخطّي التجربة', { cls: 'is-ghost is-sm', on: function () { M.skip = true; draw(); } }) : null] };
}
function mSettings(M) {
  var D = ST.D, set = D.lset || {}, S = M.s || (M.s = { auto: D.dAuto, tier: set.default_tier || 'plus', p: { plus: String((set.points || {}).plus || 500), premium: String((set.points || {}).premium || 500), elite: String((set.points || {}).elite || 500) }, film: set.film_on !== false });
  var inp = function (k) { return el('input', { class: 'ax-in', inputmode: 'numeric', dir: 'ltr', value: S.p[k], disabled: !D.lCan, 'aria-label': 'نقاط ' + TIER[k][0], oninput: function (e) { S.p[k] = e.target.value.replace(/[^\d]/g, ''); } }); };
  return { t: 'إعدادات القسم', g: 'sliders-horizontal', b: [
    el('h4', { class: 'ax-h4' }, ['التذكير الآلي لإكمال الملف']),
    el('label', { class: 'ax-sw' + (D.dCan ? '' : ' is-off') }, [el('input', { type: 'checkbox', checked: S.auto, disabled: !D.dCan, onchange: function (e) { S.auto = e.target.checked; } }), el('span', {}, ['تذكير العميل الجديد بعد ساعة، ثم يوم، ثم 3 أيام — من 9 صباحًا إلى 9 مساءً'])]),
    D.dCan ? null : el('small', { class: 'ax-hint' }, ['تغييره يحتاج صلاحية «إعدادات النظام».']),
    el('h4', { class: 'ax-h4' }, ['التدشين الافتراضي']),
    field('البطاقة الافتراضية', sel(S.tier, Object.keys(TIER).map(function (k) { return [k, TIER[k][0] + ' — ' + TIER[k][1]]; }), function (v) { S.tier = v; })),
    el('div', { class: 'ax-grid3' }, Object.keys(TIER).map(function (k) { return field('نقاط ' + TIER[k][0], inp(k)); })),
    el('label', { class: 'ax-sw' + (D.lCan ? '' : ' is-off') }, [el('input', { type: 'checkbox', checked: S.film, disabled: !D.lCan, onchange: function (e) { S.film = e.target.checked; } }), el('span', {}, ['فيلم التدشين للعميل'])]),
    D.lCan ? null : el('small', { class: 'ax-hint' }, ['تغيير التدشين الافتراضي يحتاج صلاحية «إدارة الحسابات».'])],
    f: [btn(ST.busy ? 'جارٍ الحفظ…' : 'حفظ الإعدادات', { cls: 'is-pri', ic: 'check', disabled: !!ST.busy || (!D.dCan && !D.lCan), on: async function () {
      var pts = { plus: Number(S.p.plus), premium: Number(S.p.premium), elite: Number(S.p.elite) };
      if (Object.keys(pts).some(function (k) { return !isFinite(pts[k]) || pts[k] < 0 || pts[k] > 100000; })) { M.err = ERR.bad_points; draw(); return; }
      ST.busy = 'set'; M.err = ''; draw();
      try { if (D.dCan && S.auto !== D.dAuto) await rpc('admin_profile_remind_auto', { p_on: S.auto });
        if (D.lCan) { var j = await rpc('admin_launch_settings_save', { p: { default_tier: S.tier, points: pts, film_on: S.film } }); if (j && j.ok === false) throw new Error(j.error); }
        ST.busy = ''; ST.modal = null; done('حُفظت إعدادات القسم', 'التذكير الآلي ' + (S.auto ? 'مفعّل' : 'موقوف') + ' · التدشين الافتراضي ' + TIER[S.tier][0]); load(true);
      } catch (e) { ST.busy = ''; M.err = why(e); draw(); } } })] };
}
function mLaunch(M) {
  var x = M.x, FL = M.film || { busy: true }, fr = FL.row, fx = (fr && fr.files) || {}, fst = fr ? fr.status : 'none', ptsN = Math.round(Number(String(M.pts || '').replace(/[^\d]/g, '')) || 0);
  var planOk = !!(fr && fr.plan && fr.plan.tier === M.tier && Number(fr.plan.points) === ptsN);
  var gen = function (force) { M.film = { busy: true }; M.seen = false; M.ok = false; draw(); rpc('admin_launch_film_prepare_plan', { p_user: x.user_id, p_force: !!force, p_tier: M.tier, p_points: ptsN }).then(function () { filmLoad(); }, function (e) { M.film = { err: why(e) }; draw(); }); };
  var b = [steps(['البطاقة والنقاط', 'فيلم التدشين', 'التأكيد'], M.step - 1)], f = [];
  if (M.step === 1) {
    b.push(memberCard(x.name, M.tier, null, x));
    b.push(field('البطاقة الممنوحة', sel(M.tier, Object.keys(TIER).map(function (k) { return [k, TIER[k][0] + ' — ' + TIER[k][1]]; }), function (v) { M.tier = v; M.pts = String((((ST.D.lset || {}).points || {})[v]) || 500); draw(); })));
    b.push(field('نقاط التدشين', el('input', { class: 'ax-in', inputmode: 'numeric', dir: 'ltr', value: M.pts, oninput: function (e) { M.pts = e.target.value.replace(/[^\d]/g, ''); } })));
    b.push(el('textarea', { class: 'ax-in', rows: '2', placeholder: 'ملاحظة على التدشين (اختيارية) — تُحفظ في السجل', 'aria-label': 'ملاحظة', oninput: function (e) { M.note = e.target.value; } }, [M.note || '']));
    f.push(btn('التالي: فيلم التدشين', { cls: 'is-pri', ic: 'caret-left', on: function () { if (ptsN < 0 || ptsN > 100000) { M.err = ERR.bad_points; draw(); return; } M.err = ''; M.step = 2; draw(); } }));
  } else if (M.step === 2) {
    if (FL.busy) b.push(el('div', { class: 'ax-wait' }, ['جارٍ جلب حالة الفيلم…']));
    else if (FL.err) b.push(note('bad', 'تعذّر جلب الفيلم', FL.err));
    else if (fst === 'ready' && planOk) {
      var mk = function (src, poster, por, lbl) { if (!src) return null; var v = el('video', { class: 'ax-vid' + (por ? ' is-p' : ''), src: src, poster: poster || null, controls: true, preload: 'metadata', playsinline: true });
        v.addEventListener('ended', function () { if (!M.seen) { M.seen = true; draw(); } }); return el('figure', { class: 'ax-fig' }, [v, el('figcaption', {}, [lbl])]); };
      b.push(note(M.seen ? 'ok' : 'info', M.seen ? 'شاهدتَ الفيلم' : 'الفيلم جاهز — شاهده حتى نهايته', 'تحقّق من الاسم والبطاقة والنقاط والصوت والصورة.'));
      b.push(el('div', { class: 'ax-vids' }, [mk(fx.landscape, fx.landscape_poster, false, 'أفقي — الشاشة الكبيرة'), mk(fx.portrait, fx.portrait_poster, true, 'طولي — الجوال')]));
      b.push(el('label', { class: 'ax-sw' + (M.seen ? '' : ' is-off') }, [el('input', { type: 'checkbox', checked: M.ok, disabled: !M.seen, onchange: function (e) { M.ok = e.target.checked; draw(); } }), el('span', {}, ['شاهدت الفيلم وتأكدت من الاسم والبطاقة والنقاط'])]));
      f.push(btn('إعادة توليد الفيلم', { cls: 'is-ghost is-sm', ic: 'arrows-clockwise', on: function () { gen(true); } }));
    } else if (fst === 'ready' || ((fst === 'queued' || fst === 'rendering') && !planOk && fr && fr.plan)) {
      b.push(note('warn', 'الفيلم لا يطابق قرار التدشين', 'وُلّد ' + (fr && fr.plan ? 'بـ' + (TIER[fr.plan.tier] || TIER.plus)[0] + ' و' + num(fr.plan.points) + ' نقطة' : 'قبل اختيار البطاقة') + ' — والقرار الحالي ' + TIER[M.tier][0] + ' و' + num(ptsN) + ' نقطة.'));
      f.push(btn('توليد الفيلم بالقرار الحالي', { cls: 'is-pri', ic: 'film-strip', on: function () { gen(true); } }));
    } else if (fst === 'queued' || fst === 'rendering') {
      b.push(note('info', fst === 'queued' ? 'الفيلم بالانتظار' : 'الفيلم قيد التجهيز', 'التجهيز يستغرق نحو 6 دقائق — تتحدّث الحالة تلقائيًا كل 15 ثانية.'));
      f.push(btn('تحديث الحالة', { cls: 'is-ghost', ic: 'arrows-clockwise', on: filmLoad }));
    } else {
      b.push(note('warn', fst === 'failed' ? 'تعذّر تجهيز الفيلم' : fst === 'expired' ? 'انتهت مدة الفيلم' : 'لا فيلم لهذا الحساب بعد', fr && fr.error ? String(fr.error).slice(0, 140) : 'اطلب توليده بالبطاقة والنقاط المختارة ثم شاهده.'));
      f.push(btn('توليد الفيلم الآن', { cls: 'is-pri', ic: 'film-strip', on: function () { gen(fst !== 'none'); } }));
    }
    f.unshift(btn('رجوع', { cls: 'is-ghost', ic: 'caret-right', on: function () { M.step = 1; draw(); } }));
    f.push(btn('التالي: التأكيد', { cls: 'is-pri', ic: 'caret-left', disabled: !(fst === 'ready' && planOk && M.seen && M.ok), on: function () { M.step = 3; draw(); } }));
  } else {
    b.push(memberCard(x.name, M.tier, null, x));
    b.push(el('div', { class: 'ax-kvs' }, [kv('العميل', x.name || '—'), kv('البطاقة', TIER[M.tier][0]), kv('نقاط التدشين', num(ptsN) + ' نقطة'), kv('الفيلم', 'شوهد واعتُمد')]));
    b.push(note('warn', 'لا يمكن التراجع عن التدشين', 'تُصدر العضوية والنقاط، وتصل العميل رسالة «تم تدشين حسابكم»، ويُسجَّل اليوم والتاريخ والساعة ومن دشّن.'));
    f.push(btn('رجوع', { cls: 'is-ghost', ic: 'caret-right', on: function () { M.step = 2; draw(); } }));
    f.push(btn(ST.busy ? 'جارٍ التدشين…' : 'تأكيد التدشين', { cls: 'is-pri', ic: 'rocket-launch', disabled: !!ST.busy, on: function () {
      act('lnc', 'admin_account_launch_ex', { p_user: x.user_id, p_tier: M.tier, p_points: ptsN, p_note: [String(M.note || '').trim(), 'اعتُمد فيلم التدشين بعد مشاهدته'].filter(Boolean).join(' · ') }, 'دُشّن الحساب', (x.name || '') + ' — ' + TIER[M.tier][0] + ' · ' + num(ptsN) + ' نقطة. وصلته رسالة التدشين.', function () { load(true); }); } }));
  }
  return { t: 'تدشين حساب ' + (x.name || ''), g: 'rocket-launch', tone: 'violet', b: b, f: f };
}
function mUpd(M) {
  var u = M.u, ok = M.mode === 'approved';
  return { t: 'قرار تحديث الملف', g: 'note-pencil', tone: 'saffron', b: [el('div', { class: 'ax-seg' }, [['approved', 'اعتماد التحديث'], ['rejected', 'رفض']].map(function (o) { return el('button', { type: 'button', class: 'ax-seg-i' + (M.mode === o[0] ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { M.mode = o[0]; M.err = ''; draw(); } }, [o[1]]); })),
    ok ? note('ok', 'تُحفظ القيم الجديدة في ملف العميل', 'ويصله إشعار باعتماد التحديث.') : opts(UPJ.concat(['أخرى']), M.pick, function (t) { M.pick = t; draw(); }),
    !ok && M.pick === 'أخرى' ? el('textarea', { class: 'ax-in', rows: '2', placeholder: 'اكتب السبب', 'aria-label': 'السبب', oninput: function (e) { M.txt = e.target.value; } }, [M.txt || '']) : null],
    f: [btn(ST.busy ? 'جارٍ…' : ok ? 'تأكيد الاعتماد' : 'تأكيد الرفض', { cls: ok ? 'is-pri' : 'is-danger', ic: ok ? 'check' : 'x-circle', disabled: !!ST.busy, on: function () { var w = ok ? null : M.pick === 'أخرى' ? String(M.txt || '').trim() : M.pick; if (!ok && !w) { M.err = 'اختر سبب الرفض.'; draw(); return; }
      act('upd', 'admin_profile_update_decide', { p_id: u.id, p_decision: M.mode, p_note: w }, ok ? 'اعتُمد التحديث' : 'رُفض الطلب', ok ? 'حُفظت القيم في ملف العميل.' : 'وصل العميل سبب الرفض.', function () { load(true); }); } })] };
}
function mResend(M) {
  var x = M.x; return { t: 'إعادة إرسال رسالة التدشين', g: 'paper-plane-tilt', b: [note('info', 'الرسالة نفسها بالقالب المعتمد', 'تصل ' + (x.name || 'العميل') + ' في البريد ومركز الإشعارات، وفي واتساب بعد اعتماد Meta للقالب.')],
    f: [btn(ST.busy ? 'جارٍ…' : 'تأكيد الإرسال', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: !!ST.busy, on: function () { act('rs', 'admin_launch_welcome_resend', { p_user: x.user_id }, 'أُرسلت رسالة التدشين', x.name || ''); } })] };
}

/* ════════ الرسم ════════ */
function toast() { var T = ST.toast; if (!T) return null; return el('div', { class: 'ax-ov is-toast', role: 'status', onclick: function () { ST.toast = null; draw(); } }, [el('div', { class: 'ax-done is-' + T.tone }, [tile(T.tone === 'ok' ? 'check-circle' : 'warning', T.tone === 'ok' ? 'green' : 'red'), el('b', {}, [T.t]), T.s ? el('small', {}, [T.s]) : null, btn('تم', { cls: 'is-pri', on: function () { ST.toast = null; draw(); } })])]); }
function draw() {
  var y = window.scrollY, kids;
  if (!ST.D) kids = ST.err ? [note('bad', 'تعذّر التحميل', ST.err), btn('إعادة المحاولة', { cls: 'is-pri', on: refresh })] : [el('div', { class: 'ax-wait' }, ['جارٍ تحميل طلبات الحسابات…'])];
  else if (ST.view === 'req') kids = pageReq(ST.id);
  else if (ST.view === 'draft') kids = pageDraft(ST.id);
  else if (ST.view === 'upd') kids = pageUpd(ST.id);
  else if (ST.view === 'lnc') kids = pageLnc(ST.id);
  else kids = head().concat([el('div', { class: 'ax-body' }, ST.tab === 'new' ? tabNew() : ST.tab === 'upd' ? tabUpd() : ST.tab === 'lnc' ? tabLnc() : tabVer())]);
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
window.__acxState = ST; /* للفحص فقط */
})();
