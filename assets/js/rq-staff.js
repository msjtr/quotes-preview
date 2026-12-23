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
  return { load: function () { return Promise.all([api('GET', '/admin/api/crq?kind=' + kind), kind === 'merge' ? X().load(false, true).then(function () { return X().srs('merge').map(svcRow).map(function (r) { r.svc = true; r.c = { ok: 'done', no: 'closed', us: 'decision', cl: 'consent' }[r.g]; r.step = r.g === 'ok' ? 5 : r.g === 'no' ? -1 : 1; return r; }); }) : []]).then(function (L) { var j = L[0], old = L[1]; return (j.rows || []).map(function (r) { var S = CREQ[r.state] || [r.state_t || '', 'slate'], bad = r.exec_error;
      return row({ id: r.id, no: r.no, uid: r.user_id, name: r.client, sub: r.contract_no, amt: r.total, c: r.state, st: r.state === 'closed' && r.close_t ? 'مغلق · ' + r.close_t : S[0], tone: S[1], at: r.created_at, up: r.updated_at, who: r.assigned_t,
        g: r.state === 'done' ? 'ok' : r.state === 'closed' ? 'no' : bad ? 'us' : r.state === 'consent' || r.state === 'sign' || (r.wait && !r.back) ? 'cl' : 'us', step: r.state === 'closed' ? -1 : { received: 0, decision: 1, consent: 2, sign: r.signed_at ? 4 : 3, done: 5 }[r.state] }); }).concat(old); }); },
    steps: ['الطلب', 'قرار الفريق', 'موافقة العميل', 'التوقيع', 'التنفيذ'], chips: ['received', 'decision', 'consent', 'sign', 'done', 'closed'].map(function (k) { return [k, CREQ[k][0]]; }),
    see: '.cr-hd,.cr-load', open: function (r) { if (r.svc) { X().svc(r.id); return X().page('cu-svc'); } sessionStorage.setItem('crq.nav', JSON.stringify({ id: r.id, kind: kind, tab: r.tab0 || 'req' })); return X().page(key); }, off: function (h) { X().svc(''); var b = h.querySelector('.cr-hd-back'); tap(b); },
    nw: { t: kind === 'defer' ? 'تأجيل دفعة' : 'توحيد العقود', see: '.cr-nw', open: function () { var n = X().page(key); until(n, function () { return n.querySelector('.cr-nw') || (clickIn(n, /^طلب (تأجيل|توحيد) جديد/), n.querySelector('.cr-nw')); }); return n; }, off: function (h) { clickIn(h, /^$/, '.cr-nw .cr-pop-x'); } },
    set: function () { var one = function () { var n = X().page(key); until(n, function () { return n.querySelector('.cr-set') || (clickIn(n, /^الإعدادات$/, '.cr-ltb button'), n.querySelector('.cr-set')); }); return n; }, off = function (h) { clickIn(h, /^$/, '.cr-set .cr-pop-x'); };
      return [{ id: 'links', t: 'مدة الروابط', s: 'رابط الموافقة ورابط التوقيع', ic: 'clock', cls: 'is-crq-t', off: off, open: one }, { id: 'lists', t: 'الردود الجاهزة والمطلوبات', s: 'ما يختار منه الفريق عند المراسلة وطلب الاستكمال', ic: 'chat', cls: 'is-crq-l', off: off, open: one },
        kind === 'defer' ? { id: 'doc', t: 'ملحق التأجيل', s: 'قالب المستند ونصوصه', ic: 'doc', open: function () { return X().tpl('df'); } } : { id: 'guar', t: 'الضمانات وأساسها', s: 'تُضبط داخل كل طلب في «الضمانات»', ic: 'shield' },
        kind === 'merge' ? { id: 'doc', t: 'عقد التوحيد', s: 'قالبه العام يُعتمد من داخل أي طلب في «المستند»', ic: 'doc' } : null, slaItem(kind)]; } };
}
/* طلب من منظومة «طلبات الخدمات» (السداد المبكر، والتوحيد القديم) */
function svcRow(o) { var x = o.x, no = x.status === 'cancelled' || x.status === 'rejected', g = o.open ? 'us' : no ? 'no' : x.executed_at ? 'ok' : 'cl', c = [].concat(x.contract_nos || []);
        return row({ id: x.id, x: x, no: x.req_no, uid: x.user_id, sub: c.join(' · '), amt: x.amount, c: g, g: g, st: o.stat[0], tone: g === 'ok' ? 'green' : no ? 'slate' : TN[o.stat[1]] || 'saffron', at: x.created_at, up: x.updated_at || x.created_at, who: x.assigned_to ? A().staff(x.assigned_to) : '', step: no ? -1 : x.executed_at ? 4 : x.status === 'approved' ? 3 : x.status === 'in_review' ? 1 : 0 }); }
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
    load: function (P) { return X().load(P.force, true).then(function () { return X().elig(P.soft).map(function (o) { var x = o.x, B = o.B || {}, g = !o.open ? (o.dead ? 'no' : 'ok') : o.dead ? 'no' : o.fix || o.k === 4 ? 'cl' : 'us'; return row({ id: x.id, no: x.req_no, uid: x.user_id, sub: B.prod || B.product || '', c: g, g: g, st: o.lbl, tone: g === 'ok' ? 'green' : g === 'no' ? 'slate' : TN[o.tone] || 'sky', at: x.created_at, up: x.updated_at || x.created_at, who: x.assigned_to ? A().staff(x.assigned_to) : '', step: o.dead ? -1 : Math.max(0, o.k) }); }); }); },
    open: function (r) { X().eligOpen(r.id); return X().page('cu-elig'); }, off: function () { X().eligOff(); },
    see: '.eg12-hd', nw: { t: 'الأهلية', see: '[class*=egn-]', open: function () { X().eligNew(); return X().page('cu-elig'); }, off: function () { X().eligOff(); } },
    set: function () { return ELG.map(function (g) { return { id: g[0], t: g[1], ic: g[2], wide: true, cls: 'is-sec', open: function () { X().eligSet(g[0]); return X().page('cu-elig'); }, off: function () { X().eligOff(); } }; }).concat(slaItem('elig')); } },
  settle: { t: 'السداد المبكر', ic: 'hand', tone: 'saffron', steps: ['الاستلام', 'المراجعة', 'القرار', 'السداد والإغلاق'],
    chips: [['us', 'تنتظر إجراءنا'], ['cl', 'عند العميل'], ['ok', 'مكتملة'], ['no', 'مغلقة']],
    load: function (P) { return X().load(P.force, true).then(function () { return X().settled(); }).then(function (D) { return X().srs('settle').map(svcRow).concat(D.map(function (q) { return row({ id: 'q' + q.no, crq: q, no: q.no, uid: q.uid, name: q.name, sub: q.ct, amt: q.pd, c: 'ok', g: 'ok', st: 'نُفّذ', tone: 'green', at: q.at || q.done, up: q.done, step: 4 }); })); }); },
    open: function (r) { if (r.crq) { var q = r.crq; return el('div', { class: 'cmx-card rqx-kv' }, kv([['العقد', ltr(q.ct)], ['تاريخ التنفيذ', day(q.done)], ['الدفعات', num(q.n)], ['قيمة الدفعات', sar(q.b)], ['المدفوع', sar(q.pd)], ['الفرق', sar(q.b - q.pd)]])); } X().svc(r.id); return X().page('cu-svc'); }, off: function () { X().svc(''); },
    see: '.sr-full,.sr-full-top', nw: { t: 'السداد المبكر', open: function () { var b = el('div', {}), p = function () { b.replaceChildren(X().srNew(p)); }; p.paint = p; p(); return b; } },
    set: function () { return SBS.map(function (g, i) { return { id: g[0], t: g[1], ic: g[2], wide: true, cls: 'is-sec', open: function () { var n = X().page('sys-settle'); until(n, function () { return clickIn(n, new RegExp('^' + g[1]), '[role=tab],.syx-c'); }); return n; } }; }).concat([tplItem('es', 'قالب الفاتورة'), tplItem('ce', 'شهادة تقدير'), slaItem('settle')]); } },
  defer: Object.assign({ t: 'تأجيل دفعة', ic: 'clock', tone: 'violet' }, crq('defer')),
  merge: Object.assign({ t: 'توحيد العقود', ic: 'merge', tone: 'sky' }, crq('merge')),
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
    load: function (P) { return X().load(P.force, true).then(function () { return Promise.all([X().quotes(), A().srs()]); }).then(function (R) { var M = {}, L = []; R[0].forEach(function (o) { var q = o.q, k = q.quote_number || q.request_no || q.id; if (!M[k]) { M[k] = []; L.push(k); } M[k].push(o); });
        return L.map(function (k) { var V = M[k].sort(function (a, b) { return String(b.q.created_at).localeCompare(String(a.q.created_at)); }), live = V.filter(function (o) { return ['cancelled', 'expired', 'rejected', 'declined'].indexOf(o.st) < 0; })[0] || V[0], q = live.q, s = live.st, g = s === 'accepted' ? 'ok' : s === 'issued' || s === 'sent' ? 'cl' : ['draft', 'pending_approval', 'approved'].indexOf(s) >= 0 ? 'us' : 'no', sr = (R[1] || []).filter(function (x) { return x.req_no === k; })[0];
          return row({ id: q.id, sr: sr && sr.id, no: q.quotation_number || k, uid: q.user_id || (sr && sr.user_id), name: q.customer_name, sub: 'الطلب ' + k, vers: V, amt: q.total, c: g, g: g, st: live.lbl[0], tone: g === 'ok' ? 'green' : g === 'no' ? 'slate' : g === 'us' ? 'saffron' : 'sky', at: q.created_at, up: q.updated_at || q.created_at, step: g === 'no' ? -1 : { draft: 0, pending_approval: 1, approved: 2, sent: 2, issued: 2, accepted: 4 }[s] || 0 }); }); }); },
    open: function (r) { var B = []; if (r.vers.length > 1) B.push(el('section', { class: 'cmx-card rqx-vs' }, [el('b', {}, ['الإصدارات']), el('div', {}, r.vers.map(function (v, i) { return el('div', { class: 'rqx-v' }, [pill(num(r.vers.length - i), 'navy'), ltr(v.q.quotation_number || '—'), sar(v.q.total), pill(v.lbl[0], TN[v.lbl[1]] || 'slate'), el('small', {}, [day(v.q.created_at)])]); }))])); if (r.sr) { X().eligOpen(r.sr, 'qt'); B.push(X().page('cu-elig')); } else B.push(none('طلب هذا العرض غير موجود', 'alert')); return B; }, off: function () { X().eligOff(); },
    set: function () { return [tplItem('pq', 'عرض سعر الشركاء'), discItem('pq')]; } },
  sq: { t: 'عروض المتجر', ic: 'bag', tone: 'saffron', steps: ['الطلب', 'الإصدار', 'رد العميل', 'القبول'], chips: [['quote', 'بانتظار الإصدار'], ['offer', 'بانتظار رد العميل'], ['ok', 'مقبولة'], ['cancel', 'ملغاة']],
    load: function () { return X().orders().then(function (L) { return L.filter(function (o) { return o.r.kind === 'quote' || o.r.offer_until || /عرض السعر/.test(JSON.stringify(o.r.log || [])); }).map(function (o) { return so(o, true); }); }); }, open: soView,
    set: function () { return [tplItem('sq', 'عرض سعر المتجر'), tplItem('cq', 'عرض حسب الطلب'), discItem('sq'), slaItem('quote')]; } },
  ads: { t: 'رابط الإعلانات', ic: 'mega', tone: 'red', only: true, set: function () { return ADS.map(function (t, i) { return secOf(t, i, 'cu-quote-ad'); }); } },
  ct: { t: 'العقود', ic: 'sign', tone: 'teal', chips: [['rv', 'تحتاج مراجعة'], ['late', 'متأخرة'], ['def', 'متعثرة'], ['act', 'منتظمة'], ['done', 'مكتملة السداد'], ['ed', 'معدّلة'], ['cnl', 'سجل طلب ملغى']],
    load: function (P) { return X().load(P.force, false).then(function () { var N = { rv: ['تحتاج مراجعة', 'saffron', 'us'], late: ['متأخر', 'saffron', 'cl'], def: ['متعثر', 'red', 'us'], act: ['منتظم', 'sky', 'cl'], done: ['مسدد', 'green', 'ok'], cnl: ['ملغى', 'slate', 'no'] };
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
  return row({ id: r.id, no: r.order_no, uid: r.user_id, name: o.name, so: o, q: q, sub: goods(r).map(function (l) { return l.t; }).slice(0, 2).join(' · '), amt: o.total || r.total, c: c, g: c === 'cancel' ? 'no' : ok || s === 'delivered' ? 'ok' : s === 'offer' || (s === 'new' && r.pay_status === 'unpaid') ? 'cl' : 'us', st: ok ? 'مقبول' : S[0], tone: ok ? 'green' : S[1], at: r.created_at, up: r.updated_at, step: c === 'cancel' ? -1 : q ? { quote: 1, offer: 2 }[s] || 4 : s === 'delivered' ? 6 : st }); }
function soView(r, P) {
  var o = r.so, v = o.r, dg = v.recv === 'digital', F = P.f = P.f && P.f.id === r.id ? P.f : { id: r.id, prices: {}, until: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10) };
  var NX = { new: ['confirm', 'تأكيد الطلب', 'check'], confirmed: ['prepare', 'بدء التجهيز', 'box'], preparing: dg ? ['deliver', 'تأكيد التسليم', 'check'] : ['ship', 'تسجيل الشحن', 'send'], shipped: ['transit', 'في الطريق', 'send'], transit: ['deliver', 'تأكيد التسليم', 'check'] }[v.status], open = ['new', 'confirmed', 'quote', 'offer'].indexOf(v.status) >= 0;
  var go = function (act, body) { P.busy = true; paint(P); A().post('/admin/api/store/orders/' + encodeURIComponent(v.id) + '/' + act, body || {}).then(function (j) { P.busy = false; if (!j || !j.ok) throw new Error((j && j.message) || 'تعذّر تنفيذ الإجراء.'); P.act = ''; toast('تم', 'حُدّث الطلب ' + r.no, 'green'); refresh(P); }).catch(function (e) { P.busy = false; paint(P); toast('لم يُنفَّذ', e.message, 'red'); }); };
  var inp = function (k, t, a) { var i = el('input', Object.assign({ class: 'cmx-in', value: F[k] || '', 'aria-label': t, oninput: function () { F[k] = i.value; } }, a || {})); return el('label', { class: 'cmx-fld' }, [el('span', {}, [t]), i]); };
  var lines = goods(v), xtra = (v.items || []).filter(function (i) { return i && (i.sku === '_x' || i.sku === '_d'); }), K = A().kit(), dp = function (k, t) { return el('div', { class: 'cmx-fld' }, [el('span', {}, [t]), el('div', { class: 't2 cmx-dp' }, [K.datePick({ value: F[k] || '', min: new Date().toISOString().slice(0, 10), title: t, onChange: function (d) { F[k] = d || ''; } })])]); };
  var form = P.act === 'ship' ? el('div', { class: 'rqx-fm' }, [inp('carrier', 'شركة الشحن'), inp('tracking', 'رقم التتبع', { dir: 'ltr' }), dp('eta', 'موعد الوصول المتوقع'), btn('حفظ الشحن', { cls: 'pri', ic: 'check', disabled: P.busy, on: function () { go('ship', { carrier: F.carrier || '', tracking: String(F.tracking || '').trim(), eta: F.eta || '' }); } })])
    : P.act === 'cancel' ? el('div', { class: 'rqx-fm' }, [inp('reason', 'سبب الإلغاء'), btn('تأكيد الإلغاء', { cls: 'red', disabled: P.busy, on: function () { if (String(F.reason || '').trim().length < 4) { toast('اكتب سبب الإلغاء', '', 'saffron'); return; } go('cancel', { reason: F.reason.trim() }); } })])
    : v.status === 'quote' ? el('div', { class: 'rqx-fm' }, lines.map(function (l) { var i = el('input', { class: 'cmx-in', dir: 'ltr', inputmode: 'decimal', value: F.prices[l.sku] || '', 'aria-label': 'سعر ' + l.t, oninput: function () { F.prices[l.sku] = i.value; } }); return el('label', { class: 'cmx-fld' }, [el('span', {}, ['سعر الوحدة — ' + l.t]), i]); }).concat([dp('until', 'صالح حتى'), btn('إصدار العرض', { cls: 'pri', ic: 'send', disabled: P.busy, on: function () { var p = {}, bad = false; lines.forEach(function (l) { p[l.sku] = Number(String(F.prices[l.sku] || '').replace(/,/g, '')); if (!(p[l.sku] > 0)) bad = true; }); if (bad) { toast('أكمل أسعار المنتجات', '', 'saffron'); return; } if (!/^\d{4}-\d{2}-\d{2}$/.test(F.until) || F.until < new Date().toISOString().slice(0, 10)) { toast('راجع تاريخ الصلاحية', 'التاريخ ماضٍ أو غير صحيح.', 'saffron'); return; } go('offer', { prices: p, until: F.until, extras: [], disc: 0, disc_label: '' }); } })])) : null;
  var act = [NX ? btn(NX[1], { cls: 'pri', ic: NX[2], disabled: P.busy, on: function () { if (NX[0] === 'ship') { P.act = P.act === 'ship' ? '' : 'ship'; paint(P); } else go(NX[0]); } }) : null, open ? btn('إلغاء الطلب', { cls: 'redl', disabled: P.busy, on: function () { P.act = P.act === 'cancel' ? '' : 'cancel'; paint(P); } }) : null].filter(Boolean), s = v.ship || {};
  return [act.length || form ? el('section', { class: 'cmx-card rqx-act' }, [act.length ? el('div', { class: 'cmx-row' }, act) : null, form]) : null,
    el('section', { class: 'cmx-card rqx-kv' }, kv([['السداد', { paid: 'مدفوع', unpaid: 'غير مدفوع', refunded: 'مسترد' }[v.pay_status] || '—'], ['الاستلام', o.recv || '—'], ['الإجمالي', o.total || v.total ? sar(o.total || v.total) : 'لم يُسعَّر'], v.offer_until ? ['صالح حتى', day(v.offer_until)] : null, s.carrier ? ['شركة الشحن', s.carrier] : null, s.tracking ? ['رقم التتبع', ltr(s.tracking)] : null, v.reason ? ['سبب الإلغاء', v.reason] : null])),
    el('section', { class: 'cmx-card rqx-vs' }, [el('b', {}, ['المنتجات']), el('div', {}, lines.map(function (l) { return el('div', { class: 'rqx-v' }, [el('b', {}, [l.t]), pill('× ' + num(l.q), 'slate'), l.sum ? sar(l.sum) : pill('يُسعَّر', 'saffron'), l.o ? el('small', {}, [l.o]) : null]); }).concat(xtra.map(function (i) { return el('div', { class: 'rqx-v' }, [el('b', {}, [i.t || (i.sku === '_d' ? 'الخصم' : 'بند')]), sar(i.total)]); })))])];
}

/* ════════ حماية فترة التجربة ════════
 * GUARD.why — سبب المنع حين تكون الشاشة المفتوحة للاطلاع. طبقتان: لا نقر ولا كتابة داخل المحرّك إلا للتنقل، ولا طلب حفظ يخرج من المتصفح. */
var NAVOK = '[role=tab],summary,.eg13-st,.eg13-tool,.eg10-seg button,.stx-h,.syx-c,.cmx-ac-h,.t2-sec-h,.cr-link,.rqx-ok';
var TXTOK = /^(معاينة|تنزيل|السجل|التفاصيل|إغلاق|نسخ|ملف العميل|السابق|التالي)/;
function deny(e) { if (e) { e.preventDefault(); e.stopImmediatePropagation(); } if (Date.now() - GUARD.at > 1500) { GUARD.at = Date.now(); toast('للاطلاع فقط', GUARD.why, 'saffron'); } }
function guard(box) {
  ['click', 'change', 'input', 'beforeinput', 'submit', 'drop', 'paste', 'mousedown', 'keydown'].forEach(function (ev) { box.addEventListener(ev, function (e) {
    if (!GUARD.why || GUARD.own) return; var t = e.target, act = t.closest && t.closest('button,a,input,select,textarea,label,[contenteditable=true],[role=button],[role=switch]');
    if (ev === 'keydown') { if (!t.closest('input,select,textarea,[contenteditable=true]') || e.key === 'Tab') return; return deny(e); }
    if (ev === 'mousedown') { if (t.closest('select')) deny(e); return; }
    if (ev === 'click') { if (!act || t.closest(NAVOK)) return; if (act.matches('button,a,[role=button]') && TXTOK.test((act.textContent || '').trim())) return; return deny(e); }
    deny(e); }, true); });
}
/* الأصل المنع: كل نداء خادم يخص هذه الأقسام يُمنع ما لم يكن في قائمة القراءة (تُحقِّق منها في القاعدة) */
var WR = /\/admin\/api\/(crq|crq-[a-z]+|pq|pqa|store|fees|banks|msg|elig|settle|contracts|contract-files|bonds|quotations|service-requests|send-center|reminders|clauses|notify|cjob|btr|payouts|pay)(\/|\?|$)/, RD = /(preview|sample)/;
var WF = /\/rpc\/((?:admin_)?(?:sr|elig|settle|quotations?|contracts?|payment|msg|job|tl|doc_template|sla|pq|crq|bond|guar|product|platform_settings)_[a-z0-9_]+)$/;
var READ = ' admin_contract_admin_state admin_contracts_paid_open admin_contracts_pending_admin admin_elig_board admin_elig_guar admin_elig_hub admin_elig_notes admin_elig_ob_cfg admin_elig_quote_get admin_elig_quote_preview admin_elig_quote_ready admin_elig_quotes admin_elig_replies admin_elig_sign_log admin_elig_stage_list admin_elig_texts admin_job_data admin_job_rules admin_msg_list admin_msg_stage_templates admin_pq_asg_board admin_quotation_detail admin_quotations_list admin_settle_calc admin_settle_ctx admin_settle_draft_get admin_settle_sign admin_sr_asg_board admin_sr_flow admin_sr_msgs admin_sr_staff contract_readiness contract_readiness_for contract_signature_gate contract_signature_package doc_template_versions_list elig_doc_merge elig_doc_norm elig_eq_tpl elig_msg_map elig_policy_get elig_products_list elig_quote_valid_days elig_ui job_doc_meta pq_asg_open quotation_next_statuses settle_ben_until settle_quote_tpl tl_client_search tl_ent_list tl_get tl_list tl_ok platform_settings_list platform_settings_get ';
function writes(p) { if (WR.test(p)) return !RD.test(p); var m = p.match(WF); return !!m && READ.indexOf(' ' + m[1] + ' ') < 0; }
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
function loadK(P, k, force) { var K = KIND[k]; if (K.only || P['ld' + k]) return; P['ld' + k] = true;
  testIds().then(function () { return K.load({ force: !!force, soft: P.soft }); }).then(function (L) { P.rows[k] = L; P['at' + k] = Date.now(); P.err[k] = ''; if (P.cur && P.k === k) P.cur = L.filter(function (r) { return r.id === P.cur.id; })[0] || P.cur; }, function (e) { P.err[k] = (e && e.message) || 'تعذّر التحميل.'; }).then(function () { P['ld' + k] = false; if (P.R.isConnected) paint(P, true); }); }
function loadAll(P) { P.kinds.forEach(function (k) { if (!P.rows[k] || Date.now() - (P['at' + k] || 0) > 60000) loadK(P, k, !!P.rows[k]); }); }
function refresh(P) { loadK(P, P.k, true); }

/* مغادرة الطلب أو الإعداد: يعود المحرّك القائم إلى قائمته، فيفتح قسم «الطلبات والعقود» كما كان */
function leave(P) { if (P.off && P.box) { try { P.off(P.box); } catch (e) { void e; } } P.off = null; if (P.mo) { P.mo.disconnect(); P.mo = null; } P.box = null; P.boxK = ''; P.pgk = ''; GUARD.why = ''; GUARD.nw = ''; P.act = ''; }
function to(P, v, x) { var go = function () { leave(P); P.v = v; P.st = null; P.sub = 0; P.tool = ''; P.si = 0; P.cur = v === 'item' ? x : null; P.nk = v === 'new' ? x || '' : ''; P.hit = null; paint(P); top(P); }; if (P.v === 'set' && window.__setx) window.__setx.leave(go); else go(); }
function top(P) { requestAnimationFrame(function () { if (P.map) { var u = P.R.querySelector('.rqm-un'); if (u && P.v !== 'list') { var z = u.getBoundingClientRect().top; if (z > window.innerHeight * .7 || z < 60) window.scrollBy({ top: z - window.innerHeight * .4, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } return; }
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
  P.pgk2 = { elig: 'cu-elig', eq: 'cu-elig', settle: r.crq ? '' : 'cu-svc', merge: r.svc ? 'cu-svc' : '' }[P.k] || ''; var hb = host(P, 'i:' + P.k + ':' + r.id, 'is-item is-' + P.k + (P.pgk2 === 'cu-svc' ? ' is-svc' : ''), function () { return K.open(r, P); }, K.off, why, P.pgk2 === 'cu-svc' ? '.sr-full,.sr-full-top' : K.see); P.pgk = P.pgk2; return [h, hb]; }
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

/* ════════ «الطلبات»: خريطة المسارات (اعتمدها المشرف العام 2026-12-23) ════════
 * كل نوع خط بلونه، ومراحله محطات، والطلبات المفتوحة تقف على محطتها. الخريطة وحدها الملخص والتبويب والتصفية ومسار الطلب،
 * وتحتها مساحة واحدة: القائمة أو الطلب أو الإعدادات أو الإنشاء. محتوى كل محطة من المحرّك القائم بلا إطاره (display:contents) فلا صفحة داخل صفحة. */
IC.truck = IC.truck || 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.500 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'; IC.home = IC.home || 'M4 11l8-7 8 7v9h-5v-6H9v6H4z';
var LN = {
  elig: { c: '#22C3BD', s: [['الطلب', 'list', 'req'], ['القرار', 'check', 'dec'], ['الضمانات', 'shield', 'grt'], ['عرض السعر', 'coin', 'qt'], ['الإرسال', 'send', 'snd'], ['الإدارة والتنفيذ', 'bld', 'adm']], at: [0, 1, 3, 4, 4, 5, 5, 5], tools: ['msg', 'log'] },
  settle: { c: '#F5A83C', s: [['الاستلام', 'tray'], ['المراجعة', 'search'], ['القرار', 'check'], ['السداد والإغلاق', 'lock']], at: [0, 1, 2, 3, 3], tools: ['msg', 'log'] },
  defer: { c: '#9A86FF', s: [['الطلب', 'list', 'req'], ['القرار', 'check', [['الموعد والرسوم', 'calc'], ['الضمانات', 'guar'], ['ملحق التأجيل', 'doc']]], ['موافقة العميل', 'user', 'page'], ['التوقيع', 'pen', 'page'], ['التنفيذ', 'flag', 'log']], at: [0, 1, 2, 3, 4, 4], tools: ['chat', 'log'] },
  merge: { c: '#56B8F5', s: [['الطلب', 'list', [['ما طلبه العميل', 'req'], ['العقود', 'mgc'], ['المنتج', 'prod']]], ['القرار', 'check', [['الحسبة', 'calc'], ['الضمانات', 'guar'], ['عقد التوحيد', 'doc']]], ['موافقة العميل', 'user', 'page'], ['التوقيع', 'pen', 'page'], ['التنفيذ', 'flag', 'log']], at: [0, 1, 2, 3, 4, 4], tools: ['chat', 'log'] },
  store: { c: '#FF8370', s: [['جديد', 'bag'], ['مؤكَّد', 'check'], ['التجهيز', 'box'], ['الشحن', 'send'], ['في الطريق', 'truck'], ['التسليم', 'home']], at: [0, 1, 2, 3, 4, 5, 5], tools: ['log'] }
};
var ENT = { req: /^الطلب/, calc: /^(القرار|الحسبة)/, guar: /^الضمانات/, doc: /^المستند/, page: /^صفحة العميل/, chat: /^المراسلات/, log: /^السجل/, mgc: /^توحيد العقود/, prod: /^طلب المنتج/ };
var GR = [['us', 'علينا الآن'], ['cl', 'عند العميل'], ['ok', 'اكتملت'], ['no', 'أُغلقت']];
function at(k, r) { var l = LN[k]; return r.step == null || r.step < 0 ? (r.g === 'no' ? 0 : l.s.length - 1) : l.at[Math.min(r.step, l.at.length - 1)]; }
function live(r) { return r.g === 'us' || r.g === 'cl'; }
function ini(r) { return String(r.name).trim().charAt(0) || '؟'; }
function engine(P) { var r = P.cur; return P.k === 'store' || !r || r.crq ? '' : P.k === 'elig' ? 'elig' : P.k === 'settle' || r.svc ? 'svc' : 'crq'; }

function theMap(P) {
  var S = ls(P), item = P.v === 'item' && P.cur;
  return el('section', { class: 'rqm', 'aria-label': 'خريطة الطلبات' }, [el('div', { class: 'rqm-top' }, [el('span', { class: 'rqm-key' }, [el('i', { class: 'is-us' }), 'علينا']), el('span', { class: 'rqm-key' }, [el('i'), 'عند العميل']), el('span', { class: 'rqm-sp' }),
    btn('', { cls: 'glass ic', ic: 'refresh', aria: 'تحديث', disabled: !!P['ld' + P.k], on: function () { loadK(P, P.k, true); paint(P, true); } }), btn('', { cls: 'glass ic', ic: 'gear', aria: 'إعدادات ' + KIND[P.k].t, on: function () { to(P, 'set'); } }), btn('طلب جديد', { cls: 'rqm-new', ic: 'plus', on: function () { to(P, 'new', ''); } })])].concat(P.kinds.map(function (k) {
    var l = LN[k], K = KIND[k], on = P.k === k, r = on && item ? P.cur : null, rows = P.rows[k], cnt = function (g) { return rows ? num(rows.filter(function (x) { return x.g === g; }).length) : P.err[k] ? '—' : '…'; }, cur = r ? at(k, r) : -1;
    var pick = function (fn) { return function () { var go = function () { var same = P.k === k; leave(P); P.k = k; P.v = 'list'; P.cur = null; fn(ls(P), same); if (P.err[k]) loadK(P, k); paint(P); }; if (P.v === 'set' && window.__setx) window.__setx.leave(go); else go(); }; };
    return el('div', { class: 'rqm-l' + (on ? ' is-on' : '') + (r ? ' is-ride' : ''), style: '--c:' + l.c }, [
      el('button', { type: 'button', class: 'rqm-h', 'aria-pressed': on ? 'true' : 'false', 'data-live-ok': '', onclick: pick(function (s) { s.s0 = null; s.g = ''; s.q = ''; }) }, [tile(K.ic, K.tone, on ? 44 : 34), el('span', {}, [K.t])]),
      el('div', { class: 'rqm-t' }, l.s.map(function (s, i) {
        var here = r ? (i === cur && live(r) ? [r] : []) : (rows || []).filter(function (x) { return live(x) && at(k, x) === i; }), done = r && (r.g === 'ok' || i < cur), sel0 = r ? !P.tool && P.st === i : on && P.v === 'list' && S.s0 === i;
        return el('div', { class: 'rqm-s' + (done ? ' is-dn' : '') + (r && i === cur ? ' is-cu' : '') + (sel0 ? ' is-se' : '') }, [
          el('button', { type: 'button', class: 'rqm-d', 'aria-label': K.t + ' — ' + s[0] + (here.length ? ' (' + here.length + ')' : ''), 'data-live-ok': '', onclick: r ? function () { station(P, i); } : pick(function (q, same) { q.s0 = same && q.s0 === i ? null : i; q.g = ''; }) }, [el('i')]),
          here.length ? el('div', { class: 'rqm-k', id: r ? 'rqm-train' : null }, here.slice(0, 3).map(function (x) { return el('button', { type: 'button', class: x.g === 'us' ? 'is-us' : '', title: x.name, 'aria-label': x.name + ' — ' + s[0], 'data-live-ok': '', onclick: r ? function () { station(P, i); } : function () { P.k = k; to(P, 'item', x); } }, [ini(x)]); }).concat(here.length > 3 ? el('em', {}, ['+' + num(here.length - 3)]) : null)) : null,
          el('span', { class: 'rqm-n' }, [s[0]])]); })),
      el('div', { class: 'rqm-e' }, [['ok', 'اكتملت'], ['no', 'أُغلقت']].map(function (g) { return el('button', { type: 'button', 'data-live-ok': '', onclick: pick(function (q) { q.s0 = null; q.o = {}; q.o[g[0]] = 1; }) }, [el('span', {}, [g[1]]), el('b', {}, [cnt(g[0])])]); }))]); })));
}

/* ── القائمة: تذاكر ── */
function ticket(P, r) { var l = LN[P.k], s = l.s[at(P.k, r)], end = r.g === 'ok' || r.g === 'no'; return el('button', { type: 'button', class: 'rqm-tk', style: '--c:' + l.c, 'data-live-ok': '', onclick: function () { to(P, 'item', r); } }, [
  el('span', { class: 'rqm-b' }, [el('i', { class: 'rqm-av', 'aria-hidden': 'true' }, [ini(r)]), el('span', { class: 'rqm-nm' }, [el('b', {}, [r.name]), el('small', {}, [ltr(r.no)])]), el('span', { class: 'rqm-do is-' + r.g }, [r.st]), Number(r.amt) ? el('span', { class: 'rqm-am' }, [ltr(money(r.amt))]) : null]),
  el('span', { class: 'rqm-x' }, [tile(r.g === 'ok' ? 'check' : r.g === 'no' ? 'x' : s[1], r.g === 'ok' ? 'green' : r.g === 'no' ? 'slate' : KIND[P.k].tone, 36), el('span', {}, [el('b', {}, [end ? (r.g === 'ok' ? 'اكتمل' : 'مغلق') : s[0]]), el('small', {}, [day(r.at)])])])]); }
function rowsOf(P) {
  var S = ls(P), all = P.rows[P.k], K = KIND[P.k]; if (P.err[P.k] && !all) return [el('div', { class: 'rqm-no' }, [tile('alert', 'red', 52), el('b', {}, [P.err[P.k]]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { P.err[P.k] = ''; loadK(P, P.k); paint(P); } })])]; if (!all) return [wait()];
  var q = norm(S.q), L = all.filter(function (r) { return (S.s0 == null || (live(r) && at(P.k, r) === S.s0)) && (!q || q.split(' ').every(function (w) { return norm(r.name + ' ' + r.no + ' ' + (r.sub || '')).indexOf(w) >= 0; })); });
  L.sort({ new: function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); }, up: function (a, b) { return String(b.up || '').localeCompare(String(a.up || '')); }, old: function (a, b) { return String(a.at || '').localeCompare(String(b.at || '')); }, amt: function (a, b) { return (Number(b.amt) || 0) - (Number(a.amt) || 0); }, name: function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); } }[S.s]);
  if (!L.length) return [el('div', { class: 'rqm-no' }, [tile(all.length ? 'search' : K.ic, 'slate', 54), el('b', {}, [S.s0 != null ? 'لا طلب واقف في هذه المحطة' : q ? 'لا طلب بهذا الاسم أو الرقم' : 'لا طلبات بعد'])])];
  var O = S.o || {}, act = L.some(live), out = []; S.pp = S.pp || {};
  GR.forEach(function (g) { var x = L.filter(function (r) { return r.g === g[0]; }); if (!x.length) return; var on = q ? true : O[g[0]] !== undefined ? !!O[g[0]] : S.o && !live({ g: g[0] }) ? false : live({ g: g[0] }) || !act, al = S.z === 'all', per = al ? x.length : Number(S.z), n = Math.ceil(x.length / per), p = Math.min(S.pp[g[0]] || 1, n), set = function (v) { return function () { S.pp[g[0]] = v; redo(P); }; };
    out.push(el('button', { type: 'button', class: 'rqm-g', 'aria-expanded': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { S.o = Object.assign({}, S.o); S.o[g[0]] = on ? 0 : 1; redo(P); } }, [g[1], el('em', {}, [num(x.length)]), ic(on ? 'up' : 'down', 18, 2.4)]));
    if (on) out.push(el('div', { class: 'rqm-ts' }, x.slice((p - 1) * per, p * per).map(function (r) { return ticket(P, r); }).concat(n > 1 ? el('div', { class: 'rqm-pg' }, [el('span', {}, [num(p) + ' من ' + num(n)]), btn('السابق', { disabled: p <= 1, on: set(p - 1) }), btn('التالي', { disabled: p >= n, on: set(p + 1) })]) : null))); });
  return out;
}
function redo(P) { var h = P.R.querySelector('.rqm-rows'); if (h) h.replaceChildren.apply(h, rowsOf(P)); }
function theList(P) { var S = ls(P), i = el('input', { type: 'search', value: S.q, placeholder: 'الاسم أو الرقم', 'aria-label': 'بحث', 'data-fk': P.key + ':q', oninput: function (e) { S.q = e.target.value; S.pp = {}; clearTimeout(P.qt); P.qt = setTimeout(function () { redo(P); }, 160); } });
  return [el('div', { class: 'rqm-bar' }, [el('h2', {}, [S.s0 != null ? 'الواقفة في «' + LN[P.k].s[S.s0][0] + '»' : 'طلبات ' + KIND[P.k].t]), S.s0 != null ? btn('كل المحطات', { cls: 'sm', ic: 'x', on: function () { S.s0 = null; paint(P); } }) : null, el('label', { class: 'rqm-q' }, [ic('search', 18), i]), sel(S.s, [['new', 'الأحدث أولًا'], ['up', 'آخر تحديث'], ['old', 'الأقدم أولًا'], ['amt', 'الأعلى مبلغًا'], ['name', 'حسب الاسم']], function (v) { S.s = v; paint(P); }, 'الترتيب'), sel(S.z, [['10', 'عرض 10'], ['20', 'عرض 20'], ['50', 'عرض 50'], ['100', 'عرض 100'], ['all', 'الكل']], function (v) { S.z = v; S.pp = {}; paint(P); }, 'عدد الصفوف')]), el('div', { class: 'rqm-rows' }, rowsOf(P))]; }

/* ── الطلب ── */
function subs(P) { var s = LN[P.k].s[P.st][2]; return Array.isArray(s) && !(P.cur && P.cur.svc) ? s : null; }
function want(P) { var l = LN[P.k], e = engine(P); if (P.tool) return e === 'svc' ? P.tool : P.k === 'elig' ? P.tool : P.tool === 'msg' ? 'chat' : P.tool; if (e === 'svc') return 'work'; var s = l.s[P.st][2], a = subs(P); return a ? a[P.sub][1] : s; }
function sync(P) { /* المحرّك يعرض محتوى المحطة المختارة */
  var b = P.box, e = engine(P), t = want(P); if (!b || !e || P.en === t) return; P.en = t;
  if (e === 'elig') { X().eligOpen(P.cur.id, t); var n = X().page('cu-elig'), o = b.lastElementChild; if (n && n !== o) { if (o) o.replaceWith(n); else b.appendChild(n); } return; }
  var re = e === 'svc' ? { work: /^العمل/, msg: /^المراسلة/, log: /^مسار/ }[t] : ENT[t], cs = e === 'svc' ? '.tqn-st-b' : '.cr-tabs button';
  until(b, function () { return P.en !== t || clickIn(b, re, cs); }); }
function station(P, i, j) { P.st = i; P.sub = j || 0; P.tool = ''; paint(P); top(P); }
function dl(L) { return el('dl', { class: 'rqm-dl' }, L.filter(function (x) { return x && x[1] !== '' && x[1] != null; }).map(function (x) { return el('div', {}, [el('dt', {}, [x[0]]), el('dd', {}, [x[1]])]); })); }
function nval(t) { var m = String(t || '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? Number(m[0]) : 0; }
function fld(x, re) { var f = (x.fields || []).filter(function (z) { return z && re.test(z[0]); })[0]; return f ? f[1] : ''; }
function svg(h, vb, t) { var d = document.createElement('div'); d.className = 'rqm-v'; d.innerHTML = '<svg viewBox="' + vb + '" role="img" aria-label="' + String(t).replace(/[<>"&]/g, '') + '">' + h + '</svg>'; return d; }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* من المتبقي إلى ما يدفعه العميل */
function strip(rem, pay) { if (!(rem > 0) || !(pay > 0) || pay > rem) return null; var d = rem - pay, h = Math.max(6, 190 * d / rem);
  return svg('<rect x="410" y="10" width="190" height="200" rx="18" fill="#0A1F44"/><path d="M410 10H210V' + (10 + h) + 'H410Z" fill="#F0962A"/><path d="M410 ' + (12 + h) + 'H210V210H410Z" fill="var(--sf3)"/><rect x="20" y="' + (10 + h) + '" width="190" height="' + (200 - h) + '" rx="18" fill="#178A57"/><g font-size="19" font-weight="600" text-anchor="middle"><text x="505" y="106" fill="#fff">المتبقي</text><text x="505" y="136" fill="#fff" font-size="22">' + money(rem) + '</text><text x="310" y="120" fill="var(--ink)">الخصم</text><text x="310" y="150" fill="var(--ink)" font-size="22">' + money(d) + '</text><text x="115" y="120" fill="#fff">يدفع</text><text x="115" y="152" fill="#fff" font-size="25">' + money(pay) + '</text></g>', '0 0 620 220', 'المتبقي ' + money(rem) + '، الخصم ' + money(d) + '، يدفع ' + money(pay)); }
/* أين تنتقل الدفعة */
function calendar(d) { var Q = ((d.result || {}).rows || []).filter(function (z) { return z && z.due_before && z.due_after; }), mvd = Q.filter(function (z) { return z.due_after !== z.due_before; }); /* المحسوب أولًا: قبل التأجيل وبعده كما في الجدول المعتمد */
  if (mvd.length) return days(Q.map(function (z) { return { d: z.due_before, n: z.seq, c: z.due_after !== z.due_before ? 'is-f' : '' }; }).concat(mvd.map(function (z) { return { d: z.due_after, n: z.seq, c: 'is-t' }; })), true);
  var P = (d.payments || []).filter(function (p) { return p && p.due; }), T = d.payment_ids || []; if (!P.length || !T.length) return null; var R = (d.result || {}).rows || [], mv = {}, step = Number((d.proposal || {}).months) || 0;
  T.forEach(function (id) { var o = P.filter(function (p) { return p.pid === id; })[0]; if (!o) return; var n = R.filter(function (z) { return z && (z.pid === id || (z.k && z.k === id)); })[0], to = n && n.due; if (!to && step) { var a = o.due.split('-').map(Number), e = new Date(Date.UTC(a[0], a[1] - 1 + step, 1)), last = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 0)).getUTCDate(); e.setUTCDate(Math.min(a[2], last)); to = e.toISOString().slice(0, 10); } if (to && to !== o.due) mv[id] = { o: o, to: to }; });
  if (!Object.keys(mv).length) return null; var cells = []; P.forEach(function (p) { cells.push({ d: p.due, n: p.seq, c: mv[p.pid] ? 'is-f' : p.paid ? 'is-p' : '' }); }); Object.keys(mv).forEach(function (id) { cells.push({ d: mv[id].to, n: mv[id].o.seq, c: 'is-t' }); });
  return days(cells, (d.result || {}).ok); }
function days(cells, ok) {
  cells.sort(function (a, b) { return a.d.localeCompare(b.d) || (a.c === 'is-t' ? 1 : -1); }); var f = cells.findIndex(function (c) { return c.c === 'is-f'; }), t = cells.length - 1 - cells.slice().reverse().findIndex(function (c) { return c.c === 'is-t'; }), a = Math.max(0, Math.min(f, t) - 1), z = Math.max(a + 8, Math.max(f, t) + 2);
  return el('div', { class: 'rqm-cal', role: 'img', 'aria-label': 'موضع الدفعة قبل التأجيل وبعده' }, cells.slice(a, z).map(function (c) { return el('div', { class: c.c }, [el('small', {}, [c.c === 'is-t' ? (ok ? 'الموعد الجديد' : 'طلب العميل') : c.c === 'is-f' ? 'كانت هنا' : '']), el('i', {}, [num(c.n)]), el('span', {}, [day(c.d)])]); })); }
/* عقود ومنتج تصبّ في عقد واحد */
function flow(d) { var r = d.result || {}, S = (r.contracts || []).map(function (c) { return [c.no, c.remain, '#0A1F44', '#fff']; }); if (!S.length) { var no = d.sel || (d.proposal || {}).contracts || []; S = (d.contracts || []).filter(function (c) { return no.indexOf(c.no) >= 0; }).map(function (c) { return [c.no, c.remain, '#0A1F44', '#fff']; }); }
  if (r.product && r.product.on) S.push(['منتج إضافي', r.product.value, '#F0962A', '#2B1600']); if (!S.length) return null; var n = S.length, H = n * 80, m = H / 2, out = '';
  S.forEach(function (c, i) { var y = i * 80 + 36; out += '<path d="M400 ' + y + 'C310 ' + y + ' 310 ' + m + ' 225 ' + m + '" stroke="var(--c)" stroke-width="22" fill="none" opacity=".45"/>'; });
  S.forEach(function (c, i) { out += '<g font-size="17" font-weight="600" text-anchor="middle"><rect x="395" y="' + (i * 80 + 4) + '" width="222" height="64" rx="16" fill="' + c[2] + '"/><text x="506" y="' + (i * 80 + 31) + '" fill="' + c[3] + '" direction="' + (/^[A-Z]/.test(c[0]) ? 'ltr' : 'rtl') + '">' + esc(c[0]) + '</text><text x="506" y="' + (i * 80 + 56) + '" fill="' + c[3] + '">' + money(c[1]) + '</text></g>'; });
  return svg(out + '<g font-weight="600" text-anchor="middle" fill="#fff"><rect x="6" y="' + (m - 52) + '" width="226" height="104" rx="24" fill="#178A57"/><text x="119" y="' + (m - 10) + '" font-size="17">العقد الموحّد</text><text x="119" y="' + (m + 27) + '" font-size="26">' + (r.total ? money(r.total) : 'بعد الحسبة') + '</text></g>', '0 0 622 ' + Math.max(H, 108), n + ' تصبّ في عقد واحد'); }
function road(r) { var n = r.g === 'ok' ? 5 : Math.max(0, r.step), x = 590 - n * 112; return svg('<path d="M20 86H600" stroke="var(--sf3)" stroke-width="20" stroke-linecap="round"/><path d="M' + (n ? x : 590) + ' 86H600" stroke="var(--c)" stroke-width="20" stroke-linecap="round"/><path d="M30 86H590" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/><g transform="translate(' + (x - 34) + ',4) scale(2.7)" fill="none" stroke="var(--ink)" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="' + IC[n < 3 ? 'box' : n < 5 ? 'truck' : 'home'] + '"/></g>', '0 0 620 104', LN.store.s[n][0]); }
/* الرسم الذي يشرح المحطة — من بيانات الطلب نفسها */
function visual(P, host) { var r = P.cur, w = want(P), k = P.k; if (P.tool) return;
  if (engine(P) === 'crq' && (w === 'calc' && k === 'defer' || w === 'mgc' || (w === 'calc' && k === 'merge'))) { var put = function (d) { if (P.cur && P.cur.id === r.id && want(P) === w) { var n = k === 'defer' ? calendar(d) : flow(d); if (n) host.replaceChildren(n); } }; api('GET', '/admin/api/crq/' + r.id).then(function (j) { if (j && j.req) put(j.req); }, function () { }); } }
function native(P) { var r = P.cur, l = LN[P.k], c = at(P.k, r), i = P.st, x = r.x || {};
  if (P.tool === 'log' && (r.so || engine(P) === 'svc')) { var L = r.so ? (r.so.r.log || []) : x.log || []; return [el('ol', { class: 'rqm-log' }, L.length ? L.slice().reverse().map(function (g) { return el('li', {}, [el('b', {}, [String(g.t || g[1] || g.msg || g.act || '')]), el('small', {}, [day(g.at || g[0])])]); }) : [el('li', {}, [el('b', {}, ['لا أحداث مسجّلة'])])])]; }
  var none = function () { return [el('div', { class: 'rqm-no' }, [tile('clock', 'slate', 48), el('b', {}, ['لم يصل الطلب إلى هذه المحطة'])])]; };
  if (P.k === 'store') return [road(r)].concat(live(r) && i > c ? none() : i === c ? soView(r, P) : soView(r, P).slice(1)); /* الإجراء في محطته وحدها */
  if (r.crq) { var q = r.crq; return i === 0 ? [dl([['العقد', ltr(q.ct)], ['تاريخ الطلب', day(q.at)], ['الدفعات', num(q.n)]])] : i === 1 ? [strip(q.b, q.pd) || dl([['قيمة الدفعات', sar(q.b)], ['المدفوع', sar(q.pd)]])] : i === 2 ? [dl([['مبلغ السداد', sar(q.pd)], ['الخصم', q.b > q.pd ? sar(q.b - q.pd) : 'بلا خصم']])] : [dl([['أُغلق بتاريخ', day(q.done)], ['المدفوع', sar(q.pd)], ['الدفعات المسدَّدة', num(q.n)]])]; }
  if (P.k === 'settle' && i !== c) { var F = x.fields || [], rem = nval(fld(x, /المتبقي/)), pay = nval(fld(x, /مبلغ السداد/)); if (i === 0) return [dl(F.filter(function (f) { return f && !/فاتورة|مبلغ السداد|تاريخ السداد|صالح/.test(f[0]); }).concat([['تاريخ الطلب', day(r.at)]]))];
    if (i === 1) return [strip(rem, pay) || dl([['المتبقي', rem ? sar(rem) : 'غير مسجّل'], ['مبلغ السداد', pay ? sar(pay) : 'لم يُحدَّد بعد']])]; if (i === 2) return [pay ? dl(F.filter(function (f) { return f && /فاتورة|مبلغ السداد|تاريخ السداد|صالح/.test(f[0]); })) : el('div', { class: 'rqm-no' }, [tile('clock', 'slate', 48), el('b', {}, ['لم تصدر فاتورة السداد بعد'])])]; return none(); }
  return null; }
function sheet(P) {
  var r = P.cur, k = P.k, l = LN[k], K = KIND[k], e = engine(P), free = !TRIAL || r.test; if (P.st == null) P.st = at(k, r);
  var s = l.s[P.st], nat = native(P), T = P.tool === 'log' ? ['السجل', 'hist', 'navy'] : P.tool ? ['المراسلات', 'chat', 'sky'] : [s[0], s[1], K.tone], why = free ? '' : 'هذا طلب عميل حقيقي. الإجراء عليه في فترة التجربة من قسم «الطلبات والعقود».', vis = el('div', { class: 'rqm-vis' }), body;
  if (P.k === 'store') { GUARD.why = why; body = el('div', { class: 'rqm-nat rqx-eng' }, nat.filter(Boolean)); guard(body); }
  else { if (e && (!nat || P.box)) { r.tab0 = want(P); if (r.tab0 === 'work') r.tab0 = 'req'; var fresh = !P.box; body = host(P, 'i:' + k + ':' + r.id, 'is-item rqm-eng is-' + e, function () { if (e === 'elig') { X().eligOpen(r.id, want(P)); P.en = want(P); return X().page('cu-elig'); } return K.open(r, P); }, K.off, why, e === 'svc' ? '.sr-full,.sr-full-top' : K.see); P.pgk = e === 'elig' ? 'cu-elig' : e === 'svc' ? 'cu-svc' : ''; if (fresh && e !== 'elig') P.en = ''; if (!nat) sync(P); }
    if (nat) { body = [body || null, el('div', { class: 'rqm-nat' }, nat)]; } else visual(P, vis); }
  var tool = function (t, n, g, c) { return el('button', { type: 'button', class: 'rqm-lk', 'aria-pressed': P.tool === t ? 'true' : 'false', 'data-live-ok': '', onclick: function () { P.tool = P.tool === t ? '' : t; paint(P); top(P); } }, [tile(g, c, 30), el('span', {}, [n])]); }, tl = r.crq ? [] : l.tools, S = P.tool ? null : subs(P);
  return el('article', { class: 'rqm-sh' + (nat && !(P.k === 'store') ? ' is-nat' : ''), style: '--c:' + l.c }, [el('aside', { class: 'rqm-w' }, [
    el('button', { type: 'button', class: 'rqm-bk', 'data-live-ok': '', onclick: function () { to(P, 'list'); refresh(P); } }, [ic('right', 16, 2.6), 'كل طلبات ' + K.t]), el('span', { class: 'rqm-av is-lg', 'aria-hidden': 'true' }, [ini(r)]), el('div', {}, [el('h2', {}, [r.name]), el('small', {}, [ltr(r.no)])]),
    dl([['الحالة', r.st], r.sub ? [k === 'store' ? 'المنتج' : k === 'elig' ? 'المنتج' : 'العقد', el('bdi', {}, [r.sub])] : null, ['تاريخ الطلب', day(r.at)], r.who ? ['المسؤول', r.who] : null, TRIAL ? ['التجربة', r.test ? 'حساب تجربة' : 'للاطلاع فقط'] : null]),
    el('div', { class: 'rqm-ls' }, [k !== 'store' && tl.length ? tool('msg', 'المراسلات', 'chat', 'sky') : null, tl.length ? tool('log', 'السجل', 'hist', 'navy') : null, r.uid ? el('button', { type: 'button', class: 'rqm-lk', 'data-live-ok': '', onclick: function () { A().clientFile(r.uid); } }, [tile('user', 'teal', 30), el('span', {}, ['ملف العميل'])]) : null])]),
    el('div', { class: 'rqm-wk' }, [el('header', { class: 'rqm-wh' }, [tile(T[1], T[2], 46), el('h2', {}, [T[0]])]), S ? el('div', { class: 'rqm-sv', role: 'tablist' }, S.map(function (z, j) { return el('button', { type: 'button', role: 'tab', 'aria-selected': P.sub === j ? 'true' : 'false', 'data-live-ok': '', onclick: function () { station(P, P.st, j); } }, [z[0]]); })) : null, vis].concat(body))]); }

/* ── الإعدادات والإنشاء: المساحة نفسها ── */
function theSet(P) { var K = KIND[P.k], L = K.set(P).filter(Boolean), i = Math.min(P.si || 0, L.length - 1), it = L[i], why = TRIAL ? 'الإعدادات للاطلاع في فترة التجربة حتى لا يتأثر القسم الحالي.' : '', slim = P.R.clientWidth < 760;
  var pane = it.open ? host(P, 's:' + P.k + ':' + it.id, 'is-set rqm-set ' + (it.cls || ''), it.open, it.off, why) : el('p', { class: 'rqm-p' }, [it.s]);
  if (it.open && !it.wide) setTimeout(function () { try { window.__setx.dress(pane); } catch (e) { void e; } }, 0);
  return el('section', { class: 'rqm-sh is-set', style: '--c:' + LN[P.k].c }, [el('nav', { class: 'rqm-ix', 'aria-label': 'إعدادات ' + K.t }, [el('button', { type: 'button', class: 'rqm-bk', 'data-live-ok': '', onclick: function () { to(P, 'list'); } }, [ic('right', 16, 2.6), 'كل طلبات ' + K.t])].concat(L.map(function (x, j) { return [el('button', { type: 'button', class: 'rqm-ii', 'aria-pressed': j === i ? 'true' : 'false', 'data-live-ok': '', onclick: function () { if (j === i) return; var go = function () { leave(P); P.si = j; paint(P); }; if (window.__setx) window.__setx.leave(go); else go(); } }, [tile(x.ic || 'gear', K.tone, 32), el('span', {}, [x.t])]), slim && j === i ? el('div', { class: 'rqm-in' }, [pane]) : null]; }))), slim ? null : el('div', { class: 'rqm-wk' }, [el('header', { class: 'rqm-wh' }, [tile(it.ic || 'gear', K.tone, 46), el('h2', {}, [it.t]), TRIAL ? pill('للاطلاع فقط', 'slate') : null]), pane])]); }
function theNew(P) { var back = el('button', { type: 'button', class: 'rqm-bk', 'data-live-ok': '', onclick: function () { if (P.nk) to(P, 'new', ''); else to(P, 'list'); } }, [ic('right', 16, 2.6), P.nk ? 'أنواع الطلبات' : 'رجوع']);
  if (!P.nk) return el('section', { class: 'rqm-sh is-one', style: '--c:#0AA5AD' }, [el('div', { class: 'rqm-wk' }, [back, el('header', { class: 'rqm-wh' }, [el('h2', {}, ['ما نوع الطلب؟'])]), el('div', { class: 'rqm-kn' }, P.kinds.filter(function (k) { return KIND[k].nw; }).map(function (k) { return el('button', { type: 'button', 'data-live-ok': '', onclick: function () { P.k = k; to(P, 'new', k); } }, [tile(KIND[k].ic, KIND[k].tone, 66, true), el('span', {}, [KIND[k].t])]); }))])]);
  var b = create(P)[1], K = KIND[P.nk]; b.classList.add('rqm-mk'); return el('section', { class: 'rqm-sh is-one', style: '--c:' + LN[P.nk].c }, [el('div', { class: 'rqm-wk' }, [back, el('header', { class: 'rqm-wh' }, [tile(K.ic, K.tone, 46), el('h2', {}, ['طلب ' + K.t]), TRIAL ? pill('لحسابات التجربة فقط', 'teal') : null]), b])]); }

function paintMap(P, keepBox) {
  var m = P.R.querySelector('.rqm'), t0 = document.getElementById('rqm-train'), a = t0 && t0.getBoundingClientRect();
  if (keepBox && m) { m.replaceWith(theMap(P)); var t1 = document.getElementById('rqm-train'); if (a && t1) { var b = t1.getBoundingClientRect(), dx = a.left - b.left; if (Math.abs(dx) > 4) { t1.style.transition = 'none'; t1.style.transform = 'translate(calc(-50% + ' + dx + 'px),-50%)'; void t1.offsetWidth; t1.style.transition = ''; t1.style.transform = ''; } } return; }
  if (P.v === 'item' && !P.cur) P.v = 'list'; var y = window.scrollY, B = P.v === 'item' ? [sheet(P)] : P.v === 'set' ? [theSet(P)] : P.v === 'new' ? [theNew(P)] : theList(P);
  U.keep(function () { P.R.classList.add('is-map'); P.R.replaceChildren(theMap(P), el('div', { class: 'rqm-un' }, B)); }); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); }

/* ── نافذة الرسالة ── */
function toast(t, s, tone) { var o = document.getElementById('rqx-ovh'); if (o) o.remove(); var x = function () { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); }; o = el('div', { id: 'rqx-ovh', class: 'cmx syx', dir: 'rtl' }, [el('div', { class: 'cmx-ov is-t', onclick: function (e) { if (e.target === e.currentTarget) x(); } }, [el('div', { class: 'cmx-ok stx-ask', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t }, [tile(tone === 'green' ? 'check' : tone === 'red' ? 'x' : 'alert', tone || 'green', 62, true), el('b', {}, [t]), s ? el('p', {}, [s]) : null, btn('حسنًا', { cls: 'pri', on: x })])])]); document.body.appendChild(o); var b = o.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); } });
document.addEventListener('tq-key', function (e) { var n = document.getElementById('rqx-ovh'); if (n) n.remove(); PAGES.forEach(function (P) { if (e.detail !== P.key && (P.box || P.v !== 'list')) { leave(P); P.v = 'list'; P.cur = null; P.hit = null; } }); });

/* ── التسجيل ── */
function run(P) { return function () {
  window.__tqnSub = function () { if (!P.R.isConnected || P.v === 'list' || KIND[P.k].only) return null; var K = KIND[P.k], a = [[P.v === 'item' && P.cur ? P.cur.name : P.v === 'set' ? 'إعدادات ' + K.t : P.nw, null]]; if (P.kinds.length > 1) a.unshift([K.t, function () { to(P, 'list'); }]); a.root = function () { to(P, 'list'); }; a.noBack = true; return a; };
  if (X() && X().sup()) { loadAll(P); if (P.box && P.v === 'item' && P.pgk && !P.rd) { P.rd = true; try { var n = X().page(P.pgk), o = P.box.lastElementChild; if (n && n !== o) { if (o) o.replaceWith(n); else P.box.appendChild(n); } } finally { P.rd = false; } } } paint(P, true); return P.R; }; }
function reg() { var a = A(); if (!a || typeof a.page !== 'function') return false; PAGES.forEach(function (P) { a.page(P.key, P.t, P.g, run(P), ''); }); return true; }
if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
window.__rqX = { pages: PAGES, kinds: KIND, guard: GUARD };
})();
