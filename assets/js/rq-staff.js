/* الأقسام الجديدة (staff/next/) — «الطلبات» · «العروض والأسعار» · «العقود» · «الخطابات الرسمية»: إطار واحد وآلية واحدة للأربعة.
 * كل نوع يصف نفسه في KIND (من أين تُقرأ صفوفه · حالاته · ما يُفتح به · إعداداته)، والإطار يرسم الجميع: ملخص · تبويبات · حالات · بحث وترتيب · قائمة · صفحة الطلب · إعدادات النوع.
 * محتوى صفحة الطلب هو المحرّك القائم نفسه (__teraApp.rqx) فلا قالب ولا حفظ مكرر. المكوّنات من __cmxKit والإعدادات من __setx.
 * فترة التجربة (TRIAL): تظهر للمشرف العام وحده، والإجراءات على طلبات حسابات التجربة فقط، وما عداها والإعدادات للاطلاع — قسم «الطلبات والعقود» لا يتأثر. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, pill = U.pill, ltr = U.ltr, num = U.num, tile = U.tile, ic = U.ic, IC = U.IC, norm = U.norm, rel = U.rel, sel = U.sel;
var GUARD = { why: '', at: 0, nw: '', own: false };
var TRIAL = true, A = function () { return window.__teraApp; }, X = function () { return A().rqx; };
IC.doc = IC.doc || 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'; IC.coin = IC.coin || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10M15 9.500c-.6-1-1.700-1.300-3-1.300-1.600 0-2.800.7-2.800 1.900 0 2.700 5.800 1.100 5.800 3.900 0 1.200-1.300 1.900-3 1.900-1.500 0-2.700-.5-3.200-1.500';
IC.merge = IC.merge || 'M5 4v4c0 4 7 4 7 8v4M19 4v4c0 4-7 4-7 8M9 17l3 3 3-3'; IC.pen = IC.pen || 'M4 20l1-5L16 4l4 4L9 19l-5 1zM13 7l4 4'; IC.idc = IC.idc || 'M3 5h18v14H3zM8.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.500 16c.5-1.800 5.500-1.800 6 0M15 10h3M15 14h3';

/* ════════ مساعدات ════════ */
function money(v) { return (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function sar(v) { return el('span', { class: 'rqx-amt' }, [ltr(money(v)), ' ر.س']); }
function day(t) { if (!t) return '—'; try { return new Date(String(t).length === 10 ? t + 'T12:00:00' : t).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return String(t); } }
var TU = {}, TUP = null; /* حسابات التجربة من القاعدة — ما لم تُقرأ يبقى الطلب للاطلاع */
function testIds() { return TUP || (TUP = Promise.resolve().then(function () { return A().sysx().sb('client_test_accounts?select=user_id'); }).then(function (L) { (L || []).forEach(function (x) { TU[x.user_id] = 1; }); }, function () { TUP = null; })); }
function isTest(uid) { try { return !!uid && (uid === A().me().id || !!TU[uid] || A().secx().test(uid)); } catch (e) { return false; } }
function nm(uid) { return A().who(uid) || ''; }
function stf(uid) { var s = A().staff(uid); return s && s !== 'موظف' ? s : nm(uid) || s || ''; } /* المشرف العام ليس في قائمة الموظفين المسنَد إليهم */
function api(m, p, b) { return m === 'GET' ? A().cmx().get(p) : A().post(p, b); }
function wait() { return el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')]); }
function none(t, g) { return el('div', { class: 'cmx-card syx-no' }, [tile(g || 'search', 'slate', 48, true), el('b', {}, [t])]); }
/* نقرة الإطار نفسه داخل المحرّك (فتح أو رجوع) — لا يوقفها حارس الاطلاع */
function tap(b) { if (!b) return false; GUARD.own = true; try { b.click(); } finally { GUARD.own = false; } return true; }
function clickIn(root, re, s) { var b = [].filter.call(root.querySelectorAll(s || 'button'), function (x) { return re.test((x.textContent || '').trim()); })[0]; return tap(b); }
/* ينتظر ظهور عنصر داخل محرّك يحمّل بياناته ثم ينفّذ — ويتوقف إن غادر المستخدم */
function until(host, f, n) { if (n === 0) return; setTimeout(function () { if (!host.isConnected) return; if (!f()) until(host, f, (n || 60) - 1); }, 120); }
var CREQ = { received: ['جديد', 'saffron'], decision: ['قرار الفريق', 'saffron'], consent: ['بانتظار الموافقة', 'sky'], sign: ['بانتظار التوقيع', 'sky'], done: ['نُفّذ', 'green'], closed: ['مغلق', 'slate'] };
var SO = { new: ['جديد', 'saffron'], confirmed: ['مؤكَّد', 'sky'], preparing: ['قيد التجهيز', 'violet'], shipped: ['شُحن', 'sky'], transit: ['في الطريق', 'sky'], delivered: ['تم التسليم', 'green'], cancel: ['ملغى', 'slate'], refund: ['مسترد', 'slate'], quote: ['بانتظار الإصدار', 'saffron'], offer: ['بانتظار رد العميل', 'sky'] };
var TN = { ok: 'green', warn: 'saffron', danger: 'red', info: 'sky' };
/* g — من عليه الدور: us علينا · cl عند العميل · ok اكتمل · no أُغلق */
function row(o) { o.test = isTest(o.uid); o.name = o.name || nm(o.uid) || '—'; return o; }

/* ════════ الأنواع ════════ */
function crq(kind) {
  var key = 'cu-crq-' + kind;
  return { load: function (P) { return Promise.all([api('GET', '/admin/api/crq?kind=' + kind), kind === 'merge' ? ldx(P.force, true).then(function () { return X().srs('merge').map(svcRow).map(function (r) { r.svc = true; r.c = { ok: 'done', no: 'closed', us: 'decision', cl: 'consent' }[r.g]; r.step = r.g === 'ok' ? 5 : r.g === 'no' ? -1 : 1; return r; }); }) : []]).then(function (L) { var j = L[0], old = L[1]; return (j.rows || []).map(function (r) { var S = CREQ[r.state] || [r.state_t || '', 'slate'], bad = r.exec_error;
      return row({ id: r.id, org: r.origin, no: r.no, uid: r.user_id, name: r.client, sub: r.contract_no, amt: r.total, c: r.state, st: r.state === 'closed' && r.close_t ? 'مغلق · ' + r.close_t : S[0], tone: S[1], at: r.created_at, up: r.updated_at, who: r.assigned_t,
        g: r.state === 'done' ? 'ok' : r.state === 'closed' ? 'no' : bad ? 'us' : r.state === 'consent' || r.state === 'sign' || (r.wait && !r.back) ? 'cl' : 'us', step: r.state === 'closed' ? -1 : { received: 0, decision: 1, consent: 2, sign: r.signed_at ? 4 : 3, done: 5 }[r.state] }); }).concat(old); }); },
    steps: ['الطلب', 'قرار الفريق', 'موافقة العميل', 'التوقيع', 'التنفيذ'], chips: ['received', 'decision', 'consent', 'sign', 'done', 'closed'].map(function (k) { return [k, CREQ[k][0]]; }),
    see: '.cr-hd,.cr-load,.rqk', open: function (r) { if (r.svc) { X().svc(r.id); return X().page('cu-svc'); } sessionStorage.setItem('crq.nav', JSON.stringify({ id: r.id, kind: kind, tab: r.tab0 || 'req' })); return X().page(key); }, off: function (h) { X().svc(''); var b = h.querySelector('.cr-hd-back'); tap(b); },
    nw: { t: kind === 'defer' ? 'تأجيل دفعة' : 'توحيد العقود', see: '.cr-nw', open: function () { var n = X().page(key); until(n, function () { return n.querySelector('.cr-nw') || (clickIn(n, /^طلب (تأجيل|توحيد) جديد/), n.querySelector('.cr-nw')); }); return n; }, off: function (h) { clickIn(h, /^$/, '.cr-nw .cr-pop-x'); } },
    set: function () { var one = function () { var n = X().page(key); until(n, function () { return n.querySelector('.cr-set') || (clickIn(n, /^الإعدادات$/, '.cr-ltb button'), n.querySelector('.cr-set')); }); return n; }, off = function (h) { clickIn(h, /^$/, '.cr-set .cr-pop-x'); };
      return [{ id: 'links', t: 'مدة الروابط', s: 'رابط الموافقة ورابط التوقيع', ic: 'clock', cls: 'is-crq-t', off: off, open: one }, { id: 'lists', t: 'الردود الجاهزة والمطلوبات', s: 'ما يختار منه الفريق عند المراسلة وطلب الاستكمال', ic: 'chat', cls: 'is-crq-l', off: off, open: one },
        kind === 'defer' ? { id: 'doc', t: 'ملحق التأجيل', s: 'قالب المستند ونصوصه', ic: 'doc', open: function () { return X().tpl('df'); } } : { id: 'guar', t: 'الضمانات وأساسها', s: 'تُضبط داخل كل طلب في «الضمانات»', ic: 'shield' },
        kind === 'merge' ? { id: 'doc', t: 'عقد التوحيد', s: 'قالبه العام يُعتمد من داخل أي طلب في «المستند»', ic: 'doc' } : null, slaItem(kind)]; } };
}
/* طلب من منظومة «طلبات الخدمات» (السداد المبكر، والتوحيد القديم) */
function svcRow(o) { var x = o.x, no = x.status === 'cancelled' || x.status === 'rejected', g = o.open ? 'us' : no ? 'no' : x.executed_at ? 'ok' : 'cl', c = [].concat(x.contract_nos || []);
        return row({ id: x.id, org: x.origin, cj: cjSettle(x), no: x.req_no, uid: x.user_id, sub: c.join(' · '), amt: x.amount, c: g, g: g, st: o.stat[0], tone: g === 'ok' ? 'green' : no ? 'slate' : TN[o.stat[1]] || 'saffron', at: x.created_at, up: x.updated_at || x.created_at, who: x.assigned_to ? stf(x.assigned_to) : '', step: no ? -1 : x.executed_at ? 4 : x.status === 'approved' ? 3 : x.status === 'in_review' ? 1 : 0 }); }
function slaItem(k) { return { id: 'sla', t: 'مدة الإنجاز', s: 'المدة المستهدفة لإنهاء الطلب', ic: 'clock', open: function () { return facts('sla', function (S) { var v = ((S.sets.sla[0]() || {}).req || {})[k]; return [['المدة المستهدفة', v ? num(v) + (Number(v) === 1 ? ' يوم عمل' : ' أيام عمل') : 'غير محددة']]; }); } }; }
function discItem(k) { return { id: 'disc', t: 'الخصم والنقاط', s: 'حد الخصم وأسبابه واستبدال النقاط', ic: 'coin', open: function () { return facts('disc', function (S) { var d = S.sets.disc[0]() || {}, p = d.pts || {}; return [['الخصم في هذا العرض', (d.on || {})[k] === false ? 'موقوف' : 'مفعّل'], ['أعلى خصم', num(d.maxPct || 0) + '٪'], ['أسباب الخصم', (d.why || []).join(' · ') || '—'], ['استبدال النقاط', p.on ? 'مفعّل' : 'موقوف']]; }); } }; }
function facts(k, f) { var b = el('div', { class: 'rqx-kv' }, [wait()]), S = A().sysx(); S.ready().then(function () { b.replaceChildren.apply(b, kv(f(S))); }, function () { b.replaceChildren(none('تعذّر تحميل الإعداد', 'alert')); }); return b; }
function kv(L) { return L.filter(Boolean).map(function (x) { return el('div', {}, [el('small', {}, [x[0]]), el('b', {}, [x[1]])]); }); }
function tplItem(k, t) { return { id: 't' + k, t: t, s: 'التصميم والنصوص والبنود', ic: 'doc', wide: true, open: function () { return X().tpl(k); } }; }

var ELG = [['gen', 'التشغيل العام', 'gear'], ['edocs', 'مستندات الأهلية', 'doc'], ['docs', 'المرفقات والمطلوبات', 'clip'], ['clauses', 'بنود الأهلية', 'list'], ['criteria', 'التقييم والتوصية', 'chart'], ['guar', 'الضمانات', 'shield'], ['price', 'التسعير', 'coin'], ['products', 'منتجات الأهلية', 'bag'], ['replies', 'النصوص الجاهزة', 'chat'], ['msgs', 'رسائل الأهلية وقوالب واتساب', 'mail'], ['form', 'نموذج طلب الأهلية', 'edit'], ['perms', 'الصلاحيات', 'lock']];
var SBS = [['mem', 'خصم العضوية', 'star'], ['rsn', 'أسباب الخصم', 'list'], ['exc', 'خصم استثنائي', 'flag'], ['lim', 'الفاتورة والحدود', 'file']];
var PQS = [['البنود والأسعار', 'coin'], ['ردود الفريق', 'chat'], ['أسباب الاعتذار', 'x'], ['قوالب الإرسال', 'send'], ['الرابط', 'send'], ['حقول النموذج', 'edit'], ['الإقرارات', 'check'], ['معاينة صفحات الرابط', 'eye'], ['الترقيم', 'list']];
var ADS = [['الرابط', 'send'], ['الإقرارات', 'shield'], ['واتساب', 'chat'], ['الردود السريعة', 'edit'], ['الحقول', 'list'], ['المعاينة', 'eye']];
/* قسم من صفحة إعدادات قائمة: يُفتح القسم المطلوب وحده */
function secOf(t, i, page, pre) { return { id: 's' + i, t: t[0], ic: t[1], wide: true, cls: 'is-sec', open: function () { var n = X().page(page); until(n, function () { if (pre) pre(n); return clickIn(n, new RegExp('^' + t[0]), '[role=tab]'); }); return n; } }; }

var KIND = {
  elig: { t: 'الأهلية', ic: 'idc', tone: 'teal', steps: ['الاستلام', 'المراجعة', 'العرض', 'الاعتماد', 'رد العميل', 'إجراءات الإدارة', 'التنفيذ'],
    chips: [['us', 'تنتظر إجراءنا'], ['cl', 'عند العميل'], ['ok', 'مكتملة'], ['no', 'مغلقة']],
    load: function (P) { return ldx(P.force, true).then(function () { return X().elig(P.soft).map(function (o) { var x = o.x, B = o.B || {}, g = !o.open ? (o.dead ? 'no' : 'ok') : o.dead ? 'no' : o.fix || o.k === 4 ? 'cl' : 'us'; return row({ id: x.id, no: x.req_no, uid: x.user_id, name: B.name, org: x.origin, ask: B.req, okv: B.elig, cj: cjElig(B), sub: B.prod || B.product || '', c: g, g: g, st: o.lbl, tone: g === 'ok' ? 'green' : g === 'no' ? 'slate' : TN[o.tone] || 'sky', at: x.created_at, up: x.updated_at || x.created_at, who: x.assigned_to ? stf(x.assigned_to) : '', step: o.dead ? -1 : Math.max(0, o.k) }); }); }); },
    open: function (r) { X().eligOpen(r.id); return X().page('cu-elig'); }, off: function () { X().eligOff(); },
    see: '.eg12-hd', nw: { t: 'الأهلية', see: '[class*=egn-]', open: function () { X().eligNew(); return X().page('cu-elig'); }, off: function () { X().eligOff(); } },
    set: function () { return ELG.map(function (g) { return { id: g[0], t: g[1], ic: g[2], wide: true, cls: 'is-sec', open: function () { X().eligSet(g[0]); return X().page('cu-elig'); }, off: function () { X().eligOff(); } }; }).concat(slaItem('elig')); } },
  settle: { t: 'السداد المبكر', ic: 'hand', tone: 'saffron', steps: ['الاستلام', 'المراجعة', 'القرار', 'السداد والإغلاق'],
    chips: [['us', 'تنتظر إجراءنا'], ['cl', 'عند العميل'], ['ok', 'مكتملة'], ['no', 'مغلقة']],
    load: function (P) { return ldx(P.force, true).then(function () { return X().settled(); }).then(function (D) { return X().srs('settle').map(svcRow).concat(D.map(function (q) { return row({ id: 'q' + q.no, crq: q, no: q.no, uid: q.uid, name: q.name, sub: q.ct, amt: q.pd, c: 'ok', g: 'ok', st: 'نُفّذ', tone: 'green', at: q.at || q.done, up: q.done, step: 4 }); })); }); },
    open: function (r) { if (r.crq) { var q = r.crq; return el('div', { class: 'cmx-card rqx-kv' }, kv([['العقد', ltr(q.ct)], ['تاريخ التنفيذ', day(q.done)], ['الدفعات', num(q.n)], ['قيمة الدفعات', sar(q.b)], ['المدفوع', sar(q.pd)], ['الفرق', sar(q.b - q.pd)]])); } X().svc(r.id); return X().page('cu-svc'); }, off: function () { X().svc(''); },
    see: '.sr-full,.sr-full-top,.rqk', nw: { t: 'السداد المبكر', open: function () { var b = el('div', {}), p = function () { b.replaceChildren(X().srNew(p)); }; p.paint = p; p(); return b; } },
    set: function () { return SBS.map(function (g, i) { return { id: g[0], t: g[1], ic: g[2], wide: true, cls: 'is-sec', open: function () { var n = X().page('sys-settle'); until(n, function () { return clickIn(n, new RegExp('^' + g[1]), '[role=tab],.syx-c'); }); return n; } }; }).concat([tplItem('es', 'قالب الفاتورة'), tplItem('ce', 'شهادة تقدير'), slaItem('settle')]); } },
  defer: Object.assign({ t: 'تأجيل دفعة', ic: 'clock', tone: 'violet' }, crq('defer')),
  merge: Object.assign({ t: 'توحيد العقود', ic: 'unite', tone: 'sky' }, crq('merge')),
  store: { t: 'المتجر', ic: 'bag', tone: 'red', steps: ['جديد', 'مؤكَّد', 'قيد التجهيز', 'شُحن', 'في الطريق', 'تم التسليم'], chips: ['new', 'confirmed', 'preparing', 'shipped', 'transit', 'delivered', 'cancel'].map(function (k) { return [k, SO[k][0]]; }),
    load: function () { return X().orders().then(function (L) { return L.filter(function (o) { return o.r.kind !== 'quote' && o.r.status !== 'quote' && o.r.status !== 'offer'; }).map(function (o) { return so(o, false); }); }); }, open: soView,
    set: function () { return [tplItem('si', 'فاتورة المتجر')]; } },
  pq: { t: 'عرض مبدئي', ic: 'coin', tone: 'teal', steps: ['إرسال الرابط', 'تعبئة العميل', 'المراجعة', 'العرض', 'رد العميل'],
    chips: [['sent', 'بانتظار التعبئة'], ['filled', 'بانتظار المراجعة'], ['offered', 'أُرسل العرض'], ['approved', 'وافق العميل'], ['closed', 'مغلقة']],
    load: function () { return api('GET', '/admin/api/pq/list').then(function (j) { P0.pq = j.me || ''; return (j.rows || []).map(function (r) { var s = r.st, no = ['declined', 'noelig', 'expired', 'cancelled'].indexOf(s) >= 0, ok = s === 'approved' || s === 'done';
        var o = row({ id: r.id, no: r.no, uid: null, name: r.name, sub: r.product, amt: r.total, c: no ? 'closed' : ok ? 'approved' : s, g: no ? 'no' : ok ? 'ok' : s === 'filled' ? 'us' : 'cl', st: r.st_t, tone: no ? 'slate' : ok ? 'green' : s === 'filled' ? 'saffron' : 'sky', at: r.at, up: r.responded_at || r.offered_at || r.filled_at || r.at, who: r.assigned_t, step: no ? -1 : { sent: 1, filled: 2, offered: 4 }[s] || 5 }); o.test = myPhone(r.phone); return o; }); }); },
    open: function (r) { var n = X().page('cu-quote'); until(n, function () { if (n.querySelector('.pq-asg,.eg13-act')) return true; clickIn(n, /^قائمة الطلبات/); clickIn(n, /كل الطلبات/, '.egl-kpi'); var a = [].filter.call(n.querySelectorAll('article.egl-row'), function (x) { return x.textContent.indexOf(r.no) >= 0; })[0]; return tap(a); }); return n; }, off: function (h) { clickIn(h, /^قائمة الطلبات/); },
    see: '.eg12-hd', nw: { t: 'عرض مبدئي', see: '.pq-dlg', open: function () { var n = X().page('cu-quote'); until(n, function () { return clickIn(n, /^إرسال رابط عرض سعر/); }); return n; }, off: function (h) { clickIn(h, /^(إلغاء|إغلاق)$/, '.pq-dlg button'); } },
    set: function () { return PQS.map(function (t, i) { var s = secOf(t, i, 'cu-quote', function (n) { if (!n.querySelector('.pq-k7')) clickIn(n, /^الإعدادات$/); }); s.off = function (h) { clickIn(h, /^قائمة الطلبات/); }; return s; }); } },
  eq: { t: 'عروض الأهلية', ic: 'file', tone: 'violet', steps: ['الإعداد', 'الاعتماد', 'رد العميل', 'القبول'],
    chips: [['us', 'تنتظر إجراءنا'], ['cl', 'عند العميل'], ['ok', 'مقبولة'], ['no', 'منتهية أو ملغاة']],
    load: function (P) { return ldx(P.force, true).then(function () { return Promise.all([X().quotes(), A().srs()]); }).then(function (R) { var M = {}, L = []; R[0].forEach(function (o) { var q = o.q, k = q.quote_number || q.request_no || q.id; if (!M[k]) { M[k] = []; L.push(k); } M[k].push(o); });
        return L.map(function (k) { var V = M[k].sort(function (a, b) { return String(b.q.created_at).localeCompare(String(a.q.created_at)); }), live = V.filter(function (o) { return ['cancelled', 'expired', 'rejected', 'declined'].indexOf(o.st) < 0; })[0] || V[0], q = live.q, s = live.st, g = s === 'accepted' ? 'ok' : s === 'issued' || s === 'sent' ? 'cl' : ['draft', 'pending_approval', 'approved'].indexOf(s) >= 0 ? 'us' : 'no', sr = (R[1] || []).filter(function (x) { return x.req_no === k; })[0];
          return row({ id: q.id, sr: sr && sr.id, no: q.quotation_number || k, uid: q.user_id || (sr && sr.user_id), name: q.customer_name, sub: 'الطلب ' + k, vers: V, amt: q.total, c: g, g: g, st: live.lbl[0], tone: g === 'ok' ? 'green' : g === 'no' ? 'slate' : g === 'us' ? 'saffron' : 'sky', at: q.created_at, up: q.updated_at || q.created_at, step: g === 'no' ? -1 : { draft: 0, pending_approval: 1, approved: 2, sent: 2, issued: 2, accepted: 4 }[s] || 0 }); }); }); },
    open: function (r) { var B = []; if (r.vers.length > 1) B.push(el('section', { class: 'cmx-card rqx-vs' }, [el('b', {}, ['الإصدارات']), el('div', {}, r.vers.map(function (v, i) { return el('div', { class: 'rqx-v' }, [pill(num(r.vers.length - i), 'navy'), ltr(v.q.quotation_number || '—'), sar(v.q.total), pill(v.lbl[0], TN[v.lbl[1]] || 'slate'), el('small', {}, [day(v.q.created_at)])]); }))])); if (r.sr) { X().eligOpen(r.sr, 'qt'); B.push(X().page('cu-elig')); } else B.push(none('طلب هذا العرض غير موجود', 'alert')); return B; }, off: function () { X().eligOff(); },
    set: function () { return [tplItem('pq', 'عرض سعر الشركاء'), discItem('pq')]; } },
  sq: { t: 'عروض المتجر', ic: 'bag', tone: 'saffron', steps: ['الطلب', 'الإصدار', 'رد العميل', 'القبول'], chips: [['quote', 'بانتظار الإصدار'], ['offer', 'بانتظار رد العميل'], ['ok', 'مقبولة'], ['cancel', 'ملغاة']],
    load: function () { return X().orders().then(function (L) { return L.filter(function (o) { return o.r.kind === 'quote' || o.r.offer_until || /عرض السعر/.test(JSON.stringify(o.r.log || [])); }).map(function (o) { return so(o, true); }); }); }, open: soView,
    set: function () { return [tplItem('sq', 'عرض سعر المتجر'), tplItem('cq', 'عرض حسب الطلب'), discItem('sq'), slaItem('quote')]; } },
  ads: { t: 'رابط الإعلانات', ic: 'mega', tone: 'red', only: true, set: function () { return ADS.map(function (t, i) { return secOf(t, i, 'cu-quote-ad'); }); } },
  ct: { t: 'العقود', ic: 'sign', tone: 'teal', chips: [['rv', 'تحتاج مراجعة'], ['late', 'متأخرة'], ['def', 'متعثرة'], ['act', 'منتظمة'], ['done', 'مكتملة السداد'], ['ed', 'معدّلة'], ['cnl', 'سجل طلب ملغى']],
    load: function (P) { return ldx(P.force, false).then(function () { var N = { rv: ['تحتاج مراجعة', 'saffron', 'us'], late: ['متأخر', 'saffron', 'cl'], def: ['متعثر', 'red', 'us'], act: ['منتظم', 'sky', 'cl'], done: ['مسدد', 'green', 'ok'], cnl: ['ملغى', 'slate', 'no'] };
        return X().contracts().map(function (x) { var s = N[x.sec] || [x.sec, 'slate', 'cl'], c = x.live, ps = c.payments || []; return row({ id: x.no, no: x.no, uid: x.cid, name: x.name, c: x.sec, c2: x.ed ? 'ed' : '', g: s[2], st: s[0], tone: s[1], amt: x.rem, amtT: 'المتبقي', live: c, ed: x.ed, at: c.created_at || (ps[0] && ps[0].due), up: c.updated_at || c.created_at || (ps[0] && ps[0].due), sub: c.product || '' }); }); }); },
    open: function (r) { var S = X().sched(r.live); return [el('section', { class: 'cmx-card rqx-kv' }, kv([['المتبقي', sar(r.amt)], ['الدفعات', num((r.live.payments || []).length)], ['الحالة', r.st], r.ed ? ['التعديل', 'عُدّل بعد إصداره'] : null])), S.length ? el('section', { class: 'cmx-card rqx-sch t2' }, S) : none('لا جدول سداد لهذا العقد', 'cal')]; },
    set: function () { return [tplItem('pc', 'عقد الشركاء'), tplItem('cs', 'كشف العقد')]; } },
  lt: { t: 'الخطابات', ic: 'mail', tone: 'violet', chips: [['draft', 'مسودات'], ['issued', 'صادرة']],
    load: function () { return A().rpc('tl_list', { p_status: null, p_q: null }).then(function (j) { if (!j || j.ok !== true) throw new Error('تعذّر تحميل الخطابات.'); return (j.rows || []).map(function (x) { var d = x.status === 'draft'; return row({ id: x.id, no: x.no || 'بلا رقم', name: x.subject || 'بلا موضوع', sub: x.to_name, c: x.status, g: d ? 'us' : 'ok', st: d ? 'مسودة' : 'صادر', tone: d ? 'saffron' : 'green', at: x.created_at || x.issued_at, up: x.updated_at || x.issued_at || x.created_at }); }); }); },
    open: function (r) { return X().letter(r.id); }, nw: { t: 'خطاب', open: function () { return X().letter(''); } },
    set: function () { return [{ id: 'ent', t: 'دليل الجهات', s: 'الجهات وألقابها في الخطابات', ic: 'bld', open: function () { var b = el('div', { class: 'rqx-ent' }, [wait()]); A().rpc('tl_ent_list', {}).then(function (j) { var R = (j && j.rows) || []; b.replaceChildren.apply(b, R.length ? R.map(function (x) { return el('div', {}, [el('b', {}, [x.n]), el('small', {}, [[x.t, x.g].filter(Boolean).join(' · ')])]); }) : [none('لا جهات')]); }, function () { b.replaceChildren(none('تعذّر التحميل', 'alert')); }); return b; } }]; } }
};
if (!IC.bld) IC.bld = 'M4 21V6l8-3 8 3v15M4 21h16M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4'; if (!IC.sign) IC.sign = 'M6 3h9l4 4v14H6zM9 16c1.500-3 2.500-3 3 0s1.500 1 3-1M9 9h5';
var P0 = {};
function myPhone(p) { var a = String(p || '').replace(/\D/g, '').slice(-9), b = String((A().me() || {}).phone || '').replace(/\D/g, '').slice(-9); return a.length === 9 && a === b; }

/* ════════ طلبات المتجر وعروضه: صفحة واحدة بأزرار الحالة نفسها في الخادم ════════ */
function goods(v) { return (v.items || []).filter(function (i) { return i && i.sku !== '_x' && i.sku !== '_d'; }).map(function (i) { return { sku: i.sku, t: i.t || i.sku, q: Number(i.q) || 1, sum: Number(i.total) || 0, o: Object.keys(i.o || {}).map(function (k) { return i.o[k]; }).join(' · ') }; }); }
function so(o, q) { var r = o.r, s = r.status, S = SO[s] || [s, 'slate'], ok = q && ['quote', 'offer', 'cancel', 'refund'].indexOf(s) < 0, c = q ? (ok ? 'ok' : s === 'refund' ? 'cancel' : s) : s === 'refund' ? 'cancel' : s, st = ['new', 'confirmed', 'preparing', 'shipped', 'transit', 'delivered'].indexOf(s);
  return row({ id: r.id, no: r.order_no, uid: r.user_id, cj: q ? null : [['إرسال الطلب', r.created_at], ['سداد المبلغ', r.paid_at || (r.pay_status === 'paid' ? r.updated_at : null)]], name: o.name, so: o, q: q, sub: goods(r).map(function (l) { return l.t; }).slice(0, 2).join(' · '), amt: o.total || r.total, c: c, g: c === 'cancel' ? 'no' : ok || s === 'delivered' ? 'ok' : s === 'offer' || (s === 'new' && r.pay_status === 'unpaid') ? 'cl' : 'us', st: ok ? 'مقبول' : S[0], tone: ok ? 'green' : S[1], at: r.created_at, up: r.updated_at, step: c === 'cancel' ? -1 : q ? { quote: 1, offer: 2 }[s] || 4 : s === 'delivered' ? 6 : st }); }
/* ما وصل العميل بعد إجراء المتجر (ordermsg.js) */
function sentT(m) { if (!m) return ''; if (m.none) return '. لا رسالة للعميل في هذه الخطوة'; var T = { whatsapp: 'واتساب', email: 'البريد', push: 'إشعار الجوال', inbox: 'حسابه' }, K = Object.keys(T), ok = K.filter(function (k) { return m.ch && m.ch[k] && m.ch[k].ok; }), no = K.filter(function (k) { return ok.indexOf(k) < 0; }), j = function (L) { return L.map(function (k) { return T[k]; }).join('، '); }; return ok.length ? '. أُرسلت للعميل عبر: ' + j(ok) + (no.length ? '. لم تُرسل عبر: ' + j(no) : '') : '. لم تُرسل للعميل رسالة'; }
function soView(r, P, raw) {
  var o = r.so, v = o.r, dg = v.recv === 'digital', F = P.f = P.f && P.f.id === r.id ? P.f : { id: r.id, prices: {}, until: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10) };
  var NX = { new: ['confirm', 'تأكيد الطلب', 'check'], confirmed: ['prepare', 'بدء التجهيز', 'box'], preparing: dg ? ['deliver', 'تأكيد التسليم', 'check'] : ['ship', 'تسجيل الشحن', 'send'], shipped: ['transit', 'في الطريق', 'send'], transit: ['deliver', 'تأكيد التسليم', 'check'] }[v.status], open = ['new', 'confirmed', 'quote', 'offer'].indexOf(v.status) >= 0;
  var go = function (act, body) { P.busy = true; paint(P); A().post('/admin/api/store/orders/' + encodeURIComponent(v.id) + '/' + act, body || {}).then(function (j) { P.busy = false; if (!j || !j.ok) throw new Error((j && j.message) || 'تعذّر تنفيذ الإجراء.'); P.act = ''; toast('تم', 'حُدّث الطلب ' + r.no + sentT(j.msg), 'green'); refresh(P); }).catch(function (e) { P.busy = false; paint(P); toast('لم يُنفَّذ', e.message, 'red'); }); };
  var inp = function (k, t, a) { var i = el('input', Object.assign({ class: 'cmx-in', value: F[k] || '', 'aria-label': t, oninput: function () { F[k] = i.value; } }, a || {})); return el('label', { class: 'cmx-fld' }, [el('span', {}, [t]), i]); };
  var lines = goods(v), xtra = (v.items || []).filter(function (i) { return i && (i.sku === '_x' || i.sku === '_d'); }), K = A().kit(), dp = function (k, t) { return el('div', { class: 'cmx-fld' }, [el('span', {}, [t]), el('div', { class: 't2 cmx-dp' }, [K.datePick({ value: F[k] || '', min: new Date().toISOString().slice(0, 10), title: t, onChange: function (d) { F[k] = d || ''; } })])]); };
  var form = P.act === 'ship' ? el('div', { class: 'rqx-fm' }, [inp('carrier', 'شركة الشحن'), inp('tracking', 'رقم التتبع', { dir: 'ltr' }), dp('eta', 'موعد الوصول المتوقع'), btn('حفظ الشحن', { cls: 'pri', ic: 'check', disabled: P.busy, on: function () { go('ship', { carrier: F.carrier || '', tracking: String(F.tracking || '').trim(), eta: F.eta || '' }); } })])
    : P.act === 'cancel' ? el('div', { class: 'rqx-fm' }, [inp('reason', 'سبب الإلغاء'), btn('تأكيد الإلغاء', { cls: 'red', disabled: P.busy, on: function () { if (String(F.reason || '').trim().length < 4) { toast('اكتب سبب الإلغاء', '', 'saffron'); return; } go('cancel', { reason: F.reason.trim() }); } })])
    : v.status === 'quote' ? el('div', { class: 'rqx-fm' }, lines.map(function (l) { var i = el('input', { class: 'cmx-in', dir: 'ltr', inputmode: 'decimal', value: F.prices[l.sku] || '', 'aria-label': 'سعر ' + l.t, oninput: function () { F.prices[l.sku] = i.value; } }); return el('label', { class: 'cmx-fld' }, [el('span', {}, ['سعر الوحدة — ' + l.t]), i]); }).concat([dp('until', 'صالح حتى'), btn('إصدار العرض', { cls: 'pri', ic: 'send', disabled: P.busy, on: function () { var p = {}, bad = false; lines.forEach(function (l) { p[l.sku] = Number(String(F.prices[l.sku] || '').replace(/,/g, '')); if (!(p[l.sku] > 0)) bad = true; }); if (bad) { toast('أكمل أسعار المنتجات', '', 'saffron'); return; } if (!/^\d{4}-\d{2}-\d{2}$/.test(F.until) || F.until < new Date().toISOString().slice(0, 10)) { toast('راجع تاريخ الصلاحية', 'التاريخ ماضٍ أو غير صحيح.', 'saffron'); return; } go('offer', { prices: p, until: F.until, extras: [], disc: 0, disc_label: '' }); } })])) : null;
  var act = [NX ? btn(NX[1], { cls: 'pri', ic: NX[2], disabled: P.busy, on: function () { if (NX[0] === 'ship') { P.act = P.act === 'ship' ? '' : 'ship'; paint(P); } else go(NX[0]); } }) : null, open ? btn('إلغاء الطلب', { cls: 'redl', disabled: P.busy, on: function () { P.act = P.act === 'cancel' ? '' : 'cancel'; paint(P); } }) : null].filter(Boolean), s = v.ship || {};
  if (raw) return { v: v, o: o, lines: lines, xtra: xtra, form: form, main: NX ? act[0] : null, cancel: open ? function () { act[act.length - 1].click(); } : null };
  return [act.length || form ? el('section', { class: 'cmx-card rqx-act' }, [act.length ? el('div', { class: 'cmx-row' }, act) : null, form]) : null,
    el('section', { class: 'cmx-card rqx-kv' }, kv([['السداد', { paid: 'مدفوع', unpaid: 'غير مدفوع', refunded: 'مسترد' }[v.pay_status] || '—'], ['الاستلام', o.recv || '—'], ['الإجمالي', o.total || v.total ? sar(o.total || v.total) : 'لم يُسعَّر'], v.offer_until ? ['صالح حتى', day(v.offer_until)] : null, s.carrier ? ['شركة الشحن', s.carrier] : null, s.tracking ? ['رقم التتبع', ltr(s.tracking)] : null, v.reason ? ['سبب الإلغاء', v.reason] : null])),
    el('section', { class: 'cmx-card rqx-vs' }, [el('b', {}, ['المنتجات']), el('div', {}, lines.map(function (l) { return el('div', { class: 'rqx-v' }, [el('b', {}, [l.t]), pill('الكمية ' + num(l.q), 'slate'), l.sum ? sar(l.sum) : pill('يُسعَّر', 'saffron'), l.o ? el('small', {}, [l.o]) : null]); }).concat(xtra.map(function (i) { return el('div', { class: 'rqx-v' }, [el('b', {}, [i.t || (i.sku === '_d' ? 'الخصم' : 'بند')]), sar(i.total)]); })))]),
    (v.log || []).length ? el('section', { class: 'cmx-card rqx-vs' }, [el('b', {}, ['السجل']), el('div', {}, v.log.slice().reverse().map(function (g) { return el('div', { class: 'rqx-v' }, [el('b', {}, [String(g.t || g[1] || g.msg || g.act || '')]), el('small', {}, [day(g.at || g[0])])]); }))]) : null];
}

/* ════════ حماية فترة التجربة ════════
 * GUARD.why — سبب المنع حين تكون الشاشة المفتوحة للاطلاع. طبقتان: لا نقر ولا كتابة داخل المحرّك إلا للتنقل، ولا طلب حفظ يخرج من المتصفح. */
var NAVOK = '[role=tab],summary,.eg13-st,.eg13-tool,.eg10-seg button,.stx-h,.syx-c,.cmx-ac-h,.t2-sec-h,.cr-link,.rqx-ok,[data-go],[data-int] *,[data-int]';
var TXTOK = /^(معاينة|تنزيل|السجل|التفاصيل|إغلاق|نسخ|ملف العميل|السابق|التالي)/;
function deny(e) { if (e) { e.preventDefault(); e.stopImmediatePropagation(); } if (Date.now() - GUARD.at > 1500) { GUARD.at = Date.now(); toast('للاطلاع فقط', GUARD.why, 'saffron'); } }
function guard(box) {
  ['click', 'change', 'input', 'beforeinput', 'submit', 'drop', 'paste', 'mousedown', 'keydown'].forEach(function (ev) { box.addEventListener(ev, function (e) {
    if (!GUARD.why || GUARD.own) return; var t = e.target, act = t.closest && t.closest('button,a,input,select,textarea,label,[contenteditable=true],[role=button],[role=switch]');
    if (t.closest && t.closest('[data-draft]') && !t.closest('[data-send]')) return; /* كتابة الرسالة ومعاينتها محلية لا تحفظ شيئًا؛ الإرسال وحده ممنوع (والخادم ممنوع بالحارس أدناه) */
    if (ev === 'keydown') { if (!t.closest('input,select,textarea,[contenteditable=true]') || e.key === 'Tab') return; return deny(e); }
    if (t.closest('[data-int],.t2-cb-pop')) return; if (ev === 'mousedown') { if (t.closest('select')) deny(e); return; }
    if (ev === 'click') { if (!act || t.closest(NAVOK)) return; if (act.matches('button,a,[role=button]') && TXTOK.test((act.textContent || '').trim())) return; return deny(e); }
    if (t.closest('[data-int]')) return; deny(e); }, true); });
}
/* الأصل المنع: كل نداء خادم يخص هذه الأقسام يُمنع ما لم يكن في قائمة القراءة (تُحقِّق منها في القاعدة) */
var WR = /\/admin\/api\/(crq|crq-[a-z]+|sr-msg|pq|pqa|store|fees|banks|msg|elig|settle|contracts|contract-files|bonds|quotations|service-requests|send-center|reminders|clauses|notify|cjob|btr|payouts|pay)(\/|\?|$)/, RD = /(preview|sample|\/doc-html$)/;
var WF = /\/rpc\/((?:admin_)?(?:sr|elig|settle|quotations?|contracts?|payment|msg|job|tl|doc_template|sla|pq|crq|bond|guar|product|platform_settings)_[a-z0-9_]+)$/;
var READ = ' admin_contract_admin_state admin_contracts_paid_open admin_contracts_pending_admin admin_elig_board admin_elig_guar admin_elig_hub admin_elig_notes admin_elig_ob_cfg admin_elig_quote_get admin_elig_quote_preview admin_elig_quote_ready admin_elig_quotes admin_elig_replies admin_elig_sign_log admin_elig_stage_list admin_elig_texts admin_job_data admin_job_rules admin_msg_list admin_msg_stage_templates admin_pq_asg_board admin_quotation_detail admin_quotations_list admin_settle_calc admin_settle_ctx admin_settle_draft_get admin_settle_sign admin_sr_asg_board admin_sr_flow admin_sr_msgs admin_sr_staff contract_readiness contract_readiness_for contract_signature_gate contract_signature_package doc_template_versions_list elig_doc_merge elig_doc_norm elig_eq_tpl elig_msg_map elig_policy_get elig_products_list elig_quote_valid_days elig_ui job_doc_meta pq_asg_open quotation_next_statuses settle_ben_until settle_quote_tpl tl_client_search tl_ent_list tl_get tl_list tl_ok platform_settings_list platform_settings_get ';
/* إجراءات داخلية على المعاملة لا تصل العميل: الإسناد وإعادة الفتح — متاحة للمشرف العام على كل طلب */
var INT = /\/rpc\/(admin_sr_task_assign|admin_sr_task_step|admin_sr_asg_decide|admin_contract_admin_reopen)$/;
function writes(p) { if (INT.test(p)) return false; if (WR.test(p)) return !RD.test(p); var m = p.match(WF); return !!m && READ.indexOf(' ' + m[1] + ' ') < 0; }
var UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
(function () { if (!TRIAL || window.fetch.__rqx) return; var f0 = window.fetch, f = function (u, o) {
  if (GUARD.why || GUARD.nw) try { var m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), p = String((u && u.url) || u).replace(/[?#].*$/, '').replace(/^https?:\/\/[^/]+/, ''), b = o && typeof o.body === 'string' ? o.body : '';
    if (m !== 'GET' && m !== 'HEAD' && writes(p)) {
      var ok = !GUARD.why && (GUARD.nw === 'letter' ? !/tl_(issue|ent_)/.test(p) : (b.match(UUID) || []).some(isTest) || (GUARD.nw === 'pq' && (b.match(/\d[\d\s+]{7,}/g) || []).some(myPhone)));
      if (!ok) { var why = GUARD.why || (GUARD.nw === 'letter' ? 'إصدار الخطاب برقم رسمي يُتاح بعد اعتماد القسم.' : 'الإنشاء في فترة التجربة لحسابات التجربة وحدها.'); if (GUARD.nw) { GUARD.at = 0; GUARD.why = why; deny(); GUARD.why = ''; } return Promise.resolve(new Response(JSON.stringify({ ok: false, error: 'trial', message: why }), { status: 403, headers: { 'Content-Type': 'application/json' } })); } } } catch (e) { void e; }
  return f0.apply(this, arguments); }; f.__rqx = 1; window.fetch = f; })();

/* ════════ الأقسام الأربعة ════════ */
var PAGES = [
  { map: true, key: 'cu-rq', t: 'الطلبات', g: ['clipboard-text', 'violet'], kinds: ['elig', 'settle', 'defer', 'merge', 'store'], nw: 'طلب جديد' },
  { key: 'cu-rq-qt', t: 'العروض والأسعار', g: ['currency-circle-dollar', 'teal'], kinds: ['pq', 'eq', 'sq', 'ads'], nw: 'عرض جديد' },
  { key: 'cu-rq-ct', t: 'العقود', g: ['handshake', 'saffron'], kinds: ['ct'] },
  { key: 'cu-rq-lt', t: 'الخطابات الرسمية', g: ['envelope-simple', 'navy'], kinds: ['lt'], nw: 'خطاب جديد' }
];
var TOP = { us: ['bell', 'saffron', 'تنتظر إجراءنا'], cl: ['user', 'sky', 'عند العميل'], ok: ['check', 'green', 'مكتملة'], no: ['x', 'slate', 'مغلقة'] };
var TOPX = { 'cu-rq-ct': { us: 'تحتاج متابعة', cl: 'جارية السداد', ok: 'مسددة', no: 'ملغاة' }, 'cu-rq-lt': { us: 'مسودات', ok: 'صادرة' } };
PAGES.forEach(function (P) { P.R = el('div', { class: 'cmx syx rqx', dir: 'rtl' }); P.k = P.kinds[0]; P.rows = {}; P.err = {}; P.v = 'list'; P.L = {}; P.soft = function () { clearTimeout(P.tm); P.tm = setTimeout(function () { if (P.R.isConnected && P.rows.elig) loadK(P, 'elig'); }, 200); }; });
function ls(P) { return P.L[P.k] || (P.L[P.k] = { q: '', f: 'all', g: '', s: 'new', z: '10', p: 1 }); }
/* صفة الحساب (موظف/عميل/شريك) واحدة لكل أجهزته في القاعدة: إن فُتح بصفة أخرى أعادت القاعدة طلباته هو وحده بلا خطأ.
 * لذلك تُفحص الصفة قبل القراءة وبعدها، والقراءة الناقصة لا تحلّ محل القائمة الكاملة، وتُعاد وحدها حين يعود لصفة الموظف. */
var ROLE = { bad: false }, LDP = {}, ROLET = 'تعذّر التحقق من صلاحيتك الآن';
function roleOk() { return A().rpc('active_role', {}).then(function (r) { ROLE.bad = r === null || (typeof r === 'string' && r !== 'staff'); }, function () { }).then(function () { if (ROLE.bad) throw new Error(ROLET); }); }
function ldx(force, sr) { var q = (force ? 1 : 0) + ':' + (sr ? 1 : 0); return LDP[q] || (LDP[q] = X().load(force, sr).then(function (x) { LDP[q] = null; return x; }, function (e) { LDP[q] = null; throw e; })); }
function loadK(P, k, force) { var K = KIND[k]; if (K.only || P['ld' + k]) return; P['ld' + k] = true;
  roleOk().then(testIds).then(function () { return K.load({ force: !!force, soft: P.soft }); }).then(function (L) { return roleOk().then(function () { return L; }); }).then(function (L) { P.rows[k] = L; P['at' + k] = Date.now(); P.err[k] = ''; if (P.cur && P.k === k) P.cur = L.filter(function (r) { return r.id === P.cur.id; })[0] || P.cur; }, function (e) { P.err[k] = (e && e.message) || 'تعذّر التحميل.'; }).then(function () { P['ld' + k] = false; if (P.R.isConnected) paint(P, true); }); }
function loadAll(P) { P.kinds.forEach(function (k) { if (!P.rows[k] || Date.now() - (P['at' + k] || 0) > 60000) loadK(P, k, !!P.rows[k]); }); }
function refresh(P) { loadK(P, P.k, true); }

/* مغادرة الطلب أو الإعداد: يعود المحرّك القائم إلى قائمته، فيفتح قسم «الطلبات والعقود» كما كان */
function leave(P) { if (P.off && P.box) { try { P.off(P.box); } catch (e) { void e; } } P.off = null; if (P.mo) { P.mo.disconnect(); P.mo = null; } P.box = null; P.boxK = ''; P.pgk = ''; GUARD.why = ''; GUARD.nw = ''; P.act = ''; }
function to(P, v, x) { var go = function () { leave(P); P.v = v; P.si = 0; P.cur = v === 'item' ? x : null; P.nk = v === 'new' ? x || '' : ''; P.hit = null; paint(P); top(P); }; if (P.v === 'set' && window.__setx) window.__setx.leave(go); else go(); }
function top(P) { requestAnimationFrame(function () { if (P.map) { var u = P.R.querySelector('.rqt'); if (u) { var z = u.getBoundingClientRect().top - 86; if (z < -10) window.scrollBy({ top: z }); } return; }
  var t = P.R.querySelector('.rqx-tabs') || P.R.querySelector('.rqx-b'); if (!t) return; var y = t.getBoundingClientRect().top - 86; if (y < -10) window.scrollBy({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); }

/* إطار المحرّك: يُبنى مرة لكل عنصر ولا يُعاد رسمه مع القائمة */
function host(P, key, cls, make, off, why, seen) { /* seen — علامة أن الصفحة المطلوبة ظاهرة؛ إن اختفت بعد ظهورها (اكتمل الإنشاء أو أُغلق الطلب) تعود القائمة */
  if (P.box && P.boxK === key) return P.box; leave(P); GUARD.why = why || ''; P.boxK = key; P.off = off;
  var b = P.box = el('div', { class: 'rqx-eng ' + cls }), L; guard(b); b.addEventListener('click', function () { if (GUARD.why) return; clearTimeout(P.rf); P.rf = setTimeout(function () { if (P.box === b && b.isConnected) loadK(P, P.k, true); }, 3000); });
  try { L = make(); } catch (e) { try { console.error('[rqx]', e); } catch (x) { void x; } L = none('تعذّر فتح هذه الصفحة — حدّث الصفحة وأعد المحاولة', 'alert'); }
  [].concat(L).filter(Boolean).forEach(function (n) { b.appendChild(n); });
  if (seen) { var was = false; P.mo = new MutationObserver(function () { var on = !!b.querySelector(seen); if (on) { was = true; return; } if (was && P.box === b && b.isConnected && b.childElementCount && b.textContent.trim()) { was = false; to(P, 'list'); refresh(P); } }); P.mo.observe(b, { childList: true, subtree: true }); }
  return b;
}

/* ── الرسم ── */
function hero(P) { var n = { us: 0, cl: 0, ok: 0, no: 0 }, S = ls(P), wt = P.kinds.some(function (k) { return !KIND[k].only && !P.rows[k] && !P.err[k]; }), T = TOPX[P.key] || {}; P.kinds.forEach(function (k) { (P.rows[k] || []).forEach(function (r) { n[r.g]++; }); });
  var keys = P.key === 'cu-rq-lt' ? ['us', 'ok'] : ['us', 'cl', 'ok', 'no'];
  return el('section', { class: 'cmx-hero', 'aria-label': 'ملخص ' + P.t }, [el('div', { class: 'cmx-hero-g' + (keys.length === 2 ? ' is-2' : '') }, keys.map(function (g) { var on = P.v === 'list' && S.g === g; return el('button', { type: 'button', class: 'cmx-hc' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { var has = function (k) { return (P.rows[k] || []).some(function (r) { return r.g === g; }); }; if (!on && !has(P.k)) { var k = P.kinds.filter(has)[0]; if (k) P.k = k; } var s = ls(P); s.g = on ? '' : g; s.f = 'all'; s.p = 1; to(P, 'list'); } }, [tile(TOP[g][0], TOP[g][1], 44, true), el('span', {}, [el('b', {}, [wt ? '…' : num(n[g])]), el('small', {}, [T[g] || TOP[g][2]])])]); }))]); }
function tabs(P) { if (P.kinds.length < 2) return null; return el('div', { class: 'cmx-tabs syx-tabs rqx-tabs is-' + P.kinds.length, role: 'tablist', 'aria-label': 'أنواع ' + P.t, style: '--n:' + P.kinds.length }, P.kinds.map(function (k) { var K = KIND[k], on = P.k === k; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: 'cmx-tab' + (on ? ' is-on' : ''), 'data-live-ok': '', onclick: function () { if (on && P.v === 'list') return; var go = function () { leave(P); P.k = k; P.v = 'list'; P.cur = null; P.hit = null; if (P.err[k]) loadK(P, k); paint(P); }; if (P.v === 'set' && window.__setx) window.__setx.leave(go); else go(); } }, [tile(K.ic, K.tone, 34), el('span', { class: 'syx-tt' }, [K.t])]); })); }
function steps(K, r) { if (!K.steps || r.step === undefined || r.step === null) return null; return el('ol', { class: 'rqx-st' + (r.step < 0 ? ' is-off' : ''), 'aria-label': r.step < 0 ? 'الطلب مغلق' : 'المرحلة ' + (K.steps[Math.min(r.step, K.steps.length - 1)]) }, K.steps.map(function (t, i) { return el('li', { class: i < r.step ? 'is-done' : i === r.step ? 'is-cur' : '' }, [el('i', { 'aria-hidden': 'true' }), el('span', {}, [t])]); })); }
function line(P, K, r) { return el('button', { type: 'button', class: 'rqx-r', 'data-live-ok': '', onclick: function () { to(P, 'item', r); } }, [
  el('span', { class: 'rqx-av is-' + r.tone, 'aria-hidden': 'true' }, [String(r.name).trim().charAt(0) || '؟']),
  el('span', { class: 'rqx-id' }, [el('b', {}, [r.name]), el('small', {}, [ltr(r.no), r.sub ? el('span', {}, [r.sub]) : null])]),
  el('span', { class: 'rqx-md' }, [steps(K, r)]),
  el('span', { class: 'rqx-am' }, [Number(r.amt) ? [r.amtT ? el('small', {}, [r.amtT]) : null, sar(r.amt)] : null]),
  el('span', { class: 'rqx-en' }, [el('span', { class: 'cmx-row' }, [r.vers && r.vers.length > 1 ? pill(num(r.vers.length) + ' إصدارات', 'navy') : null, r.ed ? pill('معدّل', 'sky') : null, pill(r.st, r.tone)]), el('small', {}, [(r.who ? r.who + ' · ' : '') + (r.up ? rel(r.up) : '')])]), ic('left', 18, 2.4)]); }
function list(P) {
  var K = KIND[P.k], S = ls(P), rows = P.rows[P.k];
  if (P.err[P.k] && !rows) return [el('div', { class: 'cmx-card syx-no' }, [tile('alert', 'red', 48, true), el('b', {}, [P.err[P.k]]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { P.err[P.k] = ''; loadK(P, P.k); paint(P); } })])];
  if (!rows) return [bar(P, K), wait()];
  var q = norm(S.q), fit = function (r, f) { return f === 'all' || r.c === f || r.c2 === f; };
  var B = rows.filter(function (r) { return (!S.g || r.g === S.g) && (!q || q.split(' ').every(function (w) { return norm(r.name + ' ' + r.no + ' ' + (r.sub || '') + ' ' + (r.vers || []).map(function (v) { return v.q.quotation_number; }).join(' ')).indexOf(w) >= 0; })); }), L = B.filter(function (r) { return fit(r, S.f); });
  L.sort({ new: function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); }, up: function (a, b) { return String(b.up || '').localeCompare(String(a.up || '')); }, old: function (a, b) { return String(a.at || '').localeCompare(String(b.at || '')); }, amt: function (a, b) { return (Number(b.amt) || 0) - (Number(a.amt) || 0); }, name: function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); } }[S.s]);
  var all = S.z === 'all', per = all ? L.length || 1 : Number(S.z), N = Math.max(1, Math.ceil(L.length / per)), p = S.p = Math.min(S.p, N), set = function (k, v) { S[k] = v; if (k !== 'p') S.p = 1; paint(P); };
  var chips = el('div', { class: 'rqx-ch', role: 'group', 'aria-label': 'الحالة' }, [['all', 'الكل']].concat(K.chips).map(function (c) { var n = B.filter(function (r) { return fit(r, c[0]); }).length, on = S.f === c[0]; if (!n && !on && c[0] !== 'all' && K === KIND.ct) return null; return el('button', { type: 'button', class: (on ? 'is-on' : '') + (n ? '' : ' is-0'), 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { set('f', c[0]); } }, [c[1], el('b', {}, [num(n)])]); }));
  return [bar(P, K), chips, S.g ? el('div', { class: 'cmx-row' }, [btn('المعروض: ' + ((TOPX[P.key] || {})[S.g] || TOP[S.g][2]) + ' — عرض الكل', { cls: 'sm', ic: 'x', on: function () { set('g', ''); } })]) : null,
    L.length ? el('div', { class: 'cmx-card rqx-l' }, L.slice((p - 1) * per, p * per).map(function (r) { return line(P, K, r); })) : none(rows.length ? 'لا نتائج بهذا الاختيار' : 'لا يوجد شيء بعد', rows.length ? 'search' : K.ic),
    L.length ? el('div', { class: 'cmx-pg stx-pg' }, [el('div', { class: 'ptx-sz' }, [sel(S.z, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'الكل']], function (v) { set('z', v); }, 'عدد الصفوف')]), el('div', { class: 'cmx-row' }, [btn('السابق', { disabled: p <= 1, on: function () { set('p', p - 1); } }), el('span', {}, [num(p) + ' من ' + num(N)]), btn('التالي', { disabled: p >= N, on: function () { set('p', p + 1); } })])]) : null];
}
function bar(P, K) { var S = ls(P), i = el('input', { type: 'search', value: S.q, placeholder: 'ابحث بالاسم أو الرقم', 'aria-label': 'بحث', 'data-fk': P.key + ':q', oninput: function (e) { S.q = e.target.value; S.p = 1; clearTimeout(P.qt); P.qt = setTimeout(function () { paint(P); }, 180); } });
  return el('div', { class: 'rqx-bar' }, [el('div', { class: 'cmx-q' }, [ic('search', 18), i]), sel(S.s, [['new', 'الأحدث أولًا'], ['up', 'آخر تحديث'], ['old', 'الأقدم أولًا'], ['amt', 'الأعلى مبلغًا'], ['name', 'حسب الاسم']], function (v) { S.s = v; S.p = 1; paint(P); }, 'الترتيب'), btn('', { cls: 'ic', ic: 'refresh', aria: 'تحديث', disabled: !!P['ld' + P.k], on: function () { loadK(P, P.k, true); paint(P); } }),
    btn('إعدادات ' + K.t, { ic: 'gear', on: function () { to(P, 'set'); } }), P.nw && (K.nw || P.key === 'cu-rq') ? btn(P.nw, { cls: 'pri', ic: 'plus', on: function () { to(P, 'new', K.nw ? P.k : ''); } }) : null]); }
function headBar(P, t, sub, right) { return el('header', { class: 'cmx-card rqx-h' }, [btn('', { cls: 'ic', ic: 'right', aria: 'رجوع إلى القائمة', on: function () { to(P, 'list'); refresh(P); } }), el('div', { class: 'rqx-ht' }, [el('h2', {}, [t]), sub ? el('small', {}, sub) : null]), right ? el('div', { class: 'cmx-row' }, right) : null]); }
function item(P) { var r = P.cur, K = KIND[P.k], lt = P.k === 'lt', free = !TRIAL || r.test;
  var h = headBar(P, r.name, [ltr(r.no), r.sub ? ' · ' : null, r.sub ? el('bdi', {}, [r.sub]) : null, ' · ', el('bdi', {}, [day(r.at)])], [free ? (TRIAL ? pill('حساب تجربة', 'teal') : null) : pill('للاطلاع فقط', 'slate'), pill(r.st, r.tone), r.uid ? btn('ملف العميل', { cls: 'sm', ic: 'user', on: function () { A().clientFile(r.uid); } }) : null]); var st = P.k === 'elig' || P.k === 'eq' ? null : steps(K, r); /* الأهلية: مسارها داخل الطلب نفسه وهو تنقّله */ if (st) h.appendChild(st);
  var why = free ? '' : lt ? 'الخطابات المحفوظة للاطلاع هنا في فترة التجربة، وتُعدَّل من القسم الحالي.' : 'هذا طلب عميل حقيقي. الإجراء عليه في فترة التجربة من قسم «الطلبات والعقود».';
  if (P.k === 'store' || P.k === 'sq') { GUARD.why = why; var b = el('div', { class: 'rqx-eng is-so' }, soView(r, P).filter(Boolean)); guard(b); return [h, b]; }
  P.pgk2 = { elig: 'cu-elig', eq: 'cu-elig', settle: r.crq ? '' : 'cu-svc', merge: r.svc ? 'cu-svc' : '' }[P.k] || ''; var hb = host(P, 'i:' + P.k + ':' + r.id, 'is-item is-' + P.k + (P.pgk2 === 'cu-svc' ? ' is-svc' : ''), function () { return K.open(r, P); }, K.off, why, P.pgk2 === 'cu-svc' ? '.sr-full,.sr-full-top,.rqk' : K.see); P.pgk = P.pgk2; return [h, hb]; }
function create(P) {
  if (!P.nk) return [headBar(P, 'طلب جديد', ['اختر نوع الطلب']), el('div', { class: 'syx-g' }, P.kinds.filter(function (k) { return KIND[k].nw; }).map(function (k) { var K = KIND[k]; return el('button', { type: 'button', class: 'cmx-rc syx-c', 'data-live-ok': '', onclick: function () { P.k = k; to(P, 'new', k); } }, [tile(K.ic, K.tone, 48, true), el('span', { class: 'cmx-nm' }, [el('b', {}, [K.t])]), ic('left', 18, 2.4)]); }))];
  var K = KIND[P.nk], b = host(P, 'n:' + P.nk, 'is-new is-' + P.nk, K.nw.open, K.nw.off, '', K.nw.see); GUARD.nw = !TRIAL ? '' : P.nk === 'lt' ? 'letter' : P.nk === 'pq' ? 'pq' : 'sr';
  if (P.nk === 'elig' && TRIAL && !b.__sel) { b.__sel = 1; b.addEventListener('click', function (e) { var x = e.target.closest('button'), s = x && !/تغيير|رجوع|إلغاء|اختيار/.test(x.textContent) && X().eligSel(); if (s && !isTest(String(s))) { GUARD.why = 'الإنشاء في فترة التجربة لحسابات التجربة وحدها.'; deny(e); GUARD.why = ''; } }, true); }
  return [headBar(P, P.nk === 'lt' ? 'خطاب جديد' : P.nk === 'pq' ? 'عرض جديد' : 'طلب جديد', P.nk === 'lt' ? null : [K.t], TRIAL && P.nk !== 'lt' ? [pill('لحسابات التجربة فقط', 'teal')] : null), b]; }
function settings(P) {
  var K = KIND[P.k], why = TRIAL ? 'الإعدادات للاطلاع في فترة التجربة حتى لا يتأثر القسم الحالي.' : '', I = K.set(P).filter(Boolean).map(function (i) { return Object.assign({}, i, { st: 'on', open: i.open && function () { return [host(P, 's:' + P.k + ':' + i.id, 'is-set ' + (i.cls || ''), i.open, i.off, why)]; } }); });
  var Z = window.__setx.state, zk = 'rqx:' + P.k; if (!Z[zk]) Z[zk] = { q: '', f: 'all', s: 'def', open: {}, pg: {}, size: { 'a|': 'all' } }; /* كل إعدادات النوع ظاهرة بلا صفحات */
  var C = window.__setx.center({ key: 'rqx:' + P.k, groups: [{ k: 'a', t: K.t, d: '', ic: 'gear-six', col: 'k-teal', items: I.map(function (i) { return Object.assign(i, { node: tile(i.ic || 'gear', K.tone, 36) }); }) }], cur: 'a', hit: P.hit, dirty: '.rqx-none', go: function () { }, close: function (q) { leave(P); P.hit = null; if (!q) paint(P); }, openIt: function (g, h) { leave(P); P.hit = h; paint(P); } });
  return [K.only ? null : headBar(P, 'إعدادات ' + K.t, null, TRIAL ? [pill('للاطلاع فقط', 'slate')] : null), K.only && TRIAL ? el('div', { class: 'cmx-row' }, [pill('إعدادات للاطلاع فقط', 'slate')]) : null, C]; }
function paint(P, bg) {
  if (!X() || !X().sup()) { P.R.replaceChildren(none('هذا القسم في فترة التجربة', 'lock')); return; }
  var keepBox = bg && P.v !== 'list' && P.box; if (P.map) { paintMap(P, keepBox); return; }
  if (keepBox) { var h0 = P.R.querySelector('.cmx-hero'); if (h0) h0.replaceWith(hero(P)); return; } /* وصول البيانات لا يعيد رسم طلب أو إعداد مفتوح */
  if (KIND[P.k].only && P.v === 'list') P.v = 'set'; else if (!KIND[P.k].only && P.v === 'item' && !P.cur) P.v = 'list';
  var y = window.scrollY, B = P.v === 'item' ? item(P) : P.v === 'new' ? create(P) : P.v === 'set' ? settings(P) : list(P);
  U.keep(function () { P.R.replaceChildren.apply(P.R, [hero(P), tabs(P), el('div', { class: 'cmx-body rqx-b is-' + P.v }, B.filter(Boolean))].filter(Boolean)); }); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
}

/* ════════ «الطلبات» (تصحيح المشرف العام 2026-12-23) ════════
 * فوق: شريط الأنواع وحده. تحته مساحة واحدة: القائمة بتصفيتها، أو الطلب، أو الإعدادات، أو الإنشاء.
 * المسار داخل الطلب لا فوق الصفحة، وهو مسار المحرّك نفسه بحالته ونتائجه، وكذلك الشرائح والتبويبات والمحتوى: لا يُعاد بناؤها ولا يُحذف منها. */
IC.unite = 'M8 3h8v18H8zM1.500 12h4M3.500 9.500 6 12l-2.500 2.500M22.500 12h-4M20.500 9.500 18 12l2.500 2.500M10.700 8h2.600M10.700 12h2.600M10.700 16h2.600';
IC.truck = IC.truck || 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'; IC.home = IC.home || 'M4 11l8-7 8 7v9h-5v-6H9v6H4z';
var CRS = ['الطلب', 'قرار الفريق', 'موافقة العميل', 'التوقيع', 'التنفيذ'];
var LN = { /* لون النوع · مراحله · مرحلة كل خطوة */
  elig: { c: '#22C3BD', s: ['الطلب', 'القرار', 'الضمانات', 'عرض السعر', 'المعاينة والإرسال', 'الإدارة والتنفيذ'], at: [0, 1, 3, 4, 4, 5, 5, 5], sub: 'المنتج' },
  settle: { c: '#F5A83C', s: ['استلام الطلب', 'المراجعة', 'القرار', 'السداد والإغلاق'], at: [0, 1, 2, 3, 3], sub: 'العقد' },
  defer: { c: '#9A86FF', s: CRS, at: [0, 1, 2, 3, 4, 4], sub: 'العقد' },
  merge: { c: '#56B8F5', s: CRS, at: [0, 1, 2, 3, 4, 4], sub: 'العقود' },
  store: { c: '#FF8370', s: ['جديد', 'مؤكَّد', 'قيد التجهيز', 'شُحن', 'في الطريق', 'تم التسليم'], at: [0, 1, 2, 3, 4, 5, 5], sub: 'المنتج' }
};
var GR = [['', 'الكل', 'list', 'navy'], ['us', 'علينا الآن', 'tray', 'saffron'], ['cl', 'عند العميل', 'user', 'sky'], ['ok', 'اكتملت', 'check', 'green'], ['no', 'أُغلقت', 'x', 'slate']], ORG = { client: 'مباشر', staff: 'منشأ من تيرا' };
function at(k, r) { var l = LN[k]; return r.step == null || r.step < 0 ? -1 : l.at[Math.min(r.step, l.at.length - 1)]; }
function live(r) { return r.g === 'us' || r.g === 'cl'; }
function ini(r) { return (String(r.name).trim().charAt(0) || '؟').replace(/[—-]/, '؟'); }

function theTop(P) { return el('section', { class: 'rqt', 'aria-label': 'أنواع الطلبات' }, [
  el('div', { class: 'rqt-t', role: 'tablist' }, P.kinds.map(function (k) { var K = KIND[k], on = P.k === k, R = P.rows[k], n = R ? R.filter(live).length : 0; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', style: '--c:' + LN[k].c, 'data-live-ok': '', onclick: function () { if (on && P.v === 'list') return; var go = function () { leave(P); P.k = k; P.v = 'list'; P.cur = null; if (P.err[k]) loadK(P, k); paint(P); }; if (P.v === 'set' && window.__setx) window.__setx.leave(go); else go(); } }, [tile(K.ic, K.tone, 38), el('span', {}, [el('b', {}, [K.t]), el('small', { class: n ? 'is-n' : '' }, [R ? (n ? num(n) + ' مفتوح' : 'لا مفتوح') : P.err[k] ? '—' : '…'])])]); })),
  el('div', { class: 'rqt-a' }, [btn('', { cls: 'ic', ic: 'refresh', aria: 'تحديث', disabled: !!P['ld' + P.k], on: function () { loadK(P, P.k, true); paint(P, true); } }), btn('', { cls: 'ic', ic: 'gear', aria: 'إعدادات ' + KIND[P.k].t, on: function () { to(P, 'set'); } }), btn('طلب جديد', { cls: 'pri', ic: 'plus', on: function () { to(P, 'new', ''); } })])]); }

/* ── القائمة ── */
function fit(P, r, skip) { var S = ls(P), q = norm(S.q); return (skip === 'g' || !S.g || r.g === S.g) && (skip === 'st' || !S.st || (S.st === 'x' ? r.g === 'no' : live(r) && at(P.k, r) === Number(S.st))) && (skip === 'who' || !S.who || (S.who === '-' ? !r.who : r.who === S.who.slice(1))) && (!S.org || r.org === S.org) && (!q || q.split(' ').every(function (w) { return norm(r.name + ' ' + r.no + ' ' + (r.sub || '') + ' ' + (r.who || '')).indexOf(w) >= 0; })); }
/* ما فعله العميل — من السجلات نفسها: [الخطوة، وقتها أو فارغ]. لا يظهر الخط إن لم يصل إلى العميل شيء بعد */
function cjElig(B) { var L = B && B.link, c = (B && B.ch) || {}, A = function (k) { return c[k] && c[k].d === 'accept' ? c[k].at || true : null; }; if (!L) return null; var no = ['elig', 'quote', 'guar', 'purchase', 'contract'].filter(function (k) { return c[k] && c[k].d === 'decline'; })[0];
  return [['وصول الرابط', L.at], ['فتح الرابط', L.open || (c.elig && c.elig.open)], ['قبول القرار', A('elig')], ['قبول العرض', A('quote')], ['اعتماد الفاتورة', A('purchase')], ['توقيع العقد', (B.sign && B.sign.at) || A('contract')]].concat(no ? [['اعتذر', c[no].at, 'bad']] : []); }
function cjSettle(x) { if (x.kind !== 'settle') return null; var L = x.log || [], f = function (re) { var g = L.filter(function (z) { return re.test(String(z.t || '')); })[0]; return g ? g.at : null; }, a = f(/^اعتُمد الطلب/); return a ? [['وصول القرار', a], ['الموافقة والتوقيع', f(/^وقّعت/)], ['السداد', f(/^(حوّلت|سدّدت|دفعت)/)]] : null; }
function cjCrq(d) { var c = d.chat || {}, k = d.link || {}, L = d.log || [], f = function (re) { var g = L.filter(function (z) { return re.test(String(z.action || '')); }); return g.length ? g[g.length - 1].at : null; };
  if (c.wait) return [['وصول الطلب إليه', c.at || d.updated_at || true], ['رفع المطلوب', Number(c.open) ? null : d.updated_at]];
  var on = d.state === 'consent' || d.state === 'sign', s = d.sent_at || (on ? d.approved_at || true : null); return s ? [['وصول العرض', s], ['فتح الرابط', f(/فتح العميل رابط/) || k.opened_at], ['قبول العرض', d.consented_at || f(/وافق العميل على العرض/)], ['توقيع المستند', d.signed_at]] : null; }
/* خط سير واحد الشكل: للمعاملة وللعميل */
function rail(t, S, cur, cls) { return el('div', { class: 'rql-t ' + (cls || ''), style: '--n:' + S.length }, [el('b', { class: 'rql-tt' }, [t]), el('ol', {}, S.map(function (x, i) { return el('li', { class: x[2] ? 'is-bad' : x[1] ? 'is-done' : i === cur ? 'is-cur' : '', title: x[1] && x[1] !== true ? day(x[1]) : null }, [el('i', { 'aria-hidden': 'true' }), el('span', {}, [x[0]])]); }))]); }
function stage(P, r) { var l = LN[P.k], a = at(P.k, r), ok = r.g === 'ok'; return l.s.map(function (t, i) { return [t, ok || i < a]; }); }
function cjFix(S) { var last = -1; S.forEach(function (x, i) { if (x[1] && !x[2]) last = i; }); return S.map(function (x, i) { return [x[0], x[1] || i < last, x[2]]; }); } /* خطوة لاحقة تمت فما قبلها تمّ */
function cjCur(S) { for (var i = 0; i < S.length; i++) if (!S[i][1]) return i; return -1; }
var WT = { 'فتح الرابط': 'بانتظار أن يفتح الرابط', 'قبول القرار': 'بانتظار موافقته على القرار', 'قبول العرض': 'بانتظار موافقته على العرض', 'اعتماد الفاتورة': 'بانتظار موافقته على الفاتورة', 'توقيع العقد': 'بانتظار توقيعه للعقد', 'توقيع المستند': 'بانتظار توقيعه للمستند', 'الموافقة والتوقيع': 'بانتظار موافقته وتوقيعه', 'السداد': 'بانتظار سداده', 'سداد المبلغ': 'بانتظار سداده', 'رفع المطلوب': 'بانتظار رفعه للمطلوب', 'استلام الطلب': 'بانتظار وصول الطلب إليه' };
function cjLast(S) { var g = S.filter(function (x) { return x[1] && x[1] !== true; }); return g[g.length - 1]; }
function clientRail(S, cls) { var F = cjFix(S), l = cjLast(S), n = cjCur(F), bad = S.some(function (x) { return x[2]; }), b = rail('العميل', F, bad ? -1 : n, 'is-cl ' + (cls || '')); b.appendChild(el('small', { class: 'rql-n1' }, [bad ? 'اعتذر العميل' : n < 0 ? 'أكمل كل المطلوب منه' : WT[F[n][0]] || 'بانتظار العميل', l ? (l === S[0] && /^وصول/.test(l[0]) ? ' · وصله ' : ' · آخر ما فعله ') + day(l[1]) : ''])); return b; }
var CJ = {}; /* خطوات العميل في طلبات التأجيل والتوحيد: تُقرأ من الطلب نفسه للظاهر في الصفحة وحده */
function cjLoad(P, L) { if (P.k !== 'defer' && P.k !== 'merge') return; L.forEach(function (r) { var k = r.id + r.up; if (r.svc || r.g === 'no' || (r.g !== 'cl' && r.g !== 'ok' && !(r.step >= 2 && live(r))) || CJ[k] !== undefined) return; CJ[k] = null; api('GET', '/admin/api/crq/' + r.id).then(function (j) { CJ[k] = j && j.req ? cjCrq(j.req) || false : false; if (P.v === 'list' && P.R.isConnected) redo(P); }, function () { }); }); }
function amount(r) { var v = Number(r.okv) || Number(r.amt) || Number(r.ask) || 0; return v ? [el('small', {}, [Number(r.okv) ? 'المؤهَّل' : Number(r.ask) && !Number(r.amt) ? 'المطلوب' : 'المبلغ']), el('b', {}, [ltr(money(v))])] : [el('small', {}, ['المبلغ']), el('b', { class: 'is-0' }, ['لم يُحدَّد'])]; }
/* خط العميل في كل بطاقة: خطواته كلها ظاهرة، وما لم يُسجَّل يُقال إنه غير مسجَّل */
var CS = { elig: ['وصول الرابط', 'فتح الرابط', 'قبول القرار', 'قبول العرض', 'اعتماد الفاتورة', 'توقيع العقد'], settle: ['وصول القرار', 'الموافقة والتوقيع', 'السداد'], defer: ['وصول العرض', 'فتح الرابط', 'قبول العرض', 'توقيع المستند'], store: ['إرسال الطلب', 'سداد المبلغ'] }; CS.merge = CS.defer;
function rowRail(P, r) { var k = P.k, cj = r.cj || CJ[r.id + r.up], S = (cj || CS[k].map(function (t) { return [t, null]; })).slice(); if (k === 'store') S.push(['استلام الطلب', r.g === 'ok' ? r.up : null]); else if (k !== 'elig') S.unshift([r.org === 'staff' ? 'تسجيل الطلب' : 'تقديم الطلب', r.at]);
  if (cj) return clientRail(S); var b = rail('العميل', S, -1, 'is-cl'); b.appendChild(el('small', { class: 'rql-n1' }, [r.g === 'no' ? 'أُغلق الطلب' : r.g === 'ok' ? CJ[r.id + r.up] === null ? '…' : 'بقية خطواته غير مسجّلة' : 'لم يصله شيء بعد'])); return b; }
function rowEl(P, r) { var a = at(P.k, r), S = stage(P, r), cls0 = a < 0; return el('button', { type: 'button', class: 'rql-r is-' + r.g, style: '--c:' + LN.elig.c, 'data-live-ok': '', onclick: function () { to(P, 'item', r); } }, [
  el('span', { class: 'rql-id' }, [el('i', { class: 'rqm-av', 'aria-hidden': 'true' }, [ini(r)]), el('span', {}, [el('b', {}, [r.name === '—' ? 'بلا اسم مسجَّل' : r.name]), el('small', {}, [ltr(r.no)])])]),
  el('span', { class: 'rql-v' }, amount(r)), el('span', { class: 'rql-v' }, [el('small', {}, ['تاريخ الطلب']), el('b', {}, [day(r.at)])]), el('span', { class: 'rql-s' }, [pill(r.st, r.tone)]), ic('left', 18, 2.4),
  rail('المعاملة', cls0 ? S.map(function (x) { return [x[0], null]; }) : S, live(r) ? a : -1), rowRail(P, r)]); }
function rowsOf(P) {
  var S = ls(P), all = P.rows[P.k], K = KIND[P.k]; if (P.err[P.k] && !all) return [el('div', { class: 'rqm-no' }, [tile('alert', 'red', 52), el('b', {}, [P.err[P.k]]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { P.err[P.k] = ''; loadK(P, P.k); paint(P); } })])]; if (!all) return [wait()];
  var L = all.filter(function (r) { return fit(P, r); });
  L.sort({ new: function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); }, up: function (a, b) { return String(b.up || '').localeCompare(String(a.up || '')); }, old: function (a, b) { return String(a.at || '').localeCompare(String(b.at || '')); }, amt: function (a, b) { return (Number(b.amt || b.ask) || 0) - (Number(a.amt || a.ask) || 0); }, name: function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); } }[S.s]);
  if (!L.length) return [el('div', { class: 'rqm-no' }, [tile(all.length ? 'search' : K.ic, 'slate', 54), el('b', {}, [all.length ? 'لا طلب بهذه التصفية' : 'لا طلبات بعد']), all.length ? btn('مسح التصفية', { ic: 'x', on: function () { clr(P); } }) : null])];
  var per = S.z === 'all' ? L.length : Number(S.z), n = Math.ceil(L.length / per), p = S.p = Math.max(1, Math.min(S.p || 1, n)), set = function (v) { return function () { S.p = v; paint(P); }; };
  var V = L.slice((p - 1) * per, p * per); cjLoad(P, V);
  return [].concat(V.map(function (r) { return rowEl(P, r); }), [el('div', { class: 'rqm-pg' }, [sel(S.z, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'عرض الكل']], function (v) { S.z = v; S.p = 1; paint(P); }, 'عدد الصفوف'), el('span', {}, ['المعروض ' + num(Math.min(per, L.length - (p - 1) * per)) + ' من ' + num(L.length)]), n > 1 ? btn('السابق', { disabled: p <= 1, on: set(p - 1) }) : null, n > 1 ? el('b', {}, [num(p) + ' / ' + num(n)]) : null, n > 1 ? btn('التالي', { disabled: p >= n, on: set(p + 1) }) : null])]); }
function clr(P) { var S = ls(P); S.q = S.g = S.st = S.who = S.org = ''; S.p = 1; paint(P); }
function redo(P) { var h = P.R.querySelector('.rql'); if (h) h.replaceChildren.apply(h, rowsOf(P)); }
function theList(P) {
  var S = ls(P), R = P.rows[P.k] || [], l = LN[P.k], set = function (k) { return function (v) { S[k] = v; S.p = 1; paint(P); }; }, cnt = function (skip, f) { return num(R.filter(function (r) { return fit(P, r, skip) && f(r); }).length); };
  var i = el('input', { type: 'search', value: S.q, placeholder: 'ابحث بالاسم أو الرقم أو العقد', 'aria-label': 'بحث', 'data-fk': P.key + ':q', oninput: function (e) { S.q = e.target.value; S.p = 1; clearTimeout(P.qt); P.qt = setTimeout(function () { redo(P); }, 160); } });
  var W = {}; R.forEach(function (r) { if (r.who) W[r.who] = 1; }); var O = Object.keys(ORG).filter(function (o) { return R.some(function (r) { return r.org === o; }); }), on = S.q || S.g || S.st || S.who || S.org;
  return [ROLE.bad && P.rows[P.k] ? el('div', { class: 'rql-n', role: 'status' }, [tile('alert', 'saffron', 34), el('span', {}, [el('b', {}, [ROLET]), el('small', {}, ['المعروض آخر قائمة كاملة، وتُحدَّث وحدها.'])])]) : null, el('div', { class: 'rql-g', role: 'group', 'aria-label': 'حالة الطلبات' }, GR.map(function (g) { var x = (S.g || '') === g[0]; return el('button', { type: 'button', 'aria-pressed': x ? 'true' : 'false', 'data-live-ok': '', onclick: function () { S.st = ''; set('g')(g[0]); } }, [tile(g[2], g[3], 34), el('span', {}, [el('small', {}, [g[1]]), el('b', {}, [P.rows[P.k] ? num(R.filter(function (r) { return !g[0] || r.g === g[0]; }).length) : '…'])])]); })),
    el('div', { class: 'rql-w' }, [el('div', { class: 'rql-f' }, [el('label', { class: 'rqm-q' }, [ic('search', 18), i]),
      sel(S.st || '', [['', 'كل المراحل']].concat(l.s.map(function (t, j) { return [String(j), t + ' (' + cnt('st', function (r) { return live(r) && at(P.k, r) === j; }) + ')']; })), set('st'), 'المرحلة'),
      sel(S.who || '', [['', 'كل المسؤولين'], ['-', 'غير مسنَد (' + cnt('who', function (r) { return !r.who; }) + ')']].concat(Object.keys(W).map(function (w) { return ['=' + w, w]; })), set('who'), 'المسؤول'),
      O.length > 1 ? sel(S.org || '', [['', 'كل المصادر']].concat(O.map(function (o) { return [o, ORG[o]]; })), set('org'), 'مصدر الطلب') : null,
      sel(S.s, [['new', 'الأحدث أولًا'], ['up', 'آخر تحديث'], ['old', 'الأقدم أولًا'], ['amt', 'الأعلى مبلغًا'], ['name', 'حسب الاسم']], set('s'), 'الترتيب'),
      on ? btn('مسح التصفية', { cls: 'sm', ic: 'x', on: function () { clr(P); } }) : null]), el('div', { class: 'rql' }, rowsOf(P))])].filter(Boolean); }

/* ── الطلب: الاسم، ثم بياناته، ثم مساره، ثم المطلوب الآن، ثم التبويبات والمحتوى ── */
function track(P, r) { return el('section', { class: 'rqv-c rqv-tr' }, [rail('مسار المعاملة', stage(P, r), live(r) ? at(P.k, r) : -1)]); }
function strip(rem, pay) { if (!(rem > 0) || !(pay > 0) || pay > rem) return null; return el('div', { class: 'rqv-3' }, [['قيمة الدفعات', rem], ['الخصم', rem - pay], ['المدفوع', pay]].map(function (x) { return el('div', {}, [el('small', {}, [x[0]]), el('b', {}, [sar(x[1])])]); })); }
function headOf(P) { var r = P.cur, k = P.k, T = function (t, g, i) { return btn(t, { cls: 'sm rqv-tl', ic: g, on: function () { var b = P.box && P.box.querySelectorAll('.eg13-tool')[i]; tap(b); setTimeout(function () { facts2(P); }, 60); } }); };
  return el('header', { class: 'rqv-c rqv-h' }, [btn('', { cls: 'ic', ic: 'right', aria: 'رجوع إلى طلبات ' + KIND[k].t, on: function () { to(P, 'list'); refresh(P); } }), el('i', { class: 'rqm-av', 'aria-hidden': 'true' }, [ini(r)]), el('div', { class: 'rqv-n' }, [el('h2', {}, [r.name === '—' ? 'بلا اسم مسجَّل' : r.name]), el('small', {}, [ltr(r.no), el('span', {}, [day(r.at)])])]),
    el('div', { class: 'rqv-b' }, [pill(r.st, r.tone), TRIAL ? pill(r.test ? 'حساب تجربة' : 'للاطلاع فقط', r.test ? 'teal' : 'slate') : null]), el('div', { class: 'rqv-b' }, [k === 'elig' ? T('المراسلات', 'chat', 0) : null, k === 'elig' ? T('السجل', 'hist', 1) : null, r.uid ? btn('ملف العميل', { cls: 'sm', ic: 'user', on: function () { A().clientFile(r.uid); } }) : null])]); }
/* بيانات الطلب: كل معلومة في خانتها وباسمها، بلا علامة ضرب ولا قيم مدموجة */
var FIC = { 'المصدر': ['tray', 'sky'], 'أنشأه': ['user', 'navy'], 'المنتج': ['bag', 'teal'], 'الكمية': ['box', 'violet'], 'سعر الوحدة': ['coin', 'saffron'], 'المؤهَّل له': ['check', 'green'], 'المطلوب': ['coin', 'saffron'], 'إجمالي العقد': ['doc', 'navy'], 'إجمالي العرض': ['doc', 'navy'], 'عدد الدفعات': ['list', 'violet'], 'قيمة الدفعة': ['coin', 'teal'], 'النقاط المستبدلة': ['star', 'saffron'], 'الخصم': ['star', 'green'], 'العقد': ['doc', 'navy'], 'المبلغ': ['coin', 'saffron'], 'الدفعة': ['clock', 'violet'], 'الدفعات': ['clock', 'violet'], 'الصافي الشهري': ['coin', 'teal'], 'المسؤول': ['user', 'teal'], 'المدة': ['clock', 'violet'] };
function split(k, v) { var m, R = ' ر.س'; v = String(v).trim();
  if (k === 'المصدر') { m = v.split(/\s*—\s*/); return [[k, m[0]]].concat(m[1] ? [['أنشأه', m[1]]] : []); }
  if (k === 'الكمية' && (m = v.split('×')).length === 2) return [[k, m[0].trim()], ['سعر الوحدة', m[1].trim() + R]];
  if (k === 'خطة الدفع') { if ((m = v.split('×')).length === 2) return [['عدد الدفعات', m[0].trim()], ['قيمة الدفعة', m[1].trim() + R]]; if ((m = /^(\S+) دفعات(?: · (\S+)–(\S+))?$/.exec(v))) return [['عدد الدفعات', m[1]]].concat(m[2] ? [['قيمة الدفعة', 'من ' + m[2] + ' إلى ' + m[3] + R]] : []); return [['عدد الدفعات', v]]; }
  if (k === 'خصم البطاقة') { if ((m = /^(\S+) نقطة(?: = (\S+))?$/.exec(v))) return [['النقاط المستبدلة', m[1]]].concat(m[2] ? [['الخصم', m[2] + R]] : []); return [['خصم النقاط', v]]; }
  return [[k, /^[\d,.]+$/.test(v) ? v + R : v]]; }
function factsOf(P) { var r = P.cur, F = []; if (P.k === 'elig') [].forEach.call(P.box.querySelectorAll('.eg12-chips > .eg12-chip'), function (c) { var t = c.textContent.trim(), i = t.indexOf(':'); if (i > 0) F = F.concat(split(t.slice(0, i).trim(), t.slice(i + 1))); });
  else { var n = String(r.sub || '').match(/[A-Z]{2,}-[A-Z0-9-]*\d/g) || []; n.forEach(function (c, i) { F.push([n.length > 1 ? 'العقد ' + num(i + 1) : 'العقد', ltr(c)]); }); var d = P.box.querySelector('.cr-hd-chip.is-t'); if (d) F.push([/الدفعات/.test(d.textContent) ? 'الدفعات' : 'الدفعة', d.textContent.replace(/^\s*الدفع(ة|ات)\s*/, '')]); if (Number(r.amt)) F.push(['المبلغ', money(r.amt) + ' ر.س']); if (r.org && ORG[r.org]) F.push(['المصدر', ORG[r.org]]); }
  if (r.who && P.k !== 'elig') F.push(['المسؤول', r.who]); return F; }
/* «× 250» في محتوى الطلب تُكتب «الكمية 250» — للعرض فقط، وما يُكتب في الحقول لا يُمس */
function noMul(P) { [].forEach.call(P.box.querySelectorAll('.t2-field-v, .t2-field-v span'), function (x) { if (x.closest('[contenteditable]') || !/×\s*[\d,]+\s*$/.test(x.textContent)) return; [].forEach.call(x.childNodes, function (n) { if (n.nodeType === 3 && n.data.indexOf('×') >= 0) n.data = n.data.replace(/\s*×\s*/, ' — الكمية '); }); }); }
function facts2(P) { if (!P.box || !P.cur || P.v !== 'item') return; noMul(P); var h = P.R.querySelector('.rqv-f'); if (!h) return; var F = factsOf(P), sg = F.map(function (x) { return x[0] + (x[1].textContent || x[1]); }).join('|');
  if (h.__sg !== sg) { h.__sg = sg; h.hidden = !F.length; h.replaceChildren(el('b', { class: 'rqv-ct' }, ['بيانات الطلب']), el('div', { class: 'rqv-g' }, F.map(function (x) { var g = FIC[x[0]] || FIC[x[0].replace(/ \d+$/, '')] || ['list', 'slate']; return el('div', {}, [tile(g[0], g[1], 34), el('span', {}, [el('small', {}, [x[0]]), el('b', {}, [x[1]])])]); }))); }
  [].forEach.call(P.R.querySelectorAll('.rqv-tl'), function (b, i) { var t = P.box.querySelectorAll('.eg13-tool')[i]; b.setAttribute('aria-pressed', t && t.classList.contains('is-on') ? 'true' : 'false'); });
}
function sheet(P) {
  var r = P.cur, k = P.k, K = KIND[k], why = !TRIAL || r.test ? '' : 'هذا طلب عميل حقيقي. الإجراء عليه في فترة التجربة من قسم «الطلبات والعقود».', B;
  if (window.__rqKinds && (k === 'store' || r.crq)) { GUARD.why = why; var nd = el('div', { class: 'rqx-eng rqv-eng' }, [k === 'store' ? window.__rqKinds.store(P, soView(r, P, true), function () { paint(P); }) : window.__rqKinds.paid(P)]); guard(nd); return el('article', { class: 'rqv is-own', style: '--c:' + LN[k].c }, [nd]); }
  if (k === 'store' || r.crq) { GUARD.why = why; var q = r.crq, c = el('div', { class: 'rqx-eng rqv-own' }, k === 'store' ? soView(r, P).filter(Boolean) : [el('section', { class: 'cmx-card' }, [strip(q.b, q.pd), el('div', { class: 'rqx-kv' }, kv([['العقد', ltr(q.ct)], ['تاريخ التنفيذ', day(q.done)], ['الدفعات المسدَّدة', num(q.n)], q.b > q.pd ? null : ['المدفوع', sar(q.pd)]]))])]); guard(c); B = [track(P, r), c]; }
  else { var e = k === 'elig' ? 'elig' : k === 'settle' || r.svc ? 'svc' : 'crq'; B = [host(P, 'i:' + k + ':' + r.id, 'rqv-eng is-' + e, function () { return K.open(r, P); }, K.off, why, e === 'svc' ? '.sr-full,.sr-full-top,.rqk' : K.see)]; if (e === 'svc') { var bx = P.box, tag = function () { [].forEach.call(bx.querySelectorAll('.sr-full-top button'), function (x) { if (/^ملف العميل$/.test(x.textContent.trim())) x.classList.add('tqn-pf'); }); var t = bx.querySelector('.sr-full-top'); if (t) t.classList.toggle('is-0', ![].some.call(t.querySelectorAll('button'), function (x) { return x.offsetWidth; })); }; [0, 400, 1500, 4000].forEach(function (d) { setTimeout(tag, d); }); } P.pgk = e === 'elig' ? 'cu-elig' : e === 'svc' ? 'cu-svc' : ''; }
  if (k === 'elig' && window.__rqElig || window.__rqKinds) return el('article', { class: 'rqv is-own', style: '--c:' + LN[k].c }, B);
  var own = k === 'store' || r.crq, cj = r.cj || CJ[r.id + r.up], cr = !own && (k === 'defer' || (k === 'merge' && !r.svc)), svc = !own && !cr && k !== 'elig';
  if (!own) { var bz = P.box; if (!bz.__f) { bz.__f = 1; var q0 = 0, mo = new MutationObserver(function () { if (P.box !== bz) { mo.disconnect(); return; } clearTimeout(q0); q0 = setTimeout(function () { facts2(P); }, 80); }); mo.observe(bz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } setTimeout(function () { facts2(P); }, 0); }
  var A0 = [headOf(P), own || svc ? null : el('section', { class: 'rqv-c rqv-f', hidden: true })], C0 = cj && !cr ? el('section', { class: 'rqv-c rqv-cj' }, [clientRail(cj)]) : null;
  return el('article', { class: 'rqv', style: '--c:' + LN[k].c }, A0.concat(own ? [B[0], C0, B[1]] : [C0].concat(B)).filter(Boolean)); }

/* ── الإعدادات والإنشاء: المساحة نفسها ── */
function theSet(P) { var K = KIND[P.k], L = K.set(P).filter(Boolean), i = Math.min(P.si || 0, L.length - 1), it = L[i], why = TRIAL ? 'الإعدادات للاطلاع في فترة التجربة حتى لا يتأثر القسم الحالي.' : '', slim = P.R.clientWidth < 760;
  var pane = it.open ? host(P, 's:' + P.k + ':' + it.id, 'is-set rqm-set ' + (it.cls || ''), it.open, it.off, why) : el('p', { class: 'rqm-p' }, [it.s]);
  if (it.open && !it.wide) setTimeout(function () { try { window.__setx.dress(pane); } catch (e) { void e; } }, 0);
  return el('section', { class: 'rqm-sh is-set', style: '--c:' + LN[P.k].c }, [el('nav', { class: 'rqm-ix', 'aria-label': 'إعدادات ' + K.t }, [el('button', { type: 'button', class: 'rqm-bk', 'data-live-ok': '', onclick: function () { to(P, 'list'); } }, [ic('right', 16, 2.6), 'كل طلبات ' + K.t])].concat(L.map(function (x, j) { return [el('button', { type: 'button', class: 'rqm-ii', 'aria-pressed': j === i ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (j === i) return; var go = function () { leave(P); P.si = j; paint(P); }; if (window.__setx) window.__setx.leave(go); else go(); } }, [tile(x.ic || 'gear', K.tone, 32), el('span', {}, [x.t])]), slim && j === i ? el('div', { class: 'rqm-in' }, [pane]) : null]; }))), slim ? null : el('div', { class: 'rqm-wk' }, [el('header', { class: 'rqm-wh' }, [tile(it.ic || 'gear', K.tone, 46), el('h2', {}, [it.t]), TRIAL ? pill('للاطلاع فقط', 'slate') : null]), pane])]); }
function theNew(P) { var back = el('button', { type: 'button', class: 'rqm-bk', 'data-live-ok': '', onclick: function () { if (P.nk) to(P, 'new', ''); else to(P, 'list'); } }, [ic('right', 16, 2.6), P.nk ? 'أنواع الطلبات' : 'رجوع']);
  if (!P.nk) return el('section', { class: 'rqm-sh is-one', style: '--c:#0AA5AD' }, [el('div', { class: 'rqm-wk' }, [back, el('header', { class: 'rqm-wh' }, [el('h2', {}, ['ما نوع الطلب؟'])]), el('div', { class: 'rqm-kn' }, P.kinds.filter(function (k) { return KIND[k].nw; }).map(function (k) { return el('button', { type: 'button', 'data-live-ok': '', onclick: function () { P.k = k; to(P, 'new', k); } }, [tile(KIND[k].ic, KIND[k].tone, 66, true), el('span', {}, [KIND[k].t])]); }))])]);
  var b = create(P)[1], K = KIND[P.nk]; b.classList.add('rqm-mk'); return el('section', { class: 'rqm-sh is-one', style: '--c:' + LN[P.nk].c }, [el('div', { class: 'rqm-wk' }, [back, el('header', { class: 'rqm-wh' }, [tile(K.ic, K.tone, 46), el('h2', {}, ['طلب ' + K.t]), TRIAL ? pill('لحسابات التجربة فقط', 'teal') : null]), b])]); }

function paintMap(P, keepBox) {
  var m = P.R.querySelector('.rqt'); if (keepBox && m) { m.replaceWith(theTop(P)); var h = P.R.querySelector('.rqv-h'); if (h && P.cur) h.replaceWith(headOf(P)); return; }
  if (P.v === 'item' && !P.cur) P.v = 'list'; var y = window.scrollY, B = P.v === 'item' ? [sheet(P)] : P.v === 'set' ? [theSet(P)] : P.v === 'new' ? [theNew(P)] : theList(P);
  U.keep(function () { P.R.classList.add('is-map'); P.R.replaceChildren(theTop(P), el('div', { class: 'rqm-un' }, B)); }); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); }

/* ── نافذة الرسالة ── */
function toast(t, s, tone) { var o = document.getElementById('rqx-ovh'); if (o) o.remove(); var x = function () { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); }; o = el('div', { id: 'rqx-ovh', class: 'cmx syx', dir: 'rtl' }, [el('div', { class: 'cmx-ov is-t', onclick: function (e) { if (e.target === e.currentTarget) x(); } }, [el('div', { class: 'cmx-ok stx-ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t }, [tile(tone === 'green' ? 'check' : tone === 'red' ? 'x' : 'alert', tone || 'green', 62, true), el('b', {}, [t]), s ? el('p', {}, [s]) : null, btn('حسنًا', { cls: 'pri', on: x })])])]); document.body.appendChild(o); var b = o.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); } });
document.addEventListener('tq-key', function (e) { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); PAGES.forEach(function (P) { if (e.detail !== P.key && (P.box || P.v !== 'list')) { leave(P); P.v = 'list'; P.cur = null; P.hit = null; } }); });

/* ── التسجيل ── */
/* القسم قد يُفتح قبل أن تكتمل بيانات المنصة: تُراقَب البصمة ما دام مفتوحًا، وأي تغيّر يعيد قراءة الأنواع المعتمدة عليها — فلا تبقى قائمة ناقصة */
var DEP = ['elig', 'settle', 'merge', 'eq', 'ct'];
function watch(P) { if (P.wt) return; var s0 = X().sig(), re = false, t = 0; X().team(); P.wt = setInterval(function () {
    if (!P.R.isConnected) { clearInterval(P.wt); P.wt = 0; return; } if (P.kinds.some(function (k) { return P['ld' + k]; })) return; var s = X().sig(); if (re) { re = false; s0 = s; return; }
    if (ROLE.bad) { if (++t % 7) return; re = true; P.kinds.forEach(function (k) { if (P.err[k] || !P.rows[k]) loadK(P, k, true); }); return; }
    if (s === s0) return; re = true; P.kinds.forEach(function (k) { if (DEP.indexOf(k) >= 0) loadK(P, k, true); }); }, 1200); }
function run(P) { return function () {
  window.__tqnSub = function () { if (!P.R.isConnected || P.v === 'list' || KIND[P.k].only) return null; var K = KIND[P.k], a = [[P.v === 'item' && P.cur ? P.cur.name : P.v === 'set' ? 'إعدادات ' + K.t : P.nw, null]]; if (P.kinds.length > 1) a.unshift([K.t, function () { to(P, 'list'); }]); a.root = function () { to(P, 'list'); }; a.noBack = true; return a; };
  if (X() && X().sup()) { watch(P); loadAll(P); if (P.box && P.v === 'item' && P.pgk && !P.rd) { P.rd = true; try { var n = X().page(P.pgk), o = P.box.lastElementChild; if (n && n !== o) { if (o) o.replaceWith(n); else P.box.appendChild(n); } } finally { P.rd = false; } } } paint(P, true); return P.R; }; }
function reg() { var a = A(); if (!a || typeof a.page !== 'function') return false; PAGES.forEach(function (P) { a.page(P.key, P.t, P.g, run(P), ''); }); return true; }
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
/* بيانات تواصل العميل لرأس الطلب: من سجل العملاء نفسه (/admin/api/clients) قراءة فقط. جدول users لا يقرؤه المتصفح لغير صاحب الحساب فيرجع فارغًا بلا خطأ.
 * {ok:false} = لم تُقرأ أو لا سجل له: تُعرض «—» ولا يُقال «غير مسجَّل» */
var CT = null, CTP = null, CTA = 0; function contact(uid, cb) { if (!uid) return { ok: false }; var g = function () { var c = CT[uid]; return c ? { ok: true, phone: c.phone, email: c.email, tera_id: c.no } : { ok: false }; };
  if (CT && Date.now() - CTA < 3e5) return g(); if (!CTP) CTP = Promise.resolve().then(function () { return A().cmx().get('/admin/api/clients'); }).then(function (j) { if (!j || !Array.isArray(j.reg)) throw new Error('reg'); CT = {}; CTA = Date.now(); j.reg.forEach(function (c) { CT[c.id] = c; }); }).then(function () { CTP = null; }, function () { CTP = null; });
  CTP.then(function () { cb(CT ? g() : { ok: false }); }); return CT ? g() : null; }
/* فتح طلب برقمه (من الإشعار): القائمة تُحمَّل ثم يُفتح الطلب على محادثته */
window.__rqOpen = function (k, no) { var P = PAGES[0], n = 0; leave(P); P.k = k; P.v = 'list'; P.cur = null; delete P['at' + k]; A().go('other', 'cu-rq'); loadK(P, k, true);
  (function f() { var r = !P['ld' + k] && (P.rows[k] || []).filter(function (x) { return x.no === no; })[0]; if (r) { P.act = ''; to(P, 'item', r); if (window.__rqKinds && window.__rqKinds.chatOn) { window.__rqKinds.chatOn(r.id); paint(P); } return; } if (n++ < 40 && P.k === k && P.v === 'list') setTimeout(f, 250); })(); };
window.__rqX = { toast: toast, contact: contact, ui: { el: el, btn: btn, pill: pill, ltr: ltr, num: num, tile: tile, ic: ic, money: money, day: day, sel: sel }, trial: TRIAL, facts: split, fic: FIC, ini: ini, back: function (P) { to(P, 'list'); refresh(P); }, file: function (id) { A().clientFile(id); }, rail: { fix: cjFix, last: cjLast, cur: cjCur, wt: WT }, pages: PAGES, kinds: KIND, guard: GUARD, split: split, cj: { elig: cjElig, settle: cjSettle, crq: cjCrq } };
})();
