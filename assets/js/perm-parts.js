/* أجزاء الصلاحيات في الواجهة (v2209): من لديه الصلاحية العامة وسُحب منه جزء منها لا يظهر له زر ذلك الجزء.
 * القاعدة والخادم هما المانع الفعلي (stf_842 · PARTS في adminguard.js)، وهذا الملف يخفي الزر فقط. جدول واحد لكل الشاشات:
 * الجزء ← [[الصفحات أو '' لكل الصفحات، أسماء الأزرار]] — الاسم كما هو مكتوب على الزر، و«…» في آخره تعني «يبدأ بـ». */
(function () {
'use strict';
var FILE = 'cu-pf-file cu-file cs-customer cu-list cu-pf-acct cu-rq-ct', PAY = 'fin-gw fin-xfer cu-paylinks cu-payops fin-plnew pay-center fin-pay fin-cin fin-due', PTS = 'cu-mem member ' + FILE, VER = 'cu-new cu-pf-ver cu-pf-req cu-pf-mig cu-pf-launch cu-pf-acct', DEP = 'par-dep', OUT = 'fin-out fin-case cu-admx-tr ' + FILE;
var R = {
  'customers.manage.data': [['', 'إضافة حساب للعميل|جهة جديدة|قائمة جديدة|إعادة التسمية|حذف القائمة|إضافة إلى المفضلة|إزالة من المفضلة|إعادة من الأرشيف|أرشفة|إضافة المحدد إلى الدليل|نموذج الاستيراد']],
  'customers.manage.requests': [['cu-svc cs-requests cu-inbox cu-rq cu-rq-qt:sq ' + FILE, 'طلب خدمة لعميل|إنشاء الطلب|إنشاء طلب|تعديل الطلب|إلغاء الطلب|تنفيذ الربط']],
  'customers.manage.messages': [['', 'إرسال إشعار للعميل']],
  'customers.manage.plans': [[FILE, 'جدولة شهرية|جدولة التواريخ شهريًا|إضافة دفعة|تعديل العقد وجدول السداد']],
  'customers.manage.payouts': [[OUT, 'تعديل الحوالة|حفظ تعديل الحوالة']],
  'customers.manage.notes': [['cu-elig cu-rq ' + FILE, 'إضافة ملاحظة|إضافة الملاحظة|ملاحظة داخلية']],
  'customers.manage.pq': [['cu-rq-qt:pq cu-rq-qt:eq cu-rq-qt:sq', 'اختيار العملاء'], ['cu-quote cu-rq-qt:pq', 'سحب العرض لتعديله|إرسال رابط عرض سعر|استلام الطلب|إعادة إرسال الرابط|سحب العرض للتعديل|إلغاء الطلب|تعديل الطلب|معاينة قبل الإرسال|إرسال الرابط|إرسال العرض|إرسال النتيجة للعميل']],
  'quotations.create.draft': [['cu-elig cu-rq cu-rq-qt:eq', 'إعداد عرض السعر|إعداد عرض سعر|إعداد عرض جديد|تعديل العرض|إعداد عرض بالسعر الجديد|إعداد العرض']],
  'quotations.create.issue': [['cu-elig cu-rq cu-rq-qt:eq', 'إصدار العرض للعميل|إصدار العرض|إصدار عرض السعر|إصدار عرض السعر للعميل|إصدار العرض وإحالته للاعتماد|إصدار العرض المحدّث|إحالة العرض للاعتماد|إرسال للاعتماد']],
  'quotations.create.reopen': [['cu-elig cu-rq cu-rq-qt:eq', 'سحب العرض للتعديل|سحب العرض|إعادة العرض للمُعِدّ للتعديل']],
  'elig.manage.study': [['cu-elig cu-rq', 'تعديل النتيجة قبل إرسالها|تعديل النتيجة|تعديل التوصية']],
  'elig.manage.return': [['cu-elig cu-rq', 'طلب استكمال جديد|إعادة الطلب للاستكمال|إعادة لاستكمال|إرسال للعميل برابط مباشر|إرسالها في طلب استكمال واحد|إضافة إلى المطلوب']],
  'elig.manage.release': [['cu-elig cu-rq', 'إرسال النتيجة للعميل']],
  'elig.manage.receive': [['cu-elig cu-rq', 'حفظ طريقة الاستلام']],
  'contracts.manage.edit': [['', 'تصحيح بيانات العقد']],
  'contracts.manage.close': [['', 'إغلاق العقد|تعديل الإغلاق|حفظ تعديل الإغلاق']],
  'contracts.manage.reopen': [['', 'إعادة فتح العقد']],
  'letters.manage.draft': [['cu-docs-tl cu-rq-lt', 'خطاب جديد|جهة جديدة|حفظ المسودة|حذف المسودة']],
  'letters.manage.amend': [['cu-docs-tl cu-rq-lt', 'تعديل الخطاب']],
  'letters.manage.issue': [['cu-docs-tl cu-rq-lt', 'إصدار الخطاب برقم جديد|إصدار']],
  'finance.collect.record': [['', 'تسجيل السداد']],
  'finance.collect.settle': [['', 'التراجع عن التسديد']],
  'finance.collect.waive': [['', 'إعفاء الفرق|إعفاء فرق دفعة|إعفاء فرق']],
  'finance.collect.follow': [['', 'تسجيل متابعة|تسجيل المتابعة']],
  'pay.links.create': [['', 'رابط دفع لعميل|رابط دفع لشريك|إنشاء وإرسال|إنشاء فقط|إنشاء ونسخ فقط|إصدار رابط السداد|إصدار رابط السداد وإرساله|رابط السداد'], [PAY, 'رابط جديد|إنشاء الرابط|إرسال للدافع|إرسال للدافع (بريد · واتساب · إشعار)|إرسال الرابط بالبريد|رابط آخر']],
  'pay.links.cancel': [['', 'إلغاء الرابط']],
  'pay.links.subs': [[PAY, 'إلغاء الاشتراك|حذف البطاقة']],
  'pay.links.ops': [['', 'استعلام من Paymob|تحديث من Paymob|تحديث حالة العملية|استعلام عن حالتها']],
  'pay.links.receipts': [['cu-trin', 'استلام الطلب|اعتماد التحويل|مراجعة التحويل|مراجعة واعتماد']],
  'pay.refund.approve': [['cu-opin', 'اعتماد|رفض|موافقة'], ['cu-rq', 'اعتماد واسترداد في Paymob|اعتماد وإلغاء العملية في Paymob|رفض بسبب']],
  'pay.refund.execute': [[PAY, 'استرداد|استرداد المبلغ|تنفيذ الاسترداد|إلغاء العملية']],
  'finance.settle.prepare': [['fin-req fin-rec-settle cu-rq ' + FILE, 'فاتورة جديدة|إعداد فاتورة جديدة بدلًا منها|حفظ المسودة|حذف المسودة|إضافة بند خصم']],
  'finance.settle.execute': [['', 'تنفيذ السداد وإغلاق العقد']],
  'finance.settle.cancel': [['', 'إلغاء الفاتورة']],
  'finance.payouts.record': [['', 'تسجيل حوالة صادرة|تسجيل حوالة صادرة للعميل|تسجيل الحوالة|تسجيل حوالة جديدة']],
  'finance.payouts.void': [['', 'إلغاء الحوالة']],
  'finance.payouts.issues': [['fin-out fin-case', 'ربط بالعقد|ربط بعقد|ربط بملف العميل|ربط بملف عميل|إضافة إيصال صادر بلا عقد']],
  'earnings.pay.decide': [['team-hub team-mkt', 'اعتماد|إعادة|رفض']],
  'earnings.pay.pay': [['team-hub team-mkt', 'تسجيل الصرف']],
  'investors.manage.opps': [['par-opp', 'فرصة جديدة|تعديل الفرصة|طرح الفرصة|طرح الآن|طرح رغم التنبيهات|حفظ كمسودة|تعديل الوصف']],
  'investors.manage.contracts': [['', 'مشاركة جديدة|اعتماد المشاركة|تعديل الجدول|تمت التسوية|طرح إضافي|حفظ الطرح|عرض الغرامات والرسوم على الشريك|موافقة على الإنهاء']],
  'investors.manage.texts': [['par-set-inv par-set-pf', 'إضافة نوع|إضافة']],
  'investors.manage.settings': [['', 'تعديل الرسوم|إضافة عطلة']],
  'investors.finance.deposits': [['', 'طلب إيداع جديد|استبدال الملف|سحب الطلب من الشريك'], [DEP, 'استلام الطلب|اعتماد|رفض|رفض الطلب|إضافة مرفق|إرسال للشريك']],
  'investors.finance.refund': [[DEP, 'استرداد الإيداع|استرداد المبلغ']],
  'investors.finance.withdrawals': [['', 'سحب باسم شريك'], ['par-wd', 'تنفيذ التحويل|اعتماد|رفض|تعليق العملية']],
  'investors.finance.payouts': [['par-profit par-diff par-acct', 'صرف للمحفظة|تأكيد الصرف|إضافة للمحفظة|حفظ القرار']],
  'investors.finance.decide': [['', 'اعتماد وتنفيذ']],
  'investors.finance.clients': [['', 'تعليق الدفعة|إلغاء التعليق|تأكيد وإظهار للشركاء']],
  'investors.finance.fees': [['', 'خصم الرسوم']],
  'notifications.manage.send': [['', 'إرسال جديد|إرسال أو جدولة|إرسال للقائمة|جدولة الإرسال|تأكيد الإرسال|مراسلة المفضلة (…|مراسلة القائمة (…']],
  'notifications.manage.templates': [['comm-tpl sys-tpl sys-ntpl', 'قالب جديد|حذف القالب|حفظ القالب|استعادة القالب الافتراضي']],
  'notifications.manage.settings': [['', 'حفظ إعدادات الإرسال']],
  'accounts.invite.issue': [['', 'دعوة جديدة|دعوة أخرى|دعوة من جديد|إصدار الدعوة|إصدار دعوة جديدة|إعادة الإصدار']],
  'accounts.invite.revoke': [['', 'إلغاء الدعوة']],
  'accounts.launch.launch': [['', 'تدشين الحساب|تأكيد التدشين|تدشين وإرسال رسالة الترحيب']],
  'accounts.launch.film': [['', 'توليد الفيلم الآن|توليد الفيلم بالقرار الحالي|إعادة توليد الفيلم|إعادة إنتاج الفيلم بالاختيار الجديد|إعادة إنتاج الفيلم|إنتاج الفيلم']],
  'accounts.launch.resend': [['', 'إعادة إرسال رسالة التدشين|إعادة إرسال رسالة التدشين للعميل']],
  'loyalty.approve.decide': [[PTS, 'اعتماد النقاط|رفض النقاط|اعتماد|رفض']],
  'loyalty.approve.adjust': [[PTS, 'تصحيح النقاط|تصحيح|سحب النقاط|تسجيل التصحيح|اربطها بحساب العميل']],
  'loyalty.approve.member': [[PTS, 'تغيير المستوى|إعادة التفعيل|إيقاف العضوية|تطبيق المستوى|إعادة تفعيل العضوية|إيقاف العضوية مؤقتًا']],
  'accounts.manage.review': [[VER, 'استلام الطلب|مطابق|غير مطابق|مطابقة المتبقي في القسم (…|إلغاء الحكم|تصحيح القيمة|اعتماد الملف|إعادة للعميل|رفض الطلب|اعتماد التعديل|رفض التعديل']],
  'accounts.manage.status': [['', 'إيقاف الحساب|إيقافُ الهوية|رفعُ الإيقاف']],
  'employees.manage.data': [['team-hub', 'حفظ التعديل (…']],
  'assignments.manage.recurring': [['team-hub team-mkt', 'تكليف متكرر']],
  'system.settings.products': [['', 'إضافة مصروف عام']],
  'system.settings.twofa': [['cu-secc cu-2fa', 'إيقاف رمز البريد|تعطيل تطبيق المصادقة|فك الربط|إلغاء الرقم الإضافي']]
};
var OFF = [], SEEN = '', T = 0;
function app() { return window.__teraApp || {}; }
function perm(k) { try { return app().cmx().perm(k); } catch (e) { return true; } }
/* الأجزاء المسحوبة: العامة ممنوحة والجزء لا. المشرف العام لا يُخفى عنه شيء */
function off() { return Object.keys(R).filter(function (k) { return perm(k.slice(0, k.lastIndexOf('.'))) && !perm(k); }); }
function rules(L) { var A = []; L.forEach(function (k) { R[k].forEach(function (r) { A.push({ p: r[0] ? r[0].split(' ') : null, t: r[1].split('|') }); }); }); return A; }
function txt(b) { return (b.textContent || '').replace(/\s+/g, ' ').trim() || String(b.getAttribute('aria-label') || '').trim(); }
function hit(t, at) { return OFF.some(function (r) { return (!r.p || r.p.indexOf(at) >= 0) && r.t.some(function (x) { return x.slice(-1) === '…' ? t.indexOf(x.slice(0, -1)) === 0 : t === x; }); }); }
function scan() { T = 0; var at = ''; try { at = app().at ? app().at() : ''; if (at === 'cu-rq-qt') at += ':' + window.__rqX.pages[1].k; /* النوع المفتوح في «العروض والأسعار» */ } catch (e) { at = ''; }
  if (!OFF.length) { if (SEEN) { document.querySelectorAll('[data-pp-off]').forEach(function (b) { b.removeAttribute('data-pp-off'); }); SEEN = ''; } return; } SEEN = '1';
  document.querySelectorAll('button, [role="menuitem"]').forEach(function (b) { var y = hit(txt(b), at), h = b.hasAttribute('data-pp-off'); if (y && !h) b.setAttribute('data-pp-off', ''); else if (!y && h) b.removeAttribute('data-pp-off'); }); }
function kick() { if (!T) T = setTimeout(scan, 30); }
function sync() { if (!app().cmx) return; OFF = rules(off()); kick(); }
var st = document.createElement('style'); st.textContent = '[data-pp-off]{display:none!important}'; document.head.appendChild(st);
/* الصلاحيات تصل بعد الدخول وقد تتغير أثناء العمل */
setInterval(sync, 4000); setTimeout(sync, 1200);
new MutationObserver(function () { if (OFF.length) kick(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
window.__permParts = { rules: R, off: off, sync: sync, scan: scan };
})();
