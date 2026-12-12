/* v1779 — صفحات الشركاء: منصة الشريك (/clients/partner/ — pt-*) وقسم الشركاء في منصة الموظفين (/staff/next/ — par-*).
 * وحدة مستقلة كـ pq-staff.js: المنصة تعطي مكان الصفحة ورأسها والجلسة (__teraApp.page · rpc · token)، والقاعدة (par_* · admin_par_*) تفرض كل قاعدة وصلاحية.
 * القوالب: بطاقات الملخص هي الفلتر (egl-kpi ببلاطة ثلاثية الأبعاد) · شريط أدوات (بحث + ترتيب) · بطاقات صفوف · تبويبات سطرية (tqn-st is-s) · لوحة جانبية للإضافة والقرار.
 * كل إجراء في مكان واحد: الإضافة من زر الصفحة، والقرار من لوحة الطلب، وصرف دفعات الجدول من «الأرباح الدورية» وحدها. لا بيانات تجريبية ولا قوائم من خارج النظام. */
(function () {
'use strict';
var PTN = /^\/clients\/partner(\/|$)/.test(location.pathname), ADM = /^\/staff\/next(\/|$)/.test(location.pathname);
if (!PTN && !ADM) return;

/* ───────── أدوات ───────── */
function svgOf(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
  (kids || []).forEach(function (c) { if (c === null || c === undefined || c === false) return; n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c); });
  return n;
}
function ui(g, sz) { var G = window.__PGL || {}, d = G[g] || G.list; return d ? svgOf('<svg class="t2-ui-ic" width="' + (sz || 16) + '" height="' + (sz || 16) + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>') : null; }
function tile(g, tone, cls) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, tone || 'teal') : ''; return el('span', { class: 'egl-kpi-ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, [h ? svgOf(h) : ui(g, 22)]); }
function btn(label, o) { o = o || {}; return el('button', { type: 'button', class: 'eg9-btn' + (o.cls ? ' ' + o.cls : ''), disabled: o.disabled ? true : null, 'data-live-ok': '', 'aria-label': o.aria || null, onclick: o.on || null }, [o.ic ? ui(o.ic, 16) : null, label]); }
/* الأرقام والرموز اللاتينية باتجاه يسار-يمين؛ النص العربي (التواريخ والأسماء) كما هو؛ «ر.س» بعد الرقم */
function ltr(t) { var s = String(t == null ? '' : t), m = /^(.*\d.*) ر\.س$/.exec(s); if (m) return el('span', { class: 'par-n' }, [el('bdi', { dir: 'ltr', text: m[1] }), ' ر.س']);
  return /[\u0600-\u06FF]/.test(s) ? el('span', { text: s }) : el('bdi', { dir: 'ltr', text: s }); }
/* v1858: المبالغ الصحيحة بلا كسور صفرية (150 لا 150.00) والكسور تبقى بخانتين */
function n2(x) { var n = Math.round((Number(x) || 0) * 100) / 100; return n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }
function money(x) { return x === null || x === undefined || x === '' ? '—' : n2(x) + ' ر.س'; }
function num(x) { return (Number(x) || 0).toLocaleString('en-US'); }
function day(t) { if (!t) return '—'; var s = String(t), d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T00:00:00Z') : new Date(s); if (isNaN(d)) return s;
  try { return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: /^\d{4}-\d{2}-\d{2}$/.test(s) ? 'UTC' : 'Asia/Riyadh', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } }
/* v1857: أرقام لوحة المفاتيح العربية (١٥ و۱۵) والفاصلة العربية تُقرأ كأرقام — كان الجوال بالعربي يرفض عدد الأسهم */
function nOf(v) { var t = String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x660); }).replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x6F0); }).replace(/\u066B/g, '.').replace(/[,\u066C\u060C]/g, '').trim(); var x = Number(t); return t !== '' && isFinite(x) ? x : (t === '' ? 0 : NaN); }
function blank(v) { return v === null || v === undefined || String(v).trim() === ''; }
var ERR = { not_included: 'هذه الفرصة غير متاحة لحسابك.', below_min: 'عدد الأسهم أقل من الحد الأدنى للفرصة.', above_max: 'تجاوزت أقصى عدد أسهم مسموح لك في هذه الفرصة.', not_partner: 'أحد المختارين ليس شريكًا.', bad_status: 'حالة غير صحيحة.', pkg_off: 'الباقة المختارة غير متاحة لهذه الفرصة أو لهذا المبلغ — اختر غيرها.', pay_off: 'طريقة الدفع غير متاحة الآن.', opp_closed: 'الفرصة ليست مطروحة الآن.', shares_left: 'عدد الأسهم أكبر من المتبقي في الفرصة.', terms_required: 'وافق على الإقرارات الإلزامية أولًا.', bad_list_value: 'اختر قيمة من القائمة.', withdraw_restricted: 'السحب مقيّد على هذه المحفظة الآن — يُرفع بعد انتهاء مدته أو من الإدارة.', deposit_restricted: 'الإيداع مقيّد على هذه المحفظة الآن — يُرفع بعد انتهاء مدته أو من الإدارة.', already_restricted: 'هذا النوع مقيّد الآن.', already_pending: 'يوجد طلب مماثل بانتظار الاعتماد.', already_held: 'العملية مقيّدة الآن.', hold_required: 'اختر: متاح أو مقيّد ومدته.', note_required: 'اكتب الملاحظة.', closed: 'الطلب ليس عندك الآن — لا يُعدَّل.', bad_input: 'قيمة غير صالحة.', last_file: 'لا يُحذف آخر مرفق في الطلب — أرفق البديل أولًا.', no_permission: 'لا تملك الصلاحية.', not_found: 'غير موجود.', bad_amount: 'أدخل مبلغًا صحيحًا.', missing_fields: 'أكمل الحقول المطلوبة.', bad_status: 'لا يمكن تنفيذ الإجراء في الحالة الحالية.',
  bad_file: 'الملف غير صالح.', partner_pending: 'الطلب بانتظار موافقة الشريك — لا يُنقل قبلها، ويمكن إلغاؤه برفضه بسبب.', insufficient_balance: 'المبلغ أكبر من الرصيد المتاح.', sign_required: 'أكمل التوقيع الإلكتروني أولًا.', codes_required: 'تحقق من الرمزين معًا — البريد والواتساب — ثم أرسل.', not_cancellable: 'لا يمكن إلغاء الطلب الآن — اعتُمد أو لم يعد قيد المراجعة.', tranche_not_allowed: 'الطرح الإضافي لفرص العائد الثابت المطروحة فقط.', tranche_daily: 'الطرح الإضافي غير متاح للصرف اليومي.', base_dates_missing: 'أكمل بداية الشراكة ويوم الصرف في الفرصة أولًا.', tranche_too_late: 'انتهت مواعيد صرف الطرح الأول — اختر «مواعيد خاصة».', tranche_active_exists: 'يوجد طرح مطروح الآن — أوقفه أو أغلقه أولًا.', tranche_closed: 'الطرح مغلق ولا يُعاد فتحه.', not_active: 'المشاركة ليست قائمة.', renew_window: 'قرار التجديد متاح قبل نهاية المدة فقط.', exit_off: 'طلب الإنهاء المبكر غير متاح الآن.', exit_open: 'لديك طلب إنهاء قائم لهذه المشاركة.', exit_state: 'لا يمكن تنفيذ هذا الإجراء على الطلب الآن.', risk_range: 'درجة «إلى» أقوى من درجة «من».', payout_day_mismatch: 'يوم الصرف لا يطابق تاريخ أول صرف.', no_bank_account: 'أضف حسابك البنكي في ملفك الشخصي أولًا.', reason_required: 'اكتب سبب الرفض.',
  approve_first: 'غيّر الحالة إلى «تمت الموافقة» قبل إضافة الرصيد.', already_credited: 'أُضيف المبلغ إلى الرصيد ولا يمكن رفضه.', closed: 'الطلب مغلق.', self_decision: 'لا يمكنك اتخاذ قرار على طلبك أنت.',
  transfer_first: 'غيّر الحالة إلى «جاري التحويل» أولًا.', receipt_required: 'أرفق إيصال التحويل.', bad_list_value: 'اختر القيم من القوائم.', not_partner: 'الحساب ليس له دور الشريك.',
  not_editable: 'لا تُعدَّل إلا المشاركة «قيد الانتظار».', bad_input: 'بيانات غير صالحة.', bad_date: 'تاريخ التحويل غير صحيح — لا يكون بعد اليوم.', bad_account: 'اختر الحساب المحوَّل إليه.', bad_last4: 'آخر 4 أرقام من الحساب: أربعة أرقام.', too_many_files: 'الحد 30 مرفقًا للطلب.', note_required: 'اختر ردًا جاهزًا أو اكتب الملاحظة للشريك.', not_returned: 'الطلب ليس بانتظار الاستكمال.' };
function rpc(fn, args) {
  return window.__teraApp.rpc(fn, args || {}).catch(function (e) { var m = /\(([a-z_]+)\)/.exec((e && e.message) || ''); throw new Error((m && ERR[m[1]]) || (e && e.message) || 'تعذّر تنفيذ الإجراء.'); });
}
async function api(method, path, body) {
  var t = await window.__teraApp.token();
  var r = await fetch(path, { method: method, cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + t, Accept: 'application/json' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  var j = null; try { j = await r.json(); } catch (e) { j = null; }
  if (!r.ok || !j || j.ok === false) throw new Error((j && j.message) || 'تعذّر تنفيذ الإجراء.');
  return j;
}
var BASE = ADM ? '/admin/api/partner' : '/api/partner';
/* v1801: حد رفع ملفات الشركاء من «إعدادات المحفظة» (par_upload_mb — يغيّره المشرف العام) بدل 5 ميغابايت الثابتة */
var UPMB = 20, UPQ = 0;
function MAXB() { return UPMB * 1048576; }
function upLim(force) { if (UPQ && !force) return; UPQ = 1; rpc('par_upload_mb').then(function (n) { n = Number(n); if (n > 0 && n !== UPMB) { UPMB = n; if (P['par-set-pf'] && document.body.contains(P['par-set-pf'].R)) draw('par-set-pf'); } }, function () { UPQ = 0; }); }
async function upload(file) {
  if (file.size > MAXB()) throw new Error('الملف حتى ' + UPMB + ' ميغابايت.');
  var u = await api('POST', BASE + '/upload-url', { type: file.type, name: file.name, size: file.size });
  var put = await fetch(u.url, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' }, body: file }).catch(function () { return null; });
  if (!put || !put.ok) throw new Error('تعذّر رفع الإيصال.');
  return u.path;
}
/* صيغ المرفقات الموحّدة في المنصة (filetypes.js) — والحد من «إعدادات المحفظة» (UPMB) */
var ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.heif,.bmp,.tif,.tiff,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.rtf,.txt,.csv,.zip,.rar,.7z,.mp3,.m4a,.aac,.ogg,.opus,.wav,.mp4,.mov,.3gp,.webm';
/* v1804: مرفقات الشريك صور أو PDF فقط — زرّان: «صورة» يفتح الصور، و«PDF» يفتح ملفات PDF (قرار المشرف العام 2026-12-11) */
var ACC_IMG = 'image/*', ACC_PDF = '.pdf,application/pdf', ACC_P = 'image/*,.pdf,application/pdf';
function pOk(f) { var t = String(f.type || ''), n = String(f.name || '').toLowerCase(); return /^image\//.test(t) || t === 'application/pdf' || /\.(pdf|jpe?g|png|webp|gif|heic|heif|bmp|tiff?)$/.test(n); }
function fsize(n) { n = Number(n) || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
async function uploadMany(files) { var out = []; for (var i = 0; i < files.length; i++) { var f = files[i]; out.push({ path: await upload(f), name: f.name, mime: f.type || null, size: f.size }); } return out; }
/* إشعار الشريك بحالة طلب الإيداع (البريد · إشعار الجوال · مركز الإشعارات) — الخادم يقرّر الإشعار المستحق من حالة الطلب ويرسله مرة واحدة */
function depNotify(id) { if (!id) return; api('POST', BASE + '/dep-notify', { id: id }).catch(function () { /* الإشعار لا يوقف الإجراء */ }); }
/* v1803: اسم المرفق في المنصة بنوعه وترتيبه — لا باسم ملف الشريك: أول مرفق قائم = «إيصال التحويل» (receipt_path)، والبقية «مرفق إضافي ١، ٢…»، ونوعه من صيغته. اسمه الأصلي في التلميح فقط */
var FKIND = [[/^image\//, /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/, 'صورة'], [/pdf/, /\.pdf$/, 'PDF'], [/word|msword|officedocument\.wordprocessing/, /\.(docx?|rtf|odt)$/, 'مستند'], [/sheet|excel|csv/, /\.(xlsx?|csv|ods)$/, 'جدول'], [/zip|rar|7z|compressed/, /\.(zip|rar|7z)$/, 'ملف مضغوط'], [/^audio\//, /\.(mp3|m4a|wav|ogg|aac)$/, 'صوت'], [/^video\//, /\.(mp4|mov|webm|m4v)$/, 'فيديو']];
function fKind(f) { var m = String(f.mime || ''), n = String(f.name || '').toLowerCase(); for (var i = 0; i < FKIND.length; i++) if (FKIND[i][0].test(m) || FKIND[i][1].test(n)) return FKIND[i][2]; return 'ملف'; }
function attNames(files) { var o = {}, n = 0; (files || []).filter(function (f) { return !f.replaced_at; }).slice().sort(function (a, b) { return String(a.at || '') < String(b.at || '') ? -1 : 1; }).forEach(function (f, i) { o[f.id] = i === 0 ? 'إيصال التحويل' : 'مرفق إضافي ' + num(++n); }); return o; }
function attName(files, f) { return attNames(files)[f.id] || 'مرفق'; }
function filesList(files) { return el('div', { class: 'par-files' }, (files || []).map(function (f) { var NM = attNames(files); return el('button', { type: 'button', class: 'par-fl', title: f.name || '', 'data-live-ok': '', onclick: function () { openFile('depf', f.id); } }, [ui('file-text', 16), el('span', { text: NM[f.id] || 'مرفق' }), el('small', {}, [fKind(f), f.size ? ' · ' : '', f.size ? ltr(fsize(f.size)) : ''])]); })); }
function filesDr(d) { drawer({ t: 'مرفقات ' + d.dep_no, sub: money(d.amount), g: 'file-text', tone: 'teal', body: [filesList(d.files)] }); }
/* اختيار ملفات متعددة قبل الإرسال: يُضاف إلى القائمة ويُحذف منها قبل الرفع */
function picker(F, onChange) {
  var box = el('div', { class: 'par-files' }), paint = function () { box.innerHTML = ''; F.files.forEach(function (f, i) { box.appendChild(el('span', { class: 'par-fl is-pick' }, [ui('file-text', 16), el('span', { text: f.name }), el('small', {}, [ltr(fsize(f.size))]), el('button', { type: 'button', class: 'par-x', 'aria-label': 'إزالة ' + f.name, 'data-live-ok': '', onclick: function () { F.files.splice(i, 1); paint(); if (onChange) onChange(); } }, [ui('x', 14)])])); }); };
  var inpF = el('input', { type: 'file', multiple: true, accept: ACCEPT, onchange: function (e) { var big = []; [].forEach.call(e.target.files || [], function (f) { if (f.size > MAXB()) big.push(f.name); else F.files.push(f); }); e.target.value = ''; paint(); if (onChange) onChange(); if (big.length) pop(false, 'ملفات أكبر من ' + UPMB + ' ميغابايت', big); } });
  paint();
  return el('div', { class: 'par-pick' }, [el('label', { class: 'eg9-btn par-file' }, [ui('upload-simple', 16), 'إضافة ملفات', inpF]), box]);
}
function openFile(kind, id) {
  var w = window.open('', '_blank');
  api('GET', BASE + '/file/' + kind + '/' + id).then(function (j) { if (w) w.location.href = j.url; else location.assign(j.url); }, function (e) { if (w) w.close(); pop(false, 'تعذّر فتح الإيصال', [e.message]); });
}

/* ───────── الحالات والقوائم (أسماء البوابة الأصلية) ───────── */
var OPP_ST = { draft: ['مسودة', 'saffron'], past: ['طرح سابق', 'slate'], active: ['مطروحة', 'green'], upcoming: ['القادمة', 'blue'], completed: ['المكتملة', 'teal'], ended: ['المنتهية', 'slate'], closed: ['المغلقة', 'slate'], cancelled: ['الملغاة', 'red'] };
var CT_ST = { pending: ['قيد الانتظار', 'saffron'], active: ['نشط', 'green'], extended: ['ممدد', 'violet'], suspended: ['موقوف', 'red'], completed: ['مكتمل', 'teal'], ended: ['منتهي', 'slate'], cancelled: ['ملغى', 'red'], closed: ['مغلق', 'slate'] };
var SC_ST = { expected: ['قادمة', 'blue'], due: ['مستحقة للصرف', 'saffron'], paid: ['مصروفة', 'green'], cancelled: ['ملغاة', 'slate'] };
/* v1871: حالة الدفعة الفعلية — «قادمة» يصير «مستحقة للصرف» متى حلّ تاريخها ولم تُصرف (المحفوظ يبقى كما هو) */
function scSt(s) { if (!s) return 'expected'; if ((s.status === 'expected' || s.status === 'due') && s.due_date) { var t = new Date(), q = function (n) { return (n < 10 ? '0' : '') + n; }, td = t.getFullYear() + '-' + q(t.getMonth() + 1) + '-' + q(t.getDate()); return String(s.due_date).slice(0, 10) <= td ? 'due' : 'expected'; } return s.status; }
function scLate(s) { if (scSt(s) !== 'due') return 0; var d = Math.floor((Date.now() - new Date(String(s.due_date).slice(0, 10) + 'T00:00:00+03:00')) / 864e5); return d > 0 ? d : 0; }
function scDays(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n <= 10 ? num(n) + ' أيام' : num(n) + ' يومًا'; }
/* v1874: «الأرباح الدورية» — ملخص يصفّي، ثم بطاقة لكل مشاركة: تفاصيلها وشريط المصروف والمتبقي وجدول دفعات صغير (قرار المشرف العام 2026-12-13) */
function rateTxt(c) { if (!c) return '—'; var r = c.rate != null ? c.rate : c.rate_total; if (r == null) return '—'; return n2(r) + '٪ ' + (c.rate != null && c.rate_basis === 'month' ? 'شهريًا' : c.rate != null && c.rate_basis === 'year' ? 'سنويًا' : 'على المدة'); }
function profitView(all, S, k, M) { M = M || {};
  if (!all) return [note('جارٍ التحميل…')];
  var amt = function (L) { return sum(L, function (s) { return s.total; }); }, by = function (f) { return all.filter(function (s) { return scSt(s) === f; }); };
  var Du = by('due'), Ex = by('expected'), Pd = by('paid');
  var K = [['all', 'المتبقي · ' + num(Du.length + Ex.length) + ' دفعة', money(amt(Du) + amt(Ex)), 'stack', 'navy'], ['due', SC_ST.due[0] + ' · ' + num(Du.length), money(amt(Du)), 'coins', 'saffron'],
    ['expected', SC_ST.expected[0] + ' · ' + num(Ex.length), money(amt(Ex)), 'clock', 'blue'], ['paid', SC_ST.paid[0] + ' · ' + num(Pd.length), money(amt(Pd)), 'check-circle', 'green']];
  var G = [], byC = {}; all.forEach(function (s) { var id = s.contract_id; if (!byC[id]) { byC[id] = { ct: s.ct || { req_no: s.req_no }, partner: s.partner, rows: [] }; G.push(byC[id]); } byC[id].rows.push(s); });
  G = search(G, S.q, function (g) { return [g.ct.req_no, g.ct.opp_no, g.ct.title, g.partner && g.partner.full_name, g.partner && g.partner.tera_id]; });
  var O = { due: 0, expected: 1, paid: 2, cancelled: 3 }, rank = function (g) { return Math.min.apply(null, g.rows.map(function (s) { return O[scSt(s)]; })); };
  G = G.filter(function (g) { return S.f === 'all' || g.rows.some(function (s) { return scSt(s) === S.f; }); }).sort(function (a, b) { return (rank(a) - rank(b)) || String(a.rows[0].due_date).localeCompare(String(b.rows[0].due_date)); });
  S.open = S.open || {};
  var card = function (g) { var c = g.ct, R0 = g.rows.slice().sort(function (a, b) { return a.seq - b.seq; }), P0 = R0.filter(function (s) { return scSt(s) === 'paid'; }), D0 = R0.filter(function (s) { return scSt(s) === 'due'; }), E0 = R0.filter(function (s) { return scSt(s) === 'expected'; });
    var V = S.f === 'all' ? R0 : R0.filter(function (s) { return scSt(s) === S.f; }), open = S.open[c.id || c.req_no], show = open || V.length <= 4 ? V : V.slice(0, 3);
    var pct = R0.length ? Math.round(P0.length / R0.length * 100) : 0;
    var pl = D0.length ? el('span', { class: 'egl-pill is-saffron', text: num(D0.length) + ' مستحقة' }) : E0.length ? el('span', { class: 'egl-pill is-blue', text: num(E0.length) + ' قادمة' }) : el('span', { class: 'egl-pill is-green', text: 'صُرفت كاملة' });
    var kv2 = function (t, v) { return el('span', {}, [el('small', { text: t }), el('b', {}, [typeof v === 'string' ? v : v])]); };
    var hasCap = R0.some(function (s) { return Number(s.capital) > 0; });
    var head = ['#', 'الاستحقاق', 'الربح'].concat(hasCap ? ['رأس المال'] : []).concat(['الحالة', '']);
    var rowOf = function (s) { var e = scSt(s), late = scLate(s), tn = SC_ST[e] ? SC_ST[e][1] : 'slate';
      var stc = el('td', {}, [el('span', { class: 'pc-st is-' + tn, text: e === 'paid' ? 'صُرفت ' + day(s.paid_at) : e === 'due' && late > 0 ? 'متأخرة ' + scDays(late) : (SC_ST[e] || [e])[0] }),
        e === 'paid' && (s.pay_to === 'bank' || (s.pay && s.pay.amount)) ? el('small', { text: 'تحويل مباشر' }) : null]);
      var act = el('td', { class: 'pc-a' }, [M.admin && M.canPay && (e === 'due' || e === 'expected') ? el('button', { type: 'button', class: 'pc-pay', 'data-live-ok': '', onclick: function () { M.pay(s); } }, [e === 'due' ? 'صرف' : 'مبكر']) : null,
        (M.admin ? s.receipt_path : s.has_receipt) ? el('button', { type: 'button', class: 'pc-rc', 'aria-label': 'إيصال الصرف', title: 'إيصال الصرف', 'data-live-ok': '', onclick: function () { openFile('pay', s.id); } }, [ui('file-text', 15)]) : null]);
      return el('tr', { class: e === 'paid' ? 'is-paid' : '' }, [el('td', { text: num(s.seq) }), el('td', {}, [day(s.due_date)]), el('td', {}, [ltr(n2(s.profit))])].concat(hasCap ? [el('td', {}, [Number(s.capital) ? ltr(n2(s.capital)) : '—'])] : []).concat([stc, act])); };
    return el('section', { class: 'pc-card' }, [
      el('div', { class: 'pc-h' }, [tile('coins', D0.length ? 'saffron' : E0.length ? 'blue' : 'green', 'is-s'), el('span', { class: 'pc-ht' }, [el('b', {}, [ltr(c.req_no || '')]), M.admin && g.partner ? el('small', { text: g.partner.full_name || g.partner.tera_id }) : null]), pl]),
      el('div', { class: 'pc-g' }, [kv2('الفرصة', c.opp_no || '—'), kv2('الأسهم', c.shares ? num(c.shares) + ' × ' + n2(c.price) + ' ر.س' : '—'), kv2('رأس المال', c.amount != null ? money(c.amount) : '—'), kv2('العائد', rateTxt(c)),
        kv2('البداية', c.start ? day(c.start) : '—'), kv2('النهاية', c.maturity ? day(c.maturity) : '—')]),
      el('div', { class: 'pc-pr' }, [el('div', { class: 'pc-bar' }, [el('i', { style: 'width:' + pct + '%' })]), el('div', { class: 'pc-prs' }, [el('span', {}, ['صُرف ', el('b', { text: num(P0.length) + ' من ' + num(R0.length) }), ' · ', ltr(money(amt(P0)))]), el('span', {}, ['بقي ', el('b', { text: num(D0.length + E0.length) }), ' · ', ltr(money(amt(D0) + amt(E0)))])])]),
      el('div', { class: 'pc-tw' }, [el('table', { class: 'pc-tb' + (hasCap ? ' has-cap' : '') }, [el('thead', {}, [el('tr', {}, head.map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, show.map(rowOf))])]),
      V.length > show.length || (open && V.length > 4) ? el('button', { type: 'button', class: 'pc-more', 'data-live-ok': '', onclick: function () { S.open[c.id || c.req_no] = !open; draw(k); } }, [open ? 'عرض أقل' : 'عرض الكل (' + num(V.length) + ')']) : null]); };
  return [kpis(K, S.f, function (v) { S.f = v; draw(k); }), tools(k, M.ph || 'بحث…'), G.length ? el('div', { class: 'pc-list' }, G.map(card)) : empty('لا دفعات هنا', S.f === 'all' ? 'تظهر الدفعات بعد اعتماد المشاركات.' : 'غيّر الفلتر لعرض دفعات أخرى.', 'coins')];
}
function scRec(s, who, acts) { var e0 = scSt(s), late = scLate(s); return recCard('coins', st(SC_ST, e0)[1], s.req_no + ' · الدفعة ' + num(s.seq), who || '', pill(SC_ST, e0),
  [['تاريخ الاستحقاق', s.due_date ? day(s.due_date) : '—'], ['الربح', money(s.profit)], Number(s.capital) > 0 ? ['رأس المال', money(s.capital)] : null, ['إجمالي الدفعة', money(s.total)], s.paid_at ? ['صُرفت في', day(s.paid_at)] : null], acts, [late ? el('span', { class: 'egl-pill is-red', text: 'متأخرة ' + scDays(late) }) : null]); }
var FEE_ST = { pending: ['قيد الانتظار', 'saffron'], paid: ['مدفوع', 'green'], cancelled: ['ملغى', 'slate'] };
var DEP_ST = { pending_receipt: ['بانتظار رفع الإيصال', 'saffron'], pending_review: ['بانتظار المراجعة', 'saffron'], verifying: ['جاري التحقق', 'blue'], needs_changes: ['بانتظار الاستكمال', 'violet'], pending_approval: ['بانتظار الاعتماد', 'blue'],
  approved: ['تمت الموافقة', 'violet'], credited: ['تمت إضافة الرصيد', 'green'], completed: ['مكتمل', 'teal'], rejected: ['مرفوض', 'red'], cancelled: ['ملغي', 'slate'] };
var WD_ST = { partner: ['بانتظار موافقة الشريك', 'violet'], draft: ['قيد الإنشاء', 'saffron'], review: ['قيد المراجعة', 'saffron'], approved: ['تمت الموافقة', 'blue'], transferring: ['جاري التحويل', 'violet'], completed: ['مكتمل', 'green'], rejected: ['مرفوض', 'red'] };
var LK = { deposit: ['إيداع', 'arrow-down', 'green'], profit: ['أرباح', 'coins', 'saffron'], participation: ['مشاركة', 'handshake', 'violet'], withdrawal: ['سحب', 'arrow-up', 'blue'], deduction: ['خصم', 'x-circle', 'red'] };
/* v1819: نوعا الفرص (قرار المشرف العام 2026-12-12) — الرموز ثابتة والأسماء من «إعدادات الشراكات» */
var OTY = [['extended', 'شراكة العائد الثابت', 'coins', 'saffron', 'عائد ثابت ومدة محددة'], ['partnership', 'شراكة مرتبطة بعميل', 'handshake', 'blue', 'نصيبه مع كل سداد من العميل']];
var monTxt = function (v) { var n = Number(v) || 0; return n === 1 ? 'كل شهر' : n === 2 ? 'كل شهرين' : n <= 10 ? 'كل ' + num(n) + ' أشهر' : 'كل ' + num(n) + ' شهرًا'; };
var OTL = function (t, lb) { return lb || (OTY.filter(function (x) { return x[0] === t; })[0] || [0, t || ''])[1]; };
/* نفس تسميات المنصة (pqapi.js · pq-staff.js) */
var WORK = { gov_civil: 'موظف مدني', gov_military: 'موظف عسكري', company: 'موظف قطاع خاص', investor: 'مستثمر', retired: 'متقاعد', housewife: 'ربة منزل', student: 'طالب' };
var INCOME = { salary: 'راتب', assets_investments: 'أصول / استثمارات', student_reward: 'مكافأة طلاب', citizen_account: 'حساب المواطن', social_security: 'الضمان' };
var LISTS = { opp_type: ['أنواع الفرص', 'storefront', 'violet'], sub_type: ['أنواع الاشتراك', 'seal-check', 'saffron'], guarantee: ['أنواع الضمان', 'shield-check', 'navy'], risk: ['فئات المخاطرة', 'warning', 'red'], payout: ['دورية الصرف', 'calendar-check', 'teal'],
  fee_item: ['بنود رسوم الخدمة', 'receipt', 'teal'], deposit_fee: ['رسوم الإيداع عبر بوابة الدفع', 'arrow-down', 'green'],
  dep_return: ['ردود إعادة طلب الإيداع', 'arrow-counter-clockwise', 'saffron'], dep_reject: ['ردود رفض طلب الإيداع', 'x-circle', 'red'], hold_reason: ['أسباب تعليق المبالغ', 'lock-key', 'saffron'], hold_dur: ['مدد التقييد عند الاعتماد', 'timer', 'saffron'], hold_release: ['ردود فك القيد', 'key', 'green'] };
function st(map, k) { return map[k] || [k || '—', 'slate']; }
function pill(map, k) { var s = st(map, k); return el('span', { class: 'egl-pill is-' + s[1], text: s[0] }); }

/* ───────── قوالب ───────── */
function head(t, sub, g, tone, acts) {
  return el('div', { class: 'egl-head' }, [el('div', { class: 'egl-head-t' }, [tile(g, tone, 'is-lg'), el('div', {}, [t ? el('b', { text: t }) : null, sub ? el(t ? 'small' : 'span', { class: t ? null : 'egl-head-s', text: sub }) : null])]),
    acts && acts.length ? el('div', { class: 'par-acts' }, acts) : null]);
}
/* بطاقات الملخص: [مفتاح, العنوان, العدد/القيمة, أيقونة, لون] — قابلة للنقر = الفلتر */
var KT = { 'k-char': 'graphite', 'k-grey': 'slate' }; /* ألوان بطاقات الحالات بقالب «عرض سعر مبدئي» (TONEK) */
function kpis(items, cur, pick) {
  items = (items || []).filter(Boolean); /* v1806: عناصر شرطية */
  return el('div', { class: 'egl-kpis par-k', style: '--n:' + Math.min(items.length, 6), role: pick ? 'group' : null, 'aria-label': pick ? 'تصفية' : null }, items.map(function (c) {
    var on = pick && cur === c[0], kids = [tile(c[3], KT[c[4]] || c[4]), el('span', { class: 'egl-kpi-t' }, [el('b', {}, [typeof c[2] === 'object' && c[2] ? c[2] : ltr(c[2])]), el('small', { text: c[1] })])];
    return pick ? el('button', { type: 'button', class: 'egl-kpi is-' + c[4] + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { pick(c[0]); } }, kids)
      : el('div', { class: 'egl-kpi is-' + c[4] }, kids);
  }));
}
function seg(opts, cur, on, lab) { return el('div', { class: 'par-seg', role: 'group', 'aria-label': lab || 'الترتيب' }, opts.map(function (o) { return el('button', { type: 'button', class: cur === o[0] ? 'is-on' : '', 'aria-pressed': cur === o[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { on(o[0]); } }, [o[1]]); })); }
function tools(k, ph, extra) {
  var S = P[k].S;
  var q = el('input', { class: 'par-q-in', type: 'search', placeholder: ph, 'aria-label': ph, value: S.q || '', 'data-q': k, oninput: function (e) { S.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(function () { draw(k); var i = P[k].R.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
  return el('div', { class: 'par-ltb' }, [el('label', { class: 'par-q' }, [ui('magnifying-glass', 17), q])].concat(extra || []));
}
function tabs(items, cur, on) {
  return el('div', { class: 'tqn-st is-s par-tabs', role: 'tablist' }, items.map(function (it) {
    return el('button', { type: 'button', role: 'tab', class: 'tqn-st-b' + (cur === it[0] ? ' is-on' : ''), 'aria-selected': cur === it[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { on(it[0]); } },
      [el('span', { text: it[1] })].concat(it[2] !== undefined && it[2] !== null ? [el('i', { text: String(it[2]) })] : []));
  }));
}
function row(o) {
  var go = function (ev) { if (ev && ev.target && ev.target.closest && ev.target.closest('button,a')) return; if (o.go) o.go(); };
  return el('article', { class: 'par-row' + (o.go ? ' is-go' : ''), tabindex: o.go ? '0' : null, onclick: go, onkeydown: function (ev) { if (ev.key === 'Enter') go(); } }, [
    tile(o.g, o.tone),
    el('div', { class: 'par-rb' }, [el('div', { class: 'par-rt' }, [el('b', { text: o.t })].concat(o.tags || [])), o.meta && o.meta.length ? el('div', { class: 'par-meta' }, o.meta.filter(Boolean).map(function (m) { return el('span', {}, [m[0] + ' ', el('b', {}, [m[1] && m[1].nodeType ? m[1] : ltr(m[1])])]); })) : null, o.sub ? el('small', { class: 'par-mut', text: o.sub }) : null]),
    o.side ? el('div', { class: 'par-rs' }, o.side.filter(Boolean)) : null,
    o.acts ? el('div', { class: 'par-ra' }, o.acts.filter(Boolean)) : o.go ? el('span', { class: 'par-go', 'aria-hidden': 'true' }, [o.goT || 'التفاصيل', ui('caret-left', 14)]) : null]);
}
function prog(p) { var v = Math.max(0, Math.min(100, Number(p) || 0)); return el('span', { class: 'par-prog', role: 'progressbar', 'aria-valuenow': String(v), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [el('i', { style: 'width:' + v + '%' })]); }
function empty(t, sub, g) { return el('div', { class: 'egl-empty' }, [tile(g || 'check-circle', 'slate'), el('b', { text: t }), sub ? el('small', { text: sub }) : null]); }
function list(rows, e1, e2) { return el('div', { class: 'par-list' }, rows === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : rows.length ? rows : [empty(e1, e2)]); }
function kv(pairs) { return el('dl', { class: 'par-kv' }, pairs.filter(Boolean).map(function (p) { return el('div', {}, [el('dt', { text: p[0] }), el('dd', {}, [blank(p[1]) ? '—' : p[1] && p[1].nodeType ? p[1] : ltr(p[1])])]); })); }
function card(t, g, tone, kids, acts) { return el('section', { class: 'egl-card par-card' }, [el('div', { class: 'par-ch' }, [tile(g, tone, 'is-s'), el('b', { text: t }), acts ? el('span', { class: 'par-acts' }, acts) : null])].concat(kids)); }
function table(hd, rows, cls) { return el('div', { class: 'par-tw' }, [el('table', { class: 'par-tbl' + (cls ? ' ' + cls : '') }, [el('thead', {}, [el('tr', {}, hd.map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, rows.map(function (r) { return el('tr', {}, r.map(function (c) { return el('td', {}, [c === null || c === undefined || c === '' ? '—' : c && c.nodeType ? c : ltr(c)]); })); }))])]); }
function note(t, bad) { return el('div', { class: 'par-note' + (bad ? ' is-bad' : ''), role: bad ? 'alert' : null, text: t }); }
function fld(label, input, hint, wide) { return el('label', { class: 'par-fld' + (wide ? ' is-w' : '') }, [el('span', { text: label }), input, hint ? el('small', { text: hint }) : null]); }
function inp(type, val, o) { o = o || {}; return el('input', { type: type, value: val == null ? '' : val, dir: o.ltr || type === 'date' ? 'ltr' : null, inputmode: type === 'text' && o.num ? 'decimal' : null, placeholder: o.ph || null, min: o.min, step: o.step, oninput: o.on || null }); }
function sel(opts, val, ph, on) { var s = el('select', { onchange: on || null }, [ph ? el('option', { value: '', text: ph }) : null].concat(opts.map(function (o) { return el('option', { value: o[0], text: o[1] }); }))); s.value = val == null ? '' : val; return s; }
function chips(opts, cur, on) { return el('div', { class: 'par-chips' }, opts.map(function (o) { return el('button', { type: 'button', class: cur === o[0] ? 'is-on' : '', 'aria-pressed': cur === o[0] ? 'true' : 'false', 'data-live-ok': '', onclick: function () { on(o[0]); } }, [o[1]]); })); }
function bars(rows, fmt) { var mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(Number(r[1]) || 0); }).concat([1])); return el('div', { class: 'par-bars' }, rows.map(function (r) { return el('div', { class: 'par-bar' }, [el('span', { text: r[0] }), el('span', { class: 'par-bar-t' }, [el('i', { class: 'is-' + (r[2] || 'teal'), style: 'width:' + Math.round(Math.abs(Number(r[1]) || 0) / mx * 100) + '%' })]), el('b', {}, [ltr(fmt ? fmt(r[1]) : r[1])])]); })); }
function search(rows, q, f) { q = String(q || '').trim().toLowerCase(); return !q ? rows : rows.filter(function (r) { return f(r).join(' ').toLowerCase().indexOf(q) >= 0; }); }
function cnt(rows, f) { return rows ? rows.filter(f).length : '—'; }
function sum(rows, f) { return (rows || []).reduce(function (a, r) { return a + (Number(f(r)) || 0); }, 0); }

function pop(ok, title, lines) {
  var box = el('div', { class: 'par-ov is-c', role: 'dialog', 'aria-modal': 'true' }, [el('div', { class: 'par-pop' }, [tile(ok === true ? 'check-circle' : 'x-circle', ok === true ? 'green' : 'red', 'is-lg'), el('b', { text: title })].concat((lines || []).map(function (l) { return el('span', { class: 'par-mut', text: l }); }), [btn('حسنًا', { cls: 'is-pri', on: function () { box.remove(); } })]))]);
  document.body.appendChild(box);
}
function popGo(title, lines, label, go) { var box = el('div', { class: 'par-ov is-c', role: 'dialog', 'aria-modal': 'true' }, [el('div', { class: 'par-pop' }, [tile('check-circle', 'green', 'is-lg'), el('b', { text: title })].concat((lines || []).map(function (l) { return el('span', { class: 'par-mut', text: l }); }), [el('div', { class: 'par-acts is-end' }, [btn('لاحقًا', { on: function () { box.remove(); } }), btn(label, { cls: 'is-pri', ic: 'bank', on: function () { box.remove(); go(); } })])]))]);
  document.body.appendChild(box); }
/* لوحة جانبية (ورقة سفلية في الجوال) — الإضافة والتعديل والقرار */
var DR = null;
function closeDr() { if (DR) { DR.remove(); DR = null; document.removeEventListener('keydown', escDr); } }
function escDr(e) { if (e.key === 'Escape') closeDr(); }
function drawer(o) {
  closeDr();
  var msg = el('div', { class: 'par-dr-m', role: 'status' });
  var ov = el('div', { class: 'par-ov' + (o.fit ? ' is-c' : ''), 'data-live-ok': '', onclick: function (e) { if (e.target === ov) closeDr(); } }, [el('aside', { class: 'par-dr' + (o.wide ? ' is-wide' : '') + (o.fit ? ' is-fit' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.t }, [
    el('div', { class: 'par-dr-h' }, [tile(o.g, o.tone), el('div', {}, [el('b', { text: o.t }), o.sub ? el('small', { text: o.sub }) : null]), el('button', { type: 'button', class: 'par-x', 'aria-label': 'إغلاق', 'data-live-ok': '', onclick: closeDr }, [ui('x', 18)])]),
    el('div', { class: 'par-dr-b' }, o.body.filter(Boolean)), msg, el('div', { class: 'par-dr-f' }, (o.foot || []).filter(Boolean))])]);
  DR = ov; document.body.appendChild(ov); document.addEventListener('keydown', escDr);
  return { msg: function (t) { msg.textContent = t || ''; msg.classList.toggle('is-on', !!t); }, foot: function (L) { var f = ov.querySelector('.par-dr-f'); if (!f) return; f.innerHTML = ''; (L || []).filter(Boolean).forEach(function (x) { f.appendChild(x); }); } };
}
async function act(b, d, fn, done) {
  if (b) b.disabled = true; if (d) d.msg('');
  try { await fn(); closeDr(); if (done) done(); }
  catch (e) { if (d) d.msg(e.message); else pop(false, 'تعذّر تنفيذ الإجراء', [e.message]); }
  finally { if (b) b.disabled = false; }
}
function printDoc(title, sub, secs) {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var h = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;color:#0F1B33;margin:28px}h1{font-size:20px;margin:0 0 4px}p{color:#5B6B7C;margin:0 0 18px;font-size:13px}h2{font-size:15px;margin:18px 0 8px}table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #D4DEEA;padding:7px 8px;text-align:right}th{background:#F3F6F9}td.n{direction:ltr;text-align:left;white-space:nowrap}footer{margin-top:24px;font-size:11px;color:#7C8899}.tx{font-size:13px;line-height:1.9}.tx .egl-kpi-ic,.tx svg{display:none}.tx h4{font-size:14px;margin:14px 0 4px}.tx h4 i{display:none}.tx h5{font-size:13px;margin:8px 0 2px;color:#0E7C70}.tx ol{padding-inline-start:22px;margin:4px 0}.tx ul{margin:2px 0}.tx .ivs-li{margin:4px 0}.tx .ivs-bt{display:none}.tx .par-mut{color:#334155}</style></head><body><h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p>';
  secs.forEach(function (s) { if (s.html != null) { h += (s.t ? '<h2>' + esc(s.t) + '</h2>' : '') + '<div class="tx">' + s.html + '</div>'; return; } h += (s.t ? '<h2>' + esc(s.t) + '</h2>' : '') + '<table><thead><tr>' + s.hd.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + s.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (s.n && s.n.indexOf(i) >= 0 ? ' class="n"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; });
  h += '<footer>منصة تيرا للخدمات المتكاملة — صدر في ' + esc(day(new Date().toISOString())) + '</footer></body></html>';
  var w = window.open('', '_blank'); if (!w) { pop(false, 'تعذّر فتح نافذة الطباعة', ['اسمح بالنوافذ المنبثقة لهذا الموقع.']); return; }
  w.document.open(); w.document.write(h); w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) { void e; } }, 300);
}

/* ───────── إطار الصفحات ───────── */
var P = {};
function draw(k) {
  var p = P[k]; if (!p) return; css(); upLim(); crumbs(k);
  p.R.innerHTML = '';
  var kids = [];
  try { kids = p.view(p.S, k) || []; } catch (e) { try { console.error('[par]', e); } catch (x) { void x; } kids = [note('تعذّر عرض الصفحة: ' + ((e && e.message) || ''), true)]; }
  if (p.err) p.R.appendChild(note(p.err, true));
  kids.forEach(function (c) { if (c) p.R.appendChild(c); });
}
function reload(k) { var p = P[k]; if (!p || !p.load) { draw(k); return Promise.resolve(); } p.at = Date.now(); p.err = '';
  /* أول فتح قد يسبق جاهزية الجلسة (دور الحساب) — يُعاد التحميل مرة واحدة تلقائيًا، ولا يُحفظ الخطأ لزيارة لاحقة */
  return Promise.resolve().then(function () { return p.load(p.S, k); }).then(function () { p.retry = 0; }, function (e) { p.err = (e && e.message) || 'تعذّر تحميل البيانات.'; p.at = 0;
    if (!p.retry) { p.retry = 1; setTimeout(function () { if (document.body.contains(p.R)) reload(k); }, 2000); } }).then(function () { draw(k); }); }
function crumbs(k) { var p = P[k]; window.__tqnSub = function () { if (!document.body.contains(p.R)) return null; var S = p.S; if (!S.id || !S.crumb) return null; var A = [[S.crumb, null]]; A.root = function () { S.id = null; S.x = null; S.tab = ''; draw(k); }; return A; }; }
function page(k, t, ic, up, view, load) {
  /* v1860: صفحات الشركاء مربوطة بالخادم فعلًا — data-live-ok يمنع حاجز «لم يُنفَّذ شيء» من اعتراض أزرارها (كان يمنع «إرسال الرمز» و«إرسال الطلب») */
  P[k] = { R: el('div', { class: 'par', 'data-par': k, 'data-live-ok': '' }), S: { f: 'all', q: '', sort: 'new' }, view: view, load: load, at: 0 };
  var run = function () { var p = P[k]; if (!document.body.contains(p.R)) { p.S.fInit = false; p.S.view = ''; if (p.S.id) { p.S.id = null; p.S.x = null; p.S.tab = ''; p.S.busy = false; } } /* الرجوع للصفحة من صفحة أخرى يفتح القائمة لا آخر طلب */
    if (!p.at || Date.now() - p.at > 20000) reload(k); else draw(k); return p.R; };
  var reg = function () { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page(k, t, ic, run, up); return true; } return false; };
  if (!reg()) (window.__crqQ = window.__crqQ || []).push(reg);
}
function goTo(k) { try { window.__teraApp.go('other', k); } catch (e) { void e; } }
/* v1873: «المعاملات المالية» و«سجل السحوبات» صارتا ضمن «كشف الحساب» — الروابط القديمة تنقل إليه بالفلتر */
function toStmt(to, f) { setTimeout(function () { if (P[to]) P[to].S.f = f; goTo(to); }, 0); return [note('هذه الصفحة صارت ضمن «كشف الحساب» — جارٍ نقلك…')]; }
function open(k, id, crumb) { var S = P[k].S; S.id = id; S.crumb = crumb; S.x = null; S.tab = ''; S.busy = false; draw(k); try { window.scrollTo(0, 0); } catch (e) { void e; } }

/* ───────── أجزاء مشتركة: الفرصة والمشاركة والعميل ───────── */
function oppRow(o, go, admin) {
  return row({ g: 'storefront', tone: 'violet', t: o.title || o.opp_no, tags: [el('span', { class: 'egl-pill is-violet', text: o.opp_type_label || o.opp_type })],
    meta: [['', o.opp_no], o.offer_from ? ['فترة الطرح', day(o.offer_from) + ' – ' + day(o.offer_to)] : null, ['الأسهم', num(o.shares)], ['قيمة السهم', money(o.share_price)], ['رأس المال', money(o.capital)], o.months ? ['المدة', num(o.months) + ' شهر'] : null, o.payout_label ? ['الصرف', o.payout_label] : null],
    side: [pill(OPP_ST, o.status), prog(o.fill_pct), el('small', { class: 'par-mut' }, ['اكتمال ', ltr((Number(o.fill_pct) || 0) + '%')])], go: go, goT: admin ? 'فتح' : 'التفاصيل' });
}
/* v1867: بطاقة سجل موحّدة — الرقم والحالة، ثم سطر الوصف، ثم الحقول بأسمائها في عمودين، ثم الأزرار */
function recCard(g, tone, head, sub, pl, F, acts, tags) { return el('div', { class: 'pf-rec' }, [el('div', { class: 'pf-rec-h' }, [tile(g, tone), el('b', {}, [ltr(head)]), pl]), sub ? el('div', { class: 'pf-rec-s' }, [sub]) : null, tags && tags.filter(Boolean).length ? el('div', { class: 'pf-rec-t' }, tags.filter(Boolean)) : null,
  el('dl', { class: 'pf-rec-g' }, F.filter(function (f) { return f && f[1] !== undefined && f[1] !== null && f[1] !== ''; }).map(function (f) { return el('div', { class: f[2] || '' }, [el('dt', { text: f[0] }), el('dd', {}, [f[1]])]); })), acts && acts.filter(Boolean).length ? el('div', { class: 'pf-rec-f' }, acts.filter(Boolean)) : null]); }
function ctrRow(c, go, admin, onOk) {
  var op = c.opp ? ocOT(c.opp.opp_no, c.opp.title) : '';
  return recCard('handshake', 'violet', c.req_no, [op, admin && c.partner ? ' · ' + (c.partner.full_name || c.partner.tera_id) : ''].join(''), pill(CT_ST, c.status),
    [['رأس المال', money(c.amount)], ['الأسهم', c.shares ? num(c.shares) + ' × ' + money(c.share_price) : ''], ['الربح الشهري', c.monthly_profit ? money(c.monthly_profit) : ''], ['أرباحها كاملة', c.total_profit ? money(c.total_profit) : ''], ['أول ربح', c.first_profit_date ? day(c.first_profit_date) : '—'], ['الاستحقاق', c.maturity_date ? day(c.maturity_date) : '—']],
    [btn('فتح', { ic: 'caret-left', on: go }), onOk && c.status === 'pending' ? btn('اعتماد', { cls: 'is-pri', ic: 'check-circle', on: onOk }) : null],
    [c.opp && c.opp.opp_type_label ? el('span', { class: 'egl-pill is-violet', text: c.opp.opp_type_label }) : null, c.sub_type_label ? el('span', { class: 'egl-pill is-saffron', text: c.sub_type_label }) : null, admin && c.source === 'partner' && c.status === 'pending' ? el('span', { class: 'egl-pill is-blue', text: 'طلب من الشريك' }) : null]);
}
function ctrRow0(c, go, admin) {
  return row({ g: 'handshake', tone: 'violet', t: c.req_no + (c.opp ? ' · ' + (c.opp.title || c.opp.opp_no) : ''), tags: [c.opp ? el('span', { class: 'egl-pill is-violet', text: c.opp.opp_type_label || '' }) : null, c.sub_type_label ? el('span', { class: 'egl-pill is-saffron', text: c.sub_type_label }) : null, admin && c.source === 'partner' && c.status === 'pending' ? el('span', { class: 'egl-pill is-blue', text: 'طلب من الشريك' }) : null],
    meta: [admin && c.partner ? ['الشريك', c.partner.full_name || c.partner.tera_id] : null, ['الأسهم', num(c.shares)], ['الربح الشهري', money(c.monthly_profit)], ['أول ربح', day(c.first_profit_date)], ['الاستحقاق', day(c.maturity_date)]],
    side: [pill(CT_ST, c.status), el('b', { class: 'par-amt' }, [ltr(money(c.amount))])], go: go, goT: 'فتح' });
}
function yn(v) { var s = String(v == null ? '' : v).toLowerCase(); return ['yes', 'true', '1', 'نعم'].indexOf(s) >= 0 ? 'نعم' : ['no', 'false', '0', 'لا'].indexOf(s) >= 0 ? 'لا' : (v == null ? '' : String(v)); }
function incomes(v) { var a = Array.isArray(v) ? v : v ? [v] : []; return a.map(function (x) { return typeof x === 'string' ? INCOME[x] || x : x && (INCOME[x.k || x.type || x.source] || x.label || x.name) || ''; }).filter(Boolean).join('، '); }
function clientCard(ci) {
  var c = (ci && ci.client) || {};
  if (!ci) return [empty('لا عميل مرتبط بالفرصة', 'تُربط الفرصة بعقد العميل من الإدارة.', 'user')];
  return [kv([['العمر', c.age ? c.age + ' سنة' : ''], ['الحالة الوظيفية', WORK[c.work_type] || c.work_type], ['القطاع', c.sector], ['جهة العمل', c.employer], ['المسمى الوظيفي', c.job_title],
    ['مصادر الدخل', incomes(c.income_sources)], ['الدخل الشهري', c.income ? money(c.income) : ''], ['عليه التزامات', yn(c.has_obligations)], ['إجمالي الالتزامات', c.obligations ? money(c.obligations) : '']]),
    note('لا يُعرض اسم العميل ولا هويته ولا وسائل تواصله.')];
}
function histCard(ci) {
  var h = (ci && ci.history) || {};
  return [kpis([['p', 'عقود سابقة', num(h.previous), 'file-text', 'blue'], ['c', 'مكتملة', num(h.completed), 'check-circle', 'green'], ['o', 'قائمة', num(h.open), 'hourglass-medium', 'saffron'],
    ['k', 'نسبة الالتزام بالسداد', h.commitment_pct === null || h.commitment_pct === undefined ? '—' : h.commitment_pct + '٪', 'seal-check', 'teal']])];
}
function reqCard(ci, admin) {
  var r = (ci && ci.request) || {};
  if (!ci) return [empty('لا طلب مرتبط', '', 'receipt')];
  return [kv([admin ? ['رقم عقد العميل', r.contract_no] : null, ['تاريخ الطلب', day(r.order_date)], ['نوع المنتج', r.product], ['الكمية', r.qty ? num(r.qty) : ''], ['قيمة المنتج', money(r.product_value)], ['سعر الوحدة', money(r.unit_price)], ['الإجمالي', money(r.total)], ['المدة', Number(r.months) ? ocMo(Number(r.months)) : ''], ['عدد الدفعات', r.payments]])];
}
/* v1869: خطة الصرف المتوقعة لمشاركة — من مواعيد الفرصة بحساب ivCalc نفسه الذي رآه الشريك (تحتاج IVR.inv) */
function ctrPlan(c, o) { if (!IVR.inv || !o) return null; var mo = Number(o.months) || 0, S = { t: o.opp_type, sh: Number(c.shares) || 0, sp: Number(c.share_price) || Number(o.share_price) || 0, rt: Number(o.rate_total) || 0, mr: mo ? (Number(o.rate_total) || 0) / mo : 0, mo: mo, fq: o.payout_code, pk: c.sub_type, fi: o.fee_items || [], fp: o.first_payout || '', pd: o.payout_day || null };
  var k0 = ivCalc(S, 'join'), fd = S.fp, rows = [];
  if (k0.n && fd) { var cp0 = !k0.fx, capE = cp0 ? Math.round(k0.cap / k0.n * 100) / 100 : 0, prE = Math.round(k0.prof / k0.n * 100) / 100;
    for (var i = 1; i <= k0.n; i++) { var last = i === k0.n; rows.push({ seq: i, due_date: k0.dy ? ocAddD(fd, i - 1) : ocAdd(fd, (i - 1) * k0.ev), capital: cp0 ? (last ? Math.round((k0.cap - capE * (k0.n - 1)) * 100) / 100 : capE) : 0, profit: last ? Math.round((k0.prof - prE * (k0.n - 1)) * 100) / 100 : prE }); } }
  return { S: S, k: k0, rows: rows, first: rows.length ? rows[0].due_date : null, mat: o.start_date && mo ? ocAdd(o.start_date, mo) : rows.length ? rows[rows.length - 1].due_date : null }; }
/* جدول الصرف بقالب الشريك نفسه (ivSch: الجدول + «ملخص ما تدفعه وما تستلمه») */
function planView(P) { var g = el('div', { class: 'ivs ivs-pt' }); g.innerHTML = ivSch(P.k, P.S, 'join'); return g; }
/* v1869: «الشراكة» أقسام منظّمة بدل قائمة حقول متصلة — الأرقام بلاطات، والمواعيد بلاطات، وبيانات الفرصة حقول مسمّاة */
function partView(c, o, L) {
  o = o || {}; var R0 = blank(o.rate_total) ? null : ocR(o), cap = Number(c.amount) || 0, pr = Number(c.total_profit) || 0;
  var T = function (g, tone, l, v, cls) { return el('div', { class: 'oc-t' + (cls ? ' ' + cls : '') }, [tile(g, tone), el('span', {}, [el('small', { text: l }), el('b', { text: v })])]); };
  var fld2 = function (F) { return el('dl', { class: 'pf-rec-g is-flat' }, F.filter(function (f) { return f && f[1] !== undefined && f[1] !== null && f[1] !== ''; }).map(function (f) { return el('div', { class: f[2] || '' }, [el('dt', { text: f[0] }), el('dd', {}, [f[1]])]); })); };
  return [card('الأرقام', 'coins', 'saffron', [el('div', { class: 'pd-g pd-3' }, [T('stack', 'slate', 'عدد الأسهم', num(c.shares) + ' سهمًا'), T('tag', 'teal', 'سعر السهم', money(c.share_price)), T('coins', 'saffron', 'رأس المال', money(cap)),
      T('trend-up', 'green', 'العائد', R0 ? (R0.b === 'term' ? ocP(R0.tot) + ' على كامل المدة' : ocP(R0.m) + ' شهريًا') : '—'), T('calendar-check', 'teal', 'الربح الشهري', c.monthly_profit ? money(c.monthly_profit) : '—'), T('chart-bar', 'green', 'أرباحها كاملة', money(pr))]),
      el('div', { class: 'pd-tot' }, [el('span', {}, [el('small', { text: 'يعود على الشريك في النهاية' }), el('b', { text: money(cap + pr) })]), el('em', { text: money(cap) + ' رأس مال + ' + money(pr) + ' أرباح' })])]),
    card('المواعيد', 'calendar-check', 'teal', [el('div', { class: 'pd-g pd-2' }, [T('hourglass-medium', 'violet', 'المدة', Number(o.months) ? ocMo(Number(o.months)) : '—'), T('arrows-clockwise', 'blue', 'دورية صرف الأرباح', o.payout_label || o.payout_mode || '—'),
      T('calendar-check', 'green', 'تاريخ أول ربح', c.first_profit_date ? day(c.first_profit_date) : (c.status === 'pending' ? 'يُحدَّد عند الاعتماد' : '—')), T('seal-check', 'saffron', 'تاريخ الاستحقاق', c.maturity_date ? day(c.maturity_date) : (c.status === 'pending' ? 'يُحدَّد عند الاعتماد' : '—'))])]),
    card('الفرصة والتصنيف', 'storefront', 'violet', [fld2([['رقم المشاركة', ltr(c.req_no)], ['الفرصة', ocOT(o.opp_no, o.title), 'is-w'], ['نوع الفرصة', o.opp_type_label || (c.opp && c.opp.opp_type_label) || L('opp_type', o.opp_type)], ['الباقة', c.sub_type_label || L('sub_type', c.sub_type)], ['فئة المخاطرة', o.risk_label || L('risk', o.risk)], ['قوة الضمانات', o.guar_strength_label || ''], ['الضمانات', o.guarantee_label || L('guarantee', o.guarantee), 'is-w'], ['المرجع', c.doc_ref || '']])]),
    ['active', 'extended', 'completed', 'ended'].indexOf(c.status) >= 0 ? card('المصروف والمتبقي', 'wallet', 'green', [el('div', { class: 'pd-g pd-2' }, [T('check-circle', 'green', 'الأرباح المصروفة', money(c.paid_profit || 0)), T('hourglass-medium', 'saffron', 'المتبقي', money(c.remaining || 0))])]) : null];
}
function partKV(c, o, L) {
  o = o || {};
  return kv([['رقم المشاركة', c.req_no], ['الفرصة', o.title && o.opp_no && o.title.indexOf(o.opp_no) >= 0 ? o.title : (o.opp_no || '') + (o.title ? ' — ' + o.title : '')] /* v1863: بلا تكرار رقم الفرصة إن كان في اسمها */, ['نوع الفرصة', o.opp_type_label || (c.opp && c.opp.opp_type_label) || L('opp_type', o.opp_type)], ['الباقة', c.sub_type_label || L('sub_type', c.sub_type)],
    ['عدد الأسهم', num(c.shares)], ['قيمة السهم', money(c.share_price)], ['رأس المال', money(c.amount)], ['العائد', blank(o.rate_total) ? '' : (function () { var R = ocR(o); return R.b === 'term' ? ocP(R.tot) + ' على كامل المدة' : ocP(R.m) + ' شهريًا' + (R.mo >= 12 ? ' · ' + ocP(R.y) + ' سنويًا' : ' · ' + ocP(R.tot) + ' على كامل المدة'); })()] /* v1863: لا «سنويًا» لمدة أقل من 12 شهرًا */, ['المدة', Number(o.months) ? ocMo(Number(o.months)) : ''],
    ['الربح الشهري', money(c.monthly_profit)], ['إجمالي الأرباح', money(c.total_profit)], ['رأس المال + الأرباح', money(c.total_with_capital)], ['دورية صرف الأرباح', o.payout_label || o.payout_mode],
    ['تاريخ أول ربح', day(c.first_profit_date)], ['تاريخ الاستحقاق', day(c.maturity_date)], ['الضمانات', o.guarantee_label || L('guarantee', o.guarantee)], ['قوة الضمانات', o.guar_strength_label], ['فئة المخاطرة', o.risk_label || L('risk', o.risk)],
    ['الأرباح المصروفة', money(c.paid_profit)], ['المتبقي', money(c.remaining)], ['المرجع', c.doc_ref]]);
}
function schTable(rows) { return rows.length ? el('div', { class: 'pf-tbw' }, [el('table', { class: 'pf-tb pf-tb6' }, [el('thead', {}, [el('tr', {}, ['#', 'التاريخ', 'رأس المال', 'الربح', 'الإجمالي', 'الحالة'].map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, rows.slice().sort(function (a, b) { return a.seq - b.seq; }).map(function (s) { var q = day(s.due_date).split(' '), y = q.length > 2 ? q.pop() : ''; return el('tr', {}, [el('td', { text: num(s.seq) }), el('td', { class: 'pf-tb-d' }, [el('b', { text: q.join(' ') }), y ? el('small', { text: y }) : null]), el('td', { class: 'pf-tb-n' }, [ltr(n2(s.capital))]), el('td', { class: 'pf-tb-a is-cr' }, [ltr(n2(s.profit))]), el('td', { class: 'pf-tb-n' }, [ltr(n2(s.total))]), el('td', {}, [pill(SC_ST, scSt(s))])]); }))])]) : empty('لا جدول بعد', ''); }
function feeTable(rows, L) { return rows.length ? table(['البند', 'القيمة شاملة الضريبة', 'عدد الأقساط', 'القسط', 'الحالة'], rows.map(function (f) { return [f.item_label || L('fee_item', f.item), money(f.amount_vat), f.months, money(f.monthly), pill(FEE_ST, f.status)]; })) : empty('لا رسوم على المشاركة', ''); }
/* v1819: الإقرارات التي وافق عليها الشريك عند دخوله — نسخة محفوظة بنصها وقت الموافقة */
/* v1826 (الإصدار الثالث): لقطة المشاركة وقت الدخول — الباقة والرسوم والقواعد والدليل كما وافق عليها الشريك، بقوالب العرض نفسها */
function snapSrc(d) { var sn = (d.contract && d.contract.snap) || {}; return { items: (d.guide || []).map(function (x) { return Object.assign({ grp: 'guide', active: true, locs: ['join'] }, x); }).concat((sn.rules || []).map(function (x) { return Object.assign({ grp: 'rules', active: true, locs: ['join'] }, x); })), lists: [] }; }
function snapCard(d) { var c = d.contract || {}, sn = c.snap || {}, pk = sn.pkg, F = sn.fees || [], vat = Number(sn.vat) || 0, tot = F.reduce(function (a, f) { return a + (Number(f.amount) || 0); }, 0) * (1 + vat / 100), n = Number(sn.payouts) || 0;
  if (!c.snap) return null;
  var h = '<div class="ivs-sum">' + [['الباقة', pk ? pk.label : 'بلا باقة'], ['سعر الباقة', pk && Number(pk.price) ? n2(pk.price) + ' ر.س' : 'مجانًا'], ['الرسوم مع الضريبة', n2(tot) + ' ر.س'], ['عدد الصرفات', n || '—'], ['يُخصم من كل صرف', n ? n2(tot / n) + ' ر.س' : '—']].map(function (k) { return '<div><small>' + k[0] + '</small><b>' + ivE(String(k[1])) + '</b></div>'; }).join('') + '</div>';
  h += pk && pk.body ? '<div class="par-mut">' + ivE(pk.body) + '</div>' : '';
  var x = el('div', { class: 'ivs ivs-pt' }); x.innerHTML = ivBlk('crown-simple', 'saffron', 'الباقة والرسوم وقت الدخول', h, '<span class="ivs-bd is-b">' + day(sn.at) + '</span>'); return x; }
function termsList(R) { return R.length ? el('div', { class: 'par-trm' }, R.map(function (t) { return el('div', { class: 'par-trm-i' }, [tile('check-circle', 'green', 'is-s'), el('div', {}, [el('b', { text: t.title }), t.body ? el('p', { text: t.body }) : null, el('small', { class: 'par-mut', text: 'وافق ' + day(t.accepted_at) })])]); })) : empty('لا إقرارات محفوظة', 'تُحفظ هنا الإقرارات التي يوافق عليها الشريك عند طلب الانضمام.', 'check-circle'); }
/* v1829: طريقة الدفع على المشاركة بانتظار الاعتماد — المحفظة: المبلغ محجوز «قيد التنفيذ» · التحويل البنكي: حوّل وارفع الإيصال */
function payBand(d, admin) { var c = d.contract || {}, sn = c.snap || {}, amt = (Number(c.shares) || 0) * (Number(c.share_price) || 0); if (c.status !== 'pending' || !sn.pay) return null;
  var bank = sn.pay === 'pay.bank', go = !admin && bank && typeof goTo === 'function' ? btn('طلب إيداع', { cls: 'is-pri', ic: 'bank', on: function () { var T = P['pt-dep'].S, me = ((window.__teraApp.me && window.__teraApp.me()) || {}).full_name || ''; T.F = Object.assign(depNewF(me), { amount: String(amt) }); T.view = 'new'; goTo('pt-dep'); } }) : null;
  return el('section', { class: 'par-hb is-solo ' + (bank ? 'is-blue' : 'is-violet') }, [el('div', { class: 'par-hb-h' }, [tile(bank ? 'bank' : 'lock-key', bank ? 'blue' : 'violet', 'is-s'), el('div', {}, [
    el('b', { text: bank ? 'الدفع بالتحويل البنكي — ' + money(amt) : money(amt) + ' محجوز من رصيد المحفظة — قيد التنفيذ' }),
    el('small', { text: bank ? (admin ? 'يُخصم من رصيد الشريك عند الاعتماد بعد اعتماد إيداعه — يلزم أن يكفي رصيده المتاح.' : 'حوّل المبلغ إلى حساب المنصة وارفع الإيصال من «طلب إيداع»، وبعد مطابقته يُعتمد دخولك ويُخصم من رصيدك.') : (admin ? 'يُخصم عند الاعتماد بقيد «مشاركة»، ويُفك الحجز إن رُفض الطلب أو أُلغي.' : 'يُخصم عند اعتماد الطلب ويُسجَّل في كشف حسابك، ويُعاد لرصيدك إن رُفض.') })]), go])]); }
/* v1835: التوقيع الإلكتروني على المشاركة — الموقّع وطريقته ووقته والرمزان، وصورة التوقيع (تُحمَّل مرة وتدخل في ملف PDF) */
var SGM = { draw: 'رسم باليد', type: 'كتابة الاسم' };
function signCard(d) { var c = d.contract || {}, sg = c.sign; if (!sg) return null; var at = function (t) { return t ? day(t) + ' · ' + new Date(t).toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) : '—'; };
  var img = el('div', { class: 'jf-padw sg-img' }, [sg.has_image ? note('جارٍ تحميل صورة التوقيع…') : el('div', { class: 'jf-typed', text: sg.name || '' })]);
  if (sg.has_image) { var put = function (src) { img.innerHTML = ''; img.appendChild(el('img', { src: src, alt: 'توقيع ' + (sg.name || '') })); };
    if (d.signImg) put(d.signImg); else rpc('par_contract_sign', { p_id: c.id }).then(function (r) { if (r && r.ok && r.sign && r.sign.image) { d.signImg = r.sign.image; put(d.signImg); } }, function () { img.innerHTML = ''; img.appendChild(note('تعذّر تحميل صورة التوقيع.', true)); }); }
  var box = el('div', { class: 'ivs' }); box.innerHTML = '<div class="oc-g is-2">' + ocT('note-pencil', 'violet', 'الموقّع', ivE(sg.name || '—')) + ocT('seal-check', 'green', 'وُقّع في', at(sg.at || c.signed_at))
    + ocT('envelope-simple', 'blue', 'رمز البريد', sg.email_at ? 'تحقق · ' + at(sg.email_at) : '—') + ocT('device-mobile', 'teal', 'رمز الواتساب', sg.wa_at ? 'تحقق · ' + at(sg.wa_at) : '—') + '</div>';
  return card('التوقيع الإلكتروني — ' + (SGM[sg.method] || 'توقيع'), 'note-pencil', 'violet', [box, img]); }
function signPrint(d) { var c = d.contract || {}, sg = c.sign; if (!sg) return null;
  return { t: 'التوقيع الإلكتروني', html: '<p>وقّع ' + ivE(sg.name || '') + ' إلكترونيًا (' + (SGM[sg.method] || 'توقيع') + ') في ' + day(sg.at || c.signed_at) + ' بعد التحقق برمزين: البريد الإلكتروني' + (sg.email_at ? ' (' + day(sg.email_at) + ')' : '') + ' والواتساب' + (sg.wa_at ? ' (' + day(sg.wa_at) + ')' : '') + '.</p>'
    + (d.signImg ? '<p><img src="' + d.signImg + '" alt="التوقيع" style="max-width:320px;border:1px solid #D4DEEA;border-radius:8px"></p>' : sg.method === 'type' ? '<p style="font-size:24px;font-style:italic">' + ivE(sg.name || '') + '</p>' : '') + (sg.terms ? '<p>' + ivE(sg.terms) + '</p>' : '') }; }
function ctrDetail(S, k, d, o) {
  /* d: { contract, opp, client, schedule, fees } — o: { L, admin, acts, schEdit, feeEdit } */
  var c = d.contract, T = S.tab || 'part';
  var hd = el('section', { class: 'egl-card par-dh' }, [el('div', { class: 'par-dh-r' }, [tile('handshake', 'violet', 'is-lg'), el('div', {}, [el('small', { class: 'par-mut' }, [ltr(c.req_no), o.admin && c.partner ? ' · ' + (c.partner.full_name || '') : '']), el('h2', {}, ocTiN((d.opp && (d.opp.title || d.opp.opp_no)) || c.req_no))]), pill(CT_ST, c.status)]),
    el('div', { class: 'par-acts' }, (o.acts || []).filter(Boolean))]);
  var body;
  if (T === 'part') body = [payBand(d, o.admin)].concat(lifeCards(d, o.admin, S, k), partView(c, d.opp, o.L), [signCard(d), snapCard(d)]);
  else if (T === 'cl') body = clientCard(d.client);
  else if (T === 'hist') body = histCard(d.client);
  else if (T === 'req') body = reqCard(d.client, o.admin);
  else if (T === 'sch') body = [o.schEdit ? el('div', { class: 'par-acts is-end' }, [o.schEdit]) : null].concat((d.schedule || []).length ? [schTable(d.schedule)] : (function () { /* v1869: قبل الاعتماد — الجدول المتوقع من مواعيد الفرصة بقالب الشريك */ if (!IVR.inv) { if (!S.invQ) { S.invQ = 1; rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; draw(k); }, function () { /* */ }); } return [note('جارٍ تجهيز الجدول المتوقع…')]; } var P0 = ctrPlan(c, d.opp); return P0 && P0.rows.length ? [el('div', { class: 'oc-st is-info' }, [tile('info', 'blue', 'is-s'), el('span', {}, [el('em', { text: c.status === 'pending' ? 'جدول متوقع' : 'لا جدول محفوظ' }), el('b', { text: c.status === 'pending' ? 'يُنشأ هذا الجدول عند اعتماد المشاركة — من مواعيد الفرصة' : 'هذا ما تنتجه مواعيد الفرصة' })])]), planView(P0)] : [empty('لا جدول بعد', 'لا يوجد «تاريخ أول صرف» في الفرصة أو المدة لا تنقسم على دورية الصرف.')]; })());
  else if (T === 'trm') body = [termsList(d.terms || []), (function () { var src = snapSrc(d); if (!src.items.length) return null; var g = el('div', { class: 'ivs ivs-pt' }); g.innerHTML = ivWith(src, function () { return ivRules({ t: d.opp && d.opp.opp_type }, 'join') + ivTerms('join', true); }); return g; })()];
  else body = [o.feeEdit ? el('div', { class: 'par-acts is-end' }, [o.feeEdit]) : null, feeTable(d.fees || [], o.L)];
  return [hd, el('section', { class: 'egl-card par-tw0' }, [tabs([['part', 'الشراكة']].concat(d.opp && d.opp.opp_type === 'extended' ? [] : [['cl', 'العميل'], ['hist', 'سجل العميل'], ['req', 'الطلب']], [['sch', d.opp && d.opp.opp_type === 'extended' ? 'جدول الصرف' : 'جدول التحصيل', (d.schedule || []).length], ['fee', 'الرسوم', (d.fees || []).length], ['trm', 'الإقرارات والشروط', (d.terms || []).length]]), T, function (t) { S.tab = t; draw(k); }), el('div', { class: 'par-tb' }, body.filter(Boolean))])];
}
/* v1847: دورة حياة المشاركة — العدّاد حتى نهاية المدة · قرار التجديد قبل النهاية · طلب إنهاء الشراكة قبل المدة (المشرف يحدد الغرامات والرسوم، والشريك يوافق أو يرفض) */
var EX_ST = { requested: ['قيد الدراسة', 'saffron'], offered: ['بانتظار موافقتك', 'violet'], accepted: ['وافق الشريك — قيد التسوية', 'teal'], declined: ['رفض الشريك العرض', 'slate'], rejected: ['رُفض الطلب', 'red'], cancelled: ['سُحب الطلب', 'slate'], settled: ['تمت التسوية', 'green'] };
var lcBox = function (cls, g, tone, em, b, sm, extra) { var x = el('div', { class: 'oc-st ' + cls + ' lc-c' }); x.innerHTML = ivT(g, tone, 'is-s') + '<span><em>' + em + '</em><b>' + b + '</b>' + (sm ? '<small>' + sm + '</small>' : '') + '</span>'; if (extra) x.querySelector(':scope > span:last-child').appendChild(extra); return x; }; /* v1870: الإضافة داخل نص البطاقة — كانت تدخل داخل أيقونتها فتكبر الأزرار وتتداخل */
function lifeCards(d, admin, S, k) { var c = d.contract || {}, end = c.end_date, out = [], again = function () { S.x = null; reload(k); };
  var daysTo = end ? Math.ceil((new Date(end + 'T00:00:00+03:00') - new Date()) / 864e5) : null;
  if (c.status === 'pending' && !admin) out.push(lcBox('is-info', 'hourglass-medium', 'violet', 'العدّاد', 'يبدأ العدّ بعد اعتماد طلبك', 'ستظهر هنا المدة المتبقية على نهاية شراكتك'));
  /* العدّاد: أيام وساعات ودقائق حتى نهاية المدة */
  if (c.status === 'active' && end && daysTo != null && daysTo > 0) { var cd = el('div', { class: 'lc-cd' }), tgt = new Date(end + 'T00:00:00+03:00').getTime();
    var paint = function () { var ms = Math.max(0, tgt - Date.now()), dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5), mm = Math.floor(ms % 36e5 / 6e4);
      cd.innerHTML = '<div class="lc-cdh">' + ivT('clock', 'blue', 'is-s') + '<span><em>المتبقي على نهاية الشراكة</em><b>تنتهي ' + ocD(end) + '</b></span></div><div class="lc-cdg">' + [[dd, 'يوم'], [hh, 'ساعة'], [mm, 'دقيقة']].map(function (x) { return '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div>'; };
    paint(); var tk = setInterval(function () { if (!cd.isConnected && cd.__on) { clearInterval(tk); return; } cd.__on = 1; paint(); }, 30000); out.push(cd); }
  /* قرار التجديد قبل النهاية — وإن لم يختر الشريك حتى النهاية يقرر المشرف (v1849) */
  if (c.status === 'active' && end && daysTo != null) { var rd = Number(c.renew_days) || 60, open = daysTo > 0 && daysTo <= rd, ch = c.renew_choice, byA = c.renew_by === 'admin', chW = ch === 'renew' ? 'التجديد' : 'عدم التجديد';
    var note = String(c.renew_note || '').replace(/\{أيام\}/g, rd);
    if (admin) { var ab = el('span', { class: 'jf-dra' }), setA = function (v) { var vw = v === 'renew' ? 'التجديد' : 'عدم التجديد'; return btn(v === 'renew' ? 'تحديد: تجديد' : 'تحديد: عدم التجديد', { cls: ch === v ? 'is-pri' : '', ic: v === 'renew' ? 'arrows-clockwise' : 'x-circle', on: function () {
        /* v1850: تأكيد القرار مع معاينة إشعار الشريك (19.14) قبل الإرسال */
        var pv = el('div', { class: 'par-dpv' }), ok = btn('تأكيد: ' + vw, { cls: 'is-pri', ic: 'check-circle', on: function () { act(ok, dr, async function () { await rpc('admin_par_contract_renew_set', { p_id: c.id, p_choice: v }); if (IVR.wN) IVR.wN('renew', c.id); }, again); } });
        var dr = drawer({ t: 'قرار التجديد', sub: c.req_no || '', g: 'arrows-clockwise', tone: v === 'renew' ? 'green' : 'slate', body: [lcBox('is-info', 'arrows-clockwise', v === 'renew' ? 'green' : 'slate', 'قرار المشرف', 'تحديد ' + vw + ' لهذه المشاركة', 'يُسجَّل باسمك ويصل الشريك إشعار بالقرار.'), pv], foot: [ok, IVR.pvB ? IVR.pvB(pv, { ev: 'renew', id: c.id, choice: v }) : null].filter(Boolean) }); } }); };
      if (daysTo <= 0 || open || ch) { ab.appendChild(setA('renew')); ab.appendChild(setA('no_renew')); }
      out.push(lcBox(ch ? 'is-ok' : daysTo <= 0 ? 'is-warn' : 'is-info', 'arrows-clockwise', ch === 'renew' ? 'green' : ch ? 'slate' : 'blue', 'قرار التجديد', ch ? (byA ? 'قرّر المشرف ' : 'اختار الشريك ') + chW : daysTo <= 0 ? 'انتهت المدة ولم يختر الشريك — القرار للمشرف' : 'لم يختر الشريك بعد',
        daysTo > 0 ? (open ? 'نافذة القرار مفتوحة — تبقّى ' + daysTo + ' يومًا' : 'يظهر للشريك قبل النهاية بـ ' + rd + ' يومًا') : 'انتهت المدة ' + ocD(end), ab)); }
    else if (open && !byA) { var bx = el('span', { class: 'jf-dra' }), pick = function (v) { return btn(v === 'renew' ? 'تجديد الشراكة' : 'عدم التجديد', { cls: ch === v ? 'is-pri' : '', ic: v === 'renew' ? 'arrows-clockwise' : 'x-circle', on: function () { act(null, null, function () { return rpc('par_contract_renew', { p_id: c.id, p_choice: v }); }, again); } }); };
      bx.appendChild(pick('renew')); bx.appendChild(pick('no_renew'));
      out.push(lcBox(ch ? 'is-ok' : 'is-warn', 'arrows-clockwise', ch ? 'green' : 'saffron', 'تبقّى ' + daysTo + ' يومًا على نهاية المدة', ch ? 'اخترت ' + chW + ' — يمكنك تغييره قبل ' + ocD(end) : 'هل تريد تجديد شراكتك؟', note, bx)); }
    else if (byA && ch) out.push(lcBox('is-ok', 'arrows-clockwise', 'green', 'قرار التجديد', 'حدّد الفريق ' + chW + ' لمشاركتك', ''));
    else if (daysTo <= 0 && !ch) out.push(lcBox('is-info', 'arrows-clockwise', 'blue', 'انتهت مدة الشراكة', 'سيتواصل معك الفريق ويُحدَّد ما يتم في مشاركتك', '')); }
  /* إنهاء الشراكة قبل المدة */
  var ex = c.exit, es = ex && EX_ST[ex.status];
  if (ex) { var info = []; if (ex.reason) info.push('السبب: ' + ex.reason); if (ex.penalty != null) info.push('الغرامة ' + n2(ex.penalty) + ' ر.س · الرسوم ' + n2(ex.fees) + ' ر.س · المستحق لك ' + n2(ex.net) + ' ر.س'); if (ex.admin_note) info.push(ex.admin_note);
    var acts = el('span', { class: 'jf-dra' });
    if (admin && ['requested', 'offered', 'declined'].indexOf(ex.status) >= 0) { var F = { p: ex.penalty != null ? String(ex.penalty) : '', f: ex.fees != null ? String(ex.fees) : '', n: ex.admin_note || '' };
      var form = el('div', { class: 'ivs-pg lc-f' }, [el('label', { class: 'ivs-pf' }, [el('small', { text: 'الغرامة (ر.س)' }), el('input', { class: 'ivs-in', lang: 'en', dir: 'ltr', inputmode: 'decimal', value: F.p, oninput: function (e) { F.p = e.target.value; } })]),
        el('label', { class: 'ivs-pf' }, [el('small', { text: 'الرسوم (ر.س)' }), el('input', { class: 'ivs-in', lang: 'en', dir: 'ltr', inputmode: 'decimal', value: F.f, oninput: function (e) { F.f = e.target.value; } })]),
        el('label', { class: 'ivs-pf' }, [el('small', { text: 'ملاحظة للشريك (اختياري)' }), el('input', { class: 'ivs-in', maxlength: '300', value: F.n, oninput: function (e) { F.n = e.target.value; } })])]);
      acts.appendChild(form);
      var ob = btn('عرض الغرامات والرسوم على الشريك', { cls: 'is-pri', ic: 'paper-plane-tilt', on: function () { var pp = nOf(F.p), ff = nOf(F.f); if (!(pp >= 0) || !(ff >= 0)) return pop(false, 'تعذّر الإرسال', ['اكتب الغرامة والرسوم (صفر إن لم توجد).']); if (pp + ff > Number(c.amount)) return pop(false, 'تعذّر الإرسال', ['الغرامة والرسوم أكبر من رأس المال.']);
        act(ob, null, async function () { await rpc('admin_par_exit_act', { p_req: ex.id, p_action: 'offer', p_penalty: pp, p_fees: ff, p_note: F.n || null }); if (IVR.wN) IVR.wN('exit', ex.id); }, again); } });
      var rb = btn('رفض الطلب', { cls: 'par-danger', ic: 'x-circle', on: function () { act(rb, null, async function () { await rpc('admin_par_exit_act', { p_req: ex.id, p_action: 'reject', p_note: F.n || null }); if (IVR.wN) IVR.wN('exit', ex.id); }, again); } });
      /* v1850: معاينة الإشعار قبل الإرسال — العرض (19.11) أو الرفض (19.12) بالقيم المكتوبة */
      var epv = el('div', { class: 'par-dpv' }), pvx = function (st) { return IVR.pvB ? IVR.pvB(epv, function () { return { ev: 'exit', id: ex.id, step: st, penalty: F.p, fees: F.f, note: F.n }; }) : null; }, pO = pvx('offered'), pR = pvx('rejected');
      if (pO) pO.lastChild && (pO.lastChild.textContent = 'معاينة إشعار العرض'); if (pR) pR.lastChild && (pR.lastChild.textContent = 'معاينة إشعار الرفض');
      acts.appendChild(el('span', { class: 'jf-dra' }, [ob, rb, pO, pR].filter(Boolean))); acts.appendChild(epv); }
    if (admin && ex.status === 'accepted') { var spv = el('div', { class: 'par-dpv' });
      acts.appendChild(el('span', { class: 'jf-dra' }, [btn('تمت التسوية', { cls: 'is-pri', ic: 'check-circle', on: function () { act(null, null, async function () { await rpc('admin_par_exit_act', { p_req: ex.id, p_action: 'settle' }); if (IVR.wN) IVR.wN('exit', ex.id); }, again); } }), IVR.pvB ? IVR.pvB(spv, { ev: 'exit', id: ex.id, step: 'settled' }) : null].filter(Boolean))); acts.appendChild(spv); }
    if (!admin && ex.status === 'offered') { acts.appendChild(btn('موافقة على الإنهاء', { cls: 'is-pri', ic: 'check-circle', on: function () { act(null, null, function () { return rpc('par_exit_decide', { p_req: ex.id, p_action: 'accept' }); }, again); } }));
      acts.appendChild(btn('رفض العرض', { ic: 'x-circle', on: function () { act(null, null, function () { return rpc('par_exit_decide', { p_req: ex.id, p_action: 'decline' }); }, again); } })); }
    if (!admin && ['requested', 'offered'].indexOf(ex.status) >= 0) acts.appendChild(btn('سحب الطلب', { cls: 'par-danger', ic: 'arrow-counter-clockwise', on: function () { act(null, null, function () { return rpc('par_exit_decide', { p_req: ex.id, p_action: 'cancel' }); }, again); } }));
    var hd = ex.status === 'offered' && !admin ? 'حُدِّدت الغرامات والرسوم — وافق أو ارفض' : ex.status === 'accepted' ? 'يُتاح المبلغ المستحق ' + ivCapT() : (es ? es[0] : ex.status);
    out.push(lcBox(ex.status === 'offered' ? 'is-warn' : ex.status === 'settled' || ex.status === 'accepted' ? 'is-ok' : 'is-info', 'flag', es ? es[1] : 'slate', 'إنهاء الشراكة قبل المدة · ' + (es ? es[0] : ''), hd, info.join(' · '), acts)); }
  if (!admin && c.status === 'active' && c.exit_on && (!ex || ['declined', 'rejected', 'cancelled'].indexOf(ex.status) >= 0)) { var eb = el('span', { class: 'jf-dra' });
    eb.appendChild(btn('طلب إنهاء الشراكة قبل المدة', { ic: 'flag', on: function () { var R = { t: '' }; var go = btn('إرسال الطلب', { cls: 'is-pri', ic: 'paper-plane-tilt', on: function () { act(go, dx, function () { return rpc('par_exit_request', { p_id: c.id, p_reason: R.t || null }); }, again); } });
      var dx = drawer({ t: 'طلب إنهاء الشراكة قبل المدة', sub: c.req_no || '', g: 'flag', tone: 'saffron', fit: true, body: [lcBox('is-warn', 'warning', 'saffron', 'قبل أن ترسل الطلب', 'لا يُنفَّذ الإنهاء إلا بموافقتك على الغرامات والرسوم', String(c.exit_note || '')), el('label', { class: 'ivs-pf' }, [el('small', { text: 'سبب الطلب (اختياري)' }), el('textarea', { class: 't2-input', rows: '3', maxlength: '1000', oninput: function (e) { R.t = e.target.value; } })])], foot: [go] }); } }));
    out.push(lcBox('is-info', 'flag', 'slate', 'إنهاء الشراكة قبل المدة', 'يمكنك طلب إنهاء شراكتك قبل نهايتها', 'تُحدَّد الغرامات والرسوم وتُعرض عليك قبل أي تنفيذ', eb)); }
  return out; }
function snapPrint(d) { var sn = (d.contract && d.contract.snap) || null; if (!sn) return null; var vat = Number(sn.vat) || 0, n = Number(sn.payouts) || 0;
  return { t: 'الباقة والرسوم وقت الدخول', hd: ['البند', 'الرسوم', 'مع الضريبة', 'قسط كل صرف'], n: [1, 2, 3], rows: [['الباقة: ' + (sn.pkg ? sn.pkg.label : 'بلا باقة'), '', '', '']].concat((sn.fees || []).map(function (f) { var a = Number(f.amount) || 0, v = a * (1 + vat / 100); return [f.label, n2(a), n2(v), n ? n2(v / n) : '—']; })) }; }
function snapPrintTx(d) { var sn = (d.contract && d.contract.snap) || {}, src = snapSrc(d), R = [];
  var rl = ivWith(src, function () { return ivRules({ t: d.opp && d.opp.opp_type }, 'join'); }); if (rl) R.push({ t: 'قواعد المشاركة', html: rl });
  if (sn.pledge) R.push({ t: 'الإقرار النهائي', html: '<p>' + ivE(sn.pledge) + '</p><p>وافق عليه الشريك في ' + day(sn.at) + '</p>' });
  var tr = (d.guide || []).length ? ivWith(src, function () { return ivTerms('join', false, null, true); }) : ''; if (tr) R.push({ t: 'الدليل الاسترشادي والشروط والأحكام', html: tr });
  return R; }
function printCtr(d, L) {
  var c = d.contract, o = d.opp || {}, cl = (d.client && d.client.client) || {}, r = (d.client && d.client.request) || {};
  printDoc('تفاصيل المشاركة ' + c.req_no, ocOT(o.opp_no, o.title), [
    { t: 'الشراكة', hd: ['البند', 'القيمة'], n: [1], rows: [['عدد الأسهم', num(c.shares)], ['قيمة السهم', money(c.share_price)], ['رأس المال', money(c.amount)], ['الربح الشهري', money(c.monthly_profit)], ['إجمالي الأرباح', money(c.total_profit)], ['رأس المال + الأرباح', money(c.total_with_capital)], ['تاريخ أول ربح', day(c.first_profit_date)], ['تاريخ الاستحقاق', day(c.maturity_date)], ['الباقة', c.sub_type_label || '—'], ['الضمانات', o.guarantee_label || L('guarantee', o.guarantee) || '—'], ['قوة الضمانات', o.guar_strength_label || '—'], ['فئة المخاطرة', o.risk_label || L('risk', o.risk) || '—']] },
    { t: 'العميل', hd: ['البند', 'القيمة'], rows: [['العمر', cl.age || '—'], ['الحالة الوظيفية', WORK[cl.work_type] || cl.work_type || '—'], ['جهة العمل', cl.employer || '—'], ['نوع المنتج', r.product || '—']] },
    snapPrint(d), signPrint(d),
    { t: 'جدول التحصيل', hd: ['#', 'التاريخ', 'رأس المال', 'الربح', 'الإجمالي', 'الحالة'], n: [2, 3, 4], rows: (d.schedule || []).map(function (s) { return [s.seq, day(s.due_date), n2(s.capital), n2(s.profit), n2(s.total), st(SC_ST, s.status)[0]]; }) }].concat(snapPrintTx(d)).filter(Boolean));
}
function noL(list, code) { return code || ''; }

/* ───────── نموذج «طلب إيداع» الكامل (تصوّر المشرف العام المعتمد 2026-12-10) — بقالب «سداد دفعة» في المنصة نفسها ─────────
 * حقول المطابقة مع كشف الحساب: الحساب المحوَّل إليه · صاحب الحساب المحوَّل منه (باسمي / باسم شخص آخر) واسمه وآخر 4 أرقام وصلته · البنك · التاريخ · الإيصالات.
 * الحقول والقوائم والتقويم من مكوّنات المنصة (__teraApp.kit): DS.input · DS.select · datePick · DS.fileGrid. */
function kit() { try { return window.__teraApp.kit(); } catch (e) { return null; } }
function todayIso() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function depNewF(me) { return { amount: '', date: '', time: '', ref: '', payer_type: 'self', payer_name: me || '', payer_last4: '', from_bank: '', payer_relation: '', to_account_id: '', files: [], miss: [] }; }
/* الاستكمال: النموذج نفسه معبّأ ببيانات الطلب المعاد — والمرفقات الجديدة تُضاف إلى الحالية */
function depFromRow(d) { return { amount: d.amount == null ? '' : String(d.amount), date: d.transfer_date || '', time: d.transfer_time || '', ref: d.ref_no || '', payer_type: d.payer_type || 'self', payer_name: d.payer_name || '', payer_last4: d.payer_last4 || '', from_bank: d.from_bank || '', payer_relation: d.payer_relation || '', to_account_id: d.to_account_id || '', files: [], miss: [], has: (d.files || []).filter(function (f) { return !f.replaced_at; }).length }; }
function depMiss(F, admin) {
  var m = [];
  if (admin && !F.user) m.push('user');
  if (!(nOf(F.amount) > 0)) m.push('amount');
  if (!F.date || F.date > todayIso()) m.push('date');
  if (!F.from_bank) m.push('from_bank');
  if (blank(F.payer_name)) m.push('payer_name');
  if (!/^[0-9]{4}$/.test(String(F.payer_last4 || ''))) m.push('payer_last4');
  if (!F.to_account_id) m.push('to_account_id');
  var keep = (F.has || 0) - Object.keys(F.rm || {}).length; /* v1801: ما بقي من المرفقات الحالية بعد الحذف والاستبدال */
  if (!F.files.length && keep <= 0) m.push('files');
  return m;
}
function depPayload(F) { return { amount: nOf(F.amount), date: F.date, time: F.time || null, ref: F.ref || null, from_bank: F.from_bank, payer_type: F.payer_type, payer_name: String(F.payer_name || '').trim(), payer_last4: F.payer_last4, payer_relation: F.payer_type === 'other' ? (F.payer_relation || null) : null, to_account_id: F.to_account_id }; }
var DEP_MSG = { user: 'اختر الشريك.', amount: 'أدخل المبلغ المحوَّل.', date: 'اختر تاريخ التحويل (لا يكون بعد اليوم).', from_bank: 'اختر البنك المحوَّل منه.', payer_name: 'اكتب اسم صاحب الحساب المحوَّل منه.',
  payer_last4: 'أربعة أرقام — آخر 4 أرقام من الحساب المحوَّل منه.', to_account_id: 'اختر الحساب الذي حوّلت إليه.', files: 'أرفق إيصال التحويل وأي أوراق أخرى.' };
/* حقل بقالب المنصة: t2-field وتسميته وتنبيه النقص تحته */
function tf(F, k, label, control, hint, wide) {
  var bad = F.miss.indexOf(k) >= 0;
  return el('div', { class: 't2-field is-edit' + (wide ? ' is-wide' : '') + (bad ? ' is-missing' : ''), 'data-k': k }, [el('span', { class: 't2-field-k', text: label }), control,
    bad ? el('span', { class: 't2-field-h is-bad', text: DEP_MSG[k] || 'مطلوب.' }) : hint ? el('span', { class: 't2-field-h', text: hint }) : null]);
}
function tsec(title, kids) { return el('section', { class: 't2-sec' }, [el('div', { class: 't2-group-h t2-sec-h' }, [el('span', { class: 't2-sec-tx' }, [el('h2', { class: 't2-group-t', text: title })])]), el('div', { class: 't2-sec-b' }, [el('div', { class: 't2-stack-tight' }, kids.filter(Boolean))])]); }
function bankCard(a) {
  if (!a) return null;
  var copy = el('button', { type: 'button', class: 'fx-copy', 'data-live-ok': '', onclick: function () { try { navigator.clipboard.writeText(String(a.iban || '').replace(/\s/g, '')); copy.textContent = 'نُسخ'; } catch (e) { void e; } } }, ['نسخ الآيبان']);
  return el('div', { class: 'fx-bankinfo' }, [el('div', { class: 'fx-bankinfo-h' }, [ui('bank', 18), el('b', { text: 'حوّل إلى: ' + (a.bank_name || '') })]),
    el('div', { class: 'fx-bankinfo-r' }, [el('span', { text: 'اسم المستفيد' }), el('b', { text: a.holder_name || '' })]),
    el('div', { class: 'fx-bankinfo-r' }, [el('span', { text: 'رقم الحساب (الآيبان)' }), el('b', { dir: 'ltr', text: String(a.iban || '').replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ') }), copy])]);
}
/* منطقة السحب والإفلات (t2-drop) لأكثر من ملف، وبطاقات الملفات المختارة (DS.fileCard) بزر إزالة */
function dropFiles(F, K, redraw, partner) {
  var add = function (list) { var big = [], bad = []; [].forEach.call(list || [], function (f) { if (partner && !pOk(f)) bad.push(f.name); else if (f.size > MAXB()) big.push(f.name); else F.files.push(f); }); F.miss = F.miss.filter(function (x) { return x !== 'files'; }); redraw(); if (bad.length) pop(false, 'صورة أو PDF فقط', bad); else if (big.length) pop(false, 'ملفات أكبر من ' + UPMB + ' ميغابايت', big); };
  if (partner) { /* v1804: زرّان فقط — كل زر يفتح نوعه */
    var pk = function (acc) { return el('input', { type: 'file', multiple: true, accept: acc, style: 'display:none', onchange: function (e) { add(e.target.files); e.target.value = ''; } }); };
    var iI = pk(ACC_IMG), iP = pk(ACC_PDF);
    var cards0 = F.files.length ? K.DS.fileGrid(F.files.map(function (f, i) { return K.DS.fileCard({ name: f.name, note: fsize(f.size), status: K.DS.button('إزالة', { size: 'sm', onClick: function () { F.files.splice(i, 1); redraw(); } }) }); })) : null;
    return el('div', { class: 'par-dropw' }, [el('div', { class: 'par-up2' }, [
      el('button', { type: 'button', class: 'par-up2-b', 'data-live-ok': '', onclick: function () { iI.click(); } }, [ui('image', 20), el('b', { text: 'صورة' }), el('small', { text: 'من المعرض أو الكاميرا' })]),
      el('button', { type: 'button', class: 'par-up2-b', 'data-live-ok': '', onclick: function () { iP.click(); } }, [ui('file-pdf', 20), el('b', { text: 'PDF' }), el('small', { text: 'ملف إيصال PDF' })]), iI, iP]),
      el('small', { class: 'par-mut', text: 'أكثر من ملف · حتى ' + UPMB + ' ميغابايت للملف' }), cards0]);
  }
  var inpF = el('input', { type: 'file', multiple: true, accept: ACCEPT, onchange: function (e) { add(e.target.files); e.target.value = ''; } });
  var zone = el('div', { class: 't2-drop', ondragover: function (e) { e.preventDefault(); zone.classList.add('is-over'); }, ondragleave: function () { zone.classList.remove('is-over'); }, ondrop: function (e) { e.preventDefault(); zone.classList.remove('is-over'); add(e.dataTransfer && e.dataTransfer.files); } }, [
    el('span', { class: 't2-drop-ic', 'aria-hidden': 'true' }, [ui('upload-simple', 20)]),
    el('span', { class: 't2-drop-b' }, [el('span', { class: 't2-drop-t', text: 'اسحب الإيصالات والأوراق هنا أو اخترها' }), el('span', { class: 't2-drop-h', text: 'أكثر من ملف · كل الصيغ المسموحة في المنصة · حتى ' + UPMB + ' ميغابايت للملف' })]),
    el('span', { class: 't2-drop-btn', 'aria-hidden': 'true', text: 'اختيارُ ملفّ' }), inpF]);
  var cards = F.files.length ? K.DS.fileGrid(F.files.map(function (f, i) { return K.DS.fileCard({ name: f.name, note: fsize(f.size), status: K.DS.button('إزالة', { size: 'sm', onClick: function () { F.files.splice(i, 1); redraw(); } }) }); })) : null;
  return el('div', { class: 'par-dropw' }, [zone, cards]);
}
/* v1801: المرفقات الحالية في طلب أُعيد للاستكمال — عرض · استبدال · حذف (تراجع قبل الإرسال)، والتنفيذ عند «إرسال بعد الاستكمال» */
function curFiles(F, o, K) {
  F.rm = F.rm || {}; F.rp = F.rp || {};
  return K.DS.fileGrid(o.cur.map(function (f) {
    var gone = !!F.rm[f.id], rep = F.rp[f.id];
    var pickI = el('input', { type: 'file', accept: ACC_P, style: 'display:none', onchange: function (e) { var n = e.target.files && e.target.files[0]; e.target.value = ''; if (!n) return; if (!pOk(n)) return pop(false, 'صورة أو PDF فقط', [n.name]); if (n.size > MAXB()) return pop(false, 'ملفات أكبر من ' + UPMB + ' ميغابايت', [n.name]);
      if (rep) F.files = F.files.filter(function (x) { return x !== rep; }); F.files.push(n); F.rp[f.id] = n; F.rm[f.id] = 1; F.miss = F.miss.filter(function (x) { return x !== 'files'; }); o.redraw(); } });
    var acts = el('span', { class: 'par-cf-a' }, gone ? [K.DS.button('تراجع', { size: 'sm', onClick: function () { if (rep) F.files = F.files.filter(function (x) { return x !== rep; }); delete F.rp[f.id]; delete F.rm[f.id]; o.redraw(); } })]
      : [K.DS.button('عرض', { size: 'sm', onClick: function () { openFile('depf', f.id); } }), K.DS.button('استبدال', { size: 'sm', onClick: function () { pickI.click(); } }), K.DS.button('حذف', { size: 'sm', tone: 'danger', onClick: function () { F.rm[f.id] = 1; o.redraw(); } }), pickI]);
    return K.DS.fileCard({ name: attName(o.cur, f) + ' · ' + fKind(f), note: gone ? (rep ? 'يُستبدل بـ ' + rep.name + ' ويُحذف نهائيًا' : 'يُحذف نهائيًا عند الإرسال') : (f.size ? fsize(f.size) : ''), status: acts });
  }));
}
/* الأقسام: [بيانات التحويل، الحساب المحوَّل إليه والإيصالات] — o: { accounts, banks, admin, partners, me, redraw, aside } */
function depSections(F, o) {
  var K = kit(); if (!K) return [note('تعذّر تحميل مكوّنات المنصة — أعد فتح الصفحة.', true)];
  var set = function (k, v, full) { F[k] = v; F.miss = F.miss.filter(function (x) { return x !== k; }); if (full) o.redraw(); else if (o.aside) o.aside(); };
  var acc = (o.accounts || []).filter(function (a) { return a.id === F.to_account_id; })[0];
  var s1 = [
    o.admin ? tf(F, 'user', 'الشريك', K.DS.select({ value: F.user || '', ph: 'اختر الشريك', options: (o.partners || []).map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }), onChange: function (v) { F.user = v; var p = (o.partners || []).filter(function (x) { return x.id === v; })[0]; if (F.payer_type === 'self') F.payer_name = (p && p.full_name) || ''; set('user', v, true); } }), null, true) : null,
    tf(F, 'amount', 'المبلغ المحوَّل (ريال)', K.DS.input({ value: F.amount, numeric: true, placeholder: '0.00', onInput: function (v) { set('amount', v); } })),
    tf(F, 'date', 'تاريخ التحويل', K.DS.input({ type: 'date', value: F.date, max: todayIso(), title: 'تاريخ التحويل', onInput: function (v) { set('date', v, true); } })),
    tf(F, 'time', 'وقت التحويل (اختياري)', K.DS.input({ type: 'time', value: F.time, onInput: function (v) { set('time', v); } })),
    tf(F, 'ref', 'رقم العملية / المرجع (اختياري)', K.DS.input({ value: F.ref, dir: 'ltr', onInput: function (v) { set('ref', v); } })),
    tf(F, 'payer_type', 'صاحب الحساب المحوَّل منه', K.DS.select({ value: F.payer_type, options: [['self', o.admin ? 'باسم الشريك' : 'باسمي'], ['other', 'باسم شخص آخر']], onChange: function (v) {
      if (v === 'self') F.payer_name = o.me || ''; else if (F.payer_name === o.me) F.payer_name = ''; F.payer_relation = v === 'other' ? F.payer_relation : ''; set('payer_type', v, true); } })),
    tf(F, 'from_bank', 'البنك المحوَّل منه', K.DS.select({ value: F.from_bank, ph: 'اختر البنك', options: (o.banks || []).map(function (b) { return [b, b]; }), onChange: function (v) { set('from_bank', v, true); } })),
    tf(F, 'payer_name', 'اسم صاحب الحساب المحوَّل منه', K.DS.input({ value: F.payer_name, onInput: function (v) { set('payer_name', v); } }), F.payer_type === 'self' ? (o.admin ? 'اسم الشريك — يُعدَّل إن اختلف في الكشف' : 'اسمك — عدّله إن اختلف عن اسم الحساب في الكشف') : null),
    tf(F, 'payer_last4', 'آخر 4 أرقام من الحساب المحوَّل منه', K.DS.input({ value: F.payer_last4, numeric: true, placeholder: '0000', onInput: function (v) { set('payer_last4', String(v).replace(/\D/g, '').slice(0, 4)); } }), 'للمطابقة مع كشف الحساب'),
    F.payer_type === 'other' ? tf(F, 'payer_relation', 'صلته بك أو ملاحظة', el('textarea', { class: 't2-input', rows: '2', placeholder: 'مثل: التحويل من حساب والدي نيابة عني', oninput: function (e) { set('payer_relation', e.target.value); } }, [F.payer_relation || '']), null, true) : null];
  var s2 = [
    tf(F, 'to_account_id', o.admin ? 'حساب المنصة المحوَّل إليه' : 'اختر الحساب الذي حوّلت إليه', (o.accounts || []).length ? K.DS.select({ value: F.to_account_id, ph: 'اختر الحساب', options: o.accounts.map(function (a) { return [a.id, a.bank_name + ' · ' + a.holder_name + ' — ' + String(a.iban || '').replace(/\s/g, '').slice(-4)]; }), onChange: function (v) { set('to_account_id', v, true); } }) : note('لا حساب بنكي مفعّل للمنصة الآن.'), null, true),
    bankCard(acc),
    o.cur && o.cur.length ? tf(F, 'cur', 'المرفقات الحالية', curFiles(F, o, K), 'اعرض أي مرفق أو استبدله أو احذفه — يُطبَّق عند الإرسال، والمحذوف لا يُحفظ', true) : null,
    tf(F, 'files', o.cur && o.cur.length ? 'إضافة مرفقات' : 'الإيصالات والمرفقات', dropFiles(F, K, o.redraw, !o.admin), null, true)];
  return [tsec('بيانات التحويل', s1), tsec(o.admin ? 'الحساب المحوَّل إليه والإيصالات' : 'الحساب المحوَّل إليه والإيصالات', s2)];
}
function depAside(F, o, onSend) {
  var acc = (o.accounts || []).filter(function (a) { return a.id === F.to_account_id; })[0], r = function (l, v) { return el('div', { class: 'fx-osum-r' }, [el('span', { text: l }), el('b', {}, [v || '—'])]); };
  var a = nOf(F.amount), K = kit();
  var bl = o.sendT || 'إرسال طلب الإيداع', b = K ? K.DS.button(bl, { tone: 'primary', ui: 'upload-simple', onClick: onSend }) : btn(bl, { cls: 'is-pri', on: onSend });
  b.setAttribute('data-live-ok', '');
  return el('aside', { class: 'fx-osum' }, [el('div', { class: 'fx-osum-h' }, [el('span', { class: 'fx-card-ic' }, [tile('wallet', 'saffron')]), el('b', { text: 'ملخص الإيداع' })]),
    el('div', { class: 'fx-osum-b' }, [r('الحساب المحوَّل إليه', acc ? acc.bank_name : ''), r('المحوَّل منه', F.from_bank ? el('span', {}, [F.from_bank, F.payer_last4 ? ' · ' : '', F.payer_last4 ? ltr('•••• ' + F.payer_last4) : '']) : ''),
      r('صاحب الحساب', F.payer_name ? F.payer_name + (F.payer_type === 'other' ? ' (شخص آخر)' : '') : ''), r('تاريخ التحويل', F.date ? day(F.date) : ''), r('المرفقات', (F.files.length + (F.has || 0)) ? (F.files.length + (F.has || 0)) + ((F.files.length + (F.has || 0)) === 1 ? ' ملف' : ' ملفات') : ''),
      r('الحالة بعد الإرسال', el('span', { class: 't2-pill is-warn', text: o.sendT ? 'جاري التحقق' : 'بانتظار المراجعة' }))]),
    el('div', { class: 'fx-osum-t' }, [el('span', { text: 'المبلغ' }), el('b', {}, [ltr(a > 0 ? n2(a) : '0.00'), el('small', { text: ' ريال' })])]),
    b, el('p', { class: 'fx-osum-c', text: 'بإرسال الطلب تؤكد صحة بيانات التحويل، ويُضاف المبلغ إلى محفظتك بعد مراجعة المالية واعتمادها.' })]);
}
function depSteps() { return el('div', { class: 'fx-pstp' }, [el('ol', { class: 'fx-sub', 'aria-label': 'مراحل طلب الإيداع' }, [['1', 'بيانات الإيداع', 1], ['2', 'مراجعة المالية'], ['3', 'إضافة الرصيد']].map(function (x) { return el('li', { class: 'fx-sub-i' + (x[2] ? ' is-now' : ''), 'aria-current': x[2] ? 'step' : null }, [el('span', { class: 'fx-sub-m', text: x[0] }), el('span', { text: x[1] })]); }))]); }
function depGo(F) { F.miss = depMiss(F, F.__admin); return !F.miss.length; }
function scrollMiss(root) { setTimeout(function () { var f = (root || document).querySelector('.t2-field.is-missing'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 50); }

/* ═════════════════ منصة الشريك ═════════════════ */
/* ───────── مشترك: الأوقات ومسار طلب الإيداع (الإدارة والشريك) ───────── */
var tsv = function (g, c) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, c) : ''; return h ? svgOf(h) : ui(g, 16); };
var DHEX = { saffron: '#F0A12B', blue: '#3B74E8', violet: '#7559F0', teal: '#0FA3A8', green: '#22A86B', red: '#EB5A45', slate: '#7C8899' };
var rowsV = function (n) { var a = Math.ceil(n / 2), b = Math.max(1, n - a); return '--egc:' + (2 * a * b) + ';--eg1:' + (2 * b) + ';--eg2:' + (2 * a) + ';--egt:' + (a * b); };
var atT = function (t) { if (!t) return ''; try { return new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(t); } };
var DEP_DONE = ['credited', 'completed'], DEP_DEAD = ['rejected', 'cancelled'];
var shortN = function (n) { var a = String(n || '').trim().split(/\s+/); return a.length > 1 ? a[0] + ' ' + a[a.length - 1] : a[0] || ''; };
var tAgo = function (t) { var m = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 60000)); return m < 1 ? 'الآن' : m < 60 ? 'منذ ' + m + ' د' : m < 1440 ? 'منذ ' + Math.round(m / 60) + ' س' : 'منذ ' + Math.round(m / 1440) + ' يوم'; };
/* تصنيف أحداث السجل (eg13LogC) بمطابقة نصّية: تُحذف الحركات عدا الشدّة، و«أُنشئ» تبقى بضمّتها كما يطابقها القالب */
var noTash = function (t) { return String(t || '').replace(/[\u064B-\u0650\u0652]/g, '').replace(/^أنشئ/, 'أُنشئ'); };
var t12 = function (hm) { var m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); if (!m) return ''; var h = +m[1], a = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12; return ('0' + h).slice(-2) + ':' + m[2] + ' · ' + h12 + ':' + m[2] + ' ' + a; };
var tAt = function (t) { if (!t) return ''; try { var d0 = new Date(t), o = { timeZone: 'Asia/Riyadh' }; var dd = d0.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', Object.assign({ day: 'numeric', month: 'long', year: 'numeric' }, o)); var hm = d0.toLocaleTimeString('en-GB', Object.assign({ hour: '2-digit', minute: '2-digit', hour12: false }, o)); return dd + ' · ' + t12(hm); } catch (e) { return String(t); } };
/* أسباب الإعادة/الرفض: النص المرقّم (1) (2) يُعرض قائمة بطاقات قصيرة بدل سطر طويل */
function depReasons(t) { var a = String(t || '').split(/\(\d+\)\s*/).map(function (x) { return x.trim(); }).filter(Boolean); return a.length ? a : []; }
function reasonsEl(t, tone) { var R = depReasons(t); if (!R.length) return null;
  return el('ol', { class: 'par-rsn is-' + (tone || 'violet') }, R.map(function (r, i) { return el('li', {}, [el('span', { class: 'par-rsn-n', text: String(i + 1) }), el('span', { text: r })]); })); }
/* مسار الطلب (egl-trk8) — مشترك بين الإدارة والشريك؛ pt: عبارات الشريك */
var depTrack = function (d, pt) {
  var dead = DEP_DEAD.indexOf(d.status) >= 0, done = DEP_DONE.indexOf(d.status) >= 0;
  var lvl = done ? 5 : d.status === 'approved' ? 4 : d.status === 'pending_approval' ? 3 : d.received_at ? 2 : 1;
  var S5 = [['رفع الطلب', 'paper-plane-tilt', 'saffron', atT(d.created_at)], ['الاستلام', 'check-circle', 'blue', d.received_at ? (pt ? 'استلمه الفريق' : shortN(d.received_name)) : ''],
    d.status === 'needs_changes' ? ['بانتظار الاستكمال', 'arrow-counter-clockwise', 'violet', ''] : [pt ? 'المراجعة' : 'المطابقة مع الكشف', 'list-checks', 'violet', d.resubmitted_at ? 'بعد الاستكمال' : ''], ['القرار', 'seal-check', 'teal', d.decided_at && !dead ? atT(d.decided_at) : ''], ['إضافة الرصيد', 'wallet', 'green', done ? atT(d.decided_at) : '']];
  var trkEl = el('div', { class: 'egl-trk8 egl-trk7' + (done ? ' is-done' : dead ? ' is-dead' : ''), role: 'list', style: rowsV(S5.length), 'aria-label': 'مراحل الطلب' }, S5.map(function (z, i) {
    var s = dead ? (i < lvl ? 'is-ok' : i === lvl ? 'is-stop' : 'is-todo') : i < lvl ? 'is-ok' : i === lvl ? 'is-now' : 'is-todo';
    var cn = s === 'is-stop' ? 'red' : s === 'is-todo' ? 'slate' : done ? 'green' : z[2], nt = s === 'is-now' ? (d.status === 'needs_changes' ? (pt ? 'عندك للاستكمال' : d.fix_opened_at && new Date(d.fix_opened_at) >= new Date(d.returned_at) ? 'يستكمل الآن' : d.seen_at && new Date(d.seen_at) >= new Date(d.returned_at) ? 'اطّلع' : 'عند الشريك') : 'الآن') : s === 'is-stop' ? (d.status === 'rejected' ? 'رُفض' : 'أُلغي') : z[3];
    return el('div', { class: 'egl-stp ' + s + (i >= Math.ceil(S5.length / 2) ? ' is-r2' : ''), role: 'listitem', style: '--sc:' + DHEX[cn] }, [
      el('span', { class: 'egl-stp-h' }, [el('span', { class: 'egl-stp-ic', 'aria-hidden': 'true' }, [tsv(s === 'is-stop' ? 'x-circle' : z[1], cn)]), el('span', { class: 'egl-stp-t' }, [el('span', { class: 'egl-stp-n', text: z[0] })])]),
      el('span', { class: 'egl-stp-bar' }), nt ? el('span', { class: 'egl-stp-st' + (s === 'is-ok' ? ' is-ok' : ''), text: nt }) : null]);
  }));
  return trkEl;
};

/* v1822: قوالب العرض المشتركة بين الإدارة (المركز والمعاينة) والشريك (الفرصة وطلب الدخول) ولقطة العقد */
var IVR = { inv: null };
/* ═════ v1821: مركز إعدادات الشراكات — بناء جديد (stf_691) بقالب «مركز إعدادات الأهلية»: مجموعات ← عناصر لكل منها «ظاهر» و«يظهر في» ← معاينة حيّة لما يراه الشريك في أماكنه الأربعة. المحتوى معتمد من المشرف العام (المحاكي 2026-12-12) ═════ */
var IV_LOC = [['opp', 'صفحة الفرصة', 'storefront'], ['join', 'طلب الانضمام', 'note-pencil'], ['ctr', 'صفحة المشاركة', 'handshake'], ['pdf', 'ملف PDF', 'file-pdf']];
var IV_G = [
  { id: 'types', t: 'أنواع الشراكة وآلية الصرف', d: 'كيف يدخل الشريك، وكيف تُصرف أرباحه، ومتى يسترد رأس ماله — لكل نوع', g: 'arrows-left-right', tone: 'violet', pv: 'opp', parts: [{ h: 'شراكة العائد الثابت', i: function (x) { return x.grp === 'types' && x.sub === 'extended'; } }, { h: 'شراكة مرتبطة بعميل', i: function (x) { return x.grp === 'types' && x.sub === 'partnership'; } }] },
  { id: 'freq', t: 'دورية صرف الأرباح وإتاحة رأس المال', d: 'خيارات الصرف في نموذج الفرصة، ومدة إتاحة رأس المال بعد نهاية المدة', g: 'calendar-check', tone: 'teal', pv: 'join', parts: [{ l: 'payout' }, { i: function (x) { return x.grp === 'freq' && x.kind !== 'group'; } }] },
  { id: 'wd', t: 'طلبات السحب', d: 'مدة تنفيذ السحب بأيام العمل، والملاحظة الثابتة وتنبيه الطلب في يوم عطلة — تظهر للشريك في «طلب سحب»', g: 'arrow-up', tone: 'blue', pv: 'join', parts: [{ i: function (x) { return x.grp === 'wd' && x.kind !== 'group'; } }] },
  { id: 'life', t: 'التجديد وإنهاء الشراكة', d: 'متى يظهر قرار التجديد، وبندا التجديد والإنهاء المبكر، وإتاحة طلب الإنهاء قبل المدة', g: 'arrows-clockwise', tone: 'violet', pv: 'ctr', parts: [{ i: function (x) { return x.grp === 'life' && x.kind !== 'group'; } }] },
  { id: 'note', noLoc: true, t: 'إشعارات الشركاء', d: 'ما يصل الشريك عند كل حدث، وقنوات الإرسال — كل رسالة بقالب الفهرس وتُعاين قبل الإرسال', g: 'bell', tone: 'teal', pv: 'ctr', parts: [{ h: 'قنوات الإرسال', i: function (x) { return x.grp === 'note' && /^note\.ch_/.test(x.id); } }, { h: 'الأحداث', i: function (x) { return x.grp === 'note' && /^note\.ev_/.test(x.id); } }] },
  { id: 'risk', t: 'فئات المخاطرة', d: 'التصنيف الذي يظهر على كل فرصة مع شرحه', g: 'warning', tone: 'red', pv: 'opp', parts: [{ h: 'درجات التصنيف', l: 'risk' }, { h: 'التنبيه الظاهر مع التصنيف', i: function (x) { return x.id === 'note.risk'; } }] },
  { id: 'guar', t: 'الضمانات وقوتها', d: 'أنواع الضمان (أكثر من ضمان للفرصة) وقوة الضمانات', g: 'shield-check', tone: 'green', pv: 'opp', parts: [{ h: 'أنواع الضمان', l: 'guarantee' }, { h: 'قوة الضمانات', l: 'guar_strength' }, { i: function (x) { return x.id === 'note.guar'; } }] },
  { id: 'pkg', t: 'الباقات والاشتراكات', d: 'تفعيل كل باقة وتعطيلها وتغيير سعرها، أو إيقاف الاشتراكات كلها — يختارها الشريك عند طلب الانضمام', g: 'crown-simple', tone: 'saffron', pv: 'join', on: 'مفعّلة', all: 'الاشتراكات مفعّلة', off: 'الاشتراكات موقوفة', parts: [{ l: 'sub_type' }, { i: function (x) { return x.id === 'note.pkg'; } }] },
  { id: 'fees', t: 'رسوم المشاركة والضريبة', d: 'تُضاف على كل مشاركة، وعليها الضريبة، وتُقسَّم على مرات الصرف', g: 'receipt', tone: 'red', pv: 'join', parts: [{ l: 'fee_item' }, { i: function (x) { return x.id === 'fees.vat'; } }] },
  { id: 'pay', t: 'طرق دفع رأس المال', d: 'كيف يدفع الشريك عند الدخول', g: 'credit-card', tone: 'blue', pv: 'join', parts: [{ i: function (x) { return x.grp === 'pay'; } }] },
  { id: 'guide', t: 'الدليل الاسترشادي والشروط والأحكام', d: 'سبعة أقسام — لكل قسم ولكل فقرة مفتاح، والترقيم تلقائي لما يظهر', g: 'clipboard-text', tone: 'navy', pv: 'join', guide: true },
  { id: 'names', t: 'قوالب أسماء الفرص', d: 'الاسم التلقائي للفرصة — {النسبة} {الدورية} {المدة} {الرقم}، والأول المفعّل هو الافتراضي', g: 'note-pencil', tone: 'violet', pv: 'opp', parts: [{ h: 'شراكة العائد الثابت', i: function (x) { return x.grp === 'names' && x.sub === 'extended'; } }, { h: 'شراكة مرتبطة بعميل', i: function (x) { return x.grp === 'names' && x.sub === 'partnership'; } }] },
  { id: 'rules', t: 'قواعد المشاركة', d: 'التجديد والسحب المبكر وتعويض تأخر الصرف — موقوفة حتى تفعّلها وتضع نسبها', g: 'gavel', tone: 'blue', pv: 'join', parts: [{ i: function (x) { return x.grp === 'rules'; } }] },
  { id: 'final', t: 'الإقرار النهائي والتوقيع', d: 'الإقرار والتوقيع الإلكتروني بالرمزين قبل إرسال طلب الانضمام', g: 'seal-check', tone: 'violet', pv: 'join', parts: [{ i: function (x) { return x.grp === 'final'; } }] }];
var IV_LG = { payout: 'freq', risk: 'risk', guarantee: 'guar', guar_strength: 'guar', sub_type: 'pkg', fee_item: 'fees' };
var IV_SG = ['gavel', 'list-checks', 'warning', 'shield-check', 'receipt', 'lock-key', 'user-circle'];
var ivE = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var ivT = function (g, tone, cls) { return tile(g, tone, cls).outerHTML; };
var ivU = function (g, s) { var n = ui(g, s || 15); return n ? n.outerHTML : ''; };
/* العناصر الموحّدة: نصوص (i) وقوائم (l) */
var IVS = null; /* v1822: مصدر بديل للعرض (صفحات الشريك ولقطة العقد) — نفس القوالب */
var ivWith = function (src, fn) { var pv = IVS; IVS = src; try { return fn(); } finally { IVS = pv; } };
var ivEls = function () { if (IVS && IVS.E) return IVS.E; var J = IVS || IVR.inv || {}, R = [];
  (J.items || []).forEach(function (x) { R.push(Object.assign({ k: 'i:' + x.id, src: 'i' }, x)); });
  (J.lists || []).forEach(function (x) { if (IV_LG[x.list_key]) R.push(Object.assign({ k: 'l:' + x.list_key + ':' + x.code, src: 'l', grp: IV_LG[x.list_key], id: x.code }, x)); });
  if (IVS) IVS.E = R; return R; };
var ivBy = function (k) { return ivEls().filter(function (x) { return x.k === k; })[0]; };
var ivGOn = function (gid) { var g = ivBy('i:grp.' + gid); return !g || g.active; };
var ivPar = function (x) { return x.parent ? ivBy('i:' + x.parent) : null; };
/* يظهر في المكان L: مفتاح المجموعة + مفتاح العنصر وأماكنه + مفاتيح القسم والعنوان الفرعي (الدليل) */
var ivSh = function (x, L) { if (!x || !ivGOn(x.grp) || !x.active) return false; if (x.kind !== 'sub' && x.kind !== 'para' && (x.locs || []).indexOf(L) < 0) return false;
  var p = ivPar(x); while (p) { if (!p.active) return false; if (p.kind === 'section' && (p.locs || []).indexOf(L) < 0) return false; p = ivPar(p); } return true; };
var ivPart = function (g, pt) { var E = ivEls(); return pt.l ? E.filter(function (x) { return x.src === 'l' && x.list_key === pt.l; }) : E.filter(function (x) { return x.src === 'i' && x.kind !== 'group' && pt.i(x); }); };
var ivAll = function (g) { var E = ivEls(); return g.guide ? E.filter(function (x) { return x.grp === 'guide' && x.kind !== 'group'; }) : g.parts.reduce(function (a, pt) { return a.concat(ivPart(g, pt)); }, []); };
var ivTxt = function (x) { return x.src === 'l' ? x.label : (x.body || x.title || ''); };
/* الحفظ: تحديث فوري في الصفحة ثم الخادم — ويُعاد عند الخطأ */
var ivL = function (key, L) { return ivEls().filter(function (x) { return x.src === 'l' && x.list_key === key && ivSh(x, L); }); };
var ivI = function (id) { return ivBy('i:' + id); };
/* v1823: سعر الباقة = نسبة من رأس المال بين حدّها الأدنى (value) والأعلى (cfg.max) — أو سعر ثابت حين النسبة صفر · وتظهر بحسب نوع الشراكة وفئة المخاطرة وحدود المبلغ وباقات الفرصة (par_pkg_price / par_pkg_ok) */
var ivCfg = function (x) { return (x && x.cfg) || {}; };
var ivPkgPrice = function (x, amt) { var c = ivCfg(x), pct = Number(c.pct) || 0, mn = Number(x.value) || 0, mx = c.max === '' || c.max == null ? Infinity : Number(c.max); return pct > 0 ? Math.round(Math.min(Math.max((Number(amt) || 0) * pct / 100, mn), mx) * 100) / 100 : mn; };
var ivPkgWhy = function (x, amt) { var c = ivCfg(x), pct = Number(c.pct) || 0, raw = (Number(amt) || 0) * pct / 100; if (!pct) return Number(x.value) ? 'سعر ثابت' : 'مجانًا'; if (raw < (Number(x.value) || 0)) return 'الحد الأدنى'; if (c.max !== '' && c.max != null && raw > Number(c.max)) return 'الحد الأعلى'; return pct + '٪ من المبلغ'; };
var ivPkgOk = function (x, S, amt) { var c = ivCfg(x), T = c.types || [], R = c.risks || [];
  return !(S.pkgs && S.pkgs.indexOf(x.code) < 0) && !(T.length && T.indexOf(S.t) < 0) && !(R.length && (S.rkTo || S.rk) && R.indexOf(S.rkTo || S.rk) < 0)
    && !(c.min_amt !== '' && c.min_amt != null && (Number(amt) || 0) < Number(c.min_amt)) && !(c.max_amt !== '' && c.max_amt != null && (Number(amt) || 0) > Number(c.max_amt)); };
var ivPkgs = function (S, L) { var amt = (Number(S.sh) || 0) * (Number(S.sp) || 0); return ivL('sub_type', L).filter(function (x) { return ivPkgOk(x, S, amt); }); };
var ivCalc = function (S, L) { var fx = S.t === 'extended', cap = (Number(S.sh) || 0) * (Number(S.sp) || 0), mo = Number(S.mo) || 0, pr = ivEls().filter(function (x) { return x.k === 'l:payout:' + S.fq; })[0], dy = !!(pr && pr.cfg && pr.cfg.unit === 'day') || S.fq === 'daily', ev = dy ? 0 : pr && pr.value ? Number(pr.value) : mo;
  var prof = fx ? cap * (Number(S.mr) || 0) / 100 * mo : cap * (Number(S.rt) || 0) / 100, n = dy ? Math.round(mo * 365 / 12) : mo > 0 && ev > 0 && mo % ev === 0 ? mo / ev : 0, vx = ivI('fees.vat'), vat = vx && ivSh(vx, L) ? (Number(vx.value) || 0) / 100 : 0;
  var fees = ivL('fee_item', L).filter(function (x) { return !S.fi || S.fi.indexOf(x.code) >= 0; }).map(function (x) { return [x.label, Number(x.value) || 0]; }); var pk = ivBy('l:sub_type:' + S.pk), pkp = pk && ivSh(pk, L) && ivPkgOk(pk, S, cap) ? ivPkgPrice(pk, cap) : 0; if (pkp) fees.push(['باقة ' + pk.label, pkp]);
  var fb = fees.reduce(function (a, f) { return a + f[1]; }, 0), fv = fb * (1 + vat); return { fx: fx, dy: dy, cap: cap, prof: prof, n: n, ev: ev, fees: fees, fb: fb, fv: fv, vat: vat, inst: n ? fv / n : 0, net: prof - fv }; };
var IVH = function (t) { return '<div class="ivs-hid">' + ivE(t) + ' — مخفي هنا</div>'; };
var ivBlk = function (g, tone, t, inner, extra) { return '<div class="ivs-b"><div class="ivs-bt">' + ivT(g, tone, 'is-s') + '<b>' + t + '</b>' + (extra || '') + '</div>' + inner + '</div>'; };
var ivFx = function (t) { var cf = ivI('freq.cap_from'), ct = ivI('freq.cap_to'); return String(t || '').replace(/\{من\}/g, cf && cf.value != null ? ocN(cf.value) : '30').replace(/\{إلى\}/g, ct && ct.value != null ? ocN(ct.value) : '90'); };
var ivNote = function (id, L) { var x = ivI(id); return x && ivSh(x, L) ? '<div class="ivs-nt">' + ivE(ivFx(x.body)) + '</div>' : ''; };
var ivMech = function (S, L, skip) { var it = ivEls().filter(function (x) { return x.src === 'i' && x.grp === 'types' && x.sub === S.t && ivSh(x, L) && !(skip && skip.indexOf(x.id) >= 0); }); var fx = ivFx;
  return it.length ? ivBlk('arrows-left-right', 'violet', 'آلية الشراكة وصرف الأرباح', '<ol class="ivs-st">' + it.map(function (x) { return '<li>' + ivE(fx(x.body)) + '</li>'; }).join('') + '</ol>') : IVH('آلية الشراكة'); };
var ivRisk = function (S, L) { var x = ivBy('l:risk:' + S.rk), y = S.rkTo && S.rkTo !== S.rk ? ivBy('l:risk:' + S.rkTo) : null; if (!x || !ivSh(x, L)) return IVH('فئة المخاطرة'); var fx = S.t === 'extended';
  return ivBlk('warning', 'red', fx ? 'درجة التصنيف' : 'فئة المخاطرة', '<div class="par-mut">' + (y ? '<b>' + ivE(x.label) + ':</b> ' : '') + ivE(x.body) + '</div>' + (y ? '<div class="par-mut"><b>' + ivE(y.label) + ':</b> ' + ivE(y.body) + '</div>' : '') + ivNote('note.risk', L), '<span class="ivs-bd">' + (y ? 'من <bdi dir="ltr">' + ivE(String(x.label).split(' ')[0]) + '</bdi> إلى <bdi dir="ltr">' + ivE(String(y.label).split(' ')[0]) + '</bdi>' : ivE(x.label)) + '</span>'); };
var ivGuar = function (S, L, nb) { var G = (S.gs || []).map(function (c) { return ivBy('l:guarantee:' + c); }).filter(function (x) { return x && ivSh(x, L); }), st = ivBy('l:guar_strength:' + S.st), stOn = st && ivSh(st, L);
  if (!G.length && !stOn) return IVH('الضمانات'); return ivBlk('shield-check', 'green', S.t === 'extended' ? 'الضمانات المطلوبة من المستفيدين في المشروع' : 'الضمانات', (G.length ? '<div class="ivs-nt">تُطلب هذه الضمانات من المستفيدين من المشروع (العملاء)، لا من الشركاء، وهي كالتالي:</div>' : '') + '<div class="tr-cards">' + G.map(function (x) { return '<div class="tr-c">' + ivT('seal-check', 'teal', 'is-s') + '<span><b>' + ivE(x.label) + '</b><small>' + ivE(x.body) + '</small></span></div>'; }).join('') + '</div>' + ivNote('note.guar', L), stOn && !nb ? '<span class="ivs-bd is-g">قوة ' + ivE(st.label) + '</span>' : ''); };
var ivPkg = function (S, L, pick) { var P = ivPkgs(S, L), amt = (Number(S.sh) || 0) * (Number(S.sp) || 0); if (!P.length) return IVH('الباقات');
  var pr = function (x) { var v = ivPkgPrice(x, amt); return v ? n2(v) + ' ر.س' : 'مجانًا'; };
  if (!pick) { var x = ivBy('l:sub_type:' + S.pk); return x && ivSh(x, L) && P.some(function (y) { return y.code === x.code; }) ? ivBlk('crown-simple', 'saffron', 'الباقة: ' + ivE(x.label), '<div class="par-mut">' + ivE(x.body) + '</div>', '<span class="ivs-bd is-s">' + pr(x) + '</span>') : IVH('الباقة'); }
  return ivBlk('crown-simple', 'saffron', 'اختر الباقة', '<div class="ivs-pk">' + P.map(function (x) { return '<button type="button" class="ivs-pkc' + (S.pk === x.code ? ' is-on' : '') + '" data-iv-pk="' + ivE(x.code) + '"><b>' + ivE(x.label) + '</b><em>' + pr(x) + ' <small>· ' + ivPkgWhy(x, amt) + '</small></em><small>' + ivE(x.body) + '</small></button>'; }).join('') + '</div>' + ivNote('note.pkg', L)); };
var ivSum = function (c) { return '<div class="ivs-sum">' + [['رأس المال', c.cap], ['إجمالي الأرباح', c.prof], ['الرسوم مع الضريبة', c.fv], ['صافي الأرباح', c.net], ['الإجمالي نهاية المدة', c.cap + c.net]].map(function (k) { return '<div><small>' + k[0] + '</small><b>' + n2(k[1]) + '</b></div>'; }).join('') + '</div>'; };
var ivFees = function (c) { return c.fees.length ? ivBlk('receipt', 'red', 'رسوم المشاركة', '<div class="ivs-sc"><table class="ivs-tb"><thead><tr><th>البند</th><th>الرسوم</th><th>الضريبة</th><th>الإجمالي</th><th>قسط كل صرف</th></tr></thead><tbody>' + c.fees.map(function (f) { return '<tr><td>' + ivE(f[0]) + '</td><td>' + n2(f[1]) + '</td><td>' + n2(f[1] * c.vat) + '</td><td>' + n2(f[1] * (1 + c.vat)) + '</td><td>' + (c.n ? n2(f[1] * (1 + c.vat) / c.n) : '—') + '</td></tr>'; }).join('') + '<tr class="is-t"><td>الإجمالي</td><td>' + n2(c.fb) + '</td><td>' + n2(c.fb * c.vat) + '</td><td>' + n2(c.fv) + '</td><td>' + n2(c.inst) + '</td></tr></tbody></table></div>') : IVH('رسوم المشاركة'); };
var IV_PST = [['تم التحصيل', 'is-g'], ['تم التحصيل', 'is-g'], ['متأخرة', 'is-s'], ['قادمة', 'is-b']];
var ivCapT = function () { var a = ivI('freq.cap_from'), b = ivI('freq.cap_to'), f = a && a.active && a.value != null ? ocN(a.value) : null, t = b && b.active && b.value != null ? ocN(b.value) : null; var u = ocBiz() ? ' يوم عمل رسمي' : ' يومًا'; return f && t ? 'من ' + f + ' إلى ' + t + u + ' بعد نهاية المدة' : t ? 'حتى ' + t + u + ' بعد نهاية المدة' : 'بعد نهاية المدة'; };
var ivSch = function (c, S, L, st) { if (!c.n) return '<div class="ivs-hid">المدة لا تنقسم على دورية الصرف المختارة</div>';
  /* v1843: جدول الصرف بالتواريخ (بلا صف إجمالي — الإجمالي في الملخص)، والملخص خطوات متسلسلة: تدفع ← تستلم الأرباح ← يعود رأس المال ← الإجمالي */
  var fd = S.fp || '', hf = c.fees.length > 0 && c.fv > 0, cp0 = !c.fx, rows = '';
  var dt = function (i) { return fd ? ocD(c.dy ? ocAddD(fd, i - 1) : ocAdd(fd, (i - 1) * c.ev)) : (c.dy ? 'اليوم ' + i : 'شهر ' + i * c.ev); };
  if (!c.dy) for (var i = 1; i <= c.n; i++) { var cp = cp0 ? c.cap / c.n : 0, p = c.prof / c.n, s0 = IV_PST[Math.min(i - 1, 3)];
    rows += '<tr><td><span class="sc-n">' + i + '</span></td><td>' + dt(i) + '</td>' + (cp0 ? '<td>' + n2(cp) + '</td>' : '') + '<td class="is-p">' + n2(hf ? cp + p - c.inst : p + cp) + '</td>' + (st ? '<td><span class="ivs-bd ' + s0[1] + '">' + s0[0] + '</span></td>' : '') + '</tr>'; }
  var tb = c.dy ? '' : '<div class="ivs-sc"><table class="ivs-tb sc-tb"><thead><tr><th>الدفعة</th><th>تاريخ الصرف</th>' + (cp0 ? '<th>من رأس المال</th>' : '') + '<th>' + (hf ? 'تستلم (بعد الرسوم)' : cp0 ? 'تستلم' : 'الربح') + '</th>' + (st ? '<th>الحالة</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  /* v1845: بنود الملخص المعتمدة — تدفع الآن · تستلم كل دورة · مجموع أرباحك · يعود إليك رأس مالك · الإجمالي المتوقع (السطر الصغير مختصر بنقاط فاصلة) */
  var evL = c.dy ? 'كل يوم' : c.ev === 1 ? 'كل شهر' : c.ev === 12 ? 'كل سنة' : 'كل ' + c.ev + ' أشهر', pd = S.pd ? 'يوم ' + S.pd + (c.ev === 1 ? ' من كل شهر' : '') : '', lastD = fd && !c.dy ? ocAdd(fd, (c.n - 1) * c.ev) : fd && c.dy ? ocAddD(fd, c.n - 1) : '', per = (hf ? c.net : c.prof) / c.n;
  /* v1858: الدفعة الواحدة لا تُعرض «تستلم كل شهر» — بند واحد «أرباحك» بتاريخه؛ وصياغة مدة إتاحة رأس المال بلا «خلال من» */
  var stp = [['wallet', 'saffron', 'تدفع الآن', 'رأس مالك لـ ' + ocCnt(Number(S.sh) || 0, 'سهم واحد', 'سهمين', 'أسهم', 'سهمًا'), n2(c.cap)]];
  if (c.n > 1) stp.push(['calendar-check', 'green', 'تستلم ' + evL, [c.dy ? 'يوميًا' : pd, fd ? 'يبدأ ' + ocD(fd) : '', hf ? 'بعد خصم الرسوم' : ''].filter(Boolean).join(' · '), n2(per)]);
  stp.push(['trend-up', 'green', c.n > 1 ? 'مجموع أرباحك' : 'أرباحك', c.n > 1 ? [ocCnt(c.n, 'دفعة واحدة', 'دفعتان', 'دفعات', 'دفعة'), lastD ? 'آخرها ' + ocD(lastD) : ''].filter(Boolean).join(' · ') : ['دفعة واحدة' + (fd ? ' في ' + ocD(fd) : ''), hf ? 'بعد خصم الرسوم' : ''].filter(Boolean).join(' · '), n2(c.net)]);
  var capR = ivCapT().replace(' بعد نهاية المدة', ''); capR = /^(من|حتى) /.test(capR) ? capR : 'خلال ' + capR;
  if (c.fx) stp.push(['arrow-counter-clockwise', 'blue', 'يعود إليك رأس مالك', capR + ' بعد نهاية المدة', n2(c.cap)]);
  stp.push(['seal-check', 'violet', 'الإجمالي المتوقع', c.fx ? 'مع نهاية الشراكة' : 'مع آخر دفعة', n2(c.cap + c.net)]);
  var sum = '<div class="oc-hd2">' + ivU('list-checks', 15) + 'ملخص ما تدفعه وما تستلمه</div><div class="sm-fl">' + stp.map(function (x, j) { return '<div class="sm-s' + (j === stp.length - 1 ? ' is-t' : '') + '">' + ivT(x[0], x[1], 'is-s') + '<span><em>' + x[2] + '</em><small>' + x[3] + '</small></span><b>' + x[4] + ' <small>ر.س</small></b></div>'; }).join('') + '</div>';
  return ivBlk('calendar-check', 'teal', c.fx ? 'جدول صرف الأرباح' : 'جدول توزيع الدفعات', tb + sum + (c.fx ? '' : ivNote('mech.c5', L))); };
/* v1838: بطاقة «إتاحة رأس المال» — المدة من الإعدادات، وخطوات التسوية بنود يعدّلها المشرف */
var ivCap = function (L, o) { var st = ['freq.cap_s1', 'freq.cap_s2', 'freq.cap_s3'].map(ivI).filter(function (x) { return x && ivSh(x, L) && x.body; }), nt = ivI('freq.cap_note'), r = ivCapT().replace(' بعد نهاية المدة', ''), mo = Number(o && o.months) || 0;
  /* v1843: ثلاث مراحل واضحة — لكل مرحلة لونها، وبطاقات متباعدة يصل بينها خط */
  var stg = function (i, tone, t, sub, extra) { return '<div class="cp2 is-' + tone + '"><span class="cp2-n">' + i + '</span><div class="cp2-b"><b>' + t + '</b><small>' + sub + '</small>' + (extra || '') + '</div></div>'; };
  return ivBlk('wallet', 'teal', 'إتاحة رأس المال', '<div class="cp2-tl">'
      + stg(1, 'navy', 'تنتهي مدة الشراكة', mo ? 'بعد ' + ocCnt(mo, 'شهر واحد', 'شهرين', 'أشهر', 'شهرًا') + ' من بدايتها' : 'بنهاية المدة المحددة')
      + stg(2, 'saffron', 'التسوية المالية والإدارية', 'تُنجز قبل إتاحة رأس المال', st.length ? '<span class="cp2-ch">' + st.map(function (x) { return '<span>' + ivU('check-circle', 13) + ivE(x.body) + '</span>'; }).join('') + '</span>' : '')
      + stg(3, 'green', 'يُتاح رأس مالك كاملًا', (/^(من|حتى) /.test(r) ? r : 'خلال ' + r) + ' بعد نهاية المدة' + (ocBiz() ? '' : ''), ocBiz() ? '<span class="cp2-ch"><span>' + ivU('calendar-blank', 13) + 'أيام العمل الرسمية فقط (من الأحد إلى الخميس)</span></span>' : '') + '</div>'
    + (nt && ivSh(nt, L) && nt.body ? '<div class="oc-st is-warn cp-nt">' + ivT('warning', 'saffron', 'is-s') + '<span><em>تنبيه</em><b>' + ivE(nt.body) + '</b></span></div>' : '')); };
var ivTerms = function (L, fold, hide, open) { var E = ivEls(), H = hide || [], secs = E.filter(function (x) { return x.grp === 'guide' && x.kind === 'section' && ivSh(x, L) && H.indexOf(x.id) < 0; }).sort(function (a, b) { return a.sort - b.sort; }); if (!secs.length) return IVH('الدليل الاسترشادي');
  var one = function (t) { var i = t.indexOf(':'); return i > 0 && i < 40 && t.slice(-1) !== ':' ? '<b>' + ivE(t.slice(0, i)) + ':</b>' + ivE(t.slice(i + 1)) : ivE(t); };
  var body = secs.map(function (s, si) { var subs = E.filter(function (x) { return x.parent === s.id && ivSh(x, L); }).sort(function (a, b) { return a.sort - b.sort; });
    /* v1835: كل قسم مقفل ويفتحه الشريك (قرار المشرف العام) — والطباعة مفتوحة كلها */
    return (open ? '<div class="ivs-tr"><h4>' : '<details class="ivs-tr"><summary><h4>') + ivT(IV_SG[Math.round(s.sort / 10)] || 'file-text', 'navy', 'is-s') + '<span>' + (si + 1) + '. ' + ivE(s.title) + '<i></i></span>' + (open ? '</h4>' : '<b class="ivs-trx" aria-hidden="true"></b></h4></summary>') + '<div class="ivs-trb">' + subs.map(function (b) { var it = E.filter(function (x) { return x.parent === b.id && ivSh(x, L); }).sort(function (a, c) { return a.sort - c.sort; }); if (!it.length) return '';
      var o = '', lead = null, sub = [], flush = function () { if (lead) { o += '<li>' + one(lead.body) + (sub.length ? '<ul>' + sub.map(function (x) { return '<li>' + ivE(x.body) + '</li>'; }).join('') + '</ul>' : '') + '</li>'; lead = null; sub = []; } };
      /* v1835: البنود بصيغة «العنوان: الشرح» تُعرض بطاقات (والدرجات A+…D بشارة ملوّنة، و«تنبيه» بطاقة بارزة) بدل سطور الكتابة */
      var kv = it.map(function (x) { var t = String(x.body || ''), i = t.indexOf(':'); return i > 0 && i < 40 && t.slice(-1) !== ':' ? [t.slice(0, i).trim(), t.slice(i + 1).trim()] : null; });
      if (it.length > 1 && kv.filter(Boolean).length >= Math.ceil(it.length * 0.6)) return (b.title ? '<h5>' + ivE(b.title) + '</h5>' : '') + '<div class="tr-cards">' + it.map(function (x, j) { var p = kv[j]; if (!p) return '<div class="tr-c is-n"><span>' + ivE(x.body) + '</span></div>';
        var g = /^(A\+|A|B|C|D)(\s|$)/.exec(p[0]), warn = /^(تنبيه|ملاحظة|مهم)/.test(p[0]), gc = g ? { 'A+': 'g1', A: 'g2', B: 'g3', C: 'g4', D: 'g5' }[g[1]] : '';
        return '<div class="tr-c' + (warn ? ' is-w' : '') + '">' + (g ? '<span class="tr-g ' + gc + '"><bdi dir="ltr">' + g[1] + '</bdi></span>' : ivT(warn ? 'warning' : 'check-circle', warn ? 'red' : 'teal', 'is-s')) + '<span><b>' + ivE(g ? p[0].slice(g[1].length).trim() || p[0] : p[0]) + '</b><small>' + ivE(p[1]) + '</small></span></div>'; }).join('') + '</div>';
      it.forEach(function (x) { if (lead && lead.body.slice(-1) === ':' && x.body.slice(-1) !== ':') sub.push(x); else { flush(); lead = x; } }); flush();
      return (b.title ? '<h5>' + ivE(b.title) + '</h5>' : '') + '<ol>' + o + '</ol>'; }).join('') + '</div>' + (open ? '</div>' : '</details>'); }).join('');
  return fold ? '<details class="ivs-b ivs-gd"><summary>' + ivT('clipboard-text', 'navy', 'is-s') + '<b>الدليل الاسترشادي والشروط والأحكام</b><small class="par-mut">' + secs.length + ' أقسام</small></summary>' + body + '</details>' : body; };
var ivTN = function (S) { return S.t === 'extended' ? 'شراكة العائد الثابت' : 'شراكة مرتبطة بعميل'; };
var ivHd = function (g, tone, t, s) { return '<div class="ivs-h">' + ivT(g, tone) + '<div><small class="par-mut">' + ivE(s) + '</small><h3>' + ivE(t) + '</h3></div></div>'; };
var ivFin = function (S, L, chk) { var x = ivI('final.pledge'); if (!x || !ivSh(x, L)) return ''; return chk ? '<label class="ivs-fin"><input type="checkbox" data-iv-ok="1"' + (S.ok ? ' checked' : '') + '><span>' + ivE(x.body) + '</span></label>' : '<div class="ivs-fin">' + ivU('check-circle', 18) + '<span>' + ivE(x.body) + ' <small class="par-mut">— وافق عليه الشريك</small></span></div>'; };
/* v1829: طرق الدفع الثلاث يختار منها الشريك — المحفظة (يُحجز المبلغ «قيد التنفيذ» ويُخصم عند الاعتماد) · التحويل البنكي (طلب إيداع بالإيصال) · بوابة الدفع
   والطريقة الموقوفة تظهر مقفلة بعبارة «تُتاح لاحقًا» ما دام بند «pay.soon» مفعّلًا */
var IV_PAY = [['pay.wallet', 'wallet', 'green', 'من رصيد المحفظة'], ['pay.bank', 'bank', 'blue', 'تحويل بنكي'], ['pay.gateway', 'credit-card', 'slate', 'بوابة الدفع']];
var ivSoon = function (id, L) { if (IVS && IVS.soon) return IVS.soon.filter(function (x) { return x.id === id; })[0] || null; var x = ivI(id), f = ivI('pay.soon'); return x && !ivSh(x, L) && (x.locs || []).indexOf(L) >= 0 && f && ivSh(f, L) ? x : null; };
var ivPay = function (S, L) { var W = IV_PAY.map(function (p) { var x = ivI(p[0]); if (x && ivSh(x, L)) return { x: x, p: p, on: true }; var q = ivSoon(p[0], L); return q ? { x: q, p: p, on: false } : null; }).filter(Boolean); if (!W.length) return '';
  var cap = (Number(S.sh) || 0) * (Number(S.sp) || 0), bal = S.bal == null ? null : Number(S.bal) || 0, cur = W.filter(function (w) { return w.on && w.x.id === S.pay; })[0], det = '';
  /* v1832: تفاصيل الطريقة المختارة بطاقات — الرصيد والحجز والباقي، ثم ما يحدث عند الإرسال والاعتماد والرفض · التحويل البنكي بخطواته ومهلته */
  var stp = function (k, g, tone, t, sub) { return '<div class="oc-st">' + ivT(g, tone, 'is-s') + '<span><em>' + k + '</em><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>'; };
  var bh = ivI('pay.bank_hours'), bhOn = bh && ivSh(bh, L) && Number(bh.value) > 0;
  if (cur && cur.x.id === 'pay.wallet') det = (bal == null ? '' : '<div class="oc-g is-3">' + ocT('wallet', 'teal', 'رصيدك المتاح', n2(bal), 'ر.س') + ocT('lock-key', 'violet', 'يُحجز الآن', n2(cap), 'ر.س') + ocT('coins', cap > bal ? 'red' : 'green', cap > bal ? 'ينقصك' : 'يبقى لك', n2(Math.abs(bal - cap)), 'ر.س') + '</div>'
      + (cap > bal ? '<div class="oc-tgs"><span class="oc-tg is-r">' + ivU('warning', 14) + 'الرصيد لا يكفي — اختر التحويل البنكي أو أودِع أولًا</span></div>' : ''))
    + '<div class="oc-sts is-3">' + stp('عند الإرسال', 'lock-key', 'violet', 'يُحجز المبلغ', 'يظهر في محفظتك «محجوز — قيد التنفيذ» باسم الفرصة ورقم الطلب') + stp('عند الاعتماد', 'check-circle', 'green', 'يُخصم ويُسجَّل', 'قيد «مشاركة» في كشف حسابك') + stp('إن رُفض الطلب', 'arrows-clockwise', 'saffron', 'يُعاد لرصيدك', 'يُفك الحجز تلقائيًا') + '</div>';
  else if (cur && cur.x.id === 'pay.bank') det = '<div class="oc-sts">' + stp('1', 'paper-plane-tilt', 'blue', 'ترسل طلب الانضمام', 'ثم تحوّل ' + n2(cap) + ' ر.س إلى حساب المنصة') + stp('2', 'receipt', 'teal', 'ترفع الإيصال', 'من «طلب إيداع» ببيانات التحويل') + stp('3', 'list-checks', 'violet', 'يطابقه فريق المالية', 'ويُضاف لرصيدك') + stp('4', 'check-circle', 'green', 'يُعتمد انضمامك', 'ويُخصم المبلغ ويُسجَّل في كشف حسابك') + '</div>'
    + (bhOn ? '<div class="oc-st is-warn">' + ivT('clock', 'red', 'is-s') + '<span><em>مهلة التحويل</em><b>' + ocN(bh.value) + ' ساعة</b><small>' + ivE(String(bh.body || '').replace(/\{المهلة\}/g, ocN(bh.value))) + '</small></span></div>' : '');
  return ivBlk('credit-card', 'blue', 'طريقة الدفع', '<div class="ivs-pay oc-pay">' + W.map(function (w) { return '<button type="button" class="' + (w.on && S.pay === w.x.id ? 'is-on' : '') + (w.on ? '' : ' is-off') + '"' + (w.on ? ' data-iv-pay="' + w.x.id + '"' : ' disabled aria-disabled="true"') + '>' + ivT(w.p[1], w.on ? w.p[2] : 'slate', 'is-s') + '<span><b>' + ivE(w.p[3]) + '</b><small>' + (w.on ? (w.x.id === 'pay.wallet' && bal != null ? 'رصيدك ' + n2(bal) : w.x.id === 'pay.bank' ? 'حوّل وارفع الإيصال' : 'متاح') : 'تُتاح لاحقًا') + '</small></span>' + (w.on ? '' : ivU('lock-key', 16)) + '</button>'; }).join('') + '</div>' + det); };
/* v1826: قواعد المشاركة (التجديد · السحب المبكر · تعويض تأخر الصرف) — تظهر ما فُعِّل منها، وتعويض التأخر للعائد الثابت فقط */
var ivRules = function (S, L) { var R = ivEls().filter(function (x) { return x.src === 'i' && x.grp === 'rules' && x.kind !== 'group' && ivSh(x, L) && !(x.id === 'rules.late' && S.t && S.t !== 'extended'); }).sort(function (a, b) { return a.sort - b.sort; });
  if (!R.length) return ''; return ivBlk('gavel', 'blue', 'قواعد المشاركة', R.map(function (x) { var v = x.kind === 'value' && x.value != null && x.value !== '' ? '<span class="ivs-bd is-b">' + x.value + '٪</span> ' : ''; return '<div class="ivs-li"><b>' + ivE(String(x.title || '').split(' — ')[0]) + ':</b> ' + v + '<span class="par-mut">' + ivE(x.body) + '</span></div>'; }).join('')); };
var ivPv = function (S) { var L = S.pv, c = ivCalc(S, L), h = '';
  if (L === 'opp') h = ivHd(S.t === 'extended' ? 'coins' : 'users-three', S.t === 'extended' ? 'saffron' : 'blue', ivTN(S), 'رقم الفرصة · مثال') + ivMech(S, L) + ivRisk(S, L) + ivGuar(S, L) + ivPkg(S, L, true) + ivRules(S, L) + ivTerms(L, true);
  else if (L === 'join') { h = ivHd('note-pencil', 'teal', 'طلب الانضمام وتأكيد المشاركة', ivTN(S)) + ivPkg(S, L, true) + ivSum(c) + ivFees(c) + ivSch(c, S, L) + ivRisk(S, L) + ivGuar(S, L) + ivMech(S, L);
    h += ivRules(S, L) + ivPay(S, L) + ivTerms(L, true) + ivFin(S, L, true); var rq = ivI('final.required'), lock = ivI('final.pledge') && ivSh(ivI('final.pledge'), L) && rq && ivSh(rq, L) && !S.ok;
    h += '<button type="button" class="ivs-go"' + (lock ? ' disabled' : '') + '>إرسال طلب الانضمام — ' + n2(c.cap) + ' ر.س</button>'; }
  else if (L === 'ctr') h = ivHd('handshake', 'violet', 'المشاركة · قائمة', ivTN(S) + ' · مثال بعد الاعتماد') + ivSum(c) + ivSch(c, S, L, true) + ivPkg(S, L, false) + ivFees(c) + ivRisk(S, L) + ivGuar(S, L) + ivMech(S, L) + ivRules(S, L);
  else h = '<div class="ivs-pdf"><div class="ivs-pdfh"><b>تيرا</b><span>تفاصيل المشاركة</span><span class="par-mut">' + ivTN(S) + '</span></div>' + ivSum(c) + ivSch(c, S, L) + ivPkg(S, L, false) + ivFees(c) + ivRisk(S, L) + ivGuar(S, L) + ivMech(S, L) + ivRules(S, L) + ivTerms(L, false, null, true) + ivFin(S, L) + '</div>';
  return h; };
var ivSim = function (S) { var E = ivEls(), opt = function (A2, cur) { return A2.map(function (x) { return '<option value="' + ivE(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + '>' + ivE(x[1]) + '</option>'; }).join(''); }, ls = function (k) { return E.filter(function (x) { return x.src === 'l' && x.list_key === k; }); };
  return '<div class="ivs-sim"><label>نوع الشراكة<select data-iv-s="t">' + opt([['partnership', 'مرتبطة بعميل'], ['extended', 'العائد الثابت']], S.t) + '</select></label>'
    + '<label>عدد الأسهم<input type="number" inputmode="numeric" data-iv-s="sh" value="' + ivE(S.sh) + '"></label><label>قيمة السهم<input type="number" inputmode="decimal" data-iv-s="sp" value="' + ivE(S.sp) + '"></label>'
    + (S.t === 'extended' ? '<label>العائد الشهري ٪<input type="number" step="0.1" data-iv-s="mr" value="' + ivE(S.mr) + '"></label>' : '<label>النسبة على كامل المدة ٪<input type="number" data-iv-s="rt" value="' + ivE(S.rt) + '"></label>')
    + '<label>المدة بالأشهر<input type="number" data-iv-s="mo" value="' + ivE(S.mo) + '"></label>'
    + '<label>دورية الصرف<select data-iv-s="fq">' + opt(ls('payout').filter(function (x) { return x.active; }).map(function (x) { return [x.code, x.label]; }), S.fq) + '</select></label>'
    + '<label>فئة المخاطرة<select data-iv-s="rk">' + opt(ls('risk').map(function (x) { return [x.code, x.label]; }), S.rk) + '</select></label>'
    + '<label>قوة الضمانات<select data-iv-s="st">' + opt(ls('guar_strength').map(function (x) { return [x.code, x.label]; }), S.st) + '</select></label></div>'
    + '<div class="ivs-gs"><small class="par-mut">الضمانات:</small>' + ls('guarantee').map(function (x) { return '<label><input type="checkbox" data-iv-gs="' + ivE(x.code) + '"' + ((S.gs || []).indexOf(x.code) >= 0 ? ' checked' : '') + '> ' + ivE(x.label) + '</label>'; }).join('') + '<small class="par-mut">· بيانات مثال للمعاينة</small></div>'; };

/* v1829: بطاقة الفرصة كما يراها الشريك (تصوّر المشرف العام المعتمد 2026-12-12) — واحدة في معاينة النموذج وسوق الشريك وصفحة الفرصة:
   بلاطات العائد بنوعه (شهري · سنوي) والمدة والصرف · الإجمالي وقيمة السهم والعدد منفصلة · عائد السهم الواحد · مواعيد الصرف · الأمان · الاكتمال.
   البطاقة الكاملة (full) تضيف «احسب عائدك» والأمثلة الجاهزة. الأرقام من نوع العائد: شهري × المدة · سنوي × المدة ÷ 12 · أو على كامل المدة */
var OC_ST = { draft: ['مسودة', 'is-s'], active: ['مطروحة', 'is-g'], upcoming: ['قادمة', 'is-b'], past: ['طرح سابق', 'is-n'], completed: ['مكتملة', 'is-g'], ended: ['منتهية', 'is-n'], closed: ['مغلقة', 'is-n'], cancelled: ['ملغاة', ''] };
/* v1861: رمز الفرصة (OPP-000015) لا ينكسر عند الشرطة في العناوين */
var ocOT = function (no, t) { no = no || ''; t = t || ''; return t && no && t.indexOf(no) >= 0 ? t : no + (t ? ' — ' + t : ''); };
var ocTiN = function (t) { return String(t || '').split(/([A-Z]{2,5}-\d{3,})/).filter(Boolean).map(function (x) { return /^[A-Z]{2,5}-\d{3,}$/.test(x) ? el('span', { class: 'par-nw' }, [x]) : x; }); };
var ocTi = function (t) { return ivE(t).replace(/([A-Z]{2,5}-\d{3,})/g, '<span style="white-space:nowrap">$1</span>'); };
var ocN = function (v) { var n = Math.round((Number(v) || 0) * 100) / 100; return n % 1 ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString('en-US'); };
var ocP = function (v) { var n = Math.round((Number(v) || 0) * 100) / 100; return n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '٪'; };
var OC_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var ocD = function (d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? (+m[3]) + ' ' + OC_M[+m[2] - 1] + ' ' + m[1] : ''; };
var OC_EV = { 1: 'شهريًا', 3: 'كل 3 أشهر', 6: 'كل 6 أشهر', 12: 'سنويًا' };
var ocAdd = function (d, m) { if (!d) return ''; var x = new Date(d + 'T00:00:00'); x.setMonth(x.getMonth() + m); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()); };
var ocAddD = function (d, n) { if (!d) return ''; var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); var p = function (k) { return (k < 10 ? '0' : '') + k; }; return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()); };
/* العائد بنوعه: r النسبة المكتوبة · m شهري · y سنوي · tot على كامل المدة */
var ocR = function (o) { var mo = Number(o.months) || 0, b = o.rate_basis || 'term', has = !(o.rate == null || o.rate === ''), r = has ? Number(o.rate) || 0 : Number(o.rate_total) || 0;
  if (!has) b = 'term'; var tot = b === 'month' ? r * mo : b === 'year' ? r * mo / 12 : r, m = b === 'month' ? r : b === 'year' ? r / 12 : (mo ? tot / mo : 0);
  return { b: b, r: r, m: m, y: b === 'year' ? r : m * 12, tot: tot, mo: mo }; };
/* خطة الصرف: الدورية بالأيام أو بالأشهر · عدد الصرفات · أول صرف وآخره */
var ocPlan = function (o) { var mo = Number(o.months) || 0, day = o.payout_unit === 'day', ev = Number(o.payout_months) || 0;
  if (day) { var f = o.first_payout || '', n = f ? Math.round((new Date(ocAdd(f, mo) + 'T00:00:00') - new Date(f + 'T00:00:00')) / 864e5) : mo * 30, st0 = o.start_date || (f ? ocAddD(f, -1) : ''); return { day: true, n: n, first: f, last: f ? ocAddD(f, n - 1) : '', lb: 'يوميًا', start: st0, end: st0 ? ocAdd(st0, mo) : '' }; }
  if (!mo || !ev || mo % ev) return null; var k = mo / ev;
  var R0 = { day: false, n: k, ev: ev, first: o.first_payout || '', last: o.first_payout ? ocAdd(o.first_payout, (k - 1) * ev) : '', lb: (OC_EV[ev] || 'كل ' + ev + ' أشهر') };
  /* v1841: بداية الشراكة مستقلة عن فترة الطرح — منها تُحسب نهاية المدة */
  R0.start = o.start_date || (R0.first ? ocAdd(R0.first, -ev) : ''); R0.end = R0.start ? ocAdd(R0.start, mo) : ''; return R0; };
var ocMo = function (n) { n = Number(n) || 0; return n === 1 ? 'شهر واحد' : n === 2 ? 'شهران' : n <= 10 ? n + ' أشهر' : ocN(n) + ' شهرًا'; }; /* v1852: عدد الأشهر بصيغته الصحيحة */
var ocToday = function () { try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); } catch (e) { return new Date().toISOString().slice(0, 10); } };
var ocCnt = function (n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n > 2 && n < 11 ? n + ' ' + few : ocN(n) + ' ' + many; };
var ocT = function (g, tone, lb, v, u) { return '<div class="oc-t">' + ivT(g, tone, 'is-s') + '<span><small>' + lb + '</small><b>' + v + (u ? ' <em>' + u + '</em>' : '') + '</b></span></div>'; };
var ocPill = function (g, t, cls) { return '<span class="oc-p' + (cls ? ' ' + cls : '') + '">' + (g ? ivU(g, 14) : '') + t + '</span>'; };
var ocRiskScale = function () { var L0 = ((IVS && IVS.lists) || (IVR.inv && IVR.inv.lists) || []).filter(function (x) { return x.list_key === 'risk'; }).sort(function (x, y) { return x.sort - y.sort; }).map(function (x) { return [x.code, String(x.label).split(' ')[0]]; });
  return L0.length ? L0 : [['ap', 'A+'], ['a', 'A'], ['b', 'B'], ['c', 'C'], ['d', 'D']]; };
var ocMoney = function (sp, R, n) { var c = sp * n, pr = c * R.tot / 100; return { c: c, pr: pr, m: R.mo ? pr / R.mo : 0, end: c + pr }; };
/* v1838: تصنيف الفرصة (الدرجة من—إلى، قوة الضمانات، المقياس، وبطاقات معاني الدرجات) — دالة واحدة تستعملها البطاقة وخطوة «التفاصيل» */
var ocClass = function (o, full) { var fx = o.opp_type === 'extended'; if (!o.risk_label && !o.guar_strength_label) return '';
 var rk1 = o.risk_label ? String(o.risk_label).split(' ')[0] : '', rk2 = o.risk_to_label && o.risk_to !== o.risk ? String(o.risk_to_label).split(' ')[0] : '';
    var SC = ocRiskScale(), a1 = SC.map(function (x) { return x[0]; }).indexOf(o.risk), a2 = SC.map(function (x) { return x[0]; }).indexOf(o.risk_to || o.risk);
    var gs1 = o.guar_strength_label || '', gs2 = o.guar_strength_to_label && o.guar_strength_to !== o.guar_strength ? o.guar_strength_to_label : '';
    return '<div class="oc-g is-2">' + (rk1 ? ocT('shield-check', 'green', fx ? 'درجة التصنيف' : 'فئة المخاطرة', rk2 ? 'من <bdi dir="ltr">' + ivE(rk1) + '</bdi> إلى <bdi dir="ltr">' + ivE(rk2) + '</bdi>' : '<bdi dir="ltr">' + ivE(rk1) + '</bdi>') : '')
      + (gs1 ? ocT('lock-key', 'saffron', 'قوة الضمانات', gs2 ? 'من ' + ivE(gs1) + ' إلى ' + ivE(gs2) : ivE(gs1)) : '') + '</div>'
      + (full && a1 >= 0 ? '<div class="oc-sc" aria-hidden="true">' + SC.map(function (x, i) { return '<span class="' + (i >= a1 && i <= a2 ? 'is-on' : '') + '"><bdi dir="ltr">' + ivE(x[1]) + '</bdi></span>'; }).join('') + '</div>' : '')
      + (full && (o.risk_range || []).length ? '<div class="tr-cards">' + o.risk_range.map(function (r) { var g = String(r.label || '').split(' ')[0], gc = { 'A+': 'g1', A: 'g2', B: 'g3', C: 'g4', D: 'g5' }[g] || 'g3';
          return '<div class="tr-c"><span class="tr-g ' + gc + '"><bdi dir="ltr">' + ivE(g) + '</bdi></span><span><b>' + ivE(String(r.label || '').slice(g.length).trim()) + '</b><small>' + ivE(r.body || '') + '</small></span></div>'; }).join('') + '</div>' : ''); };
/* v1841: أيام العمل — بلا الجمعة والسبت والعطل الرسمية (من «إعدادات الشراكات») إذا كان الإعداد مفعّلًا */
var ocBiz = function () { var x = ivI('freq.bizdays'); return !!(x && x.active !== false); };
var ocHolS = function () { if (IVR.holS) return IVR.holS; var S = {}; (IVR.hol || []).forEach(function (h) { var d = h.date_from, g = 0; while (d && d <= h.date_to && g++ < 70) { S[d] = 1; d = ocAddD(d, 1); } }); IVR.holS = S; return S; };
var bizAdd = function (d, n) { if (!d) return ''; if (!ocBiz()) return ocAddD(d, n); var H = ocHolS(), x = d, k = 0, g = 0; while (k < n && g++ < 2000) { x = ocAddD(x, 1); var w = new Date(x + 'T00:00:00').getDay(); if (w === 5 || w === 6 || H[x]) continue; k++; } return x; };
var holLoad = function (cb) { if (IVR.hol || IVR.holQ) return; IVR.holQ = 1; rpc('par_holidays').then(function (j) { IVR.hol = (j && j.rows) || []; IVR.holS = null; IVR.holQ = 0; if (cb) cb(); }, function () { IVR.holQ = 0; IVR.hol = []; }); };
/* v1841: مواعيد الشراكة — البداية والنهاية وأول صرف والتسوية المتوقعة، وملاحظة أن موعد الصرف تقريبي */
var ocDates = function (o, PL) { if (!PL || !(PL.start || PL.first)) return ''; var fx = o.opp_type === 'extended', cf = ivI('freq.cap_from'), ct = ivI('freq.cap_to'), w1 = fx && PL.end && cf && cf.value != null ? bizAdd(PL.end, Number(cf.value)) : '', w2 = fx && PL.end && ct && ct.value != null ? bizAdd(PL.end, Number(ct.value)) : '', nt = ivI('freq.pay_note');
  /* v1843: موعد الصرف مرتبط بجدول الفرصة — الدورية ويومها ومن أول صرف إلى آخره وعدد الدفعات، والتقدّم أو التأخر سطر تحته */
  var pr = o.pay_rule || 'day', every = PL.day ? 'يوميًا' : (PL.ev === 1 ? 'كل شهر' : PL.ev === 12 ? 'كل سنة' : 'كل ' + PL.ev + ' أشهر') + (pr === 'after' ? ' — بعد ' + ocCnt(Number(o.pay_after) || 0, 'يوم واحد', 'يومين', 'أيام', 'يومًا') + ' من نهاية الدورة' : o.payout_day ? ' يوم ' + o.payout_day : '');
  /* v1851: دفعة واحدة تُكتب بتاريخها بدل «كل شهر» */
  var pay = PL.first ? '<div class="oc-st is-info oc-stl">' + ivT('calendar-check', 'blue', 'is-s') + '<span><em>صرف الأرباح</em><b>' + (PL.n === 1 ? 'دفعة واحدة في ' + ocD(PL.first) : every + ' — من ' + ocD(PL.first) + (PL.last ? ' إلى ' + ocD(PL.last) : '')) + '</b><small>' + (PL.n === 1 ? '' : ocCnt(PL.n, 'دفعة واحدة', 'دفعتان', 'دفعات', 'دفعة') + ' — ') + (!PL.day && nt && nt.active !== false && nt.body ? ivE(String(nt.body).replace(/عن يوم \{يوم\}/g, 'عن موعده').replace(/\{يوم\}/g, o.payout_day || '')) : '') + '</small></span></div>' : '';
  return '<div class="oc-hd2">' + ivU('calendar-check', 15) + 'مواعيد الشراكة</div><div class="oc-g is-2">' + ocT('flag', 'green', 'بداية الشراكة', PL.start ? ocD(PL.start) : 'تُحدَّد لاحقًا') + ocT('hourglass-medium', 'violet', 'نهاية المدة', PL.end ? ocD(PL.end) : '—') + '</div>' + pay
    + (w1 && w2 ? '<div class="oc-st is-ok oc-stl">' + ivT('wallet', 'green', 'is-s') + '<span><em>التسوية المتوقعة وإتاحة رأس المال</em><b>من ' + ocD(w1) + ' إلى ' + ocD(w2) + '</b><small>' + (ocBiz() ? 'تُحتسب أيام العمل الرسمية فقط (من الأحد إلى الخميس) دون العطلة الأسبوعية والعطل الرسمية' : 'بعد نهاية المدة') + '</small></span></div>' : ''); };
var ocEq = function (sp, R, PL, fx) { var one = ocMoney(sp, R, 1), n = PL && PL.n ? PL.n : R.mo || 1, per = one.pr / n, ev = !PL || PL.day ? null : PL.ev;
  /* v1841: أبسط للعميل — أربع بلاطات بلا معادلة: سعر السهم، ربحه في كل دورة، أرباح المدة، وما يستلمه في النهاية */
  var lb = PL && PL.day ? 'ربحه كل يوم' : !ev || ev === 1 ? 'ربحه كل شهر' : ev === 12 ? 'ربحه كل سنة' : 'ربحه كل ' + ev + ' أشهر';
  return '<div class="oc-eq"><div class="oc-hd">' + ivU('trend-up', 15) + 'السهم الواحد — الأرقام لسهم واحد، وتُضرب في عدد أسهمك</div><div class="oc-g is-2">'
    + ocT('coins', 'teal', 'سعر السهم', ocN(sp), 'ر.س') + ocT('calendar-check', 'green', lb, ocN(per), 'ر.س')
    + ocT('trend-up', 'green', 'أرباحه في ' + ocCnt(R.mo || 0, 'شهر واحد', 'شهرين', 'أشهر', 'شهرًا'), ocN(one.pr), 'ر.س') + ocT('wallet', 'saffron', fx ? 'يعود في النهاية' : 'يعود مع الدفعات', ocN(one.end), 'ر.س') + '</div>'
    + '</div>'; };
/* v1839: بطاقة الاكتمال — حلقة النسبة، المتبقي، أقل دخول، والوقت المتبقي على الطرح */
var ocDays = function (d) { if (!d) return null; var t = new Date(d + 'T23:59:59') - new Date(); return Math.ceil(t / 864e5); };
var ocFill = function (o, n, left, pct, sp) { var lm = ['أقل دخول ' + ocN(sp * (Number(o.min_shares) || 1)) + ' ر.س'], dl = null;
  if (o.max_shares) lm.push('حدّك ' + ocCnt(Number(o.max_shares), 'سهم واحد', 'سهمان', 'أسهم', 'سهمًا'));
  if (o.status === 'active' && o.offer_to) { var k = ocDays(o.offer_to); if (k != null && k >= 0) dl = k === 0 ? 'ينتهي الطرح اليوم' : 'ينتهي الطرح بعد ' + ocCnt(k, 'يوم واحد', 'يومين', 'أيام', 'يومًا'); }
  else if (o.status === 'upcoming' && o.offer_from) { var k2 = ocDays(o.offer_from); if (k2 != null && k2 > 0) dl = 'يبدأ الطرح بعد ' + ocCnt(k2, 'يوم واحد', 'يومين', 'أيام', 'يومًا'); }
  if (!dl && o.offer_from) lm.push('الطرح ' + ocD(o.offer_from) + (o.offer_to && o.offer_to !== o.offer_from ? ' – ' + ocD(o.offer_to) : ''));
  return '<div class="oc-fill2"><span class="oc-ring" style="--p:' + pct + '"><i>' + ocP(pct) + '</i><small>مكتتب</small></span><span class="oc-fx"><b>' + (left ? 'متبقٍ ' + ocN(left) + ' ' + (left > 10 ? 'سهمًا' : 'أسهم') + ' من ' + ocN(n) : 'اكتمل الاكتتاب · ' + ocN(n) + ' سهمًا') + '</b>'
    + '<span class="oc-bar"><i style="width:' + pct + '%"></i></span><small>' + lm.join(' · ') + '</small>' + (dl ? '<span class="oc-dl">' + ivU('clock', 14) + dl + '</span>' : '') + '</span>'
    + (o.partners && o.partners.length ? ocPill('users-three', 'لشركاء محددين', 'is-s') : '') + '</div>'; };
/* v1846: الطرح الإضافي — إذا كان للفرصة طرح نشط يراه الشريك بأسهمه وفترة طرحه ومواعيده، والفرصة الأصلية لا تتغير */
var oppView = function (o) { var t = o && o.tranche; if (!t) return o;
  return Object.assign({}, o, { shares: t.shares, subscribed_shares: t.subscribed, fill_pct: t.fill_pct, offer_from: t.offer_from, offer_to: t.offer_to, start_date: t.start_date, first_payout: t.first_payout, months: t.months || o.months, status: 'active', base_status: o.status, tranche_no: t.no, tranche_mode: t.date_mode }); };
var ocTrNote = function (o) { if (!o.tranche_no) return ''; return '<div class="oc-st is-info oc-stl">' + ivT('stack', 'violet', 'is-s') + '<span><em>طرح إضافي · الطرح ' + o.tranche_no + '</em><b>' + (o.tranche_mode === 'follow' ? 'يلتحق بمواعيد صرف الطرح الأول وينتهي معه' : 'بمواعيد صرف خاصة به') + '</b><small>العائد والشروط والضمانات نفسها في الفرصة</small></span></div>'; };
/* v1839: بطاقة سوق الفرص — نفسها عند المشرف والشريك */
var ocMarket = function (o) { o = oppView(o); var sp = Number(o.share_price) || 0, n = Number(o.shares) || 0, R = ocR(o), fx = o.opp_type === 'extended', st = OC_ST[o.status] || ['', ''], sub = Number(o.subscribed_shares) || 0, left = Math.max(0, n - sub), pct = Math.max(0, Math.min(100, Number(o.fill_pct) || 0));
  return '<div class="ivs-oc oc2 oc-mk"><div class="ivs-h">' + ivT(fx ? 'coins' : 'users-three', fx ? 'saffron' : 'blue') + '<div class="ivs-grow2"><h3 title="' + ivE(o.title || '') + '">' + ocTi(o.title || 'اسم الفرصة') + '</h3><small class="par-mut">' + ivE(o.opp_no || '') + ' · ' + (fx ? 'شراكة العائد الثابت' : 'شراكة مرتبطة بعميل') + '</small>' + (o.tranche_no ? '<span class="oc-trb">' + ivU('stack', 13) + 'طرح إضافي · الطرح ' + o.tranche_no + '</span>' : '') + '</div>' + (st[0] ? '<span class="ivs-bd ' + st[1] + '">' + st[0] + '</span>' : '') + '</div>'
    + '<div class="oc-g is-2">' + (R.b === 'term' ? ocT('trend-up', 'green', 'العائد على المدة', ocP(R.tot)) : ocT('trend-up', 'green', 'العائد الشهري', ocP(R.m))) + ocT('hourglass-medium', 'violet', 'المدة', R.mo ? ocMo(R.mo) : '—') + '</div>'
    + ocFill(o, n, left, pct, sp) + '<span class="oc-cta">عرض الفرصة' + ivU('caret-left', 15) + '</span></div>'; };
var oppCardHtml = function (o, full) { var adm = full === 'adm'; if (adm) full = 'jf'; /* v1856: في صفحة الفرصة عند المشرف بلا رأس مكرر — العنوان والحالة في رأس الصفحة */ var jf = full === 'jf'; if (jf) full = false; var sp = Number(o.share_price) || 0, n = Number(o.shares) || 0, tot = sp * n, R = ocR(o), fx = o.opp_type === 'extended', st = OC_ST[o.status] || ['', ''], PL = ocPlan(o);
  var one = ocMoney(sp, R, 1), G = o.guarantees_labels || [], sub = Number(o.subscribed_shares) || 0, left = Math.max(0, n - sub), pct = Math.max(0, Math.min(100, Number(o.fill_pct) || 0));
  var h = '<div class="ivs-oc oc2' + (adm ? ' is-adm' : '') + '" data-sp="' + sp + '" data-rt="' + R.tot + '" data-mo="' + R.mo + '">'
    + (adm ? '' : '<div class="ivs-h">' + ivT(fx ? 'coins' : 'users-three', fx ? 'saffron' : 'blue') + '<div class="ivs-grow2"><h3 title="' + ivE(o.title || '') + '">' + ocTi(o.title || 'اسم الفرصة') + '</h3><small class="par-mut">' + ivE(o.opp_no || 'رقم الفرصة يُولَّد عند الحفظ') + ' · ' + (fx ? 'شراكة العائد الثابت' : 'شراكة مرتبطة بعميل') + '</small></div>' + (st[0] ? '<span class="ivs-bd ' + st[1] + '">' + st[0] + '</span>' : '') + '</div>');
  /* العائد والمدة والصرف — كل واحد في بلاطة */
  h += '<div class="oc-g">' + (R.b === 'term' ? ocT('trend-up', 'green', 'العائد على كامل المدة', ocP(R.tot)) + ocT('trend-up', 'teal', 'يعادل شهريًا', ocP(R.m))
      : ocT('trend-up', 'green', 'العائد الشهري', ocP(R.m)) + (R.mo && R.mo < 12 ? ocT('trend-up', 'teal', 'العائد على كامل المدة', ocP(R.tot)) : ocT('trend-up', 'teal', 'العائد السنوي', ocP(R.y)))) /* v1851: السنوي لمدة 12 شهرًا فأكثر فقط */
    + ocT('hourglass-medium', 'violet', 'المدة', R.mo ? ocMo(R.mo) : '—') + ocT('calendar-check', 'blue', 'الصرف', PL ? PL.lb : (o.payout_label || '—')) + '</div>';
  /* الفرصة: الإجمالي وقيمة السهم والعدد */
  h += '<div class="oc-g ' + (adm ? 'is-3' : 'is-2') + '">' + ocT('coins', 'saffron', 'إجمالي الفرصة', ocN(tot), 'ر.س') + (adm ? ocT('trend-up', 'green', 'أرباح الفرصة كاملة', ocN(Math.round(tot * R.tot) / 100), 'ر.س') : '') + ocT('stack', 'slate', 'عدد الأسهم', ocN(n), 'سهمًا') + '</div>'; /* v1857: المشرف يرى أرباح الفرصة كاملة */ /* v1856: سعر السهم في «السهم الواحد» تحتها — بلا تكرار */
  /* v1839: عائد السهم بمعادلة واضحة: تدفع + الأرباح = ما تستلمه */
  h += ocEq(sp, R, PL, fx);
  if (full && n > 0) { var mid = o.min_shares > 1 ? Number(o.min_shares) : n >= 20 ? 10 : Math.max(1, Math.ceil(n / 2)), mx = Math.max(1, Math.min(n, Number(o.max_shares) || n)), ex = [1, Math.min(mid, mx), mx].filter(function (v, i, a) { return a.indexOf(v) === i; });
    var c0 = ocMoney(sp, R, ex[1] || 1);
    h += '<div class="oc-sh"><div class="oc-hd">' + ivU('coins', 15) + 'احسب عائدك</div><div class="oc-cl"><input type="range" min="1" max="' + mx + '" step="1" value="' + (ex[1] || 1) + '" data-occ="r" aria-label="عدد الأسهم"><input class="ivs-in oc-n" data-occ="n" lang="en" dir="ltr" inputmode="numeric" value="' + (ex[1] || 1) + '" aria-label="عدد الأسهم"><small>سهمًا</small></div>'
      + '<div class="oc-g is-2">' + '<div class="oc-v"><small>تدفع</small><b data-oco="c">' + ocN(c0.c) + '</b> <em>ر.س</em></div><div class="oc-v"><small>تستلم شهريًا</small><b data-oco="m">' + ocN(c0.m) + '</b> <em>ر.س</em></div>'
      + '<div class="oc-v"><small>أرباحك كامل المدة</small><b data-oco="pr">' + ocN(c0.pr) + '</b> <em>ر.س</em></div><div class="oc-v is-hl"><small>إجمالي ما تستلمه</small><b data-oco="end">' + ocN(c0.end) + '</b> <em>ر.س</em></div></div></div>';
    h += '<div class="oc-sh"><div class="oc-hd">' + ivU('list-checks', 15) + 'أمثلة جاهزة</div><div class="ivs-sc"><table class="ivs-tb oc-tb"><thead><tr><th>الأسهم</th><th>تدفع</th><th>شهريًا</th><th>الأرباح</th><th>الإجمالي</th></tr></thead><tbody>'
      + ex.map(function (k) { var z = ocMoney(sp, R, k); return '<tr><td>' + (k === n ? 'الفرصة كاملة · ' : '') + ocCnt(k, 'سهم واحد', 'سهمان', 'أسهم', 'سهمًا') + '</td><td>' + ocN(z.c) + '</td><td>' + ocN(z.m) + '</td><td>' + ocN(z.pr) + '</td><td class="is-p">' + ocN(z.end) + '</td></tr>'; }).join('') + '</tbody></table></div></div>'; }
  /* v1831: مواعيد الصرف ثم إتاحة رأس المال ثم الأمان ثم الضمانات — بطاقات ثلاثية الأبعاد */
  h += ocDates(o, PL) + ocTrNote(o);
  var cf = o.cap_from != null && o.cap_from !== '' ? Number(o.cap_from) : null, ct = o.cap_to != null && o.cap_to !== '' ? Number(o.cap_to) : null;
  if (!jf && (o.risk_label || o.guar_strength_label)) h += '<div class="oc-hd2">' + ivU('shield-check', 15) + 'تصنيف الفرصة</div>' + ocClass(o, full);
  if (full && G.length) h += '<div class="oc-hd2">' + ivU('file-text', 15) + (fx ? 'الضمانات المطلوبة من المستفيدين في المشروع' : 'الضمانات') + '</div><div class="oc-gg">' + G.map(function (g) { return '<span class="oc-gc">' + ivU('seal-check', 16) + ivE(g) + '</span>'; }).join('') + '</div>';
  h += ocFill(o, n, left, pct, sp);
  return h + '</div>'; };
/* «احسب عائدك» — مستمع واحد لكل البطاقات */
if (!window.__ocCalc) { window.__ocCalc = 1; document.addEventListener('input', function (e) { var t = e.target; if (!t.dataset || !t.dataset.occ) return; var box = t.closest('.oc2'); if (!box) return;
  var r = box.querySelector('[data-occ="r"]'), nn = box.querySelector('[data-occ="n"]'), mx = Number(r.max) || 1, v = Math.floor(Number(String(t.value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })) || 0);
  if (t === nn) { if (v > mx) v = mx; if (v >= 1) r.value = v; } else nn.value = v; if (!(v >= 1)) return;
  var z = ocMoney(Number(box.dataset.sp) || 0, { tot: Number(box.dataset.rt) || 0, mo: Number(box.dataset.mo) || 0 }, v);
  [['c', z.c], ['m', z.m], ['pr', z.pr], ['end', z.end]].forEach(function (q) { var b = box.querySelector('[data-oco="' + q[0] + '"]'); if (b) b.textContent = ocN(q[1]); }); }); }
var ocPay = function (o) { var PL = ocPlan(o); if (!PL) return ''; return (PL.day ? 'يوميًا' : PL.lb + (o.payout_day ? ' يوم ' + o.payout_day : '')) + (PL.first ? ' · أول صرف ' + ocD(PL.first) : '') + (PL.last && PL.n > 1 ? ' · آخر صرف ' + ocD(PL.last) : '') + ' · ' + ocCnt(PL.n, 'دورة واحدة', 'دورتان', 'دورات', 'دورة'); };
/* v1831: «مسار الانضمام» — خطوات واضحة يراها الشريك (وهي نفسها «معاينة كاملة» عند المشرف): الفرصة · التفاصيل · الأسهم والباقة · طريقة الدفع · الشروط والإقرار · المراجعة والإرسال */
var JF = [['الفرصة', 'storefront'], ['التفاصيل', 'list-checks'], ['الأسهم والباقة', 'coins'], ['الشروط والإقرار', 'seal-check'], ['التوقيع والتوثيق', 'note-pencil'], ['طريقة الدفع', 'credit-card'], ['المراجعة والإرسال', 'paper-plane-tilt']];
/* v1835: لوحة التوقيع — عنصر واحد يبقى بين إعادات الرسم (كلوحة توقيع «التحقق من الأهلية») */
var jfPad = function (J) { if (J.cv) return J.cv; var cv = document.createElement('canvas'); cv.width = 900; cv.height = 280; cv.className = 'jf-cv'; cv.setAttribute('aria-label', 'ارسم توقيعك هنا'); cv.style.touchAction = 'none';
  var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.lineWidth = 4.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0B2552'; g.fillStyle = '#0B2552'; var on = false, lx = 0, ly = 0;
  var pt = function (ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener('pointerdown', function (ev) { on = true; J.drawn = true; var p = pt(ev); lx = p[0]; ly = p[1]; g.beginPath(); g.arc(lx, ly, 2, 0, 7); g.fill(); try { cv.setPointerCapture(ev.pointerId); } catch (x) { void x; } ev.preventDefault(); });
  cv.addEventListener('pointermove', function (ev) { if (!on) return; var p = pt(ev); g.beginPath(); g.moveTo(lx, ly); g.lineTo(p[0], p[1]); g.stroke(); lx = p[0]; ly = p[1]; ev.preventDefault(); });
  var up = function () { on = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up); J.cv = cv; return cv; };
var jfPadClear = function (J) { if (!J.cv) return; var g = J.cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, J.cv.width, J.cv.height); g.fillStyle = '#0B2552'; J.drawn = false; };
var joinFlow = function (o, cfg) { var J = cfg.J || {}; if (J.step == null) J.step = 0; if (J.shares == null) J.shares = ''; if (!J.pay) J.pay = 'pay.wallet';
  var left = Math.max(0, (Number(o.shares) || 0) - (Number(o.subscribed_shares) || 0)), open = cfg.preview || (o.status === 'active' && left > 0), ST = open ? JF : JF.slice(0, 2);
  var SG = function () { return !!sgItem; }, IR = function () { return ST.length - 1; };
  var W = function (fn) { return cfg.src ? ivWith(cfg.src, fn) : fn(); }, clean = function (h) { return String(h).replace(/<div class="ivs-hid">[^<]*<\/div>/g, ''); };
  var Sx = function () { var mo = Number(o.months) || 0, n = nOf(J.shares) > 0 ? Math.floor(nOf(J.shares)) : 0; return { t: o.opp_type, sh: n, sp: Number(o.share_price) || 0, rt: Number(o.rate_total) || 0, mr: mo ? (Number(o.rate_total) || 0) / mo : 0, mo: mo, fq: o.payout_code, rk: o.risk, rkTo: o.risk_to || o.risk,
    gs: (o.guarantees && o.guarantees.length ? o.guarantees : o.guarantee ? [o.guarantee] : []), st: o.guar_strength, pkgs: o.pkgs || null, pk: J.pk, pay: J.pay, ok: !!J.ok, bal: cfg.bal ? cfg.bal() : null, pv: 'join', fi: o.fee_items || [], fp: o.first_payout || '', pd: o.payout_day || null }; };
  var P0 = W(function () { return { pay: ['pay.wallet', 'pay.bank'].filter(function (id) { var x = ivI(id); return x && ivSh(x, 'join'); }), pl: ivI('final.pledge'), rq: ivI('final.required') }; });
  var mustOk = W(function () { return !!(P0.pl && ivSh(P0.pl, 'join') && P0.rq && ivSh(P0.rq, 'join')); }); if (P0.pay.length && P0.pay.indexOf(J.pay) < 0) J.pay = P0.pay[0];
  var sgItem = W(function () { var x = ivI('final.sign'); return x && ivSh(x, 'join') ? x : null; }); if (!J.sg) J.sg = { email: false, whatsapp: false }; if (!J.sm) J.sm = 'draw'; if (J.sn == null) J.sn = cfg.me || '';
  if (open && !sgItem) ST = JF.filter(function (x) { return x[0] !== 'التوقيع والتوثيق'; });
  var IXN = function (nm) { for (var i = 0; i < ST.length; i++) if (ST[i][0] === nm) return i; return -1; };
  var SGI = function () { return IXN('التوقيع والتوثيق'); }, I_SH = function () { return IXN('الأسهم والباقة'); }, I_PAY = function () { return IXN('طريقة الدفع'); }, I_TRM = function () { return IXN('الشروط والإقرار'); };

  var root = el('div', { class: 'ivs jf', 'data-live-ok': '' }), bar = el('div'), body = el('div', { class: 'jf-b' }), msg = el('div', { class: 'par-now', role: 'alert' });
  var lim = function () { return (o.min_shares ? 'من ' + o.min_shares + ' ' : '') + (o.max_shares ? 'إلى ' + o.max_shares + ' سهمًا' : o.min_shares ? 'سهمًا فأكثر' : 'من سهم واحد'); };
  var check = function (to) { var S = Sx(), n = S.sh, amt = n * S.sp;
    var ish = I_SH(), ipy = I_PAY(), itr = I_TRM();
    if (ish >= 0 && to > ish) { if (!(n >= 1)) return [ish, 'اكتب عدد الأسهم.']; if (n > left) return [ish, 'المتبقي ' + num(left) + ' سهم فقط.']; if (o.min_shares && n < o.min_shares) return [ish, 'أقل عدد أسهم ' + o.min_shares + '.']; if (o.max_shares && n > o.max_shares) return [ish, 'أقصى عدد أسهم لك ' + o.max_shares + '.']; }
    if (ipy >= 0 && to > ipy && J.pay === 'pay.wallet' && S.bal != null && amt > S.bal && !cfg.preview) return [ipy, 'رصيدك المتاح ' + money(S.bal) + ' لا يكفي — اختر التحويل البنكي أو أودِع أولًا.'];
    if (itr >= 0 && to > itr && mustOk && !J.ok) return [itr, 'وافق على الإقرار النهائي أولًا.'];
    var si = SGI(); if (si >= 0 && to > si) { if (!J.sg.email || !J.sg.whatsapp) return [si, 'تحقق من الرمزين معًا — البريد والواتساب.']; if (String(J.sn || '').trim().length < 2) return [si, 'اكتب اسمك كما في هويتك.']; if (J.sm === 'draw' && !J.drawn) return [si, 'ارسم توقيعك في المربع.']; if (J.sm === 'upload' && !J.upImg) return [si, 'أرفق صورة التوقيع.']; }
    return null; };
  var signOut = function () { if (!sgItem) return null; return { method: J.sm, name: String(J.sn || '').trim(), image: J.sm === 'draw' && J.cv ? J.cv.toDataURL('image/jpeg', 0.8) : J.sm === 'upload' ? J.upImg || null : null }; };
  var otp = function (act, ch) { var t = body.querySelector('[data-jf-code="' + ch + '"]'), code = t ? String(t.value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '') : '';
    if (act === 'ok' && code.length !== 6) { msg.textContent = 'أدخل الرمز المكوّن من 6 أرقام.'; return; } msg.textContent = '';
    J.busy = ch; paint(); api('POST', '/api/partner/join-otp/' + (act === 'ok' ? 'verify' : 'send'), act === 'ok' ? { opp: o.id, channel: ch, code: code } : { opp: o.id, channel: ch })
      .then(function (r) { J.busy = null; if (act === 'ok') J.sg[ch] = true; else { J.sent = J.sent || {}; J.sent[ch] = Date.now() + ((r && r.resend_after_seconds) || 60) * 1000; } paint(); }, function (e) { J.busy = null; paint(); msg.textContent = e.message; }); };
  var go = function (to) { if (to > J.step && !cfg.preview) { var e = check(to); if (e) { J.step = Math.min(e[0], to); paint(); msg.textContent = e[1]; return; } } J.step = Math.max(0, Math.min(ST.length - 1, to)); msg.textContent = ''; J.drNote = ''; paint(); root.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  var review = function (S, c) { var pkx = W(function () { return S.pk ? ivBy('l:sub_type:' + S.pk) : null; }), pm = IV_PAY.filter(function (p) { return p[0] === S.pay; })[0];
    return '<div class="oc-g is-3">' + ocT('coins', 'teal', 'الأسهم', ocCnt(S.sh, 'سهم واحد', 'سهمان', 'أسهم', 'سهمًا'))
      + (pkx ? ocT('crown-simple', 'violet', 'الباقة', ivE(pkx.label)) : '') + (pm ? ocT(pm[1], pm[2], 'طريقة الدفع', ivE(pm[3])) : '') + '</div>'
      + '<div class="oc-sts' + (SGI() >= 0 ? ' is-3' : '') + '">' + '<div class="oc-st ' + (S.ok || !mustOk ? 'is-ok' : 'is-warn') + '">' + ivT(S.ok || !mustOk ? 'check-circle' : 'warning', S.ok || !mustOk ? 'green' : 'red', 'is-s') + '<span><em>الشروط والإقرار</em><b>' + (S.ok ? 'وافقت عليها' : mustOk ? 'لم توافق بعد' : 'الإقرار اختياري') + '</b><small>' + (S.ok || !mustOk ? 'جاهز للإرسال' : 'ارجع إلى خطوة «الشروط والإقرار» ووافق أولًا') + '</small></span></div>'
      + (S.pay === 'pay.wallet' ? '<div class="oc-st is-info">' + ivT('lock-key', 'violet', 'is-s') + '<span><em>عند الإرسال</em><b>يُحجز ' + n2(c.cap) + ' ر.س</b><small>من رصيدك — «محجوز · قيد التنفيذ» حتى الاعتماد</small></span></div>'
        : '<div class="oc-st is-info">' + ivT('bank', 'blue', 'is-s') + '<span><em>بعد الإرسال</em><b>حوّل ' + n2(c.cap) + ' ر.س</b><small>وارفع الإيصال من «طلب إيداع»</small></span></div>')
      + (SGI() >= 0 ? (function () { var dn = J.sg.email && J.sg.whatsapp && String(J.sn || '').trim().length >= 2 && (J.sm === 'type' || (J.sm === 'draw' ? J.drawn : !!J.upImg));
          return '<div class="oc-st ' + (dn ? 'is-ok' : 'is-warn') + '">' + ivT(dn ? 'check-circle' : 'note-pencil', dn ? 'green' : 'red', 'is-s') + '<span><em>التوقيع والتوثيق</em><b>' + (dn ? 'اكتمل التوقيع' : 'لم يكتمل بعد') + '</b><small>' + (dn ? 'تحققنا من رمزي البريد والواتساب' : 'ارجع إلى خطوة «التوقيع والتوثيق» وأكمل الرمزين والتوقيع') + '</small></span></div>'; })() : '') + '</div>'; };
  /* v1838: عدّاد إعادة إرسال الرمز — يظهر الوقت المتبقي على الزر ثم يتفعّل */
  var sndL = function (k) { return J.sent && J.sent[k] ? Math.max(0, Math.ceil((J.sent[k] - Date.now()) / 1000)) : 0; };
  var sndT = function (k) { var r = sndL(k); return r > 0 ? 'إعادة الإرسال بعد ' + Math.floor(r / 60) + ':' + ('0' + r % 60).slice(-2) : J.sent && J.sent[k] ? 'إعادة الإرسال' : 'إرسال الرمز'; };
  var tick = setInterval(function () { if (!root.isConnected && J.__mounted) { clearInterval(tick); return; } body.querySelectorAll('[data-jf-send]').forEach(function (b) { var k = b.dataset.jfSend, t = b.querySelector('.jf-sndt'); if (t) t.textContent = sndT(k); b.disabled = !!cfg.preview || J.busy === k || sndL(k) > 0; }); }, 1000);
  /* v1838: صورة التوقيع — تُصغَّر إلى JPEG خفيف قبل الإرسال */
  var upPick = function (f) { J.upErr = ''; if (!f) return; if (!/^image\/(png|jpeg)$/.test(f.type)) { J.upErr = 'اختر صورة PNG أو JPG.'; paint(); return; } if (f.size > 8 * 1024 * 1024) { J.upErr = 'حجم الصورة أكبر من 8 ميجابايت.'; paint(); return; }
    var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var w = Math.min(900, im.width), h = Math.round(im.height * w / im.width), cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
        var q = 0.85, d = cv.toDataURL('image/jpeg', q); while (d.length > 115000 && q > 0.3) { q -= 0.1; d = cv.toDataURL('image/jpeg', q); } if (d.length > 115000) { J.upErr = 'تعذّر تصغير الصورة — جرّب صورة أوضح وأصغر.'; paint(); return; } J.upImg = d; msg.textContent = ''; paint(); };
      im.onerror = function () { J.upErr = 'تعذّر قراءة الصورة.'; paint(); }; im.src = rd.result; }; rd.readAsDataURL(f); };
  /* v1838: حفظ طلب الانضمام كمسودة والرجوع له لاحقًا (بلا الرموز والتوقيع والإقرار) */
  var drSave = function () { if (cfg.preview) { msg.textContent = 'معاينة فقط — لا يُحفظ شيء.'; return; } msg.textContent = '';
    rpc('par_draft_save', { p_opp: o.id, p_step: J.step, p_data: { shares: String(J.shares || ''), pk: J.pk || null, pay: J.pay || null, sm: J.sm === 'upload' ? 'draw' : J.sm, sn: String(J.sn || '').slice(0, 120) } })
      .then(function () { J.draft = null; J.drNote = 'حُفظ طلبك كمسودة — تجده هنا متى رجعت للفرصة.'; paint(); }, function (e) { msg.textContent = e.message; }); };
  var drUse = function () { var d = J.draft.data || {}, to = Math.min(Number(J.draft.step) || 0, ST.length - 1); J.shares = d.shares || ''; if (d.pk) J.pk = d.pk; if (d.pay) J.pay = d.pay; if (d.sm) J.sm = d.sm; if (d.sn) J.sn = d.sn; J.draft = null; J.step = 0; go(to); };
  var drDel = function () { rpc('par_draft_delete', { p_opp: o.id }).then(function () { J.draft = null; paint(); }, function (e) { msg.textContent = e.message; }); };
  var drCard = function () { if (J.drNote) return '<div class="oc-st is-ok">' + ivT('tray', 'green', 'is-s') + '<span><em>المسودة</em><b>' + ivE(J.drNote) + '</b></span></div>';
    if (!J.draft) return ''; var d = J.draft, sx = ST[Math.min(Number(d.step) || 0, ST.length - 1)];
    return '<div class="oc-st is-info jf-dr">' + ivT('tray', 'violet', 'is-s') + '<span><em>طلب انضمام محفوظ</em><b>أكمل من خطوة «' + sx[0] + '»</b><small>حفظته ' + (d.updated_at ? ocD(String(d.updated_at).slice(0, 10)) : '') + ' — الرموز والتوقيع والإقرار تُعاد عند الإكمال.</small><span class="jf-dra"><button type="button" class="eg9-btn is-pri" data-jf-dru="1">متابعة</button><button type="button" class="eg9-btn" data-jf-drd="1">' + ivU('trash', 15) + 'حذف المسودة</button></span></span></div>'; };
  var signStep = function () { var I = J.sgi || {}, ch = function (k, g, tone, t, dest) { var ok = J.sg[k], busy = J.busy === k, wait = J.sent && J.sent[k] && J.sent[k] > Date.now();
      return '<div class="oc-st jf-otp' + (ok ? ' is-ok' : '') + '">' + ivT(ok ? 'check-circle' : g, ok ? 'green' : tone, 'is-s') + '<span><em>' + t + '</em><b>' + (ok ? 'تم التحقق' : '<bdi dir="ltr">' + ivE(dest || (cfg.preview ? (k === 'email' ? 'm•••@mail.com' : '+966 5•• ••• •12') : '…')) + '</bdi>') + '</b>'
        + (ok ? '<small>' + (k === 'email' ? 'رمز البريد صحيح' : 'رمز الواتساب صحيح') + '</small>' : '<span class="jf-otpr"><button type="button" class="eg9-btn jf-snd" data-jf-send="' + k + '"' + (cfg.preview || busy || wait ? ' disabled' : '') + '>' + ivU('paper-plane-tilt', 15) + '<span class="jf-sndt">' + sndT(k) + '</span></button><input class="ivs-in" data-jf-code="' + k + '" lang="en" dir="ltr" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="one-time-code"' + (cfg.preview ? ' disabled' : '') + '>'
        + '<button type="button" class="eg9-btn is-pri" data-jf-ok="' + k + '"' + (cfg.preview || busy ? ' disabled' : '') + '>تحقق</button></span>') + '</span></div>'; };
    return '<div class="oc-st is-info jf-must">' + ivT('shield-check', 'violet', 'is-s') + '<span><em>توثيق إلزامي</em><b>الرمزان إلزاميان معًا</b><small>نرسل رمزًا إلى بريدك ورمزًا إلى واتساب، ولا يكتمل التوقيع إلا بإدخال الرمزين.</small></span></div><div class="oc-sts">' + ch('email', 'envelope-simple', 'blue', 'رمز البريد الإلكتروني', I.email) + ch('whatsapp', 'device-mobile', 'green', 'رمز الواتساب', I.whatsapp) + '</div>'
      + '<div class="oc-hd2">' + ivU('note-pencil', 15) + 'التوقيع الإلكتروني</div><label class="ivs-pf"><small>الاسم كما في الهوية</small><input class="ivs-in" data-jf-sn="1" value="' + ivE(J.sn) + '" maxlength="120"></label>'
      + '<div class="ivs-lc is-b">' + [['draw', 'رسم التوقيع'], ['type', 'كتابة الاسم توقيعًا'], ['upload', 'إرفاق صورة التوقيع']].map(function (m) { return '<button type="button" class="ivs-lch' + (J.sm === m[0] ? ' is-on' : '') + '" data-jf-sm="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>'
      + (J.sm === 'draw' ? '<div class="jf-padw" data-jf-pad="1"></div><button type="button" class="eg9-btn" data-jf-clr="1">مسح التوقيع</button>'
        : J.sm === 'upload' ? (J.upImg ? '<div class="jf-upf"><span class="sg-img"><img src="' + J.upImg + '" alt="صورة التوقيع"></span><span class="jf-upa"><button type="button" class="eg9-btn" data-jf-upc="1">' + ivU('upload-simple', 15) + 'تغيير الصورة</button><button type="button" class="eg9-btn" data-jf-upd="1">' + ivU('trash', 15) + 'حذف</button></span></div>'
          : '<label class="jf-up">' + ivT('upload-simple', 'blue', 'is-s') + '<span><b>أرفق صورة توقيعك</b><small>صورة PNG أو JPG لتوقيعك على ورقة بيضاء</small></span><input type="file" accept="image/png,image/jpeg" data-jf-up="1" hidden></label>') + (J.upErr ? '<div class="ivs-err">' + ivE(J.upErr) + '</div>' : '')
        : '<div class="jf-typed">' + ivE(J.sn || 'اسمك') + '</div>')
      + '<div class="oc-st is-info">' + ivT('seal-check', 'violet', 'is-s') + '<span><em>موافقة إلكترونية</em><b>ملزمة وتُحفظ مع عقد المشاركة</b><small>' + ivE(sgItem && sgItem.body || '') + '</small></span></div>'; };
  var paint = function () { var S = Sx();
    bar.innerHTML = '<div class="ivs-wz jf-wz" role="tablist" aria-label="مسار الانضمام">' + ST.map(function (x, i) { var st = i === J.step ? ' is-on' : i < J.step ? ' is-ok' : ''; return '<button type="button" role="tab" aria-selected="' + (i === J.step) + '" class="ivs-wzs' + st + '" data-jf-go="' + i + '">' + ivT(i < J.step ? 'check-circle' : x[1], i === J.step ? 'violet' : i < J.step ? 'green' : 'slate', 'is-s') + '<small>' + x[0] + '</small></button>'; }).join('') + '</div>';
    var h = '<div class="ivs-wzh">' + ivT(ST[J.step][1], 'violet', 'is-s') + '<b>' + (J.step + 1) + '. ' + ST[J.step][0] + '</b></div>';
    h = drCard() + h;
    if (J.step === 0) h += W(function () { return oppCardHtml(o, 'jf'); }) + (open ? '' : '<div class="par-note">' + (o.status === 'upcoming' ? 'تُفتح للانضمام عند طرحها.' : o.status === 'past' ? 'طرح سابق — لا يقبل انضمامًا جديدًا.' : !left ? 'اكتمل الاكتتاب في هذه الفرصة.' : 'الفرصة غير مطروحة للانضمام الآن.') + '</div>');
    else if (J.step === 1) h += clean(W(function () { var fx = o.opp_type === 'extended', hf = !!(o.fee_items && o.fee_items.length), cl = ocClass(o, true);
      /* v1838: كل معلومة في مكان واحد — الآلية ثم التصنيف ثم الضمانات ثم إتاحة رأس المال (والنص الطويل لرأس المال صار بطاقته) */
      return ivMech(S, 'opp', (fx ? ['mech.f5'] : []).concat(hf ? [] : ['mech.f6'])) + (cl ? ivBlk('shield-check', 'green', 'تصنيف الفرصة', cl + ivNote('note.risk', 'opp')) : '') + ivGuar(S, 'opp', true) + (fx ? ivCap('opp', o) : '') + (o.status !== 'active' ? ivRules(S, 'opp') : ''); }));
    else if (J.step === I_SH()) { var EP = W(function () { return ivPkgs(S, 'join'); }), n = S.sh; if (!EP.some(function (x) { return x.code === J.pk; })) J.pk = EP.length ? (EP.filter(function (x) { return !ivPkgPrice(x, n * S.sp); })[0] || EP[0]).code : null; S.pk = J.pk;
      /* v1838: الأسهم بزرّي زيادة ونقص وبلاطات — المتبقي بعد مشاركتك ونصيبك من الفرصة */
      var tot = Number(o.shares) || 0, aft = Math.max(0, left - n), pc = tot ? n / tot * 100 : 0;
      h += '<div class="ivs-b jf-shb"><div class="ivs-bt">' + ivT('stack', 'teal', 'is-s') + '<b>عدد الأسهم</b><span class="par-mut">' + lim() + '</span></div><div class="jf-stp"><button type="button" class="eg9-btn" data-jf-d="1" aria-label="زيادة سهم">' + ivU('plus', 16) + '</button><input class="ivs-in" data-jf="sh" lang="en" dir="ltr" inputmode="numeric" autocomplete="off" aria-label="عدد الأسهم" value="' + ivE(J.shares) + '"><button type="button" class="eg9-btn" data-jf-d="-1" aria-label="نقص سهم"><b class="jf-mn">−</b></button></div>'
        + '<div class="oc-g is-2">' + ocT('arrow-up', 'teal', 'حدّك الأعلى', ocN(Math.min(left, Number(o.max_shares) || left)), 'سهمًا') + ocT('wallet', 'saffron', 'رأس مالك', n ? ocN(n * S.sp) : '—', n ? 'ر.س' : '') + ocT('stack', 'slate', 'المتبقي بعد مشاركتك', ocN(aft), 'سهمًا') + ocT('chart-bar', 'violet', 'نصيبك من الفرصة', n ? ocP(Math.round(pc * 10) / 10) : '—') + '</div>'
        + '</div>';
      /* الباقة: بطاقة واحدة إذا لم يكن إلا باقة واحدة، والقائمة مع ملاحظتها إذا كانت أكثر */
      h += clean(W(function () { var c = ivCalc(S, 'join'), pk1 = EP.length === 1 ? EP[0] : null, p1 = pk1 ? ivPkgPrice(pk1, n * S.sp) : 0;
        return (pk1 ? '<div class="pk1">' + ivT('crown-simple', 'saffron') + '<span class="pk1-b"><em>باقتك في هذه الفرصة</em><b>' + ivE(pk1.label) + '</b><small>' + ivE(pk1.body || '') + '</small></span><span class="pk1-p' + (p1 ? '' : ' is-free') + '">' + (p1 ? n2(p1) + ' <small>ر.س</small>' : 'مجانًا') + '</span></div>' : EP.length ? ivPkg(S, 'join', true) : '')
          + (n ? ivSch(c, S, 'join') + ivFees(c) : ''); })); }
    else if (J.step === I_PAY()) h += clean(W(function () { return ivPay(S, 'join'); }));
    else if (J.step === I_TRM()) h += clean(W(function () { var t = ivTerms('join', false, o.terms_hide || []); return ivRules(S, 'join') + (t.indexOf('ivs-hid') < 0 ? ivBlk('clipboard-text', 'navy', 'الشروط والأحكام والدليل الاسترشادي', t) : '') + ivFin(S, 'join', true); }));
    else if (J.step === SGI()) h += signStep();
    else h += W(function () { return review(S, ivCalc(S, 'join')); });
    body.innerHTML = h; var pw = body.querySelector('[data-jf-pad]'); if (pw) { pw.appendChild(jfPad(J)); }
    if (J.step === SGI() && !cfg.preview && !J.sgiQ) { J.sgiQ = 1; api('POST', '/api/partner/join-otp/info', { opp: o.id }).then(function (r) { J.sgi = r; paint(); }, function () { /* يبقى بلا إخفاء الوجهة */ });
      rpc('par_sign_state', { p_opp: o.id }).then(function (r) { if (r && r.ok) { J.sg.email = !!r.email; J.sg.whatsapp = !!r.whatsapp; paint(); } }, function () { /* */ }); }
    prev.disabled = J.step === 0; next.hidden = J.step >= ST.length - 1; send.hidden = !open || J.step < ST.length - 1; };
  body.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.jfSend) return otp('send', b.dataset.jfSend); if (b.dataset.jfOk) return otp('ok', b.dataset.jfOk); if (b.dataset.jfClr) { jfPadClear(J); return; }
    if (b.dataset.jfDru) return drUse(); if (b.dataset.jfDrd) return drDel(); if (b.dataset.jfUpc) { var fi = body.querySelector('[data-jf-up]'); if (fi) fi.click(); else { J.upImg = null; paint(); var f2 = body.querySelector('[data-jf-up]'); if (f2) f2.click(); } return; } if (b.dataset.jfUpd) { J.upImg = null; paint(); return; }
    if (b.dataset.jfD) { var mx = Math.min(left, Number(o.max_shares) || left), cur = nOf(J.shares) > 0 ? Math.floor(nOf(J.shares)) : 0, nv = Math.max(Number(o.min_shares) || 1, Math.min(mx, cur + Number(b.dataset.jfD))); J.shares = String(nv); msg.textContent = ''; paint(); return; }
    if (b.dataset.ivPk) J.pk = b.dataset.ivPk; else if (b.dataset.ivPay) J.pay = b.dataset.ivPay; else if (b.dataset.jfSm) J.sm = b.dataset.jfSm; else return; msg.textContent = ''; paint(); });
  bar.addEventListener('click', function (e) { var b = e.target.closest('[data-jf-go]'); if (b) go(+b.dataset.jfGo); });
  body.addEventListener('change', function (e) { if (e.target.dataset.ivOk) { J.ok = e.target.checked; msg.textContent = ''; } if (e.target.dataset.jfUp) upPick(e.target.files && e.target.files[0]); });
  body.addEventListener('input', function (e) { if (e.target.dataset.jfSn) { J.sn = e.target.value; var ty = body.querySelector('.jf-typed'); if (ty) ty.textContent = J.sn || 'اسمك'; return; } if (e.target.dataset.jf !== 'sh') return; J.shares = e.target.value; msg.textContent = ''; /* v1857: لا يبقى تنبيه «اكتب عدد الأسهم» بعد كتابته */ clearTimeout(body.__t); body.__t = setTimeout(function () { paint(); var t = body.querySelector('[data-jf="sh"]'); if (t) { t.focus(); var L0 = t.value.length; try { t.setSelectionRange(L0, L0); } catch (x) { void x; } } }, 350); });
  var prev = btn('السابق', { ic: 'caret-right', on: function () { go(J.step - 1); } }), next = btn('التالي', { cls: 'is-pri', ic: 'caret-left', on: function () { go(J.step + 1); } });
  var send = btn(cfg.preview ? 'إرسال طلب الانضمام — معاينة فقط' : 'إرسال طلب الانضمام', { cls: 'is-pri', ic: 'check', on: function () { if (cfg.preview) { msg.textContent = 'معاينة فقط — لا يُرسل شيء.'; return; } var e = check(ST.length); if (e) { J.step = e[0]; paint(); msg.textContent = e[1]; return; } msg.textContent = ''; J.signOut = signOut(); cfg.onSend(J, Sx(), send, msg); } });
  if (cfg.preview) send.disabled = false;
  var save = btn('حفظ كمسودة', { ic: 'tray', on: drSave }); save.hidden = !open; save.classList.add('jf-sv');
  root.appendChild(bar); root.appendChild(body); root.appendChild(msg); root.appendChild(el('div', { class: 'par-acts jf-ft' }, [prev, save, next, send])); J.__mounted = 1; paint(); holLoad(function () { if (root.isConnected || !J.__gone) paint(); });
  if (open && !cfg.preview && o.id) rpc('par_draft_get', { p_opp: o.id }).then(function (r) { if (r && r.draft) { J.draft = r.draft; paint(); } }, function () { /* المسودة اختيارية */ });
  return root; };

if (PTN) {
  var D = {}, FIXQ = null, SEEN = {};
  /* طلب أعاده فريق المالية: شريط واضح بالمطلوب وزر «استكمال الطلب» — وظهوره يُسجَّل «اطّلع» للفريق مرة لكل إعادة */
  var markSeen = function (d, what) { var key = d.id + ':' + what + ':' + (d.return_count || 0); if (SEEN[key]) return; SEEN[key] = 1;
    rpc('par_deposit_seen', { p_id: d.id, p_what: what }).then(function (j) { if (j && j.noted) depNotify(d.id); }, function () { /* المتابعة لا توقف الصفحة */ }); };
  var retBanners = function (rows, onFix) { var R = (rows || []).filter(function (d) { return d.status === 'needs_changes'; }); R.forEach(function (d) { markSeen(d, 'view'); });
    return R.map(function (d) { return el('section', { class: 'par-ret' }, [tile('arrow-counter-clockwise', 'violet'), el('div', {}, [el('small', { text: 'أعاد فريق المالية طلبك ' + d.dep_no + ' (' + money(d.amount) + ') للاستكمال — المطلوب منك:' }), reasonsEl(d.return_note, 'violet')]),
      btn('استكمال الطلب', { cls: 'is-pri', ic: 'arrow-counter-clockwise', on: function () { onFix(d); } })]); }); };
  var getP = function (fn, key, args) { return rpc(fn, args).then(function (j) { D[key] = j; return j; }); };
  /* الرئيسية */
  page('pt-home', 'الرئيسية', ['house', 'teal'], null, function () {
    var h = D.home || {}, me = (window.__teraApp.me && window.__teraApp.me()) || {}, nm = String(me.full_name || '').trim().split(/\s+/), shortNm = nm.length > 1 ? nm[0] + ' ' + nm[nm.length - 1] : (nm[0] || '');
    var hr = new Date().getHours(), dt = '', o = D.mkt ? (D.mkt.rows || []).filter(function (x) { return x.status === 'active' || x.status === 'upcoming'; }).slice(0, 3) : null;
    try { dt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { dt = ''; }
    var RB = retBanners(D.dep && D.dep.rows, function (d) { FIXQ = d.id; goTo('pt-dep'); });
    return [el('div', { class: 't2-stack tqn-home pt-home par-home' }, RB.concat([
      el('section', { class: 'tqn-hero pt-hero' }, [el('div', { class: 'tqn-hero-me' }, [el('span', { class: 'tqn-hero-av', text: (shortNm || '؟').charAt(0) }), el('div', { class: 'tqn-hero-tx' }, [el('p', { class: 'tqn-hero-g', text: hr < 12 ? 'صباح الخير' : 'مساء الخير' }), el('h1', { text: shortNm }), el('p', { class: 'tqn-hero-m' }, [el('span', { class: 'tqn-hero-r', text: 'الشريك' }), el('span', { text: dt })])])])]),
      kpis([['a', 'آخر تقييم للمحفظة', D.home ? money((Number(h.balance) || 0) + (Number(h.invested) || 0)) : '—', 'chart-bar', 'blue'], ['b', 'عدد العقود الإجمالي', D.home ? num(h.contracts_total) : '—', 'handshake', 'violet'], ['c', 'الرصيد المتاح', D.home ? money(h.available) : '—', 'wallet', 'saffron']]),
      card('أحدث الفرص', 'storefront', 'violet', [o === null ? note('جارٍ التحميل…') : o.length ? el('div', { class: 'par-list' }, o.map(function (x) { return oppRow(x, function () { var T = P['pt-opp'].S; T.id = x.id; T.crumb = x.opp_no; goTo('pt-opp'); }); })) : empty('لا فرص مطروحة الآن', '')])]))];
  }, function () { return Promise.all([getP('par_my_home', 'home'), getP('par_market', 'mkt'), getP('par_my_deposits', 'dep').catch(function () { return null; })]); });

  /* سوق الفرص — v1819: صفحة واحدة بمقطع النوع، وطلب الدخول من تفاصيل الفرصة المطروحة بعد الموافقة على الإقرارات */
  var ptTySeg = function (S, k) { var lb = {}; ((D.mkt && D.mkt.rows) || []).forEach(function (o) { if (o.opp_type_label) lb[o.opp_type] = o.opp_type_label; });
    return seg([['all', 'كل الأنواع']].concat(OTY.map(function (t) { return [t[0], lb[t[0]] || t[1]]; })), S.ty || 'all', function (v) { S.ty = v; draw(k); }); };
  /* v1822: الفرصة وطلب الدخول من «مركز إعدادات الشراكات» — ما يراه الشريك هنا هو ما يُحسب عليه (par_inv_view + par_join) */
  var ivSrc = function () { if (D.ivs) return D.ivs; if (!D.ivBusy) { D.ivBusy = true; Promise.all([rpc('par_inv_view', { p_loc: 'opp' }), rpc('par_inv_view', { p_loc: 'join' })]).then(function (r) {
      var M = {}, LS = {}; [['opp', r[0]], ['join', r[1]]].forEach(function (z) { (z[1].items || []).forEach(function (x) { var m = M[x.id] || (M[x.id] = Object.assign({ active: true, locs: [] }, x)); m.locs.push(z[0]); });
        (z[1].lists || []).forEach(function (x) { var q = x.list_key + ':' + x.code, m = LS[q] || (LS[q] = Object.assign({ active: true, locs: [] }, x)); m.locs.push(z[0]); }); });
      D.ivBusy = false; D.ivs = { items: Object.keys(M).map(function (q) { return M[q]; }), lists: Object.keys(LS).map(function (q) { return LS[q]; }), soon: r[1].soon || [] }; draw('pt-opp'); }, function () { D.ivBusy = false; D.ivs = { items: [], lists: [] }; draw('pt-opp'); }); } return null; };
  var ivOf = function (o) { var src = D.ivs, base = { items: src.items, lists: src.lists.slice(), soon: src.soon || [] };
    if (o.payout_code && !src.lists.some(function (x) { return x.list_key === 'payout' && x.code === o.payout_code; })) base.lists.push({ list_key: 'payout', code: o.payout_code, label: o.payout_label, value: o.payout_months, active: true, locs: [] }); /* دورية الفرصة تُحسب ولو أُخفيت قائمتها */
    return base; };
  var ivSimOf = function (o, J) { var mo = Number(o.months) || 0; return { t: o.opp_type, sh: nOf(J.shares) > 0 ? nOf(J.shares) : 0, sp: Number(o.share_price) || 0, rt: Number(o.rate_total) || 0, mr: mo ? (Number(o.rate_total) || 0) / mo : 0, mo: mo, fq: o.payout_code,
    rk: o.risk, gs: (o.guarantees && o.guarantees.length ? o.guarantees : o.guarantee ? [o.guarantee] : []), st: o.guar_strength, pkgs: o.pkgs || null, pk: J.pk, pay: J.pay, ok: J.ok, bal: D.home ? Number(D.home.available) || 0 : null }; };
  var ivHtml = function (h) { var d0 = el('div', { class: 'ivs ivs-pt' }); d0.innerHTML = h; return d0; };
  var mkt = function (k, t) {
    page(k, t, ['storefront', 'teal'], 'pt-home', function (S) {
      var all = D.mkt ? (D.mkt.rows || []).filter(function (o) { return !S.ty || S.ty === 'all' || o.opp_type === S.ty; }) : null;
      if (S.id) { var o = ((D.mkt && D.mkt.rows) || []).filter(function (x) { return x.id === S.id; })[0]; if (!o) return [note('جارٍ التحميل…')];
        if (S.jnId !== o.id) { S.jnId = o.id; S.jn = null; }
        var src = ivSrc(); if (!src) return [note('جارٍ التحميل…')]; src = ivOf(o);
        if (!D.home && !D.homeBusy) { D.homeBusy = true; getP('par_my_home', 'home').then(function () { D.homeBusy = false; }, function () { D.homeBusy = false; }); }
        return [card('مسار الانضمام', 'handshake', 'teal', [joinFlow(oppView(o), { src: src, me: ((window.__teraApp.me && window.__teraApp.me()) || {}).full_name || '', J: S.jn || (S.jn = {}), bal: function () { return D.home ? Number(D.home.available) || 0 : null; },
          onSend: function (J, Sx, send, msg) { var R0 = null; /* v1831: إرسال طلب الانضمام من آخر خطوة في المسار */
            act(send, null, function () { return rpc('par_join', { p_opp: o.id, p_shares: Sx.sh, p_pkg: J.pk, p_pledge: !!J.ok, p_pay: J.pay, p_sign: J.signOut }).then(function (r) { R0 = r; }); },
              function () { var r = R0 || {}; S.jn = null; D.ctr = null; D.mkt = null; D.home = null; D.led = null;
                if (r.pay === 'pay.bank') popGo('أُرسل طلب الانضمام ' + (r.req_no || ''), ['حوّل ' + money(r.amount) + ' إلى حساب المنصة، ثم ارفع الإيصال من «طلب إيداع».', 'بعد مطابقته يُعتمد انضمامك ويُخصم المبلغ من رصيدك.'].concat((function () { var x = (D.ivs && D.ivs.items || []).filter(function (y) { return y.id === 'pay.bank_hours'; })[0]; return x && Number(x.value) > 0 ? ['إن لم يُرفع الإيصال خلال ' + num(x.value) + ' ساعة يُلغى الطلب تلقائيًا.'] : []; })()), 'طلب إيداع الآن', function () { var T = P['pt-dep'].S, me = ((window.__teraApp.me && window.__teraApp.me()) || {}).full_name || ''; T.F = Object.assign(depNewF(me), { amount: String(r.amount || '') }); T.view = 'new'; goTo('pt-dep'); });
                else pop(true, 'أُرسل طلب الانضمام ' + (r.req_no || ''), ['حُجز ' + money(r.amount) + ' من رصيدك — قيد التنفيذ.', 'يُخصم عند اعتماد الإدارة ويُعاد إن رُفض الطلب، وتجده في «المشاركات».']); reload(k); }); } })])]; }
      var F = [['all', 'الكل', null, 'storefront', 'teal'], ['active', 'المطروحة', ['active'], 'storefront', 'green'], ['upcoming', 'القادمة', ['upcoming'], 'clock', 'blue'], ['done', 'المكتملة والمنتهية', ['completed', 'ended', 'closed', 'cancelled', 'past'], 'check-circle', 'slate']];
      var f = F.filter(function (x) { return x[0] === S.f; })[0] || F[0];
      var R = all ? search(all.filter(function (o) { return !f[2] || f[2].indexOf(o.status) >= 0; }), S.q, function (o) { return [o.opp_no, o.title]; }) : null;
      if (R && S.sort === 'cap') R = R.slice().sort(function (a, b) { return (Number(b.capital) || 0) - (Number(a.capital) || 0); });
      return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (o) { return !x[2] || x[2].indexOf(o.status) >= 0; }), x[3], x[4]]; }), S.f, function (v) { S.f = v; draw(k); }),
        tools(k, 'بحث برقم الفرصة أو اسمها…', [ptTySeg(S, k), seg([['new', 'الأحدث'], ['cap', 'رأس المال']], S.sort, function (v) { S.sort = v; draw(k); })]),
        R === null ? note('جارٍ التحميل…') : R.length ? (function () { var g = el('div', { class: 'ivs ivs-ocg' }); g.innerHTML = R.map(function (o) { return '<button type="button" data-oc="' + o.id + '" aria-label="' + ivE(o.title || o.opp_no) + '">' + ocMarket(o) + '</button>'; }).join(''); g.addEventListener('click', function (e) { var b = e.target.closest('[data-oc]'); if (!b) return; var o2 = R.filter(function (x) { return x.id === b.dataset.oc; })[0]; if (o2) open(k, o2.id, o2.opp_no); }); return g; })() : empty('لا فرص هنا', 'لا شيء في هذا التصنيف الآن.', 'storefront')];
    }, function () { return getP('par_market', 'mkt'); });
  };
  mkt('pt-opp', 'سوق الفرص');

  /* سجلات المشاركات وتفاصيلها */
  /* v1819: «المشاركات» صفحة واحدة بمقطع النوع — بدل «سجل العقود» والسجلين المكررين */
  var rec = function (k, t) {
    page(k, t, ['handshake', 'teal'], 'pt-home', function (S) {
      if (S.id) { var d = S.x; if (!d) { if (!S.busy) { S.busy = true; Promise.all([rpc('par_my_contract', { p_id: S.id }), rpc('par_contract_terms', { p_contract: S.id }).catch(function () { return { rows: [] }; })]).then(function (r) { var j = r[0]; j.terms = r[1].rows || []; j.guide = r[1].guide || []; S.busy = false; if (S.id === j.contract.id) { S.x = j; draw(k); } }, function (e) { S.busy = false; S.id = null; P[k].err = e.message; draw(k); }); } return [note('جارٍ التحميل…')]; }
        var cc = d.contract || {}, canX = cc.status === 'pending' && cc.source === 'partner';
        return ctrDetail(S, k, d, { L: noL, acts: [canX ? btn('إلغاء طلب الانضمام', { cls: 'par-danger', ic: 'x-circle', on: function () { /* v1839: إلغاء مجاني ما دام الطلب قيد المراجعة */
          var go = btn('نعم، ألغِ الطلب', { cls: 'par-danger', ic: 'x-circle', on: function () { act(go, dx, function () { return rpc('par_contract_cancel_own', { p_id: cc.id }); }, function () { S.x = null; D.ctr = null; reload(k); pop(true, 'أُلغي طلب الانضمام', [cc.hold_amount || cc.pay === 'pay.wallet' ? 'أُعيد المبلغ المحجوز إلى رصيد محفظتك.' : 'لن يُطلب منك تحويل المبلغ.']); }); } });
          var dx = drawer({ t: 'إلغاء طلب الانضمام ' + (cc.req_no || ''), g: 'x-circle', tone: 'red', fit: true, body: [el('div', { class: 'oc-st is-warn' }, [tile('warning', 'red'), el('span', {}, [el('em', { text: 'إلغاء مجاني' }), el('b', { text: 'الطلب ما زال قيد المراجعة، فيمكنك إلغاؤه بلا رسوم.' }), el('small', { text: 'إن دفعت من المحفظة يُعاد المبلغ المحجوز إلى رصيدك فورًا. ولا يمكن التراجع عن الإلغاء.' })])])], foot: [go] }); } }) : null,
          btn('طباعة / PDF', { ic: 'download-simple', on: function () { printCtr(d, noL); } })] }); }
      var all = D.ctr ? (D.ctr.rows || []).filter(function (c) { return !S.ty || S.ty === 'all' || (c.opp && c.opp.opp_type === S.ty); }) : null;
      var F = [['all', 'الكل', null, 'stack', 'teal'], ['act', 'قائم / نشط', ['active', 'extended'], 'handshake', 'green'], ['pend', 'قيد الانتظار', ['pending', 'suspended'], 'hourglass-medium', 'saffron'], ['done', 'مكتملة ومنتهية', ['completed', 'ended', 'closed', 'cancelled'], 'check-circle', 'slate']];
      var f = F.filter(function (x) { return x[0] === S.f; })[0] || F[0];
      var R = all ? search(all.filter(function (c) { return !f[2] || f[2].indexOf(c.status) >= 0; }), S.q, function (c) { return [c.req_no, c.opp && c.opp.opp_no, c.opp && c.opp.title]; }) : null;
      if (R && S.sort === 'amt') R = R.slice().sort(function (a, b) { return (Number(b.amount) || 0) - (Number(a.amount) || 0); });
      return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (c) { return !x[2] || x[2].indexOf(c.status) >= 0; }), x[3], x[4]]; }), S.f, function (v) { S.f = v; draw(k); }),
        tools(k, 'بحث برقم المشاركة أو الفرصة…', [ptTySeg(S, k), seg([['new', 'الأحدث'], ['amt', 'المبلغ']], S.sort, function (v) { S.sort = v; draw(k); })]),
        list(R && R.map(function (c) { return ctrRow(c, function () { open(k, c.id, c.req_no); }); }), 'لا مشاركات هنا', 'تظهر هنا مشاركاتك وطلبات دخولك في الفرص.')];
    }, function () { return getP('par_my_contracts', 'ctr'); });
  };
  rec('pt-ctr', 'المشاركات');

  /* المحفظة: نظرة عامة */
  /* v1817: تقييد السحب أو الإيداع على محفظة الشريك — يراه بسببه وموعد رفعه */
  var rsBand = function (kind) { var R = ((D.rs && D.rs.rows) || []).filter(function (r) { return !kind || r.kind === kind; }); if (!R.length) return null;
    return el('section', { class: 'par-hbs' }, R.map(function (r) { var t = r.kind === 'withdraw' ? ['السحب', 'arrow-up', 'طلب سحب'] : ['الإيداع', 'arrow-down', 'رفع طلب إيداع جديد'];
      return el('div', { class: 'par-hb is-solo is-red' }, [el('div', { class: 'par-hb-h' }, [tile(t[1], 'red', 'is-s'), el('div', {}, [el('b', { text: t[0] + ' مقيّد على محفظتك — لا يمكنك ' + t[2] + ' الآن' }), el('small', { text: (r.reason || '') + (r.note ? ' · ' + r.note : '') })])]),
        el('div', { class: 'par-hb-g' }, [el('span', { class: 'par-hb-c' }, [ui('clock', 15), el('span', {}, [el('small', { text: 'منذ' }), el('b', { text: holdAge(r) })])]), el('span', { class: 'par-hb-c' }, [ui('calendar-check', 15), el('span', {}, [el('small', { text: r.until_at ? 'يُرفع تلقائيًا' : 'الرفع' }), el('b', { text: r.until_at ? day(r.until_at) + ' · ' + dt12(r.until_at) : 'من الإدارة' })])])])]); })); };
  page('pt-ov', 'نظرة عامة', ['wallet', 'teal'], 'pt-home', function () {
    var h = D.home; if (!h) return [note('جارٍ التحميل…')];
    var HL = (D.led && D.led.holds) || []; /* v1806: المعلّق وأسبابه */
    return [kpis([['b', 'الرصيد', money(h.balance), 'wallet', 'saffron'], ['a', 'المتاح للسحب', money(h.available), 'arrow-up', 'green'], Number(h.held) > 0 ? ['h', 'المعلّق', money(h.held), 'lock-key', 'saffron'] : null, ['i', 'رؤوس الأموال في المشاركات', money(h.invested), 'handshake', 'violet'], ['v', 'قيمة المحفظة', money((Number(h.balance) || 0) + (Number(h.invested) || 0)), 'chart-bar', 'blue']]),
      rsBand(null), holdsCard(HL, false, null, true),
      card('تفاصيل المحفظة', 'list-checks', 'teal', [kv([['إيداعات قيد المعالجة', money(h.pending_deposits)], ['سحوبات قيد المعالجة', money(h.pending_withdrawals)], ['إجمالي الإيداعات المعتمدة', money(h.deposits_total)], ['الأرباح المحققة', money(h.realized_profit)],
        ['الأرباح المتوقعة', money(h.expected_profit)], ['أرباح قادمة للصرف', money(h.upcoming_profit)], ['المشاركات النشطة', num(h.contracts_active)], ['إجمالي المشاركات', num(h.contracts_total)]])])];
  }, function () { return Promise.all([getP('par_my_home', 'home'), getP('par_my_ledger', 'led'), getP('par_my_restrictions', 'rs').catch(function () { D.rs = null; })]); });

  /* مركز الإيداعات */
  page('pt-dep', 'طلب إيداع', ['arrow-down', 'teal'], 'pt-home', function (S) {
    var V = S.view || 'list', rows = D.dep ? D.dep.rows || [] : null;
    if (FIXQ && rows) { S.fix = FIXQ; S.FX = null; FIXQ = null; }
    var body, fx = S.fix && rows ? rows.filter(function (d) { return d.id === S.fix && d.status === 'needs_changes'; })[0] : null;
    if (fx) markSeen(fx, 'fix');
    if (S.fix && rows && !fx) S.fix = null;
    if (fx) { /* استكمال طلب أعاده الفريق: ملاحظة الفريق ثم النموذج نفسه معبّأ */
      var B0 = D.bank || { rows: [], banks: [] }, me0 = ((window.__teraApp.me && window.__teraApp.me()) || {}).full_name || '';
      var FX = S.FX && S.FX.__id === fx.id ? S.FX : (S.FX = Object.assign(depFromRow(fx), { __id: fx.id })), AS0 = null;
      var o0 = { accounts: B0.rows, banks: B0.banks, me: me0, cur: (fx.files || []).filter(function (f) { return !f.replaced_at; }), sendT: 'إرسال بعد الاستكمال', redraw: function () { draw('pt-dep'); } };
      var send0 = function () {
        if (!depGo(FX)) { draw('pt-dep'); scrollMiss(P['pt-dep'].R); return; }
        act(AS0 && AS0.querySelector('.t2-btn.is-primary'), null, async function () {
          if (FX.files.length) { var L0 = await uploadMany(FX.files); await rpc('par_deposit_attach', { p_id: fx.id, p_files: L0 }); }
          var RM = Object.keys(FX.rm || {}); for (var ri = 0; ri < RM.length; ri++) await api('POST', BASE + '/file-remove', { file: RM[ri] }); /* v1802: المستبدَل والمحذوف يُحذفان نهائيًا بعد إرفاق الجديد */
          await rpc('par_deposit_resubmit', { p_id: fx.id, p: depPayload(FX) }); depNotify(fx.id);
          S.fix = null; S.FX = null; S.view = 'list'; pop(true, 'أُرسل الطلب ' + fx.dep_no + ' بعد الاستكمال', ['يكمل فريق المالية مراجعته.']);
        }, function () { reload('pt-dep'); });
      };
      o0.aside = function () { var n = depAside(FX, o0, send0); if (AS0 && AS0.parentNode) AS0.replaceWith(n); AS0 = n; };
      o0.aside();
      return [el('div', { class: 'par-acts' }, [btn('مركز الإيداعات', { ic: 'caret-right', on: function () { S.fix = null; S.FX = null; S.view = 'list'; draw('pt-dep'); } })]),
        el('section', { class: 'par-ret' }, [tile('arrow-counter-clockwise', 'violet'), el('div', {}, [el('small', { text: 'أعاد فريق المالية طلبك ' + fx.dep_no + ' للاستكمال — المطلوب منك:' }), reasonsEl(fx.return_note, 'violet')])]),
        el('div', { class: 'fx-co' }, [el('div', { class: 'fx-co-m' }, depSections(FX, o0)), AS0])];
    }
    if (V === 'new') {
      var B = D.bank || { rows: [], banks: [] }, me = ((window.__teraApp.me && window.__teraApp.me()) || {}).full_name || '';
      var F = S.F = S.F || depNewF(me), AS = null;
      var o = { accounts: B.rows, banks: B.banks, me: me, redraw: function () { draw('pt-dep'); } };
      var send = function () {
        if (!depGo(F)) { draw('pt-dep'); scrollMiss(P['pt-dep'].R); return; }
        act(AS && AS.querySelector('.t2-btn.is-primary'), null, async function () {
          var r = await rpc('par_deposit_submit', { p: depPayload(F) }); var L = await uploadMany(F.files); await rpc('par_deposit_attach', { p_id: r.id, p_files: L }); depNotify(r.id);
          S.F = null; S.view = 'list'; pop(true, 'أُرسل طلب الإيداع ' + r.dep_no, ['يراجعه فريق المالية ثم يُضاف المبلغ إلى رصيدك.']);
        }, function () { reload('pt-dep'); });
      };
      o.aside = function () { var n = depAside(F, o, send); if (AS && AS.parentNode) AS.replaceWith(n); AS = n; };
      o.aside();
      return [el('div', { class: 'par-acts' }, [btn('مركز الإيداعات', { ic: 'caret-right', on: function () { S.view = 'list'; draw('pt-dep'); } })]), depSteps(), el('div', { class: 'fx-co' }, [el('div', { class: 'fx-co-m' }, depSections(F, o)), AS])];
    }
    /* القائمة بقالب «مركز الإيداعات» عند الإدارة نفسه: الرأس · بطاقات الحالات · البحث · بطاقة لكل طلب بمساره والتالي وإجرائه */
    var PF = [['all', 'كل الطلبات', null, 'stack', 'k-char'], ['rev', 'قيد المراجعة', ['pending_receipt', 'pending_review', 'verifying', 'pending_approval', 'approved'], 'magnifying-glass', 'k-blue'], ['ret', 'بانتظار استكمالك', ['needs_changes'], 'arrow-counter-clockwise', 'k-purple'], ['done', 'أُضيف لمحفظتك', ['credited', 'completed'], 'check-circle', 'k-green'], ['rej', 'مرفوضة وملغاة', ['rejected', 'cancelled'], 'x-circle', 'k-grey']];
    var pf = PF.filter(function (x) { return x[0] === S.f; })[0] || PF[0];
    var PT_NEXT = { pending_receipt: 'أرفق الإيصال', pending_review: 'يستلمه فريق المالية', verifying: 'يطابقه فريق المالية مع كشف الحساب', pending_approval: 'بانتظار الاعتماد', approved: 'يُضاف المبلغ إلى محفظتك', needs_changes: 'استكمل المطلوب منك وأرسله', credited: 'أُضيف المبلغ إلى محفظتك', completed: 'اكتمل', rejected: 'رُفض الطلب', cancelled: 'ألغيت الطلب' };
    var vis = rows ? search(rows.filter(function (d) { return !pf[2] || pf[2].indexOf(d.status) >= 0; }), S.q, function (d) { return [d.dep_no, d.from_bank, d.ref_no, d.payer_name]; }) : null;
    var qIn = el('input', { class: 'egl-q-in', type: 'search', placeholder: 'ابحث برقم الطلب أو البنك أو المرجع', 'aria-label': 'بحث في إيداعاتي', value: S.q || '', 'data-q': 'pt-dep', oninput: function (e) { S.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(function () { draw('pt-dep'); var i = P['pt-dep'].R.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
    var prow = function (d) {
      var tone = st(DEP_ST, d.status)[1], nf = (d.files || []).filter(function (f) { return !f.replaced_at; }).length, ret = d.status === 'needs_changes', open0 = DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0;
      var tag = function (kids, cls) { return el('span', { class: 'egl-tag' + (cls ? ' ' + cls : '') }, kids); };
      var up = null; /* v1804: بعد الإرسال لا يعدّله الشريك ولا يرفق عليه — الإرفاق فقط عند الإنشاء أو الاستكمال */
      var go = ret ? btn('استكمال الطلب', { cls: 'is-pri', ic: 'arrow-counter-clockwise', on: function () { S.fix = d.id; S.FX = null; draw('pt-dep'); } })
        : ['pending_receipt', 'pending_review'].indexOf(d.status) >= 0 ? btn('إلغاء الطلب', { cls: 'par-danger', ic: 'x-circle', on: function () { act(null, null, function () { return rpc('par_deposit_cancel', { p_id: d.id }).then(function (r) { depNotify(d.id); return r; }); }, function () { reload('pt-dep'); }); } }) : null;
      if (ret) markSeen(d, 'view');
      return el('article', { class: 'egl-row egl-row4 is-' + tone }, [
        el('span', { class: 'egl-av par-av', 'aria-hidden': 'true' }, [tsv(ret ? 'arrow-counter-clockwise' : DEP_DONE.indexOf(d.status) >= 0 ? 'check-circle' : 'arrow-down', tone)]),
        el('div', { class: 'egl-body' }, [
          el('div', { class: 'egl-l1 egl-l1v' }, [el('b', { class: 'egl-nm' }, [ltr(d.dep_no)]), el('span', { class: 'egl-tags' }, [tag([ui('calendar-blank', 13), 'أُرسل ', ltr(tAt(d.created_at))], 'is-dt'),
            d.created_by && d.created_by !== d.user_id ? tag([ui('user', 13), 'بإدخال الإدارة'], 'is-mut') : null, open0 && !ret ? tag([ui('lock-key', 13), 'أُرسل — لا يُعدَّل'], 'is-mut') : null, nf ? el('button', { type: 'button', class: 'egl-tag par-tagb', 'data-live-ok': '', onclick: function () { filesDr(d); } }, [ui('file-text', 13), 'المرفقات ' + nf]) : null])]),
          el('div', { class: 'egl-l2' }, [el('span', { class: 'egl-mny' }, [el('small', { text: 'المبلغ' }), el('b', {}, [ltr(money(d.amount))])]),
            d.to_account ? el('span', { class: 'egl-mny' }, [el('small', { text: 'إلى' }), el('b', { text: d.to_account.bank_name })]) : null,
            el('span', { class: 'egl-mny' }, [el('small', { text: 'من' }), el('b', {}, [d.from_bank || '—', d.payer_last4 ? ' ' : '', d.payer_last4 ? ltr('•••• ' + d.payer_last4) : ''])]),
            el('span', { class: 'egl-mny' }, [el('small', { text: 'التحويل' }), el('b', {}, [d.transfer_date ? day(d.transfer_date) : '—'])])]),
          depTrack(d, true),
          el('div', { class: 'egl-cap is-' + tone }, [el('b', { text: st(DEP_ST, d.status)[0] }), el('span', { text: 'التالي: ' + (PT_NEXT[d.status] || '') })]),
          ret ? reasonsEl(d.return_note, 'violet') : d.status === 'rejected' ? reasonsEl(d.reject_reason, 'red') : null]),
        el('div', { class: 'egl-go4' }, [go, up].filter(Boolean))]);
    };
    var lst = el('div', { class: 'egl-list' }, vis === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : vis.length ? vis.map(prow)
      : [el('div', { class: 'egl-empty' }, [tile('arrow-down', 'green'), el('b', { text: rows.length ? 'لا طلبات في «' + pf[1] + '»' : 'لا إيداعات بعد' }), el('small', { text: rows.length ? 'لا شيء هنا الآن.' : 'ابدأ بـ«طلب إيداع جديد».' })])]);
    return [head('', 'حوّل إلى أحد حسابات المنصة وأرسل طلب الإيداع بإيصاله — يُضاف المبلغ إلى محفظتك بعد مراجعة المالية.', 'arrow-down', 'green', [btn('طلب إيداع جديد', { cls: 'is-pri', ic: 'plus', on: function () { S.view = 'new'; draw('pt-dep'); } })]),
      kpis(PF.map(function (x) { return [x[0], x[1], cnt(rows, function (d) { return !x[2] || x[2].indexOf(d.status) >= 0; }), x[3], x[4]]; }), S.f || 'all', function (v) { S.f = v; draw('pt-dep'); }),
      el('section', { class: 'egl-card' }, [el('div', { class: 'egl-tools' }, [el('label', { class: 'egl-q' }, [ui('magnifying-glass', 18), qIn])]), lst])];
  }, function () { return Promise.all([getP('par_my_deposits', 'dep'), getP('par_bank_accounts', 'bank')]); });

  /* المعاملات المالية — حركات المحفظة */
  page('pt-tx', 'المعاملات المالية', ['list-checks', 'teal'], 'pt-home', function (S) { if (S) return toStmt('pt-stmt', 'all');
    var all = D.led ? D.led.rows || [] : null;
    var F = [['all', 'الكل', 'stack', 'teal']].concat(Object.keys(LK).map(function (x) { return [x, LK[x][0], LK[x][1], LK[x][2]]; }));
    var R = all ? search(all.filter(function (l) { return S.f === 'all' || l.kind === S.f; }), S.q, function (l) { return [l.descr]; }) : null;
    return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (l) { return x[0] === 'all' || l.kind === x[0]; }), x[2], x[3]]; }), S.f, function (v) { S.f = v; draw('pt-tx'); }),
      tools('pt-tx', 'بحث في وصف العملية…'), list(R && R.map(function (l) { return ledRow(l, false); }), 'لا معاملات', '')];
  }, function () { return getP('par_my_ledger', 'led'); });

  /* الأرباح الدورية — جدول التحصيل لكل المشاركات */
  page('pt-profit', 'الأرباح الدورية', ['coins', 'teal'], 'pt-home', function (S) {
    return profitView(D.sch ? D.sch.rows || [] : null, S, 'pt-profit', { ph: 'بحث برقم المشاركة أو الفرصة…' });
  }, function () { return getP('par_my_schedule', 'sch'); });

  /* طلب سحب */
  page('pt-wd', 'طلب سحب', ['arrow-up', 'teal'], 'pt-home', function (S) {
    var w = D.wd; if (!w) return [note('جارٍ التحميل…')];
    if (!D.rs) getP('par_my_restrictions', 'rs').then(function () { if (rsBand('withdraw')) draw('pt-wd'); }, function () { /* */ });
    var rsW = rsBand('withdraw');
    /* v1842: مدة تنفيذ السحب بأيام العمل — ملاحظة ثابتة، وتنبيه إذا كان اليوم عطلة أسبوعية أو رسمية */
    if (!D.wdi && !S.wdiQ) { S.wdiQ = 1; rpc('par_wd_info').then(function (j) { D.wdi = j; draw('pt-wd'); }, function () { D.wdi = { items: {} }; }); }
    var wdNote = (function () { var I = (D.wdi && D.wdi.items) || {}, nt = I['wd.note'], on = I['wd.off_note'], a = I['wd.days_from'], b = I['wd.days_to']; if (!nt && !on) return null;
      var H = {}; ((D.wdi && D.wdi.holidays) || []).forEach(function (h) { var d = h.date_from, g = 0; while (d && d <= h.date_to && g++ < 70) { H[d] = 1; d = ocAddD(d, 1); } });
      var tz = new Date(), iso = function (x) { var q = function (n) { return (n < 10 ? '0' : '') + n; }; return x.getFullYear() + '-' + q(x.getMonth() + 1) + '-' + q(x.getDate()); }, today = iso(tz), off = function (d) { var w = new Date(d + 'T00:00:00').getDay(); return w === 5 || w === 6 || !!H[d]; };
      var isOff = D.wdi.bizdays !== false && off(today), nx = today, g2 = 0; if (isOff) { while (off(nx) && g2++ < 120) nx = ocAddD(nx, 1); }
      /* v1859: عدّ الأيام بالعربية — «من يوم عمل واحد إلى 5 أيام عمل» لا «من 1 يوم عمل» */
      var dN = function (v, d) { var n = v != null ? Number(v) : d; return n === 1 ? 'يوم عمل واحد' : n === 2 ? 'يومي عمل' : n >= 3 && n <= 10 ? ocN(n) + ' أيام عمل' : ocN(n) + ' يوم عمل'; };
      var fx = function (t) { return String(t || '').replace(/\{من\}\s*(يوم|أيام) عمل/g, dN(a && a.value, 1)).replace(/\{إلى\}\s*(يوم|أيام) عمل/g, dN(b && b.value, 5)).replace(/\{من\}/g, a && a.value != null ? ocN(a.value) : '1').replace(/\{إلى\}/g, b && b.value != null ? ocN(b.value) : '5').replace(/\{يوم العمل\}/g, ocD(nx)); };
      var box = el('div', { class: 'ivs' }); box.innerHTML = (isOff && on ? '<div class="oc-st is-warn">' + ivT('calendar-blank', 'saffron', 'is-s') + '<span><em>اليوم عطلة</em><b>' + ivE(fx(on.body)) + '</b></span></div>' : '')
        + (nt ? '<div class="oc-st is-info">' + ivT('clock', 'blue', 'is-s') + '<span><em>مدة تنفيذ السحب</em><b>' + ivE(fx(nt.body)) + '</b></span></div>' : ''); return box; })();
    var F = S.F = S.F || { amount: '', notes: '' }, open = (w.rows || []).filter(function (r) { return ['draft', 'review', 'approved', 'transferring'].indexOf(r.status) >= 0; });
    /* v1875: طلب سحب أنشأته الإدارة باسمك — بطاقة بارزة: موافقة أو رفض بسبب */
    var prop = (w.rows || []).filter(function (r) { return r.status === 'partner'; }).map(function (r) { var why = { v: '' };
      var ok = btn('موافقة', { cls: 'is-pri', ic: 'check', on: function () { act(ok, null, async function () { await rpc('par_withdraw_respond', { p_id: r.id, p_ok: true, p_reason: null }); pop(true, 'وافقت على طلب السحب ' + r.wd_no, ['يراجعه فريق المالية ويحوّل المبلغ إلى حسابك.']); }, function () { reload('pt-wd'); }); } });
      var no = btn('رفض', { cls: 'par-danger', ic: 'x-circle', on: function () { if (blank(why.v)) return pop(false, 'اكتب سبب الرفض', ['السبب يصل إلى الإدارة.']); act(no, null, async function () { await rpc('par_withdraw_respond', { p_id: r.id, p_ok: false, p_reason: why.v }); pop(true, 'رفضت طلب السحب ' + r.wd_no, []); }, function () { reload('pt-wd'); }); } });
      return el('section', { class: 'par-prop' }, [el('div', { class: 'par-prop-h' }, [tile('arrow-up', 'violet'), el('span', {}, [el('em', { text: 'طلب سحب من الإدارة بانتظار موافقتك' }), el('b', {}, [ltr(money(r.amount))]), el('small', { text: r.wd_no + ' · ' + day(r.created_at) })])]),
        el('div', { class: 'par-prop-g' }, [el('span', {}, [el('small', { text: 'إلى حسابك' }), el('b', {}, [(r.bank_name || '') + ' ', ltr('•••• ' + String(r.iban || '').replace(/\s/g, '').slice(-4))])]), el('span', {}, [el('small', { text: 'السبب' }), el('b', { text: r.notes || '—' })])]),
        fld('سبب الرفض (عند الرفض)', inp('text', '', { on: function (e) { why.v = e.target.value; } }), null, true), el('div', { class: 'par-acts' }, [ok, no])]); });
    var send = btn('تقديم الطلب', { cls: 'is-pri', ic: 'paper-plane-tilt', disabled: !w.bank, on: function () {
      var a = nOf(F.amount); if (!(a > 0)) return pop(false, 'تعذّر الإرسال', ['أدخل المبلغ المطلوب سحبه.']);
      act(send, null, async function () { var r = await rpc('par_withdraw_create', { p_amount: a, p_notes: F.notes || null }); S.F = null; pop(true, 'أُرسل طلب السحب ' + r.wd_no, ['يراجعه فريق المالية ويحوّل المبلغ إلى حسابك.']); }, function () { reload('pt-wd'); });
    } });
    return [rsW].concat(prop).concat([kpis([['a', 'الرصيد المتاح للسحب', money(w.available), 'wallet', 'saffron']]), wdNote,
      card('بيانات الطلب', 'arrow-up', 'blue', [el('div', { class: 'par-fg' }, [fld('المبلغ المطلوب سحبه (ر.س)', inp('text', F.amount, { num: true, ltr: true, on: function (e) { F.amount = e.target.value; } })),
        fld('الحساب البنكي', el('div', { class: 'par-ro' }, w.bank ? [w.bank.bank_name || '', ' · ', ltr('•••• ' + w.bank.iban_last4)] : ['لا حساب بنكي في ملفك الشخصي']), 'من ملفك الشخصي — يُغيَّر بطلب تغيير الحساب البنكي'),
        fld('ملاحظات (اختياري)', inp('text', F.notes, { on: function (e) { F.notes = e.target.value; } }), null, true)]), el('div', { class: 'par-acts' }, [send])]),
      card('طلباتي الحالية', 'hourglass-medium', 'saffron', [list(open.map(function (r) { return wdRow(r, false); }), 'لا طلبات قيد المعالجة', '')])]);
  }, function () { return getP('par_my_withdrawals', 'wd'); });

  /* سجل السحوبات */
  page('pt-wdh', 'سجل السحوبات', ['receipt', 'teal'], 'pt-home', function (S) { if (S) return toStmt('pt-stmt', 'withdrawal');
    var all = D.wd ? D.wd.rows || [] : null;
    var F = [['all', 'الكل', null, 'stack', 'teal'], ['open', 'قيد المعالجة', ['draft', 'review', 'approved', 'transferring'], 'hourglass-medium', 'saffron'], ['completed', 'مكتمل', ['completed'], 'check-circle', 'green'], ['rejected', 'مرفوض', ['rejected'], 'x-circle', 'red']];
    var f = F.filter(function (x) { return x[0] === S.f; })[0] || F[0];
    var R = all ? search(all.filter(function (r) { return !f[2] || f[2].indexOf(r.status) >= 0; }), S.q, function (r) { return [r.wd_no, r.ref_no]; }) : null;
    return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (r) { return !x[2] || x[2].indexOf(r.status) >= 0; }), x[3], x[4]]; }), S.f, function (v) { S.f = v; draw('pt-wdh'); }),
      tools('pt-wdh', 'بحث برقم الطلب أو المرجع…'), list(R && R.map(function (r) { return wdRow(r, false); }), 'لا سحوبات', '')];
  }, function () { return getP('par_my_withdrawals', 'wd'); });

  /* كشف الحساب الموثق */
  page('pt-stmt', 'كشف الحساب', ['file-text', 'teal'], 'pt-home', function (S) {
    var Lg = D.led || {}; return stmtView(S, 'pt-stmt', D.led ? Lg.rows || [] : null, 'كشف الحساب', null, null, { available: Lg.available, held: Lg.held, holds: Lg.holds });
  }, function () { return getP('par_my_ledger', 'led'); });

  /* التقارير */
  page('pt-rep', 'لوحة التقارير', ['chart-bar', 'teal'], 'pt-home', function () {
    var h = D.home || {};
    return [el('div', { class: 'par-hub' }, [['pt-rep-pf', 'تقرير المحفظة', 'wallet', 'saffron', D.home ? money(h.balance) : '—', 'الرصيد'], ['pt-rep-inv', 'تقرير المشاركات', 'handshake', 'violet', D.home ? money(h.invested) : '—', 'رأس المال حاليًا'],
      ['pt-rep-profit', 'تقرير الأرباح الصافية', 'coins', 'green', D.home ? money(h.realized_profit) : '—', 'الأرباح المحققة'], ['pt-rep-wd', 'تقرير السحوبات', 'arrow-up', 'blue', D.home ? money(h.pending_withdrawals) : '—', 'قيد المعالجة']].map(function (x) {
      return el('button', { type: 'button', class: 'par-hc', 'data-live-ok': '', onclick: function () { goTo(x[0]); } }, [tile(x[2], x[3]), el('span', {}, [el('b', { text: x[1] }), el('small', {}, [x[5] + ': ', ltr(x[4])])]), ui('caret-left', 16)]); }))];
  }, function () { return getP('par_my_home', 'home'); });
  page('pt-rep-pf', 'تقرير المحفظة', ['chart-bar', 'teal'], 'pt-rep', function () {
    var L = D.led ? D.led.rows || [] : null; if (!L) return [note('جارٍ التحميل…')];
    return [card('الحركات حسب النوع', 'chart-bar', 'blue', [bars(Object.keys(LK).map(function (x) { return [LK[x][0], sum(L.filter(function (l) { return l.kind === x; }), function (l) { return l.amount; }), LK[x][2]]; }), money)]),
      card('الرصيد في نهاية كل شهر', 'wallet', 'saffron', [monthBal(L)])];
  }, function () { return getP('par_my_ledger', 'led'); });
  page('pt-rep-inv', 'تقرير المشاركات', ['chart-bar', 'teal'], 'pt-rep', function () {
    var C = D.ctr ? D.ctr.rows || [] : null; if (!C) return [note('جارٍ التحميل…')];
    var ks = Object.keys(CT_ST).filter(function (s) { return C.some(function (c) { return c.status === s; }); });
    return [card('المشاركات حسب الحالة', 'handshake', 'violet', ks.length ? [table(['الحالة', 'العدد', 'رأس المال', 'إجمالي الأرباح'], ks.map(function (s) { var r = C.filter(function (c) { return c.status === s; }); return [pill(CT_ST, s), num(r.length), money(sum(r, function (c) { return c.amount; })), money(sum(r, function (c) { return c.total_profit; }))]; }))] : [empty('لا مشاركات بعد', '')])];
  }, function () { return getP('par_my_contracts', 'ctr'); });
  page('pt-rep-profit', 'تقرير الأرباح الصافية', ['chart-bar', 'teal'], 'pt-rep', function () {
    var R = D.sch ? D.sch.rows || [] : null; if (!R) return [note('جارٍ التحميل…')];
    return [card('الأرباح حسب الشهر', 'coins', 'green', [monthProfit(R)])];
  }, function () { return getP('par_my_schedule', 'sch'); });
  page('pt-rep-wd', 'تقرير السحوبات', ['chart-bar', 'teal'], 'pt-rep', function () {
    var R = D.wd ? D.wd.rows || [] : null; if (!R) return [note('جارٍ التحميل…')];
    return [card('السحوبات حسب الحالة', 'arrow-up', 'blue', [R.length ? bars(Object.keys(WD_ST).filter(function (s) { return R.some(function (r) { return r.status === s; }); }).map(function (s) { return [WD_ST[s][0], sum(R.filter(function (r) { return r.status === s; }), function (r) { return r.amount; }), WD_ST[s][1]]; }), money) : empty('لا سحوبات بعد', '')])];
  }, function () { return getP('par_my_withdrawals', 'wd'); });
}

/* ───────── مشتركة: الدفتر والسحوبات والكشف ───────── */
/* v1806: كشف موحّد — كل قيد بنفس البنية (par_ledger_detail «d»): العنوان بنوعه وطريقته ورقم طلبه، وسطر من/إلى/التاريخ، وعند الضغط «التفاصيل» والبيان والإيصال
 * v1808: تفاصيل العملية ببطاقات (المبالغ · من ← إلى · المراحل · البيانات · حالة التقييد) · تحديد عمليات وطباعتها · فترة من تاريخ إلى تاريخ · فلتر بالبلاطات */
var METH = { bank: 'تحويل بنكي', gateway: 'بوابة الدفع' };
function h12(hm) { var m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); if (!m) return ''; var h = +m[1]; return (h % 12 || 12) + ':' + m[2] + ' ' + (h < 12 ? 'ص' : 'م'); }
function dt12(t) { if (!t) return ''; try { return new Date(t).toLocaleTimeString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
function acct(b, l4) { return [b || '', l4 ? '•••• ' + l4 : ''].filter(Boolean).join(' '); }
function ledTitle(l) { var d = l.d || {}, k = (LK[l.kind] || [l.kind])[0], io = l.kind === 'deposit' || l.kind === 'withdrawal';
  if (l.ref_type === 'schedule' && d.req_no) return (l.kind === 'withdrawal' ? 'حوالة أرباح' : l.kind === 'participation' ? 'رأس مال مُعاد' : k) + ' · ' + d.req_no + ' · الدفعة ' + d.seq;
  if (l.ref_type === 'contract' && d.req_no) return (l.direction === 'debit' ? 'مشاركة' : k) + ' · ' + d.req_no + (d.opp_no ? ' · ' + d.opp_no : '');
  return k + (io && d.method === 'gateway' ? ' عبر بوابة الدفع' : io && d.req_no ? ' بنكي' : '') + (d.req_no ? ' · ' + d.req_no : ''); }
var curF = function (v, c) { return n2(v) + ' ' + (c && c !== 'SAR' ? c : 'ر.س'); };
/* v1873: بيان مفصّل للمشاركة وصرف الأرباح — من تفاصيل القيد نفسه */
function stmtText(l) { var d = l.d || {}, F = d.from || {}, T = d.to || {}, s, Y = d.pay || {};
  if (l.ref_type === 'contract' && d.req_no) { s = (l.direction === 'debit' ? 'مشاركة ' : 'قيد مشاركة ') + d.req_no + (d.opp_no ? ' في ' + d.opp_no : '') + (d.shares ? ' · ' + num(d.shares) + ' ' + (d.shares == 1 ? 'سهم' : d.shares == 2 ? 'سهمان' : d.shares <= 10 ? 'أسهم' : 'سهمًا') + ' × ' + n2(d.price) + ' ر.س' : '');
    if (d.start) s += ' · من ' + day(d.start) + (d.end ? ' إلى ' + day(d.end) : ''); return s; }
  if (l.ref_type === 'schedule' && d.req_no) { var dn = 'الدفعة ' + d.seq + ' من ' + d.req_no + (d.due ? ' (استحقاقها ' + day(d.due) + ')' : '');
    if (l.kind === 'withdrawal') return 'حوالة أرباح ' + dn + ' إلى حساب الشريك البنكي' + (Y.method ? ' · ' + Y.method : '') + (Y.currency && Y.currency !== 'SAR' ? ' · ' + curF(Y.amount, Y.currency) + ' بسعر ' + Y.rate : '') + (Y.ref ? ' · مرجع ' + Y.ref : '') + (Y.date ? ' · بتاريخ ' + day(Y.date) : '');
    return (l.kind === 'participation' ? 'رأس مال ' : 'أرباح ') + dn + (d.pay_to === 'bank' ? ' — حُوّلت مباشرة إلى حساب الشريك' : ' — أُضيفت إلى المحفظة'); }
  if (l.kind === 'deposit' && d.req_no) { s = 'إيداع ' + (d.method === 'gateway' ? 'عبر بوابة الدفع' : 'بتحويل بنكي'); if (F.bank) s += ' من ' + F.bank + (F.last4 ? ' (•••• ' + F.last4 + ')' : ''); if (F.name) s += ' باسم ' + F.name;
    if (T.bank_name) s += ' إلى حساب المنصة لدى ' + T.bank_name + (T.iban_last4 ? ' (•••• ' + T.iban_last4 + ')' : ''); if (d.op_date) s += ' بتاريخ ' + day(d.op_date); return s + ' — طلب ' + d.req_no; }
  if (l.kind === 'withdrawal' && d.req_no) { s = 'سحب بتحويل بنكي'; if (T.bank_name) s += ' إلى ' + T.bank_name + (T.iban_last4 ? ' (•••• ' + T.iban_last4 + ')' : ''); if (d.op_date) s += ' بتاريخ ' + day(d.op_date); return s + ' — طلب ' + d.req_no; }
  return l.descr || (LK[l.kind] || [l.kind])[0]; }
/* حالة التقييد بنص واحد في الكشف والتفاصيل والطباعة */
function holdWhen(h) { return h.until_at ? 'يُفك تلقائيًا ' + day(h.until_at) + ' · ' + dt12(h.until_at) : h.until ? 'حتى ' + day(h.until) : 'حتى يُفك يدويًا'; }
function holdState(h) { return !h ? '' : h.active ? 'مقيّد — ' + holdWhen(h) : 'فُك التقييد ' + day(h.released_at) + (h.auto ? ' تلقائيًا' : ''); }
function ledPairs(l, admin) { var d = l.d || {}, F = d.from || {}, T = d.to || {}, dep = l.kind === 'deposit';
  return [d.req_no ? ['رقم الطلب', d.req_no] : null, ['نوع العملية', (LK[l.kind] || [l.kind])[0]], d.method ? ['الطريقة', METH[d.method] || d.method] : null, ['المبلغ', money(d.gross != null ? d.gross : l.amount)],
    d.fee != null ? ['الرسوم والضريبة', n2((Number(d.fee) || 0) + (Number(d.vat) || 0))] : null, [l.direction === 'credit' ? 'الصافي المضاف للمحفظة' : 'الصافي المخصوم', money(d.net != null ? d.net : l.amount)],
    dep && F.bank ? ['من', acct(F.bank, F.last4) + (F.name ? ' — ' + F.name : '')] : null, T.bank_name ? ['إلى', acct(T.bank_name, T.iban_last4)] : null,
    d.op_date ? [dep ? 'تاريخ التحويل' : 'تاريخ التنفيذ', day(d.op_date) + (d.op_time ? ' · ' + h12(d.op_time) : '')] : null, d.req_no ? ['رقم العملية / المرجع', d.ref || 'لم يُعبّأ'] : null,
    [l.recorded_at && day(l.recorded_at) !== day(l.at) ? 'تاريخ العملية' : 'تاريخ القيد', day(l.at)], l.recorded_at && day(l.recorded_at) !== day(l.at) ? ['سُجّل في المنصة', day(l.recorded_at) + ' · ' + dt12(l.recorded_at)] : null,
    l.ref_type === 'schedule' && (l.d || {}).pay && (l.d || {}).pay.currency ? ['المبلغ المحوّل', curF(l.d.pay.amount, l.d.pay.currency) + (l.d.pay.currency !== 'SAR' ? ' · سعر الصرف ' + l.d.pay.rate + ' · المعادل ' + money(l.d.pay.amount_sar) : '')] : null, l.hold ? ['التقييد', holdState(l.hold)] : null, admin && d.by ? ['المنفّذ', d.by] : null, ['البيان', stmtText(l)]].filter(Boolean); }
function printLed(l, who, admin) { printDoc(ledTitle(l), (who ? who + ' · ' : '') + 'كشف عملية من محفظة الشريك', [{ hd: ['البند', 'القيمة'], rows: ledPairs(l, admin) }]); }
function ledDetail(l, admin, M) { var d = l.d || {}, F = d.from || {}, T = d.to || {}, dep = l.kind === 'deposit', cr = l.direction === 'credit', h = l.hold, Y = d.pay || {}; M = M || {};
  /* v1874: تفاصيل العملية بقالب واحد مرتب — المبالغ، ثم المسار (من ← إلى)، ثم بطاقة التفاصيل حسب نوع العملية، ثم المراحل والبيان (قرار المشرف العام 2026-12-13) */
  var ctr = l.ref_type === 'contract', sch = l.ref_type === 'schedule', rec = l.recorded_at && day(l.recorded_at) !== day(l.at);
  var sec = function (g, tone, t, kids) { return el('section', { class: 'par-lx' }, [el('div', { class: 'par-lx-h' }, [tile(g, tone, 'is-s'), el('b', { text: t })]), el('div', { class: 'par-lx-b' }, kids)]); };
  var amt = function (t, v, c) { return el('div', { class: 'par-lxa' + (c ? ' ' + c : '') }, [el('small', { text: t }), el('b', {}, [ltr(money(v))])]); };
  var side = function (t, g, a, b2) { return el('div', { class: 'par-ldr-s' }, [tile(g, 'teal', 'is-s'), el('div', {}, [el('small', { text: t }), el('b', { text: a || '—' }), b2 ? el('span', { class: 'par-mut', text: b2 }) : null])]); };
  var kv = function (g, t, v) { return v || v === 0 ? el('div', { class: 'par-lxk' }, [ui(g, 15), el('span', {}, [el('small', { text: t }), el('b', {}, [typeof v === 'string' && /^[A-Z0-9-]+$/.test(v) ? ltr(v) : v])])]) : null; };
  var step = function (g, t, v, on) { return v ? el('li', { class: on ? 'is-on' : '' }, [el('i', {}, [ui(g, 14)]), el('span', {}, [el('b', { text: t }), el('small', { text: v })])]) : null; };
  var gross = d.gross != null ? d.gross : l.amount, fee = (Number(d.fee) || 0) + (Number(d.vat) || 0), net = d.net != null ? d.net : l.amount;
  var route = (dep && F.bank) || T.bank_name ? [side('من', 'bank', dep && F.bank ? acct(F.bank, F.last4) : 'محفظة الشريك', dep && F.name ? F.name + (F.other ? ' · باسم شخص آخر' + (F.relation ? ' (' + F.relation + ')' : '') : '') : ''), side('إلى', 'wallet', T.bank_name ? acct(T.bank_name, T.iban_last4) : 'محفظة الشريك', T.holder_name || '')]
    : ctr ? (cr ? [side('من', 'storefront', 'فرصة ' + (d.opp_no || ''), d.title || ''), side('إلى', 'wallet', 'محفظة الشريك', '')] : [side('من', 'wallet', 'محفظة الشريك', ''), side('إلى', 'storefront', 'فرصة ' + (d.opp_no || ''), d.title || '')])
    : sch ? (l.kind === 'withdrawal' ? [side('من', 'wallet', 'محفظة الشريك', ''), side('إلى', 'bank', 'حساب الشريك البنكي', Y.method || '')] : [side('من', 'storefront', 'المشاركة ' + (d.req_no || ''), 'الدفعة ' + (d.seq || '')), side('إلى', 'wallet', 'محفظة الشريك', '')]) : null;
  var info = [kv('hash', 'رقم الطلب', d.req_no), kv('tag', 'نوع العملية', (LK[l.kind] || [l.kind])[0]), kv('calendar-check', 'تاريخ العملية', day(l.at)), rec ? kv('clock', 'سُجّل في المنصة', day(l.recorded_at) + ' · ' + dt12(l.recorded_at)) : null];
  if (dep || (l.kind === 'withdrawal' && !sch)) info = info.concat([kv('bank', 'الطريقة', d.method ? METH[d.method] || d.method : ''), d.req_no ? kv('receipt', 'رقم العملية / المرجع', d.ref || 'لم يُعبّأ') : null]);
  if (ctr) info = info.concat([kv('storefront', 'الفرصة', d.opp_no ? d.opp_no + (d.title ? ' — ' + d.title : '') : ''), kv('stack', 'الأسهم', d.shares ? num(d.shares) + ' × ' + n2(d.price) + ' ر.س' : ''), kv('calendar-blank', 'مدة الفرصة', d.start ? day(d.start) + (d.end ? ' – ' + day(d.end) : '') : '')]);
  if (sch) info = info.concat([kv('list-numbers', 'الدفعة', d.seq ? 'الدفعة ' + d.seq + ' من ' + d.req_no : ''), kv('calendar-blank', 'استحقاقها', d.due ? day(d.due) : ''), kv('wallet', 'طريقة الصرف', d.pay_to === 'bank' ? 'تحويل مباشر' + (Y.method ? ' · ' + Y.method : '') : 'إلى المحفظة'),
    Y.amount != null && Y.currency ? kv('coins', 'المبلغ المحوّل', curF(Y.amount, Y.currency)) : null, Y.currency && Y.currency !== 'SAR' ? kv('arrows-left-right', 'سعر الصرف', String(Y.rate)) : null, Y.amount_sar != null && Y.currency && Y.currency !== 'SAR' ? kv('coins', 'المعادل بالريال', money(Y.amount_sar)) : null, Y.ref ? kv('receipt', 'المرجع', Y.ref) : null]);
  if (admin && d.by) info.push(kv('user', 'المنفّذ', d.by));
  var steps = dep ? [step('arrows-left-right', 'التحويل', d.op_date ? day(d.op_date) + (d.op_time ? ' · ' + h12(d.op_time) : '') : ''), step('tray', 'الاستلام', d.received_at ? day(d.received_at) : ''), step('seal-check', 'الاعتماد', d.decided_at ? day(d.decided_at) : ''), step('check-circle', 'القيد في المحفظة', day(l.recorded_at || l.at), true)]
    : [step('calendar-check', 'تاريخ العملية', day(l.at)), rec ? step('check-circle', 'سُجّل في المنصة', day(l.recorded_at), true) : step('check-circle', 'القيد في المحفظة', day(l.at) + ' · ' + dt12(l.at), true)];
  return el('div', { class: 'par-ld par-lx0 ' + (cr ? 'is-cr' : 'is-db') }, [
    el('div', { class: 'par-lxs' }, [amt('المبلغ', gross), fee ? amt('الرسوم والضريبة', fee, 'is-fee') : null, amt(cr ? 'الصافي المضاف للمحفظة' : 'المخصوم من المحفظة', net, cr ? 'is-cr' : 'is-db')].filter(Boolean)),
    route ? el('div', { class: 'par-ldr' }, [route[0], el('span', { class: 'par-ldr-a', 'aria-hidden': 'true' }, [ui('caret-left', 20)]), route[1]]) : null,
    sec('list-checks', 'navy', 'تفاصيل العملية', [el('div', { class: 'par-lxg' }, info.filter(Boolean))]),
    el('ol', { class: 'par-lxt' }, steps.filter(Boolean)),
    h && !h.active ? el('div', { class: 'par-ldh' }, [tile('lock-key', 'slate', 'is-s'), el('div', {}, [el('b', { text: 'فُك التقييد' }), el('small', { text: holdState(h) + (h.dur ? ' · المدة: ' + h.dur : '') + (h.reason ? ' · ' + h.reason : '') })])]) : null,
    el('div', { class: 'par-lxn' }, [ui('note', 16), el('span', {}, [el('b', { text: 'البيان' }), el('span', { text: stmtText(l) })])]),
    el('div', { class: 'par-acts' }, [d.file ? btn('عرض إيصال التحويل', { ic: 'file-text', on: function () { openFile(sch ? 'pay' : dep ? 'depf' : 'wd', d.file); } }) : null, btn('طباعة العملية', { ic: 'download-simple', on: function () { printLed(l, M.who, admin); } }),
      admin && cr && M.onHold && !(h && h.active) && !(M.pending || []).some(function (r) { return r.ref_ledger === l.id; }) ? btn('تعليق العملية', { ic: 'lock-key', cls: 'par-hold-b', on: function () { M.onHold(l); } }) : null].filter(Boolean))]); }
function ledRow(l, admin, M) { M = M || {};
  var k = LK[l.kind] || [l.kind, 'list-checks', 'slate'], cr = l.direction === 'credit', d = l.d || {}, F = d.from || {}, T = d.to || {}, det = null, W = el('div', { class: 'par-lw' }), h = l.hold;
  var R = row({ g: k[1], tone: k[2], t: ledTitle(l), tags: [el('span', { class: 'egl-pill is-' + k[2], text: k[0] }), h && h.active ? el('span', { class: 'egl-pill is-saffron' }, [ui('lock-key', 12), ' مقيّد']) : null, (M.pending || []).some(function (r) { return r.ref_ledger === l.id; }) ? el('span', { class: 'egl-pill is-violet' }, [ui('hourglass-medium', 12), ' تعليق بانتظار الاعتماد']) : null],
    meta: [admin && l.partner ? ['الشريك', l.partner.full_name || l.partner.tera_id] : null, l.kind === 'deposit' && F.bank ? ['من', acct(F.bank, F.last4)] : null, T.bank_name ? ['إلى', acct(T.bank_name, T.iban_last4)] : null,
      l.ref_type === 'contract' && d.start ? ['المدة', day(d.start) + (d.end ? ' – ' + day(d.end) : '')] : null,
      d.op_date ? [l.kind === 'deposit' ? 'حُوّل' : 'نُفّذ', day(d.op_date) + (d.op_time ? ' · ' + h12(d.op_time) : '')] : ['التاريخ', day(l.at)], l.recorded_at && day(l.recorded_at) !== day(l.at) ? ['سُجّل', day(l.recorded_at)] : null].filter(Boolean),
    side: [el('b', { class: 'par-amt ' + (cr ? 'is-cr' : 'is-db') }, [ltr((cr ? '+' : '−') + n2(l.amount))]), l.balance_after !== undefined ? el('small', { class: 'par-mut' }, ['الرصيد ', ltr(n2(l.balance_after))]) : null],
    go: function () { if (det) { det.remove(); det = null; R.classList.remove('is-open'); W.classList.remove('is-open'); return; } det = ledDetail(l, admin, M); W.appendChild(det); R.classList.add('is-open'); W.classList.add('is-open'); }, goT: 'التفاصيل' });
  if (M.sel) { var on = !!M.sel[l.id]; R.insertBefore(el('button', { type: 'button', class: 'par-ck' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'aria-label': (on ? 'إلغاء تحديد ' : 'تحديد ') + ledTitle(l), 'data-live-ok': '', onclick: function (ev) { ev.stopPropagation(); M.onSel(l); } }, [on ? ui('check', 15) : null]), R.firstChild); }
  W.appendChild(R); if (h && h.active) { W.classList.add('has-hb'); W.appendChild(holdBand(h, admin, M)); } return W;
}
/* المبالغ المقيّدة — في الكشف: المبالغ المعلّقة من الرصيد (غير المرتبطة بعملية)، وتقييد كل عملية يظهر على بطاقتها · all: كل المقيّد (نظرة الشريك العامة) */
function holdsCard(H, admin, onRelease, all) { H = (H || []).filter(function (h) { return h.active && (all || !h.ledger_id); }); if (!H.length) return null;
  return card(all ? 'المبالغ المحجوزة والمقيّدة الآن' : 'مبالغ معلّقة من الرصيد', 'lock-key', 'saffron', [el('div', { class: 'par-list' }, H.map(function (h) {
    if (h.contract) return row({ g: 'handshake', tone: 'violet', t: money(h.amount) + ' محجوز — قيد التنفيذ', tags: [el('span', { class: 'egl-pill is-violet', text: 'محجوز لفرصة' })], /* v1829: حجز طلب الانضمام — يُخصم عند الاعتماد ويُعاد إن رُفض */
      meta: [['الطلب', h.contract.req_no], ['الفرصة', h.contract.opp_no], ['منذ', holdAge(h)]], sub: (h.contract.opp_title || '') + ' — يُخصم عند اعتماد الطلب، ويُعاد لرصيدك إن رُفض.' });
    return row({ g: 'lock-key', tone: 'saffron', t: money(h.amount) + ' · ' + (h.reason || ''), tags: [el('span', { class: 'egl-pill is-saffron', text: 'مقيّد' })],
      meta: [['منذ', holdAge(h)], ['', holdWhen(h)], admin && h.created_by ? ['بواسطة', h.created_by] : null], sub: h.note || '',
      acts: admin && onRelease ? [btn('فك التقييد', { ic: 'key', on: function () { onRelease(h); } })] : null }); }))]); }
/* v1813: شريط التقييد على بطاقة العملية — منذ متى، ومتى يُفك، والمدة والسبب، وتقدّم المدة */
function holdAge(h) { var d = Math.floor((Date.now() - new Date(h.created_at)) / 864e5); return d < 1 ? 'اليوم' : d === 1 ? 'يوم واحد' : d === 2 ? 'يومين' : d <= 10 ? num(d) + ' أيام' : num(d) + ' يومًا'; }
function holdLeft(h) { if (!h.until_at) return ''; var ms = new Date(h.until_at) - Date.now(); if (ms <= 0) return 'انتهت المدة'; var d = Math.ceil(ms / 864e5); return d <= 1 ? 'أقل من يوم' : d === 2 ? 'يومان' : d <= 10 ? num(d) + ' أيام' : num(d) + ' يومًا'; }
function holdBand(h, admin, M, solo) { M = M || {};
  var t0 = new Date(h.created_at).getTime(), t1 = h.until_at ? new Date(h.until_at).getTime() : 0, pct = t1 > t0 ? Math.max(0, Math.min(100, Math.round((Date.now() - t0) / (t1 - t0) * 100))) : null;
  var chip = function (g, a, b) { return el('span', { class: 'par-hb-c' }, [ui(g, 15), el('span', {}, [el('small', { text: a }), el('b', { text: b })])]); };
  var pend = (M.pending || []).filter(function (r) { return r.ref_hold === h.id; })[0];
  var acts = admin && M.onRelease && !pend ? el('span', { class: 'par-acts' }, [btn('فك القيد', { ic: 'key', on: function (ev) { ev.stopPropagation(); M.onRelease(h, 'release'); } }), btn('تعديل الوصف', { ic: 'pencil-simple', on: function (ev) { ev.stopPropagation(); M.onRelease(h, 'edit'); } })]) : null;
  return el('div', { class: 'par-hb' + (solo ? ' is-solo' : '') }, [
    el('div', { class: 'par-hb-h' }, [tile('lock-key', 'saffron', 'is-s'), el('div', {}, [el('b', { text: solo ? 'مبلغ معلّق من الرصيد · ' + money(h.amount) : 'العملية مقيّدة — لا تُسحب حتى يُفك التقييد' }), el('small', { text: (h.reason || '') + (h.note ? ' · ' + h.note : '') })]), acts]),
    el('div', { class: 'par-hb-g' }, [chip('clock', 'مقيّدة منذ', holdAge(h)), h.until_at ? chip('timer', 'المتبقي', holdLeft(h)) : null, chip('calendar-check', h.until_at || h.until ? 'يُفك تلقائيًا' : 'الفك', h.until_at ? day(h.until_at) + ' · ' + dt12(h.until_at) : h.until ? day(h.until) : 'يدويًا من الإدارة'),
      h.dur ? chip('hourglass-medium', 'المدة', h.dur) : null, admin && h.created_by ? chip('user', 'قيّدها', h.created_by) : null].filter(Boolean)),
    pend ? el('div', { class: 'par-pend' }, [ui('hourglass-medium', 15), 'بانتظار الاعتماد: ' + pend.summary + ' · ' + pend.req_no + (pend.requested_name ? ' · جهّزه ' + pend.requested_name : '')]) : null,
    pct !== null ? el('div', { class: 'par-hb-p', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'تقدّم مدة التقييد' }, [el('i', { style: 'width:' + pct + '%' })]) : null]); }
function wdRow(r, admin, go) {
  return row({ g: 'arrow-up', tone: st(WD_ST, r.status)[1], t: r.wd_no + (admin && r.partner ? ' · ' + (r.partner.full_name || '') : ''), tags: [pill(WD_ST, r.status)],
    meta: [['التاريخ', day(r.created_at)], ['المرجع', r.ref_no], r.bank_name ? ['البنك', r.bank_name] : null, r.executed_at ? ['التنفيذ', day(r.executed_at)] : null], sub: r.status === 'rejected' && r.reject_reason ? 'سبب الرفض: ' + r.reject_reason : '',
    side: [el('b', { class: 'par-amt' }, [ltr(money(r.amount))])], acts: go ? null : [r.receipt_path ? btn('إيصال التحويل', { ic: 'file-text', on: function () { openFile('wd', r.id); } }) : null], go: go, goT: 'القرار' });
}
function ymd(t) { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); } catch (e) { return String(t).slice(0, 10); } }
function inPeriod(at, p, S) { if (p === 'all') return true; if (p === 'c') { var x = ymd(at); return (!S || !S.from || x >= S.from) && (!S || !S.to || x <= S.to); }
  var d = new Date(at), n = new Date(); if (p === 'm') return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); if (p === 'q') { var q = new Date(n); q.setMonth(q.getMonth() - 3); return d >= q; } return d.getFullYear() === n.getFullYear(); }
function stmtView(S, k, rows, title, extra, who, M) {
  M = M || {};
  if (!rows) return [note('جارٍ التحميل…')];
  S.p = S.p || 'all'; S.f = S.f || 'all'; S.sel = S.sel || {};
  var PER = [['all', 'كل الفترات'], ['m', 'هذا الشهر'], ['q', 'آخر 3 أشهر'], ['y', 'هذه السنة'], ['c', 'من تاريخ إلى تاريخ']];
  var R = rows.filter(function (l) { return inPeriod(l.at, S.p, S); });
  var isH = function (l) { return l.hold && l.hold.active; };
  var V = search(R.filter(function (l) { return S.f === 'all' || (S.f === 'held' ? isH(l) : l.kind === S.f); }), S.q, function (l) { return [l.descr, stmtText(l), (l.d || {}).req_no]; });
  if (S.ord === 'old') V = V.slice().reverse(); /* v1874: الترتيب — الأحدث أولًا أو الأقدم أولًا */
  var cr = sum(R.filter(function (l) { return l.direction === 'credit'; }), function (l) { return l.amount; }), db = sum(R.filter(function (l) { return l.direction === 'debit'; }), function (l) { return l.amount; });
  var close = R.length ? R[0].balance_after : 0, perL = S.p === 'c' ? 'من ' + (S.from ? day(S.from) : 'البداية') + ' إلى ' + (S.to ? day(S.to) : 'اليوم') : PER.filter(function (x) { return x[0] === S.p; })[0][1];
  /* الفلتر ببلاطات المنصة: النوع وعدده — تظهر الأنواع الموجودة فقط */
  var FT = [['all', 'كل العمليات', R.length, 'list-checks', 'navy']].concat(Object.keys(LK).map(function (x) { var c = R.filter(function (l) { return l.kind === x; }).length; return [x, LK[x][0], c, LK[x][1], LK[x][2]]; }) /* v1874: كل الأنواع تظهر دائمًا — حتى بلا عمليات */).concat([R.some(isH) ? ['held', 'مقيّد', R.filter(isH).length, 'lock-key', 'saffron'] : null]).filter(Boolean);
  var picked = V.filter(function (l) { return S.sel[l.id]; }), nSel = picked.length;
  var toggle = function (l) { if (S.sel[l.id]) delete S.sel[l.id]; else S.sel[l.id] = 1; draw(k); };
  var pr = btn(nSel ? 'طباعة المحدد (' + num(nSel) + ')' : 'طباعة / PDF', { cls: nSel ? 'is-pri' : '', ic: 'download-simple', on: function () { var P0 = (nSel ? picked : V).slice().sort(function (a, b) { return String(a.at).localeCompare(String(b.at)) || a.id - b.id; });
    printDoc(title + (who ? ' — ' + who : ''), 'الفترة: ' + perL + (nSel ? ' · عمليات محددة: ' + num(nSel) : '') + ' · الرصيد الختامي ' + n2(close) + ' ر.س',
      [{ hd: ['التاريخ', 'البيان', 'النوع', 'دائن', 'مدين', 'الرصيد'], n: [3, 4, 5], rows: P0.map(function (l) { return [day(l.at), stmtText(l) + (isH(l) ? ' — ' + holdState(l.hold) : ''), (LK[l.kind] || [l.kind])[0], l.direction === 'credit' ? n2(l.amount) : '', l.direction === 'debit' ? n2(l.amount) : '', n2(l.balance_after)]; }) }]); } });
  var dateF = S.p === 'c' ? el('div', { class: 'par-dr2' }, [fld('من تاريخ', inp('date', S.from || '', { on: function (e) { S.from = e.target.value; draw(k); } })), fld('إلى تاريخ', inp('date', S.to || '', { on: function (e) { S.to = e.target.value; draw(k); } }))]) : null;
  var selBar = nSel ? el('div', { class: 'par-selb' }, [el('span', {}, [ui('check-circle', 16), ' محدد ', el('b', { text: num(nSel) }), ' · ', ltr(money(sum(picked, function (l) { return (l.direction === 'credit' ? 1 : -1) * l.amount; })))]),
    el('span', { class: 'par-acts' }, [btn('تحديد الظاهر', { on: function () { V.forEach(function (l) { S.sel[l.id] = 1; }); draw(k); } }), btn('إلغاء التحديد', { ic: 'x', on: function () { S.sel = {}; draw(k); } })])]) : null;
  /* v1867: الرصيد مفكّكًا — متاح + محجوز لطلبات مشاركة + مقيّد بقرار الإدارة (كان «المقيّد» يجمعهما ويوهم بخطأ) */
  var HJ = (M.holds || []).filter(function (h) { return h.active && !h.ledger_id && h.contract; }), hj = sum(HJ, function (h) { return h.amount; }), hr = Math.max(0, (Number(M.held) || 0) - hj), av = Number(M.available) || 0, bal = av + hj + hr;
  var brk = M.available != null ? el('div', { class: 'pf-bal' }, [el('small', { text: 'الرصيد في المحفظة الآن' }), el('b', {}, [ltr(money(bal))]),
    bal > 0 ? el('div', { class: 'pf-bar' }, [av ? el('i', { class: 'is-a', style: 'flex:' + av }) : null, hj ? el('i', { class: 'is-h', style: 'flex:' + hj }) : null, hr ? el('i', { class: 'is-r', style: 'flex:' + hr }) : null]) : null,
    el('div', { class: 'pf-lg' }, [el('span', { class: 'is-a' }, ['متاح للسحب', el('b', {}, [ltr(money(av))])]), hj ? el('span', { class: 'is-h' }, ['محجوز لطلبات مشاركة (' + num(HJ.length) + ')', el('b', {}, [ltr(money(hj))])]) : null, hr ? el('span', { class: 'is-r' }, ['مقيّد بقرار الإدارة', el('b', {}, [ltr(money(hr))])]) : null]),
    hj ? el('small', { class: 'pf-bal-n', text: 'المحجوز يُخصم عند اعتماد الطلب، ويعود متاحًا إن رُفض.' }) : null]) : null;
  return [brk, kpis([['b', S.p === 'all' ? 'الرصيد الختامي' : 'الرصيد آخر الفترة', money(close), 'wallet', 'saffron'], ['c', 'إجمالي الدائن', money(cr), 'arrow-down', 'green'], ['d', 'إجمالي المدين', money(db), 'arrow-up', 'red']]),
    M.admin ? null : holdsCard(M.holds, false, null), /* v1817: قيود الإدارة وإجراءاتها في «حالة الحساب» — والكشف للعرض */
    M.admin && M.onRelease && (M.pending || []).filter(function (r) { return !r.ref_ledger && !r.ref_hold; }).length ? card('بانتظار الاعتماد', 'hourglass-medium', 'violet', [el('div', { class: 'par-list' }, M.pending.filter(function (r) { return !r.ref_ledger && !r.ref_hold; }).map(function (r) {
      return row({ g: 'hourglass-medium', tone: 'violet', t: r.summary, tags: [el('span', { class: 'egl-pill is-violet', text: r.req_no })], meta: [['جهّزه', r.requested_name || '—'], ['في', day(r.requested_at)]] }); }))]) : null,
    el('section', { class: 'egl-card par-stf' }, [el('div', { class: 'par-ch' }, [tile('funnel-simple', 'navy', 'is-s'), el('b', { text: 'عرض الكشف' }), el('span', { class: 'par-acts' }, [pr].concat(extra || []))]),
      kpis(FT.map(function (f) { return [f[0], f[1], num(f[2]), f[3], f[4]]; }), S.f, function (v) { S.f = v; draw(k); }),
      el('div', { class: 'par-stf-r' }, [el('small', { class: 'par-mut', text: 'الفترة' }), seg(PER, S.p, function (v) { S.p = v; draw(k); }, 'الفترة')]), dateF,
      el('div', { class: 'par-stf-r' }, [el('small', { class: 'par-mut', text: 'الترتيب' }), seg([['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا']], S.ord === 'old' ? 'old' : 'new', function (v) { S.ord = v; draw(k); }, 'الترتيب')]),
      tools(k, 'بحث في البيان أو رقم الطلب…')]),
    selBar,
    list(V.map(function (l) { return ledRow(l, !!M.admin, { sel: S.sel, onSel: toggle, onRelease: M.onRelease, onHold: M.onHold, pending: M.pending, who: who }); }), 'لا عمليات في هذه الفترة', V.length ? '' : 'غيّر الفترة أو نوع العملية.')];
}
function monthBal(L) { var M = {}; L.slice().reverse().forEach(function (l) { M[String(l.at).slice(0, 7)] = l.balance_after; }); var ks = Object.keys(M).sort().slice(-12); return ks.length ? bars(ks.map(function (m) { return [m, M[m], 'saffron']; }), n2) : empty('لا حركات بعد', ''); }
function monthProfit(R) { var M = {}; R.forEach(function (s) { if (s.status === 'cancelled') return; var m = String(s.due_date).slice(0, 7); M[m] = M[m] || [0, 0]; M[m][s.status === 'paid' ? 0 : 1] += Number(s.profit) || 0; });
  var ks = Object.keys(M).sort(); return ks.length ? table(['الشهر', 'مصروفة', 'متوقعة', 'الإجمالي'], ks.map(function (m) { return [m, money(M[m][0]), money(M[m][1]), money(M[m][0] + M[m][1])]; })) : empty('لا أرباح مجدولة بعد', ''); }

/* ═════════════════ قسم الشركاء — الإدارة ═════════════════ */
if (ADM) {
  var A = { lists: null };
  var lists = function (force) { if (A.lists && !force) return Promise.resolve(A.lists); return rpc('admin_par_lists').then(function (j) { A.lists = j; return j; }); };
  var L = function (list, code) { if (!code) return ''; var r = ((A.lists && A.lists.rows) || []).filter(function (x) { return x.list_key === list && x.code === code; })[0]; return r ? r.label : code; };
  var opts = function (list, cur) { return ((A.lists && A.lists.rows) || []).filter(function (x) { return x.list_key === list && (x.active || x.code === cur); }).map(function (x) { return [x.code, x.label]; }); };
  var partners = function () { return A.pt ? Promise.resolve(A.pt) : rpc('admin_investors_list', { p_q: null }).then(function (j) { A.pt = j.rows || []; return A.pt; }); };
  /* ═══ v1791: ملف واحد لكل شخص — تبويب «الشريك» في ملف الحساب، وشرائح الأدوار، وقائمة الشركاء «حصاد سريع» ═══
   * القاعدة: البيانات الشخصية والحساب والأمان في «البيانات والحساب» وحده؛ لكل دور تبويب في الملف يظهر لمن له الدور؛
   * صفحات الأقسام قوائم مختصرة زرها الوحيد «فتح الملف» على تبويب الدور. */
  var ROLE_T = { client: ['عميل', 'user', 'blue'], investor: ['شريك', 'handshake', 'teal'], marketer: ['مسوّق', 'megaphone-simple', 'violet'], staff: ['موظف', 'briefcase', 'navy'] };
  var RL = {}, RLQ = {};
  var rolesOf = function (id, rp) { if (RL[id]) return RL[id]; if (!RLQ[id]) { RLQ[id] = 1; rpc('admin_account_roles', { p_user: id }).then(function (j) { RL[id] = (j && j.roles) || []; if (rp) rp(); }, function () { RL[id] = []; }); } return null; };
  var PF = {}, PFQ = {}, PSUB = {};
  var pfOf = function (id, rp) { if (PF[id]) return PF[id]; if (!PFQ[id]) { PFQ[id] = 1;
    Promise.all([partners().catch(function () { return []; }), rpc('admin_par_contracts', { p_user: id, p_status: null }).catch(function () { return { rows: [] }; }), rpc('admin_par_deposits', { p_status: null }).catch(function () { return { rows: [] }; }), rpc('admin_par_withdrawals', { p_status: null }).catch(function () { return { rows: [] }; }), rpc('admin_par_ledger', { p_user: id }).catch(function () { return { rows: [] }; }), rpc('admin_par_due', { p_status: null }).catch(function () { return { rows: [] }; })])
      .then(function (r) { var mine = function (x) { return x.user_id === id || (x.partner && x.partner.id === id); }; PF[id] = { p: (r[0] || []).filter(function (x) { return x.id === id; })[0] || {}, ct: (r[1].rows || []), dep: (r[2].rows || []).filter(mine), wd: (r[3].rows || []).filter(mine), led: r[4] || {}, lr: (r[4].rows || []), due: (r[5].rows || []).filter(mine) }; PFQ[id] = 0; if (rp) rp(); }); }
    return null; };
  var goOpen = function (k, id, crumb) { goTo(k); setTimeout(function () { open(k, id, crumb); }, 0); };
  window.__teraApp.cfHead = function (id, rp) {
    css(); /* v1795: أنماط الوحدة تُحقن أيضًا داخل ملف العميل — كانت تُحقن عند فتح صفحة من قسم الشركاء فقط */
    var R = rolesOf(id, rp); if (!R || !R.length) return null;
    return el('div', { class: 'par-roles', 'aria-label': 'أدوار الحساب' }, [el('small', { text: 'الأدوار' })].concat(R.filter(function (r) { return ROLE_T[r]; }).map(function (r) { return el('span', { class: 'par-role is-' + ROLE_T[r][2] }, [ui(ROLE_T[r][1], 14), ROLE_T[r][0]]); })));
  };
  (window.__teraApp.cfTabs = window.__teraApp.cfTabs || []).push({ k: 'par', t: 'الشريك',
    has: function (id, rp) { var R = rolesOf(id, rp); return !!R && R.indexOf('investor') >= 0; },
    render: function (id, rp) {
      css();
      /* v1794: تبويب «الشريك» بتبويبات فرعية — كل تبويب أداة من أدوات منصة الشريك نفسها، ببيانات هذا الشريك، وبقالب ملف العميل (t2-sec · fx-kpis · cu-mgr-doc · cu-log) */
      var sec = function (t, n, kids, acts) { return el('section', { class: 't2-sec tqn-sec tqn-top' }, [el('div', { class: 't2-group-h t2-sec-h tqn-sec-h' }, [el('span', { class: 't2-sec-tx' }, [el('h2', { class: 't2-group-t', text: t }), n === null || n === undefined ? null : el('span', { class: 'lv-cnt', text: num(n) })]), acts ? el('span', { class: 'par-sec-a' }, acts) : null]), el('div', { class: 't2-sec-b' }, kids)]); };
      var kp = function (l, v, g, tone, sub, cls) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, tone) : ''; return el('div', { class: 'fx-kpi' + (cls ? ' ' + cls : '') }, [el('span', { class: 'fx-kpi-ic' }, [h ? svgOf(h) : ui(g, 22)]), el('div', { class: 'fx-kpi-b' }, [el('span', { class: 'fx-kpi-l', text: l }), el('b', { class: 'fx-kpi-v' }, [ltr(v)]), sub ? el('span', { class: 'fx-kpi-s', text: sub }) : null])]); };
      var kps = function (L) { return el('div', { class: 'fx-kpis cf-kpis par-pf-k' }, L); };
      var hint = function (t) { return el('small', { class: 'cu-dr-hint', text: t }); };
      var X = pfOf(id, rp); if (!X) return sec('الشريك', null, [hint('جارٍ تحميل بيانات الشراكة…')]);
      var p = X.p, fin = p.available_balance !== null && p.available_balance !== undefined, M = function (k) { return fin ? money(p[k]) : '—'; };
      var amt = function (v, cr) { return el('b', { class: 'par-amt' + (cr === true ? ' is-cr' : cr === false ? ' is-db' : '') }, [ltr((cr === true ? '+' : cr === false ? '−' : '') + n2(v) + ' ر.س')]); };
      var drow = function (t, sub, right, on) { return el('div', { class: 'cu-mgr-doc' }, [el('span', { class: 'cu-mgr-doc-t' }, [el('b', {}, [ltr(t)]), el('small', { text: sub })]), el('span', { class: 'adm-doc-a' }, right.concat(on ? [el('button', { type: 'button', class: 't2-btn is-sm', 'data-live-ok': '', onclick: on }, ['فتح'])] : []))]); };
      var rows = function (L, none, map) { return L.length ? el('div', { class: 'cu-mgr-docs' }, L.map(map)) : hint(none); };
      var depOpen = X.dep.filter(function (d) { return DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0; }), wdOpen = X.wd.filter(function (w) { return ['completed', 'rejected'].indexOf(w.status) < 0; });
      var byStat = function (L, MAP) { var o = {}; L.forEach(function (x) { o[x.status] = (o[x.status] || 0) + 1; }); return Object.keys(MAP).filter(function (k) { return o[k]; }).map(function (k) { return kp(MAP[k][0], num(o[k]), 'tag', MAP[k][1]); }); };
      /* الأحداث: خط زمني من بيانات الشريك نفسها */
      var EV = [];
      X.ct.forEach(function (c) { if (c.created_at) EV.push([c.created_at, 'مشاركة ' + c.req_no, money(c.amount) + ' · ' + st(CT_ST, c.status)[0]]); });
      X.dep.forEach(function (d) { if (d.created_at) EV.push([d.created_at, 'طلب إيداع ' + d.dep_no, money(d.amount)]); if (d.returned_at) EV.push([d.returned_at, 'إعادة ' + d.dep_no + ' للاستكمال', d.return_count ? 'مرة ' + num(d.return_count) : '']); if (d.resubmitted_at) EV.push([d.resubmitted_at, 'إعادة إرسال ' + d.dep_no + ' بعد الاستكمال', '']); if (d.decided_at) EV.push([d.decided_at, 'قرار ' + d.dep_no, st(DEP_ST, d.status)[0]]); });
      X.wd.forEach(function (w) { if (w.created_at) EV.push([w.created_at, 'طلب سحب ' + w.wd_no, money(w.amount) + ' · ' + st(WD_ST, w.status)[0]]); });
      X.lr.forEach(function (l) { if (l.at) EV.push([l.at, (LK[l.kind] || [l.kind])[0] + ' — ' + (l.descr || ''), (l.direction === 'credit' ? '+' : '−') + n2(l.amount) + ' ر.س']); });
      EV.sort(function (a, b) { return a[0] < b[0] ? 1 : -1; });
      var evList = function (L) { return L.length ? el('ol', { class: 'cu-log' }, L.map(function (x) { return el('li', {}, [el('b', { text: x[1] }), el('small', {}, [x[2] ? x[2] + ' · ' : '', tAt(x[0])])]); })) : hint('لا أحداث بعد.'); };
      var stmtOpen = function () { var S = P['par-stmt'].S; S.u = id; S.led = null; goTo('par-stmt'); rpc('admin_par_ledger', { p_user: id }).then(function (j) { S.led = j; draw('par-stmt'); }); };
      var SUB = [['sum', 'الملخص', null], ['ct', 'المشاركات', X.ct.length], ['dep', 'مركز الإيداعات', X.dep.length], ['tx', 'المعاملات المالية', X.lr.length], ['pr', 'الأرباح الدورية', X.due.length], ['wd', 'السحوبات', X.wd.length], ['stmt', 'كشف الحساب الموثق', null], ['ev', 'الأحداث', EV.length]];
      var cur = PSUB[id] || 'sum';
      /* v1865: التنقّل بين أدوات الشريك بلاطات ثلاثية الأبعاد (أيقونة المنصة نفسها + الاسم + العدد) بدل تبويبات نصية تلتف أسطرًا */
      var SG = { sum: ['chart-bar', 'navy'], ct: ['handshake', 'violet'], dep: ['arrow-down', 'green'], tx: ['list-checks', 'blue'], pr: ['coins', 'saffron'], wd: ['arrow-up', 'teal'], stmt: ['file-text', 'navy'], ev: ['clock', 'slate'] };
      var SN = { dep: 'الإيداعات', tx: 'المعاملات', pr: 'الأرباح', stmt: 'كشف الحساب' };
      var bar = el('div', { class: 'pf-nav', role: 'tablist', 'aria-label': 'أدوات الشريك' }, SUB.map(function (t) { var on = t[0] === cur, g = SG[t[0]] || ['tag', 'teal']; return el('button', { type: 'button', class: 'pf-nav-b' + (on ? ' is-on' : ''), role: 'tab', 'aria-selected': on ? 'true' : 'false', 'aria-label': t[1], 'data-live-ok': '', onclick: function () { if (on) return; PSUB[id] = t[0]; rp(); } }, [tile(g[0], g[1]), el('span', { class: 'pf-nav-t', text: SN[t[0]] || t[1] }), t[2] ? el('i', { class: 'pf-nav-n', text: num(t[2]) }) : null]); }));
      /* بطاقة سجل: الرقم والحالة، ثم الحقول بأسمائها في عمودين، ثم «فتح» */
      var rec = function (g, tone, head, pl, F, on) { return el('div', { class: 'pf-rec' }, [el('div', { class: 'pf-rec-h' }, [tile(g, tone), el('b', {}, [ltr(head)]), pl]), el('dl', { class: 'pf-rec-g' }, F.filter(function (f) { return f && f[1] !== undefined && f[1] !== null && f[1] !== ''; }).map(function (f) { return el('div', { class: f[2] || '' }, [el('dt', { text: f[0] }), el('dd', {}, [f[1]])]); })), on ? el('div', { class: 'pf-rec-f' }, [el('button', { type: 'button', class: 't2-btn is-sm', 'data-live-ok': '', onclick: on }, ['فتح'])]) : null]); };
      var recs = function (L, none, map) { return L.length ? el('div', { class: 'pf-recs' }, L.map(map)) : hint(none); };
      var V = {
        sum: function () { var ctP = X.ct.filter(function (c) { return c.status === 'pending'; }), dueN = X.due.filter(function (s) { return s.status !== 'paid' && s.status !== 'cancelled'; }).length;
          var att = [].concat(ctP.length ? [['handshake', 'violet', ctP.length === 1 ? 'طلب مشاركة بانتظار القرار' : ctP.length === 2 ? 'طلبا مشاركة بانتظار القرار' : num(ctP.length) + (ctP.length <= 10 ? ' طلبات' : ' طلبًا') + ' مشاركة بانتظار القرار', ctP.map(function (c) { return c.req_no; }).join(' · '), 'ct']] : [],
            depOpen.length ? [['arrow-down', 'green', depOpen.length === 1 ? 'طلب إيداع مفتوح' : depOpen.length === 2 ? 'طلبا إيداع مفتوحان' : num(depOpen.length) + ' طلبات إيداع مفتوحة', depOpen.map(function (d) { return d.dep_no; }).join(' · '), 'dep']] : [],
            wdOpen.length ? [['arrow-up', 'teal', wdOpen.length === 1 ? 'طلب سحب مفتوح' : wdOpen.length === 2 ? 'طلبا سحب مفتوحان' : num(wdOpen.length) + ' طلبات سحب مفتوحة', wdOpen.map(function (w) { return w.wd_no; }).join(' · '), 'wd']] : []);
          return [sec('ملخص الشريك', null, [el('div', { class: 'fx-kpis cf-kpis par-pf-k pf-k4' }, [kp('المتاح للسحب', M('available_balance'), 'wallet', 'teal', null, 'is-ok'), kp('قيمة المحفظة', M('portfolio_value'), 'chart-bar', 'navy'), kp('محجوز ومعلّق', money(p.held_amount || 0), 'lock-key', 'saffron', null, Number(p.held_amount) > 0 ? 'is-warn' : ''), kp('الأرباح المصروفة', M('payouts_total'), 'coins', 'saffron')]),
            el('div', { class: 'fx-kpis cf-kpis par-pf-k pf-k3' }, [kp('رأس المال في المشاركات', money(p.contracts_total || 0), 'handshake', 'violet', num(p.active_contracts || 0) + ' مشاركة نشطة'), kp('الإيداعات المعتمدة', M('deposits_total'), 'arrow-down', 'green'), kp('السحوبات المنفّذة', M('withdrawals_total'), 'arrow-up', 'blue'), kp('دفعات أرباح قادمة', num(dueN), 'calendar-check', 'saffron')])]),
            att.length ? sec('يحتاج متابعة', att.length, [el('div', { class: 'pf-att' }, att.map(function (a) { return el('button', { type: 'button', class: 'pf-att-r', 'data-live-ok': '', onclick: function () { PSUB[id] = a[4]; rp(); } }, [tile(a[0], a[1]), el('span', {}, [el('b', { text: a[2] }), el('small', {}, [ltr(a[3])])]), ui('caret-left', 16)]); }))]) : null,
            sec('آخر الأحداث', null, [evList(EV.slice(0, 5))], EV.length > 5 ? [el('button', { type: 'button', class: 't2-btn is-sm', 'data-live-ok': '', onclick: function () { PSUB[id] = 'ev'; rp(); } }, ['كل الأحداث'])] : null)]; },
        ct: function () { return [sec('المشاركات', X.ct.length, [X.ct.length ? kps(byStat(X.ct, CT_ST)) : null, recs(X.ct, 'لا مشاركات لهذا الشريك.', function (c) { return rec('handshake', 'violet', c.req_no, pill(CT_ST, c.status), [['الفرصة', c.opp ? ocOT(c.opp.opp_no, c.opp.title) : '', 'is-w'], ['المبلغ', money(c.amount)], ['الأسهم', c.shares ? num(c.shares) + ' × ' + money(c.share_price) : ''], ['أرباحها', c.total_profit !== undefined && c.total_profit !== null ? money(c.total_profit) : ''], ['تاريخ الطلب', c.created_at ? day(c.created_at) : ''], ['الاستحقاق', c.maturity_date ? day(c.maturity_date) : '—']], function () { goOpen('par-ctr', c.id, c.req_no); }); })])]; },
        dep: function () { return [sec('مركز الإيداعات', X.dep.length, [X.dep.length ? kps(byStat(X.dep, DEP_ST)) : null, recs(X.dep, 'لا طلبات إيداع لهذا الشريك.', function (d) { return rec('arrow-down', 'green', d.dep_no, pill(DEP_ST, d.status), [['المبلغ', money(d.amount)], ['تاريخ التحويل', d.transfer_date ? day(d.transfer_date) : ''], ['المسؤول', d.assigned_name || ''], ['تاريخ الطلب', d.created_at ? day(d.created_at) : '']], function () { goOpen('par-dep', d.id, d.dep_no); }); })])]; },
        tx: function () { var HL = ((X.led && X.led.holds) || []).filter(function (h) { return h.active && !h.ledger_id; });
          var tr = function (dt, t, a, cls, bal) { var q = String(dt || '—').split(' '), y = q.length > 2 ? q.pop() : ''; return el('tr', {}, [el('td', { class: 'pf-tb-d' }, [el('b', { text: q.join(' ') }), y ? el('small', { text: y }) : null]), el('td', {}, ocTiN(t)), el('td', { class: 'pf-tb-a ' + cls }, [ltr(a)]), el('td', { class: 'pf-tb-n' }, [ltr(bal)])]); };
          var body = HL.map(function (h) { return tr(h.created_at ? day(h.created_at) : '—', h.contract ? 'حجز ' + h.contract.req_no : 'تقييد' + (h.reason ? ' — ' + h.reason : ''), '−' + n2(h.amount), 'is-hold', '—'); })
            .concat(X.lr.map(function (l) { var k = LK[l.kind] || [l.kind, 'list-checks', 'slate'], cr = l.direction === 'credit'; return tr(day(l.at), l.descr || k[0], (cr ? '+' : '−') + n2(l.amount), cr ? 'is-cr' : 'is-db', l.balance_after !== undefined && l.balance_after !== null ? n2(l.balance_after) : '—'); }));
          return [sec('المعاملات المالية', X.lr.length + HL.length, [body.length ? el('div', { class: 'pf-tbw' }, [el('table', { class: 'pf-tb' }, [el('thead', {}, [el('tr', {}, ['التاريخ', 'البيان', 'المبلغ (ر.س)', 'الرصيد'].map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, body)])]) : hint('لا معاملات لهذا الشريك.'),
            HL.length ? el('div', { class: 'oc-st is-warn pf-tb-nt' }, [tile('lock-key', 'saffron', 'is-s'), el('span', {}, [el('em', { text: 'المحجوز لا يُخصم من الرصيد حتى الاعتماد' }), el('b', {}, ['محجوز الآن ', ltr(money(HL.reduce(function (a, h) { return a + (Number(h.amount) || 0); }, 0))), ' · المتاح ', ltr(M('available_balance'))])])]) : null])]; },
        pr: function () { return [sec('الأرباح الدورية', X.due.length, [X.due.length ? kps(byStat(X.due.map(function (s) { return { status: scSt(s) }; }), SC_ST)) : null, recs(X.due, 'لا دفعات أرباح لهذا الشريك.', function (s) { return rec('coins', 'saffron', s.req_no + ' · الدفعة ' + s.seq, pill(SC_ST, scSt(s)), [['تاريخ الاستحقاق', s.due_date ? day(s.due_date) : ''], ['رأس المال', money(s.capital)], ['الربح', money(s.profit)], ['الإجمالي', money(s.total)]], function () { goTo('par-profit'); }); })])]; },
        wd: function () { return [sec('السحوبات', X.wd.length, [X.wd.length ? kps(byStat(X.wd, WD_ST)) : null, recs(X.wd, 'لا طلبات سحب لهذا الشريك.', function (w) { return rec('arrow-up', 'teal', w.wd_no, pill(WD_ST, w.status), [['المبلغ', money(w.amount)], ['تاريخ الطلب', w.created_at ? day(w.created_at) : '']], function () { goTo(['completed', 'rejected'].indexOf(w.status) < 0 ? 'par-wd' : 'par-wdh'); }); })])]; },
        stmt: function () { return [sec('كشف الحساب الموثق', null, [kps([kp('الرصيد', X.led.balance === undefined || X.led.balance === null ? '—' : money(X.led.balance), 'wallet', 'teal'), kp('سحوبات معلّقة', X.led.pending_withdrawals === undefined || X.led.pending_withdrawals === null ? '—' : money(X.led.pending_withdrawals), 'hourglass-medium', 'saffron'), kp('عدد القيود', num(X.lr.length), 'list-checks', 'navy')]), el('div', { class: 'par-pf-go' }, [el('button', { type: 'button', class: 't2-btn', 'data-live-ok': '', onclick: stmtOpen }, ['فتح الكشف الموثق'])])])]; },
        ev: function () { return [sec('الأحداث', EV.length, [evList(EV)])]; }
      };
      return el('div', { class: 'par-pf' }, [bar].concat((V[cur] || V.sum)()));
    } });
  /* v1797: تبويب «الموظف» في ملف الشخص — من سجل الموظف نفسه (admin_staff_detail) بقالب الملف، بلا بيانات شخصية ولا مالية (تبقى في «البيانات والحساب») */
  var EMP = {}, EMPQ = {}, ESUB = {};
  var empOf = function (id, rp) { if (EMP[id]) return EMP[id]; if (!EMPQ[id]) { EMPQ[id] = 1; Promise.all([rpc('admin_staff_detail', { p_id: id }).catch(function (e) { return { ok: false, error: e.message }; }), rpc('admin_staff_access_report', { p_staff: id }).catch(function () { return null; })]).then(function (r) { EMP[id] = { d: r[0] || {}, a: r[1] || {} }; EMPQ[id] = 0; if (rp) rp(); }); } return null; };
  window.__teraApp.cfTabs.push({ k: 'emp', t: 'الموظف',
    has: function (id, rp) { var R = rolesOf(id, rp); return !!R && R.indexOf('staff') >= 0; },
    render: function (id, rp) {
      css();
      var sec = function (t, n, kids) { return el('section', { class: 't2-sec tqn-sec tqn-top' }, [el('div', { class: 't2-group-h t2-sec-h tqn-sec-h' }, [el('span', { class: 't2-sec-tx' }, [el('h2', { class: 't2-group-t', text: t }), n === null || n === undefined ? null : el('span', { class: 'lv-cnt', text: num(n) })])]), el('div', { class: 't2-sec-b' }, kids)]); };
      var kp = function (l, v, g, tone, cls) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, tone) : ''; return el('div', { class: 'fx-kpi' + (cls ? ' ' + cls : '') }, [el('span', { class: 'fx-kpi-ic' }, [h ? svgOf(h) : ui(g, 22)]), el('div', { class: 'fx-kpi-b' }, [el('span', { class: 'fx-kpi-l', text: l }), el('b', { class: 'fx-kpi-v', text: blank(v) ? '—' : String(v) })])]); };
      var hint = function (t) { return el('small', { class: 'cu-dr-hint', text: t }); };
      var X = empOf(id, rp); if (!X) return el('div', { class: 'par-pf' }, [sec('الموظف', null, [hint('جارٍ تحميل بيانات الموظف…')])]);
      var D = X.d, f = D.staff;
      if (!D.ok || !f) return el('div', { class: 'par-pf' }, [sec('الموظف', null, [hint(D.error === 'no_permission' ? 'لا صلاحية لعرض بيانات هذا الموظف.' : 'تعذّر تحميل بيانات الموظف.')])]);
      var TY = { admin: 'مشرف', employee: 'موظف', marketer: 'مسوّق' }, roles = D.roles || [], ov = D.overrides || [];
      var cur = ESUB[id] || 'work';
      var SUB = [['work', 'بيانات العمل', null], ['roles', 'الأدوار والصلاحيات', roles.length]];
      var bar = el('div', { class: 'tqn-st is-s par-pf-st', role: 'tablist', 'aria-label': 'أقسام الموظف' }, SUB.map(function (t) { var on = t[0] === cur; return el('button', { type: 'button', class: 'tqn-st-b' + (on ? ' is-on' : ''), role: 'tab', 'aria-selected': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (on) return; ESUB[id] = t[0]; rp(); } }, [el('span', { text: t[1] }), t[2] ? el('i', { text: num(t[2]) }) : null]); }));
      var V = {
        work: function () { return sec('بيانات العمل', null, [
          el('div', { class: 'fx-kpis cf-kpis par-pf-k' }, [kp('المسمّى الوظيفي', f.job_title, 'identification-badge', 'navy'), kp('القسم', f.department, 'users', 'teal'), kp('نوع الحساب', TY[f.staff_type] || f.staff_type, 'briefcase', 'violet')]),
          el('div', { class: 'fx-kpis cf-kpis par-pf-k' }, [kp('الرقم الوظيفي', f.employee_code, 'identification-card', 'blue'), kp('تاريخ الالتحاق', f.join_date ? day(f.join_date) : '', 'clock', 'saffron'), kp('حالة الحساب', f.status === 'active' ? 'نشط' : f.status, 'shield-check', f.status === 'active' ? 'green' : 'red', f.status === 'active' ? 'is-ok' : 'is-bad')])]); },
        roles: function () { return sec('الأدوار والصلاحيات', roles.length, [
          roles.length ? el('div', { class: 'cu-mgr-docs' }, roles.map(function (r) { return el('div', { class: 'cu-mgr-doc' }, [el('span', { class: 'cu-mgr-doc-t' }, [el('b', { text: r.label || r.key }), el('small', { dir: 'ltr', text: r.key })])]); })) : hint('لا أدوار مسندة.'),
          ov.length ? hint(num(ov.length) + ' صلاحية مخصّصة لهذا الموظف خارج أدواره.') : null]); }
      };
      return el('div', { class: 'par-pf' }, [bar, V[cur]()]);
    } });
  /* قائمة الشركاء: حصاد سريع لكل شريك بقالب القوائم (egl-row4) — زرها الوحيد «فتح الملف» على تبويب «الشريك» */
  page('par-list', 'الشركاء', ['users-three', 'teal'], 'par', function (S) {
    var L = A.pt, rows = L ? search(L, S.q, function (p) { return [p.full_name, p.tera_id, p.email, p.phone]; }) : null;
    var depBy = {}; ((A.dep && A.dep.rows) || []).forEach(function (d) { if (DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0) depBy[d.user_id] = (depBy[d.user_id] || 0) + 1; });
    var fin = L && L.some(function (p) { return p.available_balance !== null && p.available_balance !== undefined; }), sum = function (k) { return (L || []).reduce(function (a, p) { return a + (Number(p[k]) || 0); }, 0); };
    var qIn = el('input', { class: 'egl-q-in', type: 'search', placeholder: 'ابحث بالاسم أو رقم تيرا أو البريد أو الجوال', 'aria-label': 'بحث في الشركاء', value: S.q || '', 'data-q': 'par-list', oninput: function (e) { S.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(function () { draw('par-list'); var i = P['par-list'].R.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
    var prow = function (p) {
      var go = function () { var o = function () { try { window.__teraApp.clientFile(p.id, 'par'); } catch (e) { void e; } }; if (RL[p.id]) o(); else rpc('admin_account_roles', { p_user: p.id }).then(function (j) { RL[p.id] = (j && j.roles) || []; o(); }, o); }, f = p.available_balance !== null && p.available_balance !== undefined;
      return el('article', { class: 'egl-row egl-row4 is-teal', tabindex: '0', onclick: function (ev) { if (ev.target.closest('button')) return; go(); }, onkeydown: function (ev) { if (ev.key === 'Enter') go(); } }, [
        el('span', { class: 'egl-av', 'aria-hidden': 'true', text: String(p.full_name || '؟').trim().charAt(0) }),
        el('div', { class: 'egl-body' }, [
          el('div', { class: 'egl-l1 egl-l1v' }, [el('b', { class: 'egl-nm', text: p.full_name || '—' }), el('span', { class: 'egl-tags' }, [el('span', { class: 'egl-tag' }, [ltr(p.tera_id || '—')])].concat((p.roles || []).filter(function (r) { return ROLE_T[r]; }).map(function (r) { return el('span', { class: 'par-role is-' + ROLE_T[r][2] }, [ui(ROLE_T[r][1], 13), ROLE_T[r][0]]); })))]),
          (function () { var CT = ((A.ctrs && A.ctrs.rows) || []).filter(function (c) { return c.user_id === p.id || (c.partner && c.partner.id === p.id); }), act = CT.filter(function (c) { return ['active', 'extended'].indexOf(c.status) >= 0; }), pend = CT.filter(function (c) { return c.status === 'pending'; });
            /* v1867: أربع خانات واضحة — كان «رأس المال» يجمع الطلبات المنتظرة مع القائمة */
            return el('div', { class: 'pf-pc' }, [el('span', {}, [el('small', { text: 'المتاح' }), el('b', {}, [f ? ltr(money(p.available_balance)) : '—'])]), el('span', { class: Number(p.held_amount) > 0 ? 'is-h' : '' }, [el('small', { text: 'محجوز لطلبات' }), el('b', {}, [f ? ltr(money(p.held_amount || 0)) : '—'])]),
              el('span', {}, [el('small', { text: 'في مشاركات قائمة' }), el('b', {}, [ltr(money(act.reduce(function (a, c) { return a + (Number(c.amount) || 0); }, 0)))])]), el('span', { class: pend.length ? 'is-h' : '' }, [el('small', { text: 'بانتظار الاعتماد' }), el('b', { text: pend.length ? (pend.length === 1 ? 'طلب واحد' : pend.length === 2 ? 'طلبان' : num(pend.length) + ' طلبات') : '—' })])]); })(),
            depBy[p.id] ? el('span', { class: 'egl-mny is-rej' }, [el('b', { text: depBy[p.id] + ' طلب إيداع مفتوح' })]) : null]),
        el('div', { class: 'egl-go4' }, [btn('فتح الملف', { cls: 'is-pri', ic: 'user-circle', on: go })])]);
    };
    var lst = el('div', { class: 'egl-list' }, rows === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : rows.length ? rows.map(prow) : [el('div', { class: 'egl-empty' }, [tile('users-three', 'teal'), el('b', { text: L.length ? 'لا نتائج' : 'لا شركاء بعد' }), el('small', { text: 'دور الشريك يمنحه المشرف العام من الإعدادات العامة.' })])]);
    return [head('الشركاء', 'كل شريك بحصاد سريع — وملفه الكامل (بياناته وحسابه وأدواره) في «فتح الملف».', 'users-three', 'teal', []),
      kpis([['n', 'الشركاء', num(L ? L.length : 0), 'users-three', 'k-char'], ['b', 'أرصدة متاحة', fin ? money(sum('available_balance')) : '—', 'wallet', 'k-green'], ['c', 'رأس المال في المشاركات', money(sum('contracts_total')), 'handshake', 'k-purple'], ['d', 'مشاركات نشطة', num(sum('active_contracts')), 'check-circle', 'k-blue']]),
      el('section', { class: 'egl-card' }, [el('div', { class: 'egl-tools' }, [el('label', { class: 'egl-q' }, [ui('magnifying-glass', 18), qIn])]), lst])];
  }, function () { A.pt = null; return Promise.all([partners(), rpc('admin_par_deposits', { p_status: null }).then(function (j) { A.dep = j; }), rpc('admin_par_contracts', { p_user: null, p_status: null }).then(function (j) { A.ctrs = j; }, function () { /* الخانات تظهر بلا عدد الطلبات */ })]); });


  /* v1819: «فرصة جديدة» وتعديلها — النوع أولًا (بلاطتان)، والحقول بحسبه: العائد الثابت بدورية الصرف ورأس المال في النهاية، والمرتبطة بعميل بعقد العميل. القوائم من «إعدادات الشراكات» */
  var PAYN = function (code) { var r = ((A.lists && A.lists.rows) || []).filter(function (x) { return x.list_key === 'payout' && x.code === code; })[0]; return r ? Number(r.value) || 0 : 0; };
  var fixedPlan = function (amount, rate, months, every) { /* خطة العائد الثابت: عدد مرات الصرف وربح كل مرة — رأس المال كاملًا مع آخر صرف */
    var m = Number(months) || 0, e = Number(every) || 0, a = Number(amount) || 0, r = Number(rate) || 0; if (!(m > 0) || !(e > 0) || m % e) return null;
    var n = m / e, tot = Math.round(a * r) / 100; return { n: n, total: tot, each: Math.round(tot / n * 100) / 100 }; };
  /* v1829: «فرصة جديدة» (قرار المشرف العام 2026-12-12): نوع العائد صريح (شهري · سنوي · على كامل المدة) · الصرف اليومي · يوم الصرف من تاريخ أول صرف
     · التقويم والقائمة المنسدلة من مكوّنات المنصة · الخطأ يفتح خطوته ويلوّن حقله · «معاينة كاملة» لرحلة الشريك */
  var WZ = [['النوع والاسم', 'note-pencil'], ['الأسهم', 'coins'], ['العائد والصرف', 'calendar-check'], ['التصنيف والضمانات', 'shield-check'], ['الشركاء والحدود', 'users-three'], ['الحالة والطرح', 'seal-check']];
  var RB_L = { month: 'شهري', year: 'سنوي', term: 'على كامل المدة' }, RB_A = { month: 'شهريًا', year: 'سنويًا', term: 'على المدة' };
  var oppForm = function (o, type, done, TR) {
    o = o || {}; var isNew = !o.id, K = kit(), TT0 = TR && TR.t, TNO = TT0 ? TT0.no : Math.max.apply(null, [1].concat((o.tranches || []).map(function (x) { return x.no || 1; }))) + 1;
    var F = { rmode: 'pct', pamt: '', opp_type: o.opp_type || type || 'extended', title: o.title || '', tEd: !!o.id && !o.title_auto, tpl: o.name_tpl || '', pay_rule: o.pay_rule || 'day', pay_after: o.pay_after != null ? String(o.pay_after) : '15', client_contract_id: o.client_contract_id || '', cc_no: o.cc_no || '',
      total: o.shares && o.share_price ? Number(o.shares) * Number(o.share_price) : '', share_price: o.share_price || '', rate: o.rate != null ? o.rate : (o.rate_total == null ? '' : o.rate_total), rate_basis: o.id ? (o.rate != null ? o.rate_basis || 'term' : 'term') : ((o.opp_type || type) === 'partnership' ? 'term' : 'month'),
      months: o.months || 12, payout_code: o.payout_code || 'monthly', first_payout: o.first_payout || '', start_date: o.start_date || '', pday: o.payout_day ? String(o.payout_day) : '',
      risk: o.risk || '', risk_to: o.risk_to || o.risk || '', guar_strength_to: o.guar_strength_to || '', terms_hide: (o.terms_hide || []).slice(), fee_items: (o.fee_items || []).slice(), guar_strength: o.guar_strength || '', gsAuto: !o.guar_strength, guarantees: (o.guarantees && o.guarantees.length ? o.guarantees : o.guarantee ? [o.guarantee] : []).slice(),
      min_shares: o.min_shares || '', max_shares: o.max_shares || '', whole: !o.max_shares && !!o.id, partners: o.partners ? o.partners.slice() : null, pkgs: o.pkgs ? o.pkgs.slice() : null,
      offer_from: o.offer_from || '', offer_to: o.offer_to || '', status: o.status || 'draft', step: 0, err: null };
    /* v1873: الطرح الإضافي بنموذج الفرصة نفسه — معبّأ من الطرح الأول، ويُعدَّل فيه الأسهم ومواعيد الطرح فقط (الشروط من الفرصة نفسها) */
    if (TR) { F.tmode = TT0 ? TT0.date_mode : 'follow'; F.status = TT0 ? TT0.status : 'draft'; F.step = 1; F.start_date = TT0 ? TT0.start_date || '' : ''; F.months = TT0 && TT0.date_mode === 'own' ? TT0.months || o.months : o.months; /* v1877: يفتح على «الأسهم»، وبداية المشاركة يختارها المشرف في الطرح الإضافي */
      if (TT0) { F.total = Number(TT0.shares) * Number(o.share_price); F.offer_from = TT0.offer_from || ''; F.offer_to = TT0.offer_to || ''; } }
    var INV = function () { return IVR.inv || { items: [], lists: [] }; };
    var INVV = function (id) { var x = (INV().items || []).filter(function (y) { return y.id === id && y.active; })[0]; return x && x.value != null ? Number(x.value) : null; };
    var RSORT = function (c) { var r = (INV().lists || []).filter(function (x) { return x.list_key === 'risk' && x.code === c; })[0]; return r ? r.sort : 0; };
    var PUNIT = function (code) { var r = (INV().lists || []).filter(function (x) { return x.list_key === 'payout' && x.code === code; })[0]; return (r && r.cfg && r.cfg.unit) || (code === 'daily' ? 'day' : 'month'); };
    var isDay = function () { return PUNIT(F.payout_code) === 'day'; };
    var payDay = function () { if (isDay()) return null; var d = Math.floor(nOf(F.pday)); return d >= 1 ? d : null; };
    /* v1841: أول صرف يُحسب تلقائيًا — بعد دورة من بداية الشراكة، في يوم الصرف المحدد (وإن سبق يومُ الصرف موعدَ اكتمال الدورة فالشهر الذي يليه) */
    /* v1851: ثلاث طرق لأول صرف — يوم ثابت من الشهر · بعد أيام من نهاية الدورة · تاريخ يحدده المشرف — وبقية الدفعات بنفس الدورية */
    var fpOf = function () { if (F.pay_rule === 'date' && !isDay()) return F.first_payout || ''; if (!F.start_date) return ''; if (isDay()) return ocAddD(F.start_date, 1); var ev = PAYN(F.payout_code) || 1;
      if (F.pay_rule === 'after') { var na = Math.floor(nOf(F.pay_after)); return na >= 0 && na <= 90 && !blank(F.pay_after) ? ocAddD(ocAdd(F.start_date, ev), na) : ''; }
      var d = payDay(); if (!d || d > 28) return ''; var due = ocAdd(F.start_date, ev), c = due.slice(0, 8) + ('0' + d).slice(-2); return c >= due ? c : ocAdd(c, 1); };
    var pdOut = function () { if (isDay()) return null; if (F.pay_rule === 'day') return payDay(); var f = fpOf(), dd = f ? Number(f.slice(8, 10)) : 0; return dd >= 1 && dd <= 28 ? dd : null; };
    var RT = function () { var r = nOf(F.rate), mo = nOf(F.months) || 0; if (blank(F.rate)) return null; return F.rate_basis === 'month' ? r * mo : F.rate_basis === 'year' ? r * mo / 12 : r; };
    var tpls = function () { return (INV().items || []).filter(function (x) { return x.grp === 'names' && x.kind === 'option' && x.active && (!x.sub || x.sub === F.opp_type); }).sort(function (a, b) { return a.sort - b.sort; }); };
    var LB = function (lk, c) { return L(lk, c) === c ? '' : L(lk, c); };
    var mkName = function () { var t = tpls().filter(function (x) { return x.id === F.tpl; })[0] || tpls()[0]; if (!t) return F.title; if (!F.tpl) F.tpl = t.id;
      var pl = LB('payout', F.payout_code); return t.body.replace(/\{النسبة\}/g, blank(F.rate) ? '…' : String(nOf(F.rate))).replace(/\{الأساس\}/g, RB_A[F.rate_basis] || '').replace(/\{الدورية\}/g, pl || '…').replace(/\{المدة\}/g, F.months || '…').replace(/\{الرقم\}/g, o.opp_no || '{الرقم}').replace(/\{المنتج\}/g, F.cc_no || '…').replace(/\s+/g, ' ').trim(); };
    var strOf = function (c) { var r = (INV().lists || []).filter(function (x) { return x.list_key === 'risk' && x.code === c; })[0]; return (r && r.cfg && r.cfg.strength) || ''; };
    var autoS = function () { return strOf(F.risk || F.risk_to); }, autoS2 = function () { return strOf(F.risk_to || F.risk); };
    var GS2 = function () { return F.gsAuto ? autoS2() : (F.guar_strength_to || F.guar_strength); };
    var riskRange = function () { var a = RSORT(F.risk), b = RSORT(F.risk_to || F.risk); return (INV().lists || []).filter(function (x) { return x.list_key === 'risk' && x.active !== false && x.sort >= a && x.sort <= b; }).sort(function (x, y) { return x.sort - y.sort; }).map(function (x) { return { code: x.code, label: x.label, body: x.body }; }); };
    var GS = function () { return F.gsAuto ? autoS() : F.guar_strength; };
    var shares = function () { var t = nOf(F.total), p = nOf(F.share_price); return t > 0 && p > 0 ? Math.floor(t / p) : 0; };
    var oppObj = function () { var gs = GS(); return { title: F.tEd ? F.title : mkName(), opp_no: o.opp_no, opp_type: F.opp_type, status: F.status, share_price: nOf(F.share_price), shares: shares(), rate: blank(F.rate) ? null : nOf(F.rate), rate_basis: F.rate_basis, rate_total: RT(), months: nOf(F.months),
        payout_code: F.payout_code, payout_label: LB('payout', F.payout_code), payout_months: PAYN(F.payout_code), payout_unit: PUNIT(F.payout_code), payout_day: pdOut(), pay_rule: F.pay_rule, pay_after: nOf(F.pay_after), first_payout: fpOf(), start_date: F.start_date, risk: F.risk, risk_to: F.risk_to || F.risk, guar_strength: gs, guarantees: F.guarantees, cap_from: INVV('freq.cap_from'), cap_to: INVV('freq.cap_to'),
        risk_label: F.risk ? L('risk', F.risk) : '', risk_to_label: F.risk_to ? L('risk', F.risk_to) : '', guar_strength_to: GS2(), guar_strength_to_label: GS2() ? L('guar_strength', GS2()) : '', risk_range: F.risk ? riskRange() : [], terms_hide: F.terms_hide, fee_items: F.fee_items, guar_strength_label: gs ? L('guar_strength', gs) : '', guarantees_labels: F.guarantees.map(function (c) { return L('guarantee', c); }), min_shares: nOf(F.min_shares) || null, max_shares: F.whole ? null : (nOf(F.max_shares) || null), partners: F.partners, pkgs: F.pkgs,
        offer_from: F.offer_from, offer_to: F.offer_to, fill_pct: o.fill_pct || 0, subscribed_shares: o.subscribed_shares || 0 }; };
    var chip = function (attr, v, lb, on, ltr) { return '<button type="button" class="ivs-lch' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + attr + '="' + ivE(v) + '">' + (on ? ivU('check', 13) : '') + (ltr ? '<bdi dir="ltr">' + ivE(lb) + '</bdi>' : ivE(lb)) + '</button>'; };
    var opt = function (attr, v, lb, sub, on, g, tone) { return '<button type="button" class="ivs-op' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + attr + '="' + ivE(v) + '">' + (g ? ivT(g, tone, 'is-s') : '') + '<span><b>' + ivE(lb) + '</b>' + (sub ? '<small>' + ivE(sub) + '</small>' : '') + '</span></button>'; };
    var bad = function (k) { return F.err && F.err[2] === k; };
    var em = function (k) { return bad(k) ? '<span class="ivs-err wz-em">' + ivU('warning', 14) + ivE(F.err[1]) + '</span>' : ''; };
    var grp = function (k, label, inner) { return '<div class="ivs-lc is-b wz-g' + (bad(k) ? ' is-bad' : '') + '" data-wk="' + k + '"><small>' + label + '</small>' + inner + '</div>' + em(k); };
    var fi = function (k, lb, hint) { return '<label class="ivs-pf' + (bad(k) ? ' is-bad' : '') + '" data-wk="' + k + '"><small>' + lb + '</small><input class="ivs-in" data-wf="' + k + '" type="text" lang="en" dir="ltr" inputmode="decimal" autocomplete="off" value="' + ivE(F[k]) + '">' + (hint ? '<em>' + hint + '</em>' : '') + em(k) + '</label>'; };
    var dp = function (k, lb, hint) { return '<div class="ivs-pf' + (bad(k) ? ' is-bad' : '') + '" data-wk="' + k + '"><small>' + lb + '</small><div class="t2 wz-t2" data-wdp="' + k + '"></div>' + (hint ? '<em>' + hint + '</em>' : '') + em(k) + '</div>'; };
    var splits = function () { var t = nOf(F.total); if (!(t > 0)) return '<small class="par-mut">اكتب إجمالي قيمة الفرصة.</small>'; var P = [10000, 5000, 1000, 500, 250, 100, 50, 25, 10].filter(function (p) { return t >= p && t % p === 0; }).slice(0, 5), rec = P.filter(function (p) { var n = t / p; return n >= 10 && n <= 200; })[0] || P[0];
      return P.length ? '<div class="wz-ch">' + P.map(function (p) { var on = nOf(F.share_price) === p; return '<button type="button" class="ivs-lch' + (on ? ' is-on' : '') + '" data-wsp="' + p + '">' + (on ? ivU('check', 13) : '') + '<bdi dir="ltr">' + ocN(p) + ' × ' + (t / p).toLocaleString('en-US') + '</bdi>' + (p === rec && !on ? '<em class="wz-rec">مقترح</em>' : '') + '</button>'; }).join('') + '</div>' : '<small class="par-mut">لا تقسيم بلا كسور — اكتب قيمة سهم.</small>'; };
    var calcMsg = function () { var t = nOf(F.total), p = nOf(F.share_price); if (t > 0 && p > 0 && t % p) return '<span class="ivs-err">' + ivU('warning', 14) + 'لا ينقسم: يبقى ' + n2(t % p) + ' ر.س — اختر قيمة أخرى</span>';
      return '<div class="wz-g2">' + rt('stack', 'slate', 'عدد الأسهم', t > 0 && p > 0 ? ocN(shares()) + ' سهمًا' : '—') + rt('wallet', 'blue', 'أقل دخول', p > 0 ? ocN(Math.max(1, nOf(F.min_shares) || 1) * p) + ' ر.س' : '—') + '</div>'; };
    /* v1857: العائد بالمبلغ أو بالنسبة، وبلاطات الفرصة كاملة — أرباحها، وربح السهم الواحد، وما يعود على الشركاء — حتى لا يلتبس الرقم */
    var amtRate = function () { var t = nOf(F.total), a = nOf(F.pamt); return t > 0 && a >= 0 && !blank(F.pamt) ? String(Math.round(a / t * 100 * 10000) / 10000) : ''; };
    var rateMsg = function () { if (blank(F.rate)) return ''; var R = ocR({ rate: nOf(F.rate), rate_basis: F.rate_basis, months: nOf(F.months) }), t = nOf(F.total), sp = nOf(F.share_price), pr = t > 0 ? t * R.tot / 100 : 0;
      return (t > 0 ? '<div class="wz-lb">حسبة الفرصة كاملة — لو اكتتب الشركاء في كل الأسهم</div><div class="wz-sum">' + (sp > 0 && t % sp === 0 ? rt('tag', 'teal', 'قيمة السهم', ocN(sp) + ' ر.س') + rt('stack', 'slate', 'عدد الأسهم', ocN(t / sp) + ' سهمًا') : '') + rt('coins', 'saffron', 'رأس مال الفرصة كاملة', ocN(t) + ' ر.س') + rt('trend-up', 'green', 'أرباح الفرصة كاملة', ocN(pr) + ' ر.س') + (sp > 0 ? rt('trend-up', 'teal', 'ربح السهم الواحد', ocN(sp * R.tot / 100) + ' ر.س') : '') + rt('wallet', 'violet', 'يعود على الشركاء كاملين', ocN(t + pr) + ' ر.س') + '</div>' : '')
        + '<div class="wz-g2">' + (F.rate_basis === 'month' ? '' : rt('trend-up', 'green', 'يعادل شهريًا', ocP(R.m))) + rt('trend-up', 'teal', 'العائد على كامل المدة', ocP(R.tot)) + (R.mo >= 12 && F.rate_basis !== 'year' ? rt('chart-bar', 'violet', 'يعادل سنويًا', ocP(R.y)) : '') + '</div>'; };
    var payMsg = function () { var f = fpOf(); if (!F.start_date) return '<small class="par-mut">اختر تاريخ بداية الشراكة لتُحسب المواعيد.</small>'; if (!isDay() && F.pay_rule === 'date' && !f) return '<small class="par-mut">اختر تاريخ أول صرف.</small>'; if (!isDay() && F.pay_rule === 'after' && !f) return '<small class="par-mut">اكتب عدد الأيام من 0 إلى 90.</small>'; if (!isDay() && F.pay_rule === 'day' && !payDay()) return '<small class="par-mut">اكتب يوم الصرف.</small>'; if (F.pay_rule === 'day' && payDay() > 28) return '<span class="ivs-err">يوم الصرف من 1 إلى 28 — الأشهر لا تحوي كلها يوم ' + payDay() + '.</span>';
      var o0 = { opp_type: F.opp_type, months: nOf(F.months), payout_months: PAYN(F.payout_code), payout_unit: PUNIT(F.payout_code), first_payout: f, start_date: F.start_date }, P0 = ocPlan(o0);
      if (!P0) return ''; var DL = [], k0 = Math.min(P0.n || 0, 24); if (!P0.day) for (var q = 0; q < k0; q++) DL.push(ocAdd(f, q * P0.ev));
      var late = P0.end && f && f > ocAddD(P0.end, 31), early = P0.start && f && f <= P0.start;
      /* v1853: خط زمني واحد — البداية · أول صرف · الدفعات · النهاية، ومواعيد الدفعات تحته */
      var dot = function (g, b, sm) { return '<div class="wz-td">' + ivU(g, 16) + '<b>' + b + '</b><small>' + sm + '</small></div>'; };
      return '<div class="wz-tl">' + dot('flag', ocD(P0.start), 'البداية') + '<span class="wz-tln"></span>' + dot('calendar-check', ocD(f), P0.n === 1 ? 'موعد الصرف' : 'أول صرف') + '<span class="wz-tln"></span>' + dot('coins', ocCnt(P0.n, 'دفعة واحدة', 'دفعتان', 'دفعات', 'دفعة'), P0.n === 1 ? 'عدد الدفعات' : P0.day ? 'يوميًا' : PAYN(F.payout_code) === 1 ? 'شهريًا' : 'كل ' + ocMo(PAYN(F.payout_code))) + '<span class="wz-tln"></span>' + dot('hourglass-medium', ocD(P0.end), 'النهاية') + '</div>'
        + (DL.length > 1 ? '<div class="wz-dl">' + DL.map(function (x, i) { return '<span><em>' + (i + 1) + '</em>' + ocD(x) + '</span>'; }).join('') + (P0.n > k0 ? '<span>…</span>' : '') + '</div>' : '')
        + (late ? '<div class="oc-st is-warn">' + ivT('warning', 'saffron', 'is-s') + '<span><em>تنبيه</em><b>أول صرف بعد نهاية المدة بأكثر من شهر</b><small>راجع طريقة تحديد موعد الصرف أو المدة.</small></span></div>' : '')
        + (early ? '<div class="oc-st is-warn">' + ivT('warning', 'saffron', 'is-s') + '<span><em>تنبيه</em><b>أول صرف في يوم بداية الشراكة أو قبله</b><small>اختر تاريخًا بعد بداية الشراكة.</small></span></div>' : ''); };
    /* v1853: قوالب البلاطات — إدخال داخل بلاطة، ونتيجة في بلاطة، واختيار ببطاقة، ومفتاح تشغيل */
    var ti = function (k, lb, g, tone, unit, mode) { return '<label class="wz-ti is-in' + (bad(k) ? ' is-bad' : '') + '" data-wk="' + k + '">' + ivT(g, tone, 'is-s') + '<span><small>' + lb + '</small><span class="wz-iv"><input data-wf="' + k + '" type="text" lang="en" dir="ltr" inputmode="' + (mode || 'decimal') + '" autocomplete="off" placeholder="' + (k === 'min_shares' ? '1' : '') + '" value="' + ivE(F[k]) + '">' + (unit ? '<em>' + unit + '</em>' : '') + '</span>' + em(k) + '</span></label>'; };
    var rt = function (g, tone, lb, v) { return '<div class="wz-ti">' + ivT(g, tone, 'is-s') + '<span><small>' + lb + '</small><b>' + v + '</b></span></div>'; };
    var oc = function (attr, v, lb, on, g, tone, sub) { return '<button type="button" class="wz-oc' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + attr + '="' + ivE(v) + '">' + (on ? ivU('check-circle', 18) : g ? ivU(g, 18) : '<i class="wz-ring"></i>') + '<span><b>' + ivE(lb) + '</b>' + (sub ? '<small>' + ivE(sub) + '</small>' : '') + '</span></button>'; };
    var lbl = function (t) { return '<div class="wz-lb">' + t + '</div>'; };
    /* v1851: كل خطوة أقسام واضحة — عنوان بأيقونة، والتسمية فوق الحقل، والخيارات تحت تسميتها، بلا تداخل */
    var sec = function (g, tone, t, sub, inner) { return '<section class="wz-sec"><div class="wz-sh">' + ivT(g, tone, 'is-s') + '<span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div><div class="wz-sb">' + inner + '</div></section>'; };
    var fiN = function (k, lb, hint) { return '<label class="ivs-pf' + (bad(k) ? ' is-bad' : '') + '" data-wk="' + k + '"><small>' + lb + '</small><input class="ivs-in" data-wf="' + k + '" type="text" lang="en" dir="ltr" inputmode="numeric" autocomplete="off" value="' + ivE(F[k]) + '">' + (hint ? '<em>' + hint + '</em>' : '') + em(k) + '</label>'; };
    var pubWarn = function () { var t = ocToday(), W = [], f = fpOf(), PL = ocPlan(oppObj()); if (F.offer_to && F.offer_to < t) W.push('انتهت فترة الطرح في ' + ocD(F.offer_to)); if (F.start_date && F.start_date < t) W.push('بداية الشراكة في تاريخ ماضٍ: ' + ocD(F.start_date)); if (f && f < t) W.push('أول صرف في تاريخ ماضٍ: ' + ocD(f)); if (PL && PL.end && f && f > ocAddD(PL.end, 31)) W.push('أول صرف بعد نهاية المدة بأكثر من شهر'); return W; };
    var pane = function () { var s = F.step, fx = F.opp_type === 'extended', h = TR ? '<div class="oc-st is-info wz-trb">' + ivT('stack', 'violet', 'is-s') + '<span><em>الطرح ' + TNO + ' — طرح إضافي في ' + ivE(o.opp_no || '') + '</em><b>نفس بيانات الطرح الأول وشروطه</b><small>قيمة السهم والعائد والضمانات والشروط من الفرصة نفسها، وتعدّل هنا الأسهم وفترة الطرح ومواعيده.</small></span></div>' : '';
      if (TR && s === 2) return h + trDates(); /* v1877: مواعيد الطرح الإضافي — بداية يختارها المشرف، ونهاية وأول صرف تُحسب تلقائيًا */
      if (TR && [0, 3, 4].indexOf(s) >= 0) h += '<div class="oc-st is-info wz-ro">' + ivT('lock-key', 'slate', 'is-s') + '<span><em>للعرض فقط</em><b>هذه الخطوة من الطرح الأول ولا تتغيّر في الطرح الإضافي</b><small>تعدّل في الطرح الإضافي: الأسهم، ومواعيد هذا الطرح، وفترة الطرح وحالته.</small></span></div>';
      if (s === 0) { var T = tpls();
        h += sec('handshake', 'violet', 'نوع الشراكة', '', '<div class="ivs-ops">' + opt('data-wty', 'extended', L('opp_type', 'extended') === 'extended' ? 'شراكة العائد الثابت' : L('opp_type', 'extended'), 'عائد ومدة محددة', fx, 'coins', 'saffron') + opt('data-wty', 'partnership', L('opp_type', 'partnership') === 'partnership' ? 'شراكة مرتبطة بعميل' : L('opp_type', 'partnership'), 'نصيبه مع كل سداد من العميل', !fx, 'users-three', 'blue') + '</div>');
        h += sec('note-pencil', 'teal', 'اسم الفرصة', F.tEd ? 'معدَّل يدويًا — لا يتغير مع القالب' : 'تلقائي — يتحدث مع القالب والنسبة والمدة',
          (T.length ? lbl('قالب الاسم') + '<div class="wz-ch" data-wk="tpl">' + T.map(function (t) { return chip('data-wtp', t.id, t.title, !F.tEd && (F.tpl || T[0].id) === t.id); }).join('') + '</div>' : '')
          + '<label class="ivs-pf' + (bad('title') ? ' is-bad' : '') + '" data-wk="title"><small>الاسم كما يظهر للشريك</small><input class="ivs-in" data-wf="title" maxlength="160" value="' + ivE(F.tEd ? F.title : mkName()) + '">' + em('title') + '</label>'
          + (F.tEd ? '<div class="wz-row"><button type="button" class="eg9-btn" data-wauto="1">' + ivU('arrows-clockwise', 15) + 'رجوع للاسم التلقائي</button></div>' : ''));
        if (!fx) h += sec('file-text', 'blue', 'عقد العميل', 'الجهة الطالبة للشراكة', '<label class="ivs-pf' + (bad('cc') ? ' is-bad' : '') + '" data-wk="cc"><small>رقم عقد العميل</small><input class="ivs-in" data-wcc="1" dir="ltr" placeholder="اكتب رقم عقد العميل" value="' + ivE(F.cc_no) + '">' + em('cc') + '</label><div class="ivs-lc is-b" id="wz-cc">' + (F.client_contract_id ? '<span class="ivs-tag">العقد المرتبط: ' + ivE(F.cc_no) + '</span>' : '<small class="par-mut">لا عقد مرتبط</small>') + '</div>'); }
      if (s === 1) h += sec('coins', 'saffron', 'قيمة الفرصة والأسهم', 'اكتب الإجمالي وقيمة السهم، أو اختر تقسيمًا', '<div class="wz-g2">' + ti('total', 'إجمالي الفرصة', 'coins', 'saffron', 'ر.س') + ti('share_price', 'قيمة السهم', 'tag', 'teal', 'ر.س') + '</div><div id="wz-cm">' + calcMsg() + '</div>' + lbl('تقسيمات بلا كسور — قيمة السهم × عدد الأسهم') + '<div id="wz-spl">' + splits() + '</div>');
      if (s === 2) { var P = opts('payout'), RU = [['day', 'يوم ثابت'], ['after', 'بعد أيام من نهاية الدورة'], ['date', 'تاريخ أحدده']];
        h += sec('trend-up', 'green', 'العائد والمدة', 'اكتب العائد نسبةً، أو اكتب مبلغ أرباح الفرصة كاملة وتُحسب النسبة', lbl('أدخل العائد') + '<div class="wz-ch">' + chip('data-wrm', 'pct', 'بالنسبة ٪', F.rmode === 'pct') + chip('data-wrm', 'amt', 'بمبلغ الأرباح (ر.س)', F.rmode === 'amt') + '</div>'
          + (F.rmode === 'amt' ? '<div class="wz-g2">' + ti('pamt', 'أرباح الفرصة كاملة على المدة', 'trend-up', 'green', 'ر.س') + ti('months', 'المدة', 'hourglass-medium', 'violet', 'بالأشهر', 'numeric') + '</div>'
            : '<div class="wz-ch" data-wk="rate_basis">' + ['month', 'year', 'term'].map(function (b) { return chip('data-wrb', b, RB_L[b], F.rate_basis === b); }).join('') + '</div>'
              + '<div class="wz-g2">' + ti('rate', 'العائد ' + RB_L[F.rate_basis], 'trend-up', 'green', '٪') + ti('months', 'المدة', 'hourglass-medium', 'violet', 'بالأشهر', 'numeric') + '</div>')
          + '<div id="wz-rt">' + rateMsg() + '</div>');
        h += sec('calendar-check', 'blue', 'الصرف ومواعيده', 'من بداية الشراكة تُحسب المدة والمواعيد — مستقلة عن فترة الطرح',
          lbl('دورية الصرف') + '<div class="wz-ch" data-wk="payout_code">' + P.map(function (x) { return chip('data-wpo', x[0], x[1], F.payout_code === x[0]); }).join('') + '</div>'
          + (!isDay() && PAYN(F.payout_code) && nOf(F.months) % PAYN(F.payout_code) ? '<span class="ivs-err">' + ivU('warning', 14) + 'المدة لا تنقسم على دورية الصرف</span>' : '')
          + '<div class="wz-g2">' + dp('start_date', 'تاريخ بداية الشراكة') + (isDay() ? '' : F.pay_rule === 'after' ? ti('pay_after', 'بعد نهاية كل دورة', 'hourglass-medium', 'violet', 'يومًا', 'numeric') : F.pay_rule === 'date' ? dp('first_payout', 'تاريخ أول صرف') : ti('pday', 'يوم الصرف من الشهر', 'calendar-blank', 'blue', '1–28', 'numeric')) + '</div>'
          + (isDay() ? '' : lbl('موعد الصرف') + '<div class="wz-ch">' + RU.map(function (r) { return chip('data-wpr2', r[0], r[1], F.pay_rule === r[0]); }).join('') + '</div>')
          + lbl('الجدول') + '<div id="wz-pm">' + payMsg() + '</div>'); }
      if (s === 3) { var gs = GS(), SC = opts('risk'), a1 = SC.map(function (x) { return x[0]; }).indexOf(F.risk), a2 = SC.map(function (x) { return x[0]; }).indexOf(F.risk_to || F.risk);
        var gc = function (lb) { var g = String(lb).split(' ')[0]; return { 'A+': 'g1', A: 'g2', B: 'g3', C: 'g4', D: 'g5' }[g] || 'g3'; };
        h += sec('shield-check', 'green', fx ? 'درجة التصنيف' : 'فئة المخاطرة', F.rkPick ? 'اختر درجة النهاية' : 'اضغط درجة البداية ثم درجة النهاية',
          '<div class="wz-gr" data-wk="risk">' + SC.map(function (x, i) { var on = a1 >= 0 && i >= a1 && i <= a2; return '<button type="button" class="wz-gb tr-g ' + gc(x[1]) + (on ? ' is-on' : '') + '" data-wrg="' + ivE(x[0]) + '" aria-pressed="' + on + '" title="' + ivE(x[1]) + '"><bdi dir="ltr">' + ivE(String(x[1]).split(' ')[0]) + '</bdi></button>'; }).join('') + '</div>'
          + (a1 >= 0 ? '<small class="par-mut">' + ivE(L('risk', F.risk)) + (a2 > a1 ? ' — إلى ' + ivE(L('risk', F.risk_to)) : '') + '</small>' : ''));
        h += sec('lock-key', 'saffron', 'الضمانات', '', (F.gsAuto ? '<div class="wz-g2">' + rt('lock-key', 'saffron', 'قوة الضمانات — تلقائي', gs ? (GS2() && GS2() !== gs ? 'من ' + L('guar_strength', gs) + ' إلى ' + L('guar_strength', GS2()) : L('guar_strength', gs)) : '—') + '</div><div class="wz-row"><button type="button" class="eg9-btn" data-wgsa="0">' + ivU('pencil-simple', 15) + 'تغيير قوة الضمانات يدويًا</button></div>'
          : lbl('قوة الضمانات — من') + '<div class="wz-ch">' + opts('guar_strength').map(function (x) { return chip('data-wgs', x[0], x[1], F.guar_strength === x[0]); }).join('') + '</div>' + lbl('إلى') + '<div class="wz-ch">' + opts('guar_strength').map(function (x) { return chip('data-wgs2', x[0], x[1], (F.guar_strength_to || F.guar_strength) === x[0]); }).join('') + '</div><div class="wz-row"><button type="button" class="eg9-btn" data-wgsa="1">' + ivU('arrows-clockwise', 15) + 'رجوع للتلقائي</button></div>')
          + lbl('الضمانات المطلوبة') + '<div class="wz-ocg" data-wk="guarantees">' + opts('guarantee').map(function (x) { return oc('data-wg', x[0], x[1], F.guarantees.indexOf(x[0]) >= 0, 'shield-check'); }).join('') + '</div>'); }
      if (s === 4) { var KS = opts('sub_type'), FE = (INV().lists || []).filter(function (x) { return x.list_key === 'fee_item' && x.active !== false && Number(x.value) > 0; }).sort(function (a, b) { return a.sort - b.sort; });
        h += sec('sliders-horizontal', 'violet', 'حدود الشريك', 'عدد الأسهم للشريك الواحد', '<div class="wz-g2">' + ti('min_shares', 'أقل أسهم للشريك', 'arrow-down', 'blue', 'سهم', 'numeric') + (F.whole ? rt('arrow-up', 'green', 'أقصى أسهم', 'الفرصة كاملة') : ti('max_shares', 'أقصى أسهم للشريك', 'arrow-up', 'green', 'سهم', 'numeric')) + '</div>'
          + '<button type="button" class="wz-sw' + (F.whole ? ' is-on' : '') + '" data-wwh="1" aria-pressed="' + !!F.whole + '"><span>يمكن للشريك أخذ الفرصة كاملة</span><i></i></button>');
        var ph = '<div class="wz-ocg" data-wk="partners">' + oc('data-wpt', 'all', 'كل الشركاء', F.partners === null, 'users-three') + oc('data-wpt', 'some', 'شركاء محددون', F.partners !== null, 'user-circle') + '</div>';
        if (F.partners !== null) ph += '<div class="ivs-pf' + (bad('partners') ? ' is-bad' : '') + '"><small>اختر الشركاء من القائمة</small><div class="t2 wz-t2" data-wcb="partners">' + (A.pt ? '' : '<small class="par-mut">جارٍ تحميل الشركاء…</small>') + '</div></div><div class="wz-ch">' + (F.partners || []).map(function (id) { var p = (A.pt || []).filter(function (x) { return x.id === id; })[0]; return '<button type="button" class="ivs-lch is-on" data-wpr="' + id + '">' + ivE(p ? p.full_name || p.tera_id : '…') + ' ×</button>'; }).join('') + '</div>';
        h += sec('users-three', 'blue', 'من يرى الفرصة', '', ph);
        h += sec('receipt', 'saffron', 'الرسوم والباقات', '', (FE.length ? lbl('رسوم المشاركة') + '<div class="wz-ocg">' + oc('data-wfe', 'none', 'بلا رسوم', !F.fee_items.length, 'x-circle') + FE.map(function (x) { return oc('data-wfe', x.code, x.label, F.fee_items.indexOf(x.code) >= 0, 'receipt', '', ocN(x.value) + ' ر.س'); }).join('') + '</div>' : '')
          + lbl('الباقات') + '<div class="wz-ocg">' + oc('data-wpk', 'all', 'كل الباقات المتاحة', F.pkgs === null, 'crown-simple') + oc('data-wpk', 'none', 'بلا باقات', !!F.pkgs && !F.pkgs.length, 'x-circle') + KS.map(function (x) { return oc('data-wpk', x[0], x[1], !!F.pkgs && F.pkgs.indexOf(x[0]) >= 0, 'crown-simple'); }).join('') + '</div>'); }
      if (s === 5) { var W = pubWarn();
        h += sec('seal-check', 'green', 'حالة الفرصة', 'الحفظ من زر «حفظ» في الأسفل', '<div class="ivs-ops is-4">' + opt('data-wst', 'draft', 'مسودة', 'لا يراها أحد', F.status === 'draft', 'note-pencil', 'saffron') + opt('data-wst', 'active', 'طرح الآن', 'تظهر للمشمولين', F.status === 'active', 'storefront', 'green') + opt('data-wst', 'upcoming', 'قادمة', 'تظهر بلا دخول حتى طرحها', F.status === 'upcoming', 'calendar-blank', 'blue') + opt('data-wst', 'past', 'طرح سابق', 'بتاريخه القديم — بلا دخول', F.status === 'past', 'clipboard-text', 'slate') + '</div>'
          + (!TR && (['completed', 'ended', 'closed', 'cancelled'].indexOf(F.status) >= 0 || !isNew) ? '<div class="wz-g0"><small>حالات أخرى للفرصة</small><div class="ivs-ops is-4">' + opt('data-wst', 'completed', OPP_ST.completed[0], 'اكتمل الاكتتاب', F.status === 'completed', 'check-circle', 'green') + opt('data-wst', 'ended', OPP_ST.ended[0], 'انتهت مدتها', F.status === 'ended', 'flag', 'slate') + opt('data-wst', 'closed', OPP_ST.closed[0], 'أُغلقت قبل اكتمالها', F.status === 'closed', 'lock-key', 'saffron') + opt('data-wst', 'cancelled', OPP_ST.cancelled[0], 'أُلغيت', F.status === 'cancelled', 'warning', 'red') + '</div></div>' : '')
          + ((F.status === 'active' || F.status === 'upcoming') && W.length ? '<div class="oc-st is-warn">' + ivT('warning', 'saffron', 'is-s') + '<span><em>تنبيه قبل الطرح — لا يمنع الحفظ</em><b>' + W.map(ivE).join('<br>') + '</b><small>تأكد من التواريخ، وإن أردت المتابعة فاحفظ.</small></span></div>' : ''));
        h += sec('calendar-blank', 'blue', 'فترة الطرح', F.status === 'past' ? 'الطرح السابق يقبل التواريخ القديمة، ويظهر بشارة «طرح سابق»' : '', '<div class="ivs-pg">' + dp('offer_from', 'بداية الطرح') + dp('offer_to', 'نهاية الطرح') + '</div>');
        var TT = (function () { var S0 = (INV().items || []).filter(function (x) { return x.grp === 'guide' && x.kind === 'section' && x.active && (x.locs || []).indexOf('join') >= 0; }).sort(function (a, c) { return a.sort - c.sort; }); if (!S0.length) return '';
            return '<div class="oc-hd2">' + ivU('clipboard-text', 15) + 'الشروط والأحكام في هذه الفرصة — اضغط القسم لإخفائه أو إظهاره</div><div class="wz-terms">' + S0.map(function (x, i) { var on = F.terms_hide.indexOf(x.id) < 0; return '<button type="button" class="wz-tc' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-wth="' + ivE(x.id) + '">' + ivT(on ? 'check-circle' : 'x-circle', on ? 'teal' : 'slate', 'is-s') + '<span><b>' + (i + 1) + '. ' + ivE(x.title) + '</b><small>' + (on ? 'يظهر للشريك' : 'مخفي في هذه الفرصة') + '</small></span></button>'; }).join('') + '</div>'; })(); if (TT) h += sec('clipboard-text', 'teal', 'الشروط والأحكام في هذه الفرصة', 'اضغط القسم لإخفائه أو إظهاره', TT.replace(/^<div class="oc-hd2">[\s\S]*?<\/div>/, '')); }
      return h; };
    var stepsBar = function () { return '<div class="ivs-wz" role="tablist" aria-label="خطوات الفرصة">' + WZ.map(function (x, i) { var st = i === F.step ? ' is-on' : i < F.step ? ' is-ok' : '', er = F.err && F.err[0] === i; return '<button type="button" role="tab" aria-selected="' + (i === F.step) + '" class="ivs-wzs' + st + (er ? ' is-bad' : '') + '" data-wsx="' + i + '">' + ivT(er ? 'warning' : i < F.step ? 'check-circle' : x[1], er ? 'red' : i === F.step ? 'violet' : i < F.step ? 'green' : 'slate', 'is-s') + '<small>' + x[0] + '</small></button>'; }).join('') + '</div>'; };
    var root = el('div', { class: 'ivs ivs-wzr' }), pv = el('div');
    var mount = function () { if (!K) return;
      root.querySelectorAll('[data-wdp]').forEach(function (n) { var k = n.dataset.wdp; n.appendChild(K.datePick({ value: F[k], title: k === 'start_date' ? 'تاريخ بداية الشراكة' : k === 'first_payout' ? 'تاريخ أول صرف' : k === 'offer_from' ? 'بداية الطرح' : 'نهاية الطرح', min: k === 'offer_to' && F.offer_from ? F.offer_from : null, onChange: function (v) { F[k] = v; if (F.err && F.err[2] === k) F.err = null; paint(); } })); });
      var pc = root.querySelector('[data-wcb="partners"]'); if (pc && A.pt) pc.appendChild(K.DS.select({ multi: true, value: F.partners || [], title: 'اختر الشركاء', options: A.pt.map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }),
        summary: function (m) { return m.length ? 'تم اختيار ' + m.length + (m.length === 1 ? ' شريك' : ' شركاء') : 'اختر'; }, onChange: function (v) { F.partners = v; if (F.err && F.err[2] === 'partners') F.err = null; paint(); } })); };
    var trCalc = function () { var ev = PAYN(o.payout_code) || 1, sd = F.start_date, pd = Number(o.payout_day) || (o.first_payout ? Number(String(o.first_payout).slice(8, 10)) : 0); if (!sd) return null;
      if (F.tmode === 'own') { var mo = Math.floor(nOf(F.months)); if (!(mo > 0)) return null; var due = ocAdd(sd, ev), fp = pd ? due.slice(0, 8) + (pd < 10 ? '0' : '') + pd : due; if (fp < due) fp = ocAdd(fp, 1); return { start: sd, end: ocAdd(sd, mo), first: fp, n: Math.floor(mo / ev), mo: mo, bad: mo % ev ? 'المدة لا تنقسم على دورية الصرف.' : '' }; }
      if (!o.first_payout || !(Number(o.months) > 0)) return { bad: 'مواعيد الطرح الأول غير مكتملة — اختر «مدة خاصة».' };
      var last = ocAdd(o.first_payout, (Math.floor(o.months / ev) - 1) * ev), f2 = o.first_payout, lim = ocAdd(sd, ev), g = 0; while (f2 < lim && g++ < 400) f2 = ocAdd(f2, ev); if (f2 > last) return { bad: 'انتهت مواعيد صرف الطرح الأول بعد هذه البداية — اختر «مدة خاصة».' };
      var k = ((+last.slice(0, 4) - +f2.slice(0, 4)) * 12 + (+last.slice(5, 7) - +f2.slice(5, 7))) / ev + 1; return { start: sd, end: o.start_date ? ocAdd(o.start_date, Number(o.months)) : last, first: f2, n: k, mo: k * ev }; };
    var trDates = function () { var C = trCalc(), tl = function (g, t, v, tn) { return '<div class="wz-trc">' + ivT(g, tn, 'is-s') + '<span><small>' + t + '</small><b>' + v + '</b></span></div>'; };
      var res = !F.start_date ? '<div class="oc-st is-info">' + ivT('calendar-blank', 'blue', 'is-s') + '<span><em>بداية المشاركة</em><b>اختر تاريخ بداية المشاركة لتُحسب النهاية وأول صرف</b></span></div>'
        : C && C.bad ? '<div class="oc-st is-warn">' + ivT('warning', 'saffron', 'is-s') + '<span><em>انتبه</em><b>' + C.bad + '</b></span></div>'
        : C ? '<div class="wz-trg">' + tl('flag', 'البداية', ocD(C.start), 'teal') + tl('seal-check', 'النهاية', ocD(C.end), 'violet') + tl('calendar-check', 'أول صرف', ocD(C.first), 'green') + tl('list-numbers', 'الدفعات', ocCnt(C.n, 'دفعة واحدة', 'دفعتان', 'دفعات', 'دفعة') + ' · ' + ocCnt(C.mo, 'شهر واحد', 'شهران', 'أشهر', 'شهرًا'), 'saffron') + '</div>'
          + (F.offer_to && F.start_date < F.offer_to ? '<div class="oc-st is-warn">' + ivT('warning', 'saffron', 'is-s') + '<span><em>انتبه</em><b>بداية المشاركة قبل نهاية فترة الطرح (' + ocD(F.offer_to) + ')</b><small>عدّل البداية أو فترة الطرح في الخطوة الأخيرة.</small></span></div>' : '') : '';
      var rt = o.rate != null ? n2(o.rate) + '٪ ' + (o.rate_basis === 'month' ? 'شهريًا' : o.rate_basis === 'year' ? 'سنويًا' : 'على المدة') : o.rate_total != null ? n2(o.rate_total) + '٪ على المدة' : '—', po = (opts('payout').filter(function (x) { return x[0] === o.payout_code; })[0] || [0, o.payout_code || '—'])[1];
      return sec('calendar-blank', 'violet', 'مواعيد هذا الطرح', 'تختار بداية المشاركة، وتُحسب النهاية وأول صرف تلقائيًا', '<div class="ivs-ops">' + opt('data-ttm', 'follow', 'تنتهي مع الطرح الأول', 'يُصرف في مواعيد الطرح الأول وينتهي معه', F.tmode === 'follow', 'arrows-clockwise', 'teal') + opt('data-ttm', 'own', 'مدة خاصة', 'تحدد المدة بالأشهر', F.tmode === 'own', 'hourglass-medium', 'violet') + '</div>'
          + '<div class="wz-g2">' + dp('start_date', 'تاريخ بداية المشاركة') + (F.tmode === 'own' ? ti('months', 'المدة', 'hourglass-medium', 'violet', 'بالأشهر', 'numeric') : '') + '</div>' + res)
        + sec('trend-up', 'green', 'العائد والصرف — من الطرح الأول', 'لا يتغيّر في الطرح الإضافي', '<div class="wz-trg">' + tl('trend-up', 'العائد', rt, 'green') + tl('calendar-check', 'دورية الصرف', ivE(po), 'teal') + tl('calendar-blank', 'يوم الصرف', o.payout_day ? 'يوم ' + o.payout_day : '—', 'blue') + tl('tag', 'قيمة السهم', n2(o.share_price) + ' ر.س', 'saffron') + '</div>'); };
    var trOk = function (n) { var dd = n.dataset, w = n.closest('[data-wdp]'); if (dd.ttm || dd.wf === 'total') return true; if (dd.wst) return dd.wst === 'draft' || dd.wst === 'active';
      if (w) { var k = w.dataset.wdp; return k === 'offer_from' || k === 'offer_to' || k === 'start_date'; } if (dd.wf === 'months') return F.tmode === 'own'; return false; };
    var trLock = function () { if (!TR) return; root.querySelectorAll('.ivs-wzp button, .ivs-wzp input, .ivs-wzp textarea, .ivs-wzp select').forEach(function (n) { if (!trOk(n)) { n.disabled = true; n.classList.add('wz-lk'); } }); };
    var paint = function () { root.innerHTML = stepsBar() + '<div class="ivs-wzp">' + pane() + '</div>'; mount(); trLock(); pvPaint(); nav(); };
    var pvPaint = function () { /* v1853: لا معاينة مكررة تحت الخطوات — «معاينة كاملة» في الأسفل */ };
    var partial = function () { var a = root.querySelector('#wz-spl'), b = root.querySelector('#wz-cm'), r = root.querySelector('#wz-rt'); if (a) a.innerHTML = splits(); if (b) b.innerHTML = calcMsg(); if (r) r.innerHTML = rateMsg(); var pm = root.querySelector('#wz-pm'); if (pm) pm.innerHTML = payMsg(); var t = root.querySelector('[data-wf="title"]'); if (t && !F.tEd && document.activeElement !== t) t.value = mkName(); pvPaint(); };
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.closest('.t2-cb, .t2-dpw')) return; var d = b.dataset;
      if (d.wsx) F.step = +d.wsx; else if (d.wty) { F.opp_type = d.wty; F.tpl = ''; if (isNew) F.rate_basis = d.wty === 'partnership' ? 'term' : 'month'; } else if (d.wtp) { F.tpl = d.wtp; F.tEd = false; } else if (d.wauto) F.tEd = false;
      else if (d.wsp) F.share_price = d.wsp; else if (d.wrb) F.rate_basis = d.wrb; else if (d.wrm) { F.rmode = d.wrm; if (d.wrm === 'amt') { var R9 = ocR({ rate: nOf(F.rate), rate_basis: F.rate_basis, months: nOf(F.months) }); F.pamt = !blank(F.rate) && nOf(F.total) > 0 ? String(Math.round(nOf(F.total) * R9.tot) / 100) : ''; } } else if (d.wpo) F.payout_code = d.wpo; else if (d.wrk) { F.risk = d.wrk; if (!F.risk_to || RSORT(F.risk_to) < RSORT(d.wrk)) F.risk_to = d.wrk; } else if (d.wrt) { F.risk_to = d.wrt; if (!F.risk || RSORT(F.risk) > RSORT(d.wrt)) F.risk = d.wrt; } else if (d.wgsa) { F.gsAuto = d.wgsa === '1'; if (!F.gsAuto) { F.guar_strength = autoS(); F.guar_strength_to = autoS2(); } } else if (d.wgs) F.guar_strength = d.wgs; else if (d.wgs2) F.guar_strength_to = d.wgs2; else if (d.wth) { var ti = F.terms_hide.indexOf(d.wth); if (ti >= 0) F.terms_hide.splice(ti, 1); else F.terms_hide.push(d.wth); }
      else if (d.wfe) { if (d.wfe === 'none') F.fee_items = []; else { var fe = F.fee_items.indexOf(d.wfe); if (fe >= 0) F.fee_items.splice(fe, 1); else F.fee_items.push(d.wfe); } }
      else if (d.wg) { var i = F.guarantees.indexOf(d.wg); if (i >= 0) F.guarantees.splice(i, 1); else F.guarantees.push(d.wg); }
      else if (d.wwh) F.whole = !F.whole; else if (d.wpt) { F.partners = d.wpt === 'all' ? null : (F.partners || []); if (d.wpt === 'some' && !A.pt) partners().then(paint); }
      else if (d.wpr) F.partners = (F.partners || []).filter(function (x) { return x !== d.wpr; });
      else if (d.wpk) { if (d.wpk === 'all') F.pkgs = null; else if (d.wpk === 'none') F.pkgs = []; else { var L0 = F.pkgs || [], on = L0.indexOf(d.wpk) >= 0; F.pkgs = on ? L0.filter(function (x) { return x !== d.wpk; }) : L0.concat([d.wpk]); } }
      else if (d.ttm) F.tmode = d.ttm; else if (d.wst) F.status = d.wst; else if (d.wpr2) F.pay_rule = d.wpr2; else if (d.wrg) { if (!F.rkPick) { F.risk = F.risk_to = d.wrg; F.rkPick = true; } else { if (RSORT(d.wrg) < RSORT(F.risk)) { F.risk_to = F.risk; F.risk = d.wrg; } else F.risk_to = d.wrg; F.rkPick = false; } } else if (d.wcs) { F.client_contract_id = d.wcs; F.cc_no = d.wcn; } else return;
      if (F.err && !d.wsx) F.err = null; paint(); });
    root.addEventListener('input', function (e) { var t = e.target, d = t.dataset;
      if (d.wf) { F[d.wf] = t.value; if (d.wf === 'title') F.tEd = true; if (d.wf === 'pamt' || (d.wf === 'total' && F.rmode === 'amt')) { F.rate_basis = 'term'; F.rate = amtRate(); } if (F.err && F.err[2] === d.wf) { F.err = null; var w = t.closest('.is-bad'); if (w) { w.classList.remove('is-bad'); var m = w.querySelector('.wz-em'); if (m) m.remove(); } } partial(); }
      else if (d.wcc) { F.cc_no = t.value; F.client_contract_id = ''; clearTimeout(root.__c); root.__c = setTimeout(function () { var box = root.querySelector('#wz-cc'); if (!box) return; if (t.value.trim().length < 3) { box.innerHTML = '<small class="par-mut">اكتب 3 أحرف على الأقل</small>'; return; }
        rpc('admin_par_client_contracts', { p_q: t.value }).then(function (j) { box.innerHTML = (j.rows || []).map(function (c) { return '<button type="button" class="ivs-lch" data-wcs="' + c.id + '" data-wcn="' + ivE(c.contract_no) + '"><bdi dir="ltr">' + ivE(c.contract_no) + '</bdi> · ' + n2(c.total) + '</button>'; }).join('') || '<small class="par-mut">لا نتائج</small>'; }, function () { /* */ }); }, 300); } });
    root.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.wf && ['title', 'total', 'share_price', 'rate'].indexOf(e.target.dataset.wf) < 0) paint(); });
    var prev = btn('السابق', { ic: 'caret-right', on: function () { if (F.step > 0) { F.step--; paint(); } } });
    var next = btn('التالي', { ic: 'caret-left', on: function () { if (F.step < WZ.length - 1) { F.step++; paint(); } } });
    var sv = btn('حفظ', { cls: 'is-pri', ic: 'check', on: function () { if (TR) trSave(); else saveIt(); } }); /* v1851: الحفظ في الأسفل مع التالي والسابق — من أي خطوة */
    var full = btn('معاينة كاملة', { ic: 'storefront', on: function () { jrnPv(oppObj()); } });
    var nav = function () { prev.disabled = F.step === 0; next.disabled = F.step === WZ.length - 1; sv.lastChild.textContent = F.status === 'draft' ? 'حفظ مسودة' : 'حفظ'; };
    var miss = function () { var n = shares(), fx = F.opp_type === 'extended', ev = PAYN(F.payout_code), day = isDay(), title = F.tEd ? F.title : mkName();
      if (blank(title) || title.indexOf('…') >= 0) return [0, 'اكتب اسم الفرصة، أو أكمل العائد ونوعه في الخطوة 3 ليكتمل الاسم التلقائي.', 'title'];
      if (!(nOf(F.total) > 0)) return [1, 'اكتب إجمالي قيمة الفرصة.', 'total']; if (!(nOf(F.share_price) > 0) || !n) return [1, 'اكتب قيمة السهم أو اختر تقسيمًا.', 'share_price']; if (nOf(F.total) % nOf(F.share_price)) return [1, 'الإجمالي لا ينقسم على قيمة السهم.', 'share_price'];
      if (fx && blank(F.rate)) return [2, 'اكتب نسبة العائد.', 'rate']; if (fx && !(nOf(F.months) > 0)) return [2, 'اكتب المدة بالأشهر.', 'months']; if (fx && !F.payout_code) return [2, 'اختر دورية الصرف.', 'payout_code'];
      if (!day && ev && nOf(F.months) % ev) return [2, 'المدة لا تنقسم على دورية الصرف.', 'payout_code']; if (fx && !F.start_date && F.status !== 'draft') return [2, 'اختر تاريخ بداية الشراكة.', 'start_date'];
      if (fx && !day && F.pay_rule === 'day' && F.status !== 'draft' && !(payDay() >= 1 && payDay() <= 28)) return [2, 'اكتب يوم الصرف من 1 إلى 28.', 'pday']; if (F.pay_rule === 'day' && payDay() > 28) return [2, 'يوم الصرف من 1 إلى 28.', 'pday'];
      if (fx && !day && F.pay_rule === 'after' && !(Math.floor(nOf(F.pay_after)) >= 0 && nOf(F.pay_after) <= 90 && !blank(F.pay_after))) return [2, 'اكتب عدد الأيام من 0 إلى 90.', 'pay_after'];
      if (fx && !day && F.pay_rule === 'date' && F.status !== 'draft' && !F.first_payout) return [2, 'اختر تاريخ أول صرف.', 'first_payout'];
      if (fx && !day && F.pay_rule === 'date' && F.first_payout && F.start_date && F.first_payout <= F.start_date) return [2, 'تاريخ أول صرف يكون بعد بداية الشراكة.', 'first_payout'];
      if (F.start_date && F.offer_to && F.start_date < F.offer_to) return [2, 'تاريخ بداية الشراكة يكون في يوم نهاية الطرح أو بعده.', 'start_date'];
      if (!F.whole && nOf(F.min_shares) && nOf(F.max_shares) && nOf(F.min_shares) > nOf(F.max_shares)) return [4, 'أقل الأسهم أكبر من أقصاها.', 'min_shares'];
      if (F.partners !== null && !F.partners.length) return [4, 'اختر الشركاء المشمولين أو «كل الشركاء».', 'partners'];
      if (F.offer_from && F.offer_to && F.offer_to < F.offer_from) return [5, 'نهاية الطرح قبل بدايته.', 'offer_to']; return null; };
    var saveIt = function () { var m = miss(); if (m) { F.err = m; F.step = m[0]; paint(); d.msg('الخطوة ' + (m[0] + 1) + ' «' + WZ[m[0]][0] + '»: ' + m[1]); var b0 = root.querySelector('.is-bad'); if (b0) b0.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } F.err = null; d.msg('');
      /* v1851: بعد الحفظ — قالب الاسم والاسم التلقائي وطريقة الصرف (admin_par_opp_meta) */
      var T0 = tpls(), meta = { name_tpl: F.tpl || (T0[0] && T0[0].id) || null, title_auto: !F.tEd, pay_rule: isDay() ? 'day' : F.pay_rule, pay_after: F.pay_rule === 'after' ? Math.floor(nOf(F.pay_after)) : null };
      act(sv, d, async function () { var r = await saveRpc(); await rpc('admin_par_opp_meta', { p_id: r.id || o.id, p: meta }); return r; }, done); };
    var trSave = function () { var n = shares(), bad = function (st, m) { F.step = st; paint(); d.msg('الخطوة ' + (st + 1) + ' «' + WZ[st][0] + '»: ' + m); };
      if (!(n >= 1) || nOf(F.total) % nOf(F.share_price)) return bad(1, 'اكتب إجمالي الطرح من مضاعفات قيمة السهم (' + n2(F.share_price) + ' ر.س).');
      if (!F.offer_from || !F.offer_to) return bad(5, 'اختر فترة الطرح.'); if (F.offer_to < F.offer_from) return bad(5, 'نهاية الطرح قبل بدايته.');
      if (!F.start_date) return bad(2, 'اختر تاريخ بداية المشاركة.'); if (F.start_date < F.offer_to) return bad(2, 'بداية المشاركة في يوم نهاية الطرح أو بعده.'); var C9 = trCalc(); if (C9 && C9.bad) return bad(2, C9.bad); if (F.tmode === 'own' && !(nOf(F.months) >= 1)) return bad(2, 'اكتب المدة بالأشهر.');
      d.msg(''); act(sv, d, function () { return rpc('admin_par_tranche_save', { p: { id: TT0 ? TT0.id : null, opp_id: o.id, shares: n, offer_from: F.offer_from, offer_to: F.offer_to, date_mode: F.tmode, start_date: F.start_date, months: F.tmode === 'own' ? Math.floor(nOf(F.months)) : null, status: F.status === 'active' ? 'active' : 'draft' } })
        .then(function (r) { pop(true, (TT0 ? 'عُدّل الطرح ' : 'أُنشئ الطرح ') + r.no, ['أول صرف ' + ocD(r.first_payout) + ' · المدة ' + ocCnt(r.months, 'شهر واحد', 'شهران', 'أشهر', 'شهرًا')]); return r; }); }, done); };
    var saveRpc = function () { return rpc('admin_par_opp_save', { p: { id: o.id || null, title: (F.tEd ? F.title : mkName()).trim(), opp_type: F.opp_type, client_contract_id: F.opp_type === 'partnership' ? F.client_contract_id || null : null,
        offer_from: F.offer_from || null, offer_to: F.offer_to || null, shares: shares(), share_price: nOf(F.share_price), rate: blank(F.rate) ? null : nOf(F.rate), rate_basis: F.rate_basis, months: nOf(F.months) || null, payout_code: F.payout_code || null,
        payout_day: pdOut(), first_payout: fpOf() || null, start_date: F.start_date || null, guarantees: F.guarantees, guar_strength: GS() || null, guar_strength_to: GS2() || null, terms_hide: F.terms_hide, fee_items: F.fee_items, risk: F.risk || null, risk_to: F.risk_to || F.risk || null, pkgs: F.pkgs, partners: F.partners,
        min_shares: blank(F.min_shares) ? null : nOf(F.min_shares), max_shares: F.whole || blank(F.max_shares) ? null : nOf(F.max_shares), status: F.status } }); };
    var d = drawer({ t: TR ? (TT0 ? 'تعديل الطرح ' + TNO + ' — ' : 'طرح إضافي ' + TNO + ' — ') + (o.opp_no || '') : isNew ? 'فرصة جديدة' : 'تعديل الفرصة ' + o.opp_no, sub: TR ? 'نفس نموذج الفرصة وبياناتها — الطرح ' + TNO : isNew ? 'ست خطوات — والبطاقة تتحدّث معك' : '', g: 'storefront', tone: 'violet', wide: true, body: [root], foot: [full, prev, next, sv] });
    if (!IVR.inv) rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; paint(); }, function () { /* القوالب اختيارية */ });
    if (o.partners && !A.pt) partners().then(paint);
    paint(); holLoad(pvPaint);
  };
  /* v1829: «معاينة كاملة» — رحلة الشريك كما ستظهر له: البطاقة ثم التفاصيل ثم طلب الدخول (الباقة والرسوم والجدول والدفع والشروط والإقرار) — للعرض فقط */
  /* v1839: «كما يراها الشريك» تبويب داخل صفحة الفرصة بدل زر «معاينة كاملة» — مسار الانضمام نفسه، والرصيد مثال للعرض فقط */
  var pvFlow = function (o) { if (o.cap_from == null && IVR.inv) { var cv0 = function (id) { var x = (IVR.inv.items || []).filter(function (y) { return y.id === id && y.active; })[0]; return x ? x.value : null; }; o = Object.assign({}, o, { cap_from: cv0('freq.cap_from'), cap_to: cv0('freq.cap_to') }); }
    var n = Number(o.shares) || 0, J = { shares: String(Math.min(n || 1, Number(o.min_shares) > 1 ? Number(o.min_shares) : n >= 20 ? 10 : Math.max(1, Math.ceil(n / 2)))) };
    o = oppView(o); return el('div', { class: 'par-pvw' }, [el('div', { class: 'oc-st is-info' }, [tile('storefront', 'teal'), el('span', {}, [el('em', { text: 'للعرض فقط' }), el('b', { text: 'مسار الانضمام كما يراه الشريك' }), el('small', { text: 'رصيد المحفظة مثال 2,000 ر.س — لا يُرسل ولا يُحفظ شيء' })])]), joinFlow(o, { preview: true, J: J, bal: function () { return 2000; } })]); };
  var jrnPv = function (o) { /* v1831: «معاينة كاملة» = مسار الانضمام نفسه الذي يراه الشريك — رصيد المحفظة مثال للعرض فقط */
    if (o.cap_from == null && IVR.inv) { var cv = function (id) { var x = (IVR.inv.items || []).filter(function (y) { return y.id === id && y.active; })[0]; return x ? x.value : null; }; o = Object.assign({}, o, { cap_from: cv('freq.cap_from'), cap_to: cv('freq.cap_to') }); }
    var mo = Number(o.months) || 0, n = Number(o.shares) || 0, J = { shares: String(Math.min(n || 1, Number(o.min_shares) > 1 ? Number(o.min_shares) : n >= 20 ? 10 : Math.max(1, Math.ceil(n / 2)))) }; void mo;
    var ov = el('div', { class: 'par-ov oc-ov', onclick: function (e) { if (e.target === ov) ov.remove(); } }, [el('aside', { class: 'par-dr is-wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'معاينة كاملة' }, [
      el('div', { class: 'par-dr-h' }, [tile('storefront', 'teal'), el('div', {}, [el('b', { text: 'معاينة كاملة — مسار الانضمام كما يراه الشريك' }), el('small', { text: 'للعرض فقط · رصيد المحفظة مثال 2,000 ر.س' })]), el('button', { type: 'button', class: 'par-x', 'aria-label': 'إغلاق', onclick: function () { ov.remove(); } }, [ui('x', 18)])]),
      el('div', { class: 'par-dr-b' }, [joinFlow(oppView(o), { preview: true, J: J, bal: function () { return 2000; } })])])]);
    document.body.appendChild(ov); };
  /* v1847: «المشاركات» بطاقات بكامل التفاصيل — الشريك والأسهم والمبلغ والدفع والتوقيع والتجديد والإنهاء المبكر */
  var ctrCards = function (R, onOpen) { if (!R.length) return empty('لا مشاركات في الفرصة', 'تظهر هنا طلبات الانضمام والمشاركات.', 'handshake');
    var g = el('div', { class: 'ivs pc-grid' }); g.innerHTML = R.map(function (c) { var st = CT_ST[c.status] || [c.status, 'slate'], sn = c.snap || {}, pm = IV_PAY.filter(function (p) { return p[0] === sn.pay; })[0], sg = c.sign || null, ex = c.exit, es = ex && EX_ST[ex.status];
      var chips = [pm ? ivU(pm[1], 13) + ivE(pm[3]) : '', sg ? ivU('seal-check', 13) + 'وُقّع ' + (sg.method === 'draw' ? 'رسمًا' : sg.method === 'upload' ? 'بصورة' : 'بالاسم') + (sg.email_at && sg.wa_at ? ' · البريد والواتساب' : '') : '', sn.pledge ? ivU('check-circle', 13) + 'أقرّ بالشروط' : '', sn.tranche ? ivU('stack', 13) + 'الطرح ' + sn.tranche.no : '', c.renew_choice ? ivU('arrows-clockwise', 13) + (c.renew_choice === 'renew' ? 'اختار التجديد' : 'لا يجدد') : '', es ? ivU('flag', 13) + 'إنهاء مبكر: ' + es[0] : ''].filter(Boolean);
      return '<button type="button" class="pc-card" data-pc="' + c.id + '"><span class="pc-h">' + ivT('user-circle', 'violet', 'is-s') + '<span class="pc-n"><b>' + ivE((c.partner && c.partner.full_name) || '—') + '</b><small><bdi dir="ltr">' + ivE(c.req_no || '') + '</bdi>' + (c.partner && c.partner.tera_id ? ' · <bdi dir="ltr">' + ivE(c.partner.tera_id) + '</bdi>' : '') + '</small></span><span class="ivs-bd is-' + (st[1] === 'green' ? 'g' : st[1] === 'saffron' ? 's' : st[1] === 'red' ? 'n' : 'b') + '">' + st[0] + '</span></span>'
        + '<span class="oc-g is-3">' + ocT('stack', 'teal', 'الأسهم', ocN(c.shares)) + ocT('wallet', 'saffron', 'المبلغ', ocN(c.amount), 'ر.س') + ocT('calendar-blank', 'blue', 'الطلب', ocD(String(c.created_at || '').slice(0, 10)) || '—') + '</span>'
        + (chips.length ? '<span class="pc-ch">' + chips.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span>' : '') + '<span class="pc-go">فتح المشاركة' + ivU('caret-left', 14) + '</span></button>'; }).join('');
    g.addEventListener('click', function (e) { var b = e.target.closest('[data-pc]'); if (!b) return; var c = R.filter(function (x) { return x.id === b.dataset.pc; })[0]; if (c) onOpen(c); }); return g; };
  /* v1847: «سجل الإجراءات» لكل فرصة — من سجل النظام: الفرصة وطروحها ومشاركاتها */
  var LG_STEP = { requested: 'طلب الشريك إنهاء الشراكة', offered: 'عُرضت الغرامات والرسوم', accepted: 'وافق الشريك على الإنهاء', declined: 'رفض الشريك العرض', rejected: 'رُفض طلب الإنهاء', cancelled: 'سحب الشريك طلب الإنهاء', settled: 'تمت تسوية الإنهاء' };
  var lgText = function (r) { var dt = r.details || {}, t = r.label;
    if (r.key === 'partner.contract.status') t = dt.by === 'partner' && dt.to === 'cancelled' ? 'ألغى الشريك طلب الانضمام' : 'تغيّرت حالة المشاركة' + (dt.to ? ' إلى «' + ((CT_ST[dt.to] || [dt.to])[0]) + '»' : '');
    else if (r.key === 'partner.contract.exit') t = LG_STEP[dt.step] || t; else if (r.key === 'partner.contract.renewal') t = (dt.by === 'admin' ? 'قرّر المشرف ' : 'اختار الشريك ') + (dt.choice === 'renew' ? 'التجديد' : 'عدم التجديد');
    else if (r.entity_type === 'partner_tranche') t = dt.to ? 'تغيّرت حالة الطرح ' + (dt.no || '') + ' إلى «' + ((TR_ST[dt.to] || [dt.to])[0]) + '»' : 'حُفظ الطرح ' + (dt.no || '');
    return t + (dt.req_no ? ' · ' + dt.req_no : ''); };
  var lgAt = function (t) { var x = new Date(t); if (isNaN(x)) return ''; var p = function (n) { return (n < 10 ? '0' : '') + n; }, r = new Date(x.getTime() + 3 * 36e5); return ocD(r.getUTCFullYear() + '-' + p(r.getUTCMonth() + 1) + '-' + p(r.getUTCDate())) + ' · ' + p(r.getUTCHours()) + ':' + p(r.getUTCMinutes()); };
  var oppLog = function (o, S, k) { if (!S.lg || S.lg.id !== o.id) { if (!S.lgQ) { S.lgQ = 1; rpc('admin_par_opp_log', { p_id: o.id }).then(function (j) { S.lgQ = 0; S.lg = { id: o.id, rows: j.rows || [] }; draw(k); }, function (e) { S.lgQ = 0; P[k].err = e.message; draw(k); }); } return [note('جارٍ التحميل…')]; }
    var R = S.lg.rows; if (!R.length) return [empty('لا إجراءات بعد', 'يظهر هنا كل ما يحدث في الفرصة ومشاركاتها.', 'list-checks')];
    var g = el('div', { class: 'ivs lg-list' }); g.innerHTML = R.map(function (r) { return '<div class="lg-row"><span class="lg-dot"></span><span class="lg-m"><b>' + ivE(lgText(r)) + '</b><small>' + ivE(r.actor || 'النظام') + ' · ' + lgAt(r.at) + '</small></span></div>'; }).join(''); return [g]; };
  /* v1846: «الطروحات» — الطرح الأول ثم الطروحات الإضافية، وإنشاء طرح إضافي (مواعيد خاصة أو لحاق بالطرح الأول) */
  var TR_ST = { draft: ['مسودة', 'is-s'], active: ['مطروح الآن', 'is-g'], closed: ['مغلق', ''] };
  var trForm = function (o, t, done) { return oppForm(o, o.opp_type, done, { t: t }); };
  var trForm0 = function (o, t, done) { var K3 = kit(), F = { shares: t ? String(t.shares) : '', from: t ? t.offer_from : '', to: t ? t.offer_to : '', mode: t ? t.date_mode : 'follow', start: t && t.date_mode === 'own' ? t.start_date : '', months: t ? String(t.months || o.months) : String(o.months || ''), st: t ? t.status : 'draft' };
    var box = el('div', { class: 'ivs' }), pane = function () { box.innerHTML = '<div class="ivs-pg"><label class="ivs-pf"><small>عدد الأسهم الجديدة</small><input class="ivs-in" data-tf="shares" lang="en" dir="ltr" inputmode="numeric" value="' + ivE(F.shares) + '"></label></div>'
        + '<div class="oc-hd2">' + ivU('calendar-blank', 15) + 'فترة الطرح</div><div class="wz-dates"><div class="ivs-pf"><small>بداية الطرح</small><div class="t2 wz-t2" data-tdp="from"></div></div><div class="ivs-pf"><small>نهاية الطرح</small><div class="t2 wz-t2" data-tdp="to"></div></div></div>'
        + '<div class="oc-hd2">' + ivU('calendar-check', 15) + 'مواعيد صرف الأرباح لهذا الطرح</div><div class="ivs-ops">'
        + [['follow', 'لحاق بالطرح الأول', 'يُصرف مع الطرح الأول وينتهي معه بمدة أقصر', 'arrows-clockwise', 'teal'], ['own', 'مواعيد خاصة', 'بداية جديدة ومدة كاملة', 'flag', 'violet']].map(function (m) { return '<button type="button" class="ivs-op' + (F.mode === m[0] ? ' is-on' : '') + '" data-tm="' + m[0] + '">' + ivT(m[3], m[4], 'is-s') + '<span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></button>'; }).join('') + '</div>'
        + (F.mode === 'own' ? '<div class="wz-dates"><div class="ivs-pf"><small>تاريخ بداية الشراكة</small><div class="t2 wz-t2" data-tdp="start"></div></div><label class="ivs-pf"><small>المدة بالأشهر</small><input class="ivs-in" data-tf="months" lang="en" dir="ltr" inputmode="numeric" value="' + ivE(F.months) + '"></label></div>' : '<small class="par-mut">يُحسب أول صرف تلقائيًا: أول موعد صرف للطرح الأول بعد دورة كاملة من نهاية الطرح، وتنتهي المدة مع آخر صرف للطرح الأول.</small>')
        + '<div class="oc-hd2">' + ivU('storefront', 15) + 'الحالة</div><div class="ivs-lc is-b">' + [['draft', 'مسودة'], ['active', 'طرح الآن']].map(function (x) { return '<button type="button" class="ivs-lch' + (F.st === x[0] ? ' is-on' : '') + '" data-tst="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      box.querySelectorAll('[data-tdp]').forEach(function (n) { var key = n.dataset.tdp; n.appendChild(K3.datePick({ value: F[key], title: key === 'from' ? 'بداية الطرح' : key === 'to' ? 'نهاية الطرح' : 'تاريخ بداية الشراكة', min: key === 'to' && F.from ? F.from : key === 'start' && F.to ? F.to : null, onChange: function (v) { F[key] = v; } })); }); };
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.closest('.t2-dpw')) return; if (b.dataset.tm) { F.mode = b.dataset.tm; pane(); } else if (b.dataset.tst) { F.st = b.dataset.tst; pane(); } });
    box.addEventListener('input', function (e) { if (e.target.dataset.tf) F[e.target.dataset.tf] = e.target.value; });
    var sv = btn('حفظ الطرح', { cls: 'is-pri', ic: 'check', on: function () { var n = Math.floor(nOf(F.shares)); if (!(n >= 1)) return dr.msg('اكتب عدد الأسهم الجديدة.'); if (!F.from || !F.to) return dr.msg('اختر فترة الطرح.'); if (F.to < F.from) return dr.msg('نهاية الطرح قبل بدايته.');
      if (F.mode === 'own' && !F.start) return dr.msg('اختر تاريخ بداية الشراكة.'); if (F.mode === 'own' && F.start < F.to) return dr.msg('بداية الشراكة في يوم نهاية الطرح أو بعده.');
      act(sv, dr, function () { return rpc('admin_par_tranche_save', { p: { id: t ? t.id : null, opp_id: o.id, shares: n, offer_from: F.from, offer_to: F.to, date_mode: F.mode, start_date: F.mode === 'own' ? F.start : null, months: F.mode === 'own' ? Math.floor(nOf(F.months)) || null : null, status: F.st } }).then(function (r) { pop(true, (t ? 'عُدّل الطرح ' : 'أُنشئ الطرح ') + r.no, ['أول صرف ' + ocD(r.first_payout) + ' · المدة ' + ocCnt(r.months, 'شهر واحد', 'شهران', 'أشهر', 'شهرًا')]); return r; }); }, done); } });
    var dr = drawer({ t: t ? 'تعديل الطرح ' + t.no : 'طرح إضافي — ' + (o.opp_no || ''), sub: 'العائد والشروط والضمانات وقيمة السهم من الفرصة نفسها', g: 'stack', tone: 'violet', wide: true, body: [box], foot: [sv] }); pane(); };
  var trTab = function (o, d, S, k) { var T0 = o.tranches || [], can = d.can_manage, again = function () { S.x = null; reload(k); };
    var base = '<div class="tr-row"><span class="tr-no">1</span><span class="tr-m"><b>الطرح الأول</b><small>' + ocN(o.shares) + ' سهمًا · مكتتب ' + ocN(o.subscribed_shares || 0) + (o.offer_from ? ' · الطرح ' + ocD(o.offer_from) + (o.offer_to && o.offer_to !== o.offer_from ? ' – ' + ocD(o.offer_to) : '') : '') + (o.start_date ? ' · البداية ' + ocD(o.start_date) : '') + '</small></span><span class="ivs-bd is-n">الأساسي</span></div>';
    var rows = T0.map(function (t) { var st = TR_ST[t.status] || ['', ''], P0 = ocPlan(Object.assign({}, o, { start_date: t.start_date, first_payout: t.first_payout, months: t.months }));
      return '<div class="tr-row"><span class="tr-no is-x">' + t.no + '</span><span class="tr-m"><b>الطرح ' + t.no + ' · ' + (t.date_mode === 'follow' ? 'تنتهي مع الطرح الأول' : 'مدة خاصة') + '</b><small>' + ocN(t.shares) + ' سهمًا · مكتتب ' + ocN(t.subscribed || 0) + ' · الطرح ' + ocD(t.offer_from) + (t.offer_to !== t.offer_from ? ' – ' + ocD(t.offer_to) : '') + '</small><small>البداية ' + ocD(t.start_date) + ' · أول صرف ' + ocD(t.first_payout) + (P0 && P0.end ? ' · نهاية المدة ' + ocD(P0.end) : '') + ' · ' + ocCnt(t.months || 0, 'شهر واحد', 'شهران', 'أشهر', 'شهرًا') + '</small>'
        + (can && t.status !== 'closed' ? '<span class="jf-dra">' + (t.status !== 'active' ? '<button type="button" class="eg9-btn is-pri" data-trs="' + t.id + '|active">طرح الآن</button>' : '<button type="button" class="eg9-btn" data-trs="' + t.id + '|draft">إيقاف مؤقت</button>') + '<button type="button" class="eg9-btn" data-tre="' + t.id + '">' + ivU('pencil-simple', 15) + 'تعديل</button><button type="button" class="eg9-btn par-danger" data-trs="' + t.id + '|closed">إغلاق الطرح</button></span>' : '') + '</span><span class="ivs-bd ' + st[1] + '">' + st[0] + '</span></div>'; }).join('');
    var box = el('div', { class: 'ivs' }); box.innerHTML = (o.status === 'draft' ? '<div class="oc-st is-info">' + ivT('note-pencil', 'saffron', 'is-s') + '<span><em>الطرح الإضافي</em><b>يُتاح بعد طرح الفرصة الأصلية</b><small>الفرصة ما زالت مسودة.</small></span></div>' : '') + '<div class="tr-list">' + base + rows + '</div>';
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.tre) { var t = T0.filter(function (x) { return x.id === b.dataset.tre; })[0]; if (t) trForm(o, t, again); return; }
      if (b.dataset.trs) { var q = b.dataset.trs.split('|'); act(b, null, function () { return rpc('admin_par_tranche_status', { p_id: q[0], p_status: q[1] }); }, again); } });
    return [box, can && o.status !== 'draft' ? el('div', { class: 'par-acts' }, [btn('طرح إضافي', { cls: 'is-pri', ic: 'plus', on: function () { trForm(o, null, again); } })]) : null]; };
  /* v1850: «طرح الفرصة» — مكانه الوحيد رأس صفحة الفرصة ما دامت مسودة أو قادمة، مع معاينة إشعار «فرصة جديدة» (19.10) قبل الطرح */
  var oppPublish = function (o, d, done) { var pv = el('div', { class: 'par-dpv' }), n = o.partners == null ? 'كل الشركاء' : (o.partners || []).length + ' شركاء محددون';
    /* v1851: تنبيهات قبل الطرح — التواريخ الماضية وموعد الصرف — لا تمنع الطرح */
    var t = ocToday(), PL = ocPlan(o), W = [];
    if (o.offer_to && o.offer_to < t) W.push(['انتهت فترة الطرح', 'نهاية الطرح ' + ocD(o.offer_to) + ' — تاريخ ماضٍ']);
    if (o.start_date && o.start_date < t) W.push(['بداية الشراكة في تاريخ ماضٍ', ocD(o.start_date) + ' — تُحسب المدة ومواعيد الصرف منه']);
    if (o.first_payout && o.first_payout < t) W.push(['أول صرف في تاريخ ماضٍ', ocD(o.first_payout)]);
    if (PL && PL.end && o.first_payout && o.first_payout > ocAddD(PL.end, 31)) W.push(['أول صرف بعد نهاية المدة بأكثر من شهر', 'نهاية المدة ' + ocD(PL.end) + ' وأول صرف ' + ocD(o.first_payout)]);
    if (o.partners && !o.partners.length) W.push(['لا يوجد شركاء مشمولون', 'لن تظهر الفرصة لأحد']);
    var wb = W.map(function (w) { return lcBox('is-warn', 'warning', 'saffron', 'تنبيه', w[0], w[1]); });
    /* v1857: راجع الأرقام قبل الطرح — رأس المال وأرباح الفرصة كاملة وربح السهم والمدة */
    var R0 = ocR(o), tot0 = (Number(o.shares) || 0) * (Number(o.share_price) || 0); wb.unshift(card('راجع أرقام الفرصة قبل الطرح', 'chart-bar', 'green', [kpis([['c', 'رأس مال الفرصة', money(tot0), 'coins', 'saffron'], ['p', 'أرباح الفرصة كاملة', money(Math.round(tot0 * R0.tot) / 100), 'trend-up', 'green'], ['s', 'ربح السهم الواحد', money(Math.round((Number(o.share_price) || 0) * R0.tot) / 100), 'tag', 'teal'], ['m', 'المدة', R0.mo ? ocMo(R0.mo) : '—', 'hourglass-medium', 'violet']])]));
    var go = btn(W.length ? 'طرح رغم التنبيهات' : 'طرح الآن', { cls: 'is-pri', ic: 'storefront', on: function () { act(go, dr, async function () { var r = await rpc('admin_par_opp_publish', { p_id: o.id }); if (IVR.wN) IVR.wN('opp', o.id); pop(true, 'طُرحت الفرصة ' + (r.opp_no || o.opp_no), ['تظهر الآن في سوق الفرص', 'يصل الإشعار ' + (Number(r.recipients) || 0) + ' شريكًا']); }, done); } });
    var dr = drawer({ t: 'طرح الفرصة', sub: o.opp_no, g: 'storefront', tone: 'green', body: wb.concat([lcBox('is-info', 'storefront', 'green', 'تظهر في سوق الفرص بعد الطرح', 'المشمولون: ' + n, 'ويصلهم إشعار «فرصة شراكة جديدة متاحة لك» — عاينه قبل الطرح.'), pv]), foot: [go, IVR.pvB ? IVR.pvB(pv, { ev: 'opp', id: o.id }) : null].filter(Boolean) }); };
  var oppDetail = function (S, k) {
    var d = S.x; if (!d) { if (!S.busy) { S.busy = true; rpc('admin_par_opp', { p_id: S.id }).then(function (j) { S.busy = false; if (S.id === j.opp.id) { S.x = j; draw(k); } }, function (e) { S.busy = false; S.id = null; P[k].err = e.message; draw(k); }); } return [note('جارٍ التحميل…')]; }
    var o = d.opp, T = S.tab || 'opp'; holLoad(function () { draw(k); }); if (!IVR.inv && !S.invQ) { S.invQ = 1; rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; draw(k); }, function () { /* المواعيد تظهر بلا التسوية */ }); }
    var hd = el('section', { class: 'egl-card par-dh' }, [el('div', { class: 'par-dh-r' }, [tile('storefront', 'violet', 'is-lg'), el('div', {}, [el('small', { class: 'par-mut' }, [ltr(o.opp_no)]), el('h2', {}, ocTiN(o.title || o.opp_no))]), pill(OPP_ST, o.status)]),
      el('div', { class: 'par-acts' }, [d.can_manage && (o.status === 'draft' || o.status === 'upcoming') ? btn('طرح الفرصة', { cls: 'is-pri', ic: 'storefront', on: function () { oppPublish(o, d, function () { S.x = null; reload(k); }); } }) : null, d.can_manage ? btn('تعديل الفرصة', { ic: 'pencil-simple', on: function () { var cc = d.client && d.client.request ? d.client.request.contract_no : ''; oppForm(Object.assign({ cc_no: cc }, o), o.opp_type, function () { S.x = null; reload(k); }); } }) : null])]);
    if (T === 'pv' && !IVR.inv) { rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; draw(k); }, function (e) { P[k].err = e.message; draw(k); }); }
    var body = T === 'pv' ? [IVR.inv ? pvFlow(o) : note('جارٍ التحميل…')] : T === 'opp' ? [(function () { var x = el('div', { class: 'ivs' }); x.innerHTML = oppCardHtml(o, 'adm'); return x; })(), card('إعدادات الفرصة', 'sliders-horizontal', 'violet', [kpis([ /* v1856: ما يخص الإدارة في بلاطات */
        ['f', 'رسوم المشاركة', (o.fee_items || []).length ? o.fee_items.map(function (c) { return L('fee_item', c); }).join(' و') : 'بلا رسوم', 'receipt', 'saffron'],
        ['k', 'الباقات', o.pkgs == null ? 'كل الباقات' : o.pkgs.length ? o.pkgs.map(function (c) { return L('sub_type', c); }).join(' و') : 'بلا باقات', 'crown-simple', 'saffron'],
        ['p', 'المشمولون', o.partners == null ? 'كل الشركاء' : ocCnt(o.partners.length, 'شريك واحد', 'شريكان', 'شركاء', 'شريكًا'), 'users-three', 'blue'],
        ['l', 'حد الشريك', (o.min_shares ? 'من ' + o.min_shares + ' ' : '') + (o.max_shares ? 'إلى ' + o.max_shares + ' سهمًا' : 'بلا حد أعلى'), 'sliders-horizontal', 'violet'],
        ['s', 'الأسهم المكتتب بها', num(o.subscribed_shares || 0), 'stack', 'teal']])])]
      : T === 'tr' ? trTab(o, d, S, k)
      : T === 'cl' ? clientCard(d.client) : T === 'hist' ? histCard(d.client) : T === 'req' ? reqCard(d.client, true)
      : T === 'log' ? oppLog(o, S, k)
      : [ctrCards(d.contracts || [], function (c) { var Q = P['par-ctr'].S; Q.id = c.id; Q.crumb = c.req_no; Q.x = null; Q.tab = ''; goTo('par-ctr'); })];
    return [hd, el('section', { class: 'egl-card par-tw0' }, [tabs([['opp', 'الفرصة'], ['pv', 'كما يراها الشريك']].concat(o.opp_type === 'extended' ? [['tr', 'الطروحات', (o.tranches || []).length + 1]] : [], o.opp_type === 'partnership' ? [['cl', 'العميل'], ['hist', 'سجل العميل'], ['req', 'الطلب']] : [], [['ctr', 'المشاركات', (d.contracts || []).length], ['log', 'سجل الإجراءات']]), T, function (t) { S.tab = t; draw(k); }), el('div', { class: 'par-tb' }, body)])];
  };
  /* v1819: سوق الفرص صفحة واحدة — بلاطات الحالة للتصفية، ومقطع النوع (الكل · العائد الثابت · المرتبطة بعميل) */
  var tySeg = function (S, k) { return seg([['all', 'كل الأنواع']].concat(OTY.map(function (t) { var lb = L('opp_type', t[0]); return [t[0], lb === t[0] ? OTL(t[0]) : lb]; })), S.ty || 'all', function (v) { S.ty = v; draw(k); }); };
  var amkt = function (k, t) {
    page(k, t, ['storefront', 'teal'], 'par', function (S) {
      if (S.id) return oppDetail(S, k);
      var J = A['opps'], all = J ? (J.rows || []).filter(function (o) { return !S.ty || S.ty === 'all' || o.opp_type === S.ty; }) : null;
      var F = [['all', 'الكل', null, 'storefront', 'teal'], ['draft', 'المسودات', ['draft'], 'note-pencil', 'saffron'], ['active', 'المطروحة', ['active'], 'storefront', 'green'], ['upcoming', 'القادمة', ['upcoming'], 'clock', 'blue'], ['done', 'المكتملة والمنتهية', ['completed', 'ended', 'closed', 'cancelled'], 'check-circle', 'slate'], ['past', 'طرح سابق', ['past'], 'clipboard-text', 'slate']];
      var f = F.filter(function (x) { return x[0] === S.f; })[0] || F[0];
      var R = all ? search(all.filter(function (o) { return !f[2] || f[2].indexOf(o.status) >= 0; }), S.q, function (o) { return [o.opp_no, o.title]; }) : null;
      if (R && S.sort === 'cap') R = R.slice().sort(function (a, b) { return (Number(b.capital) || 0) - (Number(a.capital) || 0); });
      return [head(t, 'ما يُطرح على الشركاء — شراكة العائد الثابت والشراكة المرتبطة بعميل', 'storefront', 'violet', [J && J.can_manage ? btn('فرصة جديدة', { cls: 'is-pri', ic: 'plus', on: function () { oppForm(null, S.ty && S.ty !== 'all' ? S.ty : '', function () { reload(k); }); } }) : null]),
        kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (o) { return !x[2] || x[2].indexOf(o.status) >= 0; }), x[3], x[4]]; }), S.f, function (v) { S.f = v; draw(k); }),
        tools(k, 'بحث برقم الفرصة أو اسمها…', [tySeg(S, k), seg([['new', 'الأحدث'], ['cap', 'رأس المال']], S.sort, function (v) { S.sort = v; draw(k); })]),
        R === null ? note('جارٍ التحميل…') : R.length ? (function () { var g = el('div', { class: 'ivs ivs-ocg' }); g.innerHTML = R.map(function (o) { return '<button type="button" data-oc="' + o.id + '" aria-label="' + ivE(o.title || o.opp_no) + '">' + ocMarket(o) + '</button>'; }).join(''); g.addEventListener('click', function (e) { var b = e.target.closest('[data-oc]'); if (!b) return; var o2 = R.filter(function (x) { return x.id === b.dataset.oc; })[0]; if (o2) open(k, o2.id, o2.opp_no); }); return g; })() : empty('لا فرص هنا', 'لا شيء في هذا التصنيف الآن.', 'storefront')];
    }, function () { return Promise.all([rpc('admin_par_opps', { p_status: null }).then(function (j) { A.opps = j; }), lists()]); });
  };
  amkt('par-opp', 'سوق الفرص');

  /* المشاركات (العقود): «مشاركة جديدة» في «سجل العقود» وحده */
  var ctrForm = function (c, done) {
    c = c || {}; var F = { user_id: c.user_id || '', opp_id: c.opp_id || '', sub_type: c.sub_type || '', shares: c.shares || '', share_price: c.share_price || '', monthly_profit: c.monthly_profit == null ? '' : c.monthly_profit, total_profit: c.total_profit == null ? '' : c.total_profit, first_profit_date: c.first_profit_date || '', maturity_date: c.maturity_date || '', doc_ref: c.doc_ref || '' };
    var set = function (k) { return function (e) { F[k] = e.target.value; if (k === 'opp_id') { var o = (A.opps.rows || []).filter(function (x) { return x.id === F.opp_id; })[0]; if (o && blank(F.share_price)) { F.share_price = o.share_price; pr.value = o.share_price; } } amtU(); }; };
    var pr = inp('text', F.share_price, { num: true, ltr: true, on: set('share_price') }), amt = el('div', { class: 'par-ro' });
    var amtU = function () { var a = nOf(F.shares) * nOf(F.share_price); amt.textContent = 'رأس المال = الأسهم × قيمة السهم: ' + (a > 0 ? money(a) : '—'); }; amtU();
    var oo = ((A.opps && A.opps.rows) || []).filter(function (o) { return o.id === F.opp_id || ['active', 'upcoming'].indexOf(o.status) >= 0; }).map(function (o) { return [o.id, ocOT(o.opp_no, o.title) + ' (' + (o.opp_type_label || '') + ')']; });
    var save = btn('حفظ المشاركة', { cls: 'is-pri', ic: 'check', on: function () {
      if ((!c.id && (!F.user_id || !F.opp_id)) || !(nOf(F.shares) > 0) || !(nOf(F.share_price) > 0)) return d.msg('أكمل: الشريك والفرصة وعدد الأسهم وقيمة السهم.');
      act(save, d, async function () { var r0 = await rpc('admin_par_contract_save', { p: { id: c.id || null, user_id: F.user_id || null, opp_id: F.opp_id || null, sub_type: F.sub_type || null, shares: nOf(F.shares), share_price: nOf(F.share_price), monthly_profit: blank(F.monthly_profit) ? null : nOf(F.monthly_profit), total_profit: blank(F.total_profit) ? null : nOf(F.total_profit), first_profit_date: F.first_profit_date || null, maturity_date: F.maturity_date || null, doc_ref: F.doc_ref.trim() || null } }); if (!c.id && r0 && r0.id) wNotify('contract', r0.id); /* v1808: مشاركة جديدة تصل الشريك */ }, done);
    } });
    var d = drawer({ t: c.id ? 'تعديل المشاركة ' + c.req_no : 'مشاركة جديدة', sub: c.id ? 'تُعدَّل المشاركة وهي «قيد الانتظار» فقط' : 'رقم المشاركة يُولَّد تلقائيًا', g: 'handshake', tone: 'violet', body: [
      c.id ? null : fld('الشريك', sel((A.pt || []).map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }), F.user_id, 'اختر الشريك', set('user_id')), null, true),
      c.id ? null : fld('الفرصة', sel(oo, F.opp_id, oo.length ? 'اختر الفرصة' : 'لا فرص نشطة أو قادمة', set('opp_id')), null, true),
      el('div', { class: 'par-fg' }, [fld('نوع الاشتراك', sel(opts('sub_type', F.sub_type), F.sub_type, 'اختر', set('sub_type'))), fld('عدد الأسهم', inp('text', F.shares, { num: true, ltr: true, on: set('shares') })), fld('قيمة السهم (ر.س)', pr),
        fld('الربح الشهري (ر.س)', inp('text', F.monthly_profit, { num: true, ltr: true, on: set('monthly_profit') })), fld('إجمالي الأرباح (ر.س)', inp('text', F.total_profit, { num: true, ltr: true, on: set('total_profit') })),
        fld('تاريخ أول ربح', inp('date', F.first_profit_date, { on: set('first_profit_date') })), fld('تاريخ الاستحقاق', inp('date', F.maturity_date, { on: set('maturity_date') })), fld('المرجع (اختياري)', inp('text', F.doc_ref, { on: set('doc_ref') }))]), amt], foot: [save] });
  };
  /* v1867: «اعتماد المشاركة» — جدول الصرف من مواعيد الفرصة بالحساب نفسه الذي رآه الشريك عند الانضمام (ivCalc)،
     ثم admin_par_contract_approve (stf_714): الجدول والتواريخ وخصم المحجوز في خطوة واحدة؛ و«رفض الطلب» يعيد المحجوز */
  /* v1870: رفض طلب المشاركة (اعتذار) — سبب يصل الشريك، ويعود المحجوز إلى رصيده */
  var rejectForm = function (c, done) {
    var F = { note: '' }, pv = el('div', { class: 'par-dpv' });
    var save = btn('رفض الطلب', { cls: 'is-pri', ic: 'x-circle', on: function () { if (!F.note.trim()) return d.msg('اكتب سبب الرفض أو الاعتذار — يصل الشريك.'); act(save, d, async function () { await rpc('admin_par_contract_status', { p_id: c.id, p_status: 'cancelled', p_note: F.note.trim() }); wNotify('contract', c.id, F.note.trim()); }, done); } });
    var d = drawer({ t: 'رفض الطلب ' + c.req_no, sub: 'يعود المحجوز (' + money(c.amount) + ') إلى رصيد الشريك', g: 'x-circle', tone: 'red', body: [el('div', { class: 'oc-st is-warn' }, [tile('warning', 'saffron', 'is-s'), el('span', {}, [el('em', { text: 'بعد الرفض' }), el('b', { text: 'يُغلق الطلب ولا يمكن اعتماده، ويعود المبلغ المحجوز متاحًا في محفظة الشريك.' })])]), fld('سبب الرفض أو الاعتذار (يصل الشريك)', inp('text', '', { on: function (e) { F.note = e.target.value; } }), null, true), viaRow(), pv], foot: [save, pvBtn(pv, function () { return { ev: 'contract', id: c.id, status: 'cancelled', note: F.note }; })] });
  };
  var approveForm = function (c, done) {
    var body = el('div', {}, [note('جارٍ تجهيز بيانات الاعتماد…')]), F = { note: '' }, X = null;
    var d = drawer({ t: 'اعتماد المشاركة ' + c.req_no, sub: 'راجع الأرقام وجدول الصرف ثم اعتمد', g: 'check-circle', tone: 'green', wide: true, body: [body], foot: [] });
    Promise.all([rpc('admin_par_opp', { p_id: c.opp_id }), IVR.inv ? Promise.resolve(IVR.inv) : rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; return j; })]).then(function (r) {
      var o = r[0].opp || {}, P0 = ctrPlan(c, o), S = P0.S, k0 = P0.k, fd = S.fp, rows = P0.rows, sh = S.sh;
      X = { o: o, k: k0, rows: rows, first: P0.first, mat: P0.mat, P: P0 };
      var today = ocToday(), W = [];
      if (!rows.length) W.push(['x-circle', 'red', 'لا يمكن إنشاء جدول الصرف', !fd ? 'لا يوجد «تاريخ أول صرف» في الفرصة — حدّده من «تعديل الفرصة» ثم اعتمد.' : 'المدة لا تنقسم على دورية الصرف المختارة في الفرصة.']);
      if (rows.length && rows[0].due_date < today) W.push(['warning', 'saffron', 'انتبه: موعد الصرف الأول مضى', 'الدفعة الأولى ' + day(rows[0].due_date) + ' — وإن أردت فاعتمد.']);
      if (o.status && ['active', 'upcoming'].indexOf(o.status) < 0) W.push(['warning', 'saffron', 'انتبه: الفرصة ليست مطروحة الآن', 'حالتها «' + st(OPP_ST, o.status)[0] + '» — وإن أردت فاعتمد.']);
      var nm = (c.partner && c.partner.full_name) || '—';
      body.innerHTML = '';
      /* v1870: نافذة الاعتماد بتصميم منظّم — بطاقة الطلب، ثم الحسبة صفوفًا محاذاة، ثم المواعيد، ثم جدول الصرف، ثم ما يحدث عند الاعتماد */
      body.appendChild(el('div', { class: 'ap-hd' }, [tile('user-circle', 'teal'), el('div', {}, [el('b', { text: nm }), el('small', {}, [ltr(c.req_no), ' · ', ocOT(o.opp_no, o.title)])]), pill(CT_ST, c.status)]));
      var row2 = function (l, v, cls) { return el('div', { class: 'ap-r' + (cls ? ' ' + cls : '') }, [el('span', { text: l }), el('b', {}, [v])]); };
      body.appendChild(el('section', { class: 'ap-sec' }, [el('h4', {}, [tile('coins', 'saffron', 'is-s'), 'الحسبة']), el('div', { class: 'ap-rows' }, [row2('عدد الأسهم', num(sh) + ' سهمًا'), row2('سعر السهم', money(S.sp)), row2('رأس المال', money(k0.cap)), row2('العائد', ocP(k0.cap ? Math.round(k0.prof / k0.cap * 10000) / 100 : 0) + ' على كامل المدة'), row2('أرباحها كاملة', money(k0.prof), 'is-g'), k0.fv ? row2('الرسوم مع الضريبة', '−' + money(k0.fv), 'is-r') : null, row2('يعود على الشريك', money(k0.cap + k0.net), 'is-t')])]));
      body.appendChild(el('section', { class: 'ap-sec' }, [el('h4', {}, [tile('calendar-check', 'teal', 'is-s'), 'المواعيد']), el('div', { class: 'ap-rows' }, [row2('تاريخ أول ربح', X.first ? day(X.first) : '—'), row2('تاريخ الاستحقاق', X.mat ? day(X.mat) : '—'), row2('عدد الدفعات', rows.length ? num(rows.length) : '—')])]));
      if (rows.length) body.appendChild(el('section', { class: 'ap-sec' }, [el('h4', {}, [tile('list-checks', 'blue', 'is-s'), 'جدول الصرف']), el('div', { class: 'pf-tbw' }, [el('table', { class: 'pf-tb ap-tb' }, [el('thead', {}, [el('tr', {}, ['#', 'التاريخ'].concat(k0.fx ? [] : ['رأس المال']).concat(['الربح']).map(function (h) { return el('th', { text: h }); }))]), el('tbody', {}, rows.map(function (x) { return el('tr', {}, [el('td', { text: num(x.seq) }), el('td', { text: day(x.due_date) })].concat(k0.fx ? [] : [el('td', { class: 'pf-tb-n' }, [ltr(n2(x.capital))])]).concat([el('td', { class: 'pf-tb-a is-cr' }, [ltr(n2(x.profit))])])); }))])]), k0.fx ? el('small', { class: 'ap-nt', text: 'رأس المال (' + money(k0.cap) + ') يعود للشريك بعد نهاية المدة.' }) : null]));
      body.appendChild(el('div', { class: 'oc-st is-ok' }, [tile('lock-key', 'green', 'is-s'), el('span', {}, [el('em', { text: 'عند الاعتماد' }), el('b', { text: 'يُخصم ' + money(k0.cap) + ' من رصيد الشريك — المحجوز لهذا الطلب يتحوّل إلى قيد المشاركة، ويُنشأ جدول الصرف.' })])]));
      W.forEach(function (w) { body.appendChild(el('div', { class: 'oc-st is-warn' }, [tile(w[0], w[1], 'is-s'), el('span', {}, [el('em', { text: w[2] }), el('b', { text: w[3] })])])); });
      body.appendChild(fld('ملاحظة (تُسجَّل في سجل التدقيق وتصل الشريك)', inp('text', '', { on: function (e) { F.note = e.target.value; } })));
      body.appendChild(viaRow()); var pv = el('div', { class: 'par-dpv' }); body.appendChild(pv);
      var ok = btn('اعتماد', { cls: 'is-pri', ic: 'check-circle', on: function () { if (!X.rows.length) return d.msg('لا يمكن الاعتماد بلا جدول صرف.'); act(ok, d, async function () { var j = await rpc('admin_par_contract_approve', { p_id: c.id, p_rows: X.rows, p_first: X.first, p_maturity: X.mat, p_note: F.note || null }); if (j && j.ok === false) throw new Error(j.error === 'insufficient_balance' ? 'رصيد الشريك لا يكفي (المتاح ' + n2(j.available) + ' ر.س).' : j.error === 'not_pending' ? 'الطلب ليس «قيد الانتظار».' : 'تعذّر الاعتماد (' + j.error + ').'); wNotify('contract', c.id, F.note); }, done); } });
      var no = btn('رفض الطلب', { ic: 'x-circle', on: function () { rejectForm(c, done); } });
      var pvb = pvBtn(pv, function () { return { ev: 'contract', id: c.id, status: 'active', note: F.note }; });
      d.foot([ok, no, pvb]);
    }, function (e) { body.innerHTML = ''; body.appendChild(note('تعذّر التجهيز: ' + e.message)); });
  };
  var statusForm = function (c, done) {
    var F = { s: c.status, note: '' };
    var save = btn('حفظ الحالة', { cls: 'is-pri', ic: 'check', on: function () { if (F.s === c.status) return d.msg('اختر حالة مختلفة.'); act(save, d, async function () { await rpc('admin_par_contract_status', { p_id: c.id, p_status: F.s, p_note: F.note || null }); wNotify('contract', c.id, F.note); }, done); } });
    var pv = el('div', { class: 'par-dpv' });
    var box = el('div'), paintC = function () { box.innerHTML = ''; box.appendChild(chips(Object.keys(CT_ST).map(function (x) { return [x, CT_ST[x][0]]; }), F.s, function (v) { F.s = v; paintC(); })); }; paintC();
    var d = drawer({ t: 'حالة المشاركة ' + c.req_no, sub: 'الحالية: ' + st(CT_ST, c.status)[0], g: 'handshake', tone: 'violet', body: [fld('الحالة الجديدة', box, null, true), fld('ملاحظة (تُسجَّل في سجل التدقيق وتصل الشريك)', inp('text', '', { on: function (e) { F.note = e.target.value; } }), null, true), viaRow(), pv], foot: [save, pvBtn(pv, function () { if (F.s === c.status) { d.msg('اختر حالة مختلفة.'); return null; } d.msg(''); return { ev: 'contract', id: c.id, status: F.s, note: F.note }; })] });
  };
  var schForm = function (c, rows, opp, done) {
    var R = rows.map(function (s) { return { seq: s.seq, due_date: s.due_date, capital: s.capital, profit: s.profit, status: s.status }; });
    var tb = el('tbody'), paint = function () { tb.innerHTML = ''; R.forEach(function (s, i) { var lock = s.status === 'paid';
      tb.appendChild(el('tr', {}, [el('td', { text: String(s.seq) }), el('td', {}, [lock ? day(s.due_date) : inp('date', s.due_date, { on: function (e) { s.due_date = e.target.value; } })]), el('td', {}, [lock ? n2(s.capital) : inp('text', s.capital, { num: true, ltr: true, on: function (e) { s.capital = e.target.value; } })]),
        el('td', {}, [lock ? n2(s.profit) : inp('text', s.profit, { num: true, ltr: true, on: function (e) { s.profit = e.target.value; } })]), el('td', {}, [lock ? pill(SC_ST, 'paid') : sel([['expected', SC_ST.expected[0]], ['due', SC_ST.due[0]], ['cancelled', SC_ST.cancelled[0]]], s.status, null, function (e) { s.status = e.target.value; })]),
        el('td', {}, [lock ? null : el('button', { type: 'button', class: 'par-x', 'aria-label': 'حذف الدفعة', 'data-live-ok': '', onclick: function () { R.splice(i, 1); R.forEach(function (x, j) { if (x.status !== 'paid') x.seq = j + 1; }); paint(); } }, [ui('trash', 16)])])])); }); };
    var fill = btn('تعبئة من بيانات المشاركة', { ic: 'arrows-clockwise', on: function () {
      var m = Number(opp && opp.months) || 0; if (!(m > 0) || !c.first_profit_date) return d.msg('يلزم «المدة بالأشهر» في الفرصة و«تاريخ أول ربح» في المشاركة.');
      var fx = opp && opp.opp_type === 'extended', e = fx ? Number(opp.payout_months) || 0 : 1; /* v1819: العائد الثابت — الربح بدورية الصرف، ورأس المال كاملًا مع آخر صرف */
      if (fx && (!(e > 0) || m % e)) return d.msg('حدّد في الفرصة دورية صرف تنقسم عليها المدة.');
      var n = m / e, paid = R.filter(function (x) { return x.status === 'paid'; }), a = c.first_profit_date.split('-').map(Number), amt = Number(c.amount) || 0;
      var tp = fx ? (c.total_profit != null && c.total_profit !== '' ? Number(c.total_profit) : Math.round(amt * (Number(opp.rate_total) || 0)) / 100) : 0, each = fx ? Math.round(tp / n * 100) / 100 : 0;
      var cap = fx ? 0 : Math.round(amt / m * 100) / 100; R = paid.slice();
      for (var i = paid.length; i < n; i++) { var t = new Date(Date.UTC(a[0], a[1] - 1 + i * e, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(a[2], last));
        var lastRow = i === n - 1;
        R.push({ seq: i + 1, due_date: t.toISOString().slice(0, 10), capital: fx ? (lastRow ? amt : 0) : lastRow ? Math.round((amt - cap * (m - 1)) * 100) / 100 : cap, profit: fx ? (lastRow ? Math.round((tp - each * (n - 1)) * 100) / 100 : each) : c.monthly_profit || 0, status: 'expected' }); }
      d.msg(''); paint(); } });
    var add = btn('إضافة دفعة', { ic: 'plus', on: function () { R.push({ seq: R.length + 1, due_date: '', capital: 0, profit: 0, status: 'expected' }); paint(); } });
    var save = btn('حفظ الجدول', { cls: 'is-pri', ic: 'check', on: function () {
      var bad = R.some(function (s) { return s.status !== 'paid' && (!s.due_date || !(nOf(s.capital) >= 0) || !(nOf(s.profit) >= 0)); }); if (bad) return d.msg('أكمل تاريخ كل دفعة ومبلغيها.');
      act(save, d, function () { return rpc('admin_par_schedule_save', { p_contract: c.id, p_rows: R.filter(function (s) { return s.status !== 'paid'; }).map(function (s) { return { seq: s.seq, due_date: s.due_date, capital: nOf(s.capital), profit: nOf(s.profit), status: s.status }; }) }); }, done);
    } });
    paint();
    var d = drawer({ t: 'جدول التحصيل ' + c.req_no, sub: 'الدفعات المصروفة لا تُعدَّل', g: 'calendar-blank', tone: 'blue', wide: true, body: [el('div', { class: 'par-acts' }, [fill, add]), el('div', { class: 'par-tw' }, [el('table', { class: 'par-tbl is-ed' }, [el('thead', {}, [el('tr', {}, ['#', 'التاريخ', 'رأس المال', 'الربح', 'الحالة', ''].map(function (h) { return el('th', { text: h }); }))]), tb])])], foot: [save] });
  };
  var feeForm = function (c, rows, done) {
    var R = rows.filter(function (f) { return f.status === 'pending'; }).map(function (f) { return { item: f.item, amount_vat: f.amount_vat, months: f.months || '' }; });
    var tb = el('tbody'), paint = function () { tb.innerHTML = ''; R.forEach(function (f, i) {
      var mo = el('td', { dir: 'ltr' }), mU = function () { var m = nOf(f.months), a = nOf(f.amount_vat); mo.textContent = m > 0 && a > 0 ? n2(a / m) : '—'; }; mU();
      tb.appendChild(el('tr', {}, [el('td', {}, [sel(opts('fee_item', f.item).concat(f.item === 'pkg' ? [['pkg', 'الباقة']] : []), f.item, 'اختر', function (e) { f.item = e.target.value; })]), el('td', {}, [inp('text', f.amount_vat, { num: true, ltr: true, on: function (e) { f.amount_vat = e.target.value; mU(); } })]),
        el('td', {}, [inp('text', f.months, { num: true, ltr: true, on: function (e) { f.months = e.target.value; mU(); } })]), mo, el('td', {}, [el('button', { type: 'button', class: 'par-x', 'aria-label': 'حذف البند', 'data-live-ok': '', onclick: function () { R.splice(i, 1); paint(); } }, [ui('trash', 16)])])])); }); };
    var add = btn('إضافة بند', { ic: 'plus', on: function () { if (!opts('fee_item').length) return d.msg('أضف بنود الرسوم أولًا من «مركز إعدادات الشراكات ← رسوم المشاركة».'); R.push({ item: '', amount_vat: '', months: '' }); paint(); } });
    var save = btn('حفظ الرسوم', { cls: 'is-pri', ic: 'check', on: function () {
      if (R.some(function (f) { return !f.item || !(nOf(f.amount_vat) > 0); })) return d.msg('اختر البند واكتب قيمته شاملة الضريبة.');
      act(save, d, function () { return rpc('admin_par_fees_save', { p_contract: c.id, p_rows: R.map(function (f) { var a = nOf(f.amount_vat), m = nOf(f.months); return { item: f.item, amount_vat: a, amount: Math.round(a / 1.15 * 100) / 100, months: m > 0 ? m : null, monthly: m > 0 ? Math.round(a / m * 100) / 100 : null }; }) }); }, done);
    } });
    paint();
    var d = drawer({ t: 'رسوم المشاركة ' + c.req_no, sub: 'البنود من «إعدادات الشراكات ← رسوم المشاركة» · المدفوعة لا تُعدَّل', g: 'receipt', tone: 'teal', wide: true, body: [el('div', { class: 'par-acts' }, [add]), el('div', { class: 'par-tw' }, [el('table', { class: 'par-tbl is-ed' }, [el('thead', {}, [el('tr', {}, ['البند', 'القيمة شاملة الضريبة', 'عدد الأقساط', 'القسط', ''].map(function (h) { return el('th', { text: h }); }))]), tb])])], foot: [save] });
  };
  /* v1819: «المشاركات» صفحة واحدة بدل «سجل العقود» والسجلين المكررين — بلاطات الحالة (ومنها طلبات الدخول) ومقطع النوع */
  var actr = function (k, t, canNew) {
    page(k, t, ['handshake', 'teal'], 'par', function (S) {
      var J = A.ctrs;
      if (S.id) {
        var x = S.x;
        if (!x) { var c0 = J && (J.rows || []).filter(function (c) { return c.id === S.id; })[0]; if (!c0) return [note('جارٍ التحميل…')];
          if (!S.busy) { S.busy = true; Promise.all([rpc('admin_par_opp', { p_id: c0.opp_id }), rpc('admin_par_schedule', { p_contract: c0.id }), rpc('par_contract_terms', { p_contract: c0.id }).catch(function () { return { rows: [] }; })]).then(function (r) { S.busy = false; if (S.id !== c0.id) return; S.x = { contract: c0, opp: r[0].opp, client: r[0].client, schedule: r[1].rows || [], fees: r[1].fees || [], terms: r[2].rows || [], guide: r[2].guide || [] }; draw(k); }, function (e) { S.busy = false; S.id = null; P[k].err = e.message; draw(k); }); }
          return [note('جارٍ التحميل…')]; }
        var c = x.contract, mg = J && J.can_manage, back = function () { S.x = null; reload(k); };
        return ctrDetail(S, k, x, { L: L, admin: true, acts: [mg && c.status === 'pending' ? btn('اعتماد المشاركة', { cls: 'is-pri', ic: 'check-circle', on: function () { approveForm(c, back); } }) : null, mg && c.status === 'pending' ? btn('رفض الطلب', { ic: 'x-circle', on: function () { rejectForm(c, back); } }) : null, btn('طباعة / PDF', { ic: 'download-simple', on: function () { printCtr(x, L); } })], /* v1870: صفحة المشاركة للاعتماد أو الرفض فقط — التعديل في «سوق الفرص» (قرار المشرف العام) */
          schEdit: false && mg ? btn('تعديل الجدول', { ic: 'pencil-simple', on: function () { schForm(c, x.schedule, x.opp, back); } }) : null, feeEdit: false && mg ? btn('تعديل الرسوم', { ic: 'pencil-simple', on: function () { feeForm(c, x.fees, back); } }) : null });
      }
      var all = J ? (J.rows || []).filter(function (c) { return !S.ty || S.ty === 'all' || (c.opp && c.opp.opp_type === S.ty); }) : null;
      var F = [['all', 'الكل', null, 'stack', 'teal'], ['pend', 'بانتظار الاعتماد', ['pending'], 'hourglass-medium', 'saffron'], ['act', 'قائمة', ['active', 'extended'], 'handshake', 'green'], ['susp', 'موقوفة', ['suspended'], 'x-circle', 'red'], ['done', 'مكتملة ومنتهية', ['completed', 'ended', 'closed', 'cancelled'], 'check-circle', 'slate']];
      var f = F.filter(function (y) { return y[0] === S.f; })[0] || F[0];
      var R = all ? search(all.filter(function (c) { return !f[2] || f[2].indexOf(c.status) >= 0; }), S.q, function (c) { return [c.req_no, c.opp && c.opp.opp_no, c.opp && c.opp.title, c.partner && c.partner.full_name, c.partner && c.partner.tera_id]; }) : null;
      if (R && S.sort === 'amt') R = R.slice().sort(function (a, b) { return (Number(b.amount) || 0) - (Number(a.amount) || 0); });
      return [head(t, 'دخول الشركاء في الفرص — طلباتهم واعتمادها وجدول مستحقاتهم ورسومهم', 'handshake', 'violet', [canNew && J && J.can_manage ? btn('مشاركة جديدة', { cls: 'is-pri', ic: 'plus', on: function () { Promise.all([partners(), A.opps ? A.opps : rpc('admin_par_opps', { p_status: null }).then(function (j) { A.opps = j; })]).then(function () { ctrForm(null, function () { reload(k); }); }, function (e) { pop(false, 'تعذّر الفتح', [e.message]); }); } }) : null]),
        kpis(F.map(function (y) { return [y[0], y[1], cnt(all, function (c) { return !y[2] || y[2].indexOf(c.status) >= 0; }), y[3], y[4]]; }), S.f, function (v) { S.f = v; draw(k); }),
        tools(k, 'بحث برقم المشاركة أو الفرصة أو الشريك…', [tySeg(S, k), seg([['new', 'الأحدث'], ['amt', 'المبلغ']], S.sort, function (v) { S.sort = v; draw(k); })]),
        list(R && R.map(function (c) { return ctrRow(c, function () { open(k, c.id, c.req_no); }, true, J && J.can_manage ? function () { approveForm(c, function () { reload(k); }) } : null); }), 'لا مشاركات هنا', '')];
    }, function () { return Promise.all([rpc('admin_par_contracts', { p_user: null, p_status: null }).then(function (j) { A.ctrs = j; }), lists()]); });
  };
  actr('par-ctr', 'المشاركات', true);

  /* المحفظة: نظرة عامة */
  /* v1817: نظرة عامة — كل ما في المحفظة ينعكس هنا بأرقام حقيقية: الأرصدة والمتاح والمقيّد والتقييدات والطلبات المعلّقة، ولشريك واحد حالته كاملة */
  var openAcct = function (id) { var T = P['par-acct'].S; T.u = id; T.led = null; T.acc = null; goTo('par-acct'); };
  page('par-ov', 'نظرة عامة', ['wallet', 'teal'], 'par', function (S) {
    var s = A.sum; if (!s) return [note('جارٍ التحميل…')];
    var pt = A.pt || [], Fl = A.flags && A.flags.ok ? A.flags : null;
    var pk = sel(pt.map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }), S.u || '', 'كل الشركاء', function (e) { S.u = e.target.value; S.led = null; S.acc = null; draw('par-ov'); if (S.u) Promise.all([rpc('admin_par_ledger', { p_user: S.u }), rpc('admin_par_account', { p_user: S.u }).catch(function () { return null; })]).then(function (x) { S.led = x[0]; S.acc = x[1]; draw('par-ov'); }); });
    pk.classList.add('par-vsel'); pk.setAttribute('aria-label', 'الشريك');
    var top0 = el('div', { class: 'par-ltb' }, [fld('الشريك', pk)]);
    var sec = function (t, g, tone, kids) { return el('section', { class: 'par-ovs' }, [el('div', { class: 'par-ch' }, [tile(g, tone, 'is-s'), el('b', { text: t })])].concat(kids)); };
    if (S.u) { var w = pt.filter(function (p) { return p.id === S.u; })[0] || {}, Lg = S.led, Ac = S.acc || {};
      if (!Lg) return [top0, note('جارٍ التحميل…')];
      var rows = Lg.rows || [], dep = rows.filter(function (l) { return l.kind === 'deposit' && l.direction === 'credit'; }), wd = rows.filter(function (l) { return l.kind === 'withdrawal' && l.direction === 'debit'; });
      var RS = (Ac.restrictions || []).filter(function (r) { return r.active; }), rOf = function (k) { return RS.filter(function (r) { return r.kind === k; })[0]; }, H = (Lg.holds || []).filter(function (h) { return h.active; }), PD = Lg.pending || [];
      var st1 = function (k, t, g) { var r = rOf(k); return [k, t, r ? (r.until_at ? 'مقيّد · بقي ' + holdLeft(r) : 'مقيّد يدويًا') : 'متاح', g, r ? 'red' : 'green']; };
      return [top0,
        sec('المحفظة', 'wallet', 'saffron', [kpis([['b', 'الرصيد', money(Lg.balance), 'wallet', 'saffron'], ['a', 'المتاح للسحب', money(Lg.available), 'check-circle', 'green'], ['h', 'المقيّد' + (H.length ? ' · ' + num(H.length) + ' قيود' : ''), money(Lg.held), 'lock-key', H.length ? 'saffron' : 'slate'], ['w', 'سحوبات قيد التنفيذ', money(Lg.pending_withdrawals), 'arrow-up', 'blue']])]),
        sec('حالة الحساب', 'shield-check', RS.length || H.length ? 'red' : 'green', [kpis([st1('withdraw', 'السحب', 'arrow-up'), st1('deposit', 'الإيداع', 'arrow-down'), ['p', 'بانتظار الاعتماد', num(PD.length), 'hourglass-medium', PD.length ? 'violet' : 'slate']], null, function () { openAcct(S.u); }),
          el('div', { class: 'par-acts' }, [btn('فتح حالة الحساب', { ic: 'shield-check', on: function () { openAcct(S.u); } })])]),
        sec('النشاط', 'chart-bar', 'violet', [kpis([['i', 'رأس المال في المشاركات', money(w.contracts_total || 0), 'handshake', 'violet'], ['n', 'مشاركات نشطة', num(w.active_contracts || 0), 'check-circle', 'violet'], ['d', 'الإيداعات المعتمدة', money(sum(dep, function (l) { return l.amount; })), 'arrow-down', 'green'], ['x', 'السحوبات المنفّذة', money(sum(wd, function (l) { return l.amount; })), 'arrow-up', 'blue']])]),
        card('آخر الحركات', 'list-checks', 'teal', [list(rows.slice(0, 5).map(function (l) { return ledRow(l, true); }), 'لا حركات بعد', '')], [btn('كشف الحساب الموثق', { ic: 'file-text', on: function () { var T = P['par-stmt'].S; T.u = S.u; T.led = Lg; goTo('par-stmt'); } })])];
    }
    var ob = s.opps || {}, cb = s.contracts || {}, RF = Fl ? Fl.restricted || [] : [];
    return [top0,
      Fl ? sec('المحفظة', 'wallet', 'saffron', [kpis([['b', 'أرصدة الشركاء', money(Fl.balance), 'wallet', 'saffron'], ['a', 'المتاح للسحب', money(Fl.available), 'check-circle', 'green'], ['h', 'المقيّد · ' + num(Fl.held_n) + ' قيود', money(Fl.held), 'lock-key', Fl.held_n ? 'saffron' : 'slate'],
        ['p', 'بانتظار الاعتماد', num(Fl.pending), 'hourglass-medium', Fl.pending ? 'violet' : 'slate'], ['r', 'شركاء بقيود أو طلبات', num(RF.length), 'shield-check', RF.length ? 'red' : 'green'], ['s', 'قيود تُفك خلال يومين', num(Fl.soon), 'timer', Fl.soon ? 'saffron' : 'slate']], null, function (v) { if (v === 'p') goTo('par-fin'); })]) : null,
      sec('النشاط', 'chart-bar', 'violet', [kpis([['n', 'الشركاء', num(s.partners), 'users-three', 'teal'], ['i', 'رأس المال في المشاركات النشطة', money(s.invested), 'handshake', 'violet'], ['d', 'إيداعات قيد المعالجة', num(s.deposits_pending), 'arrow-down', s.deposits_pending ? 'saffron' : 'slate'], ['w', 'سحوبات قيد المعالجة', num(s.withdrawals_pending), 'arrow-up', s.withdrawals_pending ? 'blue' : 'slate']], null,
        function (v) { if (v === 'd') goTo('par-dep'); else if (v === 'w') goTo('par-wd'); else if (v === 'n') goTo('par-list'); })]),
      RF.length ? card('شركاء عليهم تقييد أو طلبات', 'shield-check', 'red', [el('div', { class: 'par-list' }, RF.map(function (f) {
        var tags = (f.kinds || []).map(function (k) { return el('span', { class: 'egl-pill is-red', text: (k === 'withdraw' ? 'السحب' : 'الإيداع') + ' مقيّد' }); });
        if (f.holds) tags.push(el('span', { class: 'egl-pill is-saffron', text: num(f.holds) + ' قيود' })); if (f.pending) tags.push(el('span', { class: 'egl-pill is-violet', text: num(f.pending) + ' بانتظار الاعتماد' }));
        return row({ g: 'shield-check', tone: (f.kinds || []).length ? 'red' : 'saffron', t: f.name || f.tera_id, tags: tags, side: [el('b', { class: 'par-amt' }, [ltr(money(f.held))]), el('small', { class: 'par-mut', text: 'مقيّد' })], go: function () { openAcct(f.id); }, goT: 'حالة الحساب' }); }))]) : null,
      card('المالية', 'coins', 'saffron', s.finance_visible ? [kv([['إجمالي الإيداعات المعتمدة', money(s.deposits_total)], ['إجمالي السحوبات المنفّذة', money(s.withdrawals_total)], ['الأرباح المصروفة', money(s.profits_paid)], ['الأرباح المتبقية في الجداول', money(s.profits_due)]])] : [note('الأرقام المالية لصاحب صلاحية مالية الشركاء.')]),
      el('div', { class: 'par-g2' }, [card('الفرص حسب الحالة', 'storefront', 'violet', [kv(Object.keys(OPP_ST).filter(function (x) { return ob[x]; }).map(function (x) { return [OPP_ST[x][0], num(ob[x])]; }).concat(Object.keys(ob).length ? [] : [['لا فرص بعد', '']]))]),
        card('المشاركات حسب الحالة', 'handshake', 'violet', [kv(Object.keys(CT_ST).filter(function (x) { return cb[x]; }).map(function (x) { return [CT_ST[x][0], num(cb[x])]; }).concat(Object.keys(cb).length ? [] : [['لا مشاركات بعد', '']]))])])];
  }, function () { var S0 = P['par-ov'] && P['par-ov'].S; return Promise.all([rpc('admin_par_summary').then(function (j) { A.sum = j; }), rpc('admin_par_wallet_flags').then(function (j) { A.flags = j; }, function () { A.flags = null; }), partners(),
    S0 && S0.u ? Promise.all([rpc('admin_par_ledger', { p_user: S0.u }), rpc('admin_par_account', { p_user: S0.u }).catch(function () { return null; })]).then(function (x) { S0.led = x[0]; S0.acc = x[1]; }) : null]); });

  /* مركز الإيداعات — قرار المالية من لوحة الطلب */
  /* طلب الإيداع بقالب «عرض سعر مبدئي» (تصوّر المشرف العام المعتمد 2026-12-10):
   * الرأس (eg12-hd) ← شريط الإجراء (eg13-act: الحالة · استلام/رفض · المسؤول · ملف الشريك) ← الإسناد (asgLine — نظام إسناد عرض السعر نفسه)
   * ← مسار الطلب (egl-trk8) والمطلوب الآن ← الأقسام (eg13-path): بيانات التحويل · المرفقات (معاينة · استبدال · إضافة) · القرار · السجل */
  var eqk = function () { try { return window.__teraApp.eqKit ? window.__teraApp.eqKit() : null; } catch (e) { return null; } };
  var depNow = function (d) {
    if (DEP_DEAD.indexOf(d.status) >= 0) return d.status === 'rejected' ? 'رُفض الطلب' + (d.reject_reason ? ': ' + d.reject_reason : '') : 'ألغى الشريك الطلب';
    if (DEP_DONE.indexOf(d.status) >= 0) return 'أُضيف المبلغ إلى محفظة الشريك';
    if (d.status === 'needs_changes') return 'بانتظار استكمال الشريك';
    if (!d.received_at) return 'استلم الطلب للبدء';
    if (d.status === 'verifying') return d.resubmitted_at ? 'عاد الطلب بعد استكمال الشريك — راجع ما عدّله ثم اتخذ القرار' : 'طابق المبلغ وآخر 4 أرقام واسم صاحب الحساب مع كشف حساب المنصة، ثم اتخذ القرار';
    if (d.status === 'pending_approval') return 'بانتظار الاعتماد';
    if (d.status === 'approved') return 'أضف المبلغ إلى محفظة الشريك من «القرار»';
    return 'راجع الطلب';
  };
  /* متابعة الشريك (بقالب «متابعة العرض» في عرض السعر): آخر رسالة وصلته · اطّلع · فتح الاستكمال · استكمل وأرسل */
  var MSGK = { sub: 'وصلنا طلبك', rcv: 'استلمنا طلبك', ret: 'طلبك بانتظار الاستكمال', res: 'استلمنا طلبك', rej: 'لم يُعتمد طلبك', cr: 'تم تنفيذ طلبك' };
  var depFollow = function (d) {
    var N = d.notified || {}, last = null, out = [], tg = function (g, t, c) { return el('span', { class: 'egl-tag' + (c ? ' ' + c : '') }, [ui(g, 13), t]); };
    Object.keys(N).forEach(function (k) { var v = N[k]; if (/^st_/.test(k) || !/^\d{4}-/.test(String(v))) return; if (!last || v > last.at) last = { k: k.replace(/\d+$/, ''), at: v }; });
    if (last) out.push(tg('bell', 'وصله «' + (MSGK[last.k] || 'رسالة') + '» · ' + tAgo(last.at), 'is-ok'));
    var aft = function (t) { return t && d.returned_at && new Date(t) >= new Date(d.returned_at); };
    if (d.status === 'needs_changes') {
      out.push(aft(d.seen_at) ? tg('eye', 'اطّلع على الطلب · ' + tAgo(d.seen_at), 'is-ok') : tg('eye-slash', 'لم يطّلع بعد', 'is-mut'));
      if (aft(d.fix_opened_at)) out.push(tg('note-pencil', 'فتح الاستكمال · ' + tAgo(d.fix_opened_at), 'is-ok')); else if (aft(d.seen_at)) out.push(tg('note-pencil', 'لم يبدأ الاستكمال', 'is-un'));
    } else if (d.resubmitted_at && DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0) out.push(tg('check-circle', 'استكمل وأرسل · ' + tAgo(d.resubmitted_at), 'is-ok'));
    return out;
  };
  var depTrackCard = function (d) { var dead = DEP_DEAD.indexOf(d.status) >= 0, done = DEP_DONE.indexOf(d.status) >= 0;
    var FW = depFollow(d);
    return el('section', { class: 'egl-card' }, [depTrack(d), FW.length ? el('div', { class: 'par-fw' }, [el('small', { text: 'متابعة الشريك' })].concat(FW)) : null, d.status === 'needs_changes' ? el('div', { class: 'par-rs-w' }, [el('small', { text: 'المطلوب من الشريك' }), reasonsEl(d.return_note, 'violet')]) : null, el('div', { class: 'par-now' + (done ? ' is-ok' : dead ? ' is-bad' : ''), text: 'المطلوب الآن: ' + depNow(d) })]); };
  /* المعاينة: رابط موقّع صالح 5 دقائق ثم يُقفل — تكبير وتصغير وتحريك بالسحب وتدوير، وفصلها في نافذة عائمة تُسحب وتُغيَّر مقاساتها بجانب أي حقل */
  var PV_MS = 5 * 60 * 1000;
  var depPreview = function (S, k, f) {
    var V = S.pv = S.pv && S.pv.id === f.id ? S.pv : { id: f.id, z: 1, rot: 0 };
    var box = el('div', { class: 'par-pv' + (S.pvFloat ? ' is-float' : '') }), stage = el('div', { class: 'par-pv-i' }), cd = el('small', { class: 'par-pv-cd' });
    var img = null, url = '', t0 = 0, tm = null;
    var apply = function () { if (img) img.style.transform = 'scale(' + V.z + ') rotate(' + V.rot + 'deg)'; };
    var tick = function () { var left = PV_MS - (Date.now() - t0); if (!document.body.contains(box)) { clearInterval(tm); return; }
      if (left <= 0) { clearInterval(tm); url = ''; stage.innerHTML = ''; stage.appendChild(el('div', { class: 'egl-empty' }, [tile('clock', 'slate'), el('b', { text: 'انتهت مدة المعاينة (5 دقائق)' }), btn('فتح معاينة جديدة', { ic: 'arrows-clockwise', on: load })])); cd.textContent = 'منتهية'; return; }
      var m = Math.floor(left / 60000), sx = Math.floor(left % 60000 / 1000); cd.textContent = 'صالحة ' + m + ':' + ('0' + sx).slice(-2); };
    var load = function () {
      stage.innerHTML = ''; stage.appendChild(el('span', { class: 'par-mut', text: 'جارٍ تحميل المعاينة…' }));
      api('GET', BASE + '/file/depf/' + f.id).then(function (j) {
        url = j.url; t0 = Date.now(); clearInterval(tm); tm = setInterval(tick, 1000); tick(); stage.innerHTML = '';
        var m = String(f.mime || ''), nm = String(f.name || '').toLowerCase();
        if (/^image\//.test(m) || /\.(jpe?g|png|webp|gif|bmp)$/.test(nm)) { img = el('img', { src: url, alt: f.name || 'مرفق', draggable: 'false' }); apply(); stage.appendChild(img); }
        else if (/pdf/.test(m) || /\.pdf$/.test(nm)) { img = null; stage.appendChild(el('iframe', { class: 'par-pv-f', src: url, title: f.name || 'مرفق' })); }
        else { img = null; stage.appendChild(el('div', { class: 'egl-empty' }, [tile('file-text', 'slate'), el('b', { text: 'لا معاينة لهذا النوع داخل الصفحة' }), btn('فتح الملف', { ic: 'file-text', on: function () { if (url) window.open(url, '_blank'); } })])); }
      }, function (e) { stage.innerHTML = ''; stage.appendChild(note(e.message, true)); });
    };
    /* السحب لتحريك الصورة المكبّرة داخل الإطار */
    var drag = null;
    stage.addEventListener('pointerdown', function (e) { if (!img) return; drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop }; stage.setPointerCapture(e.pointerId); stage.classList.add('is-grab'); });
    stage.addEventListener('pointermove', function (e) { if (!drag) return; stage.scrollLeft = drag.l - (e.clientX - drag.x); stage.scrollTop = drag.t - (e.clientY - drag.y); });
    stage.addEventListener('pointerup', function () { drag = null; stage.classList.remove('is-grab'); });
    stage.addEventListener('wheel', function (e) { if (!img || !e.ctrlKey) return; e.preventDefault(); V.z = Math.min(5, Math.max(0.3, V.z + (e.deltaY < 0 ? 0.2 : -0.2))); apply(); }, { passive: false });
    var ib = function (g, lbl, fn) { return el('button', { type: 'button', class: 'par-pv-b', 'aria-label': lbl, title: lbl, 'data-live-ok': '', onclick: fn }, [ui(g, 16)]); };
    var head = el('div', { class: 'par-pv-tb' }, [cd, /* v1803: بلا اسم الملف — ظاهر في بطاقته فوق */
      el('span', { class: 'par-pv-tools' }, [ib('magnifying-glass-minus', 'تصغير', function () { V.z = Math.max(0.3, V.z - 0.25); apply(); }), ib('magnifying-glass-plus', 'تكبير', function () { V.z = Math.min(5, V.z + 0.25); apply(); }),
        ib('arrows-clockwise', 'تدوير', function () { V.rot = (V.rot + 90) % 360; apply(); }), ib('arrows-out', 'حجم الإطار', function () { V.z = 1; V.rot = 0; apply(); stage.scrollTo(0, 0); }),
        ib('file-text', 'فتح في نافذة جديدة', function () { if (url) window.open(url, '_blank'); else load(); }),
        ib(S.pvFloat ? 'x' : 'squares-four', S.pvFloat ? 'إرجاع المعاينة مكانها' : 'فصل المعاينة في نافذة عائمة', function () { S.pvFloat = !S.pvFloat; draw(k); })])]);
    box.appendChild(head); box.appendChild(stage);
    if (S.pvFloat) { /* نافذة عائمة: تُسحب من شريطها وتُغيَّر مقاساتها من زاويتها، وتبقى ظاهرة أثناء التمرير */
      var P0 = S.pvPos || { x: 24, y: 96, w: 460, h: 560 }; box.style.cssText = 'left:' + P0.x + 'px;top:' + P0.y + 'px;width:' + P0.w + 'px;height:' + P0.h + 'px';
      var mv = null;
      head.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; mv = { x: e.clientX, y: e.clientY, l: box.offsetLeft, t: box.offsetTop }; head.setPointerCapture(e.pointerId); });
      head.addEventListener('pointermove', function (e) { if (!mv) return; var nx = Math.max(0, Math.min(window.innerWidth - 120, mv.l + e.clientX - mv.x)), ny = Math.max(0, Math.min(window.innerHeight - 60, mv.t + e.clientY - mv.y)); box.style.left = nx + 'px'; box.style.top = ny + 'px'; });
      head.addEventListener('pointerup', function () { if (!mv) return; mv = null; S.pvPos = { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight }; });
      if (window.ResizeObserver) new ResizeObserver(function () { if (S.pvFloat && box.offsetWidth) S.pvPos = { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight }; }).observe(box);
    }
    load();
    return box;
  };
  /* «المطابقة والمرفقات» صفحة واحدة: بيانات التحويل مرتّبة (والفارغ «لم يُعبّأ») بجانب المرفقات ومعاينتها */
  var depFields = function (d) {
    var ta = d.to_account || {}, admin = d.created_by && d.created_by !== d.user_id;
    var R = function (l, v) { return el('div', { class: 'par-mf-r' }, [el('span', { text: l }), blank(v) || v === '' ? el('em', { class: 'par-mf-no', text: 'لم يُعبّأ' }) : el('b', {}, [v])]); };
    var G = function (t, g, c, rows) { return el('div', { class: 'par-mf-g' }, [el('div', { class: 'par-mf-h' }, [tile(g, c, 'is-s'), el('b', { text: t })])].concat(rows.filter(Boolean))); };
    return el('div', { class: 'par-mf' }, [
      G('بيانات التحويل', 'coins', 'saffron', [R('المبلغ المحوَّل', ltr(money(d.amount))), R('تاريخ التحويل', d.transfer_date ? day(d.transfer_date) : ''), R('وقت التحويل', d.transfer_time ? ltr(t12(d.transfer_time)) : ''), R('رقم العملية / المرجع', d.ref_no ? ltr(d.ref_no) : '')]),
      G('المحوَّل منه', 'arrow-down', 'blue', [R('البنك', d.from_bank), R('صاحب الحساب', d.payer_type === 'other' ? 'شخص آخر' : d.payer_type === 'self' ? 'الشريك نفسه' : ''), R('اسم صاحب الحساب', d.payer_name),
        R('آخر 4 أرقام', d.payer_last4 ? ltr('•••• ' + d.payer_last4) : ''), d.payer_type === 'other' ? R('الصلة / ملاحظة', d.payer_relation) : null]),
      G('المحوَّل إليه', 'wallet', 'teal', [R('بنك المنصة', ta.bank_name), R('اسم المستفيد', ta.holder_name), R('آخر 4 أرقام', ta.iban_last4 ? ltr('•••• ' + ta.iban_last4) : '')]),
      G('الطلب', 'clipboard-text', 'violet', [R('أدخله', admin ? 'الإدارة' + (d.created_name ? ' — ' + shortN(d.created_name) : '') : 'الشريك'), R('وقت الإرسال', ltr(tAt(d.created_at))), d.resubmitted_at ? R('آخر استكمال', ltr(tAt(d.resubmitted_at))) : null, R('ملاحظات', d.notes)])]);
  };
  var depAttTab = function (S, k, d, can, refresh) {
    var cur = (d.files || []).filter(function (f) { return !f.replaced_at; }), old = (d.files || []).filter(function (f) { return f.replaced_at; });
    var sel = cur.filter(function (f) { return f.id === S.fsel; })[0] || cur[0];
    var pick = function (accept, fn) { var i = el('input', { type: 'file', accept: ACCEPT, multiple: accept ? true : null, style: 'display:none', onchange: function (e) { var fs = [].slice.call(e.target.files || []); if (!fs.length) return; var big = fs.filter(function (x) { return x.size > MAXB(); }); if (big.length) return pop(false, 'ملفات أكبر من ' + UPMB + ' ميغابايت', big.map(function (x) { return x.name; })); fn(fs); } }); document.body.appendChild(i); i.click(); setTimeout(function () { i.remove(); }, 60000); };
    var NM = attNames(d.files);
    /* v1803: بطاقة المرفق — اسمه في المنصة ونوعه في السطر الأول، والحجم والرافع والتاريخ في الثاني؛ والضغط على المعروض لا يعيد تحميله */
    var fc = function (f, isOld) { var on = sel && f.id === sel.id && !isOld; return el('button', { type: 'button', class: 'par-fl par-fl2' + (on ? ' is-on' : '') + (isOld ? ' is-old' : ''), title: f.name || '', 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (isOld) { openFile('depf', f.id); return; } if (on) return; S.fsel = f.id; S.pv = null; draw(k); } },
      [ui('file-text', 16), el('span', { class: 'par-fl-t' }, [el('b', { text: isOld ? 'مرفق مستبدَل' : (NM[f.id] || 'مرفق') }), el('em', { class: 'par-fl-k', text: fKind(f) })]),
        el('small', {}, [f.size ? ltr(fsize(f.size)) : '', f.size ? ' · ' : '', (f.by || '') + ' · ' + day(isOld ? f.replaced_at : f.at)])]); };
    var tools0 = can ? [sel ? btn('استبدال الملف', { ic: 'arrows-clockwise', on: function () { pick(false, function (fs) { act(null, null, async function () { var L = await uploadMany(fs.slice(0, 1)); await rpc('admin_par_deposit_attach', { p_id: d.id, p_files: L }); await api('POST', BASE + '/file-remove', { file: sel.id }); /* v1802: الاستبدال يحذف القديم نهائيًا */ }, function () { S.fsel = null; refresh(); }); }); } }) : null,
      btn('إضافة مرفق', { ic: 'plus', on: function () { pick(true, function (fs) { act(null, null, async function () { var L = await uploadMany(fs); await rpc('admin_par_deposit_attach', { p_id: d.id, p_files: L }); }, refresh); }); } })] : [];
    var att = el('section', { class: 'egl-card par-att' }, [el('div', { class: 'par-ch' }, [tile('file-text', 'teal', 'is-s'), el('b', { text: 'الإيصالات والمرفقات' })]),
      cur.length ? el('div', { class: 'par-files' }, cur.map(function (f) { return fc(f, false); })) : empty('لا مرفقات بعد', 'يرفعها الشريك أو تضيفها الإدارة.', 'file-text'),
      el('div', { class: 'par-acts' }, tools0.filter(Boolean)),
      old.length ? el('div', { class: 'par-files' }, [el('small', { class: 'par-mut', text: 'الملفات المستبدَلة — تبقى في سجل الطلب' })].concat(old.map(function (f) { return fc(f, true); }))) : null,
      sel && !S.pvFloat ? depPreview(S, k, sel) : sel ? el('div', { class: 'par-now', text: 'المعاينة في نافذة عائمة — اسحبها بجانب أي حقل.' }) : null]);
    var data = el('section', { class: 'egl-card' }, [el('div', { class: 'par-ch' }, [tile('list-checks', 'violet', 'is-s'), el('b', { text: 'بيانات المطابقة مع الكشف' })]), depFields(d)]);
    return el('div', { class: 'par-mx' }, [data, att, sel && S.pvFloat ? depPreview(S, k, sel) : null]);
  };
  /* معاينة الرسالة قبل الإرسال — القالب المعتمد بمتغيرات هذا الطلب والنص الحالي: البريد · إشعار الجوال · مركز الإشعارات */
  var mpv = function (sub, req, into) {
    var box = el('div', { class: 'par-mpv' }, [note0('جارٍ تحميل المعاينة…')]);
    if (into) { into.innerHTML = ''; into.appendChild(box); } else drawer({ t: 'معاينة الرسالة قبل الإرسال', sub: sub + ' · لا يُرسل شيء من هنا', g: 'eye', tone: 'teal', wide: true, body: [box] });
    req.then(function (j) {
      box.innerHTML = '';
      var mail = null; if (j.email && j.email.html) { mail = el('iframe', { class: 'par-mpv-mail', title: 'معاينة البريد', sandbox: 'allow-same-origin', referrerpolicy: 'no-referrer' }); mail.srcdoc = j.email.html; }
      var card = function (g, c, h, t, x) { return el('div', { class: 'par-mpv-c' }, [el('small', { class: 'par-mpv-h' }, [ui(g, 15), h]), el('div', { class: 'par-mpv-n' }, [tile(c === 'teal' ? 'bell' : 'device-mobile', c, 'is-s'), el('div', {}, [el('b', { text: t || '' }), el('span', { text: x || '' })])])]); };
      if (j.off) box.appendChild(note0('هذا الإشعار موقوف من «إشعارات الشركاء» في مركز الإعدادات — لن يُرسل.', true));
      box.appendChild(el('div', { class: 'par-mpv-k' }, [el('span', { class: 'egl-pill is-teal', text: (j.code || '') + ' · ' + (j.title || '') }), el('span', { class: 'par-mut', text: 'إلى: ' + ((j.to && j.to.name) || '') + (j.to && j.to.email ? ' · ' + j.to.email : '') })]));
      box.appendChild(el('div', { class: 'par-mpv-g' + (into ? ' is-in' : '') }, [el('div', {}, [el('small', { class: 'par-mpv-h' }, [ui('envelope-simple', 15), 'البريد كما يصل الشريك' + (j.email && j.email.subject ? ' — ' + j.email.subject : '')]), mail || note0('لا معاينة للبريد.')]),
        el('div', { class: 'par-mpv-s' }, [card('device-mobile', 'blue', 'إشعار الجوال', j.push && j.push.title, j.push && j.push.text), card('bell', 'teal', 'مركز الإشعارات في حسابه', j.app && j.app.title, j.app && j.app.text)])]));
    }, function (e) { box.innerHTML = ''; box.appendChild(note0(e.message, true)); });
  };
  /* معاينة الرسالة قبل الإرسال — القالب المعتمد بمتغيرات هذا الطلب والنص الحالي: البريد · إشعار الجوال · مركز الإشعارات */
  var depMsgPv = function (d, kind, note, hold) { mpv(d.dep_no, api('POST', BASE + '/dep-preview', { id: d.id, kind: kind, note: note || '', hold: hold || '' })); };
  /* v1808: إشعار الشريك بكل عملية على محفظته — المعاينة داخل النافذة نفسها، والإرسال بعد نجاح الإجراء مرة واحدة */
  var wPv = function (body, into) { mpv('', api('POST', BASE + '/wallet-preview', body), into); };
  var wNotify = function (ev, id, note) { if (id) api('POST', BASE + '/wallet-notify', { ev: ev, id: String(id), note: note || '' }).catch(function () { /* الإشعار لا يوقف الإجراء */ }); };
  var pvBtn = function (into, body) { return btn('معاينة الإشعار', { ic: 'eye', on: function () { var b = typeof body === 'function' ? body() : body; if (!b) return; wPv(b, into); } }); };
  IVR.wN = wNotify; IVR.pvB = pvBtn; /* v1850: للبطاقات المشتركة (التجديد والإنهاء) وطرح الفرصة */
  var note0 = function (t, bad) { return el('div', { class: 'par-note' + (bad ? ' is-bad' : ''), text: t }); };
  /* القرار — مكانه الوحيد في الطلب: اعتماد وإضافة الرصيد · إعادة للاستكمال · رفض، بالردود الجاهزة من «إعدادات المحفظة»، ولا قرار مختار مسبقًا */
  var DEC3 = [['ok', 'اعتماد وإضافة الرصيد', 'check-circle', 'green'], ['ret', 'إعادة للاستكمال', 'arrow-counter-clockwise', 'saffron'], ['rej', 'رفض الطلب', 'x-circle', 'red']];
  var VIA = el.bind(null, 'div', { class: 'par-via' });
  var viaRow = function () { return VIA([el('small', { text: 'يصل الشريك عبر' })].concat([['envelope-simple', 'البريد'], ['device-mobile', 'إشعار الجوال'], ['bell', 'مركز الإشعارات']].map(function (c) { return el('span', { class: 'par-via-c' }, [ui(c[0], 14), c[1]]); }))); };
  var depDecTab = function (S, k, d, can, refresh) {
    if (!can) { var rs = d.status === 'rejected' ? d.reject_reason : d.status === 'needs_changes' ? d.return_note : '';
      return el('section', { class: 'egl-card par-dec' }, [el('div', { class: 'par-ch' }, [tile('seal-check', 'green', 'is-s'), el('b', { text: 'القرار' })]),
        el('div', { class: 'par-dc-done is-' + st(DEP_ST, d.status)[1] }, [tile(DEP_DONE.indexOf(d.status) >= 0 ? 'check-circle' : d.status === 'rejected' ? 'x-circle' : 'seal-check', st(DEP_ST, d.status)[1]), el('div', {}, [el('b', { text: st(DEP_ST, d.status)[0] }), el('small', { text: [d.decided_name ? shortN(d.decided_name) : '', d.decided_at ? atT(d.decided_at) : ''].filter(Boolean).join(' · ') }), rs ? reasonsEl(rs, d.status === 'rejected' ? 'red' : 'violet') : null])])]); }
    if (!d.received_at) return el('section', { class: 'egl-card par-dec' }, [el('div', { class: 'par-now', text: 'استلم الطلب أولًا من شريط الإجراء — يصل الشريك «استلمنا طلبك»، ثم يُتخذ القرار هنا.' }), viaRow(), el('div', { class: 'par-acts' }, [btn('معاينة رسالة الاستلام', { ic: 'eye', on: function () { depMsgPv(d, 'rcv', ''); } })])]);
    var ret = d.status === 'needs_changes', OPT = DEC3.filter(function (o) { return !ret || o[0] === 'rej'; });
    var F = S.dec = S.dec && S.dec.id === d.id ? S.dec : { id: d.id, c: '', picks: [], other: '', note: '', hm: '', dur: '' };
    var DESC = { ok: 'يُضاف ' + money(d.amount) + ' إلى محفظة الشريك', ret: 'يعود للشريك ليصحّح ويُرفق ما ينقص', rej: 'يُغلق الطلب ولا يُضاف المبلغ' };
    var cards = el('div', { class: 'par-dc', role: 'radiogroup', 'aria-label': 'القرار' }, OPT.map(function (o) { var on = F.c === o[0];
      return el('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', class: 'par-dc-i is-' + o[3] + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { F.c = o[0]; F.picks = []; F.other = ''; F.note = ''; draw(k); } },
        [tile(o[2], o[3]), el('span', {}, [el('b', { text: o[1] }), el('small', { text: DESC[o[0]] })])]); }));
    var lk = F.c === 'ret' ? 'dep_return' : F.c === 'rej' ? 'dep_reject' : '', LR = lk && A.lists ? (A.lists.rows || []).filter(function (r) { return r.list_key === lk && r.active; }) : [];
    /* أكثر من رد: كل رد يُضاف بترقيمه، و«أخرى» نص يكتبه الموظف معها — والنص النهائي قابل للتعديل */
    var compose = function () { var B = F.picks.map(function (c) { var r = LR.filter(function (x) { return x.code === c; })[0]; return r ? (r.body || r.label) : ''; }).filter(Boolean);
      if (F.picks.indexOf('__o') >= 0 && String(F.other || '').trim()) B.push(String(F.other).trim()); F.note = B.length > 1 ? B.map(function (b, i) { return '(' + (i + 1) + ') ' + b; }).join(' ') : (B[0] || ''); };
    var tog = function (c) { var i = F.picks.indexOf(c); if (i >= 0) F.picks.splice(i, 1); else F.picks.push(c); compose(); draw(k); };
    var reps = lk ? el('div', { class: 'par-rl' }, LR.map(function (r) { var on = F.picks.indexOf(r.code) >= 0;
      return el('button', { type: 'button', class: 'par-rc' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { tog(r.code); } }, [el('b', {}, [on ? el('span', { class: 'par-rc-n', text: String(F.picks.indexOf(r.code) + 1) }) : null, r.label]), el('span', { text: r.body || '' })]); })
      .concat([el('button', { type: 'button', class: 'par-rc is-o' + (F.picks.indexOf('__o') >= 0 ? ' is-on' : ''), 'aria-pressed': F.picks.indexOf('__o') >= 0 ? 'true' : 'false', 'data-live-ok': '', onclick: function () { tog('__o'); } }, [el('b', { text: 'أخرى' }), el('span', { text: 'أكتب سببًا من عندي' })])])) : null;
    var oth = lk && F.picks.indexOf('__o') >= 0 ? fld('سببك', el('textarea', { class: 't2-input', rows: '2', maxlength: '300', placeholder: 'اكتب السبب أو المطلوب…', oninput: function (e) { F.other = e.target.value; compose(); var t = P[k].R && P[k].R.querySelector('.par-dec-note'); if (t) t.value = F.note; } }, [F.other || '']), null, true) : null;
    var txt = lk ? fld(F.c === 'ret' ? 'المطلوب من الشريك' : 'سبب الرفض', el('textarea', { class: 't2-input par-dec-note', rows: '4', maxlength: '1000', oninput: function (e) { F.note = e.target.value; } }, [F.note || '']), 'اختر ردًا أو أكثر — يمكنك تعديل النص، ويصل الشريك كما هو', true) : null;
    /* v1808: عند الاعتماد — المبلغ متاح أو مقيّد بمدة من «مدد التقييد» (أو يدوي) */
    var DUR = opts('hold_dur'), holdV = function () { return F.hm === 'available' ? 'available' : F.hm === 'held' ? F.dur : ''; };
    var holdEl = F.c === 'ok' ? el('div', { class: 'par-hch' }, [el('div', { class: 'par-ch2', text: 'بعد الاعتماد يدخل المبلغ محفظة الشريك' }),
      kpis([['available', 'فورًا', 'متاح للسحب', 'check-circle', 'green'], ['held', 'بمدة أو يدويًا', 'مقيّد', 'lock-key', 'saffron']], F.hm, function (v) { F.hm = v; if (v !== 'held') F.dur = ''; draw(k); }),
      F.hm === 'held' ? fld('مدة التقييد', chips(DUR, F.dur, function (v) { F.dur = v; draw(k); }), 'بعد المدة يُفك تلقائيًا ويصل الشريك إشعار — «يدوي» يبقى حتى يُضغط «فك التقييد» في كشفه', true) : null]) : null;
    var LBL = { ok: 'اعتماد وإضافة الرصيد', ret: 'إعادة الطلب للشريك', rej: 'رفض الطلب' };
    var go = F.c ? btn(LBL[F.c], { cls: F.c === 'rej' ? 'par-danger' : 'is-pri', ic: F.c === 'ok' ? 'check-circle' : F.c === 'ret' ? 'paper-plane-tilt' : 'x-circle', on: function () {
      if (F.c !== 'ok' && blank(F.note)) return pop(false, 'اختر ردًا جاهزًا أو اكتب الملاحظة', []);
      if (F.c === 'ok' && !holdV()) return pop(false, 'اختر: متاح أو مقيّد', [F.hm === 'held' ? 'واختر مدة التقييد.' : 'قبل إضافة المبلغ للمحفظة.']);
      act(go, null, async function () {
        if (F.c === 'ok') { for (var i = 0, Q2 = ['approved', 'credited']; i < Q2.length; i++) { if (DEP_SEQ.indexOf(Q2[i]) > DEP_SEQ.indexOf(d.status)) await rpc('admin_par_deposit_decide', { p_id: d.id, p_status: Q2[i], p_reason: null, p_hold: Q2[i] === 'credited' ? holdV() : null }); } }
        else if (F.c === 'ret') await rpc('admin_par_deposit_return', { p_id: d.id, p_note: F.note.trim() });
        else await rpc('admin_par_deposit_decide', { p_id: d.id, p_status: 'rejected', p_reason: F.note.trim() });
        depNotify(d.id); S.dec = null;
        pop(true, F.c === 'ok' ? (holdV() === 'available' ? 'أُضيف المبلغ إلى محفظة الشريك — متاح' : 'أُضيف المبلغ إلى محفظة الشريك — مقيّد') : F.c === 'ret' ? 'أُعيد الطلب للشريك' : 'رُفض الطلب', [d.dep_no + ' · وصل الشريك إشعار بالبريد والجوال ومركز الإشعارات']);
      }, refresh); } }) : null;
    return el('section', { class: 'egl-card par-dec' }, [el('div', { class: 'par-ch' }, [tile('seal-check', 'green', 'is-s'), el('b', { text: 'القرار' })]),
      ret ? el('div', { class: 'par-now par-rcl' }, [el('span', { text: 'الطلب عند الشريك للاستكمال — اسحبه منه لتكمل قرارك، أو ارفضه.' }),
        btn('سحب الطلب من الشريك', { ic: 'arrow-counter-clockwise', on: function (ev) { var b0 = ev && ev.currentTarget; /* v1805: يعود الطلب لحالته قبل الإعادة ويُسجَّل «سُحب من الشريك» */
          act(b0, null, async function () { var r = await rpc('admin_par_deposit_recall', { p_id: d.id }); wNotify('recall', d.id); S.dec = null; pop(true, 'سُحب الطلب من الشريك', [d.dep_no + ' · عاد إلى «' + st(DEP_ST, (r && r.status) || 'verifying')[0] + '» — ولا يعدّله الشريك']); }, refresh); } })]) : null, cards,
      lk ? el('div', { class: 'par-ch2', text: 'الردود الجاهزة — اختر ردًا أو أكثر' }) : null, reps, oth, txt, holdEl, F.c ? viaRow() : null, go ? el('div', { class: 'par-acts' }, [go, btn('معاينة الرسالة قبل الإرسال', { ic: 'eye', on: function () { if (F.c !== 'ok' && blank(F.note)) return pop(false, 'اختر ردًا جاهزًا أو اكتب الملاحظة', ['المعاينة بالنص الذي سيصل الشريك.']); if (F.c === 'ok' && !holdV()) return pop(false, 'اختر: متاح أو مقيّد أولًا', ['المعاينة بالنص الذي سيصل الشريك.']); depMsgPv(d, F.c, F.note, holdV()); } })]) : null]);
  };
  var DEP_SEQ = ['pending_receipt', 'pending_review', 'verifying', 'pending_approval', 'approved', 'credited', 'completed'];
  var depReqView = function (S, k) {
    var x = S.x;
    if (!x) { if (!S.busy) { S.busy = true; rpc('admin_par_deposit', { p_id: S.id }).then(function (j) { S.busy = false; if (j.dep && j.dep.id === S.id) { S.x = j; draw(k); } }, function (e) { S.busy = false; S.id = null; P[k].err = e.message; draw(k); }); } return [note('جارٍ التحميل…')]; }
    var d = x.dep, Q = eqk(), T = S.tab || 'req', open = DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0, can = !!x.can_decide && open;
    var refresh = function () { S.x = null; S.busy = false; reload(k); };
    var curF = (d.files || []).filter(function (f) { return !f.replaced_at; });
    var chip = function (g, l, v) { return el('span', { class: 'eg12-chip' }, [ui(g, 16), l + ': ', el('b', {}, [v])]); };
    var chipsL = [chip('coins', 'المبلغ', ltr(money(d.amount))), d.last_partner ? chip('user-circle', 'آخر إجراء للشريك', noTash(d.last_partner.text) + ' · ' + tAgo(d.last_partner.at)) : null,
      d.created_by && d.created_by !== d.user_id ? el('span', { class: 'eg12-chip' }, ['بإدخال الإدارة']) : null];
    var acts = [];
    if (can && !d.received_at) acts.push(btn('استلام الطلب', { cls: 'is-pri', ic: 'check-circle', on: function () { act(null, null, function () { return rpc('admin_par_deposit_receive', { p_id: d.id }).then(function (r) { depNotify(d.id); return r; }); }, function () { pop(true, 'استُلم الطلب', ['أصبحت مسؤولًا عنه وحالته «جاري التحقق».']); S.tab = 'req'; refresh(); }); } }));
    var asgN = d.assigned_name || '', rcv = !!d.received_at;
    var tone = DEP_DONE.indexOf(d.status) >= 0 || d.status === 'approved' ? 'ok' : DEP_DEAD.indexOf(d.status) >= 0 ? 'bad' : 'warn';
    var who = el('span', { class: 'eg13-who' + (asgN ? ' is-ok' : ' is-none') }, [ui(rcv ? 'seal-check' : 'user-circle', 16), el('span', {}, [el('small', { text: rcv && d.received_name === asgN ? 'استلمه' : 'المسؤول' }), el('b', { text: asgN || 'لم يُسند بعد' })])]);
    var bar = el('div', { class: 'eg13-act' }, [el('div', { class: 'eg13-act-n is-' + tone }, [el('small', { text: 'الحالة' }), el('b', { text: st(DEP_ST, d.status)[0] })]), el('div', { class: 'eg13-act-b' }, acts),
      el('div', { class: 'eg13-act-s' }, [who, btn('ملف الشريك', { ic: 'user-circle', cls: 'eg13-cl', on: function () { try { window.__teraApp.clientFile(d.user_id); } catch (e) { void e; } } })])]);
    var asg = null; try { if (window.__teraApp.asgLine) asg = el('div', { class: 'pq-asg' }, [window.__teraApp.asgLine({ id: d.id, req_no: d.dep_no, user_id: d.user_id, created_at: d.created_at, __after: async function () { S.x = null; S.busy = false; await reload(k); } }, function () { if (S.x && S.x.dep.id === d.id && document.body.contains(P[k].R)) draw(k); }, 'par_dep')]); } catch (e) { asg = null; }
    var hd = el('section', { class: 'eg12-hd eg13-hd' }, [el('div', { class: 'eg12-hd-r' }, [el('span', { class: 'eg12-av', 'aria-hidden': 'true', text: String((d.partner && d.partner.full_name) || '؟').trim().charAt(0) }),
      el('div', { class: 'eg12-id' }, [el('small', {}, [el('span', { class: 'eg-nw', text: 'طلب إيداع' }), ' · ', ltr(d.dep_no), ' · ', el('span', { class: 'eg-nw', text: 'أُرسل ' + atT(d.created_at) })]), el('h2', { text: (d.partner && d.partner.full_name) || '—' })])]),
      el('div', { class: 'eg12-chips' }, chipsL.filter(Boolean)), bar, asg]);
    var ST3 = [['req', 'المطابقة والمرفقات', 'list-checks', ['ok', 'بيانات التحويل · ' + curF.length + (curF.length === 1 ? ' ملف' : ' ملفات')]],
      ['dec', 'القرار', 'seal-check', DEP_DONE.indexOf(d.status) >= 0 ? ['ok', 'أُضيف الرصيد'] : DEP_DEAD.indexOf(d.status) >= 0 ? ['ok', st(DEP_ST, d.status)[0]] : !rcv ? ['off', 'بعد الاستلام'] : d.status === 'needs_changes' ? ['w', 'عند الشريك للاستكمال'] : ['w', 'اعتماد · إعادة · رفض']]];
    var COL = { req: 'violet', dec: 'green' }, N = ST3.length;
    var path = el('nav', { class: 'eg13-path pq-path', 'aria-label': 'أقسام الطلب', style: Q ? Q.rows(N) : '' }, ST3.map(function (t, i) { var on = T === t[0], dd = t[3][0];
      return el('button', { type: 'button', class: 'eg13-st' + (dd === 'ok' ? ' is-done' : dd === 'w' ? ' is-now' : ' is-off') + (on ? ' is-on' : '') + (dd === 'ok' && i + 1 < N ? ' is-lk' : '') + (Q ? Q.r2(i, N) : ''), 'aria-current': on ? 'page' : null, 'data-live-ok': '', onclick: function () { S.tab = t[0]; draw(k); } },
        [el('i', { 'aria-hidden': 'true', class: 'eg13-st-ic' }, [tsv(t[2], dd === 'off' ? 'slate' : COL[t[0]])]), el('b', { text: t[1] }), el('small', { text: t[3][1] })]); }).concat([el('span', { class: 'eg13-sep', 'aria-hidden': 'true' }),
      el('button', { type: 'button', class: 'eg13-tool' + (T === 'log' ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { S.tab = 'log'; draw(k); } }, [el('span', { class: 'eg13-tic', 'aria-hidden': 'true' }, [ui('clock-counter-clockwise', 18)]), el('b', { text: 'السجل' }), el('small', { text: 'أحداث الطلب' })])]));
    var body;
    if (T === 'req' || T === 'att') body = depAttTab(S, k, d, can, refresh);
    else if (T === 'dec') body = depDecTab(S, k, d, can, refresh);
    else if (T === 'log') { var U = (x.log || []).map(function (l) { return [l.at, noTash(l.text) + (l.to ? ' — ' + st(DEP_ST, l.to)[0] : '') + (l.files ? ' (' + l.files + ')' : '') + (l.note ? ' · ' + l.note : ''), l.by || 'النظام']; });
      body = Q && Q.logList ? el('section', { class: 'eg9-card pq-logc' }, [el('div', { class: 'eg9-card-h' }, [el('span', { class: 'eg9-card-ic', 'aria-hidden': 'true' }, [ui('clock-counter-clockwise', 18)]), el('h3', { text: 'السجل' })]), Q.logList(U)])
        : card('السجل', 'clock-counter-clockwise', 'navy', [list(U.map(function (r) { return row({ g: 'clock-counter-clockwise', tone: 'slate', t: r[1], meta: [['', atT(r[0])], ['', r[2]]] }); }), 'لا أحداث', '')]); }
    return [el('div', { class: 'par-acts' }, [btn('قائمة الإيداعات', { ic: 'caret-right', on: function () { S.id = null; S.x = null; S.tab = ''; draw(k); } })]), hd, depTrackCard(d), path, body];
  };
  var depNew = function (k) {
    var F = depNewF(''); F.__admin = true; F.user = '';
    var box = el('div', { class: 'par-depdr' }), o = { admin: true, partners: A.pt, accounts: (A.bk && A.bk.rows) || [], banks: (A.bk && A.bk.banks) || [], me: '' };
    var paint = function () { var p = (A.pt || []).filter(function (x) { return x.id === F.user; })[0]; o.me = p ? p.full_name || '' : ''; box.innerHTML = ''; depSections(F, o).forEach(function (n) { box.appendChild(n); }); };
    o.redraw = paint;
    var save = btn('حفظ الإيداع', { cls: 'is-pri', ic: 'check', on: function () {
      if (!depGo(F)) { paint(); d.msg('أكمل الحقول المطلوبة.'); scrollMiss(box); return; }
      act(save, d, async function () { var r = await rpc('admin_par_deposit_submit', { p_user: F.user, p: depPayload(F) }); var L = await uploadMany(F.files); await rpc('admin_par_deposit_attach', { p_id: r.id, p_files: L }); depNotify(r.id);
        pop(true, 'أُدخل الإيداع ' + r.dep_no, ['اعتمده من لوحة الطلب لإضافة المبلغ إلى محفظة الشريك.']); }, function () { reload(k); });
    } });
    paint();
    var d = drawer({ t: 'إيداع باسم شريك', sub: 'رقم الطلب يُولَّد تلقائيًا — يمرّ بالمراجعة والاعتماد', g: 'arrow-down', tone: 'green', wide: true, body: [box], foot: [save] });
  };
  /* قائمة الطلبات بقالب قائمة «عرض سعر مبدئي» نفسه (egl-row4): الرأس ← بطاقات الحالات ← البحث و«المسند إليّ» ← بطاقة لكل طلب (الاسم والوسوم · المبلغ · مسار المراحل · الحالة والتالي · فتح الطلب) */
  var depBack = function (d) { return !!d.resubmitted_at && ['verifying', 'pending_approval', 'approved'].indexOf(d.status) >= 0; };
  var DEP_NEXT = { pending_receipt: 'الشريك يرفع الإيصال', pending_review: 'استلم الطلب وابدأ المطابقة', verifying: 'طابق مع الكشف واتخذ القرار', needs_changes: 'بانتظار استكمال الشريك', pending_approval: 'بانتظار الاعتماد', approved: 'أضف المبلغ إلى المحفظة', credited: 'أُضيف المبلغ — اكتمل', completed: 'اكتمل', rejected: 'رُفض الطلب — اكتمل', cancelled: 'ألغاه الشريك' };
  var depRow = function (d, go) {
    var tone = st(DEP_ST, d.status)[1], nm = (d.partner && d.partner.full_name) || '—', live = DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0, nf = (d.files || []).filter(function (f) { return !f.replaced_at; }).length;
    var fresh = d.last_partner && d.received_at && new Date(d.last_partner.at) > new Date(d.received_at) && live, back = depBack(d);
    var tag = function (kids, cls) { return el('span', { class: 'egl-tag' + (cls ? ' ' + cls : '') }, kids); };
    return el('article', { class: 'egl-row egl-row4 is-' + tone, tabindex: '0', onclick: function (ev) { if (ev.target.closest('button')) return; go(); }, onkeydown: function (ev) { if (ev.key === 'Enter') go(); } }, [
      el('span', { class: 'egl-av', 'aria-hidden': 'true', text: String(nm).trim().charAt(0) || '؟' }),
      el('div', { class: 'egl-body' }, [
        el('div', { class: 'egl-l1 egl-l1v' }, [el('b', { class: 'egl-nm', text: nm }), el('span', { class: 'egl-tags' }, [tag([ltr(d.dep_no)]), tag([ui('calendar-blank', 13), 'أُرسل ', ltr(tAt(d.created_at))], 'is-dt'),
          d.created_by && d.created_by !== d.user_id ? tag([ui('user', 13), 'بإدخال الإدارة'], 'is-mut') : null, d.status === 'pending_review' && !d.received_at ? tag(['بانتظار الاستلام'], 'is-un') : null,
          back ? tag([ui('arrow-counter-clockwise', 13), 'عاد بعد الاستكمال'], 'par-tag-back') : fresh ? tag([ui('bell', 13), 'جديد من الشريك'], 'is-un') : null].concat(depFollow(d), [tag([ui('users-three', 13), d.assigned_name ? 'المسؤول: ' + d.assigned_name : 'غير مسند'], d.assigned_name ? 'par-tag-asg' : 'is-mut')]))]),
        el('div', { class: 'egl-l2' }, [el('span', { class: 'egl-mny' }, [el('small', { text: 'المبلغ' }), el('b', {}, [ltr(money(d.amount))])]),
          el('span', { class: 'egl-mny' }, [el('small', { text: 'من' }), el('b', {}, [d.from_bank || '—', d.payer_last4 ? ' ' : '', d.payer_last4 ? ltr('•••• ' + d.payer_last4) : ''])]),
          el('span', { class: 'egl-mny' }, [el('small', { text: 'التحويل' }), el('b', {}, [d.transfer_date ? day(d.transfer_date) : '—'])]),
          el('span', { class: 'egl-mny' }, [el('small', { text: 'المرفقات' }), el('b', { text: String(nf) })]),
          d.status === 'rejected' ? el('span', { class: 'egl-mny is-rej' }, [el('b', { text: 'رُفض' })]) : DEP_DONE.indexOf(d.status) >= 0 ? el('span', { class: 'egl-mny is-ok' }, [el('b', { text: 'أُضيف الرصيد' })]) : null]),
        depTrack(d),
        el('div', { class: 'egl-cap is-' + tone }, [el('b', { text: st(DEP_ST, d.status)[0] }), el('span', { text: 'التالي: ' + (back ? 'عاد بعد الاستكمال — راجعه واتخذ القرار' : DEP_NEXT[d.status] || '') })]),
        d.status === 'needs_changes' ? reasonsEl(d.return_note, 'violet') : null]),
      el('div', { class: 'egl-go4' }, [btn(live ? 'فتح الطلب' : 'عرض الطلب', { cls: live ? 'is-pri' : '', on: go })])]);
  };
  page('par-dep', 'طلب إيداع', ['arrow-down', 'teal'], 'par', function (S) {
    if (S.id) return depReqView(S, 'par-dep');
    var J = A.dep, rows = J ? J.rows || [] : null;
    if (!S.fInit) { S.f = 'rev'; S.fInit = true; } /* تفتح دائمًا على الطلبات الجديدة */
    var F = [['all', 'كل الطلبات', null, 'stack', 'k-char'], ['rev', 'بانتظار المراجعة', ['pending_receipt', 'pending_review'], 'hourglass-medium', 'k-yellow'], ['ver', 'جاري التحقق', ['verifying', 'pending_approval', 'approved'], 'magnifying-glass', 'k-blue'], ['ret', 'بانتظار الاستكمال', ['needs_changes'], 'arrow-counter-clockwise', 'k-purple'], ['done', 'تمت إضافة الرصيد', ['credited', 'completed'], 'check-circle', 'k-green'], ['rej', 'مرفوضة وملغاة', ['rejected', 'cancelled'], 'x-circle', 'k-grey']];
    var f = F.filter(function (x) { return x[0] === S.f; })[0] || F[0], liveR = rows ? rows.filter(function (d) { return DEP_DONE.concat(DEP_DEAD).indexOf(d.status) < 0; }) : [];
    /* الإسناد: المسند إليّ · غير مسند · كل موظف باسمه — والعائدة بعد الاستكمال بأيقونتها */
    var ASG = [['', 'الكل', 'stack', liveR.length], ['me', 'المسند إليّ', 'user', liveR.filter(function (d) { return d.assigned_to === J.me; }).length], ['none', 'غير مسند', 'user-circle', liveR.filter(function (d) { return !d.assigned_to; }).length]];
    liveR.forEach(function (d) { if (d.assigned_to && d.assigned_to !== J.me && !ASG.some(function (a) { return a[0] === d.assigned_to; })) ASG.push([d.assigned_to, shortN(d.assigned_name), 'users-three', liveR.filter(function (x) { return x.assigned_to === d.assigned_to; }).length]); });
    var backN = rows ? rows.filter(depBack).length : 0;
    var asgOk = function (d) { return !S.asg ? true : S.asg === 'me' ? d.assigned_to === J.me : S.asg === 'none' ? !d.assigned_to : d.assigned_to === S.asg; };
    var vis = rows ? search(rows.filter(function (d) { return asgOk(d) && (!S.back || depBack(d)) && (!f[2] || f[2].indexOf(d.status) >= 0); }), S.q, function (d) { return [d.dep_no, d.partner && d.partner.full_name, d.partner && d.partner.tera_id, d.ref_no, d.payer_name, d.payer_last4]; }) : null;
    var qIn = el('input', { class: 'egl-q-in', type: 'search', placeholder: 'ابحث برقم الطلب أو اسم الشريك أو اسم المحوِّل أو آخر 4 أرقام', 'aria-label': 'بحث في طلبات الإيداع', value: S.q || '', 'data-q': 'par-dep', oninput: function (e) { S.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(function () { draw('par-dep'); var i = P['par-dep'].R.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); } });
    var lst = el('div', { class: 'egl-list' }, vis === null ? [el('div', { class: 'egl-empty' }, [el('b', { text: 'جارٍ التحميل…' })])] : vis.length ? vis.map(function (d) { return depRow(d, function () { open('par-dep', d.id, d.dep_no + ' — ' + ((d.partner && d.partner.full_name) || '')); }); })
      : [el('div', { class: 'egl-empty' }, [tile('check-circle', 'green'), el('b', { text: rows.length ? 'لا طلبات في «' + f[1] + '»' : 'لا طلبات بعد' }), el('small', { text: rows.length ? 'لا شيء هنا الآن.' : 'تظهر هنا إيداعات الشركاء فور إرسالها.' })])]);
    return [head('', 'إيداع يرسله الشريك بإيصاله ← الاستلام والمطابقة مع الكشف ← القرار وإضافة الرصيد إلى محفظته.', 'arrow-down', 'green', [J && J.can_decide ? btn('إيداع باسم شريك', { cls: 'is-pri', ic: 'plus', on: function () {
        Promise.all([partners(), rpc('admin_par_banks').then(function (j) { A.bk = j; })]).then(function () { depNew('par-dep'); }, function (e) { pop(false, 'تعذّر الفتح', [e.message]); }); } }) : null]),
      kpis(F.map(function (x) { return [x[0], x[1], cnt(rows, function (d) { return !x[2] || x[2].indexOf(d.status) >= 0; }), x[3], x[4]]; }).concat([backN ? ['back', 'عادت بعد الاستكمال', backN, 'arrow-counter-clockwise', 'k-purple'] : null]), S.back ? 'back' : (S.f || 'all'), function (v) { S.back = v === 'back'; S.f = v === 'back' ? 'all' : v; draw('par-dep'); }), /* v1875: «عادت بعد الاستكمال» بلاطة مع الحالات لا زرًا منفصلًا */
      el('section', { class: 'egl-card' }, [el('div', { class: 'egl-tools' }, [el('label', { class: 'egl-q' }, [ui('magnifying-glass', 18), qIn])]),
        el('div', { class: 'par-asg', role: 'group', 'aria-label': 'المسؤول' }, [el('small', { text: 'المسؤول' })].concat(ASG.map(function (a) { var on = (S.asg || '') === a[0];
          return el('button', { type: 'button', class: 'par-chip is-btn' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { S.asg = a[0]; draw('par-dep'); } }, [ui(a[2], 14), a[1] + ' (' + a[3] + ')']); }))), lst])];
  }, function () { return Promise.all([rpc('admin_par_deposits', { p_status: null }).then(function (j) { A.dep = j; }), lists()]); });

  /* المعاملات المالية — دفتر الحركات لكل الشركاء */
  page('par-tx', 'المعاملات المالية', ['list-checks', 'teal'], 'par', function (S) { if (S) return toStmt('par-stmt', 'all');
    var all = A.led ? A.led.rows || [] : null;
    var F = [['all', 'الكل', 'stack', 'teal']].concat(Object.keys(LK).map(function (x) { return [x, LK[x][0], LK[x][1], LK[x][2]]; }));
    var R = all ? search(all.filter(function (l) { return S.f === 'all' || l.kind === S.f; }), S.q, function (l) { return [l.descr, l.partner && l.partner.full_name, l.partner && l.partner.tera_id]; }) : null;
    return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (l) { return x[0] === 'all' || l.kind === x[0]; }), x[2], x[3]]; }), S.f, function (v) { S.f = v; draw('par-tx'); }),
      tools('par-tx', 'بحث في البيان أو اسم الشريك…'), note('آخر 500 حركة. كشف كل شريك ورصيده في «كشف الحساب الموثق».'), list(R && R.map(function (l) { return ledRow(l, true); }), 'لا معاملات', '')];
  }, function () { return rpc('admin_par_ledger', { p_user: null }).then(function (j) { A.led = j; }); });

  /* الأرباح الدورية — صرف دفعات الجداول (هنا وحده) */
  page('par-profit', 'الأرباح الدورية', ['coins', 'teal'], 'par', function (S) {
    var J = A.due, all = J ? J.rows || [] : null;
    /* v1874: صرف الدفعة — نافذة واحدة (التاريخ · المحفظة أو تحويل مباشر بإيصال) */
    var payDr = function (s) {
          /* v1873: الصرف بتاريخه — إلى المحفظة (متاح أو مقيّد) أو تحويل مباشر بإيصال وعملته وسعر صرفه — ويُقيَّد في الكشف (ما دخل وما خرج) */
          var today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), H = { to: '', hm: '', dur: '', date: s.due_date && s.due_date < today ? s.due_date : today, cur: 'SAR', code: '', amt: String(Number(s.total) || ''), rate: '1', method: '', ref: '', note: '', file: null };
          var grp = function (t, x, h) { return el('div', { class: 'par-fld is-w' }, [el('span', { text: t }), x, h ? el('small', { text: h }) : null]); }, Kp = kit(), hb = el('div'), pv = el('div', { class: 'par-dpv' }), hv = function () { return H.hm === 'available' ? 'available' : H.hm === 'held' ? H.dur : ''; };
          var curC = function () { return H.cur === 'SAR' ? 'SAR' : String(H.code || '').trim().toUpperCase(); };
          var sar = function () { var a = nOf(H.amt), r = H.cur === 'SAR' ? 1 : nOf(H.rate); return a > 0 && r > 0 ? Math.round(a * r * 100) / 100 : 0; };
          var dateBox = el('div', { class: 't2 wz-t2' }); dateBox.appendChild(Kp ? Kp.datePick({ value: H.date, title: 'تاريخ الصرف', onChange: function (v) { H.date = v; paintH(); } }) : inp('date', H.date, { on: function (e) { H.date = e.target.value; paintH(); } }));
          var paintH = function () { hb.innerHTML = '';
            hb.appendChild(kpis([['wallet', 'إلى المحفظة', 'يُضاف لرصيده', 'wallet', 'teal'], ['bank', 'تحويل مباشر', 'لحسابه البنكي بإيصال', 'bank', 'violet']], H.to, function (v) { H.to = v; paintH(); }));
            if (H.date > today) hb.appendChild(el('div', { class: 'oc-st is-warn' }, [tile('warning', 'saffron', 'is-s'), el('span', {}, [el('em', { text: 'تاريخ الصرف' }), el('b', { text: 'لا يكون بعد اليوم' }), el('small', { text: 'اختر اليوم أو تاريخًا سابقًا — يُقيَّد في الكشف بتاريخه.' })])]));
            else if (s.due_date && H.date < s.due_date) hb.appendChild(el('div', { class: 'oc-st is-warn' }, [tile('warning', 'saffron', 'is-s'), el('span', {}, [el('em', { text: 'انتبه' }), el('b', { text: 'تاريخ الصرف قبل موعد استحقاق الدفعة (' + day(s.due_date) + ')' }), el('small', { text: 'إن كان صرفًا مبكرًا فأكمل.' })])]));
            if (H.to === 'wallet') { hb.appendChild(grp('يدخل المبلغ محفظة الشريك', kpis([['available', 'فورًا', 'متاح للسحب', 'check-circle', 'green'], ['held', 'بمدة أو يدويًا', 'مقيّد', 'lock-key', 'saffron']], H.hm, function (v) { H.hm = v; if (v !== 'held') H.dur = ''; paintH(); })));
              if (H.hm === 'held') hb.appendChild(grp('مدة التقييد', chips(opts('hold_dur'), H.dur, function (v) { H.dur = v; paintH(); }), 'بعد المدة يُفك تلقائيًا — «يدوي» حتى يُضغط «فك التقييد»')); }
            if (H.to === 'bank') { var S2 = sar(), diff = S2 && Math.abs(S2 - Number(s.total)) >= 0.01;
              hb.appendChild(el('div', { class: 'pd-g pd-2' }, [grp('عملة التحويل', chips([['SAR', 'ريال سعودي'], ['other', 'عملة أخرى']], H.cur, function (v) { H.cur = v; if (v === 'SAR') H.rate = '1'; paintH(); })),
                H.cur === 'other' ? fld('رمز العملة', inp('text', H.code, { on: function (e) { H.code = e.target.value; }, ph: 'USD', ltr: true }), 'مثل USD أو EUR', true) : null]));
              hb.appendChild(el('div', { class: 'pd-g pd-3' }, [fld('المبلغ المحوّل' + (H.cur === 'SAR' ? ' (ر.س)' : ''), inp('text', H.amt, { num: true, ltr: true, on: function (e) { H.amt = e.target.value; eq.textContent = money(sar()); } }), null, true),
                H.cur === 'other' ? fld('سعر الصرف (ر.س لكل وحدة)', inp('text', H.rate, { num: true, ltr: true, on: function (e) { H.rate = e.target.value; eq.textContent = money(sar()); } }), null, true) : null,
                grp('المعادل بالريال', eq = el('b', { class: 'par-amt is-db', text: money(S2) }), 'يُخصم من المحفظة بعد إضافة الدفعة')].filter(Boolean)));
              if (diff) hb.appendChild(el('div', { class: 'oc-st is-warn' }, [tile('warning', 'saffron', 'is-s'), el('span', {}, [el('em', { text: 'انتبه' }), el('b', { text: 'المعادل بالريال يختلف عن قيمة الدفعة (' + money(s.total) + ')' }), el('small', { text: 'يبقى الفرق في رصيد المحفظة أو يُخصم منه — وإن أردت فأكمل.' })])]));
              hb.appendChild(el('div', { class: 'pd-g pd-2' }, [fld('نوع التحويل', inp('text', H.method, { on: function (e) { H.method = e.target.value; }, ph: 'تحويل بنكي' }), null, true), fld('رقم العملية / المرجع', inp('text', H.ref, { on: function (e) { H.ref = e.target.value; } }), null, true)]));
              hb.appendChild(fld('إيصال التحويل', el('input', { type: 'file', accept: ACC_P, onchange: function (e) { H.file = e.target.files[0] || null; } }), 'صورة أو PDF حتى ' + UPMB + ' ميغابايت — مطلوب', true)); } };
          var eq; paintH();
          var body = function () { if (!H.to) { d.msg('اختر: إلى المحفظة أو تحويل مباشر.'); return null; } if (!H.date || H.date > today) { d.msg('اختر تاريخ الصرف (اليوم أو قبله).'); return null; }
            if (H.to === 'wallet' && !hv()) { d.msg(H.hm === 'held' ? 'اختر مدة التقييد.' : 'اختر: متاح أو مقيّد.'); return null; }
            if (H.to === 'bank') { if (!(nOf(H.amt) > 0)) { d.msg('اكتب المبلغ المحوّل.'); return null; } if (H.cur === 'other' && (!/^[A-Z]{3}$/.test(curC()) || !(nOf(H.rate) > 0))) { d.msg('اكتب رمز العملة (3 أحرف) وسعر الصرف.'); return null; } if (!H.file) { d.msg('أرفق إيصال التحويل.'); return null; } if (!pOk(H.file)) { d.msg('أرفق صورة أو ملف PDF.'); return null; } }
            d.msg(''); return { ev: 'profit', id: s.id, hold: H.to === 'wallet' ? hv() : 'available' }; };
          var d = drawer({ t: 'صرف الدفعة ' + s.seq + ' — ' + s.req_no, sub: (s.partner && s.partner.full_name) || '', g: 'coins', tone: 'green', wide: true, body: [kv([['الاستحقاق', day(s.due_date)], ['رأس المال', money(s.capital)], ['الربح', money(s.profit)], ['الإجمالي', money(s.total)]]),
              grp('تاريخ الصرف', dateBox, 'يُقيَّد في كشف الحساب بهذا التاريخ، ويُحفظ تاريخ التسجيل وحده'), grp('طريقة الصرف', hb),
              note('تُقيَّد الدفعة في الكشف «أرباح» دائنًا، وعند التحويل المباشر «حوالة أرباح» مدينًا بالمعادل بالريال — فيظهر ما دخل وما خرج. إشعار «أُضيفت أرباح إلى محفظتك» يصل عند الصرف إلى المحفظة فقط. لا يُلغى الصرف بعد تنفيذه.'), viaRow(), pv],
            foot: [btn('تأكيد الصرف', { cls: 'is-pri', ic: 'check', on: function (e) { if (!body()) return; act(e.currentTarget, d, async function () { var rp = H.to === 'bank' ? await upload(H.file) : null;
              await rpc('admin_par_schedule_payout', { p_id: s.id, p: { to: H.to, date: H.date, hold: hv() || null, currency: curC(), amount: H.to === 'bank' ? nOf(H.amt) : null, rate: H.to === 'bank' ? (H.cur === 'SAR' ? 1 : nOf(H.rate)) : null, amount_sar: H.to === 'bank' ? sar() : null, method: H.method, ref: H.ref, receipt: rp } });
              if (H.to === 'wallet') wNotify('profit', s.id); }, function () { reload('par-profit'); }); } }), pvBtn(pv, function () { var b = body(); if (b && H.to === 'bank') { d.msg('التحويل المباشر بلا إشعار للشريك — الإشعار عند الصرف إلى المحفظة فقط.'); return null; } return b; })] }); };
    return profitView(all, S, 'par-profit', { admin: true, canPay: J && J.can_pay, pay: payDr, ph: 'بحث برقم المشاركة أو الفرصة أو اسم الشريك…' });
  }, function () { return Promise.all([rpc('admin_par_due', { p_status: null }).then(function (j) { A.due = j; }), lists()]); });

  /* طلبات السحب (المفتوحة) — القرار والتنفيذ بإيصال · وسجل السحوبات (المغلقة) */
  var wdDecide = function (w, k) {
    var F = { s: '', reason: '', file: null }, NEXT = w.status === 'partner' ? [] : ['review', 'approved', 'transferring', 'completed'].filter(function (s) { return s !== w.status; }); /* v1875: بانتظار موافقة الشريك — لا نقل قبلها، والإلغاء بالرفض */
    var box = el('div'), paintC = function () { box.innerHTML = ''; box.appendChild(chips(NEXT.map(function (s) { return [s, WD_ST[s][0]]; }), F.s, function (v) { F.s = v; paintC(); })); }; paintC();
    var done = function () { reload(k); };
    var save = btn('حفظ الحالة', { cls: 'is-pri', ic: 'check', on: function () { if (!F.s) return d.msg('اختر الحالة التالية.'); if (F.s === 'completed' && !F.file && !w.receipt_path) return d.msg('أرفق إيصال التحويل لإتمام الطلب.');
      act(save, d, async function () { var p = F.file ? await upload(F.file) : null; await rpc('admin_par_withdraw_decide', { p_id: w.id, p_status: F.s, p_reason: null, p_receipt: p }); wNotify('wd', w.id); }, done); } });
    var rej = btn('رفض', { cls: 'par-danger', ic: 'x-circle', on: function () { if (blank(F.reason)) return d.msg('اكتب سبب الرفض.'); act(rej, d, async function () { await rpc('admin_par_withdraw_decide', { p_id: w.id, p_status: 'rejected', p_reason: F.reason, p_receipt: null }); wNotify('wd', w.id); }, done); } });
    var pv = el('div', { class: 'par-dpv' }), pvB = pvBtn(pv, function () { if (!F.s && blank(F.reason)) { d.msg('اختر الحالة التالية أو اكتب سبب الرفض.'); return null; } d.msg(''); return { ev: 'wd', id: w.id, status: F.s || 'rejected', reason: F.reason }; });
    var d = drawer({ t: w.wd_no, sub: (w.partner ? w.partner.full_name + ' · ' : '') + money(w.amount), g: 'arrow-up', tone: 'blue', body: [
      kv([['الحالة', pill(WD_ST, w.status)], ['البنك', w.bank_name], ['الآيبان', w.iban], ['المرجع', w.ref_no], ['ملاحظات الشريك', w.notes], ['تاريخ الطلب', day(w.created_at)]]),
      w.status === 'partner' ? note('أنشأته الإدارة باسم الشريك — بانتظار موافقته. يمكنك إلغاؤه بالرفض مع السبب.') : fld('الحالة التالية', box, '«مكتمل» بعد «جاري التحويل» وبإيصال — يُخصم المبلغ من محفظة الشريك تلقائيًا', true),
      fld('إيصال التحويل', el('input', { type: 'file', accept: ACCEPT, onchange: function (e) { F.file = e.target.files[0] || null; } }), w.receipt_path ? 'مرفق إيصال سابق — ارفع جديدًا لاستبداله' : 'PDF أو صورة حتى ' + UPMB + ' ميغابايت', true),
      w.receipt_path ? btn('عرض الإيصال المرفق', { ic: 'file-text', on: function () { openFile('wd', w.id); } }) : null,
      fld('سبب الرفض (عند الرفض)', inp('text', '', { on: function (e) { F.reason = e.target.value; } }), 'يصل الشريك إشعار عند «تمت الموافقة» و«مكتمل» و«الرفض»', true), pv], foot: [save, rej, pvB] });
  };
  /* v1875: «سحب باسم شريك» — تنشئه الإدارة بسبب، ويوافق عليه الشريك أو يرفضه؛ لا يُحجز المبلغ قبل موافقته (قرار المشرف العام 2026-12-13) */
  var wdPropose = function (k) { var F = { u: '', amount: '', note: '' }, info = el('div'), ld = null;
    var loadU = function () { info.innerHTML = ''; ld = null; if (!F.u) return; info.appendChild(note('جارٍ جلب الرصيد…'));
      rpc('admin_par_ledger', { p_user: F.u }).then(function (j) { ld = j; info.innerHTML = ''; info.appendChild(kpis([['a', 'الرصيد المتاح للسحب', money(j.available), 'wallet', 'saffron'], ['b', 'الرصيد في المحفظة', money(j.balance), 'stack', 'navy']])); }, function (e) { info.innerHTML = ''; info.appendChild(note(e.message, true)); }); };
    var save = btn('إرسال للشريك', { cls: 'is-pri', ic: 'paper-plane-tilt', on: function () { var a = nOf(F.amount);
      if (!F.u) return d.msg('اختر الشريك.'); if (!(a > 0)) return d.msg('اكتب المبلغ.'); if (ld && a > Number(ld.available)) return d.msg('المبلغ أكبر من الرصيد المتاح للشريك (' + money(ld.available) + ').'); if (blank(F.note)) return d.msg('اكتب سبب طلب السحب — يراه الشريك.');
      act(save, d, async function () { var r = await rpc('admin_par_withdraw_propose', { p_user: F.u, p_amount: a, p_note: F.note }).catch(function (e) { if (/حسابك البنكي/.test(e.message)) throw new Error('لا يوجد حساب بنكي في ملف الشريك.'); throw e; });
        pop(true, 'أُنشئ طلب السحب ' + r.wd_no, ['يظهر للشريك «بانتظار موافقتك» — ويبدأ التنفيذ بعد موافقته.']); }, function () { reload(k); }); } });
    var d = drawer({ t: 'سحب باسم شريك', sub: 'يصل للشريك ليوافق عليه', g: 'arrow-up', tone: 'blue', wide: true, body: [
      fld('الشريك', sel((A.pt || []).map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }), '', 'اختر الشريك', function (e) { F.u = e.target.value; loadU(); }), null, true), info,
      el('div', { class: 'pd-g pd-2' }, [fld('المبلغ (ر.س)', inp('text', '', { num: true, ltr: true, on: function (e) { F.amount = e.target.value; } }), 'من الرصيد المتاح', true), fld('السبب', inp('text', '', { on: function (e) { F.note = e.target.value; } }), 'يراه الشريك في الطلب', true)]),
      note('يُحوَّل إلى الحساب البنكي في ملف الشريك. لا يُحجز المبلغ ولا يبدأ التنفيذ حتى يوافق الشريك، ويمكن إلغاء الطلب قبلها بالرفض.')], foot: [save] }); };
  var awd = function (k, t, OPEN) {
    page(k, t, [OPEN ? 'arrow-up' : 'receipt', 'teal'], 'par', function (S) { if (!OPEN) return toStmt('par-stmt', 'withdrawal');
      var J = A.wd, all = J ? (J.rows || []).filter(function (w) { return OPEN ? ['partner', 'draft', 'review', 'approved', 'transferring'].indexOf(w.status) >= 0 : ['completed', 'rejected'].indexOf(w.status) >= 0; }) : null;
      var ks = OPEN ? ['partner', 'review', 'approved', 'transferring'] : ['completed', 'rejected'];
      var F = [['all', 'الكل', 'stack', 'teal']].concat(ks.map(function (s) { return [s, WD_ST[s][0], s === 'completed' ? 'check-circle' : s === 'rejected' ? 'x-circle' : s === 'transferring' ? 'arrows-clockwise' : s === 'partner' ? 'user-circle' : 'hourglass-medium', WD_ST[s][1]]; }));
      var R = all ? search(all.filter(function (w) { return S.f === 'all' || w.status === S.f || (S.f === 'review' && w.status === 'draft'); }), S.q, function (w) { return [w.wd_no, w.ref_no, w.partner && w.partner.full_name, w.partner && w.partner.tera_id]; }) : null;
      return [OPEN && J && J.can_decide ? head('', 'طلبات سحب الشركاء — ويمكنك إنشاء طلب سحب باسم شريك، ولا يبدأ تنفيذه إلا بعد موافقته.', 'arrow-up', 'blue', [btn('سحب باسم شريك', { cls: 'is-pri', ic: 'plus', on: function () { partners().then(function () { wdPropose(k); }, function (e) { pop(false, 'تعذّر الفتح', [e.message]); }); } })]) : null,
        kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (w) { return x[0] === 'all' || w.status === x[0] || (x[0] === 'review' && w.status === 'draft'); }), x[2], x[3]]; }), S.f, function (v) { S.f = v; draw(k); }),
        tools(k, 'بحث برقم الطلب أو اسم الشريك…'), list(R && R.map(function (w) { return wdRow(w, true, OPEN && J.can_decide ? function () { wdDecide(w, k); } : null); }), OPEN ? 'لا طلبات سحب مفتوحة' : 'لا سحوبات مغلقة', '')];
    }, function () { return rpc('admin_par_withdrawals', { p_status: null }).then(function (j) { A.wd = j; }); });
  };
  awd('par-wd', 'طلب سحب', true); awd('par-wdh', 'سجل السحوبات', false);

  /* كشف الحساب الموثق — لكل شريك، والقيد اليدوي هنا وحده */
  /* كشف الحساب الموثق — للعرض فقط (v1817): العمليات والفلاتر والتحديد والطباعة والتفاصيل؛ والإجراءات وسجلها في «حالة الحساب» */
  var pickPartner = function (S, k, load) { var pt = A.pt || [];
    var pk = sel(pt.map(function (p) { return [p.id, (p.full_name || '—') + ' · ' + (p.tera_id || '')]; }), S.u || '', 'اختر الشريك', function (e) { S.u = e.target.value; S.led = null; S.acc = null; draw(k); if (S.u) load(); });
    pk.classList.add('par-vsel'); pk.setAttribute('aria-label', 'الشريك'); return el('div', { class: 'par-ltb' }, [fld('الشريك', pk)]); };
  page('par-stmt', 'كشف الحساب', ['file-text', 'teal'], 'par', function (S) {
    var pt = A.pt; if (!pt) return [note('جارٍ التحميل…')];
    var who = pt.filter(function (p) { return p.id === S.u; })[0];
    var top = pickPartner(S, 'par-stmt', function () { rpc('admin_par_ledger', { p_user: S.u }).then(function (j) { S.led = j; draw('par-stmt'); }, function (er) { P['par-stmt'].err = er.message; draw('par-stmt'); }); });
    if (!S.u) return [top, empty('اختر الشريك لعرض كشفه', '', 'user')];
    if (!S.led) return [top, note('جارٍ التحميل…')];
    var go = btn('حالة الحساب', { ic: 'shield-check', on: function () { var T = P['par-acct'].S; T.u = S.u; T.led = null; T.acc = null; goTo('par-acct'); } });
    return [top].concat(stmtView(S, 'par-stmt', S.led.rows || [], 'كشف الحساب', [go], who && who.full_name, { available: S.led.available, held: S.led.held, holds: S.led.holds, pending: S.led.pending, admin: true }));
  }, function () { A.pt = null; var S0 = P['par-stmt'].S; return Promise.all([partners(), lists(), S0.u ? rpc('admin_par_ledger', { p_user: S0.u }).then(function (j) { S0.led = j; }) : null]); });

  /* v1817: حالة الحساب — مكان الإجراءات الوحيد: تقييد السحب · تقييد الإيداع · تعليق مبلغ أو عملية · فك القيد وتعديل وصفه · التسوية، وسجلها */
  var RK = { withdraw: ['السحب', 'arrow-up', 'طلب سحب'], deposit: ['الإيداع', 'arrow-down', 'طلب إيداع'] };
  page('par-acct', 'حالة الحساب', ['shield-check', 'teal'], 'par', function (S) {
    var pt = A.pt; if (!pt) return [note('جارٍ التحميل…')];
    var who = pt.filter(function (p) { return p.id === S.u; })[0];
    var load = function () { Promise.all([rpc('admin_par_ledger', { p_user: S.u }), rpc('admin_par_account', { p_user: S.u })]).then(function (x) { S.led = x[0]; S.acc = x[1]; draw('par-acct'); }, function (er) { P['par-acct'].err = er.message; draw('par-acct'); }); };
    var top = pickPartner(S, 'par-acct', load);
    var finB = el('div', { class: 'par-acts' }, [btn('اعتماد عمليات الإدارة', { ic: 'hourglass-medium', on: function () { goTo('par-fin'); } })]); /* v1873: «طلبات العمليات المالية» داخل «حالة الحساب» */
    if (!S.u) return [top, finB, empty('اختر الشريك لعرض حالة حسابه', '', 'user')];
    if (!S.led || !S.acc) { if (!S.busy0) { S.busy0 = true; Promise.resolve().then(function () { S.busy0 = false; if (!S.led || !S.acc) load(); }); } return [top, note('جارٍ التحميل…')]; }
    var reload0 = function () { S.led = null; S.acc = null; A.pt = null; draw('par-acct'); Promise.all([rpc('admin_par_ledger', { p_user: S.u }), rpc('admin_par_account', { p_user: S.u }), partners()]).then(function (x) { S.led = x[0]; S.acc = x[1]; draw('par-acct'); }, function (e) { P['par-acct'].err = e.message; draw('par-acct'); }); };
    /* v1814: صاحب «إعداد وتجهيز واعتماد» ينفّذ مباشرة، وصاحب «إعداد وتجهيز» يُرسل طلبًا بانتظار الاعتماد (يقرّر الخادم) */
    var CAN = !!S.led.can_approve, GO = function (t) { return CAN ? t : 'إرسال للاعتماد'; };
    var fin = function (r, ev) { if (r && r.pending) { pop(true, 'أُرسل للاعتماد', [r.req_no + ' · يُنفَّذ بعد اعتماد صاحب الصلاحية، ولا يصل الشريك شيء قبله.']); return; } if (ev && r && r.id) wNotify(r.ev || ev, r.id); };
    var durF = function (F, after, rs) { var b = el('div'), paint = function () { b.innerHTML = ''; b.appendChild(chips(opts('hold_dur'), F.dur, function (v) { F.dur = v; paint(); if (after) after(); })); }; paint(); return fld('مدة التقييد', b, rs ? 'بعد المدة يُرفع تلقائيًا ويصل الشريك إشعار — «يدوي» حتى يُضغط «رفع التقييد»' : 'بعد المدة يُفك تلقائيًا ويصل الشريك إشعار — «يدوي» حتى يُضغط «فك القيد»', true); };
    var reasonF = function (F) { return el('div', { class: 'par-fg' }, [fld('السبب', sel(opts('hold_reason', F.reason), F.reason || '', 'اختر السبب', function (e) { F.reason = e.target.value; })), fld('ملاحظة', inp('text', F.note || '', { on: function (e) { F.note = e.target.value; } }), 'مطلوبة مع «أخرى»')]); };
    /* «تسوية» — إضافة أو خصم مباشر بسبب إلزامي */
    var post = btn('تسوية', { ic: 'note-pencil', on: function () {
      var F = { kind: 'deduction', dir: 'debit', amount: '', descr: '' }, pv = el('div', { class: 'par-dpv' });
      var body = function () { if (!(nOf(F.amount) > 0) || blank(F.descr)) { d.msg('اكتب المبلغ والسبب.'); return null; } d.msg(''); return { ev: 'adjust', user: S.u, dir: F.dir, amount: nOf(F.amount), descr: F.descr.trim() }; };
      var save = btn(GO('حفظ التسوية'), { cls: 'is-pri', ic: 'check', on: function () { if (!body()) return; act(save, d, async function () { fin(await rpc('admin_par_ledger_post', { p_user: S.u, p_kind: F.kind, p_direction: F.dir, p_amount: nOf(F.amount), p_descr: F.descr.trim() }), 'adjust'); }, reload0); } });
      var dirB = el('div'), paintD = function () { dirB.innerHTML = ''; dirB.appendChild(kpis([['credit', 'إلى المحفظة', 'إضافة', 'arrow-down', 'green'], ['debit', 'من المحفظة', 'خصم', 'arrow-up', 'red']], F.dir, function (v) { F.dir = v; F.kind = v === 'credit' ? 'deposit' : 'deduction'; kindS.value = F.kind; paintD(); })); };
      var kindS = sel(Object.keys(LK).map(function (x) { return [x, LK[x][0]]; }), F.kind, null, function (e) { F.kind = e.target.value; }); paintD();
      var d = drawer({ t: 'تسوية', sub: ((who && who.full_name) || '') + ' · الرصيد ' + money(S.led.balance), g: 'note-pencil', tone: 'slate', fit: true, body: [dirB, el('div', { class: 'par-fg' }, [fld('المبلغ (ر.س)', inp('text', '', { num: true, ltr: true, on: function (e) { F.amount = e.target.value; } })), fld('يظهر في الكشف بنوع', kindS)]),
        fld('السبب', inp('text', '', { on: function (e) { F.descr = e.target.value; } }), 'إلزامي — يظهر للشريك في كشفه وفي الإشعار', true), viaRow(), pv], foot: [save, pvBtn(pv, body)] });
    } });
    /* «تعليق مبلغ» — ثلاثة خيارات: عملية أو أكثر (بحالتها) · مبلغ من الرصيد · كامل المتاح */
    var rowsAll = S.led.rows || [], pend = S.led.pending || [];
    var opsInfo = function () { var C = rowsAll.filter(function (l) { return l.direction === 'credit'; }).slice().sort(function (a, b) { return String(a.at) < String(b.at) ? -1 : String(a.at) > String(b.at) ? 1 : a.id - b.id; });
      var out = sum(rowsAll.filter(function (l) { return l.direction === 'debit'; }), function (l) { return l.amount; }); /* السحب يُحسب من الأقدم أولًا (قرار المشرف العام) */
      return C.map(function (l) { var used = Math.min(Number(l.amount) || 0, Math.max(0, out)); out -= used; return { l: l, used: used, left: (Number(l.amount) || 0) - used }; }).reverse(); };
    var opState = function (o) { var h = o.l.hold, p = pend.some(function (r) { return r.ref_ledger === o.l.id; });
      if (h && h.active) return ['مقيّدة · ' + (h.until_at ? 'بقي ' + holdLeft(h) : 'يدويًا'), 'saffron', true];
      if (p) return ['تعليقها بانتظار الاعتماد', 'violet', true];
      if (o.used >= o.l.amount - 0.001) return ['سُحبت كاملة', 'slate', true];
      if (o.used > 0) return ['سُحب منها ' + n2(o.used) + ' · بقي ' + n2(o.left), 'blue', true];
      return ['متاحة · لم تُسحب', 'green', false]; };
    var hold = btn('تعليق مبلغ', { ic: 'lock-key', on: function () {
      var F = { mode: 'ops', sel: {}, amount: '', dur: '', reason: '', note: '' }, pv = el('div', { class: 'par-dpv' }), box = el('div', { class: 'par-depdr' }), OI = opsInfo();
      var picked = function () { return OI.filter(function (o) { return F.sel[o.l.id]; }); };
      var amt = function () { return F.mode === 'ops' ? sum(picked(), function (o) { return o.l.amount; }) : F.mode === 'all' ? Number(S.led.available) || 0 : nOf(F.amount); };
      var body = function () { if (F.mode === 'ops' && !picked().length) { d.msg('اختر عملية أو أكثر.'); return null; } if (!(amt() > 0)) { d.msg('اكتب المبلغ.'); return null; } if (!F.dur || !F.reason) { d.msg('اختر المدة والسبب.'); return null; } if (F.reason === 'other' && blank(F.note)) { d.msg('اكتب السبب في الملاحظة.'); return null; } d.msg('');
        return { ev: 'hold', user: S.u, amount: amt(), reason: F.reason, note: (F.note || '').trim(), dur: F.dur, op: F.mode === 'ops' ? picked().map(function (o) { return o.l.descr || ledTitle(o.l); }).join('، ') : '' }; };
      var paint = function () { box.innerHTML = '';
        box.appendChild(el('div', { class: 'par-mode' }, [kpis([['ops', 'تختارها من الكشف', 'عملية أو أكثر', 'list-checks', 'teal'], ['amount', 'تكتبه أنت', 'مبلغ من الرصيد', 'coins', 'saffron'], ['all', money(S.led.available), 'كامل المتاح', 'lock-key', 'red']], F.mode, function (v) { F.mode = v; paint(); })]));
        if (F.mode === 'ops') box.appendChild(fld('العمليات — كل عملية بحالتها', OI.length ? el('div', { class: 'par-ops' }, OI.map(function (o) { var stt = opState(o), on = !!F.sel[o.l.id];
          return el('button', { type: 'button', class: 'par-op' + (on ? ' is-on' : ''), disabled: stt[2] ? true : null, 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (F.sel[o.l.id]) delete F.sel[o.l.id]; else F.sel[o.l.id] = 1; paint(); } },
            [el('span', { class: 'par-ck' + (on ? ' is-on' : '') }, [on ? ui('check', 15) : null]), el('span', { class: 'par-op-t' }, [el('b', { text: ledTitle(o.l) }), el('small', { text: ((o.l.d || {}).op_date ? 'حُوّل ' + day(o.l.d.op_date) : day(o.l.at)) })]), el('span', { class: 'par-op-s' }, [el('b', {}, [ltr(money(o.l.amount))]), el('span', { class: 'egl-pill is-' + stt[1], text: stt[0] })])]); })) : note('لا عمليات داخلة لهذا الشريك.'),
          'السحب يُحسب من أقدم عملية ثم التي بعدها — تُختار العملية المتاحة التي لم يُسحب منها', true));
        if (F.mode === 'amount') box.appendChild(fld('المبلغ (ر.س)', inp('text', F.amount, { num: true, ltr: true, on: function (e) { F.amount = e.target.value; } }), 'المتاح الآن ' + money(S.led.available), true));
        box.appendChild(note('يُقيَّد: ' + money(amt())));
        box.appendChild(durF(F)); box.appendChild(reasonF(F)); };
      var save = btn(GO('تعليق'), { cls: 'is-pri', ic: 'lock-key', on: function () { if (!body()) return;
        act(save, d, async function () {
          if (F.mode === 'ops') { var P0 = picked(), pendN = [], n = 0; for (var i = 0; i < P0.length; i++) { var r = await rpc('admin_par_hold_entry', { p_ledger: P0[i].l.id, p_dur: F.dur, p_reason: F.reason, p_note: (F.note || '').trim() || null }); if (r && r.pending) pendN.push(r.req_no); else { n++; if (r && r.id) wNotify('hold', r.id); } }
            if (pendN.length) pop(true, 'أُرسل للاعتماد', [pendN.join('، ') + ' · تُنفَّذ بعد اعتماد صاحب الصلاحية.']); }
          else fin(await rpc('admin_par_hold_create', { p_user: S.u, p_amount: amt(), p_reason: F.reason, p_note: (F.note || '').trim() || null, p_until: null, p_dur: F.dur }), 'hold');
        }, reload0); } });
      paint();
      var d = drawer({ t: 'تعليق مبلغ', sub: ((who && who.full_name) || '') + ' · المتاح ' + money(S.led.available), g: 'lock-key', tone: 'saffron', fit: true, body: [box, viaRow(), pv], foot: [save, pvBtn(pv, body)] });
    } });
    /* القيد: «فك القيد» بسبب من «ردود فك القيد» أو «أخرى» (يصل الشريك) · «تعديل الوصف» داخلي بلا إشعار */
    var release = function (h, mode0) { var F = { mode: mode0 || 'release', code: '', note: '', reason: h.reason_code || '', enote: h.note || '' }, pv = el('div', { class: 'par-dpv' }), box = el('div', { class: 'par-depdr' });
      var paint = function () { box.innerHTML = '';
        box.appendChild(kpis([['release', 'يصبح متاحًا للسحب', 'فك القيد', 'key', 'green'], ['edit', 'السبب والملاحظة', 'تعديل الوصف', 'pencil-simple', 'blue']], F.mode, function (v) { F.mode = v; pv.innerHTML = ''; paint(); }));
        if (F.mode === 'release') { box.appendChild(fld('سبب الفك', chips(opts('hold_release'), F.code, function (v) { F.code = v; paint(); }), 'يصل الشريك مع إشعار «فُك تعليق مبلغ»', true));
          box.appendChild(fld(F.code === 'other' ? 'اكتب السبب' : 'ملاحظة (اختياري)', inp('text', F.note, { on: function (e) { F.note = e.target.value; } }), null, true)); box.appendChild(viaRow()); }
        else { var E = { reason: F.reason, note: F.enote }; box.appendChild(el('div', { class: 'par-fg' }, [fld('السبب', sel(opts('hold_reason', F.reason), F.reason, 'اختر السبب', function (e) { F.reason = e.target.value; })), fld('الملاحظة', inp('text', F.enote, { on: function (e) { F.enote = e.target.value; } }))]));
          box.appendChild(note('تعديل داخلي — يتغيّر الوصف في الكشف ولا يصل الشريك إشعار، ويُسجَّل التعديل في سجل التدقيق.')); void E; }
        save.querySelector && (save.lastChild.textContent = F.mode === 'release' ? GO('فك القيد') : GO('حفظ الوصف')); pvB.style.display = F.mode === 'release' ? '' : 'none'; };
      var body = function () { if (!F.code) { d.msg('اختر سبب الفك.'); return null; } if (F.code === 'other' && blank(F.note)) { d.msg('اكتب السبب.'); return null; } d.msg(''); return { ev: 'release', id: h.id, reason: F.code, note: F.note.trim() }; };
      var save = btn(GO('فك القيد'), { cls: 'is-pri', ic: 'check', on: function () {
        if (F.mode === 'release') { if (!body()) return; act(save, d, async function () { fin(await rpc('admin_par_hold_release', { p_id: h.id, p_note: F.note.trim() || null, p_reason: F.code }), 'release'); }, reload0); }
        else { if (!F.reason) return d.msg('اختر السبب.'); if (F.reason === 'other' && blank(F.enote)) return d.msg('اكتب السبب في الملاحظة.'); act(save, d, async function () { fin(await rpc('admin_par_hold_edit', { p_id: h.id, p_reason: F.reason, p_note: F.enote.trim() || null }), null); }, reload0); } } });
      var pvB = pvBtn(pv, body);
      var d = drawer({ t: 'القيد · ' + money(h.amount), sub: (h.reason || '') + ' · منذ ' + holdAge(h), g: 'lock-key', tone: 'saffron', fit: true, body: [box, pv], foot: [save, pvB] }); paint(); };
    /* «تعليق العملية» من تفاصيلها — مبلغ العملية كاملًا */
    var holdEntry = function (l) { var F = { dur: '', reason: '', note: '' }, pv = el('div', { class: 'par-dpv' });
      var body = function () { if (!F.dur || !F.reason) { d.msg('اختر المدة والسبب.'); return null; } if (F.reason === 'other' && blank(F.note)) { d.msg('اكتب السبب في الملاحظة.'); return null; } d.msg(''); return { ev: 'hold', user: S.u, amount: l.amount, reason: F.reason, note: F.note.trim(), dur: F.dur, op: l.descr || ledTitle(l) }; };
      var save = btn(GO('تعليق العملية'), { cls: 'is-pri', ic: 'lock-key', on: function () { if (!body()) return; act(save, d, async function () { fin(await rpc('admin_par_hold_entry', { p_ledger: l.id, p_dur: F.dur, p_reason: F.reason, p_note: F.note.trim() || null }), 'hold'); }, reload0); } });
      var d = drawer({ t: 'تعليق العملية', sub: ledTitle(l) + ' · ' + money(l.amount), g: 'lock-key', tone: 'saffron', fit: true, body: [
        kpis([['a', 'مبلغ العملية', money(l.amount), 'arrow-down', 'green'], ['b', 'المتاح للسحب الآن', money(S.led.available), 'check-circle', 'teal']]), durF(F), reasonF(F), viaRow(), pv], foot: [save, pvBtn(pv, body)] }); };
    /* تقييد السحب أو الإيداع ورفعه */
    var RS = (S.acc.restrictions || []).filter(function (r) { return r.active; }), rOf = function (k) { return RS.filter(function (r) { return r.kind === k; })[0]; };
    var restrict = function (kind) { var F = { dur: '', reason: '', note: '' }, pv = el('div', { class: 'par-dpv' });
      var body = function () { if (!F.dur || !F.reason) { d.msg('اختر المدة والسبب.'); return null; } if (F.reason === 'other' && blank(F.note)) { d.msg('اكتب السبب في الملاحظة.'); return null; } d.msg(''); return { ev: 'restrict', user: S.u, kind: kind, reason: F.reason, note: F.note.trim(), dur: F.dur }; };
      var save = btn(GO('تقييد ' + RK[kind][0]), { cls: 'is-pri', ic: 'lock-key', on: function () { if (!body()) return; act(save, d, async function () { fin(await rpc('admin_par_restrict', { p_user: S.u, p_kind: kind, p_dur: F.dur, p_reason: F.reason, p_note: F.note.trim() || null }), 'restrict'); }, reload0); } });
      var d = drawer({ t: 'تقييد ' + RK[kind][0], sub: ((who && who.full_name) || '') + ' · لا يستطيع ' + RK[kind][2] + ' حتى يُرفع', g: RK[kind][1], tone: 'red', fit: true, body: [durF(F, null, true), reasonF(F), viaRow(), pv], foot: [save, pvBtn(pv, body)] }); };
    var unrestrict = function (r) { var F = { code: '', note: '' }, pv = el('div', { class: 'par-dpv' }), box = el('div');
      var paint = function () { box.innerHTML = ''; box.appendChild(fld('سبب الرفع', chips(opts('hold_release'), F.code, function (v) { F.code = v; paint(); }), 'يصل الشريك مع الإشعار', true)); box.appendChild(fld(F.code === 'other' ? 'اكتب السبب' : 'ملاحظة (اختياري)', inp('text', F.note, { on: function (e) { F.note = e.target.value; } }), null, true)); };
      var body = function () { if (!F.code) { d.msg('اختر سبب الرفع.'); return null; } if (F.code === 'other' && blank(F.note)) { d.msg('اكتب السبب.'); return null; } d.msg(''); return { ev: 'unrestrict', id: r.id, reason: F.code, note: F.note.trim() }; };
      var save = btn(GO('رفع التقييد'), { cls: 'is-pri', ic: 'key', on: function () { if (!body()) return; act(save, d, async function () { fin(await rpc('admin_par_unrestrict', { p_id: r.id, p_reason: F.code, p_note: F.note.trim() || null }), 'unrestrict'); }, reload0); } });
      paint(); var d = drawer({ t: 'رفع تقييد ' + RK[r.kind][0], sub: (r.reason || '') + ' · منذ ' + holdAge(r), g: 'key', tone: 'green', fit: true, body: [box, viaRow(), pv], foot: [save, pvBtn(pv, body)] }); };
    var pend = S.led.pending || [], H = (S.led.holds || []).filter(function (h) { return h.active; });
    var rTile = function (k) { var r = rOf(k); return [k, r ? (r.until_at ? 'مقيّد · بقي ' + holdLeft(r) : 'مقيّد يدويًا') : 'متاح', RK[k][0], RK[k][1], r ? 'red' : 'green']; };
    var M = { onRelease: release, pending: pend };
    var rBand = function (r) { var x = Object.assign({}, r, { amount: null });
      return el('div', { class: 'par-hb is-solo is-red' }, [el('div', { class: 'par-hb-h' }, [tile(RK[r.kind][1], 'red', 'is-s'), el('div', {}, [el('b', { text: RK[r.kind][0] + ' مقيّد — لا يستطيع الشريك ' + RK[r.kind][2] }), el('small', { text: (r.reason || '') + (r.note ? ' · ' + r.note : '') })]),
        (pend.some(function (q) { return q.action === 'unrestrict' && q.summary && q.summary.indexOf(RK[r.kind][0]) >= 0; }) ? el('span', { class: 'egl-pill is-violet', text: 'الرفع بانتظار الاعتماد' }) : btn('رفع التقييد', { ic: 'key', on: function () { unrestrict(r); } }))]),
        el('div', { class: 'par-hb-g' }, [el('span', { class: 'par-hb-c' }, [ui('clock', 15), el('span', {}, [el('small', { text: 'مقيّد منذ' }), el('b', { text: holdAge(x) })])]),
          el('span', { class: 'par-hb-c' }, [ui('calendar-check', 15), el('span', {}, [el('small', { text: r.until_at ? 'يُرفع تلقائيًا' : 'الرفع' }), el('b', { text: r.until_at ? day(r.until_at) + ' · ' + dt12(r.until_at) : 'يدويًا من الإدارة' })])]),
          r.dur ? el('span', { class: 'par-hb-c' }, [ui('hourglass-medium', 15), el('span', {}, [el('small', { text: 'المدة' }), el('b', { text: r.dur })])]) : null,
          r.created_by ? el('span', { class: 'par-hb-c' }, [ui('user', 15), el('span', {}, [el('small', { text: 'قيّده' }), el('b', { text: r.created_by })])]) : null].filter(Boolean))]); };
    var Lg = S.acc.log || [];
    return [top, finB,
      kpis([rTile('withdraw'), rTile('deposit'), ['h', H.length ? num(H.length) + ' قيود' : 'لا قيود', money(S.led.held), 'lock-key', H.length ? 'saffron' : 'green'], ['p', pend.length ? 'تفتح «طلبات العمليات المالية»' : 'لا طلبات', num(pend.length) + ' بانتظار الاعتماد', 'hourglass-medium', pend.length ? 'violet' : 'slate']], null, function (v) { if (v === 'p' && pend.length) goTo('par-fin'); }),
      card('الإجراءات', 'sliders-horizontal', 'navy', [el('div', { class: 'par-acts par-acct-a' }, [rOf('withdraw') ? null : btn('تقييد السحب', { ic: 'arrow-up', on: function () { restrict('withdraw'); } }), rOf('deposit') ? null : btn('تقييد الإيداع', { ic: 'arrow-down', on: function () { restrict('deposit'); } }), hold, post].filter(Boolean)),
        el('small', { class: 'par-mut', text: CAN ? 'تُنفَّذ مباشرة ويصل الشريك إشعارها.' : 'تُرسل للاعتماد ولا تُنفَّذ قبل اعتماد صاحب الصلاحية.' })]),
      RS.length ? el('section', { class: 'par-hbs' }, RS.map(rBand)) : null,
      H.length ? el('section', { class: 'par-hbs' }, H.map(function (h) { var l = h.ledger_id ? (S.led.rows || []).filter(function (x) { return x.id === h.ledger_id; })[0] : null; var b = holdBand(h, true, M, true);
        if (l) { var t = b.querySelector('.par-hb-h b'); if (t) t.textContent = 'عملية مقيّدة · ' + ledTitle(l) + ' · ' + money(h.amount); } return b; })) : null,
      pend.length ? card('بانتظار الاعتماد', 'hourglass-medium', 'violet', [el('div', { class: 'par-list' }, pend.map(function (r) { return row({ g: 'hourglass-medium', tone: 'violet', t: r.summary, tags: [el('span', { class: 'egl-pill is-violet', text: r.req_no })], meta: [['جهّزه', r.requested_name || '—'], ['في', day(r.requested_at)]], go: function () { goTo('par-fin'); }, goT: 'الطلب' }); }))]) : null,
      card('سجل الإجراءات', 'clock-counter-clockwise', 'slate', [Lg.length ? el('ol', { class: 'par-log' }, Lg.map(function (e) { return el('li', {}, [tile(e.g, e.t, 'is-s'), el('div', {}, [el('b', { text: e.text }), el('small', { text: day(e.at) + ' · ' + dt12(e.at) + (e.by ? ' · ' + e.by : '') })])]); })) : note('لا إجراءات بعد على هذا الحساب.')])];
  }, function () { A.pt = null; return Promise.all([partners(), lists()]); });

  /* v1814: طلبات العمليات المالية — ما يجهّزه صاحب «إعداد وتجهيز» بانتظار اعتماد صاحب «إعداد وتجهيز واعتماد» */
  var FIN_ST = { pending: ['بانتظار الاعتماد', 'violet'], approved: ['معتمدة ونُفّذت', 'green'], rejected: ['مرفوضة', 'red'], cancelled: ['ملغاة', 'slate'] };
  var FIN_ACT = { hold_amount: ['تعليق مبلغ', 'lock-key'], hold_entry: ['تعليق عملية', 'lock-key'], release: ['فك قيد', 'key'], edit: ['تعديل وصف قيد', 'pencil-simple'], adjust: ['تسوية', 'note-pencil'] };
  var finDr = function (r, J) { var F = { note: '' };
    var refresh = function () { reload('par-fin'); };
    var ok = J.can_decide && r.status === 'pending' ? btn('اعتماد وتنفيذ', { cls: 'is-pri', ic: 'check-circle', on: function () { act(ok, d, async function () { var x = await rpc('admin_par_fin_decide', { p_id: r.id, p_approve: true, p_note: F.note.trim() || null }); if (x && x.ev && x.id) wNotify(x.ev, x.id); pop(true, 'اعتُمدت العملية ونُفّذت', [r.req_no + (x && x.ev ? ' · وصل الشريك إشعار بها' : '')]); }, refresh); } }) : null;
    var no = J.can_decide && r.status === 'pending' ? btn('رفض', { cls: 'par-danger', ic: 'x-circle', on: function () { if (blank(F.note)) return d.msg('اكتب سبب الرفض.'); act(no, d, async function () { await rpc('admin_par_fin_decide', { p_id: r.id, p_approve: false, p_note: F.note.trim() }); }, refresh); } }) : null;
    var cancel = r.status === 'pending' && r.requested_by === J.me ? btn('إلغاء الطلب', { ic: 'x', on: function () { act(cancel, d, async function () { await rpc('admin_par_fin_cancel', { p_id: r.id }); }, refresh); } }) : null;
    var P0 = r.payload || {};
    var d = drawer({ t: (FIN_ACT[r.action] || [r.action])[0] + ' · ' + r.req_no, sub: (r.partner && r.partner.full_name) || '', g: (FIN_ACT[r.action] || [0, 'list-checks'])[1], tone: 'violet', fit: true, body: [
      kpis([['s', 'الحالة', st(FIN_ST, r.status)[0], 'hourglass-medium', st(FIN_ST, r.status)[1]], r.amount != null ? ['a', 'المبلغ', money(r.amount), 'coins', 'saffron'] : null]),
      kv([['العملية', r.summary], r.reason ? ['السبب', r.reason] : null, r.dur ? ['المدة', r.dur] : null, P0.note ? ['الملاحظة', P0.note] : null, P0.descr ? ['البيان', P0.descr] : null, ['جهّزه', (r.requested_name || '—') + ' · ' + day(r.requested_at)],
        r.decided_at ? ['القرار', (r.decided_name || '—') + ' · ' + day(r.decided_at)] : null, r.decide_note ? [r.status === 'rejected' ? 'سبب الرفض' : 'ملاحظة القرار', r.decide_note] : null]),
      J.can_decide && r.status === 'pending' ? fld('ملاحظة القرار', inp('text', '', { on: function (e) { F.note = e.target.value; } }), 'إلزامية عند الرفض — يصل الموظف الذي جهّزه إشعار بالقرار', true) : null,
      J.can_decide && r.status === 'pending' ? note('عند الاعتماد تُنفَّذ العملية الآن ويصل الشريك إشعارها (عدا تعديل الوصف).') : null], foot: [ok, no, cancel] }); };
  page('par-fin', 'اعتماد عمليات الإدارة', ['hourglass-medium', 'violet'], 'par', function (S) {
    var J = A.fin, all = J ? J.rows || [] : null; S.f = S.f && S.f !== 'all' ? S.f : (S.fInit ? S.f : 'pending'); S.fInit = true;
    var F = [['pending', 'بانتظار الاعتماد', 'hourglass-medium', 'violet'], ['approved', 'معتمدة', 'check-circle', 'green'], ['rejected', 'مرفوضة', 'x-circle', 'red'], ['all', 'الكل', 'stack', 'teal']];
    var R = all ? search(all.filter(function (r) { return S.f === 'all' || r.status === S.f; }), S.q, function (r) { return [r.req_no, r.summary, r.partner && r.partner.full_name, r.requested_name]; }) : null;
    return [kpis(F.map(function (x) { return [x[0], x[1], cnt(all, function (r) { return x[0] === 'all' || r.status === x[0]; }), x[2], x[3]]; }), S.f, function (v) { S.f = v; draw('par-fin'); }),
      J && !J.can_decide ? note('تجهّز العمليات من «كشف الحساب الموثق»، وتُنفَّذ بعد اعتماد صاحب الصلاحية.') : null,
      tools('par-fin', 'بحث برقم الطلب أو الشريك أو الموظف…'),
      list(R && R.map(function (r) { var a = FIN_ACT[r.action] || [r.action, 'list-checks'];
        return row({ g: a[1], tone: st(FIN_ST, r.status)[1], t: r.summary, tags: [pill(FIN_ST, r.status), el('span', { class: 'egl-pill is-slate', text: r.req_no })],
          meta: [['الشريك', (r.partner && r.partner.full_name) || '—'], ['جهّزه', r.requested_name || '—'], ['في', day(r.requested_at)], r.reason ? ['السبب', r.reason] : null],
          side: r.amount != null ? [el('b', { class: 'par-amt' }, [ltr(money(r.amount))])] : null, go: function () { finDr(r, J); }, goT: J.can_decide && r.status === 'pending' ? 'القرار' : 'التفاصيل' }); }), 'لا طلبات هنا', '')];
  }, function () { return rpc('admin_par_fin_requests', { p_status: null }).then(function (j) { A.fin = j; }); });

  /* التقارير */
  page('par-rep', 'لوحة التقارير', ['chart-bar', 'teal'], 'par', function () {
    var s = A.sum || {};
    return [el('div', { class: 'par-hub' }, [['par-rep-pf', 'تقرير المحفظة', 'wallet', 'saffron', A.sum && s.finance_visible ? money(s.balances) : '—', 'أرصدة الشركاء'], ['par-rep-inv', 'تقرير المشاركات', 'handshake', 'violet', A.sum ? money(s.invested) : '—', 'رأس المال حاليًا'],
      ['par-rep-profit', 'تقرير الأرباح الصافية', 'coins', 'green', A.sum ? money(s.profits_due) : '—', 'المتبقي في الجداول'], ['par-rep-wd', 'تقرير السحوبات', 'arrow-up', 'blue', A.sum ? num(s.withdrawals_pending) : '—', 'قيد المعالجة']].map(function (x) {
      return el('button', { type: 'button', class: 'par-hc', 'data-live-ok': '', onclick: function () { goTo(x[0]); } }, [tile(x[2], x[3]), el('span', {}, [el('b', { text: x[1] }), el('small', {}, [x[5] + ': ', ltr(x[4])])]), ui('caret-left', 16)]); }))];
  }, function () { return rpc('admin_par_summary').then(function (j) { A.sum = j; }); });
  page('par-rep-pf', 'تقرير المحفظة', ['chart-bar', 'teal'], 'par-rep', function () {
    var R = A.pt; if (!R) return [note('جارٍ التحميل…')];
    if (!R.some(function (p) { return p.finance_visible; })) return [note('الأرقام المالية لصاحب صلاحية مالية الشركاء.')];
    return [card('محافظ الشركاء', 'wallet', 'saffron', [R.length ? table(['الشريك', 'الرصيد المتاح', 'قيمة المحفظة', 'الإيداعات', 'السحوبات', 'الأرباح'], R.map(function (p) { return [(p.full_name || '—') + ' · ' + (p.tera_id || ''), money(p.available_balance), money(p.portfolio_value), money(p.deposits_total), money(p.withdrawals_total), money(p.payouts_total)]; })) : empty('لا شركاء', '')])];
  }, function () { A.pt = null; return partners(); });
  page('par-rep-inv', 'تقرير المشاركات', ['chart-bar', 'teal'], 'par-rep', function () {
    var C = A.ctrs ? A.ctrs.rows || [] : null, O = A.opps ? A.opps.rows || [] : null; if (!C || !O) return [note('جارٍ التحميل…')];
    var ks = Object.keys(CT_ST).filter(function (s) { return C.some(function (c) { return c.status === s; }); });
    return [card('المشاركات حسب الحالة', 'handshake', 'violet', ks.length ? [table(['الحالة', 'العدد', 'رأس المال', 'إجمالي الأرباح'], ks.map(function (s) { var r = C.filter(function (c) { return c.status === s; }); return [pill(CT_ST, s), num(r.length), money(sum(r, function (c) { return c.amount; })), money(sum(r, function (c) { return c.total_profit; }))]; }))] : [empty('لا مشاركات بعد', '')]),
      card('الفرص ونسبة اكتمالها', 'storefront', 'violet', O.length ? [bars(O.map(function (o) { return [o.opp_no, Number(o.fill_pct) || 0, 'violet']; }), function (v) { return v + '٪'; })] : [empty('لا فرص بعد', '')])];
  }, function () { return Promise.all([rpc('admin_par_contracts', { p_user: null, p_status: null }).then(function (j) { A.ctrs = j; }), rpc('admin_par_opps', { p_status: null }).then(function (j) { A.opps = j; })]); });
  page('par-rep-profit', 'تقرير الأرباح الصافية', ['chart-bar', 'teal'], 'par-rep', function () {
    var R = A.due ? A.due.rows || [] : null; if (!R) return [note('جارٍ التحميل…')];
    return [card('الأرباح حسب الشهر', 'coins', 'green', [monthProfit(R)])];
  }, function () { return Promise.all([rpc('admin_par_due', { p_status: null }).then(function (j) { A.due = j; }), lists()]); });
  page('par-rep-wd', 'تقرير السحوبات', ['chart-bar', 'teal'], 'par-rep', function () {
    var R = A.wd ? A.wd.rows || [] : null; if (!R) return [note('جارٍ التحميل…')];
    var ks = Object.keys(WD_ST).filter(function (s) { return R.some(function (r) { return r.status === s; }); });
    return [card('السحوبات حسب الحالة', 'arrow-up', 'blue', ks.length ? [table(['الحالة', 'العدد', 'المبلغ'], ks.map(function (s) { var r = R.filter(function (x) { return x.status === s; }); return [pill(WD_ST, s), num(r.length), money(sum(r, function (x) { return x.amount; }))]; }))] : [empty('لا سحوبات بعد', '')])];
  }, function () { return rpc('admin_par_withdrawals', { p_status: null }).then(function (j) { A.wd = j; }); });

  /* الإعدادات: قوائم كل مجموعة — كل قائمة في لوحتها و«إضافة» خاصة بها */
  var listForm = function (key, x, k) {
    x = x || {}; var F = { label: x.label || '', body: x.body || '', value: x.value == null ? '' : x.value, sort: x.sort == null ? '' : x.sort, active: x.active !== false }, money1 = key === 'fee_item' || key === 'deposit_fee', rp = key === 'dep_return' || key === 'dep_reject';
    var save = btn('حفظ', { cls: 'is-pri', ic: 'check', on: function () { if (blank(F.label)) return d.msg(rp ? 'اكتب عنوان الرد.' : 'اكتب الاسم.'); if (rp && blank(F.body)) return d.msg('اكتب نص الرد الذي يصل الشريك.');
      act(save, d, function () { if (rp) return rpc('admin_par_reply_save', { p_list: key, p_code: x.code || ('c' + Date.now().toString(36)), p_label: F.label.trim(), p_body: F.body.trim(), p_sort: blank(F.sort) ? 0 : nOf(F.sort), p_active: F.active }); return rpc('admin_par_list_save', { p_list: key, p_code: x.code || ('c' + Date.now().toString(36)), p_label: F.label.trim(), p_value: blank(F.value) ? null : nOf(F.value), p_sort: blank(F.sort) ? 0 : nOf(F.sort), p_active: F.active }); }, function () { lists(true).then(function () { draw(k); }); }); } });
    var d = drawer({ t: (x.code ? 'تعديل' : 'إضافة') + ' — ' + LISTS[key][0], g: LISTS[key][1], tone: LISTS[key][2], body: [fld(rp ? 'عنوان الرد' : 'الاسم', inp('text', F.label, { on: function (e) { F.label = e.target.value; } }), rp ? 'يراه الموظف في بطاقة الرد' : null, true),
      rp ? fld('النص الذي يصل الشريك', el('textarea', { class: 't2-input', rows: '3', maxlength: '300', oninput: function (e) { F.body = e.target.value; } }, [F.body]), 'يصل بالبريد وإشعار الجوال ومركز الإشعارات', true) : null,
      el('div', { class: 'par-fg' }, [money1 ? fld('القيمة (ر.س)', inp('text', F.value, { num: true, ltr: true, on: function (e) { F.value = e.target.value; } })) : null, key === 'hold_dur' ? fld('عدد الأيام', inp('text', F.value, { num: true, ltr: true, on: function (e) { F.value = e.target.value; } }), 'اتركه فارغًا لـ«يدوي» — يبقى مقيّدًا حتى يُفك') : null, key === 'payout' ? fld('كل كم شهر يُصرف', inp('text', F.value, { num: true, ltr: true, on: function (e) { F.value = e.target.value; } }), 'شهري = 1 · ربع سنوي = 3 · نصف سنوي = 6 · سنوي = 12', true) : null, fld('الترتيب', inp('text', F.sort, { num: true, ltr: true, on: function (e) { F.sort = e.target.value; } })),
        fld('الحالة', sel([['1', 'مفعّل'], ['0', 'موقوف']], F.active ? '1' : '0', null, function (e) { F.active = e.target.value === '1'; }))])], foot: [save] });
  };
  /* v1801: حد رفع ملفات الشركاء — خيارات المنصة المعتمدة (2 · 5 · 10 · 20 ميغابايت)، يغيّره المشرف العام وحده (admin_par_upload_mb_save) */
  var upCard = function (can) {
    var cur = String(UPMB);
    var pick = sel([['2', 'حتى 2 ميغابايت'], ['5', 'حتى 5 ميغابايت'], ['10', 'حتى 10 ميغابايت'], ['20', 'حتى 20 ميغابايت']], cur, null, function (e) { cur = e.target.value; });
    if (!can) pick.disabled = true;
    var save = can ? btn('حفظ', { cls: 'is-pri', ic: 'check', on: function (ev) { var b = ev && ev.currentTarget; act(b, null, function () { return rpc('admin_par_upload_mb_save', { p_mb: Number(cur) }); }, function () { UPMB = Number(cur); pop(true, 'حُفظ حد رفع الملفات', ['حتى ' + cur + ' ميغابايت للملف — يطبّق على الشركاء فورًا.']); reload('par-set-pf'); }); } }) : null;
    return card('رفع الملفات', 'upload-simple', 'teal', [fld('الحد الأقصى لحجم الملف', pick, 'لكل ملف يرفعه الشريك أو يُرفع باسمه — الحد الأعلى 20 ميغابايت'), can ? null : note('يغيّره المشرف العام.')], save ? [save] : null);
  };
  var aset = function (k, t, keys) {
    page(k, t, ['gear-six', 'slate'], 'par', function () {
      var J = A.lists; if (!J) return [note('جارٍ التحميل…')];
      return [el('div', { class: 'par-g2' }, keys.map(function (key) {
        var rows = (J.rows || []).filter(function (r) { return r.list_key === key; });
        return card(LISTS[key][0], LISTS[key][1], LISTS[key][2], [rows.length ? el('div', { class: 'par-li-l' }, rows.map(function (r) {
          return el('div', { class: 'par-li' + (r.body ? ' is-rp' : '') }, [r.body ? el('span', { class: 'par-li-rp' }, [el('b', { text: r.label }), el('small', { text: r.body })]) : el('span', { text: r.label }), r.value !== null && r.value !== undefined ? (r.list_key === 'hold_dur' ? el('span', { class: 'par-mut', text: 'يُفك تلقائيًا' }) : r.list_key === 'payout' ? el('span', { class: 'par-mut', text: monTxt(r.value) }) : ltr(money(r.value))) : r.list_key === 'hold_dur' ? el('span', { class: 'par-mut', text: 'يُفك يدويًا' }) : null, el('span', { class: 'egl-pill is-' + (r.active ? 'green' : 'slate'), text: r.active ? 'مفعّل' : 'موقوف' }),
            J.can_manage ? el('button', { type: 'button', class: 'par-x', 'aria-label': 'تعديل ' + r.label, 'data-live-ok': '', onclick: function () { listForm(key, r, k); } }, [ui('pencil-simple', 16)]) : null]); })) : note('فارغة — يضيفها المشرف العام.')],
          J.can_manage && key !== 'opp_type' ? [btn('إضافة', { ic: 'plus', on: function () { listForm(key, null, k); } })] : null);
      }).concat(k === 'par-set-pf' ? [upCard(J.can_manage)] : []))];
    }, function () { return Promise.all([lists(true)]); });
  };
  var ivSave = function (k, x, patch) { var J = IVR.inv, bk = JSON.stringify(J);
    Object.assign(x, patch); var row = x.src === 'l' ? (J.lists || []).filter(function (r) { return r.list_key === x.list_key && r.code === x.code; })[0] : (J.items || []).filter(function (r) { return r.id === x.id; })[0]; if (row) Object.assign(row, patch);
    draw(k);
    var call = x.src === 'l' ? rpc('admin_par_list_patch', { p_list: x.list_key, p_code: x.code, p: patch }) : rpc('admin_par_inv_item_save', { p_id: x.id, p: patch });
    call.then(function () { A.lists = null; }, function (e) { IVR.inv = JSON.parse(bk); draw(k); pop(false, 'لم يُحفظ التعديل', [e.message]); }); };
  var ivBulk = function (k, g, L, on) { var J = IVR.inv, bk = JSON.stringify(J);
    ivAll(g).forEach(function (x) { if (x.kind === 'sub' || x.kind === 'para') return; var s = (x.locs || []).filter(function (y) { return y !== L; }); if (on) s.push(L); x.locs = s;
      var row = x.src === 'l' ? J.lists.filter(function (r) { return r.list_key === x.list_key && r.code === x.code; })[0] : J.items.filter(function (r) { return r.id === x.id; })[0]; if (row) row.locs = s; });
    draw(k); rpc('admin_par_inv_bulk', { p_grp: g.id, p_loc: L, p_on: on }).then(function () { A.lists = null; }, function (e) { IVR.inv = JSON.parse(bk); draw(k); pop(false, 'لم يُحفظ التعديل', [e.message]); }); };
  var ivEdit = function (k, x) { var can = IVR.inv && IVR.inv.can_manage; if (!can) return;
    var F = { label: x.label || '', title: x.title || '', body: x.body || '' }, isL = x.src === 'l', hasT = !isL && (x.kind === 'section' || x.kind === 'sub' || x.kind === 'value' || x.kind === 'option' || x.kind === 'pledge');
    var save = btn('حفظ', { cls: 'is-pri', ic: 'check', on: function () { var p = {}; if (isL) { if (blank(F.label)) return d.msg('اكتب الاسم.'); p.label = F.label.trim(); p.body = F.body.trim(); } else { if (hasT) p.title = F.title.trim(); if (x.kind !== 'section' && x.kind !== 'sub') { if (blank(F.body) && x.kind !== 'value' && x.kind !== 'option') return d.msg('اكتب النص.'); p.body = F.body.trim(); } }
      closeDr(); ivSave(k, x, p); } });
    var d = drawer({ t: 'تعديل النص', sub: IV_G.filter(function (g) { return g.id === x.grp; })[0].t, g: 'pencil-simple', tone: 'violet', fit: true, body: [
      isL ? fld('الاسم', inp('text', F.label, { on: function (e) { F.label = e.target.value; } }), null, true) : hasT ? fld(x.kind === 'section' ? 'عنوان القسم' : x.kind === 'sub' ? 'العنوان الفرعي' : 'العنوان', inp('text', F.title, { on: function (e) { F.title = e.target.value; } }), null, true) : null,
      x.kind === 'section' || x.kind === 'sub' ? null : fld(isL ? 'الشرح' : 'النص', el('textarea', { class: 't2-input', rows: '5', maxlength: '4000', oninput: function (e) { F.body = e.target.value; } }, [F.body]), null, !isL)], foot: [save] }); };
  /* المعاينة — ما يراه الشريك */
  var ivSw = function (k, on, lbl, can) { return '<label class="ivs-swl"><button type="button" class="ivs-sw' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + ivE(lbl) + '" data-iv-sw="' + ivE(k) + '"' + (can ? '' : ' disabled') + '></button>' + ivE(lbl) + '</label>'; };
  var ivLocs = function (x, can) { return '<div class="ivs-lc"><small>يظهر في</small>' + IV_LOC.map(function (l) { var on = (x.locs || []).indexOf(l[0]) >= 0; return '<button type="button" class="ivs-lch' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-iv-loc="' + ivE(x.k) + '|' + l[0] + '"' + (can ? '' : ' disabled') + '>' + ivU(l[2], 13) + l[1] + '</button>'; }).join('') + '</div>'; };
  /* v1823: بطاقة الباقة — النسبة والحدّان وحدود المبلغ ونوع الشراكة وفئات المخاطرة (cfg) */
  var IV_TY = [['partnership', 'مرتبطة بعميل'], ['extended', 'العائد الثابت']];
  var ivPkgCard = function (x, can, noEd) { var c = ivCfg(x), T = c.types || [], R = c.risks || [], RL = ivEls().filter(function (y) { return y.src === 'l' && y.list_key === 'risk'; });
    var fld2 = function (f, lb, v, u) { return '<label class="ivs-pf"><small>' + lb + '</small><span><input type="number" inputmode="decimal" min="0" step="any" data-iv-cf="' + ivE(x.k) + '|' + f + '" value="' + (v == null ? '' : ivE(v)) + '"' + (can ? '' : ' disabled') + ' placeholder="بلا حد"><em>' + u + '</em></span></label>'; };
    var chip = function (attr, code, lb, on, ltr) { return '<button type="button" class="ivs-lch' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + attr + '="' + ivE(x.k) + '|' + ivE(code) + '"' + (can ? '' : ' disabled') + '>' + (ltr ? '<bdi dir="ltr">' + ivE(lb) + '</bdi>' : ivE(lb)) + '</button>'; };
    return '<div class="ivs-el ivs-pkg' + (x.active ? '' : ' is-off') + '"><div class="ivs-elt"><b>' + ivE(x.label) + '</b>' + (x.body ? '<p>' + ivE(x.body) + '</p>' : '') + '</div>'
      + '<div class="ivs-elr">' + ivSw(x.k, x.active, 'مفعّلة', can) + (can && !noEd ? '<button type="button" class="par-x" aria-label="تعديل الاسم والمزايا" data-iv-ed="' + ivE(x.k) + '">' + ivU('pencil-simple', 16) + '</button>' : '') + '</div>'
      + '<div class="ivs-pg">' + fld2('pct', 'النسبة من المبلغ', c.pct == null ? 0 : c.pct, '٪') + fld2('min', Number(c.pct) ? 'الحد الأدنى' : 'السعر', x.value, 'ر.س') + fld2('max', 'الحد الأعلى', c.max, 'ر.س') + fld2('min_amt', 'أقل مبلغ مشاركة', c.min_amt, 'ر.س') + fld2('max_amt', 'أعلى مبلغ مشاركة', c.max_amt, 'ر.س') + '</div>'
      + '<div class="ivs-lc"><small>نوع الشراكة</small>' + chip('data-iv-pt', 'all', 'الكل', !T.length) + IV_TY.map(function (t) { return chip('data-iv-pt', t[0], t[1], T.indexOf(t[0]) >= 0); }).join('') + '</div>'
      + '<div class="ivs-lc"><small>فئات المخاطرة</small>' + chip('data-iv-pr', 'all', 'الكل', !R.length) + RL.map(function (r) { return chip('data-iv-pr', r.code, r.label.split(' ')[0], R.indexOf(r.code) >= 0, true); }).join('') + '</div>'
      + ivLocs(x, can) + '</div>'; };
  var ivCard = function (x, can) { if (x.src === 'l' && x.list_key === 'sub_type') return ivPkgCard(x, can); var G0 = IV_G.filter(function (g) { return g.id === x.grp; })[0] || {}; var val = x.src === 'l' ? (x.list_key === 'sub_type' || x.list_key === 'fee_item' ? ['ر.س', x.value] : x.list_key === 'payout' ? ['شهر', x.value] : null) : x.kind === 'value' ? [/cap_|days_|renew_days/.test(x.id) ? 'يوم' : '٪', x.value] : null;
    var t = x.src === 'l' ? '<b>' + ivE(x.label) + '</b>' + (x.body ? '<p>' + ivE(x.body) + '</p>' : '') : (x.title ? '<b>' + ivE(x.title) + '</b>' : '') + (x.body ? '<p' + (x.title ? '' : ' class="is-i"') + '>' + ivE(x.body) + '</p>' : '');
    return '<div class="ivs-el' + (x.active ? '' : ' is-off') + '"><div class="ivs-elt">' + t + '</div><div class="ivs-elr">' + ivSw(x.k, x.active, x.src === 'l' && G0.on ? G0.on : 'ظاهر', can)
      + (val ? '<label class="ivs-v"><input type="number" inputmode="decimal" data-iv-v="' + ivE(x.k) + '" value="' + (val[1] == null ? '' : ivE(val[1])) + '"' + (can ? '' : ' disabled') + ' aria-label="القيمة"><small>' + val[0] + '</small></label>' : '')
      + (can && x.kind !== 'flag' ? '<button type="button" class="par-x" aria-label="تعديل النص" data-iv-ed="' + ivE(x.k) + '">' + ivU('pencil-simple', 16) + '</button>' : '') + '</div>' + (x.kind === 'para' || x.kind === 'sub' ? '' : ivLocs(x, can)) + '</div>'; };
  /* v1824: «مركز إعدادات الشراكات» بقالب «مركز إعدادات الأهلية» نفسه (egh-*): رأس المركز · بلاطات العدّ · شريط البحث والتصفية والترتيب · بطاقات المجموعات ← بطاقات العناصر (بطاقات/قائمة) ← نافذة العنصر الجانبية · ومعاينة ما يراه الشريك */
  var ivTl = function (g, tone, cls) { var h = typeof window.__tqTile === 'function' ? window.__tqTile(g, tone || 'teal') : ''; return '<span class="egh-tile' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + (h || ivU(g, 22)) + '</span>'; };
  var ivPill = function (t, tone) { return '<span class="t2-pill' + (tone ? ' is-' + tone : '') + '">' + ivE(t) + '</span>'; };
  var IV_ST = { on: ['مفعّل', 'ok'], off: ['موقوف', ''], warn: ['لا يظهر في أي مكان', 'warn'] };
  var ivSt = function (x) { if (!x.active) return 'off'; if (['sub', 'para', 'flag'].indexOf(x.kind) < 0 && !(x.locs || []).length) return 'warn'; return 'on'; };
  var ivCnt = function (L) { var c = { n: L.length, on: 0, off: 0, warn: 0 }; L.forEach(function (x) { c[ivSt(x)]++; }); return c; };
  var IV_KN = { step: 'خطوة', note: 'تنبيه', para: 'فقرة', sub: 'عنوان فرعي', section: 'قسم', option: 'طريقة دفع', value: 'قيمة', pledge: 'إقرار', flag: 'إعداد' };
  var ivShort = function (t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  var ivN = function (v) { var n = Number(v) || 0; return n % 1 ? n2(n) : n.toLocaleString('en-US'); };
  var ivTT = function (x) { var c = ivCfg(x), lb = x.src === 'l' ? x.label : x.title;
    if (!lb && x.kind === 'note') return ['تنبيه', ivShort(x.body, 90)];
    if (x.grp === 'names') return [lb, x.body];
    if (!lb && x.kind === 'para') { var ci = String(x.body || '').indexOf(':'); if (ci > 0 && ci < 45 && ci < String(x.body).length - 1) return [x.body.slice(0, ci), ivShort(x.body.slice(ci + 1).trim(), 90)]; }
    if (x.src === 'l' && x.list_key === 'sub_type') return [lb, (Number(c.pct) ? c.pct + '٪ من المبلغ · من ' + ivN(x.value) + (c.max != null && c.max !== '' ? ' إلى ' + ivN(c.max) : ' فأكثر') + ' ر.س' : (Number(x.value) ? 'سعر ثابت ' + ivN(x.value) + ' ر.س' : 'مجانًا')) + ' · ' + ((c.types || []).length ? (c.types || []).map(function (t) { return t === 'extended' ? 'العائد الثابت' : 'مرتبطة بعميل'; }).join('، ') : 'كل الأنواع')];
    var sub = x.src === 'l' ? (x.list_key === 'sub_type' ? (Number(c.pct) ? c.pct + '٪ · ' + n2(x.value || 0) + (c.max != null && c.max !== '' ? '–' + n2(c.max) : '+') + ' ر.س' : (Number(x.value) ? n2(x.value) + ' ر.س ثابت' : 'مجانًا')) + ' · ' + ((c.types || []).length ? (c.types || []).map(function (t) { return t === 'extended' ? 'العائد الثابت' : 'مرتبطة بعميل'; }).join('، ') : 'كل الأنواع')
      : x.list_key === 'fee_item' ? n2(x.value || 0) + ' ر.س' : x.list_key === 'payout' ? (x.value ? 'كل ' + x.value + ' شهر' : '—') : ivShort(x.body, 90))
      : x.kind === 'value' ? (x.value == null ? '' : x.value + (/cap_|days_/.test(x.id) ? ' يوم' : '٪')) + (x.body ? ' · ' + ivShort(x.body, 70) : '') : x.kind === 'section' ? x.body : (lb ? ivShort(x.body, 90) : IV_KN[x.kind] || '');
    return [lb || ivShort(x.body, 70), sub]; };
  var ivSecs = function (G) { var E = ivEls(), R = [];
    if (G.guide) E.filter(function (x) { return x.grp === 'guide' && x.kind === 'section'; }).sort(function (a, b) { return a.sort - b.sort; }).forEach(function (s) { var L = [s];
      E.filter(function (x) { return x.parent === s.id; }).sort(function (a, b) { return a.sort - b.sort; }).forEach(function (b) { if (b.title) L.push(b); E.filter(function (x) { return x.parent === b.id; }).sort(function (a, c) { return a.sort - c.sort; }).forEach(function (p) { L.push(p); }); });
      R.push({ h: s.body + ': ' + s.title, L: L }); });
    else G.parts.forEach(function (pt) { var L = ivPart(G, pt); if (!pt.h && R.length && !R[R.length - 1].h) R[R.length - 1].L = R[R.length - 1].L.concat(L); else R.push({ h: pt.h || '', L: L }); });
    return R; };
  var ivBar = function (id, ph, q, f, so, chips, sorts) { return '<div class="egh-bar"><span class="egh-qw">' + ivU('magnifying-glass', 16) + '<input class="t2-input egh-q" id="' + id + '" type="search" placeholder="' + ivE(ph) + '" aria-label="' + ivE(ph) + '" value="' + ivE(q) + '" data-iv-q="1"></span>'
    + '<div class="egh-chips" role="group" aria-label="تصفية">' + chips.map(function (c) { return '<button type="button" class="egh-chip' + (f === c[0] ? ' is-on' : '') + '" aria-pressed="' + (f === c[0]) + '" data-iv-f="' + c[0] + '">' + c[1] + '<span class="egh-chip-n">' + c[2] + '</span></button>'; }).join('') + '</div>'
    + '<select class="t2-input egh-sort" aria-label="الترتيب" data-iv-so="1">' + sorts.map(function (s) { return '<option value="' + s[0] + '"' + (so === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></div>'; };
  var ivKpis = function (c) { return '<div class="egh-kpis">' + [['squares-four', 'blue', 'الإجمالي', c.n], ['check-circle', 'green', 'مفعّل', c.on], ['x-circle', 'slate', 'موقوف', c.off], ['warning', 'saffron', 'لا يظهر في أي مكان', c.warn]].map(function (x) { return '<div class="egh-kpi">' + ivTl(x[0], x[1], 'is-sm') + '<span><b>' + x[3] + '</b><small>' + x[2] + '</small></span></div>'; }).join('') + '</div>'; };
  var ivHead = function (g, tone, t, sub, acts) { return '<div class="eg9-head egh-head"><div class="egh-head-t">' + ivTl(g, tone, 'is-lg') + '<div><h2>' + ivE(t) + '</h2><small>' + ivE(sub) + '</small></div></div><div class="egh-head-a">' + acts + '</div></div>'; };
  var ivBtn = function (lb, ic, attr, cls) { return '<button type="button" class="eg9-btn' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + ivU(ic, 16) + lb + '</button>'; };
  var ivDlg = function (x, G, can) { var t = ivTT(x), isL = x.src === 'l', hasT = isL || ['section', 'sub', 'value', 'option', 'pledge', 'flag'].indexOf(x.kind) >= 0, hasB = x.kind !== 'sub' && x.kind !== 'flag';
    var val = isL ? (x.list_key === 'fee_item' ? ['ر.س', x.value, 'الرسم قبل الضريبة'] : x.list_key === 'payout' ? ['شهر', x.value, 'كل كم شهر يُصرف'] : null) : x.kind === 'value' ? (/cap_|days_/.test(x.id) ? ['يوم', x.value, 'عدد الأيام'] : ['٪', x.value, 'النسبة']) : null;
    var b = isL && x.list_key === 'sub_type' ? ivPkgCard(x, can, true)
      : '<div class="ivs-el' + (x.active ? '' : ' is-off') + '"><div class="ivs-elr">' + ivSw(x.k, x.active, 'مفعّل', can) + (val ? '<label class="ivs-v"><small class="par-mut">' + val[2] + '</small><input type="number" inputmode="decimal" data-iv-v="' + ivE(x.k) + '" value="' + (val[1] == null ? '' : ivE(val[1])) + '"' + (can ? '' : ' disabled') + ' aria-label="' + val[2] + '"><small>' + val[0] + '</small></label>' : '') + '</div>' + (x.kind === 'para' || x.kind === 'sub' ? '<small class="par-mut">يظهر حيث يظهر قسمه — من بطاقة القسم</small>' : x.grp === 'names' ? '<small class="par-mut">يُستخدم في نموذج الفرصة لتكوين الاسم تلقائيًا</small>' : x.grp === 'note' ? '<small class="par-mut">' + ivE(x.body || '') + ' — الإيقاف يمنع إرسال هذا الإشعار، والمعاينة تنبّه لذلك.</small>' : ivLocs(x, can))
      + (isL && x.list_key === 'risk' ? '<div class="ivs-lc is-b"><small>قوة الضمانات التلقائية</small>' + [['high', 'مرتفعة'], ['mid', 'متوسطة'], ['low', 'منخفضة']].map(function (z) { var on = (ivCfg(x).strength || '') === z[0]; return '<button type="button" class="ivs-lch' + (on ? ' is-on' : '') + '" data-iv-rs="' + ivE(x.k) + '|' + z[0] + '"' + (can ? '' : ' disabled') + '>' + z[1] + '</button>'; }).join('') + '</div>' : '') + '</div>';
    var tx = can && (hasT || hasB) && x.kind !== 'flag' ? '<div class="ivs-el"><b>النص</b>' + (hasT ? '<label class="ivs-pf"><small>' + (isL ? 'الاسم' : x.kind === 'section' ? 'عنوان القسم' : 'العنوان') + '</small><input class="t2-input" data-iv-tt="1" value="' + ivE(isL ? x.label : x.title) + '" maxlength="200"></label>' : '')
      + (hasB ? '<label class="ivs-pf"><small>' + (isL ? 'الشرح' : x.kind === 'section' ? 'الترتيب (أولاً، ثانياً…)' : 'النص') + '</small><textarea class="t2-input" data-iv-tb="1" rows="' + (x.kind === 'section' ? 1 : 5) + '" maxlength="4000">' + ivE(x.body) + '</textarea></label>' : '') + '<div class="ivs-dm" role="alert"></div><div class="par-acts is-end">' + ivBtn('حفظ النص', 'check', 'data-iv-tx="' + ivE(x.k) + '"', 'is-pri') + '</div></div>' : '';
    return '<div class="egh-drb" data-iv-bg="1"><div class="egh-dr" role="dialog" aria-modal="true" aria-label="' + ivE(t[0]) + '"><div class="egh-dr-h">' + ivTl(G.g, G.tone, 'is-sm') + '<div class="egh-dr-t"><small>' + ivE(G.t) + '</small><b>' + ivE(t[0]) + '</b></div><button type="button" class="egh-dr-x" aria-label="إغلاق" data-iv-x="1">' + ivU('x', 18) + '</button></div><div class="egh-dr-b">' + b + tx + '</div></div></div>'; };
  page('par-set-inv', 'إعدادات الشراكات', ['gear-six', 'slate'], 'par', function (S, k) {
    var J = IVR.inv; if (!J) return [note('جارٍ التحميل…')];
    var can = !!J.can_manage, E = ivEls(); if (!S.sim) S.sim = { t: 'partnership', sh: 10, sp: 1000, rt: 18, mr: 1.5, mo: 12, fq: 'monthly', rk: 'b', gs: ['econtract', 'promissory'], st: 'high', pk: 'classic', pay: 'pay.wallet', ok: false };
    var root = el('div', { class: 'eg9 ivs' }), h = '', G = S.g ? IV_G.filter(function (g) { return g.id === S.g; })[0] : null, has = function (x, q) { var t = ivTT(x); return !q || (t[0] + ' ' + t[1] + ' ' + (x.body || '')).indexOf(q) >= 0; };
    var reloadB = ivBtn('تحديث', 'arrows-clockwise', 'data-iv-rl="1"');
    if (!G) { var A0 = IV_G.map(function (g) { var L = ivAll(g); return { g: g, L: L, c: ivCnt(L), on: ivGOn(g.id) }; }), all = { n: 0, on: 0, off: 0, warn: 0 }; A0.forEach(function (a) { ['n', 'on', 'off', 'warn'].forEach(function (z) { all[z] += a.c[z]; }); });
      var q = S.q || '', f = S.f || 'all', so = S.so || 'def', cf = function (a, z) { return z === 'all' || (z === 'off' ? a.c.off > 0 || !a.on : z === 'warn' ? a.c.warn > 0 : a.c.off + a.c.warn === 0 && a.on); };
      var V = A0.filter(function (a) { return cf(a, f) && (!q || (a.g.t + ' ' + a.g.d).indexOf(q) >= 0 || a.L.some(function (x) { return has(x, q); })); });
      if (so === 'count') V = V.slice().sort(function (a, b) { return b.c.n - a.c.n; }); else if (so === 'name') V = V.slice().sort(function (a, b) { return a.g.t.localeCompare(b.g.t, 'ar'); }); else if (so === 'off') V = V.slice().sort(function (a, b) { return (b.c.off + b.c.warn) - (a.c.off + a.c.warn); });
      h += ivHead('gear-six', 'teal', 'مركز إعدادات الشراكات', 'كل ما يخص الشراكات — ' + IV_G.length + ' مجموعات · ' + all.n + ' عنصرًا', reloadB) + ivKpis(all)
        + ivBar('ivs-q0', 'ابحث في الإعدادات وعناصرها', q, f, so, [['all', 'الكل', A0.length], ['ok', 'مكتملة', A0.filter(function (a) { return cf(a, 'ok'); }).length], ['warn', 'لا يظهر بعضها', A0.filter(function (a) { return cf(a, 'warn'); }).length], ['off', 'فيها موقوف', A0.filter(function (a) { return cf(a, 'off'); }).length]], [['def', 'الترتيب الافتراضي'], ['count', 'الأكثر عناصر'], ['off', 'الأكثر موقوفًا'], ['name', 'الاسم']]);
      h += V.length ? '<div class="egh-grid">' + V.map(function (a) { var hit = q ? a.L.filter(function (x) { return has(x, q); }).length : 0, g = a.g;
        return '<button type="button" class="egh-card' + (a.c.warn ? ' is-warn' : '') + '" data-iv-g="' + g.id + '" aria-label="' + ivE(g.t) + ' — ' + a.c.n + ' عنصر"><span class="egh-card-top">' + ivTl(g.g, g.tone, 'is-lg') + '<span class="egh-card-n"><b>' + a.c.n + '</b><small>عنصر</small></span></span><span class="egh-card-t">' + ivE(g.t) + '</span><span class="egh-card-d">' + ivE(g.d) + '</span>'
          + '<span class="egh-card-st">' + (a.on ? '<span class="egh-dot is-on">' + a.c.on + ' مفعّل</span>' : '<span class="egh-dot is-off">' + ivE(g.off || 'القسم موقوف') + '</span>') + (a.c.off ? '<span class="egh-dot is-off">' + a.c.off + ' موقوف</span>' : '') + (a.c.warn ? '<span class="egh-dot is-warn">' + a.c.warn + ' لا يظهر</span>' : '') + '</span>'
          + (hit ? '<span class="egh-card-hit">' + hit + ' نتيجة مطابقة</span>' : '') + '<span class="egh-card-go">عرض وتعديل' + ivU('caret-left', 14) + '</span></button>'; }).join('') + '</div>' : '<div class="ivs-hid">لا توجد مجموعة تطابق البحث أو التصفية.</div>';
    } else {
      var gi = ivBy('i:grp.' + G.id), AL = ivAll(G), gc = ivCnt(AL), iq = S.iq || '', iff = S.if || 'all', iso = S.iso || 'def', gv = S.gv || 'grid', N = 12;
      var ids = AL.filter(function (x) { return x.kind !== 'sub' && x.kind !== 'para'; });
      var nL = !!G.noLoc; if (nL) S.pvOn = false; /* v1852: «إشعارات الشركاء» لا مواضع ظهور ولا معاينة صفحة لها */
      h += ivHead(G.g, G.tone, G.t, G.d, (nL ? '' : '<button type="button" class="egh-pvi" data-iv-pvt="1" aria-pressed="' + !!S.pvOn + '">' + ivU(S.pvOn ? 'eye-slash' : 'eye', 18) + '<span>' + (S.pvOn ? 'إخفاء المعاينة' : 'معاينة') + '</span></button>') + reloadB + ivBtn('كل الإعدادات', 'squares-four', 'data-iv-back="1"')) + ivKpis(gc);
      h += '<section class="egh-list"><div class="egh-list-h">' + ivTl(G.g, G.tone) + '<b>القسم كاملًا</b><small>' + (nL ? (gi && gi.active ? 'الإشعارات مفعّلة' : 'كل إشعارات الشركاء موقوفة') : gi && gi.active ? 'ظاهر للشريك' : 'موقوف — لا يظهر للشريك') + '</small></div><div class="ivs-elr">' + (gi ? ivSw(gi.k, gi.active, G.all || 'القسم كامل مفعّل', can) : '') + '</div>'
        + (nL ? '' : '<div class="ivs-lc is-b"><small>عناصره كلها تظهر في</small>') + (nL ? [] : IV_LOC).map(function (l) { var a = ids.length && ids.every(function (x) { return (x.locs || []).indexOf(l[0]) >= 0; }); return '<button type="button" class="ivs-lch' + (a ? ' is-on' : '') + '" data-iv-bulk="' + l[0] + '|' + (a ? 0 : 1) + '"' + (can ? '' : ' disabled') + '>' + ivU(l[2], 13) + l[1] + '</button>'; }).join('') + (nL ? '' : '</div>') + '</section>';
      h += ivBar('ivs-q1', 'ابحث في «' + G.t + '»', iq, iff, iso, [['all', 'الكل', gc.n], ['on', 'مفعّل', gc.on], ['off', 'موقوف', gc.off], ['warn', 'لا يظهر', gc.warn]], [['def', 'الترتيب الافتراضي'], ['st', 'الحالة'], ['name', 'الاسم']]);
      var secs = ivSecs(G).map(function (s) { var L = s.L.filter(function (x) { return has(x, iq) && (iff === 'all' || ivSt(x) === iff); }); if (iso === 'name') L = L.slice().sort(function (a, b) { return ivTT(a)[0].localeCompare(ivTT(b)[0], 'ar'); }); else if (iso === 'st') { var o = { warn: 0, off: 1, on: 2 }; L = L.slice().sort(function (a, b) { return o[ivSt(a)] - o[ivSt(b)]; }); } return { h: s.h, L: L }; }).filter(function (s) { return s.L.length; });
      var tot = secs.reduce(function (a, s) { return a + s.L.length; }, 0), left = S.all ? Infinity : N, shown = 0, rows = '';
      secs.forEach(function (s) { if (left <= 0) return; var L = s.L.slice(0, left); left -= L.length; shown += L.length;
        var cards = L.map(function (x, n) { var t = ivTT(x), st = ivSt(x), SS = IV_ST[st], ic = x.kind === 'section' ? 'file-text' : x.kind === 'para' ? 'list-checks' : x.id === 'note.risk' ? 'info' : G.g;
          /* v1852: درجات التصنيف بشارتها الملوّنة (A+ … D) بدل أيقونة التحذير، والاسم بلا تكرار الدرجة */
          var rg = x.src === 'l' && x.list_key === 'risk' ? String(x.label || '').split(' ')[0] : '';
          /* v1856: قوة الضمانات بألوان مستواها، وكل نوع ضمان بأيقونته — بدل أيقونة واحدة مكررة */
          var GSx = x.src === 'l' && x.list_key === 'guar_strength' ? { high: 'green', mid: 'teal', low: 'saffron', vlow: 'red' }[x.code] : '', GIx = x.src === 'l' && x.list_key === 'guarantee' ? { econtract: 'file-text', promissory: 'seal-check', cheques: 'receipt', debit: 'bank', salary: 'money', guarantor: 'user-circle' }[x.code] : '';
          var tlx = rg ? '<span class="tr-g ' + ({ 'A+': 'g1', A: 'g2', B: 'g3', C: 'g4', D: 'g5' }[rg] || 'g3') + '"><bdi dir="ltr">' + ivE(rg) + '</bdi></span>' : GSx ? ivTl('shield-check', GSx) : GIx ? ivTl(GIx, G.tone) : ivTl(ic, G.tone); if (rg) t = [String(t[0]).slice(rg.length).trim() || t[0], t[1]];
          return gv === 'grid' ? '<button type="button" class="egh-row is-' + st + ' is-click" data-iv-it="' + ivE(x.k) + '" aria-label="تعديل — ' + ivE(t[0]) + '"><span class="egh-cd-top"><span class="egh-row-ic is-tile">' + tlx + '</span>' + ivPill(SS[0], SS[1]) + '</span><span class="egh-row-m"><b>' + ivE(t[0]) + '</b>' + (t[1] ? '<small>' + ivE(t[1]) + '</small>' : '') + '</span><span class="egh-cd-go"><span>تعديل</span>' + ivU('caret-left', 14) + '</span></button>'
            : '<button type="button" class="egh-row is-' + st + ' is-click" data-iv-it="' + ivE(x.k) + '" aria-label="تعديل — ' + ivE(t[0]) + '"><span class="egh-row-tl">' + tlx + '</span><span class="egh-row-m"><b>' + ivE(t[0]) + '</b>' + (t[1] ? '<small>' + ivE(t[1]) + '</small>' : '') + '</span><span class="egh-row-a">' + ivPill(SS[0], SS[1]) + '<span class="egh-row-go">تعديل' + ivU('caret-left', 14) + '</span></span></button>'; }).join('');
        rows += gv === 'grid' ? '<div class="egh-gsec">' + (s.h ? '<div class="egh-gsec-h"><b>' + ivE(s.h) + '</b><span>' + s.L.length + '</span></div>' : '') + '<div class="egh-cards n' + Math.min(L.length, 4) + '">' + cards + '</div></div>' : (s.h ? '<div class="egh-grp">' + ivE(s.h) + '</div>' : '') + cards; });
      h += '<section class="egh-list"><div class="egh-list-h">' + ivTl(G.g, G.tone) + '<b>العناصر</b><small>يظهر ' + shown + ' من ' + tot + '</small><div class="shx-seg eqs-vseg" role="tablist" aria-label="طريقة عرض العناصر">' + [['grid', 'بطاقات', 'squares-four'], ['list', 'قائمة', 'list']].map(function (v) { return '<button type="button" role="tab" aria-selected="' + (gv === v[0]) + '" class="' + (gv === v[0] ? 'is-on' : '') + '" data-iv-gv="' + v[0] + '">' + ivU(v[2], 15) + v[1] + '</button>'; }).join('') + '</div></div>'
        + (rows ? '<div class="egh-rows is-' + gv + '">' + rows + '</div>' : '<small class="eg9-hint">لا عناصر تطابق البحث أو التصفية.</small>')
        + (tot > N ? ivBtn(S.all ? 'عرض أقل' : 'عرض الكل (' + tot + ')', S.all ? 'caret-up' : 'caret-down', 'data-iv-all="1"') : '') + '</section>';
      if (S.pvOn) { var pvL = S.pv || G.pv;
        h += '<section class="egh-list ivs-pv"><div class="egh-list-h">' + ivTl('eye', 'teal') + '<b>المعاينة — كما يراها الشريك</b></div><div class="ivs-pvh"><span class="par-seg">' + IV_LOC.map(function (l) { return '<button type="button" class="' + (pvL === l[0] ? 'is-on' : '') + '" data-iv-pv="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</span><span class="par-seg">' + [['m', 'الجوال'], ['d', 'الحاسوب']].map(function (d) { return '<button type="button" class="' + ((S.dev || 'd') === d[0] ? 'is-on' : '') + '" data-iv-dev="' + d[0] + '">' + d[1] + '</button>'; }).join('') + '</span></div><div class="ivs-stg">' + ivSim(S.sim) + '<div class="ivs-dev' + (S.dev === 'm' ? ' is-m' : '') + '">' + ivPv(Object.assign({}, S.sim, { pv: pvL })) + '</div></div></section>'; }
      /* v1841: العطل الرسمية والإجازات — تُستثنى من أيام العمل في إتاحة رأس المال */
      if (G.id === 'freq') { var HL = IVR.hol; h += '<section class="egh-list"><div class="egh-list-h">' + ivTl('calendar-blank', 'red') + '<b>العطل الرسمية والإجازات</b><small>' + (HL ? HL.length + ' عطلة' : 'جارٍ التحميل…') + '</small>' + (can ? ivBtn('إضافة عطلة', 'plus', 'data-iv-hadd="1"', 'is-pri') : '') + '</div>'
        + '<small class="eg9-hint">تُستثنى هذه الأيام والعطلة الأسبوعية من مدة إتاحة رأس المال ومدة تنفيذ السحب، فلا تُحتسب إلا أيام العمل الرسمية (من الأحد إلى الخميس).</small>'
        + (HL && HL.length ? '<div class="tr-cards">' + HL.map(function (x) { return '<div class="tr-c">' + ivT('calendar-blank', 'red', 'is-s') + '<span><b>' + ivE(x.name) + '</b><small>' + ocD(x.date_from) + (x.date_to !== x.date_from ? ' – ' + ocD(x.date_to) : '') + '</small>' + (can ? '<span class="jf-dra"><button type="button" class="eg9-btn" data-iv-hed="' + x.id + '">' + ivU('pencil-simple', 15) + 'تعديل</button><button type="button" class="eg9-btn par-danger" data-iv-hdel="' + x.id + '">' + ivU('trash', 15) + 'حذف</button></span>' : '') + '</span></div>'; }).join('') + '</div>' : HL ? '<small class="eg9-hint">لم تُضف عطل بعد.</small>' : '') + '</section>'; if (!HL) holLoad(function () { draw(k); }); }
      var X = S.it && ivBy(S.it); if (X) h += ivDlg(X, G, can); else S.it = null;
    }
    root.innerHTML = h;
    root.addEventListener('click', function (e) { var b = e.target.closest('button'), d0 = e.target.dataset || {};
      if (!b) { if (d0.ivBg) { S.it = null; draw(k); } return; } if (b.disabled) return; var d = b.dataset;
      if (d.ivBack) { S.g = null; S.pv = ''; S.it = null; S.pvOn = false; draw(k); }
      else if (d.ivG) { S.g = d.ivG; S.pv = ''; S.iq = ''; S.if = 'all'; S.all = false; S.it = null; draw(k); try { window.scrollTo(0, 0); } catch (x) { void x; } }
      else if (d.ivRl) { IVR.inv = null; IVR.hol = null; reload(k); }
      else if (d.ivHadd || d.ivHed) { var H0 = d.ivHed ? (IVR.hol || []).filter(function (x) { return x.id === d.ivHed; })[0] : null, HF = { name: H0 ? H0.name : '', from: H0 ? H0.date_from : '', to: H0 ? H0.date_to : '' }, K2 = kit();
        var nm = el('input', { class: 't2-input', maxlength: '120', value: HF.name, placeholder: 'مثال: إجازة عيد الفطر', oninput: function (ev) { HF.name = ev.target.value; } });
        var sv = btn('حفظ', { cls: 'is-pri', ic: 'check', on: function () { if (String(HF.name).trim().length < 2) return dh.msg('اكتب اسم العطلة.'); if (!HF.from) return dh.msg('اختر تاريخ البداية.'); if (HF.to && HF.to < HF.from) return dh.msg('تاريخ النهاية قبل البداية.');
          act(sv, dh, function () { return rpc('admin_par_holiday_save', { p: { id: H0 ? H0.id : null, name: HF.name.trim(), from: HF.from, to: HF.to || HF.from } }); }, function () { IVR.hol = null; IVR.holS = null; holLoad(function () { draw(k); }); }); } });
        var dh = drawer({ t: H0 ? 'تعديل عطلة' : 'إضافة عطلة', g: 'calendar-blank', tone: 'red', fit: true, body: [el('label', { class: 'ivs-pf' }, [el('small', { text: 'اسم العطلة أو الإجازة' }), nm]),
          el('div', { class: 'wz-dates' }, [el('div', { class: 'ivs-pf' }, [el('small', { text: 'من تاريخ' }), el('div', { class: 't2 wz-t2' }, [K2.datePick({ value: HF.from, title: 'من تاريخ', onChange: function (v) { HF.from = v; } })])]), el('div', { class: 'ivs-pf' }, [el('small', { text: 'إلى تاريخ' }), el('div', { class: 't2 wz-t2' }, [K2.datePick({ value: HF.to, title: 'إلى تاريخ', onChange: function (v) { HF.to = v; } })])])])], foot: [sv] }); }
      else if (d.ivHdel) { var H1 = (IVR.hol || []).filter(function (x) { return x.id === d.ivHdel; })[0]; if (!H1) return;
        var dl = btn('نعم، احذفها', { cls: 'par-danger', ic: 'trash', on: function () { act(dl, dd, function () { return rpc('admin_par_holiday_delete', { p_id: H1.id }); }, function () { IVR.hol = null; IVR.holS = null; holLoad(function () { draw(k); }); }); } });
        var dd = drawer({ t: 'حذف عطلة', g: 'trash', tone: 'red', fit: true, body: [el('div', { class: 'oc-st is-warn' }, [tile('warning', 'red'), el('span', {}, [el('em', { text: 'حذف نهائي' }), el('b', { text: H1.name + ' · ' + ocD(H1.date_from) + (H1.date_to !== H1.date_from ? ' – ' + ocD(H1.date_to) : '') }), el('small', { text: 'تُحذف العطلة نهائيًا، وتُحتسب أيامها أيام عمل بعد الحذف.' })])])], foot: [dl] }); }
      else if (d.ivF) { if (G) { S.if = d.ivF; S.all = false; } else S.f = d.ivF; draw(k); }
      else if (d.ivGv) { S.gv = d.ivGv; draw(k); } else if (d.ivAll) { S.all = !S.all; draw(k); }
      else if (d.ivIt) { S.it = d.ivIt; draw(k); setTimeout(function () { var n = document.querySelector('.egh-dr .egh-dr-x'); if (n) n.focus(); }, 30); }
      else if (d.ivX) { S.it = null; draw(k); }
      else if (d.ivPvt) { S.pvOn = !S.pvOn; draw(k); }
      else if (d.ivTx) { var z0 = ivBy(d.ivTx), dr = b.closest('.egh-dr'), tt = dr.querySelector('[data-iv-tt]'), tb = dr.querySelector('[data-iv-tb]'), m0 = dr.querySelector('.ivs-dm'), p0 = {};
        if (!z0) return; if (tt) { if (blank(tt.value) && z0.src === 'l') { m0.textContent = 'اكتب الاسم.'; return; } p0[z0.src === 'l' ? 'label' : 'title'] = tt.value.trim(); }
        if (tb) { if (blank(tb.value) && ['step', 'note', 'para', 'pledge'].indexOf(z0.kind) >= 0) { m0.textContent = 'اكتب النص.'; return; } p0.body = tb.value.trim(); }
        ivSave(k, z0, p0); }
      else if (d.ivSw) { var x = ivBy(d.ivSw); if (x) ivSave(k, x, { active: !x.active }); }
      else if (d.ivLoc) { var p = d.ivLoc.split('|'), y = ivBy(p[0]); if (y) { var s = (y.locs || []).filter(function (l) { return l !== p[1]; }); if ((y.locs || []).indexOf(p[1]) < 0) s.push(p[1]); ivSave(k, y, { locs: s }); } }
      else if (d.ivBulk) { var q = d.ivBulk.split('|'); ivBulk(k, G, q[0], q[1] === '1'); }
      else if (d.ivPt || d.ivPr) { var q3 = (d.ivPt || d.ivPr).split('|'), z3 = ivBy(q3[0]); if (z3) { var key = d.ivPt ? 'types' : 'risks', c3 = Object.assign({}, ivCfg(z3)), L3 = (c3[key] || []).slice();
          if (q3[1] === 'all') L3 = []; else if (L3.indexOf(q3[1]) >= 0) L3 = L3.filter(function (v) { return v !== q3[1]; }); else L3.push(q3[1]); c3[key] = L3; ivSave(k, z3, { cfg: c3 }); } }
      else if (d.ivRs) { var q5 = d.ivRs.split('|'), z5 = ivBy(q5[0]); if (z5) ivSave(k, z5, { cfg: Object.assign({}, ivCfg(z5), { strength: q5[1] }) }); }
      else if (d.ivPv) { S.pv = d.ivPv; draw(k); } else if (d.ivDev) { S.dev = d.ivDev; draw(k); }
      else if (d.ivPk) { S.sim.pk = d.ivPk; draw(k); } else if (d.ivPay) { S.sim.pay = d.ivPay; draw(k); } });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.it) { e.stopPropagation(); S.it = null; draw(k); } });
    root.addEventListener('change', function (e) { var t = e.target, d = t.dataset;
      if (d.ivSo) { if (G) S.iso = t.value; else S.so = t.value; draw(k); }
      else if (d.ivV) { var x = ivBy(d.ivV); if (x) ivSave(k, x, { value: t.value === '' ? null : Number(t.value) }); }
      else if (d.ivCf) { var q4 = d.ivCf.split('|'), z4 = ivBy(q4[0]), v4 = t.value === '' ? null : Math.max(0, Number(t.value) || 0); if (z4) { if (q4[1] === 'min') ivSave(k, z4, { value: v4 == null ? 0 : v4 }); else { var c4 = Object.assign({}, ivCfg(z4)); if (q4[1] === 'pct') { v4 = Math.min(100, v4 || 0); } if (v4 == null) delete c4[q4[1]]; else c4[q4[1]] = v4; ivSave(k, z4, { cfg: c4 }); } } }
      else if (d.ivS) { S.sim[d.ivS] = t.tagName === 'SELECT' ? t.value : Number(t.value) || 0; draw(k); }
      else if (d.ivGs) { var g2 = S.sim.gs = (S.sim.gs || []).filter(function (c) { return c !== d.ivGs; }); if (t.checked) g2.push(d.ivGs); draw(k); }
      else if (d.ivOk) { S.sim.ok = t.checked; draw(k); } });
    root.addEventListener('input', function (e) { var t = e.target; if (!t.dataset.ivQ) return; clearTimeout(S.qt); var id = t.id; S.qt = setTimeout(function () { if (G) { S.iq = t.value.trim(); S.all = false; } else S.q = t.value.trim(); draw(k); var q2 = document.getElementById(id); if (q2) { q2.focus(); try { q2.setSelectionRange(q2.value.length, q2.value.length); } catch (x) { void x; } } }, 250); });
    return [root];
  }, function () { return rpc('admin_par_inv_center').then(function (j) { IVR.inv = j; }); });


  aset('par-set-pf', 'إعدادات المحفظة', ['deposit_fee', 'dep_return', 'dep_reject', 'hold_reason', 'hold_dur', 'hold_release']); /* v1821: «بنود رسوم الخدمة» انتقلت إلى «مركز إعدادات الشراكات ← رسوم المشاركة» */
}

/* ───────── الأنماط ───────── */
function css() {
  if (document.getElementById('par-css')) return;
  var s = document.createElement('style'); s.id = 'par-css';
  s.textContent = '.par{display:flex;flex-direction:column;gap:14px;--pi:#0F1B33;--pm:#66748C;--pl:#E3E8F0}' + '.ivs{display:flex;flex-direction:column;gap:12px}.ivs-k{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:700px){.ivs-k{grid-template-columns:repeat(2,minmax(0,1fr))}}.ivs-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px;border:1px solid var(--pl,#E3E8F0);border-radius:16px;background:#fff}.ivs-q{flex:1 1 220px;height:44px;border:1px solid #EEF2F7;border-radius:11px;background:#F8FAFC;padding:0 12px;font:inherit;font-size:16px}.ivs-ch{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--pl,#E3E8F0);background:#fff;font:inherit;font-size:13px;font-weight:800;color:#0F1B33;cursor:pointer}.ivs-ch.is-on{background:#E7F6F6;border-color:#0FA3A8;color:#06707A}.ivs-gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}.ivs-gc{display:flex;flex-direction:column;gap:8px;text-align:start;padding:16px;border:1px solid var(--pl,#E3E8F0);border-radius:18px;background:#fff;font:inherit;color:#0F1B33;cursor:pointer}.ivs-gc:hover,.ivs-gc:focus-visible{border-color:#0FA3A8;box-shadow:0 12px 24px -18px rgba(11,37,82,.6);outline:0}.ivs-r{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.ivs-cnt{display:flex;flex-direction:column;align-items:center;border:1px solid var(--pl,#E3E8F0);border-radius:12px;padding:2px 10px;line-height:1.3}.ivs-cnt b{font-size:19px}.ivs-cnt small{font-size:11px;color:#66748C}.ivs-gt{font-size:16px}.ivs-tag{display:inline-block;font-size:11.5px;font-weight:800;padding:2px 9px;border-radius:999px;background:#E7F6F6;color:#06707A}.ivs-tag.is-off{background:#EEF0F4;color:#66748C}.ivs-go2{display:inline-flex;align-items:center;gap:3px;font-size:12.5px;font-weight:800;color:#06707A}.ivs-gh{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.ivs-gh.is-in{margin-bottom:6px}.ivs-grow{flex:1 1 240px;display:flex;flex-direction:column;gap:4px}.ivs-gh h2{margin:0;font-size:18px}.ivs-gh h3{margin:0;font-size:15.5px}.ivs-sw{width:44px;height:26px;border-radius:999px;border:0;background:#CBD3DF;position:relative;cursor:pointer;flex:none;padding:0}.ivs-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:inset-inline-start .15s}.ivs-sw.is-on{background:#10B981}.ivs-sw.is-on::after{inset-inline-start:21px}.ivs-sw[disabled]{opacity:.55;cursor:not-allowed}.ivs-swl{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;font-weight:800;color:#33435E;white-space:nowrap}.ivs-lc{display:flex;flex-wrap:wrap;gap:4px;align-items:center;border-top:1px dashed var(--pl,#E3E8F0);padding-top:6px;margin-top:2px}.ivs-lc.is-b{border:0;padding:0;margin-top:6px}.ivs-lc small{font-size:11.5px;color:#66748C;margin-inline-end:2px}.ivs-lch{display:inline-flex;gap:4px;align-items:center;min-height:32px;padding:0 9px;border-radius:999px;border:1px solid var(--pl,#E3E8F0);background:#F8FAFC;color:#66748C;font:inherit;font-size:12px;font-weight:800;cursor:pointer}.ivs-lch.is-on{background:#E7F6F6;border-color:#0FA3A8;color:#06707A}.ivs-lch[disabled]{cursor:not-allowed}.ivs-sub{display:flex;gap:10px;align-items:center;font-weight:800;color:#06707A;margin:10px 0 2px;font-size:14.5px}.ivs-sec{display:flex;flex-direction:column;gap:6px}.ivs-ec{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px}.ivs-el{display:flex;flex-direction:column;gap:6px;padding:12px;border:1px solid var(--pl,#E3E8F0);border-radius:16px;background:#fff}.ivs-el.is-off{opacity:.55}.ivs-elt b{font-size:14px;color:#0F1B33;display:block}.ivs-elt p{margin:2px 0 0;font-size:13px;line-height:1.75;color:#66748C}.ivs-elt p.is-i{color:#0F1B33}.ivs-elr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ivs-v{display:inline-flex;gap:4px;align-items:center}.ivs-v input{width:96px;height:38px;border:1px solid var(--pl,#E3E8F0);border-radius:10px;padding:0 8px;font:inherit;font-size:16px}.ivs-v small{font-size:12px;color:#66748C}.ivs-pv{display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden}.ivs-pvh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px;border-bottom:1px solid var(--pl,#E3E8F0)}.ivs-pvh>b{margin-inline-end:auto}.ivs-stg{padding:14px;background:#EEF2F7}.ivs-sim{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:8px}.ivs-sim label{display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:800;color:#66748C}.ivs-sim input,.ivs-sim select{height:40px;border:1px solid var(--pl,#E3E8F0);border-radius:10px;background:#fff;padding:0 8px;font:inherit;font-size:16px}.ivs-gs{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-bottom:10px;font-size:13px}.ivs-gs label{white-space:nowrap}.ivs-dev{margin:0 auto;background:#fff;border:1px solid var(--pl,#E3E8F0);border-radius:18px;padding:16px;box-shadow:0 18px 40px -28px rgba(0,0,0,.45)}.ivs-dev.is-m{max-width:390px}.ivs-h{display:flex;gap:12px;align-items:center;margin-bottom:12px}.ivs-h h3{margin:0;font-size:16px}.ivs-b{border:1px solid var(--pl,#E3E8F0);border-radius:14px;padding:12px;margin-bottom:10px}.ivs-bt{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px;font-size:14.5px}.ivs-bd{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:#FDECEC;color:#B42318}.ivs-bd.is-g{background:#E7F7EF;color:#0E7A52}.ivs-bd.is-s{background:#FFF4DE;color:#9A5B00}.ivs-bd.is-b{background:#E8F1FD;color:#1E5BB8}.ivs-li{font-size:13.5px;margin:4px 0}.ivs-nt{background:#FFF7E6;border:1px solid #FFE0A3;border-radius:12px;padding:8px 10px;font-size:13px;margin-top:8px}.ivs-st{list-style:none;margin:0;padding:0;counter-reset:s}.ivs-st li{counter-increment:s;display:flex;gap:10px;align-items:flex-start;margin:8px 0;font-size:13.5px;line-height:1.8}.ivs-st li::before{content:counter(s);flex:none;width:26px;height:26px;border-radius:8px;background:#0B2552;color:#fff;display:grid;place-items:center;font-size:12.5px;font-weight:800}.ivs-pk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.ivs-pkc{display:flex;flex-direction:column;gap:2px;text-align:start;border:2px solid var(--pl,#E3E8F0);border-radius:14px;padding:10px;background:#fff;font:inherit;color:#0F1B33;cursor:pointer}.ivs-pkc.is-on{border-color:#0FA3A8;background:#E7F6F6}.ivs-pkc em{font-style:normal;font-weight:800;color:#06707A;font-size:13px}.ivs-pkc small{color:#66748C;font-size:12px;line-height:1.6}.ivs-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0 0 10px}.ivs-sum div{border:1px solid var(--pl,#E3E8F0);border-radius:12px;padding:8px}.ivs-sum small{display:block;color:#66748C;font-size:11.5px}.ivs-sum b{font-size:15px}.ivs-sc{overflow-x:auto}.ivs-tb{width:100%;border-collapse:collapse;font-size:13px}.ivs-tb th,.ivs-tb td{padding:7px 6px;border-bottom:1px solid #EEF2F7;text-align:start;white-space:nowrap}.ivs-tb th{color:#66748C;font-size:12px}.ivs-tb tr.is-t td{font-weight:800;background:#E7F6F6}.ivs-tb .is-n{color:#D64545}.ivs-tb .is-p{color:#06707A;font-weight:800}.ivs-tr{border:1px solid var(--pl,#E3E8F0);border-radius:14px;overflow:hidden;margin-bottom:10px}.ivs-tr h4{margin:0;display:flex;gap:10px;align-items:center;padding:10px 12px;background:#F6F8FB;font-size:14.5px}.ivs-tr h4 i{display:block;width:44px;height:3px;background:#C9A24A;border-radius:3px;margin-top:3px}.ivs-trb{padding:4px 14px 10px}.ivs-trb h5{margin:10px 0 4px;font-size:13.5px;color:#06707A}.ivs-trb ol{margin:0;padding-inline-start:22px}.ivs-trb li{margin:5px 0;font-size:13.5px;line-height:1.85}.ivs-trb ol>li::marker{font-weight:800;color:#0B2552}.ivs-trb ul{margin:4px 0;padding-inline-start:18px}.ivs-gd summary{display:flex;gap:8px;align-items:center;cursor:pointer;min-height:44px}.ivs-gd[open] summary{margin-bottom:8px}.ivs-fin{display:flex;gap:10px;align-items:flex-start;border:2px solid #0FA3A8;background:#E7F6F6;border-radius:14px;padding:12px;font-weight:800;font-size:13.5px;line-height:1.8;margin-bottom:6px}.ivs-fin input{width:22px;height:22px;flex:none;margin-top:3px;accent-color:#0FA3A8}.ivs-go{width:100%;min-height:50px;border:0;border-radius:14px;background:#0FA3A8;color:#fff;font:inherit;font-weight:800;font-size:15px;margin-top:8px}.ivs-go:disabled{opacity:.45}.ivs-pay{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:6px}.ivs-pay button{min-height:54px;border:2px solid var(--pl,#E3E8F0);border-radius:14px;background:#fff;font:inherit;font-weight:800;display:flex;gap:8px;align-items:center;justify-content:center;cursor:pointer;color:#0F1B33}.ivs-pay button.is-on{border-color:#0FA3A8;background:#E7F6F6}.ivs-hid{font-size:12.5px;color:#66748C;border:1px dashed var(--pl,#E3E8F0);border-radius:12px;padding:8px;text-align:center;margin-bottom:10px}.ivs-pdf{border:1px solid #E2E8F0;padding:16px}.ivs-bd.is-n{background:#EEF0F4;color:#475569}.ivs-in{width:100%;min-height:44px;border:1px solid #CFD8E3;border-radius:12px;padding:0 12px;background:#fff;font:inherit;font-size:16px;font-weight:500;color:#0F1B33;box-sizing:border-box}.ivs-in:focus{outline:0;border-color:#0FA3A8;box-shadow:0 0 0 3px rgba(15,163,168,.18)}.ivs-in[lang=en]{direction:ltr;text-align:right;font-variant-numeric:lining-nums tabular-nums}.ivs-in[type=date]{direction:ltr;text-align:right}.ivs-wz{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-bottom:12px}.ivs-wzs{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:transparent;cursor:pointer;font:inherit;padding:4px 0;border-bottom:3px solid #EEF2F7}.ivs-wzs small{font-size:11.5px;font-weight:700;color:#66748C;text-align:center;line-height:1.4}.ivs-wzs.is-on{border-bottom-color:#7559F0}.ivs-wzs.is-on small{color:#3C3489}.ivs-wzs.is-ok{border-bottom-color:#22A86B}.ivs-wzp{display:flex;flex-direction:column;gap:12px;border:1px solid var(--pl,#E3E8F0);border-radius:16px;padding:14px}.ivs-wzh{display:flex;align-items:center;gap:8px;font-size:15px}.ivs-ops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ivs-ops.is-4{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.ivs-op{display:flex;align-items:center;gap:10px;text-align:start;border:2px solid var(--pl,#E3E8F0);border-radius:14px;padding:10px;background:#fff;font:inherit;color:#0F1B33;cursor:pointer}.ivs-op.is-on{border-color:#0FA3A8;background:#E7F6F6}.ivs-op b{display:block;font-size:14px}.ivs-op small{display:block;font-size:12px;color:#66748C}.ivs-spl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.ivs-sc{display:flex;flex-direction:column;gap:4px;text-align:start;border:2px solid var(--pl,#E3E8F0);border-radius:14px;padding:10px;background:#fff;font:inherit;color:#0F1B33;cursor:pointer}.ivs-sc.is-on{border-color:#0FA3A8;background:#E7F6F6}.ivs-sc>small{font-size:11.5px;color:#66748C}.ivs-sc>b{font-size:20px}.ivs-sc>b small{font-size:12px;color:#66748C;font-weight:600}.ivs-scr{display:flex;justify-content:space-between;gap:6px;border-top:1px dashed #E6EBF2;padding-top:5px;font-size:12px}.ivs-scr small{color:#66748C}.ivs-scr em{font-style:normal;font-weight:800}.ivs-err{color:#B42318;font-weight:700;font-size:13px}.ivs-ok{color:#0E7A52;font-weight:700;font-size:13px}.ivs-wzv{margin-top:14px}.ivs-wzr .ivs-pf input{width:100%}@media(max-width:640px){.ivs-wz{grid-template-columns:repeat(3,minmax(0,1fr))}}.ivs-oc{border:1px solid var(--pl,#E3E8F0);border-radius:18px;padding:14px;background:#fff;display:flex;flex-direction:column;gap:10px}.ivs-oc .ivs-h{margin:0}.ivs-grow2{flex:1 1 auto;min-width:0}.ivs-grow2 h3{margin:0;font-size:16px;line-height:1.6}.ivs-oc .ivs-sum{margin:0}.ivs-tags{display:flex;flex-wrap:wrap;gap:6px}.ivs-tags .ivs-bd{background:#F1F5F9;color:#334155}.ivs-tags .ivs-bd.is-b{background:#E8F1FD;color:#1E5BB8}.ivs-tags .ivs-bd.is-g{background:#E7F7EF;color:#0E7A52}.ivs-ln{display:flex;align-items:center;gap:8px;font-size:13px;color:#33435E;line-height:1.7}.ivs-ln svg{flex:none;color:#0FA3A8}.ivs-fill{height:8px;border-radius:6px;background:#EEF2F7;overflow:hidden}.ivs-fill i{display:block;height:100%;background:linear-gradient(90deg,#0FA3A8,#22A86B)}.ivs-ocg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.ivs-ocg>button{all:unset;cursor:pointer;display:block;border-radius:18px}.ivs-ocg>button:focus-visible{outline:3px solid #2563EB;outline-offset:2px}.ivs-ocg>button:hover .ivs-oc{box-shadow:0 12px 24px -18px rgba(11,37,82,.6);border-color:#0FA3A8}.par-of{display:flex;flex-direction:column;gap:18px}.par-of .par-fg{row-gap:16px}.par-of .par-fld>small{font-weight:500;color:#66748C;line-height:1.7;margin-top:2px}.par-of .par-chips{gap:8px}.par-of input[type=date]{text-align:right}.ivs-dm{color:#B42318;font-size:13px;font-weight:700;min-height:0}.ivs-dm:empty{display:none}.egh-dr-b .ivs-el{gap:10px}.egh-dr-b .ivs-pf textarea{width:100%;min-height:44px;font:inherit;font-size:16px;line-height:1.8}.egh-dr-b .ivs-pf input{width:100%}.ivs .egh-list .ivs-elr{margin-top:8px}.ivs .egh-list .ivs-lc.is-b{margin-top:8px}.ivs-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:4px}.ivs-pf small{display:block;font-size:11.5px;color:#66748C;margin-bottom:3px}.ivs-pf span{display:flex;align-items:center;gap:4px}.ivs-pf input{width:100%;min-width:0;height:40px;border:1px solid var(--pl,#E3E8F0);border-radius:10px;padding:0 8px;font:inherit;font-size:16px}.ivs-pf em{font-style:normal;font-size:12px;color:#66748C}.ivs-pkc em small{font-weight:600;color:#66748C}.ivs-pdfh{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-bottom:3px solid #0FA3A8;padding-bottom:8px;margin-bottom:10px}.ivs-pdfh b{font-size:20px;color:#0B2552}'+ '.oc2{gap:12px}.oc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}.oc-g.is-3{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}.oc-g.is-2{grid-template-columns:repeat(2,minmax(0,1fr))}.oc-t{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#FFFFFF,#F5F8FC);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.oc-t>span{display:flex;flex-direction:column;min-width:0;line-height:1.35}.oc-t small{font-size:11.5px;color:#66748C;max-width:100%;overflow:hidden;text-overflow:ellipsis}@media(max-width:480px){.oc-t{flex-direction:column;align-items:flex-start;gap:6px;padding:10px}.oc-t>span{width:100%}.oc-t span b{font-size:15px}.par .egl-kpis .egl-kpi{flex-direction:column;align-items:flex-start;gap:6px}.par .egl-kpi-t{width:100%;min-width:0}}@media(max-width:400px){.oc-t span b{font-size:14px}}.oc-t b{font-size:17px;color:#0F1B33;white-space:nowrap}.oc-t b em,.oc-v em{font-style:normal;font-size:11.5px;font-weight:600;color:#66748C}.oc-sh{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;border:1px solid #D7EFE4;background:linear-gradient(180deg,#F3FBF7,#FFFFFF)}.oc-hd{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:800;color:#0E7A52}.oc-v{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:#fff;border:1px solid #E3EFE8;box-shadow:0 6px 12px -12px rgba(14,122,82,.6)}.oc-v small{font-size:11.5px;color:#66748C}.oc-v b{font-size:17px;color:#0E5A3E}.oc-v.is-hl{background:#E7F7EF;border-color:#BFE6D2}.oc-cl{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.oc-cl input[type=range]{flex:1 1 160px;accent-color:#0FA3A8;min-height:32px}.oc-cl .oc-n{width:86px;flex:none;min-height:40px;text-align:center}.oc-cl small{font-size:12px;color:#66748C}.oc-tb td,.oc-tb th{text-align:center}.oc-tb td:first-child,.oc-tb th:first-child{text-align:start}.oc-ps{display:flex;flex-wrap:wrap;gap:6px}.oc-p{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#F1F5F9;color:#334155}.oc-p svg{flex:none}.oc-p.is-b{background:#E8F1FD;color:#1E5BB8}.oc-p.is-g{background:#E7F7EF;color:#0E7A52}.oc-p.is-s{background:#FFF4DE;color:#9A5B00}.oc-fl{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:#F6F8FB;flex-wrap:wrap}.oc-fl>span:nth-child(2){flex:1;min-width:160px;display:flex;flex-direction:column;gap:2px}.oc-fl b{font-size:13.5px}.oc-fl small{font-size:11.5px;line-height:1.6}.oc-rg{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;flex:none}.oc-rg i{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;font-style:normal;font-size:11.5px;font-weight:800;color:#06707A}.oc-tgs{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.oc-tgs:empty{display:none}.oc-tg{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;padding:5px 10px;border-radius:10px;background:#F1F5F9;color:#33435E}.oc-tg.is-g{background:#E7F7EF;color:#0E7A52}.oc-tg.is-s{background:#F1ECFE;color:#5B3FC4}.oc-tg.is-r{background:#FDECEC;color:#B42318}.oc-pay{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.oc-pay button{justify-content:flex-start;text-align:start;padding:8px 10px;gap:10px}.oc-pay button>span{display:flex;flex-direction:column;flex:1;line-height:1.4}.oc-pay button small{font-size:11.5px;font-weight:600;color:#66748C}.oc-pay button.is-off{background:#F6F8FB;color:#94A3B8;cursor:not-allowed}.oc-bk li{font-size:13px}.jf{display:flex;flex-direction:column;gap:12px}.jf-b{display:flex;flex-direction:column;gap:12px}.jf-sh{display:flex;flex-direction:column;gap:8px}.jf-wz{overflow-x:auto;scrollbar-width:none}.jf-ft{justify-content:space-between;position:sticky;bottom:0;background:#fff;padding:10px 0 2px;border-top:1px solid #EEF2F7}.jf-ft [hidden]{display:none}.ivs-tb tr.is-cap td{background:#F1FAF6;color:#0E5A3E;font-weight:700}.oc-sts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.oc-sts.is-3{grid-template-columns:repeat(3,minmax(0,1fr))}@media (max-width:640px){.oc-sts,.oc-sts.is-3{grid-template-columns:minmax(0,1fr)}}.ivs-b .oc-sts,.ivs-b .oc-g,.ivs-b .oc-tgs,.ivs-b .oc-st.is-warn,.ivs-b .par-mut{margin-top:12px}.ivs-pay+.oc-g,.ivs-pay+.oc-sts{margin-top:14px}.oc-st{min-height:64px;box-sizing:border-box}.oc-st{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F5F8FC);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.oc-st>span{display:flex;flex-direction:column;gap:2px;line-height:1.45;min-width:0}.oc-st em{font-style:normal;font-size:11px;font-weight:800;color:#5B3FC4}.oc-st b{font-size:13.5px;color:#0F1B33}.oc-st small{font-size:11.5px;color:#66748C}.oc-st.is-warn{border-color:#F4C7C2;background:linear-gradient(180deg,#FFF8F7,#FFFFFF)}.oc-st.is-warn em{color:#B42318}.oc-st.is-ok{border-color:#BFE6D2;background:linear-gradient(180deg,#F1FAF6,#fff)}.oc-st.is-ok em{color:#0E7A52}.oc-st.is-info{border-color:#D8CFFB;background:linear-gradient(180deg,#F6F3FF,#fff)}.oc-pay button b,.oc-st b,.oc-t small,.oc-v small{white-space:nowrap}.oc-st.is-warn b{white-space:normal}@media(max-width:640px){.oc-st b{white-space:normal;overflow-wrap:anywhere}}.oc-pay{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.oc-pay button>span{min-width:0}.jf .par-now:empty{display:none}.sg-img{max-width:360px;margin:10px auto 0;padding:8px}.sg-img img{display:block;max-width:100%;max-height:120px;width:auto;height:auto;margin:auto}.tr-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:6px 0 10px}.tr-c{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.tr-c>span:last-child{display:flex;flex-direction:column;gap:2px;line-height:1.6;min-width:0}.tr-c b{font-size:13.5px;color:#0F1B33}.tr-c small{font-size:12.5px;color:#55657E}.tr-c.is-w{border-color:#F4C7C2;background:linear-gradient(180deg,#FFF8F7,#fff)}.tr-c.is-n{font-size:13px;color:#33435E}.tr-g{flex:none;min-width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-weight:900;font-size:15px;color:#fff;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 6px 12px -8px rgba(0,0,0,.45)}.tr-g.g1{background:#0E9F6E}.tr-g.g2{background:#22A06B}.tr-g.g3{background:#D69E2E}.tr-g.g4{background:#E07B39}.tr-g.g5{background:#D64545}.wz-dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(max-width:640px){.wz-dates{grid-template-columns:minmax(0,1fr)}}.wz-dates .ivs-pf{min-width:0}.wz-dates .t2-dp,.wz-dates .t2-input{width:100%;box-sizing:border-box}.wz-terms{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:8px}.wz-tc{display:flex;align-items:center;gap:10px;text-align:start;padding:10px 12px;border-radius:14px;border:1px solid #E3E8F0;background:#F6F8FB;font:inherit;cursor:pointer;color:#66748C}.wz-tc>span{display:flex;flex-direction:column;line-height:1.45}.wz-tc b{font-size:13px}.wz-tc small{font-size:11.5px}.wz-tc.is-on{background:linear-gradient(180deg,#fff,#F2FAF9);border-color:#9DD9D6;color:#0F1B33;box-shadow:0 8px 16px -14px rgba(11,37,82,.55)}details.ivs-tr>summary{list-style:none;cursor:pointer}details.ivs-tr>summary::-webkit-details-marker{display:none}details.ivs-tr h4>span:not(.egl-kpi-ic){flex:1;min-width:0}.ivs-tr h4>.egl-kpi-ic{flex:none}.ivs-trx{width:28px;height:28px;border-radius:9px;background:#fff;border:1px solid #E3E8F0;display:grid;place-items:center;flex:none}.ivs-trx::before{content:"";width:8px;height:8px;border-inline-start:2px solid #0B2552;border-bottom:2px solid #0B2552;transform:rotate(-45deg);margin-top:-4px;transition:transform .15s}details.ivs-tr[open] .ivs-trx::before{transform:rotate(135deg);margin-top:4px}.jf-padw{border:1.5px dashed #B9C6D8;border-radius:14px;background:#fff;overflow:hidden}.jf-cv{display:block;width:100%;height:auto;aspect-ratio:900/280;cursor:crosshair}.jf-typed{border:1.5px dashed #B9C6D8;border-radius:14px;background:#fff;min-height:96px;display:grid;place-items:center;font-size:30px;color:#0B2552;font-family:"IBM Plex Sans Arabic",serif;font-style:italic}.jf-otp>span:last-child{flex:1 1 auto;min-width:0}.jf-otp>.egl-kpi-ic{flex:none}.ivs-b>.ivs-bt+*{margin-top:4px}.ivs-b .oc-g+.oc-sc,.ivs-b .oc-sc+.tr-cards,.ivs-b .oc-g+.tr-cards,.ivs-b .tr-cards+.ivs-nt,.ivs-b .ivs-nt+.tr-cards,.ivs-b .tr-cards+.oc-st,.ivs-b .oc-sc+.ivs-nt{margin-top:14px}.ivs-b .tr-cards{gap:10px}.oc-sc{margin:2px 0}.oc-sc span{padding:8px 0}.oc-eq{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:16px;border:1px solid #D7EFE4;background:linear-gradient(180deg,#F3FBF7,#fff)}.oc-eqr{display:flex;align-items:stretch;gap:6px}.oc-eqr>i{align-self:center;font-style:normal;font-weight:900;font-size:18px;color:#0E7A52}.oc-eqb{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:12px;background:#fff;border:1px solid #E3EFE8;box-shadow:0 6px 12px -12px rgba(14,122,82,.6);text-align:center}.oc-eqb small{font-size:11.5px;color:#66748C;white-space:nowrap}.oc-eqb b{font-size:17px;color:#0E5A3E;white-space:nowrap}.oc-eqb b em{font-style:normal;font-size:11px;font-weight:600;color:#66748C}.oc-eqb.is-hl{background:#E7F7EF;border-color:#BFE6D2}.oc-eqc{font-size:12.5px;color:#33435E;line-height:1.7;text-align:center}@media(max-width:520px){.oc-eqr{flex-direction:column}.oc-eqr>i{transform:rotate(90deg)}}.oc-fill2{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F5F8FC);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55);flex-wrap:wrap}.oc-ring{--p:0;width:68px;height:68px;border-radius:50%;flex:none;display:grid;place-items:center;align-content:center;background:radial-gradient(closest-side,#fff 76%,transparent 77% 100%),conic-gradient(#0FA3A8 calc(var(--p)*1%),#E6EBF2 0);box-shadow:0 8px 16px -12px rgba(11,37,82,.6)}.oc-ring i{font-style:normal;font-weight:900;font-size:15px;color:#06707A;line-height:1.1}.oc-ring small{font-size:10px;color:#66748C}.oc-fx{flex:1;min-width:180px;display:flex;flex-direction:column;gap:6px}.oc-fx b{font-size:14.5px;color:#0F1B33}.oc-fx small{font-size:12px;color:#66748C;line-height:1.6}.oc-bar{height:8px;border-radius:6px;background:#EEF2F7;overflow:hidden}.oc-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#0FA3A8,#22A86B)}.oc-dl{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;font-size:12px;font-weight:800;padding:4px 10px;border-radius:999px;background:#FFF4DE;color:#9A5B00}.oc-mk{height:100%;box-sizing:border-box}.oc-cta{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin-top:auto;border-radius:12px;background:#0B2552;color:#fff;font-weight:800;font-size:14px}.ivs-ocg>button:hover .oc-cta{background:#0FA3A8}.sc-tb th{font-size:12px}.sc-tb td{padding:9px 6px;vertical-align:middle}.sc-tb tr:nth-child(even) td{background:#FAFBFD}.sc-n{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:8px;background:#EEF2F7;color:#0B2552;font-weight:800;font-size:12px}.sm-fl{display:flex;flex-direction:column;gap:8px}.sm-s{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.sm-s>.egl-kpi-ic{flex:none}.sm-s>span:not(.egl-kpi-ic){flex:1;display:flex;flex-direction:column;gap:2px;min-width:0;text-align:start}.sm-s>span small{line-height:1.5}.sm-s em{font-style:normal;font-weight:800;font-size:13.5px;color:#0F1B33}.sm-s>span small{font-size:12px;color:#66748C}.sm-s>b{font-size:17px;color:#0F1B33;white-space:nowrap}.sm-s>b small{font-size:11.5px;color:#66748C;font-weight:600}.sm-s.is-t{border-color:#BFE6D2;background:linear-gradient(180deg,#F1FAF6,#fff)}.sm-s.is-t>b{color:#0E7A52;font-size:19px}@media(max-width:520px){.sm-s{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:10px;row-gap:2px;align-items:center}.sm-s>.egl-kpi-ic{grid-row:1/3;align-self:start}.sm-s>span:not(.egl-kpi-ic){display:contents}.sm-s em{grid-column:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sm-s>b{grid-column:3;grid-row:1;font-size:16px}.sm-s>span small{grid-column:2/4;grid-row:2}}.cp2-tl{display:flex;flex-direction:column;gap:14px;position:relative}.cp2{position:relative;display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55)}.cp2:not(:last-child)::after{content:"";position:absolute;inset-inline-start:30px;bottom:-15px;width:2px;height:16px;background:#C9D4E3}.cp2-n{width:34px;height:34px;border-radius:11px;flex:none;display:grid;place-items:center;font-weight:900;color:#fff;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 6px 12px -8px rgba(0,0,0,.45)}.cp2.is-navy .cp2-n{background:#1E3A8A}.cp2.is-saffron .cp2-n{background:#D98A12}.cp2.is-green .cp2-n{background:#13804F}.cp2.is-green{border-color:#BFE6D2;background:linear-gradient(180deg,#F1FAF6,#fff)}.cp2-b{display:flex;flex-direction:column;gap:3px;min-width:0;padding-top:2px}.cp2-b b{font-size:14.5px;color:#0F1B33}.cp2-b>small{font-size:12.5px;color:#55657E}.cp2-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.cp2-ch>span{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px;background:#F1F5F9;color:#33435E}.cp2.is-saffron .cp2-ch>span{background:#FFF4DE;color:#8A5300}.cp2.is-green .cp2-ch>span{background:#E7F7EF;color:#0E6B47}.pk1{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px solid #F2D9A6;background:linear-gradient(180deg,#FFFBF2,#fff);box-shadow:inset 0 1px 0 #fff,0 12px 22px -18px rgba(154,91,0,.55)}.pk1-b{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.pk1-b em{font-style:normal;font-size:11.5px;font-weight:800;color:#9A5B00}.pk1-b b{font-size:17px;color:#0F1B33}.pk1-b small{font-size:12.5px;color:#55657E;line-height:1.6}.pk1-p{flex:none;font-weight:900;font-size:16px;padding:8px 14px;border-radius:12px;background:#FFF4DE;color:#8A5300;white-space:nowrap}.pk1-p.is-free{background:#E7F7EF;color:#0E7A52}.oc-trb{display:inline-flex;align-items:center;gap:5px;margin-top:4px;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:#F1ECFE;color:#4A32A8}.tr-list{display:flex;flex-direction:column;gap:10px}.tr-row{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.tr-no{width:34px;height:34px;border-radius:11px;flex:none;display:grid;place-items:center;font-weight:900;color:#fff;background:#1E3A8A;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}.tr-no.is-x{background:#5B3FC4}.tr-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.tr-m b{font-size:14.5px}.tr-m small{font-size:12.5px;color:#55657E;line-height:1.6}.lc-c{margin-top:0}.lc-c .jf-dra{margin-top:8px}.lc-f{margin-top:8px;width:100%}.lc-cd{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:16px;border:1px solid #C4D9F6;background:linear-gradient(180deg,#F1F7FF,#fff);box-shadow:0 10px 20px -16px rgba(11,37,82,.55)}.lc-cdh{display:flex;align-items:center;gap:10px}.lc-cdh>span:last-child{display:flex;flex-direction:column}.lc-cdh em{font-style:normal;font-size:11.5px;font-weight:800;color:#1E4E99}.lc-cdh b{font-size:14px}.lc-cdg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.lc-cdg>span{display:flex;flex-direction:column;align-items:center;padding:10px 6px;border-radius:14px;background:#fff;border:1px solid #DCE7F7;box-shadow:inset 0 -3px 0 #E8F0FC}.lc-cdg b{font-size:26px;font-weight:900;color:#0B2552;line-height:1.1}.lc-cdg small{font-size:12px;color:#55657E}.pc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}.pc-card{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55)}.pc-card:hover,.pc-card:focus-visible{border-color:#0FA3A8}.pc-h{display:flex;align-items:center;gap:10px}.pc-n{flex:1;min-width:0;display:flex;flex-direction:column}.pc-n b{font-size:14.5px}.pc-n small{font-size:12px;color:#66748C}.pc-ch{display:flex;flex-wrap:wrap;gap:6px}.pc-ch>span{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#F1F5F9;color:#33435E}.pc-go{display:inline-flex;align-items:center;gap:4px;align-self:flex-end;font-size:12.5px;font-weight:800;color:#06707A}.lg-list{display:flex;flex-direction:column;gap:0}.lg-row{display:flex;gap:12px;align-items:flex-start;padding:10px 4px;border-bottom:1px dashed #E3E8F0}.lg-dot{width:10px;height:10px;border-radius:50%;background:#0FA3A8;margin-top:6px;flex:none;box-shadow:0 0 0 3px #E7F6F6}.lg-m{display:flex;flex-direction:column;gap:2px}.lg-m b{font-size:13.5px}.lg-m small{font-size:12px;color:#66748C}.oc-stl{margin-top:10px}.cp-tl{margin:0;padding:0;display:flex;flex-direction:column;gap:0}.cp-s{display:flex;gap:12px;align-items:flex-start;position:relative;padding-bottom:14px}.cp-s:not(:last-child)::before{content:"";position:absolute;inset-inline-start:15px;top:32px;bottom:0;width:2px;background:#D5DEEA}.cp-d{width:32px;height:32px;border-radius:10px;flex:none;display:grid;place-items:center;font-weight:900;color:#fff;background:#1E3A8A;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 6px 12px -8px rgba(0,0,0,.45)}.cp-s.is-ok .cp-d{background:#13804F}.cp-t{display:flex;flex-direction:column;gap:2px;line-height:1.6;padding-top:3px}.cp-t b{font-size:14px;color:#0F1B33}.cp-t small{font-size:12.5px;color:#55657E;font-weight:500}.cp-nt{margin-top:6px}.par-pvw{display:flex;flex-direction:column;gap:12px}.jf-mn{font-size:20px;line-height:1}.jf-stp{display:flex;align-items:center;gap:8px}.jf-stp .ivs-in{width:110px;text-align:center;font-size:18px;font-weight:800}.jf-stp .eg9-btn{min-width:44px;min-height:44px;justify-content:center}.jf-shb .oc-g{margin-top:12px}.jf-fl{margin-top:10px}.tr-g.g0{background:#0B2552}.ivs-sc+.oc-hd2{margin-top:16px}.jf-sum td:first-child{color:#66748C;width:42%}.jf-sum td{white-space:normal}.jf-up{display:flex;align-items:center;gap:12px;padding:16px;border:1.5px dashed #9DB4D6;border-radius:14px;background:#F6F9FE;cursor:pointer}.jf-up>span{display:flex;flex-direction:column;gap:2px}.jf-up b{font-size:14px}.jf-up small{font-size:12px;color:#66748C}.jf-up.is-off{cursor:not-allowed;opacity:.7}.jf-upf{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid #E3E8F0;border-radius:14px;background:#fff}.jf-upf img{max-height:140px}.jf-upa,.jf-dra{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.jf-ft{flex-wrap:wrap;gap:8px}.jf-ft .jf-sv{margin-inline-start:auto}@media(max-width:640px){.jf-ft .jf-sv{order:3;margin-inline-start:0;flex:1 1 100%}}.jf-otpr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-top:8px}.jf-otpr .jf-snd{grid-column:1/-1;display:inline-flex;align-items:center;justify-content:center;gap:6px}.jf-otpr .ivs-in{width:100%;min-width:0;min-height:40px;text-align:center;letter-spacing:4px;font-size:16px}.jf .ivs-wz{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(88px,1fr)}.jf-ft{z-index:5}.jf-must{margin-bottom:2px}.jf-otpr .eg9-btn{min-height:40px}.oc-hd2{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:800;color:#33435E;margin-top:4px}.oc-cap{display:flex;flex-direction:column;gap:6px}.oc-cap small{font-size:12px;line-height:1.7}.oc-sc{display:flex;gap:4px}.oc-sc span{flex:1;text-align:center;font-size:12px;font-weight:700;padding:6px 0;border-radius:9px;background:#F1F5F9;color:#94A3B8}.oc-sc span.is-on{background:#E7F7EF;color:#0E7A52;box-shadow:inset 0 -2px 0 #9FDDBF}.oc-gg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}.oc-gc{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F7F9FC);box-shadow:0 6px 12px -12px rgba(11,37,82,.55);font-size:12.5px;font-weight:700;color:#1E3A66}.oc-gc svg{color:#1E5BB8;flex:none}.oc-step{display:flex;align-items:center;gap:8px;font-weight:800;color:#3C3489;font-size:14px;margin-top:6px}.oc-ov{z-index:2147483001}.wz-t2{background:transparent!important;font-size:inherit}.wz-g.is-bad,.ivs-pf.is-bad{border-radius:12px;outline:2px solid #F4B4AA;outline-offset:4px;background:#FFF7F6}.ivs-pf.is-bad .ivs-in,.ivs-pf.is-bad .t2-input{border-color:#D64545}.wz-em{display:flex;align-items:center;gap:5px;margin-top:4px}.ivs-wzs.is-bad{border-bottom-color:#D64545}.ivs-wzs.is-bad small{color:#B42318}.par-hb.is-blue{border-color:#C4D9F6;background:linear-gradient(180deg,#F1F7FF,#FAFCFF)}.par-hb.is-blue .par-hb-h b{color:#1E4E99}.par-hb.is-blue .par-hb-h small{color:#45618F}.par-hb.is-violet{border-color:#D8CFFB;background:linear-gradient(180deg,#F6F3FF,#FCFBFF)}.par-hb.is-violet .par-hb-h b{color:#4A32A8}.par-hb.is-violet .par-hb-h small{color:#5F4FA0}'
    + '.par .par-k{grid-template-columns:repeat(var(--n,4),minmax(0,1fr))}@media(max-width:1200px){.par .par-k[style*="--n:5"],.par .par-k[style*="--n:6"]{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:900px){.par .par-k,.par .par-k[style*="--n"]{grid-template-columns:repeat(2,minmax(0,1fr))}}.par .egl-kpi{cursor:default}.par button.egl-kpi{cursor:pointer}.par .egl-kpi-t b{font-size:19px}'
    + '.par .egl-kpi-ic.is-lg{width:52px;height:58px}.par .egl-kpi-ic.is-s{width:30px;height:34px}.par-mut{font-size:12px;color:var(--pm)}'
    + '.par-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.par-acts.is-end{justify-content:flex-end}.par-ch .par-acts{margin-inline-start:auto}'
    + '.par-ltb{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:8px;border:1px solid var(--pl);border-radius:16px;background:#fff}.par-q{flex:1 1 240px;box-sizing:border-box;min-width:0;max-width:100%;display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;border-radius:11px;background:#F8FAFC;border:1px solid #EEF2F7;color:var(--pm)}.par-q-in{flex:1;min-width:0;border:0;background:none;font:inherit;font-size:13.5px;color:var(--pi);outline:0}'
    + '.par-ltb .par-fld{flex:1 1 280px}.par-vsel{height:40px;border:1px solid var(--pl);border-radius:11px;padding:0 10px;background:#fff;font:inherit;font-size:13px;font-weight:700;color:var(--pi)}'
    + '.par-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:4px;border-radius:12px;background:#fff;border:1px solid var(--pl)}.par-seg button{height:32px;padding:0 12px;border:0;border-radius:9px;background:none;font:inherit;font-size:12.5px;font-weight:800;color:var(--pi);cursor:pointer}.par-seg button:hover{background:#F1F4F8}.par-seg button.is-on{background:#0B2552;color:#fff}'
    + '.par-list{display:flex;flex-direction:column;gap:10px}.par-row{display:flex;align-items:center;gap:14px;padding:12px 14px;border:1px solid var(--pl);border-radius:16px;background:#fff}.par-row.is-go{cursor:pointer}.par-row.is-go:hover,.par-row.is-go:focus-visible{border-color:#0FA3A8;box-shadow:0 10px 24px -16px rgba(15,29,74,.4);outline:0}'
    + '.par-row>.egl-kpi-ic{width:38px;height:42px}.par-rb{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.par-rt{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.par-rt>b{font-size:14.5px;color:var(--pi)}'
    + '.par-meta{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;color:#33435E}.par-meta b{font-weight:800}.par-meta span{white-space:nowrap}'
    + '.par-rs{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex:none}.par-ra{display:flex;flex-wrap:wrap;gap:8px;flex:none}.par-go{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:800;color:#06707A;white-space:nowrap;flex:none}'
    + '.par-amt{font-size:15px;font-weight:900;color:var(--pi);white-space:nowrap}.par-amt.is-cr{color:#13804F}.par-amt.is-db{color:#B93A2A}'
    + '.par-prog{display:block;width:120px;height:7px;border-radius:99px;background:#E6ECF3;overflow:hidden}.par-prog i{display:block;height:100%;background:linear-gradient(90deg,#0FA3A8,#3FD0D3)}.par-dh .par-prog,.par-card .par-prog{width:100%}'
    + '@media(max-width:700px){.par-row{flex-wrap:wrap}.par-rs{flex-direction:row;align-items:center;width:100%;justify-content:space-between}.par-ra,.par-go{width:100%;justify-content:flex-end}.par-prog{width:90px}}'
    + '.par-ch{display:flex;align-items:center;gap:10px;font-size:15px;color:var(--pi)}.par-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}@media(max-width:900px){.par-g2{grid-template-columns:minmax(0,1fr)}}'
    + '.par-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 22px;margin:0}.par-kv>div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #EEF2F6;font-size:13.5px}.par-kv dt{color:var(--pm)}.par-kv dd{margin:0;font-weight:700;color:var(--pi);text-align:end}'
    + '.par-lx0{gap:12px}.par-lx0.is-cr{background:linear-gradient(180deg,#F2FBF6,#FAFCFD 120px)}.par-lx0.is-db{background:linear-gradient(180deg,#FDF4F4,#FAFCFD 120px)}'
    + '.par-lxs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}.par-lxa{display:grid;gap:3px;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #E6ECF3}.par-lxa small{font-size:11.5px;color:#64748B}.par-lxa b{font-size:16px;font-weight:800;color:#0F1E3A}'
    + '.par-lxa.is-cr{background:#ECFDF3;border-color:#BBF0D0}.par-lxa.is-cr b{color:#047857}.par-lxa.is-db{background:#FEF2F2;border-color:#F8CFCF}.par-lxa.is-db b{color:#B42318}.par-lxa.is-fee b{color:#B45309}'
    + '.par-lx{background:#fff;border:1px solid #E6ECF3;border-radius:14px;overflow:hidden}.par-lx-h{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#F6F8FB;border-bottom:1px solid #EDF1F6}.par-lx-h b{font-size:13px;font-weight:800;color:#0F1E3A}.par-lx-b{padding:10px 12px}'
    + '.par-lxg{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px 14px}.par-lxk{display:flex;align-items:flex-start;gap:8px;min-width:0;padding:6px 0;border-bottom:1px dashed #EDF1F6}.par-lxk>svg,.par-lxk>i,.par-lxk>span:first-child{color:#0F766E;flex:none;margin-top:2px}.par-lxk>span{display:grid;gap:1px;min-width:0}.par-lxk small{font-size:11.5px;color:#64748B}.par-lxk b{font-size:13px;font-weight:700;color:#0F1E3A;overflow-wrap:anywhere}'
    + '.par-lxt{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.par-lxt li{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:99px;background:#fff;border:1px solid #E6ECF3;font-size:12px}.par-lxt li i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#EEF2F7;color:#475569}.par-lxt li.is-on i{background:#D1FAE5;color:#047857}.par-lxt li b{font-weight:700;color:#0F1E3A}.par-lxt li small{color:#64748B}.par-lxt li span{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}'
    + '.par-lxn{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:#FFFBEB;border:1px solid #FDE7B0;color:#78350F;font-size:13px;line-height:1.8}.par-lxn>span{display:grid;gap:2px}.par-lxn b{font-weight:800}'
    + '@media (max-width:640px){.par-lxs{grid-template-columns:repeat(2,minmax(0,1fr))}.par-lxs .par-lxa:last-child:nth-child(odd){grid-column:1/-1}.par-lxg{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px}.par-lxk{padding:5px 0}.par-lxk b{font-size:12.5px}.par-lxt li{flex:1 1 100%;border-radius:12px}}'
    + '.egl-head-s{font-size:13.5px;color:#475569;line-height:1.7}.par-prop{display:grid;gap:12px;padding:14px 16px;border-radius:18px;background:linear-gradient(180deg,#F5F3FF,#fff);border:1.5px solid #C4B5FD;box-shadow:0 8px 22px -16px rgba(91,33,182,.45)}'
    + '.par-prop-h{display:flex;align-items:center;gap:12px}.par-prop-h>span{display:grid;gap:2px;min-width:0}.par-prop-h em{font-style:normal;font-size:12.5px;font-weight:800;color:#5B21B6}.par-prop-h b{font-size:20px;font-weight:800;color:#0F1E3A}.par-prop-h small{font-size:12px;color:#64748B}'
    + '.par-prop-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.par-prop-g>span{display:grid;gap:2px;padding:8px 10px;border-radius:12px;background:#fff;border:1px solid #E9E3FF;min-width:0}.par-prop-g small{font-size:11.5px;color:#64748B}.par-prop-g b{font-size:13px;font-weight:700;color:#0F1E3A;overflow-wrap:anywhere}'
    + '@media (max-width:640px){.par-prop-g{grid-template-columns:minmax(0,1fr)}}'
    + '.wz-trg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.wz-trc{display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;background:#fff;border:1px solid #E6ECF3;min-width:0}.wz-trc>span{display:grid;gap:2px;min-width:0}.wz-trc small{font-size:11.5px;color:#64748B}.wz-trc b{font-size:13px;font-weight:800;color:#0F1E3A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '@media (max-width:900px){.wz-trg{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    + '@media (max-width:640px){.wz-tl{gap:2px;padding:10px 6px}.wz-td{flex:1 1 0;min-width:0}.wz-td b{white-space:normal;font-size:11.5px;line-height:1.35}.wz-td small{font-size:10.5px}.ivs-wz{display:flex;overflow-x:auto;gap:4px;scrollbar-width:none;padding-bottom:2px}.ivs-wz::-webkit-scrollbar{display:none}.ivs-wzs{flex:0 0 74px}.ivs-wzs small{font-size:10.5px}'
    + '.par-dr-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:10px 12px}.par-dr-f>*{min-width:0}.par-dr-f .eg9-btn{height:42px;font-size:13.5px}.wz-trc{padding:8px}}'
    + '.pc-list{display:grid;gap:14px}.pc-card{background:#fff;border:1px solid #E3E8F0;border-radius:18px;padding:14px 16px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 18px -12px rgba(16,24,40,.12);display:grid;gap:12px;min-width:0}'
    + '.pc-h{display:flex;align-items:center;gap:10px;min-width:0}.pc-ht{flex:1;min-width:0;display:grid}.pc-ht b{font-size:15px;font-weight:800;color:#0F1E3A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc-ht small{font-size:12px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pc-h .egl-pill{flex:none}'
    + '.pc-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:#F7F9FC;border:1px solid #EDF1F6;border-radius:14px;padding:10px 12px}.pc-g>span{display:grid;gap:2px;min-width:0}.pc-g small{font-size:11.5px;color:#64748B}.pc-g b{font-size:13px;font-weight:700;color:#0F1E3A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pc-bar{height:8px;border-radius:99px;background:#EEF2F7;overflow:hidden}.pc-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#10B981,#059669)}.pc-prs{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:#64748B;margin-top:6px}.pc-prs b{color:#0F1E3A;font-weight:700;font-size:12.5px}'
    + '.pc-tw{border:1px solid #EDF1F6;border-radius:12px;overflow:hidden}.pc-tb{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12.5px}.pc-tb th{background:#F3F6FA;color:#475569;font-weight:700;font-size:11.5px;text-align:start;padding:7px 8px}.pc-tb td{padding:7px 8px;border-top:1px solid #EEF2F7;color:#0F1E3A;vertical-align:middle;overflow:hidden;text-overflow:ellipsis}'
    + '.pc-tb th:nth-child(1),.pc-tb td:nth-child(1){width:34px;text-align:center;color:#64748B}.pc-tb th:last-child,.pc-tb td:last-child{width:92px}.pc-tb tr.is-paid td{background:#FBFDFC}.pc-tb td small{display:block;font-size:10.5px;color:#64748B;margin-top:2px}'
    + '.pc-st{display:inline-block;font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;white-space:nowrap}.pc-st.is-saffron{background:#FEF3C7;color:#92400E}.pc-st.is-blue{background:#E0EDFF;color:#1E40AF}.pc-st.is-green{background:#DCFCE7;color:#166534}.pc-st.is-red,.pc-st.is-slate{background:#F1F5F9;color:#475569}'
    + '.pc-a{white-space:nowrap}.pc-a button{border:1px solid #D6DEE9;background:#fff;border-radius:9px;height:28px;padding:0 9px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;color:#0F1E3A;display:inline-flex;align-items:center;gap:4px;vertical-align:middle}.pc-a .pc-pay{background:#0F766E;border-color:#0F766E;color:#fff}.pc-a .pc-rc{padding:0 7px;margin-inline-start:4px}'
    + '.pc-more{justify-self:center;border:0;background:#F3F6FA;color:#0F766E;font:inherit;font-size:12.5px;font-weight:700;border-radius:99px;padding:6px 14px;cursor:pointer}'
    + '@media (max-width:640px){.pc-card{padding:12px;border-radius:16px}.pc-g{grid-template-columns:repeat(2,minmax(0,1fr))}.pc-tb{font-size:12px}.pc-tb th,.pc-tb td{padding:6px 5px}.pc-tb th:nth-child(1),.pc-tb td:nth-child(1){width:24px}.pc-tb th:last-child,.pc-tb td:last-child{width:70px}.pc-tb td:nth-child(2){white-space:normal;line-height:1.35}.pc-st{font-size:10.5px;padding:2px 6px;white-space:normal}}'
    + '.pf-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px}@media(max-width:640px){.pf-nav{grid-template-columns:repeat(2,minmax(0,1fr))}}.pf-nav-b{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;min-width:0;padding:8px 10px;border-radius:14px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 8px 16px -14px rgba(11,37,82,.55)}.pf-nav-b .egl-kpi-ic{width:34px;height:34px;flex:none}.pf-nav-t{flex:1;min-width:0;font-weight:800;font-size:13.5px;color:#0F1B33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pf-nav-n{font-style:normal;font-size:12px;font-weight:800;min-width:22px;text-align:center;padding:2px 7px;border-radius:999px;background:#EEF2F7;color:#33435E}.pf-nav-b.is-on{border:2px solid #0FA3A8;background:linear-gradient(180deg,#F0FAFA,#fff)}.pf-nav-b.is-on .pf-nav-n{background:#0FA3A8;color:#fff}.pf-nav-b:focus-visible{outline:2px solid #0FA3A8;outline-offset:2px}.pf-k4,.pf-k3{grid-template-columns:repeat(4,minmax(0,1fr))!important}@media(max-width:900px){.pf-k4,.pf-k3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}.pf-k3{margin-top:10px}.pf-att{display:flex;flex-direction:column;gap:8px}.pf-att-r{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid #F2D9A6;background:linear-gradient(180deg,#FFFBF2,#fff)}.pf-att-r>span:not(.egl-kpi-ic){flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.pf-att-r b{font-size:14px;color:#0F1B33}.pf-att-r small{font-size:12px;color:#8A5300}.pf-recs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}.pf-rec{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55)}.pf-rec-h{display:flex;align-items:center;gap:10px}.pf-rec-h>b{flex:1;min-width:0;font-size:14.5px;color:#0F1B33}.pf-rec-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;margin:0;padding-top:10px;border-top:1px dashed #E3E8F0}.pf-rec-g>div{min-width:0}.pf-rec-g>div.is-w{grid-column:1/-1}.pf-rec-g dt{font-size:11.5px;color:#66748C}.pf-rec-g dd{margin:2px 0 0;font-size:13.5px;font-weight:700;color:#0F1B33;overflow-wrap:anywhere}.pf-rec-f{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.lc-c .jf-dra{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}@media(min-width:900px){.par-list>.pf-rec .pf-rec-g{grid-template-columns:repeat(4,minmax(0,1fr))}}.pd-g{display:grid;gap:10px}.pd-3{grid-template-columns:repeat(3,minmax(0,1fr))}.pd-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:900px){.pd-3{grid-template-columns:repeat(2,minmax(0,1fr))}}.pd-g .oc-t{min-width:0}.pd-g .oc-t>span{min-width:0}.pd-g .oc-t b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}@media(max-width:480px){.pd-g .oc-t{flex-direction:column;align-items:flex-start;gap:6px}}.pd-tot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px;padding:12px 14px;border-radius:14px;border:1px solid #BFE6D2;background:linear-gradient(180deg,#F1FAF6,#fff)}.pd-tot>span{display:flex;flex-direction:column}.pd-tot small{font-size:12px;color:#33435E}.pd-tot b{font-size:20px;color:#0E7A52}.pd-tot em{font-style:normal;font-size:12.5px;color:#55657E}.ap-hd{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55)}.ap-hd>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ap-hd b{font-size:15px;color:#0F1B33}.ap-hd small{font-size:12.5px;color:#55657E}.ap-sec{display:flex;flex-direction:column;gap:8px;margin-top:14px}.ap-sec h4{display:flex;align-items:center;gap:8px;margin:0;font-size:14px;color:#0F1B33}.ap-rows{border:1px solid #E3E8F0;border-radius:14px;background:#fff;overflow:hidden}.ap-r{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-top:1px solid #EEF2F6}.ap-r:first-child{border-top:0}.ap-r>span{font-size:13px;color:#55657E}.ap-r>b{font-size:14px;color:#0F1B33;text-align:end}.ap-r.is-g>b{color:#0E7A52}.ap-r.is-r>b{color:#B42318}.ap-r.is-t{background:#F1FAF6}.ap-r.is-t>b{font-size:16px;color:#0E7A52}.ap-nt{font-size:12px;color:#55657E}.ap-tb th:first-child,.ap-tb td:first-child{width:12%}.par-dr-b .oc-st{margin-top:12px}.pf-rec-g.is-flat{border-top:0;padding-top:0}.pd-g{margin:0}.pf-tb6 th:nth-child(1),.pf-tb6 td:nth-child(1){width:9%}.pf-tb6 th:nth-child(2),.pf-tb6 td:nth-child(2){width:22%}.pf-tb6 th:nth-child(3),.pf-tb6 td:nth-child(3),.pf-tb6 th:nth-child(4),.pf-tb6 td:nth-child(4),.pf-tb6 th:nth-child(5),.pf-tb6 td:nth-child(5){width:auto}.pf-tb6 th:nth-child(6),.pf-tb6 td:nth-child(6){width:20%}@media(max-width:640px){.pf-tb6{font-size:11.5px}.pf-tb6 td,.pf-tb6 th{padding:7px 4px}}.oc-t.ap-w{grid-column:1/-1}.oc-t.ap-w b{white-space:normal}@media(max-width:640px){.par-dr-f{flex-wrap:wrap}.par-dr-f>*{flex:1 1 auto}}.pf-rec-s{font-size:12.5px;color:#55657E;line-height:1.6}.pf-rec-t{display:flex;flex-wrap:wrap;gap:6px}.par-kv2{margin-top:8px;font-size:12.5px;color:#55657E}.pf-bal{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:16px;border:1px solid #E3E8F0;background:linear-gradient(180deg,#fff,#F6F8FB);box-shadow:inset 0 1px 0 #fff,0 10px 20px -16px rgba(11,37,82,.55)}.pf-bal>small{color:#66748C;font-size:12px}.pf-bal>b{font-size:22px;color:#0F1B33}.pf-bar{display:flex;gap:4px;height:10px}.pf-bar>i{border-radius:4px;min-width:4px}.pf-bar .is-a{background:#13804F}.pf-bar .is-h{background:#D98A12}.pf-bar .is-r{background:#B42318}.pf-lg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 12px}.pf-lg>span{display:flex;flex-direction:column;font-size:12px;color:#55657E}.pf-lg>span b{font-size:15px}.pf-lg .is-a b{color:#0E7A52}.pf-lg .is-h b{color:#9A5B00}.pf-lg .is-r b{color:#B42318}.pf-bal-n{font-size:12px;color:#66748C}.pf-pc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media(max-width:640px){.pf-pc{grid-template-columns:repeat(2,minmax(0,1fr))}}.pf-pc>span{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:12px;background:#F6F8FB;border:1px solid #EEF2F7;min-width:0}.pf-pc small{font-size:11.5px;color:#66748C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pf-pc b{font-size:14.5px;color:#0F1B33;white-space:nowrap}.pf-pc .is-h b{color:#9A5B00}.pf-tbw{border:1px solid #E3E8F0;border-radius:14px;overflow:hidden;background:#fff}.pf-tb{width:100%;border-collapse:collapse;table-layout:fixed;font-size:13px}.pf-tb th{background:#F3F6F9;color:#55657E;font-weight:700;font-size:12px;text-align:start;padding:9px 10px}.pf-tb td{padding:9px 10px;border-top:1px solid #EEF2F6;color:#0F1B33;vertical-align:top;overflow-wrap:anywhere}.pf-tb th:nth-child(1),.pf-tb td:nth-child(1){width:26%}.pf-tb th:nth-child(3),.pf-tb td:nth-child(3),.pf-tb th:nth-child(4),.pf-tb td:nth-child(4){width:21%}.pf-tb-a{font-weight:800;white-space:nowrap}.pf-tb-a.is-cr{color:#0E7A52}.pf-tb-a.is-db{color:#B42318}.pf-tb-a.is-hold{color:#9A5B00}.pf-tb-n{font-weight:700;white-space:nowrap}.pf-tb-nt{margin-top:10px}.pf-tb-d b{display:block;font-weight:700;white-space:nowrap}.pf-tb-d small{font-size:11px;color:#66748C}@media(max-width:640px){.tq-next #pv-root .par-pf .pf-k4,.tq-next #pv-root .par-pf .pf-k3,.par-pf .pf-k4,.par-pf .pf-k3{grid-template-columns:repeat(2,minmax(0,1fr))!important}.tq-next #pv-root .par-pf .pf-k4 .fx-kpi,.tq-next #pv-root .par-pf .pf-k3 .fx-kpi,.par-pf .pf-k4 .fx-kpi,.par-pf .pf-k3 .fx-kpi{flex-direction:column!important;align-items:flex-start!important;gap:8px!important;padding:12px!important}.tq-next #pv-root .par-pf .pf-k4 .fx-kpi-b,.tq-next #pv-root .par-pf .pf-k3 .fx-kpi-b,.par-pf .pf-k4 .fx-kpi-b,.par-pf .pf-k3 .fx-kpi-b{width:100%;min-width:0}.tq-next #pv-root .par-pf .pf-k4 .fx-kpi-l,.tq-next #pv-root .par-pf .pf-k3 .fx-kpi-l,.par-pf .pf-k4 .fx-kpi-l,.par-pf .pf-k3 .fx-kpi-l{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tq-next #pv-root .par-pf .pf-k4 .fx-kpi-v,.tq-next #pv-root .par-pf .pf-k3 .fx-kpi-v,.par-pf .pf-k4 .fx-kpi-v,.par-pf .pf-k3 .fx-kpi-v{font-size:17px!important;white-space:nowrap}}@media(min-width:641px){.tq-next #pv-root .par-pf .pf-k4,.tq-next #pv-root .par-pf .pf-k3{grid-template-columns:repeat(4,minmax(0,1fr))!important}}@media(min-width:641px) and (max-width:900px){.tq-next #pv-root .par-pf .pf-k4,.tq-next #pv-root .par-pf .pf-k3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:480px){.pf-tb{font-size:12px}.pf-tb td,.pf-tb th{padding:8px 6px}}.par-dh{gap:12px}.par-dh-r{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.par-dh-r>div{flex:1;min-width:0}.par-dh h2{margin:2px 0 0;font-size:19px;color:var(--pi)}.par-nw{white-space:nowrap}@media(max-width:640px){.par-dh-r>div{flex:1 1 170px}.par-dh h2{font-size:17px;line-height:1.5}}'
    + '.par-tw0{padding:0;gap:0;overflow:hidden}.par-tabs{padding:0 8px;border-bottom:1px solid var(--pl);background:#fff}.par-tb{padding:16px;display:flex;flex-direction:column;gap:12px}'
    + '.par-tw{overflow-x:auto}.par-tbl{width:100%;border-collapse:collapse;font-size:13px}.par-tbl th{background:#F3F6F9;color:var(--pm);font-weight:700;text-align:start;padding:9px 10px;white-space:nowrap}.par-tbl td{padding:9px 10px;border-top:1px solid #EEF2F6;vertical-align:middle}'
    + '.par-tbl.is-ed input,.par-tbl.is-ed select{min-height:38px;border:1px solid #CFD8E3;border-radius:9px;padding:0 8px;font:inherit;width:100%;min-width:90px;box-sizing:border-box;background:#fff}'
    + '.par-note{font-size:12.5px;color:#5B6B7C;background:#F3F6F9;border-radius:10px;padding:8px 12px;line-height:1.8}.par-note.is-bad{color:#B0342B;background:#FCE9E7}'
    + '.par-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(max-width:560px){.par-fg{grid-template-columns:minmax(0,1fr)}}.par-fld{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#1B2A3A;min-width:0}.par-fld.is-w{grid-column:1/-1}'
    + '.par-fld input,.par-fld select{min-height:44px;border:1px solid #CFD8E3;border-radius:12px;padding:0 12px;background:#fff;font:inherit;font-weight:500;font-size:14px;width:100%;box-sizing:border-box}.par-fld input[type=file]{padding:9px 12px}.par-fld small{font-weight:500;color:var(--pm);line-height:1.7}'
    + '.par-ro{background:#F4F7FB;border:1px dashed #C9D4E2;border-radius:11px;padding:10px 12px;font-size:13px;color:#33435E;line-height:1.7}.par-bank{display:flex;flex-direction:column;gap:10px;padding-bottom:12px;border-bottom:1px dashed var(--pl)}.par-bank:last-child{border:0;padding:0}.par-bank .eg9-btn{align-self:flex-start}'
    + '.par-chips{display:flex;flex-wrap:wrap;gap:6px}.par-chips button{font:inherit;font-size:12.5px;font-weight:700;padding:7px 12px;border-radius:99px;border:1px solid #D4DEEA!important;background:#fff!important;color:#0F1B33!important;cursor:pointer}.par-chips button.is-on{background:#0B2552!important;border-color:#0B2552!important;color:#fff!important}'
    + '.par-files{display:flex;flex-direction:column;gap:6px}.par-fl{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid #D4DEEA;border-radius:12px;background:#fff;font:inherit;font-size:13px;color:#0F1B33;text-align:start;cursor:pointer}.par-fl>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.par-fl small{color:#66748C}.par-fl.is-pick{cursor:default}.par-fl .par-x{width:28px;height:28px}.par-pick{display:flex;flex-direction:column;gap:8px;align-items:flex-start}.par-pick .par-files{align-self:stretch}#t2-shost{position:relative;z-index:2147483001}.par-now{border-radius:12px;padding:10px 14px;font-weight:800;font-size:13px;background:#FFF3DE;color:#7A4A00;margin-top:12px}.par-now.is-ok{background:#E5F6EC;color:#14603A}.par-now.is-bad{background:#FCE9E7;color:#B0342B}.par .pq-asg{margin:0 22px 8px}.par-att-g{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:16px;align-items:start}@media(max-width:900px){.par-att-g{grid-template-columns:minmax(0,1fr)}}.par-att-l{display:flex;flex-direction:column;gap:12px}.par-fl.is-on{border-color:#0FA3A8;box-shadow:0 0 0 2px rgba(15,163,168,.25)}.par-fl.is-old{opacity:.65;border-style:dashed}.par-fl>small{white-space:nowrap}.par-pv{border:1px solid #E3E8F0;border-radius:16px;min-height:360px;background:#F6F8FB;display:flex;flex-direction:column;overflow:hidden}.par-pv>.par-mut{margin:auto}.par-pv-tb{display:flex;gap:8px;padding:8px;border-bottom:1px solid #E3E8F0;background:#fff}.par-pv-i{flex:1;display:grid;place-items:center;padding:12px;overflow:auto;max-height:640px}.par-pv-i img{max-width:100%;max-height:600px;transition:transform .2s}.par-pv-f{width:100%;height:640px;border:0;background:#fff}.par-dec{gap:14px}.par-tabbar{background:#fff;border:1px solid var(--pl);border-radius:16px;padding:0 8px}.par .fx-co{margin:0}.par-dropw{display:flex;flex-direction:column;gap:10px}.t2-drop.is-over{border-color:#0FA3A8;background:#EFFBFB}.par-depdr{display:flex;flex-direction:column;gap:14px}.par-dr-b .t2-sec{margin:0}.par-file{position:relative;overflow:hidden;cursor:pointer}.par-file input{position:absolute;inset:0;opacity:0;cursor:pointer}.eg9-btn.par-danger{color:#B93A2A;border-color:#F3C2BA;background:#FFF5F3}'
    + '.par-x{display:inline-grid;place-items:center;width:34px;height:34px;border:1px solid var(--pl);border-radius:10px;background:#fff;color:var(--pm);cursor:pointer;flex:none}.par-x:hover{color:var(--pi);border-color:#B9C4D3}'
    + '.par-ov{position:fixed;inset:0;background:rgba(11,22,38,.45);z-index:2147483000;display:flex;justify-content:flex-end;direction:rtl}.par-ov.is-c{align-items:center;justify-content:center;padding:16px}'
    + '.par-dr{width:min(520px,100%);height:100%;background:#fff;display:flex;flex-direction:column;box-shadow:0 18px 44px rgba(10,31,68,.25);margin-inline-end:auto}'
    + '.par-dr.is-wide{width:min(780px,100%)}.par-dr-h{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid #EEF2F7}.par-dr-h>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.par-dr-h b{font-size:16px;color:var(--pi)}.par-dr-h small{font-size:12px;color:var(--pm)}'
    + '.par-dr-b{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:14px}.par-dr-b>.eg9-btn{align-self:flex-start}.par-dr-b .par-kv{grid-template-columns:minmax(0,1fr)}'
    + '.par-dr-m{display:none;margin:0 18px;padding:8px 12px;border-radius:10px;background:#FCE9E7;color:#B0342B;font-size:13px;font-weight:700}.par-dr-m.is-on{display:block}.par-dr-f{display:flex;gap:10px;padding:14px 18px;border-top:1px solid #EEF2F7}.par-dr-f .eg9-btn.is-pri{flex:1}'
    + '@media(max-width:700px){.par-ov:not(.is-c){align-items:flex-end}.par-dr{width:100%;height:auto;max-height:92vh;border-radius:22px 22px 0 0;margin:0}}'
    + '.par-pop{background:#fff;border-radius:22px;padding:24px 28px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;min-width:280px;max-width:440px}.par-pop b{font-size:17px;color:var(--pi)}'
    + '.par-li-l{display:flex;flex-direction:column;gap:6px}.par-li{display:flex;align-items:center;gap:10px;border:1px solid var(--pl);border-radius:12px;padding:6px 6px 6px 10px;padding-inline-start:12px;font-size:13.5px;font-weight:700}.par-li>span:first-child{flex:1;min-width:0}'
    + '.par-hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.par-hc{display:flex;align-items:center;gap:12px;padding:14px 16px;border:1.5px solid var(--pl);border-radius:18px;background:#fff;font:inherit;text-align:start;color:var(--pi);cursor:pointer}.par-hc:hover{border-color:#0FA3A8}.par-hc>span{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}.par-hc b{font-size:14.5px}.par-hc small{font-size:12.5px;color:var(--pm)}'
    + '.par-bars{display:flex;flex-direction:column;gap:10px}.par-bar{display:grid;grid-template-columns:minmax(80px,140px) minmax(0,1fr) auto;align-items:center;gap:12px;font-size:13px}.par-bar-t{height:10px;border-radius:99px;background:#EEF2F6;overflow:hidden}.par-bar-t i{display:block;height:100%;border-radius:99px;background:#0FA3A8}'
    + '.par-bar-t i.is-green{background:#22A86B}.par-bar-t i.is-saffron{background:#F0A12B}.par-bar-t i.is-violet{background:#7559F0}.par-bar-t i.is-blue{background:#3B74E8}.par-bar-t i.is-red{background:#EB5A45}.par-bar-t i.is-slate{background:#7C8899}'
    + '.t2.is-dark .par-row,.t2.is-dark .par-ltb,.t2.is-dark .par-hc,.t2.is-dark .par-seg,.t2.is-dark .par-tabs{background:#101A2D;border-color:#22304A;color:#E6ECF5}.t2.is-dark .par-rt>b,.t2.is-dark .par-amt,.t2.is-dark .par-kv dd{color:#E6ECF5}'
    + '.par .egl-stp-st{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.par-dc{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:12px}.par-dc-i{display:flex;align-items:center;gap:12px;padding:14px;border:1.5px solid var(--pl);border-radius:16px;background:#fff;font:inherit;text-align:start;cursor:pointer;color:var(--pi)}.par-dc-i .egl-kpi-ic,.par-dc-i svg{flex:0 0 auto}.par-dc-i>span{display:flex;flex-direction:column;gap:4px;min-width:0}.par-dc-i b{font-size:14.5px}.par-dc-i small{font-size:12px;color:var(--pm);line-height:1.6}'
    + '.par-dc-i.is-on.is-green{border-color:#22A86B;background:#EAF8F0}.par-dc-i.is-on.is-saffron{border-color:#F0A12B;background:#FFF6E6}.par-dc-i.is-on.is-red{border-color:#EB5A45;background:#FDEEEB}'
    + '.par-ch2{font-weight:800;font-size:13px;color:var(--pi);margin-top:16px}.par-rl{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:8px}.par-rc{display:flex;flex-direction:column;gap:5px;padding:11px 13px;border:1.5px solid var(--pl);border-radius:14px;background:#fff;font:inherit;text-align:start;cursor:pointer;color:var(--pi)}.par-rc b{font-size:13px}.par-rc span{font-size:12px;color:var(--pm);line-height:1.7}.par-rc.is-on{border-color:#0FA3A8;background:#E8F7F7}.par-rc.is-o{border-style:dashed}'
    + '.par-dec .t2-field,.par-dec .par-fld{margin-top:14px}.par-via{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px}.par-via small{font-size:12px;color:var(--pm)}.par-via-c{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:#F1F5F9;color:#334155}.par-dec .par-acts{margin-top:14px}'
    + '.par-dc-done{display:flex;align-items:center;gap:14px;margin-top:12px;padding:14px;border-radius:16px;background:#F8FAFC}.par-dc-done>div{display:flex;flex-direction:column;gap:4px}.par-dc-done small{font-size:12px;color:var(--pm)}.par-dc-done span{font-size:13px}'
    + '.par-dt{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:12px}.par-dt-i{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--pl);border-radius:14px;min-width:0}.par-dt-i>span{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}.par-dt-i small{font-size:12px;color:var(--pm)}.par-dt-i b{font-size:14px;line-height:1.6;overflow-wrap:anywhere}'
    + '.par-ret{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;background:#FFF6E6;border:1px solid #F7D9A6}.par-ret>div{display:flex;flex-direction:column;gap:4px}.par-ret small{font-size:12px;color:#7A4A00}.par-ret b{font-size:14px;color:#4A2E00;line-height:1.7}'
    + '.par-li.is-rp{align-items:flex-start}.par-li-rp{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}.par-li-rp small{font-size:12px;color:var(--pm);line-height:1.6}'
    + '.par-mx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:14px;align-items:start}@media(max-width:1000px){.par-mx{grid-template-columns:minmax(0,1fr)}}.par-mx .par-att{position:sticky;top:84px}'
    + '.par-mf{display:flex;flex-direction:column;gap:12px;margin-top:12px}.par-mf-g{border:1px solid var(--pl);border-radius:14px;padding:6px 12px 8px}.par-mf-h{display:flex;align-items:center;gap:8px;padding:6px 0 8px;border-bottom:1px dashed var(--pl)}.par-mf-h b{font-size:13.5px}'
    + '.par-mf-r{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:8px 0;border-bottom:1px solid #F1F4F8;font-size:13px}.par-mf-r:last-child{border-bottom:0}.par-mf-r>span{color:var(--pm);flex:0 0 auto}.par-mf-r>b{text-align:end;overflow-wrap:anywhere;line-height:1.6}.par-mf-no{font-style:normal;font-size:12px;font-weight:700;color:#B45309;background:#FFF6E6;border-radius:999px;padding:2px 10px}'
    + '.par .par-pv{border:1px solid #E3E8F0;border-radius:16px;min-height:380px;background:#F6F8FB;display:flex;flex-direction:column;overflow:hidden;margin-top:12px}.par .par-pv-tb{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-bottom:1px solid #E3E8F0;background:#fff}.par-pv-n{font-size:12.5px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.par-pv-cd{font-size:11.5px;font-weight:700;color:#13804F;background:#EAF8F0;border-radius:999px;padding:2px 9px}'
    + '.par-pv-tools{display:flex;gap:6px;margin-inline-start:auto}.par-pv-b{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;border:1px solid var(--pl);background:#fff;color:var(--pi);cursor:pointer}.par-pv-b:hover{background:#F1F5F9}'
    + '.par .par-pv-i{flex:1;display:block;padding:12px;overflow:auto;max-height:none;text-align:center;cursor:grab;touch-action:none}.par .par-pv-i.is-grab{cursor:grabbing}.par .par-pv-i img{max-width:100%;max-height:none;transform-origin:top center;transition:transform .15s;user-select:none}.par .par-pv-i>.egl-empty,.par .par-pv-i>.par-mut{margin:40px auto}'
    + '.par-pv.is-float{position:fixed;z-index:2147483000;margin:0;resize:both;min-width:280px;min-height:240px;max-width:96vw;max-height:94vh;box-shadow:0 24px 60px rgba(15,27,51,.28)}.par-pv.is-float .par-pv-tb{cursor:move}'
    + '.par .par-rc .par-rc-n{color:#fff;font-weight:800;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#0FA3A8;color:#fff;font-size:11px;margin-inline-end:6px}'
    + '.par-mpv{display:flex;flex-direction:column;gap:12px}.par-mpv-k{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.par-mpv-g{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px;align-items:start}@media(max-width:900px){.par-mpv-g{grid-template-columns:minmax(0,1fr)}}'
    + '.par-mpv-h{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--pm);margin-bottom:8px}.par-mpv-mail{width:100%;height:620px;border:1px solid var(--pl);border-radius:14px;background:#fff}.par-mpv-s{display:flex;flex-direction:column;gap:14px}'
    + '.par-mpv-n{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:16px;background:#F1F5F9;border:1px solid var(--pl)}.par-mpv-n>div{display:flex;flex-direction:column;gap:4px;min-width:0}.par-mpv-n b{font-size:13.5px}.par-mpv-n span{font-size:12.5px;line-height:1.7;white-space:pre-line;color:#334155}'
    + '.par-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--pl);background:#fff;font:inherit;font-size:13px;font-weight:700;color:inherit;white-space:nowrap}.par-chip.is-btn{cursor:pointer}.par-chip.is-btn:hover,.par-chip.is-on{border-color:#0E7C7B;color:#0E7C7B;background:rgba(14,124,123,.08)}'
    + '.par .eg13-path{overflow-x:clip}'
    + '.par-fw{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}.par-fw>small{font-size:12px;font-weight:700;color:var(--pm);margin-inline-end:4px}'
    + '.par-rsn{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}.par-rsn li{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:12px;background:#F6F3FF;border:1px solid #E4DCFF;font-size:12.5px;line-height:1.7;color:#3B2F73}.par-rsn.is-red li{background:#FDF0EE;border-color:#F6D2CC;color:#7A2418}.par-rsn-n{flex:0 0 auto;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#7559F0;color:#fff;font-size:11px;font-weight:800;margin-top:2px}.par-rsn.is-red .par-rsn-n{background:#EB5A45}'
    + '.par-rs-w{margin-top:12px}.par-rs-w>small{font-size:12px;font-weight:700;color:var(--pm)}.par-ret .par-rsn{margin-top:6px}.par-ret{align-items:flex-start}.par-ret>.eg9-btn{margin-inline-start:auto;align-self:center}'
    + '.par-asg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 4px 12px}.par-asg>small{font-size:12px;font-weight:700;color:var(--pm);margin-inline-end:4px}.par-chip-back{border-color:#C9BDFB;color:#5B3FD1}.par-chip-back.is-on{background:#F2EEFF;border-color:#7559F0;color:#5B3FD1}'
    + '.egl-tag.par-tag-back{background:#F2EEFF;border-color:#C9BDFB;color:#5B3FD1;font-weight:800}.egl-tag.par-tag-asg{background:#EEF6FF;border-color:#C9DDF7;color:#1F4E8C;font-weight:700}'
    + '.egl-av.par-av{background:none;box-shadow:none;display:grid;place-items:center}.egl-av.par-av svg{width:40px;height:44px}.egl-tag.par-tagb{cursor:pointer;font-family:inherit;line-height:inherit;border:1px solid transparent}@media(max-width:640px){.egl-av.par-av{display:none}}.egl-tag.par-tagb:hover{border-color:#0E7C7B;color:#0E7C7B}.egl-go4 .par-file{white-space:nowrap}'
    + '.par-roles{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0 12px}.par-roles>small{font-size:12px;font-weight:700;color:#66748C}.par-role{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;border:1px solid}.par-role.is-blue{background:#EEF3FE;border-color:#C9D8FB;color:#2457C5}.par-role.is-teal{background:#E6F7F7;border-color:#BEE6E6;color:#06707A}.par-role.is-violet{background:#F2EEFF;border-color:#D9CFFF;color:#5B3FD1}.par-role.is-navy{background:#EEF1F8;border-color:#CBD3E8;color:#14245E}'
    + '.par-pf{display:grid;gap:16px}.par-pf .par-pf-k+.par-pf-k{margin-top:10px}.par-pf .egl-pill{white-space:nowrap}.par-pf .cu-mgr-doc-t small{direction:rtl}.par-pf .par-amt{white-space:nowrap}.par-pf .par-pf-st{margin:0}.par-pf .par-pf-go{display:flex;justify-content:flex-start;margin-top:12px}.par-pf .t2-sec-h{display:flex;align-items:center;justify-content:space-between;gap:10px}'
    + '.par-fl2{flex-wrap:wrap;row-gap:2px}.par-fl2 .par-fl-t{display:inline-flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0}.par-fl2 .par-fl-t b{font-weight:800}.par-fl-k{font-style:normal;font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:999px;background:#EEF3FE;color:#2457C5}.par-fl2>small{flex:1 0 100%;padding-inline-start:24px}.par-fl2.is-on{cursor:default}'
    + '.par-up2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.par-up2-b{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 10px;border:1.5px dashed #BEE6E6;border-radius:16px;background:#F4FBFB;color:#06707A;cursor:pointer;font:inherit}.par-up2-b b{font-size:15px;font-weight:800}.par-up2-b small{font-size:11.5px;color:#66748C}.par-up2-b:hover,.par-up2-b:focus-visible{border-color:#0FA3A8;background:#E6F7F7}.par-dropw>.par-mut{display:block;margin:6px 2px 0}'
    + '.par-rcl{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}'
    + '.par-lw{display:flex;flex-direction:column;gap:0}.par-lw>.par-row.is-open{border-end-start-radius:0;border-end-end-radius:0}.par-ld{border:1px solid var(--pl);border-top:0;border-radius:0 0 16px 16px;background:#FAFCFD;padding:12px 16px}.par-ld-s{margin:10px 0 0;font-size:13px;line-height:1.8}'
    + '.par-ld{display:flex;flex-direction:column;gap:12px;padding:14px 16px}.par-ld-s{display:flex;flex-direction:column;gap:4px;margin:0;padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #EEF2F6}.par-ld-s b{font-size:12px;color:var(--pm)}'
    + '.par-lda{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.par-lda-i{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #EEF2F6}.par-lda-i small{font-size:12px;color:var(--pm)}.par-lda-i b{font-size:16px;font-weight:900;color:var(--pi)}.par-lda-i.is-cr{background:#EFFAF3;border-color:#CDEBD8}.par-lda-i.is-cr b{color:#13804F}.par-lda-i.is-db{background:#FFF5F3;border-color:#F3C2BA}.par-lda-i.is-db b{color:#B93A2A}'
    + '.par-ldr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center}.par-ldr-s{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #EEF2F6;min-width:0}.par-ldr-s>div{display:flex;flex-direction:column;gap:2px;min-width:0}.par-ldr-s small{font-size:11.5px;color:var(--pm)}.par-ldr-s b{font-size:13.5px;color:var(--pi)}.par-ldr-a{color:#0FA3A8;display:grid;place-items:center}@media(max-width:620px){.par-ldr{grid-template-columns:minmax(0,1fr)}.par-ldr-a{transform:rotate(-90deg)}}'
    + '.par-lds{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.par-lds li{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:99px;background:#EEF6F7;color:#06707A}.par-lds li span{display:flex;flex-direction:column;line-height:1.4}.par-lds b{font-size:12px}.par-lds small{font-size:11.5px;color:#33435E}'
    + '.par-ldi{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.par-ldi>div{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:8px;padding:8px 12px;border-radius:12px;background:#fff;border:1px solid #EEF2F6;color:var(--pm)}.par-ldi>div>svg{grid-row:1/3;align-self:center}.par-ldi small{font-size:11.5px}.par-ldi b{font-size:13px;color:var(--pi)}'
    + '.par-ldh{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:#F4F6F9;border:1px solid #E3E8F0}.par-ldh.is-on{background:#FFF7E8;border-color:#F3D9A4}.par-ldh>div{flex:1;display:flex;flex-direction:column;gap:2px}.par-ldh small{font-size:12px;color:#7A4A00}'
    + '.par-ck{display:inline-grid;place-items:center;width:26px;height:26px;flex:none;border:1.5px solid #B9C4D3;border-radius:8px;background:#fff;color:#fff;cursor:pointer}.par-ck.is-on{background:#0B2552!important;border-color:#0B2552!important;color:#fff!important}.par-stf .par-k{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))!important}.par-stf .egl-kpi,.par-dr .egl-kpi,.par-hch .egl-kpi{border:1px solid var(--pl,#E3E8F0)!important}.par-ck:focus-visible{outline:2px solid #0FA3A8;outline-offset:2px}'
    + '.par-selb{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:#EEF3FE;border:1px solid #CFDDFB;color:#1B3A7A;font-size:13px}.par-selb>span:first-child{display:inline-flex;align-items:center;gap:6px}'
    + '.par-stf{gap:12px}.par-stf-r{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.par-stf .par-ltb{border:0;padding:0}.par-dr2{display:grid;grid-template-columns:repeat(2,minmax(0,220px));gap:12px}@media(max-width:560px){.par-dr2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}'
    + '.par-hch{display:flex;flex-direction:column;gap:10px}'
    + '.par-lw.has-hb>.par-row{border-end-start-radius:0;border-end-end-radius:0;border-color:#F3D9A4}.par-hb{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:1px solid #F3D9A4;border-top:0;background:linear-gradient(180deg,#FFF8EA,#FFFDF7)}.par-lw.has-hb:not(.is-open)>.par-hb{border-radius:0 0 16px 16px}.par-lw.has-hb.is-open>.par-ld{border-color:#F3D9A4}'
    + '.par-hb-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.par-hb-h>div{flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px}.par-hb-h b{font-size:13.5px;color:#7A4A00}.par-hb-h small{font-size:12px;color:#8A6420}'
    + '.par-hb-g{display:flex;flex-wrap:wrap;gap:8px}.par-hb-c{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:#fff;border:1px solid #F1E2BF;color:#A8670A}.par-hb-c>span{display:flex;flex-direction:column;line-height:1.35}.par-hb-c small{font-size:11px;color:#8A6420}.par-hb-c b{font-size:12.5px;color:#4A3000}'
    + '.par-hb-p{height:6px;border-radius:99px;background:#F5E7C6;overflow:hidden}.par-hb-p i{display:block;height:100%;background:linear-gradient(90deg,#E0A11B,#F5C451)}.eg9-btn.par-hold-b{color:#8A5300;border-color:#F3D9A4;background:#FFF8EA}.par-hb.is-solo{border-top:1px solid #F3D9A4;border-radius:16px}.par-hb.is-red{border-color:#F3C2BA;background:linear-gradient(180deg,#FFF3F1,#FFFBFA)}.par-hb.is-red .par-hb-h b{color:#9A2A1C}.par-hb.is-red .par-hb-c{border-color:#F6D2CB;color:#B93A2A}.par-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto}.par-log li{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid #EEF2F6;border-radius:12px;background:#fff}.par-log li>div{display:flex;flex-direction:column;gap:2px;min-width:0}.par-log b{font-size:13px;color:#0F1B33;font-weight:700}.par-log small{font-size:11.5px;color:#66748C}.par-acct-a .eg9-btn{min-height:44px}.par-ovs{display:flex;flex-direction:column;gap:10px}.par-ovs>.par-ch{font-size:14px}.par-hbs{display:flex;flex-direction:column;gap:10px}.par-hb-h .par-acts{margin-inline-start:auto}.par-pend{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#5B3FB0;background:#F2EEFD;border-radius:10px;padding:7px 10px}'
    + '.par-dr.is-fit{width:min(560px,94vw);height:auto;max-height:88vh;border-radius:20px;margin:auto}.par-dr.is-fit .par-dr-b{padding:14px 16px;gap:12px}.par-ops{display:flex;flex-direction:column;gap:8px;max-height:300px;overflow:auto}.par-op{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid var(--pl,#E3E8F0);border-radius:12px;background:#fff;font:inherit;text-align:start;cursor:pointer}.par-op.is-on{border-color:#0FA3A8;box-shadow:0 0 0 2px rgba(15,163,168,.2)}.par-op[disabled]{opacity:.6;cursor:not-allowed}.par-op>.par-op-t{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.par-op>.par-op-s{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}.par-op>.par-ck{flex:none}.par-op b{font-size:13px;color:#0F1B33}.par-op small{font-size:11.5px;color:#66748C}.par-mode .par-k{grid-template-columns:repeat(3,minmax(0,1fr))!important}.par-mode.is-2 .par-k{grid-template-columns:repeat(2,minmax(0,1fr))!important}.par-trm{display:flex;flex-direction:column;gap:10px}.par-trm-i{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid var(--pl,#E3E8F0);border-radius:14px;background:#fff}.par-trm-i.is-off{opacity:.65}.par-trm-i>div:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.par-trm-i b{font-size:13.5px;color:#0F1B33}.par-trm-i p{margin:0;font-size:12.5px;line-height:1.8;color:#33435E;white-space:pre-line}.par-trm-c{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex:none}.par-swl{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#33435E}.par-sw{width:38px;height:22px;border-radius:999px;border:0;background:#CBD3DF;position:relative;cursor:pointer;flex:none;padding:0}.par-sw::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:inset-inline-start .15s}.par-sw.is-on{background:#10B981}.par-sw.is-on::after{inset-inline-start:19px}.par-sw[disabled]{cursor:not-allowed;opacity:.6}.par-chip{height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--pl,#E3E8F0);background:#fff;font:inherit;font-size:12.5px;font-weight:800;color:#0F1B33;cursor:pointer}.par-chip.is-on{background:#0B2552;border-color:#0B2552;color:#fff}.par-trm-ck{font:inherit;text-align:start;cursor:pointer;width:100%}.par-trm-ck.is-on{border-color:#0FA3A8;box-shadow:0 0 0 2px rgba(15,163,168,.18)}@media(max-width:560px){.par-mode .par-k{grid-template-columns:minmax(0,1fr)!important}}.par-dr .par-k{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.par-dr .egl-kpi-t b{font-size:16px}.par-dpv:empty{display:none}.par-dpv{border-top:1px dashed var(--pl);padding-top:12px}.par-mpv-g.is-in{grid-template-columns:minmax(0,1fr)}'
    + '.par-cf-a{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center}'
    + '.lx-tx>.par-roles{margin:8px 0 0;gap:6px}.lx-tx>.par-roles>small{font-size:11.5px}.lx-tx .par-role{padding:2px 9px;font-size:11.5px;gap:4px}'
    /* v1851: نموذج الفرصة — أقسام بعناوين وأيقونات، التسمية فوق الحقل، أعمدة لا تضيق، والخيارات تحت تسميتها بلا تداخل */
    + '.ivs-wzr .wz-lk{opacity:.5;cursor:not-allowed;filter:saturate(.6)}.ivs-wzr .wz-ti:has(input.wz-lk){background:#F6F8FB}.ivs-wzr .wz-trb{margin:0 0 4px}'
    + '.ivs-wzr .ivs-wzp{gap:14px;border:0;padding:0}.wz-sec{border:1px solid #E3E8F0;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(15,27,51,.05)}'
    + '.wz-sh{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #EEF2F7}.wz-sh>span{display:flex;flex-direction:column;gap:2px;min-width:0}.wz-sh b{font-size:15px;color:#0F1B33}.wz-sh small{font-size:12px;color:#66748C;line-height:1.7}'
    + '.wz-sb{display:flex;flex-direction:column;gap:14px;padding:14px}'
    + '.par-dr .ivs-wzr .ivs-pg{grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:14px;margin:0}'
    + '.par-dr .ivs-wzr .ivs-pf small{font-size:13px;font-weight:700;color:#31415A;margin:0 0 6px;line-height:1.6}.par-dr .ivs-wzr .ivs-pf em{display:block;margin-top:6px;font-size:12px;line-height:1.7;color:#66748C}'
    + '.par-dr .ivs-wzr .ivs-pf input.ivs-in{height:46px;min-height:46px;border-radius:12px;border:1px solid #CFD8E3;padding:0 12px;text-align:right;letter-spacing:0;font-size:16px;font-weight:600;width:100%;box-sizing:border-box}'
    + '.par-dr .ivs-wzr .ivs-lc.is-b{display:flex;flex-wrap:wrap;gap:8px;margin:0;align-items:center;border:0;padding:0}.par-dr .ivs-wzr .ivs-lc.is-b>small,.wz-g0>small{flex-basis:100%;display:block;font-size:13px;font-weight:700;color:#31415A;margin:0 0 2px}'
    + '.wz-g0{display:flex;flex-direction:column;gap:8px}.par-dr .ivs-wzr .ivs-lch{min-height:38px;padding:0 14px;font-size:13px;gap:6px}'
    + '.par-dr .ivs-wzr .ivs-ops.is-3{grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))}.par-dr .ivs-wzr .ivs-op{padding:12px;gap:12px}.par-dr .ivs-wzr .ivs-op>span{min-width:0}.par-dr .ivs-wzr .ivs-op small{line-height:1.6;margin-top:2px}'
    + '.wz-row{display:flex;gap:8px;flex-wrap:wrap}.wz-pl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:10px}'
    + '.wz-dl{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.wz-dl>small{flex-basis:100%;font-size:13px;font-weight:700;color:#31415A}.wz-dl>span{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:#F4F7FB;border:1px solid #E3E8F0;font-size:12.5px;font-weight:700;color:#0F1B33}.wz-dl em{font-style:normal;display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:6px;background:#0F1B33;color:#fff;font-size:11px}'
    + '#wz-pm{display:flex;flex-direction:column;gap:10px}.par-dr .ivs-wzr .ivs-err{display:inline-flex;gap:6px;align-items:center}.ivs-wzv .oc-mk{height:auto}'
    /* v1851: عنوان البطاقة سطر واحد */
    + '.ivs-oc .ivs-grow2{min-width:0}.ivs-oc .ivs-h h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media(max-width:640px){.ivs-oc .ivs-h h3{white-space:normal;font-size:15px;line-height:1.5;overflow:visible;text-overflow:clip}}'
    /* v1853: قوالب نموذج الفرصة — بلاطات الإدخال والنتيجة، الخط الزمني، شريط الدرجات، بطاقات الاختيار، المفتاح */
    + '.wz-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(max-width:420px){.wz-g2{grid-template-columns:minmax(0,1fr)}}'
    + '.wz-ti{display:flex;align-items:center;gap:12px;min-width:0;background:#fff;border:1px solid #E3E8F0;border-radius:14px;padding:10px 12px;box-shadow:0 1px 2px rgba(15,27,51,.04)}.wz-ti>span{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.wz-ti small{font-size:12px;color:#66748C;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wz-ti b{font-size:17px;font-weight:800;color:#0F1B33;white-space:nowrap}'
    + '.wz-ti.is-in{background:#F6FBFB;border-color:#A9DADC;cursor:text}.wz-ti.is-in:focus-within{border-color:#0FA3A8;box-shadow:0 0 0 3px rgba(15,163,168,.16)}.wz-ti.is-bad{border-color:#D64545;background:#FFF7F6}'
    + '.wz-iv{display:flex;align-items:center;justify-content:flex-start;gap:6px}.wz-iv input{flex:0 1 auto;width:auto;max-width:14ch;field-sizing:content;min-width:3ch;border:0;background:transparent;padding:0;height:28px;font:inherit;font-size:18px;font-weight:800;color:#0F1B33;text-align:right;outline:0;letter-spacing:0}.wz-iv em{font-style:normal;font-size:12px;color:#66748C;font-weight:700;white-space:nowrap}'
    + '.wz-sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:10px;border-radius:14px;background:#F2FAF6;border:1px solid #CDEBDD}@media(max-width:420px){.wz-sum{grid-template-columns:minmax(0,1fr)}}'
    + '.wz-lb{font-size:13px;font-weight:700;color:#31415A;margin-bottom:-4px}.wz-ch{display:flex;flex-wrap:wrap;gap:8px}.wz-rec{font-style:normal;font-size:11px;font-weight:800;color:#06707A;background:#DDF3F3;border-radius:6px;padding:1px 6px;margin-inline-start:6px}'
    + '.wz-tl{display:flex;align-items:flex-start;gap:4px;background:#F7F9FC;border:1px solid #E3E8F0;border-radius:14px;padding:12px 10px}.wz-td{flex:none;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;min-width:64px;color:#0FA3A8}.wz-td b{font-size:12.5px;font-weight:800;color:#0F1B33;white-space:nowrap}.wz-td small{font-size:11px;color:#66748C}.wz-tln{flex:1;height:2px;background:#CFD8E3;margin-top:8px;border-radius:2px}'
    + '.wz-gr{display:flex;gap:8px}.wz-gb{flex:1;min-width:0;height:44px;border:0;cursor:pointer;opacity:.35;font:inherit;transition:opacity .15s}.wz-gb.is-on{opacity:1;outline:2px solid #fff;outline-offset:-4px}'
    + '.wz-ocg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:8px}.wz-oc{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border:1px solid #E3E8F0;border-radius:12px;background:#fff;font:inherit;color:#31415A;text-align:start;cursor:pointer}.wz-oc>span{display:flex;flex-direction:column;min-width:0}.wz-oc b{font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wz-oc small{font-size:12px;color:#66748C}.wz-oc svg{flex:none;color:#8C9AB0}'
    + '.wz-oc.is-on{border-color:#1F9D6B;background:#EAF7F1;color:#0E6B47}.wz-oc.is-on svg{color:#1F9D6B}.wz-ring{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid #B8C3D3}'
    + '.wz-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:8px 14px;border:1px solid #E3E8F0;border-radius:12px;background:#fff;font:inherit;font-size:13.5px;font-weight:700;color:#31415A;cursor:pointer}.wz-sw i{flex:none;position:relative;width:40px;height:22px;border-radius:999px;background:#CFD8E3;transition:background .15s}.wz-sw i:after{content:"";position:absolute;top:3px;inset-inline-end:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:inset .15s}.wz-sw.is-on i{background:#0FA3A8}.wz-sw.is-on i:after{inset-inline-end:21px}'
    /* v1856: بلاطات الأرقام — القيمة والعنوان سطر واحد، وعرض لا يضيق */
    + '.egl-kpis.par-k{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.par-k .egl-kpi-t{min-width:0}.par-k .egl-kpi-t b,.par-k .egl-kpi-t small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}'
    + '.eg9.ivs .egh-card-t,.eg9.ivs .egh-row-m>b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.eg9.ivs .egh-row-m{min-width:0}'; /* v1852: عناوين بطاقات الإعدادات سطر واحد */
  document.head.appendChild(s);
}
})();
