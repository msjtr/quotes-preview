/* الرد على العميل في قسم «الطلبات» الجديد (staff/next/): مكتبة ردود واحدة ومعاينة واحدة لكل الأنواع.
 * تستدعيها rq-elig.js (الأهلية) وrq-kinds.js (السداد · التأجيل · التوحيد). هنا الاختيار والعرض فقط: الإرسال من محرّك كل نوع كما هو.
 * النصوص المحفوظة في الإعدادات تبقى مصدرها: الأهلية 8.5x من elig_replies، وبقية الأنواع 8.4x من crq_replies؛ إيقاف الرد هناك يخفيه هنا، وأي رد يُضاف هناك يظهر هنا.
 * المعاينة: التأجيل والتوحيد يصلان بقالب req_msg (النص الحقيقي من /admin/api/msg/preview)؛ الأهلية والسداد: نسخة الحساب من admin_sr_msg_send ثم القالب نفسه من ordermsg.js (stf_845). */
(function () {
'use strict';
var R = window.__rqX; if (!R) return;
var U = R.ui, el = U.el, tile = U.tile, ic = U.ic, ltr = U.ltr, T = function () { return window.__teraApp; };
var HI = 'مرحبًا {الاسم}، ', SV = ['settle'], SO = ['store'], CR = ['defer', 'merge'], EL = ['elig'];
var CATS = [['doc', 'المستندات', 'clip', 'violet'], ['go', 'متابعة الطلب', 'clock', 'sky'], ['dec', 'القرار والتنفيذ', 'check', 'green'], ['ship', 'السداد والتوصيل', 'send', 'violet'], ['care', 'خدمة العميل', 'heart', 'red']];
/* c القسم · t العنوان · b النص · e مفتاحه في ردود الأهلية · q مفتاحه في ردود بقية الأنواع · on الأنواع (الغياب = الكل) */
var LIB = [
  { c: 'doc', t: 'طلب مستند أو ضمان', e: '8.51', q: '8.41', b: HI + 'لإكمال طلبك {رقم الطلب} نحتاج: {المطلوب}. أرفقه من صفحة طلبك قبل {المهلة}.' },
  { c: 'doc', t: 'تصحيح بيانات', e: '8.52', b: HI + 'نرجو تصحيح {المطلوب} في طلبك {رقم الطلب} قبل {المهلة} حتى نكمل مراجعته.' },
  { c: 'doc', t: 'تذكير بالمطلوب', e: '8.55', q: '8.42', b: HI + 'نذكّرك بإرفاق {المطلوب} لطلبك {رقم الطلب} قبل {المهلة}.' },
  { c: 'doc', t: 'تأكيد استلام مستند', e: '8.53', q: '8.43', b: HI + 'استلمنا {المستند} لطلبك {رقم الطلب}، شكرًا لك.' },
  { c: 'doc', t: 'المستند غير واضح أو ناقص', e: '8.54', q: '8.44', b: HI + '{المستند} غير واضح أو ناقص. نرجو إعادة إرفاقه كاملًا وبصورة أوضح من صفحة طلبك {رقم الطلب}.' },
  { c: 'doc', t: 'المستند منتهي الصلاحية', b: HI + '{المستند} المرفق في طلبك {رقم الطلب} منتهي الصلاحية. نرجو إرفاق نسخة سارية من صفحة طلبك.' },
  { c: 'doc', t: 'أرفقنا لك مستندًا', on: CR, file: 1, b: HI + 'أرفقنا لك {المستند} على طلبك {رقم الطلب}. تجده في محادثة طلبك داخل حسابك.' },
  { c: 'go', t: 'استلمنا طلبك', b: HI + 'استلمنا طلبك {رقم الطلب} ونعمل على مراجعته. نبلغك بكل جديد في حسابك.' },
  { c: 'go', t: 'اكتمل المطلوب، والطلب قيد الدراسة', e: '8.56', q: '8.45', on: EL.concat(CR), b: HI + 'اكتمل ما طلبناه لطلبك {رقم الطلب}، ونكمل دراسته الآن.' },
  { c: 'go', t: 'اكتمل المطلوب، ونعدّ الفاتورة', on: SV, b: HI + 'اكتمل ما نحتاجه لطلب السداد المبكر {رقم الطلب}، ونعدّ لك الفاتورة الآن.' },
  { c: 'go', t: 'نحتاج توضيحًا', b: HI + 'نحتاج منك توضيحًا في طلبك {رقم الطلب} عن: {التوضيح}. اكتب ردك من صفحة طلبك.' },
  { c: 'go', t: 'تمديد المهلة', e: '8.58', q: '8.46', b: HI + 'مددنا مهلة استكمال طلبك {رقم الطلب} حتى {المهلة}.' },
  { c: 'go', t: 'اعتذار عن التأخير', b: HI + 'نعتذر عن تأخرنا في طلبك {رقم الطلب}. ما زال قيد المراجعة، ونبلغك فور صدور أي جديد.' },
  { c: 'dec', t: 'صدرت النتيجة', e: '8.57', on: EL, b: HI + 'صدرت نتيجة التحقق من أهليتك في الطلب {رقم الطلب}: {النتيجة}. اطلع على تقريرك من صفحة طلبك.' },
  { c: 'dec', t: 'العرض جاهز', on: EL.concat(CR), b: HI + 'العرض على طلبك {رقم الطلب} جاهز في حسابك. راجعه وأخبرنا بقرارك.' },
  { c: 'dec', t: 'فاتورة السداد جاهزة', on: SV, b: HI + 'فاتورة السداد لطلبك {رقم الطلب} جاهزة في حسابك. راجعها ووقّعها ثم أكمل السداد.' },
  { c: 'dec', t: 'تذكير بالتوقيع', b: HI + 'بقي توقيعك لإكمال طلبك {رقم الطلب}. افتح الطلب من حسابك ووقّع.' },
  { c: 'dec', t: 'تذكير بالسداد', on: SV, b: HI + 'بقي سداد المبلغ لإكمال طلبك {رقم الطلب}. تجد تفاصيله في حسابك.' },
  { c: 'dec', t: 'اكتمل التنفيذ', b: HI + 'اكتمل تنفيذ طلبك {رقم الطلب}. التفاصيل محفوظة في حسابك.' },
  { c: 'dec', t: 'تعذّر قبول الطلب', b: HI + 'نعتذر، تعذّر قبول طلبك {رقم الطلب}. السبب: {السبب}.' },
  /* المتجر: لا مرفقات فيه ولا توقيع، فله ردوده ومعها «خدمة العميل» */
  { c: 'go', t: 'استلمنا طلبك', on: SO, b: HI + 'استلمنا طلبك {رقم الطلب} من المتجر، ونبلغك بكل جديد عليه.' },
  { c: 'go', t: 'نتأكد من التوفر', on: SO, b: HI + 'نتأكد الآن من توفر {المنتج} لطلبك {رقم الطلب}، ونبلغك بالنتيجة.' },
  { c: 'go', t: 'المنتج غير متوفر', on: SO, b: HI + '{المنتج} في طلبك {رقم الطلب} غير متوفر حاليًا. هل تفضّل بديلًا عنه أم إلغاء الطلب؟' },
  { c: 'go', t: 'نحتاج توضيحًا', on: SO, b: HI + 'نحتاج منك توضيحًا في طلبك {رقم الطلب} عن: {التوضيح}. اكتب لنا هنا.' },
  { c: 'go', t: 'اعتذار عن التأخير', on: SO, b: HI + 'نعتذر عن تأخرنا في طلبك {رقم الطلب}، ونبلغك فور صدور أي جديد.' },
  { c: 'ship', t: 'لم يصلنا السداد', on: SO, b: HI + 'لم يصلنا سداد طلبك {رقم الطلب} بعد. تجد تفاصيله في «طلبات متجري» داخل حسابك.' },
  { c: 'ship', t: 'تأكيد عنوان التوصيل', on: SO, b: HI + 'نرجو تأكيد عنوان التوصيل لطلبك {رقم الطلب}: المدينة والحي ورقم الجوال.' },
  { c: 'ship', t: 'رقم التتبع', on: SO, b: HI + 'شحنة طلبك {رقم الطلب} مع {شركة الشحن}، ورقم التتبع {رقم التتبع}.' },
  { c: 'ship', t: 'هل وصلك الطلب؟', on: SO, b: HI + 'هل وصلك طلبك {رقم الطلب} كاملًا وسليمًا؟ اكتب لنا هنا.' },
  { c: 'care', t: 'نود الاتصال بك', b: HI + 'نود الاتصال بك بخصوص طلبك {رقم الطلب}. ما الوقت المناسب لك؟' },
  { c: 'care', t: 'اتصلنا ولم نتمكن من الوصول إليك', b: HI + 'اتصلنا بك بخصوص طلبك {رقم الطلب} ولم نتمكن من الوصول إليك. اكتب لنا الوقت المناسب للاتصال.' },
  { c: 'care', t: 'الرد على استفسار', b: HI + 'بخصوص استفسارك عن طلبك {رقم الطلب}: {الرد}.' },
  { c: 'care', t: 'هل تحتاج مساعدة؟', b: HI + 'هل واجهتك صعوبة في إكمال طلبك {رقم الطلب}؟ اكتب لنا ونساعدك.' },
  { c: 'care', t: 'شكرًا لك', b: HI + 'شكرًا لتواصلك مع منصة تيرا. إن احتجت شيئًا في طلبك {رقم الطلب} فاكتب لنا هنا.' }
];
var EX = { 'المطلوب': 'تعريف بالراتب', 'المستند': 'صورة الهوية', 'المهلة': 'الخميس 25 ديسمبر', 'التوضيح': 'جهة العمل الحالية', 'السبب': 'السبب كما يصل العميل', 'النتيجة': 'مؤهَّل', 'الرد': 'اكتب الجواب' };
var TK = /\{([^{}]{2,20})\}/g;
function fill(b, V) { return String(b || '').replace(TK, function (m, k) { return V[k] ? String(V[k]).replace(/ · /g, '، ') : m; }); }
function left(t) { var L = []; String(t || '').replace(TK, function (m, k) { if (L.indexOf(k) < 0) L.push(k); return m; }); return L; }

/* ── المصدران المحفوظان في الإعدادات: قراءة فقط ── */
var DB = { e: null, q: null, m: null }, AT = 0, BZ = null;
function load(cb) { if (Date.now() - AT < 12e4) return; if (!BZ) BZ = Promise.all([
    Promise.resolve().then(function () { return T().rpc('admin_elig_replies', {}); }).then(function (j) { if (j && Array.isArray(j.rows)) DB.e = j.rows; }, function () { void 0; }),
    Promise.resolve().then(function () { return T().cmx().get('/admin/api/crq-lists'); }).then(function (j) { if (j && j.lists && Array.isArray(j.lists.replies)) DB.q = j.lists.replies; }, function () { void 0; }),
    Promise.resolve().then(function () { return T().cmx().get('/admin/api/crq-lists?kind=merge'); }).then(function (j) { if (j && j.lists && Array.isArray(j.lists.replies)) DB.m = j.lists.replies; }, function () { void 0; })
  ]).then(function () { AT = Date.now(); BZ = null; }); BZ.then(cb); }
function list(kind, file) {
  if (kind === 'store') return LIB.filter(function (r) { return r.on === SO || r.c === 'care'; }).map(function (r) { return { c: r.c, t: r.t, b: r.b }; });
  var side = kind === 'elig' ? 'e' : 'q', D = DB[kind === 'merge' ? 'm' : side], by = {}, used = {}; (D || []).forEach(function (r) { by[r.k] = r; });
  var L = LIB.filter(function (r) { return (!r.on || r.on.indexOf(kind) >= 0) && (!r.file || file); }).map(function (r) { var k = r[side], d = k && by[k]; if (k) used[k] = 1; return d ? d.active === false ? null : { c: r.c, t: r.t, b: d.body } : { c: r.c, t: r.t, b: r.b }; }).filter(Boolean);
  LIB.forEach(function (r) { if (r[side]) used[r[side]] = 1; });
  (D || []).forEach(function (r) { if (used[r.k] || r.active === false || r.cat === 'reclaim' || !r.body) return; L.push({ c: { ask: 'doc', decision: 'dec' }[r.cat] || 'go', t: r.title, b: r.body }); });
  return L; }

/* ── المرفق ── */
var EXT = function (n, m) { var e = /\.([a-z0-9]{2,5})$/i.exec(n || ''); return (e ? e[1] : /^image/.test(m || '') ? 'صورة' : 'ملف').toUpperCase(); };
function size(n) { n = Number(n) || 0; return n >= 1048576 ? (Math.round(n / 104857.6) / 10) + ' ميجا' : Math.max(1, Math.round(n / 1024)) + ' كيلوبايت'; }
var UR = { f: null, u: '' };
function urlOf(f) { if (UR.f !== f) { if (UR.u) URL.revokeObjectURL(UR.u); UR = { f: f, u: URL.createObjectURL(f) }; } return UR.u; }
function fileCard(f) { var img = /^image\/(png|jpe?g|webp|gif|bmp)$/.test(f.type); return el('button', { type: 'button', class: 'rqm-fc' + (img ? ' is-img' : ''), 'data-go': '', 'data-live-ok': '', 'aria-label': 'فتح المرفق ' + f.name, onclick: function () { window.open(urlOf(f), '_blank', 'noopener'); } }, [img ? el('img', { src: urlOf(f), alt: '' }) : el('i', { 'aria-hidden': 'true' }, [EXT(f.name, f.type)]), el('span', {}, [el('b', {}, [el('bdi', {}, [f.name])]), el('small', {}, [size(f.size)])])]); }
var AT_T = { pdf: 'PDF', image: 'صورة', any: 'PDF أو صورة أو مستند' };
function askCard(a) { return el('div', { class: 'rqm-as' }, [el('small', {}, ['مطلوب منك']), el('b', {}, [a.label || 'اسم المرفق']), el('small', {}, [(AT_T[a.types] || AT_T.any) + '، حتى ' + (a.mb || 5) + ' ميجا']), el('span', {}, [ic('clip', 15), 'إرفاق الملف'])]); }

/* ── المعاينة ── */
var S = {}, PV = {}; function st(id) { return S[id] || (S[id] = { c: 'doc', t: '', pv: false, ch: '' }); }
var KT = { defer: 'تأجيل دفعة', merge: 'توحيد عقود', settle: 'سداد مبكر' }, NT = '(الملاحظة)', PR = 'سداد قيمة المنتج';
function pull(o, cb) { var key = o.key || 'req_msg', k = key + '|' + o.no + '|' + o.name, p = PV[k]; if (p) { if (p.then) p.then(cb); return p.then ? null : p; }
  PV[k] = Promise.resolve().then(function () { return T().post('/admin/api/msg/preview', { key: key, name: o.name, ref: o.no }); }).then(function (j) { if (!j || !j.ok || !j.preview) throw new Error((j && j.message) || 'تعذّرت المعاينة.'); PV[k] = j.preview; }).catch(function (e) { PV[k] = { err: e.message || 'تعذّرت المعاينة.' }; setTimeout(function () { delete PV[k]; }, 15000); }); PV[k].then(cb); return null; }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function rich(t) { return String(t || '').split('\n').map(function (l) { return el('p', {}, l.split(/(\*[^*\n]+\*|\{[^{}]{2,20}\})/).map(function (z) { return /^\*.+\*$/.test(z) ? el('b', {}, [z.slice(1, -1)]) : /^\{.+\}$/.test(z) ? el('mark', {}, [z.slice(1, -1)]) : z; })); }); }
var CH = { acct: ['محادثة الطلب', 'chat', 'sky'], box: ['إشعار الحساب', 'bell', 'red'], wa: ['واتساب', 'phone', 'green'], mail: ['البريد', 'mail', 'sky'], push: ['إشعار الجوال', 'bell', 'red'] };
function now() { return new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/, ''); }
function lock(t, b) { return [el('div', { class: 'rqm-lk' }, [el('time', {}, [now()]), el('div', {}, [tile('bell', 'sky', 36), el('div', {}, [el('b', {}, [t])].concat(rich(b)))])])]; }
function screen(o, c, tx, cb) {
  if (c === 'acct') return ['is-inbox', [el('div', { class: 'rqm-ac' }, [el('header', {}, [el('b', {}, ['المراسلة مع فريق تيرا']), el('small', {}, [ltr(o.no)])]), el('div', { class: 'rqm-bb' }, [el('small', {}, ['فريق تيرا']), tx ? el('div', {}, rich(tx)) : null, o.ask ? askCard(o.ask) : null, o.file ? fileCard(o.file) : null, el('time', {}, [now()])])])]];
  if (c === 'box') { var a = o.ask; return ['is-inbox', [el('div', { class: 'rqm-ac' }, [el('header', {}, [el('b', {}, ['الإشعارات'])]), el('div', { class: 'rqm-bx' }, [tile('bell', 'sky', 36), el('div', {}, [el('b', {}, [a ? 'مطلوب مرفق لطلبك ' + o.no : 'رسالة من فريق تيرا على طلبك ' + o.no])].concat(rich(a ? 'المطلوب: ' + (a.label || '') + '\nافتح الطلب في «طلباتي» وأرفقه من «المراسلة».' + (tx ? '\n' + tx : '') : tx)))])])]]; }
  var p = pull(o, cb); if (!p) return ['is-inbox', [el('div', { class: 'rqm-w' }, ['جارٍ تجهيز المعاينة…'])]]; if (p.err) return ['is-inbox', [el('div', { class: 'rqm-w', role: 'alert' }, [p.err])]];
  /* الخادم يرسل أول 300 حرف في سطر واحد (say في crqapi.js)، والنص كاملًا في حساب العميل */
  var n = ((o.ask ? 'نحتاج منك مرفقًا: ' + String(o.ask.label || '').trim() + '. ' : '') + tx.replace(/\s+/g, ' ')).trim().slice(0, 300) || 'أرفق لك فريق تيرا مستندًا.', F = function (t) { return String(t || '').split(PR).join(o.kind_t || KT[o.kind] || 'خدمتك').split(NT).join(n); };
  if (c === 'wa') return ['is-whatsapp', [el('div', { class: 'cmx-wa' }, [el('div', { class: 'cmx-wa-m' }, [p.wa && p.wa.img ? el('img', { src: p.wa.img.replace(/^https?:\/\/[^/]+/, ''), alt: '', onerror: function (e) { e.target.remove(); } }) : null, el('div', { class: 'cmx-wa-x' }, rich(F((p.wa || {}).text).replace(/\n{2,}/g, '\n'))), el('time', {}, [now()])]), (p.wa || {}).button ? el('div', { class: 'cmx-wa-b' }, [p.wa.button]) : null])]];
  if (c === 'mail') { var m = p.email || {}; return ['is-email', m.html ? [el('div', { class: 'cmx-ml-s' }, [F(m.subject)]), el('iframe', { class: 'cmx-ml', title: 'معاينة البريد', sandbox: 'allow-same-origin', srcdoc: String(m.html).split(PR).join(esc(o.kind_t || KT[o.kind] || 'خدمتك')).split(NT).join(esc(n)) })] : [el('div', { class: 'rqm-w' }, [m.error || 'لا معاينة للبريد'])]]; }
  return ['is-push', lock(F((p.push || {}).title), F((p.push || {}).text).slice(0, 240))]; }
function phone(o, c, tx) { var z = screen(o, c, tx, o.paint); return el('div', { class: 'cmx-ph ' + z[0] }, [el('div', { class: 'cmx-ph-n' }), c === 'wa' ? el('div', { class: 'cmx-ph-bar' }, [el('span', {}, ['ت']), el('b', {}, ['منصة تيرا'])]) : null, el('div', { class: 'cmx-ph-s' }, z[1])]); }
function b1(t, f, cls, dis) { return el('button', { type: 'button', class: 'rqe-b1 ' + (cls || ''), disabled: dis ? true : null, 'data-go': '', 'data-live-ok': '', onclick: f }, [t]); }
function line(g, t, bt) { return el('li', {}, [tile(g[0], g[1], 34), el('span', {}, [t]), bt || null]); }

/* o: {id, kind, kind_t, no, name, V, ta حقل المحرّك نفسه, wide واتساب والبريد أيضًا, send دالة تعيد زر الإرسال, busy, err, clip, file, unfile, ask, form حقول المرفق المطلوب, paint}
 * تعيد محتوى أسفل المحادثة: الردود ثم الكتابة، أو المعاينة مكانهما */
function dock(o) {
  var s = st(o.id), ta = o.ta, tx = function () { return String(ta.value || '').trim(); }, put = function (v) { ta.value = v; ta.dispatchEvent(new Event('input', { bubbles: true })); };
  if (s.was && !tx() && !o.busy && !o.err) { s.pv = false; s.t = ''; } s.was = !!tx();
  var chs = o.wide ? ['wa', 'acct', 'mail', 'push'] : ['acct', 'box'], can = function () { return tx().length > 1 || o.file || (o.ask && String(o.ask.label || '').trim().length > 1); };
  if (s.pv && can()) { if (chs.indexOf(s.ch) < 0) s.ch = chs[0]; var t = tx(), mis = left(t), I = [], hide = el('div', { hidden: true }, [ta]);
    if (mis.length) I.push(line(['alert', 'saffron'], 'أكمل قبل الإرسال: ' + mis.join('، ')));
    if (o.file) { I.push(line(['clip', 'violet'], 'المرفق يفتحه من محادثة الطلب في حسابه. لا يصل داخل واتساب أو البريد.')); if (!/أرفق|مرفق/.test(t)) I.push(line(['chat', 'sky'], 'رسالتك لا تذكر المرفق.', b1('أضف جملة عنه', function () { put((t ? t + '\n' : '') + 'أرفقنا لك مستندًا في محادثة الطلب داخل حسابك.'); o.paint(); }))); }
    if (o.wide && t.length > 300) I.push(line(['chat', 'sky'], 'واتساب والبريد والإشعار يعرضون أول 300 حرف. النص كاملًا في حسابه.'));
    if (!o.wide) I.push(line(['bell', 'sky'], 'رسائل هذا النوع تصل في حسابه وإشعاراته، ولا تُرسل على واتساب أو البريد.'));
    var sd = o.send(o.busy ? 'جارٍ الإرسال…' : 'إرسال للعميل'); if (sd && mis.length) sd.disabled = true;
    return [el('div', { class: 'rqm-pv', 'data-draft': '' }, [hide, el('div', { class: 'rqm-pv-p' }, [phone(o, s.ch, t)]), el('div', { class: 'rqm-pv-i' }, [el('h4', {}, ['هكذا تصل رسالتك إلى ' + String(o.name || 'العميل').split(' ')[0]]),
      el('div', { class: 'rqm-chs', role: 'group', 'aria-label': 'مكان وصول الرسالة' }, chs.map(function (c) { var on = c === s.ch; return el('button', { type: 'button', class: on ? 'is-on' : '', 'aria-pressed': on ? 'true' : 'false', 'data-go': '', 'data-live-ok': '', onclick: function () { s.ch = c; o.paint(); } }, [tile(CH[c][1], CH[c][2], 38), el('b', {}, [CH[c][0]])]); })),
      I.length ? el('ul', { class: 'rqm-nt' }, I) : null, o.err ? el('p', { class: 'cu-err', role: 'alert' }, [o.err]) : null, el('div', { class: 'rqm-ac2' }, [el('span', { 'data-send': '' }, [sd]), b1('رجوع للتعديل', function () { s.pv = false; o.paint(); }, '', o.busy)])])])]; }
  s.pv = false;
  var go = b1('معاينة الرسالة', function () { if (!can()) { ta.focus(); return; } s.pv = true; o.paint(); }, 'is-pri rqm-go');
  return [el('div', { 'data-draft': '' }, picker(Object.assign({}, o, { onEdit: function () { go.disabled = !can(); } })).concat([o.form || null,
    o.file ? el('div', { class: 'rqm-pf' }, [fileCard(o.file), o.unfile]) : null, o.err ? el('p', { class: 'cu-err', role: 'alert' }, [o.err]) : null, el('div', { class: 'rqa-cm' }, [o.clip || null, ta, go])]))]; }
/* قائمة الردود وخانات ما ينقصها، لأي حقل رسالة: {id, kind, V (قيم أو دالة تعيدها), ta, paint, onEdit} */
function picker(o) {
  var s = st(o.id), ta = o.ta, put = function (v) { ta.value = v; ta.dispatchEvent(new Event('input', { bubbles: true })); }; ta.setAttribute('data-draft', '');
  load(o.paint); var L = list(o.kind, o.wide && !o.noFile), C = CATS.filter(function (c) { return L.some(function (r) { return r.c === c[0]; }); }), box = el('div', { class: 'rqm-vr', 'data-draft': '' }); if (!C.some(function (c) { return c[0] === s.c; })) s.c = (C[0] || [''])[0];
  /* خانات ما ينقص الرد: تُكتب هنا فتدخل في مكانها من النص */
  var vars = function () { var M = left(ta.value); box.hidden = !M.length; box.replaceChildren.apply(box, M.map(function (k) { var i = el('input', { type: 'text', maxlength: '160', placeholder: EX[k] ? 'مثال: ' + EX[k] : '', 'aria-label': k }); i.addEventListener('change', function () { var v = i.value.trim(); if (!v) return; put(ta.value.split('{' + k + '}').join(v)); }); return el('label', {}, [el('span', {}, [k]), i]); })); if (o.onEdit) o.onEdit(); };
  var grow = function () { if (!ta.isConnected) return; ta.style.height = 'auto'; ta.style.height = Math.min(220, Math.max(56, ta.scrollHeight + 2)) + 'px'; };
  ta.addEventListener('input', function () { vars(); grow(); }); vars(); setTimeout(grow, 0);
  return [el('div', { class: 'rqm-rp', 'data-draft': '' }, [el('div', { class: 'rqm-ct', role: 'group', 'aria-label': 'أقسام الردود الجاهزة' }, C.map(function (c) { var on = c[0] === s.c; return el('button', { type: 'button', class: on ? 'is-on' : '', 'aria-pressed': on ? 'true' : 'false', 'data-go': '', 'data-live-ok': '', onclick: function () { s.c = c[0]; o.paint(); } }, [tile(c[2], c[3], 32), el('b', {}, [c[1]])]); })),
    el('div', { class: 'rqa-rp', role: 'group', 'aria-label': 'ردود جاهزة' }, L.filter(function (r) { return r.c === s.c; }).map(function (r) { return el('button', { type: 'button', class: s.t === r.t && ta.value ? 'is-on' : '', 'data-go': '', 'data-live-ok': '', onclick: function () { s.t = r.t; put(fill(r.b, typeof o.V === 'function' ? o.V() : o.V)); o.paint(); } }, [r.t]); }))]), box]; }
window.__rqMsg = { phone: phone, dock: dock, picker: picker, list: list, fill: fill, left: left };
})();
