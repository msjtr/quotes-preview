/* v2091 — «بوابة الدفع Paymob» (المالية) بالتصميم الجديد المعتمد 22/12/2026: الرأس والتبويبات ثابتة، وكل شيء يُفتح تحتها في الصفحة نفسها —
   قوائم مالية مجمّعة بالشهر، وقالب واحد لصفحة أي عنصر (رأس · أرقام · تفاصيل · الإجراءات في مكانها · المرتبط · السجل)، بلا نوافذ ولا ألواح جانبية.
   البيانات والإجراءات حقيقية من خادم المنصة (نفس الطلبات السابقة). */
(function () {
  'use strict';
  if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
  var T = function (g, c, cls) { var t = (window.__tqTile && window.__tqTile(g, c || 'teal')) || ''; return cls ? t.replace('class="t2-tile', 'class="t2-tile ' + cls) : t; };
  var I = function (g, s) { var d = (window.__PGL || {})[g]; return d ? '<svg class="gx-i" viewBox="0 0 256 256" width="' + (s || 16) + '" height="' + (s || 16) + '" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>' : ''; };
  var R2 = function (v) { return Math.round(v * 100) / 100; };
  var N = function (v) { v = Number(v) || 0; var s = Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return v < 0 ? '<bdi dir="ltr">−' + s + '</bdi>' : s; };
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var B = function (s) { return '<bdi dir="ltr">' + H(s) + '</bdi>'; };
  var WH = function (t) { return H(t).replace(/((?:ORD|TR-QT|TRA|TR-EL|OPP|PL|DEP|TP)-[\w-]+)/g, '<bdi dir="ltr">$1</bdi>'); };
  var sum = function (L, f) { return R2(L.reduce(function (s, x) { return s + (Number(f(x)) || 0); }, 0)); };
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* v2108: التواريخ بتوقيت السعودية (كانت بتوقيت غرينتش فتظهر عملية 1 ديسمبر «30 نوفمبر») */
  var KSA = function (s) { var d = new Date(s); return isNaN(d) ? d : new Date(+d + 3 * 3600e3); };
  var dD = function (s) { if (!s) return '—'; var d = KSA(s); return isNaN(d) ? H(s) : d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  var dS = function (s) { var d = KSA(s); return isNaN(d) ? '' : d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; };
  var tT = function (s) { var d = new Date(s); if (isNaN(d)) return ''; var h = (d.getUTCHours() + 3) % 24, mm = String(d.getUTCMinutes()).padStart(2, '0'); return (h % 12 || 12) + ':' + mm + (h < 12 ? ' ص' : ' م'); };
  var btn = function (t, a, o) { o = o || {}; return '<button type="button" class="gw-b' + (o.pri ? ' is-pri' : '') + (o.dng ? ' is-dng' : '') + (o.f ? ' is-f' : '') + (o.gh ? ' is-gh' : '') + (o.sm ? ' is-sm' : '') + '" data-a="' + a + '"' + (o.dis ? ' disabled' : '') + '>' + (o.g ? I(o.g, 16) : '') + '<span>' + t + '</span></button>'; };

  /* ===== البيانات — حقيقية من خادم المنصة ===== */
  var MT = { mada: 'مدى', visa: 'Visa', mc: 'Mastercard', apple: 'Apple Pay', stc: 'STC Pay', unk: 'غير محدد' };
  var RATE = { mada: 0.01, apple: 0.01, stc: 0.01, visa: 0.027, mc: 0.027, unk: 0.027 };
  var feeOf = function (a, m) { return R2(a * (RATE[m] || 0.027) + 1); };
  var ME = '';
  var OPS = [], XF = [], RQ = [], DF = [], LK = [], FL = [], PX = null, OV = null, CAN = {}, LOAD = { st: 'idle', err: '' };
  var OKST = ['ok', 'rev', 'held', 'add', 'part'];
  var isOk = function (o) { return OKST.indexOf(o.st) >= 0 || o.st === 'rf'; };
  var STL = { ok: ['ناجحة', 'ok', 'check-circle'], rev: ['تحتاج مراجعة', 'warn', 'warning'], rf: ['مستردة', 'info', 'arrow-counter-clockwise'], fail: ['فشلت', 'bad', 'x-circle'], pend: ['بلا تأكيد من Paymob', 'warn', 'hourglass-medium'],
    held: ['محجوز لمشاركة', 'vi', 'lock-key'], add: ['أُضيف للمحفظة', 'ok', 'wallet'], part: ['خُصم للمشاركة', 'ok', 'handshake'] };
  var KIND = { ctr: ['users-three', 'blue', 'العقود'], par: ['handshake', 'violet', 'الشركاء'], out: ['tray', 'saffron', 'خارج العقود'] };
  var PK = { wal: 'شحن المحفظة', opp: 'مشاركة في فرصة' };
  var OCN = { test: 'اختبار', admin: 'مدفوعات المشرف', app: 'من تطبيق Paymob', nc: 'بلا عقد', unk: 'مرجع غير معروف' };
  var tone = function (o) { return { ok: 'ok', add: 'ok', part: 'ok', held: 'vi', rev: 'warn', pend: 'warn', fail: 'bad', rf: 'info' }[o.st]; };
  var subOf = function (o) { return o.k === 'ctr' ? (o.inst ? 'الدفعة ' + o.inst + (o.n ? ' من ' + o.n : '') : 'دفعة عقد') + (o.rfd && o.rfd < o.amt ? ' · استُرد جزء منها' : '') : o.k === 'par' ? (PK[o.pk] || 'إيداع') + (o.opp ? ' · ' + o.opp + (o.sh ? ' · ' + o.sh + ' حصص' : '') : '') : OCN[o.oc] || o.ref; };
  var XS = { ok: ['مطابق', 'ok', 'check-circle'], claim: ['فيه مطالبة', 'bad', 'warning'], q: ['فيه استفسار', 'warn', 'question'], wait: ['بانتظار البنك', 'info', 'hourglass-medium'] };
  var opBy = function (id) { return OPS.filter(function (o) { return o.id === id || o.trx === id; })[0]; };
  var xfBy = function (id) { return XF.filter(function (x) { return x.id === id; })[0]; };
  var RQK = { rf: 'استرداد', void: 'إلغاء العملية' }, RQW = { cl: ['عميل', 'blue'], par: ['شريك', 'violet'], staff: ['الفريق', 'slate'] }, RQS = { open: ['بانتظار القرار', 'warn'], done: ['نُفِّذ', 'ok'], rej: ['رُفض', 'bad'], cnl: ['ألغاه صاحبه', 'none'] };
  var DK = { claim: ['warning', 'red', 'مطالبة على Paymob'], q: ['question', 'saffron', 'استفسار'], par: ['handshake', 'violet', 'رسوم الشركاء'], amt: ['coins', 'blue', 'مبلغ لا يطابق'], other: ['note-pencil', 'slate', 'فرق آخر'] };
  var DST = { open: ['مفتوحة', 'warn'], sent: ['أُرسلت لـ Paymob', 'info'], info: ['للمتابعة', 'info'], closed: ['أُغلقت', 'ok'] };
  var dfPk = function (d) { return d.party || ((opBy(d.op) || {}).k) || 'ctr'; };
  var LKS = { open: ['مفتوح', 'info', 'clock'], paid: ['مدفوع', 'ok', 'check-circle'], stop: ['متوقف تلقائيًا', 'warn', 'lock-key'], exp: ['منتهٍ', 'none', 'hourglass-medium'], cnl: ['ملغى', 'bad', 'x-circle'] };
  var NETM = { mada: 'mada', visa: 'visa', mastercard: 'mc', applepay: 'apple', stcpay: 'stc' };
  var TODAY = new Date();
  var api = async function (method, path, body) {
    var t = await window.__teraApp.token();
    var r = await fetch(path, { method: method, cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + t, Accept: 'application/json' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
    var j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok || !j || j.ok === false) { var er = new Error((j && j.message) || 'تعذّر تنفيذ الإجراء.'); er.status = r.status; throw er; }
    return j;
  };
  /* سبب الرفض كما يرسله البنك عبر Paymob — بالعربي */
  var whyAr = function (w) { w = String(w || ''); return !w ? '' : /insufficient/i.test(w) ? 'الرصيد غير كافٍ' : /expired/i.test(w) ? 'البطاقة منتهية' : /3ds|authenticat|secure/i.test(w) ? 'لم يكتمل التحقق (3-D Secure)' : /do not honou?r|declin/i.test(w) ? 'رفضها البنك المُصدر' : /cancel/i.test(w) ? 'ألغاها الدافع' : /timeout|time out/i.test(w) ? 'انتهت المهلة' : /[a-z]/i.test(w) ? 'رفضها البنك أو Paymob' : w; };
  function build(j, ov, ex, dfs) {
    PX = window.__pxv.build(j); OV = ov; CAN = Object.assign({}, j.can || {}, (ov && ov.can) || {});
    var est = function (t) { var k = t.net === 'mada' || t.net === 'stcpay' ? 'm' : 'v'; return window.__pxv.exp(k, t.amt); };
    OPS = PX.T.map(function (t) {
      var par = t.party === 'par', oc = par ? null : t.oc ? (t.oc === 'tst' ? 'test' : t.oc === 'own' ? 'admin' : t.src === 'app' ? 'app' : 'nc') : null, e = t.pf == null ? est(t) : null, rf = t.rfd > 0, P0 = t.par || {};
      if (par) return { id: t.trx, trx: t.trx, k: 'par', pk: P0.kind === 'opp' ? 'opp' : 'wal', name: t.name || '—', ref: P0.dep || '', opp: P0.opp || '', sh: P0.sh, amt: t.amt, base: P0.base != null ? P0.base : t.amt, pfee: P0.pfee || 0, pvat: P0.pvat || 0, pct: P0.pct || 0, at: t.at,
        m: t.apple ? 'apple' : NETM[t.net] || 'unk', l4: t.last4 || '', st: rf ? 'rf' : 'add', rfd: t.rfd || 0, fee: rf ? 0 : t.pf != null ? t.pf : e.fe, vat: rf ? 0 : t.pf != null ? t.pv : e.va, est: t.pf == null, xf: t.xfer || null, cl: t.k, src: t.src, gw: t.gw || {}, t: t };
      return { id: t.trx, trx: t.trx, k: oc ? 'out' : 'ctr', oc: oc, name: t.name || (oc ? 'دافع غير معروف' : '—'), ref: t.contract || OCN[oc] || '', inst: t.seq, n: t.of, amt: t.amt, at: t.at,
        m: t.apple ? 'apple' : NETM[t.net] || 'unk', l4: t.last4 || '', st: rf ? 'rf' : 'ok', rfd: t.rfd || 0,
        fee: rf ? 0 : t.pf != null ? t.pf : e.fe, vat: rf ? 0 : t.pv != null ? t.pv : e.va, est: t.pf == null, xf: t.xfer || null, cl: t.k, ccl: t.cl, src: t.src, gw: t.gw || {}, t: t };
    });
    ((ex && ex.ops) || []).forEach(function (x) {
      if (opBy(x.trx)) return;
      OPS.push({ id: x.trx, trx: x.trx, k: x.party === 'par' ? 'par' : x.contract ? 'ctr' : 'out', pk: 'wal', oc: x.party === 'par' || x.contract ? null : x.test ? 'test' : 'nc', name: x.name || '—', ref: x.contract || '', amt: x.amt, at: x.at, m: NETM[x.net] || 'unk', l4: x.last4 || '',
        st: x.st === 'failed' ? 'fail' : 'pend', why: whyAr(x.why), fee: 0, vat: 0, xf: null, gw: {}, later: x.later || '' });
      /* v2100: المعلّقة أكثر من 24 ساعة محاولة لم تكتمل (لم يُكمل الدافع تحقق البنك) — لا خصم ولا إجراء، تُعرض مع الفاشلة */
      var o2 = OPS[OPS.length - 1];
      if (o2.st === 'pend' && Date.now() - new Date(o2.at).getTime() > 864e5) { o2.st = 'fail'; o2.inc = 1; o2.why = 'لم تكتمل — لم يُدخل الدافع رمز التحقق من البنك، ولم يُخصم شيء' + (o2.later ? ' · سُدّدت الدفعة بعدها بالعملية ' + o2.later : ''); }
    });
    OPS.sort(function (a, b) { return String(a.at) < String(b.at) ? 1 : -1; });
    XF = PX.X.map(function (x) {
      var L = OPS.filter(function (o) { return o.xf === x.id; });
      return { id: x.id, at: x.d, ops: L, gross: x.a, fee: R2(x.f + x.v), rf: x.rf, net: x.net, bank: x.bank, ok: x.ok, tf: x.tf, adj: x.adj, unk: x.unk,
        st: x.net == null ? 'wait' : x.c > 0.005 ? 'claim' : x.q > 0.005 ? 'q' : !x.ok ? 'wait' : 'ok', c: x.c, q: x.q };
    });
    var RQM = { submitted: 'open', failed: 'open', approved: 'done', rejected: 'rej', cancelled: 'cnl' };
    RQ = ((ex && ex.rq) || []).map(function (r) { var o = opBy(r.trx) || {};
      return { id: r.no || r.id, uid: r.id, who: 'cl', op: r.trx, kind: r.kind === 'void' ? 'void' : 'rf', amt: r.amt || o.amt || 0, why: r.why, at: r.at, st: RQM[r.st] || 'open', failed: r.st === 'failed', note: r.dnote, name: r.name || o.name || '—', trx: r.trx, ref: o.ref || '' }; });
    var S = {}; ((dfs && dfs.diffs) || []).forEach(function (d) { S[d.trx + ':' + d.kind] = d; });
    var mk = function (o, k, t, ex2, ac) { var s = S[o.trx + ':' + k]; if (s) delete S[o.trx + ':' + k];
      return { id: o.trx + '_' + k, trx: o.trx, k: k, t: (s && s.title) || t, op: o.id, xf: o.xf, exp: ex2, act: ac, diff: R2(ac - ex2), st: s ? s.status : 'open', res: s && s.resolution, rnote: s && s.res_note, note: s && s.note, by: s && s.settled_by_name, sat: s && s.settled_at, at: o.at, party: o.k, saved: !!s, uid: s && s.id, att: s && s.att_path ? { n: s.att_name, sz: s.att_size } : null }; };
    DF = [];
    OPS.forEach(function (o) {
      if (!o.t || o.st === 'rf') return;
      if (o.cl === 'c') DF.push(mk(o, 'claim', 'رسوم أعلى من المتفق عليه', o.t.e.t, o.t.pt));
      else if (o.cl === 'q') DF.push(mk(o, 'q', 'رسوم لا تطابق سعرًا في الاتفاق', o.t.e.t, o.t.pt));
    });
    Object.keys(S).forEach(function (k) { var s = S[k], o = opBy(s.trx) || { id: s.trx, trx: s.trx, k: s.party, at: s.created_at };
      DF.push({ id: s.trx + '_' + s.kind, trx: s.trx, k: s.kind, t: s.title, op: o.id, xf: s.xfer || o.xf, exp: Number(s.expected) || 0, act: Number(s.actual) || 0, diff: R2((Number(s.actual) || 0) - (Number(s.expected) || 0)), st: s.status, res: s.resolution, rnote: s.res_note, note: s.note, by: s.settled_by_name, sat: s.settled_at, at: s.created_at, party: s.party, saved: true, manual: true, uid: s.id, att: s.att_path ? { n: s.att_name, sz: s.att_size } : null }); });
    DF.sort(function (a, b) { return String(a.at) < String(b.at) ? 1 : -1; });
    var LM = { open: 'open', paid: 'paid', expired: 'exp', cancelled: 'cnl', canceled: 'cnl' };
    LK = ((ov && ov.links) || []).map(function (x) { var c = x.client_contracts && x.client_contracts.contract_no, pm = x.par_meta || {}, par = !!x.par_kind;
      var st = LM[x.status] || 'exp'; if (par && st === 'cnl' && pm.stop) st = 'stop';
      return { id: x.ref_no || x.id, uid: x.id, who: par ? 'par' : 'cl', pk: x.par_kind || '', meta: pm, uidP: x.user_id, name: (x.payer && x.payer.full_name) || x.payer_name || 'دافع خارجي',
        what: par ? (x.description || (x.par_kind === 'opp' ? 'مشاركة في فرصة' : 'شحن المحفظة')) : c ? 'دفعة من العقد ' + c : (x.description || 'مبلغ بلا عقد'), amt: Number(x.amount) || 0,
        st: st, why: st === 'stop' ? (pm.stop === 'limit' ? 'وصل الشريك المحدد له في الفرصة ' : pm.stop === 'full' ? 'اكتملت الفرصة ' : 'أُغلقت الفرصة ') + (pm.opp_no || '') + ' قبل الدفع' : '', at: x.created_at, exp: x.expires_at, url: x.url, sent: x.sent_at, paid: x.paid_at, op: null }; });
    (ov && ov.txns || []).forEach(function (t) { if (t.link_ref) { var l = LK.filter(function (x) { return x.id === t.link_ref; })[0], o = opBy(String(t.trx)); if (l && o) { l.op = o.id; o.pl = l.id; } } });
    FL = (j.files || []).map(function (f) { var c = f.changed || {}, k = f.kind === 'att' ? 'att' : f.kind === 'xfers' ? 'xfers' : 'txns';
      return { id: f.id, n: f.name, k: k, at: f.uploaded_at, ap: f.applied_at, by: f.by || '', rows: f.rows_n || 0, matched: f.matched, ch: c, cols: f.cols || [], unused: f.unused || [], note: f.note || '',
        st: f.status === 'failed' ? 'fail' : k === 'att' ? 'kept' : 'ok', size: f.size ? (f.size > 1048576 ? R2(f.size / 1048576) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB') : '', ext: f.ext }; }); /* v2080 */
  }
  async function load(quiet) {
    if (!quiet) { LOAD.st = 'ld'; paint(); }
    try {
      var R = await Promise.all([api('GET', '/admin/api/pay/xfers'), api('GET', '/admin/api/pay/reports').catch(function () { return { files: [] }; }), api('GET', '/admin/api/pay/overview').catch(function () { return null; }),
        api('GET', '/admin/api/pay/gw-extra').catch(function () { return { ops: [], rq: [] }; }), api('GET', '/admin/api/pay/diffs').catch(function () { return { diffs: [] }; })]);
      var j = R[0]; j.files = (R[1] && R[1].files) || [];
      build(j, R[2], R[3], R[4]); LOAD.st = 'ok'; LOAD.err = '';
    } catch (e) {
      /* v2082: بعد خمول طويل يرفض الخادم أول الطلبات قبل أن تتجدد الجلسة (403) — نعيد المحاولة مرة واحدة بعد لحظة */
      if (e && e.status === 403 && !LOAD.retried) { LOAD.retried = 1; await new Promise(function (r) { setTimeout(r, 1500); }); return load(quiet); }
      LOAD.st = 'err'; LOAD.err = e && e.status === 403 ? 'انتهت الجلسة لعدم النشاط أو لا تملك صلاحية مركز الدفع — أعد تحميل الصفحة، وإن تكرر فراجع صلاحياتك.' : (e && e.message) || 'تعذّر تحميل بوابة الدفع.';
    }
    LOAD.retried = 0;
    paint();
  }
  /* تنفيذ إجراء حقيقي: ينتظر الخادم، ثم يعيد التحميل ويعرض النتيجة */
  async function run(label, fn, okMsg) {
    if (ST.busy) return; ST.busy = label; paint();
    try { var r = await fn(); ST.busy = ''; ST.form = null; ST.opt = null; ST.toast = ['ok', typeof okMsg === 'function' ? okMsg(r) : okMsg]; await load(true); }
    catch (e) { ST.busy = ''; ST.toast = ['bad', (e && e.message) || 'تعذّر تنفيذ الإجراء.']; paint(); }
  }

  var CK = { txns: [['amt', 'المبلغ', 'coins', 'cmp', 'amount'], ['st', 'حالة الدفع', 'check-circle', 'cmp', 'status'], ['at', 'وقت الدفع', 'clock', 'cmp', 'date'], ['ord', 'رقم الطلب في Paymob', 'hash', 'cmp', 'order'], ['ref', 'مرجع الدفع', 'link-simple', 'cmp', 'mref'], ['ctr', 'العقد', 'clipboard-text', 'cmp', 'prod'],
      ['rcp', 'رقم الإيصال', 'receipt', 'cmp', 'receipt'], ['auth', 'رمز التفويض', 'key', 'cmp', 'auth'], ['msg', 'رد البنك', 'chat-circle-dots', 'cmp', 'msg'], ['rfd', 'المسترد', 'arrow-counter-clockwise', 'cmp', 'rfd'], ['s3d', 'التحقق <bdi dir="ltr">3-D Secure</bdi>', 'shield-check', 'cmp', 's3d'], ['cur', 'العملة', 'coins', 'cmp', 'cur'],
      ['sch', 'نوع البطاقة', 'credit-card', 'upd', 'scheme'], ['fee', 'الرسوم مع الضريبة', 'receipt', 'upd', 'fee'], ['xf', 'رقم التحويل', 'bank', 'upd', 'xfer'],
      ['paid', 'وقت التأكيد', 'timer', 'add', 'paid'], ['ctype', 'نوع الحساب', 'identification-card', 'add', 'ctype'], ['country', 'بلد البطاقة', 'globe-hemisphere-east', 'add', 'country'], ['mada', 'شبكة مدى', 'credit-card', 'add', 'mada'], ['batch', 'دفعة التسوية', 'stack', 'add', 'batch']],
    xfers: [['ops', 'عمليات التحويل', 'list-checks', 'cmp', 'tids'], ['net', 'الصافي', 'wallet', 'upd', 'net'], ['gross', 'الإجمالي', 'coins', 'upd', 'gross'], ['fee', 'الرسوم مع الضريبة', 'receipt', 'upd', 'fees'], ['tf', 'رسم التحويل', 'bank', 'upd', 'tfee'], ['at', 'تاريخ التحويل', 'calendar-blank', 'upd', 'date'], ['st', 'الحالة في Paymob', 'info', 'upd', 'status'], ['bk', 'الحساب البنكي', 'bank', 'upd', 'bank']] };
  var STN = { success: 'ناجحة', failed: 'فشلت', pending: 'معلّقة' }, SCN = { APPLE_PAY: 'Apple Pay', MADA: 'مدى', VISA: 'Visa', MASTERCARD: 'Mastercard', AMEX: 'Amex' }, CTN = { DEBIT: 'خصم مباشر (Debit)', CREDIT: 'ائتمانية (Credit)', PREPAID: 'مسبقة الدفع' }, CNN = { SA: 'السعودية', US: 'الولايات المتحدة', AE: 'الإمارات', KW: 'الكويت', BH: 'البحرين', QA: 'قطر', OM: 'عُمان', GB: 'بريطانيا', EG: 'مصر', JO: 'الأردن' };
  var fv = function (k, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '<span class="gw-mut">—</span>';
    if (k === 'ops') return '<span class="gw-tids">' + v.map(function (t) { return B(t); }).join('') + '</span>';
    if (k === 'at' || k === 'paid') return isNaN(new Date(v)) ? H(v) : dD(v) + ' · ' + tT(v);
    if (k === 'st' && STN[v]) return STN[v]; if (k === 'sch') return H(SCN[String(v).toUpperCase()] || v); if (k === 'ctype') return H(CTN[String(v).toUpperCase()] || v); if (k === 'country') return H(CNN[String(v).toUpperCase()] || v);
    if (v === true) return 'نعم'; if (v === false) return 'لا';
    if (k === 'amt' || k === 'fee' || k === 'rfd' || k === 'net' || k === 'gross' || k === 'tf') return N(v);
    return /^[\w\-:.+ ]+$/.test(String(v)) ? B(v) : H(v);
  };
  var feq = function (k, a, b) {
    if (k === 'ops') return a.length === b.length && a.every(function (x, i) { return String(x) === String(b[i]); });
    if (k === 'at' || k === 'paid') return Math.abs(new Date(a) - new Date(b)) <= 180000;
    if (typeof a === 'boolean' || typeof b === 'boolean') return !!a === !!b;
    if (typeof a === 'number' || typeof b === 'number') return Math.abs((Number(a) || 0) - (Number(b) || 0)) < 0.011;
    return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  };
  var flD = function (f) { var d = ST.fd[f.id]; return d && d.c ? d.c : null; };
  function flLoad(f) { if (ST.fd[f.id]) return; ST.fd[f.id] = { st: 'ld' }; api('GET', '/admin/api/pay/reports/one/' + encodeURIComponent(f.id)).then(function (j) { ST.fd[f.id] = { st: 'ok', c: j.changed || {} }; paint(); }).catch(function (e) { ST.fd[f.id] = { st: 'err', err: e.message }; paint(); }); }
  /* بنود كل صف: [قيمة الملف، قيمة المنصة، النتيجة] */
  function cmpRow(kind, r) {
    var K = CK[kind], B0 = {}, nw = kind === 'xfers' && r.nw === 1;
    K.forEach(function (k) { var v = (r.f || {})[k[0]] || [], F = v[0], P = v[1];
      B0[k[0]] = [F, P, F == null || F === '' ? 'na' : k[3] !== 'cmp' && (nw || P == null || P === '') ? 'add' : P == null || P === '' ? 'diff' : feq(k[0], F, P) ? 'ok' : k[3] === 'cmp' ? 'diff' : 'upd']; });
    if (kind === 'txns') { if (B0.rfd[2] === 'diff' && !Number(B0.rfd[0]) && !Number(B0.rfd[1])) B0.rfd[2] = 'ok'; ['ref', 'ctr', 'rcp', 'auth', 's3d', 'cur', 'ord', 'msg'].forEach(function (k) { if (B0[k][2] === 'diff' && (B0[k][1] == null || B0[k][1] === '')) B0[k][2] = 'na'; }); }
    var cnt = { ok: 0, diff: 0, upd: 0, add: 0, na: 0 }; K.forEach(function (k) { cnt[B0[k[0]][2]]++; });
    return { id: String(r.id), nw: nw, b: B0, n: cnt, out: r.out || [], x: r.x || {}, tone: cnt.diff ? 'bad' : cnt.upd || cnt.add ? 'info' : 'ok' };
  }
  function flRows(f) { var c = flD(f); return c && Array.isArray(c.cmp) ? c.cmp.filter(function (r) { return r && !Array.isArray(r) && r.f; }).map(function (r) { return cmpRow(f.k, r); }) : []; }
  var SG = { txns: [['الدفع', 'coins', ['amt', 'st', 'at', 'paid', 'rfd', 'cur']], ['المرجع والعقد', 'link-simple', ['ord', 'ref', 'ctr', 'rcp', 'auth', 'msg']], ['البطاقة', 'credit-card', ['sch', 'ctype', 'country', 'mada', 's3d']], ['الرسوم والتحويل', 'bank', ['fee', 'xf', 'batch']]],
    xfers: [['المبالغ', 'coins', ['net', 'gross', 'fee', 'tf']], ['التحويل', 'bank', ['at', 'st', 'bk']], ['العمليات', 'list-checks', ['ops']]] };
  var PLD = { people: [], opps: [], on: true, q: null, busy: false, fee: { on: false, pct: 0 } };
  function plCalc(base, on) { var pct = PLD.fee.pct || 0, f = on && pct > 0 ? R2(base * pct / 100) : 0, v = R2(f * 0.15); return { base: R2(base), fee: f, vat: v, tot: R2(base + f + v), pct: pct, on: on && pct > 0 }; }
  function plRe(w) { if (!w) return; var e = document.querySelector('[data-plq]'); if (e) { e.focus(); try { e.setSelectionRange(e.value.length, e.value.length); } catch (er) { void er; } } }
  function plFetch(q, uid) { var ae = document.activeElement, w = !!(ae && ae.getAttribute && ae.getAttribute('data-plq')); PLD.busy = true; paint(); plRe(w);
    return api('GET', '/admin/api/pay/par-pick?' + (uid ? 'user=' + encodeURIComponent(uid) : 'q=' + encodeURIComponent(q || ''))).then(function (j) {
      PLD.busy = false; PLD.on = !!j.on; if (j.fee) PLD.fee = j.fee; if (uid) { PLD.opps = j.opps || []; var me = (j.people || [])[0]; if (me && ST.pl) ST.pl.p = me; } else { PLD.people = j.people || []; PLD.q = q || ''; } paint(); plRe(w);
    }).catch(function (e) { PLD.busy = false; ST.toast = ['bad', e.message]; paint(); }); }
  var NWD = { D: null, busy: false, err: '', pays: {}, pld: '' };
  function nwLoad() { NWD.busy = true; NWD.err = ''; paint(); return window.__pxv.plLoad().then(function (D) { NWD.D = D; NWD.busy = false; paint(); }).catch(function (e) { NWD.busy = false; NWD.err = (e && e.message) || 'تعذّر تحميل العملاء.'; paint(); }); }
  function nwPays(uid) { if (NWD.pays[uid] || NWD.pld === uid) return; NWD.pld = uid; window.__pxv.pays(uid).then(function (L) { NWD.pays[uid] = L || []; NWD.pld = ''; paint(); }).catch(function () { NWD.pays[uid] = []; NWD.pld = ''; paint(); }); }
  /* ===== الحالة ===== */
  var F0 = function () { return { q: '', st: '', mt: '', sort: '' }; };
  var ST = window.__gxS = { tab: 'ops', party: 'ctr', lkv: 'links', xfv: 'all', flv: 'txns', av: 'open', f: F0(), size: 10, page: 1, open: {}, view: null, prev: null, form: null, opt: null, rt: 'ops', dd: null,
    nw: null, pl: null, up: false, dfn: false, sgo: null, fd: {}, sel: {}, selm: false, busy: '', toast: null, dfa: null, upq: [], upn: 0, upi: 1, upDone: 0, ly: 0, scr: 0 };
  var TABS = [['ops', 'list-checks', 'العمليات', 'blue'], ['act', 'warning', 'تحتاج إجراء', 'red'], ['lk', 'link-simple', 'الروابط والاشتراكات', 'teal'], ['xf', 'bank', 'التحويلات والتسويات', 'green'], ['fl', 'files', 'الملفات', 'saffron'], ['set', 'gear-six', 'الإعدادات', 'slate']];
  var ICC = { 'users-three': 'blue', handshake: 'violet', tray: 'saffron', bank: 'teal', 'file-text': 'blue', paperclip: 'violet', 'hourglass-medium': 'saffron', 'check-circle': 'green', 'link-simple': 'teal', 'calendar-check': 'blue', 'arrows-clockwise': 'violet', 'credit-card': 'slate' };
  var PARTY = { ctr: ['العقود', 'users-three', 'blue'], par: ['الشركاء', 'handshake', 'violet'], out: ['خارج العقود', 'tray', 'saffron'] };
  var OPW = ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية'];
  var cnt = function (n, w) { return n === 1 ? w[0] : n === 2 ? w[1] : n >= 3 && n <= 10 ? n + ' ' + w[2] : n + ' ' + w[3]; };
  var mk = function (s) { var d = KSA(s); return isNaN(d) ? String(s || '').slice(0, 7) : d.toISOString().slice(0, 7); };
  var mName = function (k) { var d = new Date(k + '-01T00:00:00Z'); return MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  var net = function (o) { return o.st === 'rf' ? 0 : R2(o.amt - o.fee - o.vat); };
  var rqPk = function (r) { return ((opBy(r.op) || {}).k) || 'ctr'; };
  var tabName = function (k) { return PARTY[k] ? PARTY[k][0] : ''; };
  var stc = function (t, c) { return '<span class="gw-st is-' + c + '">' + t + '</span>'; };
  var chip = function (t, c) { return '<span class="gw-chip is-' + c + '">' + t + '</span>'; };
  var Mb = function (v) { return N(v) + '<em>ر.س</em>'; };
  var tn = function (c) { return { ok: '#22A86B', warn: '#F0A12B', bad: '#EB5A45', info: '#3B74E8', vi: '#7559F0', none: '#94A3B8' }[c] || '#0FA3A8'; };
  var OCN2 = { test: 'عملية اختبار', admin: 'مدفوعات المشرف', app: 'من تطبيق Paymob', nc: 'بلا عقد', unk: 'مرجع غير معروف' };
  var refOf = function (o) { return o.k === 'out' ? (OCN2[o.oc] || o.ref || '—') : o.k === 'par' ? (PK[o.pk] || 'إيداع') + (o.opp ? ' · ' + o.opp : '') : (o.ref || '—'); };
  /* ما يحتاج مراجعة في العملية نفسها */
  function issues(o) {
    var L = [];
    if (o.st === 'rev' && o.req) L.push(['warning', 'المبلغ لا يطابق المطلوب', 'دفع ' + N(o.amt) + ' والمطلوب ' + N(o.req)]);
    if (o.k === 'out' && o.oc === 'unk') L.push(['question', 'لا يُعرف الدافع', 'وصلت عبر Paymob دون مرجع من المنصة']);
    if (o.st === 'pend') L.push(['hourglass-medium', 'لم يصل تأكيد Paymob', 'لا تُسجَّل حتى يتأكد الدفع — استعلم عنها']);
    if (o.st === 'rf' && !o.xf) L.push(['arrow-counter-clockwise', 'الاسترداد لم يظهر في تقرير Paymob', 'أُعيد ' + N(o.amt) + ' ولم يظهر في تقرير بعد']);
    return L;
  }
  var needOp = function (o) { return issues(o).length > 0; };
  /* «تحتاج إجراء»: مكان واحد لكل ما ينتظر قرارًا — عمليات تحتاج مراجعة · طلبات · فروقات */
  function queue(done) {
    var L = [];
    if (!done) OPS.filter(needOp).forEach(function (o) { var x = issues(o)[0]; L.push({ ty: 'op', id: o.id, t: x[1], s: 'العملية ' + o.trx + ' · ' + o.name, amt: o.amt, at: o.at, party: o.k, need: o.st === 'pend' ? 'استعلام عن حالتها' : 'مراجعة', g: x[0], c: 'saffron', k: 'op', st: ['تحتاج مراجعة', 'warn'] }); });
    RQ.filter(function (r) { return done ? r.st !== 'open' : r.st === 'open'; }).forEach(function (r) { L.push({ ty: 'rq', id: r.id, t: 'طلب ' + RQK[r.kind], s: 'العملية ' + r.trx + ' · ' + r.name, amt: r.amt, at: r.at, party: rqPk(r), need: r.st === 'open' ? 'اعتماد أو رفض' : RQS[r.st][0], g: r.kind === 'void' ? 'x-circle' : 'arrow-counter-clockwise', c: 'blue', k: 'rq', st: [RQS[r.st][0], r.st === 'open' ? 'warn' : r.st === 'done' ? 'ok' : 'none'] }); });
    DF.filter(function (d) { return done ? d.st === 'closed' || d.st === 'sent' || d.st === 'info' : d.st === 'open'; }).forEach(function (d) { var K = DK[d.k] || DK.other, o = opBy(d.op) || {}; L.push({ ty: 'df', id: d.id, t: d.t, s: 'العملية ' + d.trx + (o.name ? ' · ' + o.name : ''), amt: d.diff, at: d.at, party: dfPk(d), need: d.st === 'open' ? (d.k === 'claim' ? 'مطالبة Paymob باسترداد الفرق' : d.k === 'q' ? 'اسأل Paymob عن نوع البطاقة والسعر' : 'متابعة وتسوية') : DST[d.st][0], g: K[0], c: K[1], k: d.k, st: [DST[d.st][0], d.st === 'closed' ? 'ok' : d.st === 'open' ? 'warn' : 'info'] }); });
    return L.sort(function (a, b) { return String(a.at) < String(b.at) ? 1 : -1; });
  }

  /* ===== الرأس والتبويبات والنطاق ===== */
  function head() {
    var ok = OPS.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), by = function (k) { return sum(ok.filter(function (o) { return o.k === k; }), function (o) { return o.amt; }); };
    var tot = sum(ok, function (o) { return o.amt; }), fee = sum(ok, function (o) { return o.fee + o.vat; }), nt = R2(tot - fee), bank = sum(XF.filter(function (x) { return x.st !== 'wait'; }), function (x) { return x.net; }), c = by('ctr'), p = by('par');
    var K = function (g, col, l, v, f) { return '<div class="gw-k">' + T(g, col) + '<div><small>' + l + '</small><b class="gw-n">' + Mb(v) + '</b>' + f + '</div></div>'; };
    return '<section class="gw-hd">' + K('coins', 'blue', 'المحصّل عبر البوابة', tot, '<i>العقود ' + N(c) + ' · الشركاء ' + N(p) + '</i>')
      + K('receipt', 'red', 'رسوم Paymob مع الضريبة', fee, '<i>' + (tot ? (fee / tot * 100).toFixed(2) : '0') + '٪ من المحصّل</i>')
      + K('wallet', 'green', 'الصافي', nt, '<i>بعد الرسوم والضريبة</i>')
      + K('bank', 'teal', 'وصل البنك', bank, '<span class="gw-bar"><s style="width:' + Math.min(100, nt ? bank / nt * 100 : 0).toFixed(0) + '%"></s></span>')
      + '</section>';
  }
  function tabs() {
    var c = { act: queue().length };
    return '<nav class="gw-tabs" role="tablist">' + TABS.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (ST.tab === t[0]) + '" data-a="tab:' + t[0] + '">' + T(t[1], t[3], 'is-xs') + '<span>' + t[2] + '</span>' + (c[t[0]] ? '<em class="' + (t[0] === 'act' ? 'is-r' : '') + '">' + c[t[0]] + '</em>' : '') + '</button>'; }).join('') + '<button type="button" class="gw-rf" data-a="refresh" aria-label="تحديث البيانات" title="تحديث البيانات">' + I('arrows-clockwise', 18) + '</button></nav>';
  }
  function seg(items, cur, act) { return '<div class="gw-seg">' + items.map(function (x) { return '<button type="button" aria-pressed="' + (cur === x[0]) + '" data-a="' + act + ':' + x[0] + '">' + (x[2] ? T(x[2], ICC[x[2]] || 'teal', 'is-xxs') : '') + '<span>' + x[1] + '</span>' + (x[3] ? '<i class="' + (x[4] ? 'is-r' : '') + '">' + x[3] + '</i>' : '') + '</button>'; }).join('') + '</div>'; }
  function partySeg(only, badge) { return seg(['ctr', 'par', 'out'].filter(function (k) { return !only || only.indexOf(k) >= 0; }).map(function (k) { var b = badge ? badge(k) : 0; return [k, PARTY[k][0], PARTY[k][1], b || '', !!b]; }), ST.party, 'party'); }
  var inPage = function () { return !!(ST.view || ST.nw || ST.pl || ST.up || ST.dfn); };
  function scope() {
    var t = ST.tab, end = function (h) { return !inPage() && h ? '<span class="gw-end">' + h + '</span>' : ''; };
    if (t === 'ops') return '<div class="gw-sc">' + partySeg() + '</div>';
    if (t === 'act') { var Q = queue(); return '<div class="gw-sc">' + partySeg(null, function (k) { return Q.filter(function (x) { return x.party === k; }).length; }) + seg([['open', 'تنتظر إجراء', 'hourglass-medium'], ['done', 'المُنجزة', 'check-circle'], ['file', 'ملف المطالبة', 'file-text']], ST.av, 'av') + end(CAN.methods && ST.party !== 'out' ? btn('تسجيل فرق', 'dfn', { g: 'plus' }) : '') + '</div>'; }
    if (t === 'lk') return '<div class="gw-sc">' + partySeg(['ctr', 'par']) + (ST.party === 'ctr' ? seg([['links', 'الروابط', 'link-simple'], ['plans', 'الخطط', 'calendar-check'], ['subs', 'الاشتراكات', 'arrows-clockwise'], ['cards', 'البطاقات المحفوظة', 'credit-card']], ST.lkv, 'lkv') : '')
      + end(ST.lkv === 'links' || ST.party === 'par' ? (CAN.links ? btn(ST.party === 'par' ? 'رابط دفع لشريك' : 'رابط دفع لعميل', ST.party === 'par' ? 'pl:open' : 'nw:open', { pri: 1, g: 'plus' }) : '') : '') + '</div>';
    if (t === 'xf') return '<div class="gw-sc">' + seg([['all', 'التحويلات', 'bank'], ['gen', 'الكشف العام', 'file-text'], ['ctr', 'كشف العقود', 'users-three'], ['par', 'كشف الشركاء', 'handshake'], ['out', 'كشف خارج العقود', 'tray']], ST.xfv, 'xfv') + '</div>';
    if (t === 'fl') return '<div class="gw-sc">' + seg([['txns', 'ملفات العمليات', 'file-text', FL.filter(function (f) { return f.k === 'txns'; }).length], ['xfers', 'ملفات التحويلات', 'bank', FL.filter(function (f) { return f.k === 'xfers'; }).length], ['att', 'المرفقات', 'paperclip', attList().length]], ST.flv, 'flv')
      + end(CAN.methods ? btn('رفع تقرير Paymob', 'up', { pri: 1, g: 'upload-simple' }) : '') + '</div>';
    return '';
  }

  /* ===== قالب القائمة المالية: ملخص التبويب · بحث وتصفية · جدول مجمّع بالشهر (مطوي) · صفحات ===== */
  function dd(id, label, val, opts) { var open = ST.dd === id; return '<div class="gw-dd"><button type="button" data-a="dd:' + id + '" aria-expanded="' + open + '"><small>' + label + '</small><b>' + H(val || opts[0]) + '</b>' + I('caret-down', 14) + '</button>' + (open ? '<ul>' + opts.map(function (o) { return '<li><button type="button" class="' + ((val || opts[0]) === o ? 'is-on' : '') + '" data-a="pick:' + id + ':' + o + '">' + H(o) + '</button></li>'; }).join('') + '</ul>' : '') + '</div>'; }
  /* v2093: ملخص التبويب بطاقات واضحة — أيقونة · العدد · المبلغ، والضغط يصفّي القائمة */
  var SI = { '': ['squares-four', 'blue'], ok: ['check-circle', 'green'], add: ['wallet', 'green'], part: ['handshake', 'violet'], held: ['lock-key', 'violet'], rev: ['warning', 'saffron'], pend: ['hourglass-medium', 'saffron'], fail: ['x-circle', 'red'], rf: ['arrow-counter-clockwise', 'blue'],
    claim: ['warning', 'red'], q: ['question', 'saffron'], amt: ['coins', 'blue'], par: ['handshake', 'violet'], other: ['note-pencil', 'slate'], rq: ['arrow-counter-clockwise', 'blue'], op: ['hourglass-medium', 'saffron'],
    open: ['clock', 'blue'], paid: ['check-circle', 'green'], stop: ['lock-key', 'saffron'], exp: ['hourglass-medium', 'slate'], cnl: ['x-circle', 'red'], wait: ['hourglass-medium', 'blue'], dif: ['warning', 'red'] };
  function sumBar(items, still) { return '<div class="gw-sumc">' + items.map(function (x) { var ic = SI[x[0]] || ['squares-four', 'slate'], tag = still ? 'div' : 'button';
    return '<' + tag + (still ? '' : ' type="button" aria-pressed="' + ((ST.f.st || '') === x[0]) + '" data-a="fst:' + x[0] + '"') + ' class="gw-sc2' + (x[4] ? ' is-r' : '') + '">' + T(x[5] || ic[0], x[6] || ic[1], 'is-sm') + '<span><small>' + x[1] + '</small><b class="gw-n">' + x[2] + '</b>' + (x[3] != null ? '<i class="gw-n">' + (x[7] || '') + N(x[3]) + ' ر.س</i>' : '') + '</span></' + tag + '>'; }).join('') + '</div>'; }
  function toolbar(ph, D) { return '<div class="gw-tb"><label class="gw-q">' + I('magnifying-glass', 18) + '<input type="search" placeholder="' + ph + '" value="' + H(ST.f.q) + '" data-q="1"></label>' + (D || []).map(function (d) { return dd(d[0], d[1], ST.f[d[0]], d[2]); }).join('') + '</div>'; }
  function emp(g, c, t, s) { return '<div class="gw-emp">' + T(g, c || 'slate') + '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div>'; }
  function ledger(o) {
    var L = o.L; if (!L.length) return emp('magnifying-glass', 'slate', 'لا نتائج', 'غيّر البحث أو التصفية');
    /* v2099: كل الأشهر ظاهرة دائمًا بعددها ومبلغها الكاملين — والصفحات (10/20/50/100/الكل) داخل الشهر المفتوح، لا تقطيع للقائمة قبل التجميع */
    var size = ST.size, G = {}, ord = []; L.forEach(function (x) { var k = mk(x.at); if (!G[k]) { G[k] = []; ord.push(k); } G[k].push(x); });
    /* v2102: عناوين الأعمدة داخل الشهر المفتوح فوق بنوده — لا رأس أعمدة فوق أشهر مطوية فارغة؛ وصف الشهر يحمل عدده وتفصيله ومبلغه */
    var h = '<div class="gw-lt">';
    ord.forEach(function (k) { var key = ST.tab + ST.party + k, on = !!ST.open[key], A = G[k];
      h += '<button type="button" class="gw-lg" data-a="grp:' + key + '" aria-expanded="' + on + '">' + T('calendar-blank', 'blue', 'is-sm') + '<span><b>' + mName(k) + '</b><small> · ' + cnt(A.length, o.w || OPW) + (o.gsub ? o.gsub(A) : '') + '</small></span><span class="gw-am gw-n gw-cx">' + (o.amt ? (o.amtL ? '<small class="gw-aml">' + o.amtL + '</small>' : '') + N(sum(A, o.amt)) + '<small>ر.س</small>' : '') + '</span>' + I('caret-down', 18).replace('class="gx-i"', 'class="gx-i gw-cv"') + '</button>';
      if (!on) return;
      h += '<div class="gw-lh" style="grid-template-columns:' + o.cols + '">' + o.head + '</div>';
      var pages = Math.max(1, Math.ceil(A.length / size)), pg = Math.min(pages, Math.max(1, (ST.gpg || {})[key] || 1));
      h += A.slice((pg - 1) * size, pg * size).map(o.row).join('');
      if (pages > 1) h += '<div class="gw-gpg"><span class="gw-n">' + ((pg - 1) * size + 1) + '–' + Math.min(A.length, pg * size) + ' من ' + A.length + ' في ' + mName(k) + '</span>' + btn('السابق', 'gpg:' + key + ':-1', { sm: 1, dis: pg <= 1 }) + btn('التالي', 'gpg:' + key + ':1', { sm: 1, dis: pg >= pages }) + '</div>';
    });
    return h + '</div><div class="gw-ft"><span>عدد البنود الظاهرة في الشهر</span><span class="gw-sz">' + [10, 20, 50, 100, 'الكل'].map(function (n) { var v = n === 'الكل' ? 9999 : n; return '<button type="button" class="' + (ST.size === v ? 'is-on' : '') + '" data-a="size:' + v + '">' + n + '</button>'; }).join('') + '</span>'
      + '</div>';
  }
  var qm = function (x, keys) { var q = String(ST.f.q || '').trim(); return !q || keys.some(function (k) { return String(x[k] == null ? '' : x[k]).indexOf(q) >= 0; }); };
  var sorter = function (L, f) { var s = ST.f.sort; L = L.slice(); if (s === 'الأقدم') L.reverse(); else if (s === 'الأعلى مبلغًا') L.sort(function (a, b) { return Math.abs(f(b)) - Math.abs(f(a)); }); return L; };
  var sortD = ['sort', 'الترتيب', ['الأحدث', 'الأقدم', 'الأعلى مبلغًا']];

  /* ===== العمليات ===== */
  var OPC = 'minmax(0,2.2fr) minmax(0,1fr) minmax(0,1fr) 130px 160px';
  function opRow(o) { var S0 = STL[o.st] || ['—', 'none'];
    return '<button type="button" class="gw-lr" style="grid-template-columns:' + OPC + '" data-a="go:op:' + o.id + '"><span class="gw-nm">' + T(KIND[o.k][0], KIND[o.k][1], 'is-sm') + '<span><b>' + H(o.name) + '</b><small>' + WH(refOf(o)) + (o.k === 'ctr' && o.inst ? ' · الدفعة ' + o.inst + (o.n ? ' من ' + o.n : '') : '') + '</small></span></span>'
      + '<small class="gw-m gw-cdt gw-n">' + dS(o.at) + ' · ' + tT(o.at) + '</small><small class="gw-m gw-cx">' + (MT[o.m] || '—') + (o.l4 ? ' ' + B('•' + o.l4) : '') + '</small><span class="gw-am gw-n">' + N(o.amt) + '<small>ر.س</small></span>' + stc(S0[0], S0[1]) + '</button>'; }
  function tabOps() {
    var L0 = OPS.filter(function (o) { return o.k === ST.party; });
    if (!L0.length) return '<section class="gw-pn">' + emp(PARTY[ST.party][1], PARTY[ST.party][2], 'لا عمليات ' + { ctr: 'للعقود', par: 'للشركاء', out: 'خارج العقود' }[ST.party] + ' عبر البوابة', ST.party === 'par' ? 'تظهر هنا شحنات المحفظة والدفع في الفرص وروابط الشركاء بعد تشغيلها من تبويب «الإعدادات»' : '') + '</section>';
    var sts = []; L0.forEach(function (o) { if (sts.indexOf(o.st) < 0) sts.push(o.st); });
    var ord = ['ok', 'add', 'part', 'held', 'rev', 'pend', 'fail', 'rf'].filter(function (s) { return sts.indexOf(s) >= 0; });
    var L = sorter(L0.filter(function (o) { return (!ST.f.st || o.st === ST.f.st) && (!ST.f.mt || ST.f.mt === 'الكل' || MT[o.m] === ST.f.mt) && qm(o, ['name', 'trx', 'ref']); }), function (o) { return o.amt; });
    return '<section class="gw-pn">' + sumBar([['', 'الكل', L0.length, sum(L0.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), function (o) { return o.amt; })]].concat(ord.map(function (s) { var A = L0.filter(function (o) { return o.st === s; }); return [s, STL[s][0], A.length, OKST.indexOf(s) >= 0 ? sum(A, function (o) { return o.amt; }) : null, 0]; })))
      + toolbar('ابحث بالاسم أو رقم العملية أو العقد…', [['mt', 'الوسيلة', ['الكل', 'مدى', 'Visa', 'Mastercard', 'Apple Pay', 'STC Pay']], sortD])
      + ledger({ L: L, cols: OPC, head: '<span>الدافع والمرجع</span><span>التاريخ</span><span>الوسيلة</span><span class="gw-am">المبلغ</span><span>الحالة</span>', row: opRow, amt: function (o) { return OKST.indexOf(o.st) >= 0 ? o.amt : 0; } }) + '</section>';
  }

  /* ===== تحتاج إجراء ===== */
  var QC = 'minmax(0,2.2fr) minmax(0,1.3fr) 100px 130px 150px';
  function qRow(x) { var sm = ST.selm, can = x.ty === 'df', on = !!ST.sel[x.id];
    return '<button type="button" class="gw-lr' + (sm ? can ? ' is-sel' + (on ? ' is-on' : '') : ' is-dim' : '') + '" style="grid-template-columns:' + QC + '" data-a="' + (sm ? can ? 'sel:' + x.id : '' : 'go:' + x.ty + ':' + x.id) + '"' + (sm && !can ? ' disabled' : '') + '><span class="gw-nm">' + (sm && can ? '<i class="gw-ck"></i>' : '') + T(x.g, x.c, 'is-sm') + '<span><b>' + H(x.t) + '</b><small>' + H(x.s) + '</small></span></span>'
    + '<small class="gw-m gw-cx">' + x.need + '</small><small class="gw-m gw-cdt gw-n">' + dS(x.at) + '</small><span class="gw-am gw-n' + (x.ty === 'df' ? ' is-neg' : '') + '">' + N(x.amt) + '<small>ر.س</small></span>' + stc(x.st[0], x.st[1]) + '</button>'; }
  function tabAct() {
    if (ST.dfn) return dfnPage();
    if (ST.av === 'file') return claimPage();
    var done = ST.av === 'done', L0 = queue(done).filter(function (x) { return x.party === ST.party; });
    if (!L0.length) return '<section class="gw-pn">' + emp(done ? 'clock-counter-clockwise' : 'check-circle', done ? 'slate' : 'green', done ? 'لا شيء مُنجز بعد في ' + PARTY[ST.party][0] : 'لا شيء يحتاج إجراء في ' + PARTY[ST.party][0]) + '</section>';
    var TY = [['claim', 'مطالبات رسوم', function (x) { return x.k === 'claim'; }], ['q', 'استفسارات', function (x) { return x.k === 'q'; }], ['amt', 'مبالغ لا تطابق', function (x) { return x.k === 'amt'; }], ['par', 'رسوم الشركاء', function (x) { return x.k === 'par'; }], ['other', 'فروقات أخرى', function (x) { return x.k === 'other'; }], ['rq', 'طلبات', function (x) { return x.ty === 'rq'; }], ['op', 'عمليات تحتاج مراجعة', function (x) { return x.ty === 'op'; }]]
      .map(function (t) { return [t[0], t[1], L0.filter(t[2]), t[2]]; }).filter(function (t) { return t[2].length; });
    var cur = TY.filter(function (t) { return t[0] === ST.f.st; })[0];
    var L = sorter(L0.filter(function (x) { return (!cur || cur[3](x)) && qm(x, ['s', 't']); }), function (x) { return x.amt; });
    return '<section class="gw-pn">' + sumBar([['', 'الكل', L0.length]].concat(TY.map(function (t) { return [t[0], t[1], t[2].length, t[0] === 'rq' || t[0] === 'op' ? null : sum(t[2], function (x) { return x.amt; })]; })))
      + toolbar('ابحث برقم العملية أو الاسم…', [sortD]) + selBar(L) + ledger({ L: L, cols: QC, head: '<span>البند</span><span>' + (done ? 'النتيجة' : 'المطلوب') + '</span><span>التاريخ</span><span class="gw-am">المبلغ / الفرق</span><span>الحالة</span>', row: qRow, w: ['بند واحد', 'بندان', 'بنود', 'بندًا'], amtL: 'الفروقات', amt: function (x) { return x.ty === 'df' ? Math.abs(x.amt) : 0; },
        gsub: function (A) { var c = A.filter(function (x) { return x.k === 'claim'; }).length, q = A.filter(function (x) { return x.k === 'q'; }).length, r = A.length - c - q; return [c ? ' · مطالبات ' + c : '', q ? ' · استفسارات ' + q : '', r ? ' · أخرى ' + r : ''].join(''); } }) + '</section>';
  }

  /* v2113: «ملف المطالبة» — الفروقات المفتوحة (مطالبات واستفسارات) في ثلاثة تبويبات: الملخص · البطاقات · العمليات، بنفس جداول الملف المطبوع، ومنه يُنزَّل الملف كاملًا */
  var cntA = function (n) { return n === 0 ? 'لا يوجد' : n === 1 ? 'عملية واحدة' : n === 2 ? 'عمليتان' : n <= 10 ? n + ' عمليات' : n + ' عملية'; };
  function claimData() {
    var D = DF.filter(function (d) { return d.st === 'open' && (d.k === 'claim' || d.k === 'q') && dfPk(d) === ST.party; }).sort(function (a, b) { return String(a.at) < String(b.at) ? 1 : -1; });
    var S = D.map(function (d) { var w = dfWhy(d, false); return w && w.n ? Object.assign({ id: d.id }, w.n) : null; }).filter(Boolean);
    var F = function (v) { return (R2(v) + 0 === 0 ? 0 : R2(v)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }, sm = function (L, f) { return R2(L.reduce(function (a, x) { return a + f(x); }, 0)); };
    var C = S.filter(function (x) { return x.k === 'claim'; }), Q = S.filter(function (x) { return x.k === 'q'; });
    var CK = {}, CO = [];
    S.forEach(function (x) { var k = (x.c || ('?' + x.trx)) + ':' + x.k; if (!CK[k]) { CK[k] = { c: x.c, n: 0, pm: 0, diff: 0, q: x.k === 'q', ops: [] }; CO.push(k); } var g = CK[k]; g.n++; g.pm = Math.max(g.pm, x.pm || 0); g.diff = R2(g.diff + x.diff); g.ops.push(x); });
    var CI = {}; CO.forEach(function (k, i) { CK[k].i = i + 1; });
    var XG = {}, XO = []; S.forEach(function (x) { var k = x.xf || '-'; if (!XG[k]) { XG[k] = { xf: x.xf, xd: x.xd, xn: x.xn, xc: x.xc, ops: [], diff: 0 }; XO.push(k); } XG[k].ops.push(x); XG[k].diff = R2(XG[k].diff + x.diff); });
    XO.sort(function (a, b) { return a === '-' ? 1 : b === '-' ? -1 : (+a) - (+b); });
    return { S: S, ids: D.map(function (d) { return d.id; }), F: F, xgroups: XO.map(function (k) { return XG[k]; }), cardOf: function (x) { var g = CK[(x.c || ('?' + x.trx)) + ':' + x.k]; return g && g.c ? '•' + g.c : '—'; }, nC: C.length, nQ: Q.length, vC: sm(C, function (x) { return x.diff; }), vQ: sm(Q, function (x) { return x.diff; }), fd: sm(S, function (x) { return x.pf - x.ef; }), vd: sm(S, function (x) { return x.pv - x.ev; }), td: sm(S, function (x) { return x.diff; }),
      groups: CO.map(function (k) { return CK[k]; }), cards: CO.map(function (k) { var g = CK[k]; return [g.c ? '•' + g.c : '—', g.q ? 'استفسار' : 'مطالبة', g.q ? 'لا يوجد' : cntA(g.pm), cntA(g.n), F(g.diff)]; }) };
  }
  function wTable(head, rows, hl) { return '<div class="gw-wtx"><table class="gw-wt"><thead><tr>' + head.map(function (h) { return '<th>' + H(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r, i) { return '<tr' + (i === hl ? ' class="is-hl"' : '') + '>' + r.map(function (c) { return '<td>' + WH(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function claimPage() {
    var X = claimData(), F = X.F, v = ST.cfv || 'xf';
    if (!X.S.length) return '<section class="gw-pn">' + emp('check-circle', 'green', 'لا مطالبات ولا استفسارات مفتوحة في ' + PARTY[ST.party][0]) + '</section>';
    var h = '<section class="gw-pn">' + sumBar([['', 'عمليات المطالبة', X.S.length, X.td], ['c', 'مطالبات', X.nC, X.vC], ['q', 'استفسارات', X.nQ, X.vQ]])
      + '<div class="gw-sc">' + seg([['xf', 'التحويلات', 'bank'], ['sum', 'الملخص', 'file-text']], v, 'cfv')
      + '<span class="gw-end">' + (btn('ملف Paymob', 'cfpdf:pm', { g: 'download-simple', pri: 1, dis: ST.busy === 'pdf' }) + btn('ملف داخلي', 'cfpdf:full', { g: 'download-simple', dis: ST.busy === 'pdf' })) + '</span></div>';
    if (v === 'sum') h += card('file-text', 'ملخص المطالبة', kv([['عدد العمليات', cntA(X.S.length)], ['مطالبات — بطاقات صُنّفت «مدى» قبلها', cntA(X.nC) + ' · ' + F(X.vC) + ' ريال'], ['استفسارات — نسبة غير واردة في الاتفاقية', cntA(X.nQ) + ' · ' + F(X.vQ) + ' ريال'], ['فرق الرسوم', F(X.fd) + ' ريال'], ['فرق الضريبة 15٪', F(X.vd) + ' ريال'], ['الإجمالي المطلوب ردّه', '<b>' + F(X.td) + ' ريال</b>']]))
      + card('info', 'توضيح', '<div class="gw-bd">' + wTable(['البند', 'المقصود'], [['البطاقات', 'جميع البطاقات المستخدمة لدينا صادرة في السعودية من بنوك ومحافظ سعودية، فلا ينطبق عليها سعر البطاقات الدولية.'], ['خصمه Paymob', 'الرسوم التي خصمها Paymob فعلًا من التحويل، شاملةً الضريبة.'], ['المستحق حسب الاتفاقية', 'الرسوم حسب الملحق رقم (1)، شاملةً الضريبة 15٪.'], ['التفاصيل', 'لكل عملية إيصالها وملحقها في الملف المطبوع بعد الملخص.']]) + '</div>');
    else if (v === 'cards') {
      /* v2119: كل سطر بطاقة واحدة — أين احتُسبت «مدى» وأين لم تُحتسب (نفس ملخص ملف Paymob، وهنا يظهر آخر 4 أرقام للاستخدام الداخلي فقط) */
      var LN = function (L) { return L.map(function (z) { return H(z); }).join('<br>'); };
      h += card('credit-card', 'ملخص البطاقات — كل سطر بطاقة واحدة', '<div class="gw-bd"><div class="gw-wtx"><table class="gw-wt"><thead><tr><th>البطاقة</th><th>احتُسبت «مدى» 1٪ + 1 في</th><th>ولم تُحتسب «مدى» في (المطالبة)</th><th>المطلوب ردّه</th></tr></thead><tbody>'
        + X.groups.map(function (g) { var mo = []; g.ops.forEach(function (x) { (x.mo || []).forEach(function (m) { if (mo.indexOf(m) < 0) mo.push(m); }); });
          return '<tr><td>' + H(g.c ? '•' + g.c : '—') + '</td><td>' + (mo.length ? LN(mo) : 'لم تُستخدم بـ«مدى»') + '</td><td>' + LN(g.ops.map(function (x) { return x.trx + ' (' + (x.ds || x.d) + ')'; })) + '</td><td>' + F(g.diff) + '</td></tr>'; }).join('')
        + '<tr class="is-hl"><td>الإجمالي</td><td></td><td>' + cntA(X.S.length) + '</td><td>' + F(X.td) + '</td></tr></tbody></table></div></div>');
    }
    else {
      /* v2115: «التحويلات» — كل تحويل وصل الحساب في بطاقة: رقمه وتاريخه وصافيه، وتحته عملياته التي فيها فرق وما يُطلب ردّه منه */
      X.xgroups.forEach(function (g) {
        h += card('bank', g.xf ? 'التحويل ' + g.xf + (g.xd ? ' · ' + g.xd : '') : 'عمليات لم تُحوَّل بعد', '<div class="gw-bd">'
          + (g.xf ? kv([['صافي المحوَّل إلى الحساب', g.xn != null ? F(g.xn) + ' ريال' : '—'], ['عمليات التحويل كلها', cntA(g.xc)], ['عمليات فيها فرق', cntA(g.ops.length)], ['المطلوب ردّه من هذا التحويل', '<b>' + F(g.diff) + ' ريال</b>']]) : '')
          + wTable(['العملية', 'المبلغ', 'خصمه Paymob', 'المستحق', 'المطلوب ردّه', 'ما المشكلة'], g.ops.map(function (x) { return [x.trx + ' · ' + x.d, F(x.amt), F(x.act), F(x.ef + x.ev), F(x.diff), x.prob || '—']; }))
          + '<div class="gw-acts" style="margin-top:10px">' + btn('طباعة هذا التحويل — ملف Paymob', 'cfx:pm:' + (g.xf || '-'), { g: 'download-simple', sm: 1, dis: ST.busy === 'pdf' }) + btn('نسخة داخلية', 'cfx:full:' + (g.xf || '-'), { g: 'download-simple', sm: 1, gh: 1, dis: ST.busy === 'pdf' }) + '</div></div>', '<b>' + F(g.diff) + '</b> ريال');
      });
    }
    return h + '</section>';
  }

  /* v2093: تحديد فروقات وتنزيل إيصالاتها PDF بهوية تيرا */
  function selBar(L) {
    var D = L.filter(function (x) { return x.ty === 'df'; }); if (!D.length) return '';
    var n = Object.keys(ST.sel).filter(function (k) { return ST.sel[k]; }).length;
    if (!ST.selm) return '<div class="gw-tb gw-selb"><span class="gw-tbt">' + I('receipt', 16) + ' إيصالات الفروقات PDF — لـ Paymob (العملية والفرق بلا بيانات العملاء) أو داخلية كاملة · حدّد ثم نزّل ملفًا واحدًا</span>' + btn('تحديد للتنزيل', 'selm', { sm: 1, g: 'list-checks' }) + '</div>';
    return '<div class="gw-tb gw-selb is-on"><span class="gw-tbt"><b>' + n + '</b> محدد من ' + D.length + ' فرقًا</span>' + btn(n === D.length ? 'إلغاء تحديد الكل' : 'تحديد الكل', n === D.length ? 'selnone' : 'selall', { sm: 1, gh: 1 }) + btn(ST.busy === 'pdf' ? 'جارٍ تجهيز الملف…' : 'إيصالات لـ Paymob (' + n + ')', 'selpdf:pm', { sm: 1, pri: 1, g: 'download-simple', dis: !n || ST.busy === 'pdf' }) + btn('إيصالات داخلية (' + n + ')', 'selpdf:full', { sm: 1, g: 'download-simple', dis: !n || ST.busy === 'pdf' }) + btn('إلغاء', 'selx', { sm: 1, gh: 1 }) + '</div>';
  }
  function diffPdf(ids, mode, cover) {
    var L = ids.map(function (id) { return DF.filter(function (d) { return d.id === id; })[0]; }).filter(Boolean); if (!L.length) return;
    ST.busy = 'pdf'; paint();
    window.__teraApp.token().then(function (t) { return fetch('/admin/api/pay/diffs/pdf', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ cover: !!cover, mode: mode === 'pm' ? 'pm' : 'full', items: L.map(function (d) { var o = opBy(d.op) || {}; return { trx: d.trx, kind: d.k, expected: d.exp, actual: d.act, status: d.st, party: dfPk(d), xfer: d.xf, order: (o.gw && o.gw.order) || '', name: o.name || '', ref: o.ref || '', why: dfWhy(d, mode === 'pm') }; }) }) }); })
      .then(function (r) { if (!r.ok) return r.json().then(function (j) { throw new Error((j && j.message) || 'تعذّر إنشاء الإيصالات.'); }, function () { throw new Error('تعذّر إنشاء الإيصالات.'); }); return r.blob(); })
      .then(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = (mode === 'pm' ? 'paymob-' : 'tera-') + (L.length === 1 ? 'diff-' + L[0].trx : 'diffs-' + L.length) + '.pdf'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 2000);
        ST.busy = ''; ST.toast = ['ok', (L.length === 1 ? 'نُزّل الإيصال' : 'نُزّلت ' + L.length + ' إيصالات في ملف واحد') + (mode === 'pm' ? ' — نسخة Paymob بلا بيانات العملاء' : ' — النسخة الداخلية الكاملة')]; paint(); })
      .catch(function (e) { ST.busy = ''; ST.toast = ['bad', (e && e.message) || 'تعذّر إنشاء الإيصالات.']; paint(); });
  }

  /* ===== الروابط والاشتراكات ===== */
  var LKC = 'minmax(0,2fr) minmax(0,1.5fr) 100px 130px 130px';
  function lkRow(l) { var S0 = LKS[l.st] || ['—', 'none']; return '<button type="button" class="gw-lr" style="grid-template-columns:' + LKC + '" data-a="go:lk:' + l.id + '"><span class="gw-nm">' + T(l.who === 'par' ? 'handshake' : 'link-simple', l.who === 'par' ? 'violet' : 'teal', 'is-sm') + '<span><b>' + H(l.name) + '</b><small>' + B(l.id) + '</small></span></span><small class="gw-m gw-cx">' + WH(l.what) + '</small><small class="gw-m gw-cdt gw-n">' + dS(l.at) + '</small><span class="gw-am gw-n">' + N(l.amt) + '<small>ر.س</small></span>' + stc(S0[0], S0[1]) + '</button>'; }
  function tabLk() {
    if (ST.nw) return nlPage(); if (ST.pl) return plPage();
    if (ST.party === 'ctr' && ST.lkv !== 'links') {
      var set = (OV && OV.settings) || {}, nm = { plans: ['خطط', 'calendar-check'], subs: ['اشتراكات', 'calendar-check'], cards: ['بطاقات محفوظة', 'credit-card'] }[ST.lkv], on = ST.lkv === 'cards' ? set.saved_cards : set.subscriptions, L = (OV && OV[ST.lkv]) || [];
      var row = function (x) { var t = ST.lkv === 'plans' ? [x.name, (x.active ? 'مفعّلة' : 'موقوفة') + ' · ' + (x.mode === 'live' ? 'حي' : 'اختبار'), x.amount] : ST.lkv === 'subs' ? [(x.users && x.users.full_name) || '—', ((x.payment_plans && x.payment_plans.name) || '') + ' · ' + (x.state || ''), x.amount] : [(x.users && x.users.full_name) || '—', (x.masked_pan || '') + ' · ' + (x.card_subtype || '') + (x.disabled_at ? ' · معطّلة' : ''), null];
        return '<div class="gw-lr" style="grid-template-columns:minmax(0,1fr) 140px"><span class="gw-nm">' + T(nm[1], 'slate', 'is-sm') + '<span><b>' + H(t[0]) + '</b><small>' + H(t[1]) + '</small></span></span><span class="gw-am gw-n">' + (t[2] != null ? N(t[2]) + '<small>ر.س</small>' : '') + '</span></div>'; };
      return '<section class="gw-pn">' + (on ? '' : '<div class="gw-bd"><div class="gw-note">' + I('info', 16) + '<span>' + (ST.lkv === 'cards' ? 'البطاقات المحفوظة' : 'الاشتراكات (الخصم المتكرر)') + ' موقوفة — تُشغَّل من تبويب «الإعدادات» ← الخصم المتكرر</span></div></div>') + (L.length ? '<div class="gw-lt">' + L.map(row).join('') + '</div>' : emp(nm[1], 'slate', 'لا ' + nm[0] + ' بعد')) + '</section>';
    }
    var L0 = LK.filter(function (l) { return (l.who === 'par') === (ST.party === 'par'); });
    if (!L0.length) return '<section class="gw-pn">' + emp(ST.party === 'par' ? 'handshake' : 'link-simple', ST.party === 'par' ? 'violet' : 'teal', 'لا روابط ' + (ST.party === 'par' ? 'للشركاء' : 'للعملاء') + ' بعد', 'أنشئ رابطًا من الزر أعلاه') + '</section>';
    var c = function (s) { return L0.filter(function (l) { return l.st === s; }); };
    var L = sorter(L0.filter(function (l) { return (!ST.f.st || l.st === ST.f.st) && qm(l, ['id', 'name', 'what']); }), function (l) { return l.amt; });
    return '<section class="gw-pn">' + sumBar([['', 'الكل', L0.length]].concat(['open', 'paid', 'stop', 'exp', 'cnl'].filter(function (s) { return c(s).length; }).map(function (s) { return [s, LKS[s][0], c(s).length, s === 'paid' ? sum(c(s), function (l) { return l.amt; }) : null]; })))
      + toolbar('ابحث برقم الرابط أو الاسم…', [sortD]) + ledger({ L: L, cols: LKC, head: '<span>الدافع والرابط</span><span>مقابل</span><span>أُنشئ</span><span class="gw-am">المبلغ</span><span>الحالة</span>', row: lkRow, w: ['رابط واحد', 'رابطان', 'روابط', 'رابطًا'] }) + '</section>';
  }

  /* ===== التحويلات والكشوف ===== */
  var XFC = 'minmax(0,1.6fr) 120px 130px 130px 130px 130px';
  var XB = function (x) { return x.net == null ? ['بانتظار تقرير Paymob', 'info', 'rep'] : !x.ok ? ['بانتظار البنك', 'warn', 'wait'] : ['وصل البنك', 'ok', 'bank']; };
  function xfRow(x) { var S0 = XB(x); return '<button type="button" class="gw-lr" style="grid-template-columns:' + XFC + '" data-a="go:xf:' + x.id + '"><span class="gw-nm">' + T('bank', 'teal', 'is-sm') + '<span><b>التحويل ' + B(x.id) + '</b><small>' + dD(x.at) + ' · ' + cnt(x.ops.length, OPW) + '</small></span></span><small class="gw-m gw-cx gw-n">' + H(x.bank || '—') + '</small><span class="gw-am gw-n gw-cx">' + N(x.gross) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-x.fee) + '</span><span class="gw-am gw-n">' + (x.net == null ? '<small>بانتظار التقرير</small>' : N(x.net) + '<small>ر.س</small>') + '</span>' + stc(S0[0], S0[1]) + '</button>'; }
  function tabXf() {
    if (ST.xfv !== 'all') return stmt(ST.xfv === 'gen' ? 'all' : ST.xfv);
    if (!XF.length) return '<section class="gw-pn">' + emp('bank', 'teal', 'لا تحويلات بعد') + '</section>';
    var c = function (k) { return XF.filter(function (x) { return XB(x)[2] === k; }); };
    var L = sorter(XF.filter(function (x) { return (!ST.f.st || XB(x)[2] === ST.f.st) && qm(x, ['id']); }), function (x) { return x.net || 0; });
    return '<section class="gw-pn">' + sumBar([['', 'كل التحويلات', XF.length, sum(XF, function (x) { return x.net; }), 0, 'bank', 'teal', 'المودَع ']].concat([['bank', 'وصل البنك', 'check-circle', 'green'], ['wait', 'بانتظار البنك', 'hourglass-medium', 'saffron'], ['rep', 'بانتظار تقرير Paymob', 'file-text', 'blue']].filter(function (q) { return c(q[0]).length; }).map(function (q) { return [q[0], q[1], c(q[0]).length, q[0] === 'rep' ? null : sum(c(q[0]), function (x) { return x.net; }), 0, q[2], q[3]]; })))
      + toolbar('ابحث برقم التحويل…', [sortD]) + ledger({ L: L, cols: XFC, head: '<span>التحويل</span><span>الحساب</span><span class="gw-am">الإجمالي</span><span class="gw-am">الرسوم</span><span class="gw-am">المودَع</span><span>البنك</span>', row: xfRow, amt: function (x) { return x.net || 0; }, w: ['تحويل واحد', 'تحويلان', 'تحويلات', 'تحويلًا'] }) + '</section>';
  }
  /* v2095: كشف محاسبي — كل بند في عموده: المبلغ · رسوم Paymob · ضريبة الرسوم · المسترد · الصافي · وصل البنك؛ الناجحة والفاشلة منفصلة، وPDF على أوراق تيرا */
  function stCalc(L) { var ok = L.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), fl = L.filter(function (o) { return o.st === 'fail'; }), pe = L.filter(function (o) { return o.st === 'pend'; }), rf = L.filter(function (o) { return o.st === 'rf'; });
    var g = sum(ok, function (o) { return o.amt; }), fee = sum(ok, function (o) { return o.fee; }), vat = sum(ok, function (o) { return o.vat; }), b = sum(ok.filter(function (o) { var x = o.xf && xfBy(o.xf); return x && x.ok; }), net);
    return { n: ok.length, nf: fl.length, np: pe.length, nr: rf.length, g: g, fee: fee, vat: vat, rf: sum(rf, function (o) { return o.amt; }), nt: R2(g - fee - vat), b: b, wb: R2(g - fee - vat - b), fa: sum(fl, function (o) { return o.amt; }) }; }
  var stName = function (pk) { return pk === 'all' ? 'الكشف العام — كل العمليات' : pk === 'sel' ? 'العمليات المحددة' : 'كشف ' + PARTY[pk][0]; };
  var SOC = 'minmax(0,1.25fr) minmax(0,1.35fr) 92px 112px 92px 84px 112px';
  function stOp(o) { var okk = OKST.indexOf(o.st) >= 0, S0 = STL[o.st] || ['—', 'none'], sm = ST.selm && ST.tab === 'xf';
    return '<button type="button" class="gw-lr gw-sro' + (sm ? ' is-sel' + (ST.sel[o.id] ? ' is-on' : '') : '') + '" style="grid-template-columns:' + SOC + '" data-a="' + (sm ? 'sel:' + o.id : 'go:op:' + o.id) + '"><span class="gw-nm">' + (sm ? '<i class="gw-ck"></i>' : '') + '<span><b class="gw-n">' + dS(o.at) + ' · ' + tT(o.at) + '</b><small>' + B(o.trx) + '</small></span></span>'
      + '<span class="gw-nm gw-cx"><span><b>' + H(o.name) + '</b><small>' + WH(refOf(o)) + '</small></span></span>' + stc(S0[0], S0[1])
      + '<span class="gw-am gw-n' + (okk ? '' : ' is-mut') + '">' + N(o.amt) + '</span><span class="gw-am gw-n gw-cx is-neg">' + (okk ? N(-o.fee) : '—') + '</span><span class="gw-am gw-n gw-cx is-neg">' + (okk ? N(-o.vat) : '—') + '</span><span class="gw-am gw-n gw-cx">' + (okk ? N(net(o)) : o.st === 'rf' ? N(-o.amt) : '—') + '</span></button>'; }
  function stmt(pk) {
    var MY = OPS.filter(function (o) { return pk === 'all' || o.k === pk; });
    if (!MY.length) return '<section class="gw-pn">' + emp(PARTY[pk] ? PARTY[pk][1] : 'list-checks', PARTY[pk] ? PARTY[pk][2] : 'blue', 'لا عمليات ' + ({ ctr: 'للعقود', par: 'للشركاء', out: 'خارج العقود' }[pk] || '') + ' لكشفها') + '</section>';
    var A = stCalc(MY), G = {}, ord = []; MY.forEach(function (o) { var k = mk(o.at); if (!G[k]) { G[k] = []; ord.push(k); } G[k].push(o); });
    var MC = 'minmax(0,1.25fr) 70px 70px 120px 100px 90px 120px 120px';
    var h = '<section class="gw-pn">' + sumBar([['n', 'عمليات ناجحة', A.n, A.g, 0, 'check-circle', 'green', 'المحصّل '], ['f', 'عمليات فاشلة', A.nf, A.fa, 0, 'x-circle', 'red', 'لم يُخصم '], ['fee', 'رسوم Paymob', N(A.fee), null, 0, 'receipt', 'red'], ['vat', 'ضريبة الرسوم', N(A.vat), null, 0, 'receipt', 'saffron'], ['rf', 'المسترد', N(A.rf), null, 0, 'arrow-counter-clockwise', 'blue'], ['nt', 'الصافي', N(A.nt), null, 0, 'wallet', 'green'], ['b', 'وصل البنك', N(A.b), null, 0, 'bank', 'teal'], ['w', 'لم يصل بعد', N(A.wb), null, 0, 'hourglass-medium', 'slate']], true)
      + '<div class="gw-tb"><span class="gw-tbt">' + I('info', 15) + ' الصافي = المحصّل من العمليات الناجحة − رسوم Paymob − ضريبتها · الفاشلة لم يُخصم فيها شيء · افتح الشهر لعملياته</span>'
      + (ST.selm ? '' : btn('تحديد عمليات', 'selm', { sm: 1, gh: 1, g: 'list-checks' })) + btn(ST.busy === 'stpdf' ? 'جارٍ تجهيز الكشف…' : 'تنزيل الكشف PDF', 'stpdf:' + pk, { sm: 1, pri: 1, g: 'download-simple', dis: ST.busy === 'stpdf' }) + btn('CSV', 'csv:' + (pk === 'all' ? 'all' : 'pk:' + pk), { sm: 1, g: 'download-simple' }) + '</div>' + opSelBar(MY)
      + '<div class="gw-lt"><div class="gw-lh" style="grid-template-columns:' + MC + '"><span>الشهر</span><span>ناجحة</span><span>فاشلة</span><span class="gw-am">المحصّل</span><span class="gw-am">رسوم Paymob</span><span class="gw-am">الضريبة</span><span class="gw-am">الصافي</span><span class="gw-am">وصل البنك</span></div>';
    ord.forEach(function (k) { var L = G[k], c = stCalc(L), key = 'st' + pk + k, on = !!ST.open[key];
      h += '<button type="button" class="gw-lr gw-srm" style="grid-template-columns:' + MC + '" data-a="grp:' + key + '" aria-expanded="' + on + '"><span class="gw-nm">' + T('calendar-blank', 'blue', 'is-sm') + '<span><b>' + mName(k) + '</b><small>' + (on ? 'إخفاء العمليات' : 'عرض ' + cnt(L.length, OPW)) + '</small></span></span><small class="gw-m gw-cx gw-n">' + c.n + '</small><small class="gw-m gw-cx gw-n">' + c.nf + '</small><span class="gw-am gw-n gw-cx">' + N(c.g) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-c.fee) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-c.vat) + '</span><span class="gw-am gw-n">' + N(c.nt) + '<small>ر.س</small></span><span class="gw-am gw-n gw-cx">' + N(c.b) + '</span></button>';
      if (on) h += '<div class="gw-xrow"><div class="gw-lh gw-lh2" style="grid-template-columns:' + SOC + '"><span>التاريخ والعملية</span><span>الدافع والمرجع</span><span>الحالة</span><span class="gw-am">المبلغ</span><span class="gw-am">الرسوم</span><span class="gw-am">الضريبة</span><span class="gw-am">الصافي</span></div>' + L.map(stOp).join('')
        + '<div class="gw-lr gw-stot" style="grid-template-columns:' + SOC + '"><b>مجموع ' + mName(k) + '</b><span class="gw-cx"></span><span></span><span class="gw-am gw-n">' + N(c.g) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-c.fee) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-c.vat) + '</span><span class="gw-am gw-n gw-cx">' + N(c.nt) + '</span></div></div>'; });
    h += '<div class="gw-lr gw-stot gw-stall" style="grid-template-columns:' + MC + '"><b>الإجمالي</b><small class="gw-m gw-cx gw-n">' + A.n + '</small><small class="gw-m gw-cx gw-n">' + A.nf + '</small><span class="gw-am gw-n gw-cx">' + N(A.g) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-A.fee) + '</span><span class="gw-am gw-n gw-cx is-neg">' + N(-A.vat) + '</span><span class="gw-am gw-n">' + N(A.nt) + '<small>ر.س</small></span><span class="gw-am gw-n gw-cx">' + N(A.b) + '</span></div>';
    return h + '</div></section>';
  }
  /* تحديد عمليات من الكشف ← كشف PDF أو CSV لها وحدها */
  function opSelBar(MY) { if (!ST.selm) return ''; var n = MY.filter(function (o) { return ST.sel[o.id]; }).length;
    return '<div class="gw-tb gw-selb is-on"><span class="gw-tbt"><b>' + n + '</b> عملية محددة — افتح الأشهر واضغط العمليات</span>' + btn(n === MY.length ? 'إلغاء تحديد الكل' : 'تحديد الكل', n === MY.length ? 'selnone' : 'selall', { sm: 1, gh: 1 }) + btn('كشف PDF للمحدد (' + n + ')', 'stpdf:sel', { sm: 1, pri: 1, g: 'download-simple', dis: !n || ST.busy === 'stpdf' }) + btn('CSV للمحدد', 'csv:sel', { sm: 1, g: 'download-simple', dis: !n }) + btn('إلغاء', 'selx', { sm: 1, gh: 1 }) + '</div>'; }
  function stPdf(pk) {
    var L = pk === 'sel' ? OPS.filter(function (o) { return ST.sel[o.id]; }) : OPS.filter(function (o) { return pk === 'all' || o.k === pk; }); if (!L.length) return;
    L = L.slice().sort(function (a, b) { return String(a.at) < String(b.at) ? -1 : 1; });
    var A = stCalc(L), from = L[0].at, to = L[L.length - 1].at, n2 = function (v) { return N(v).replace(/<[^>]+>/g, ''); };
    var body = { title: pk === 'all' ? 'عمليات بوابة الدفع' : pk === 'sel' ? 'عمليات محددة من بوابة الدفع' : 'عمليات ' + PARTY[pk][0] + ' عبر بوابة الدفع', label: pk === 'all' ? 'كل الأطراف' : pk === 'sel' ? 'عمليات محددة' : PARTY[pk][0],
      summary: [['الفترة', dD(from) + ' — ' + dD(to)], ['العمليات الناجحة', String(A.n)], ['العمليات الفاشلة', String(A.nf)], A.np ? ['بلا تأكيد من Paymob', String(A.np)] : null, A.nr ? ['المستردة', String(A.nr)] : null, ['المحصّل', n2(A.g) + ' ريال'], ['رسوم Paymob', n2(A.fee) + ' ريال'], ['ضريبة الرسوم (15٪)', n2(A.vat) + ' ريال'], A.rf ? ['المسترد', n2(A.rf) + ' ريال'] : null, ['وصل البنك', n2(A.b) + ' ريال'], ['لم يصل البنك بعد', n2(A.wb) + ' ريال']].filter(Boolean),
      head: ['التاريخ', 'العملية', 'المرجع', 'الحالة', 'المبلغ', 'الرسوم', 'الضريبة', 'الصافي'],
      rows: L.map(function (o) { var okk = OKST.indexOf(o.st) >= 0; return [String(o.at).slice(0, 10), o.trx, String(refOf(o)), (STL[o.st] || ['—'])[0], n2(o.amt), okk ? n2(o.fee) : '—', okk ? n2(o.vat) : '—', okk ? n2(net(o)) : '—']; }),
      total: ['الإجمالي', '', '', A.n + ' ناجحة', n2(A.g), n2(A.fee), n2(A.vat), n2(A.nt)], netLabel: 'الصافي للمنصة', net: A.nt,
      note: 'يشمل هذا الكشف عمليات بوابة الدفع Paymob ' + (pk === 'all' ? 'لكل الأطراف (العقود والشركاء وخارج العقود)' : pk === 'sel' ? 'المحددة' : 'لـ«' + PARTY[pk][0] + '»') + '. الصافي = مبلغ العمليات الناجحة − رسوم Paymob − ضريبة الرسوم 15٪. العمليات الفاشلة والمعلّقة لم يُخصم فيها شيء من الدافع ولا تدخل في المجاميع، والمستردة أُعيد مبلغها للدافع وأُلغيت رسومها. الرسوم من تقرير Paymob، وما لم يصل تقريره بعد فرسومه تقديرية.' };
    ST.busy = 'stpdf'; paint();
    window.__teraApp.token().then(function (t) { return fetch('/admin/api/pay/statement/pdf', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); })
      .then(function (r) { if (!r.ok) return r.json().then(function (j) { throw new Error((j && j.message) || 'تعذّر إنشاء الكشف.'); }, function () { throw new Error('تعذّر إنشاء الكشف.'); }); return r.blob(); })
      .then(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'tera-paymob-statement-' + (pk === 'all' ? 'all' : pk) + '.pdf'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 2000); ST.busy = ''; ST.toast = ['ok', 'نُزّل الكشف PDF (' + L.length + ' عملية)']; paint(); })
      .catch(function (e) { ST.busy = ''; ST.toast = ['bad', (e && e.message) || 'تعذّر إنشاء الكشف.']; paint(); });
  }

  /* ===== الملفات ===== */
  var FLC = 'minmax(0,2fr) 100px 140px minmax(0,1.2fr) 150px';
  var flMiss = function (f) { return f.k === 'txns' && f.st === 'ok' ? Number(f.ch.missing) || 0 : 0; };
  function flSum(f) { var c = f.ch || {}; if (f.st === 'fail') return H(f.note || 'تعذّر تطبيق الملف'); if (f.k === 'txns') return (f.matched != null ? f.matched + ' من ' + f.rows + ' في المنصة' : f.rows + ' صفًا') + (flMiss(f) ? ' · ' + flMiss(f) + ' غير مسجّلة في المنصة' : ''); if (f.k === 'xfers') return (c.update || 0) + ' حُدّث · ' + (c.fresh || 0) + ' جديد'; return 'مرفق' + (f.size ? ' · ' + B(f.size) : ''); }
  function flSt(f) { return f.st === 'fail' ? ['فشل التطبيق', 'bad'] : flMiss(f) ? ['فيه ' + flMiss(f) + ' غير مسجّلة في المنصة', 'warn'] : f.st === 'kept' ? ['محفوظ مرفقًا', 'info'] : ['طُبّق على المنصة', 'ok']; }
  /* v2094: المرفقات = ملفات PDF المرفوعة + مرفقات تسوية الفروقات */
  function attList() { return FL.filter(function (f) { return f.k === 'att'; }).concat(DF.filter(function (d) { return d.att && d.uid; }).map(function (d) { return { id: 'df:' + d.id, dfid: d.id, n: d.att.n || 'مرفق التسوية', k: 'att', at: d.sat || d.at, by: d.by || '', rows: '', st: 'kept', src: 'تسوية فرق العملية ' + d.trx, ch: {} }; })); }
  function flRow(f) { var S0 = flSt(f); if (f.dfid) return '<button type="button" class="gw-lr" style="grid-template-columns:' + FLC + '" data-a="go:df:' + f.dfid + '"><span class="gw-nm">' + T('paperclip', 'violet', 'is-sm') + '<span><b>' + H(f.n) + '</b><small>' + H(f.by || '—') + '</small></span></span><small class="gw-m gw-cx">—</small><small class="gw-m gw-cdt gw-n">' + dS(f.at) + '</small><small class="gw-m gw-cx">' + H(f.src) + '</small>' + stc('مرفق تسوية', 'info') + '</button>'; return '<button type="button" class="gw-lr" style="grid-template-columns:' + FLC + '" data-a="go:fl:' + f.id + '"><span class="gw-nm">' + T(f.k === 'xfers' ? 'bank' : f.k === 'att' ? 'paperclip' : 'file-text', f.k === 'xfers' ? 'teal' : f.k === 'att' ? 'violet' : 'blue', 'is-sm') + '<span><b>' + B(fnm(f.n)) + '</b><small>' + H(f.by || '—') + '</small></span></span><small class="gw-m gw-cx gw-n">' + (f.rows || '—') + '</small><small class="gw-m gw-cdt gw-n">' + dS(f.at) + ' · ' + tT(f.at) + '</small><small class="gw-m gw-cx">' + flSum(f) + '</small>' + stc(S0[0], S0[1]) + '</button>'; }
  function tabFl() {
    if (ST.up) return upPage();
    var L0 = ST.flv === 'att' ? attList() : FL.filter(function (f) { return f.k === ST.flv; });
    if (!L0.length) return '<section class="gw-pn">' + emp(ST.flv === 'att' ? 'paperclip' : 'files', 'slate', ST.flv === 'att' ? 'لا مرفقات بعد' : 'لا ملفات بعد', ST.flv === 'att' ? 'المرفقات هنا: ملفات PDF المرفوعة من «رفع تقرير Paymob»، ومرفقات تسوية الفروقات (رد Paymob أو كشف البنك) — لم يُرفع شيء منها بعد' : 'ارفعها من «رفع تقرير Paymob» أعلاه') + '</section>';
    var L = sorter(L0.filter(function (f) { return qm(f, ['n', 'by']); }), function (f) { return f.rows || 0; });
    return '<section class="gw-pn">' + toolbar('ابحث باسم الملف أو من رفعه…', [sortD]) + ledger({ L: L, cols: FLC, head: '<span>الملف</span><span>الصفوف</span><span>رُفع</span><span>النتيجة</span><span>الحالة</span>', row: flRow, w: ['ملف واحد', 'ملفان', 'ملفات', 'ملفًا'] }) + '</section>';
  }
  function upPage() {
    var U = window.__pxv.up(), d = U && U.dry, rows = function (L) { return L.filter(function (x) { return x[3]; }).map(function (x) { return '<div class="gw-sir"><span class="gw-nm">' + T(x[0], x[1], 'is-sm') + '<span><b>' + x[2] + '</b><small>' + x[4] + '</small></span></span><b class="gw-n">' + x[3] + '</b></div>'; }).join(''); };
    var body = !U ? '<label class="gw-drop">' + T('upload-simple', 'teal') + '<b>اختر ملف التقرير أو أكثر</b><small>Excel (xlsx) أو CSV من لوحة Paymob بالعربي أو الإنجليزي — أو PDF يُحفظ مرفقًا · يمكن اختيار عدة ملفات معًا</small><input type="file" accept=".xlsx,.csv,.pdf,.xls" data-upf="1" multiple hidden></label>'
      : '<div class="gw-sir"><span class="gw-nm">' + T(U.ext === 'pdf' ? 'file-text' : 'file-text', U.ext === 'pdf' ? 'red' : 'blue', 'is-sm') + '<span><b>' + B(U.name) + '</b><small>' + (U.P ? U.P.rows.length + ' صفًا · عُرف ' + U.P.cols.length + ' عمودًا' : U.ext === 'pdf' ? 'مرفق يُحفظ كما هو' : '') + (ST.upn > 1 ? ' · الملف ' + ST.upi + ' من ' + ST.upn : '') + '</small></span></span>' + btn('ملف آخر', 'upx', { sm: 1, gh: 1, g: 'x' }) + '</div>'
        + (U.busy ? '<div class="gw-note">' + I('hourglass-medium', 16) + '<span>' + H(U.busy) + '</span></div>' : '') + (U.err ? '<div class="gw-wbox">' + I('x-circle', 16) + '<span>' + H(U.err) + '</span></div>' : '')
        + (d ? '<b class="gw-lb">المعاينة — لا يُكتب شيء قبل «تطبيق»</b><div class="gw-lt gw-box">' + rows([['check-circle', 'green', 'عمليات تطابق المنصة', d.matched, 'تُحدَّث رسومها وبطاقتها وتحويلها'], ['credit-card', 'blue', 'نوع البطاقة', d.scheme, 'يتغيّر كما سجّله Paymob'], ['receipt', 'saffron', 'الرسوم', d.fee, 'تُكتب من التقرير'], ['bank', 'teal', 'التحويل', d.xfer, 'تُربط العملية بتحويلها'], ['tray', 'violet', 'من خارج المنصة', d.ext, 'تُحفظ في «خارج العقود»'], ['question', 'red', 'غير موجودة في المنصة', d.missing, 'تبقى للمراجعة']]) + '</div>' : '');
    var stp = !U ? 1 : d || U.ext === 'pdf' ? 2 : 1;
    return '<div class="gw-col">' + back('الملفات', 'upcl') + '<section class="gw-cd"><h3>' + T('upload-simple', 'teal', 'is-xs') + 'رفع تقرير Paymob<span class="gw-x">لا يُطبَّق شيء قبل المعاينة</span></h3><div class="gw-bd gw-stack">' + steps(['الملف', 'المعاينة', 'التطبيق'], stp) + body
      + (U ? '<div class="gw-row">' + btn(U.busy ? 'جارٍ…' : 'تطبيق', 'upgo', { pri: 1, g: 'check', dis: !!U.busy || !!U.err || (!d && U.ext !== 'pdf') }) + btn('إلغاء', 'upcl', { gh: 1 }) + '</div>' : '') + '</div></section></div>';
  }

  /* ===== الإعدادات ===== */
  function setGroups() {
    var s = (OV && OV.settings) || {}, M = (OV && OV.methods) || [], pf = OV && OV.par_fee ? OV.par_fee.pct : 0, on = function (k) { return !!s[k]; };
    return [{ id: 'ctr', g: 'users-three', c: 'blue', t: 'العقود (العملاء)', d: 'السداد الإلكتروني · روابط الدفع · إرسال الرابط', items: [['السداد', 'السداد الإلكتروني', 'زر «ادفع» لدفعات العقود في حساب العميل', on('client_pay'), 's:client_pay'], ['السداد', 'روابط الدفع', 'إنشاء روابط دفع للعملاء ومبالغ بلا عقد', on('pay_links'), 's:pay_links'], ['الإرسال', 'إرسال الرابط بالبريد', 'يصل الدافع بريد فيه الرابط', on('link_email'), 's:link_email']] },
      { id: 'ops', g: 'list-checks', c: 'saffron', t: 'العمليات', d: 'الاسترداد · الإلغاء · الاستعلام · التحصيل اللاحق', items: [['العمليات', 'الاسترداد', 'كامل المبلغ — والرسوم تُلغى مع العملية', on('refunds'), 's:refunds'], ['العمليات', 'الإلغاء', 'قبل التسوية في اليوم نفسه', on('voids'), 's:voids'], ['العمليات', 'الاستعلام', 'سؤال Paymob عن حالة العملية', on('inquiry'), 's:inquiry'], ['العمليات', 'التحصيل اللاحق', 'للعمليات المحجوزة قبل التحصيل', on('capture'), 's:capture']] },
      { id: 'mt', g: 'credit-card', c: 'teal', t: 'وسائل الدفع', d: 'أرقام الربط في Paymob · الوضع الحي والاختبار', items: M.map(function (m) { return [m.mode === 'live' ? 'الوضع الحي' : 'الاختبار', m.label, 'رقم الربط ' + m.integration_id, !!m.enabled, 'm:' + m.id]; }) },
      { id: 'par', g: 'handshake', c: 'violet', t: 'الشركاء', d: 'شحن المحفظة · الدفع في الفرصة · الرسوم · الاسترداد', items: [['الخدمات', 'شحن المحفظة عبر البوابة', 'خيار «بوابة الدفع» في «إيداع رصيد» — عمليته DPG وتُضاف للمحفظة فورًا', on('par_wallet'), 's:par_wallet'], ['الخدمات', 'الدفع في الفرصة عبر البوابة', 'يُضاف للمحفظة ثم يُحجز للمشاركة', on('par_opp'), 's:par_opp'], ['الخدمات', 'روابط الشركاء', 'رابط لشحن المحفظة أو الدفع في فرصة — يتوقف تلقائيًا إن أُغلقت الفرصة أو اكتملت', on('par_links'), 's:par_links'],
        ['الرسوم', 'رسوم البوابة على الشريك', pf + '٪ وضريبتها — ومع كل رابط تختار تفعيلها أو لا', on('par_fee'), 's:par_fee'], ['الاسترداد', 'الرسوم عند الاسترداد', 'تُلغى ويُعاد المبلغ كاملًا (RPG) — لا تُحسب على المنصة ولا على الدافع', true, 'ro']] },
      { id: 'rec', g: 'calendar-check', c: 'slate', t: 'الخصم المتكرر', d: 'البطاقات المحفوظة · الاشتراكات', items: [['الخدمة', 'البطاقات المحفوظة', 'يحفظ الدافع بطاقته في صفحة Paymob', on('saved_cards'), 's:saved_cards'], ['الخدمة', 'الاشتراكات', 'تحتاج مفتاح API ووسيلة MOTO', on('subscriptions'), 's:subscriptions']] }];
  }
  function tabSet() {
    var G = setGroups(), all = []; G.forEach(function (g) { all = all.concat(g.items); }); var on = all.filter(function (x) { return x[3]; }).length;
    return '<section class="gw-pn">' + sumBar([['', 'عناصر الإعدادات', all.length, null, 0, 'gear-six', 'teal'], ['ok', 'مفعّل', on], ['cnl', 'موقوف', all.length - on, null, 0, 'pause', 'slate']], true)
      + '<div class="gw-sg">' + G.map(function (g) { var o = g.items.filter(function (x) { return x[3]; }).length; return '<button type="button" class="gw-sgc" data-a="go:sg:' + g.id + '"><span class="gw-sgh">' + T(g.g, g.c) + '<b>' + g.t + '</b></span><small>' + g.d + '</small><span class="gw-sgf">' + (o ? chip(o + ' مفعّل', 'ok') : '') + (g.items.length - o ? chip((g.items.length - o) + ' موقوف', 'none') : '') + '<span class="gw-go">عرض وتعديل' + I('caret-left', 14) + '</span></span></button>'; }).join('') + '</div></section>';
  }
  function pageSg(id) {
    var g = setGroups().filter(function (x) { return x.id === id; })[0], last = '', can = !!CAN.methods;
    var h = '<section class="gw-rh" style="--tn:' + tn('info') + '">' + T(g.g, g.c) + '<div class="gw-tx"><small>إعدادات بوابة الدفع</small><h2>' + g.t + '</h2><div class="gw-ln">' + g.d + '</div></div></section><section class="gw-pn">';
    g.items.forEach(function (x, i) { var key = x[4], isOn = x[3], cf = ST.sgo === id + ':' + i;
      if (x[0] !== last) { h += '<div class="gw-sgh2">' + x[0] + '</div>'; last = x[0]; }
      h += '<div class="gw-sir"><span><b>' + x[1] + '</b><small>' + H(x[2]) + '</small></span><span class="gw-sia">' + stc(isOn ? 'مفعّل' : 'موقوف', isOn ? 'ok' : 'none') + (key !== 'ro' && can ? '<button type="button" class="gw-sw' + (isOn ? ' is-on' : '') + '" role="switch" aria-checked="' + isOn + '" aria-label="' + x[1] + '" data-a="sgt:' + id + ':' + i + '"></button>' : '') + '</span></div>';
      if (cf) h += '<div class="gw-frm gw-in">' + (isOn ? '<div class="gw-wbox">' + I('warning', 16) + '<span>إيقاف «' + x[1] + '» يُخفي الخدمة عمّن يستخدمها الآن. وإن أردت فأكمل.</span></div>' : '<p>تشغيل «' + x[1] + '».</p>')
        + (key === 's:par_fee' ? '<label class="gw-fld"><small>نسبة رسوم البوابة على الشريك (٪) — وتُضاف ضريبتها 15٪</small><input class="gw-inp" data-pfp="1" inputmode="decimal" dir="ltr" value="' + H(String(OV && OV.par_fee ? OV.par_fee.pct : '')) + '" placeholder="2.3"></label>' : '')
        + '<div class="gw-row">' + btn(ST.busy ? 'جارٍ…' : isOn ? 'نعم، أوقف' : 'نعم، شغّل', 'sgok:' + id + ':' + i, { pri: !isOn, dng: isOn, f: isOn, dis: !!ST.busy }) + (key === 's:par_fee' && isOn ? btn('حفظ النسبة فقط', 'sgpf:' + id + ':' + i, { dis: !!ST.busy }) : '') + btn('تراجع', 'sgx', { gh: 1 }) + '</div></div>'; });
    if (!can) h += '<div class="gw-bd"><div class="gw-note">' + I('lock-key', 16) + '<span>التعديل لمن يملك صلاحية إعدادات النظام.</span></div></div>';
    return h + '</section>';
  }

  /* ===== قالب صفحة السجل — واحد لكل الأنواع ===== */
  function back(t, a) { return '<button type="button" class="gw-bk" data-a="' + a + '">' + I('caret-right', 16) + '<span>رجوع إلى ' + t + '</span></button>'; }
  function steps(L, n) { return '<ol class="gw-stp">' + L.map(function (t, j) { var k = j + 1; return '<li class="' + (n > k ? 'is-ok' : n === k ? 'is-on' : '') + '"><i>' + (n > k ? '✓' : k) + '</i>' + t + '</li>'; }).join('') + '</ol>'; }
  function rhead(g, c, kick, title, ln, mlabel, amt, t) { return '<section class="gw-rh" style="--tn:' + tn(t) + '">' + T(g, c) + '<div class="gw-tx"><small>' + kick + '</small><h2>' + title + '</h2><div class="gw-ln">' + ln + '</div></div>' + (mlabel ? '<div class="gw-ma"><small>' + mlabel + '</small><b class="gw-n">' + amt + '</b></div>' : '') + '</section>'; }
  function strip(L) { return '<section class="gw-strip" style="--n:' + L.length + '">' + L.map(function (x) { return '<div class="gw-sk' + (x[3] ? ' is-' + x[3] : '') + '">' + T(x[0], x[1], 'is-sm') + '<div><small>' + x[2] + '</small><b class="gw-n">' + x[4] + '</b></div></div>'; }).join('') + '</section>'; }
  var CDC = { 'credit-card': 'blue', hash: 'slate', receipt: 'saffron', 'arrows-left-right': 'red', 'list-checks': 'blue', 'link-simple': 'teal', 'clock-counter-clockwise': 'slate', 'note-pencil': 'violet', 'chat-circle-dots': 'blue', warning: 'saffron', 'check-circle': 'green', 'x-circle': 'red', 'file-text': 'blue', 'upload-simple': 'teal', 'paper-plane-tilt': 'blue' };
  function card(g, t, body, x) { return '<section class="gw-cd"><h3>' + T(g, CDC[g] || 'teal', 'is-xs') + '<span>' + t + '</span>' + (x ? '<span class="gw-x">' + x + '</span>' : '') + '</h3>' + body + '</section>'; }
  function kv(L) { return '<div class="gw-bd"><div class="gw-kv">' + L.filter(Boolean).map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div></div>'; }
  function amT(L, tot) { return '<div class="gw-amt">' + L.map(function (x) { return '<div class="' + (x[2] || '') + '"><span>' + x[0] + '</span><b class="gw-n">' + x[1] + '</b></div>'; }).join('') + (tot ? '<div class="is-tot"><span>' + tot[0] + '</span><b class="gw-n">' + tot[1] + '</b></div>' : '') + '</div>'; }
  function rel(L) { L = L.filter(Boolean); return L.length ? card('link-simple', 'مرتبط بها', '<div class="gw-rel">' + L.map(function (x) { return '<button type="button" data-a="' + x[0] + '">' + T(x[1], x[2], 'is-sm') + '<span><b>' + x[3] + '</b><small>' + x[4] + '</small></span>' + I('caret-left', 16) + '</button>'; }).join('') + '</div>') : ''; }
  function tlog(L) { return card('clock-counter-clockwise', 'السجل', '<ul class="gw-tl">' + L.filter(Boolean).map(function (x) { return '<li class="' + (x[3] || '') + '"><i>' + I(x[0], 13) + '</i><span><b>' + x[1] + '</b><small>' + (x[2] || '') + '</small></span></li>'; }).join('') + '</ul>'); }
  /* الإجراءات: كل إجراء يفتح نموذجه داخل البطاقة نفسها — لا نوافذ */
  function acts(L, emptyTxt) { L = L.filter(Boolean);
    if (!L.length) return card('list-checks', 'الإجراءات', '<div class="gw-bd"><div class="gw-note">' + I('info', 16) + '<span>' + (emptyTxt || 'لا إجراءات عليه في حالته الحالية') + '</span></div></div>');
    return card('list-checks', 'الإجراءات', '<div class="gw-acts">' + L.map(function (x) { var on = ST.form === x.k;
      return '<button type="button" class="gw-act' + (x.pri ? ' is-pri' : '') + (on ? ' is-on' : '') + '" data-a="form:' + x.k + '" aria-expanded="' + on + '">' + T(x.g, x.c, 'is-sm') + '<span><b>' + x.t + '</b><small>' + x.s + '</small></span>' + I(on ? 'caret-down' : 'caret-left', 16) + '</button>' + (on ? '<div class="gw-frm">' + x.form() + '</div>' : ''); }).join('') + '</div>'); }
  var fBtns = function (a, label, o) { return '<div class="gw-row">' + btn(ST.busy ? 'جارٍ التنفيذ…' : label, a, Object.assign({ pri: 1, g: 'check', dis: !!ST.busy }, o || {})) + btn('تراجع', 'form:', { gh: 1 }) + '</div>'; };
  var warnB = function (t) { return '<div class="gw-wbox">' + I('warning', 16) + '<span>' + t + '</span></div>'; };
  function rec(m, s) { return '<div class="gw-rg"><div class="gw-col">' + m + '</div><div class="gw-col gw-side">' + s + '</div></div>'; }

  function pageOp(o) {
    var S0 = STL[o.st] || ['—', 'none'], x = o.xf && xfBy(o.xf), D = DF.filter(function (q) { return q.op === o.id; }), rq = RQ.filter(function (r) { return r.op === o.id; })[0], lk = LK.filter(function (l) { return l.op === o.id; })[0], par = o.k === 'par', okk = OKST.indexOf(o.st) >= 0, gw = o.gw || {};
    var h = rhead(KIND[o.k][0], KIND[o.k][1], KIND[o.k][2] + (o.k === 'ctr' && o.inst ? ' · الدفعة ' + o.inst + (o.n ? ' من ' + o.n : '') : ' · ' + WH(refOf(o))), H(o.name), chip(S0[0], S0[1]) + '<span class="gw-n">' + dD(o.at) + ' · ' + tT(o.at) + '</span>' + (o.st === 'fail' || o.st === 'pend' ? '' : '<span>' + (MT[o.m] || '') + (o.l4 ? ' ' + B('•' + o.l4) : '') + '</span>'), par ? 'دفع الشريك' : 'المبلغ', Mb(o.amt), S0[1]);
    if (o.st === 'rf') h += strip([['arrow-counter-clockwise', 'saffron', 'أُعيد للدافع', 'neg', N(-o.amt)], ['receipt', 'slate', 'رسوم البوابة', '', '<span class="gw-sm">ملغاة</span>']]);
    else if (okk) h += strip([['receipt', 'red', 'رسوم Paymob' + (o.est ? ' (تقديرية)' : ''), 'neg', N(-o.fee)], ['receipt', 'saffron', 'ضريبة الرسوم', 'neg', N(-o.vat)], ['wallet', 'green', 'الصافي للمنصة', 'hl', N(net(o))]]);
    else if (o.st === 'fail') h += strip([[o.inc ? 'hourglass-medium' : 'x-circle', o.inc ? 'saffron' : 'red', o.inc ? 'ما حدث' : 'سبب الرفض', '', '<span class="gw-sm">' + H(o.why || 'رفض البنك المُصدر') + '</span>'], ['wallet', 'slate', 'خُصم من الدافع', '', '0.00']]);
    else h += strip([['wallet', 'slate', 'خُصم من الدافع حتى الآن', '', '0.00']]);
    var IS = issues(o);
    var main = (IS.length ? card('warning', 'تحتاج مراجعة', '<div class="gw-bd gw-stack">' + IS.map(function (q) { return warnB('<b>' + q[1] + '</b> — ' + q[2]); }).join('') + '</div>') : '')
      + card('credit-card', 'تفاصيل الدفع', kv([['الدافع', H(o.name)], [par ? 'الغرض' : 'المرجع', WH(refOf(o))], o.k === 'ctr' && o.inst ? ['الدفعة', o.inst + (o.n ? ' من ' + o.n : '')] : null, par && o.sh ? ['الحصص', o.sh] : null, ['الوسيلة', (MT[o.m] || '—') + (o.l4 ? ' ' + B('•' + o.l4) : '')], ['التاريخ', dD(o.at) + ' · ' + tT(o.at)], ['المصدر', o.pl ? 'الرابط ' + B(o.pl) : o.src === 'app' ? 'تطبيق Paymob' : par ? '«إيداع رصيد»' : 'بوابة الدفع']]))
      + (par && okk ? card('receipt', 'المبالغ مفصّلة', '<div class="gw-bd">' + amT([['دفع الشريك', N(o.amt)]].concat(o.pfee ? [['رسوم البوابة على الشريك ' + o.pct + '٪', N(o.pfee)], ['ضريبة رسوم الشريك', N(o.pvat)]] : [['رسوم البوابة على الشريك', 'لا رسوم']]).concat([['أُضيف لمحفظة الشريك', N(o.base)], ['رسوم Paymob الفعلية', N(-o.fee)], ['ضريبة رسوم Paymob', N(-o.vat)]]), ['الصافي للمنصة', N(net(o))]) + '</div>') : '')
      + card('hash', 'بيانات Paymob', kv([['رقم العملية', B(o.trx)], gw.order ? ['رقم الطلب', B(gw.order)] : null, gw.rrn ? ['RRN', B(gw.rrn)] : null, gw.auth ? ['رمز الموافقة', B(gw.auth)] : null, gw.receipt && gw.receipt !== gw.rrn ? ['رقم الإيصال', B(gw.receipt)] : null, gw.s3d != null ? ['3-D Secure', gw.s3d ? 'نعم' : 'لا'] : null, gw.paid ? ['وقت التأكيد', dD(gw.paid) + ' · ' + tT(gw.paid)] : null, gw.kind ? ['نوع البطاقة', H(gw.kind)] : null, gw.country ? ['بلد البطاقة', H(gw.country)] : null, !x && okk ? ['التحويل', 'لم يدخل تحويلًا بعد'] : null, okk ? ['الرسوم', o.est ? 'تقديرية حتى يصل تقرير Paymob' : 'من تقرير Paymob'] : null]));
    D.forEach(function (d) { main += card('arrows-left-right', 'الرسوم مقابل الاتفاق', '<div class="gw-bd"><div class="gw-cmp"><div><small>المتفق عليه مع الضريبة</small><b class="gw-n">' + N(d.exp) + '</b></div>' + I('arrows-left-right', 20) + '<div class="is-hl"><small>في تقرير Paymob</small><b class="gw-n">' + N(d.act) + '</b></div></div></div>', 'الفرق ' + N(d.diff) + ' ر.س'); });
    var A = [];
    if (o.k === 'ctr' && o.st === 'ok' && o.t && CAN.links) A.push({ k: 'ntf', g: 'paper-plane-tilt', c: 'blue', t: 'إعادة إرسال الإيصال', s: 'يصل العميل بقنواته المفعّلة', form: function () { return '<p>يصل العميل إيصال هذه العملية من جديد.</p>' + fBtns('ntfgo:' + o.trx, 'نعم، أرسل', { g: 'paper-plane-tilt' }); } });
    if (!o.t || !o.t.ext) A.push({ k: 'inq', g: 'magnifying-glass', c: 'teal', t: 'استعلام من Paymob', s: 'تحديث حالة العملية', pri: o.st === 'pend', form: function () { return '<p>يُسأل Paymob عن حالة العملية ' + B(o.trx) + ' وتُحدَّث هنا.</p>' + fBtns('inq:' + o.trx, 'استعلم الآن', { g: 'magnifying-glass' }); } });
    if (o.st === 'ok' && o.t && !o.t.ext && !rq && CAN.methods) A.push({ k: 'rf', g: 'arrow-counter-clockwise', c: 'saffron', t: 'استرداد', s: 'يُعاد المبلغ كاملًا للبطاقة', form: function () { return amT([[o.k === 'ctr' ? 'أثره على العقد' : 'العملية', o.k === 'ctr' ? 'الدفعة ' + (o.inst || '') + ' تعود مستحقة' : 'خارج العقود'], ['رسوم البوابة', 'تُلغى']], ['يُعاد إلى ' + (MT[o.m] || '') + (o.l4 ? ' •' + o.l4 : ''), N(o.amt)]) + warnB('يُنفَّذ الآن في Paymob ولا يمكن التراجع عنه، ويصل الدافع إشعار الاسترداد. وإن أردت فأكمل.') + fBtns('rfgo:' + o.trx, 'نعم، نفّذ الاسترداد', { pri: 0, dng: 1, f: 1, g: 'arrow-counter-clockwise' }); } });
    var log = [['credit-card', 'بدأ الدفع', (o.pl ? 'من الرابط ' + o.pl + ' · ' : '') + dD(o.at) + ' · ' + tT(o.at)]];
    if (o.st === 'fail') log.push(['x-circle', 'رُفضت', H(o.why || 'رفض البنك'), 'is-b']); else if (o.st === 'pend') log.push(['hourglass-medium', 'بانتظار تأكيد Paymob', 'لم يصل الإشعار', 'is-w']);
    else { log.push(['check-circle', 'نجح الدفع', tT(o.at)]); log.push(par ? ['wallet', 'أُضيف لمحفظة الشريك', o.ref || ''] : o.k === 'ctr' ? ['receipt', 'سُجّلت في العقد', B(o.ref)] : ['tray', 'سُجّلت خارج العقود', '']); log.push(x ? ['bank', 'دخلت التحويل ' + x.id, dD(x.at)] : ['hourglass-medium', 'تنتظر تحويل Paymob', '', 'is-w']); }
    if (o.st === 'rf') log.push(['arrow-counter-clockwise', 'استُردت', N(o.rfd || o.amt) + ' ر.س أُعيدت للبطاقة']);
    var side = acts(A) + rel([x ? ['go:xf:' + x.id, 'bank', 'teal', 'التحويل ' + B(x.id), XB(x)[0] + ' · ' + dD(x.at)] : null, lk ? ['go:lk:' + lk.id, 'link-simple', 'teal', 'الرابط ' + B(lk.id), LKS[lk.st][0]] : null, rq ? ['go:rq:' + rq.id, 'arrow-counter-clockwise', 'blue', 'طلب ' + RQK[rq.kind], RQS[rq.st][0]] : null].concat(D.map(function (d) { return ['go:df:' + d.id, (DK[d.k] || DK.other)[0], (DK[d.k] || DK.other)[1], d.t, 'الفرق ' + N(d.diff) + ' ر.س · ' + DST[d.st][0]]; }))) + tlog(log);
    return h + rec(main, side);
  }
  function pageXf(x) {
    var S0 = XS[x.st], D = DF.filter(function (d) { return d.xf === x.id; }), g = sum(x.ops.filter(function (o) { return o.st !== 'rf'; }), function (o) { return o.amt; });
    var XBx = XB(x), h = rhead('bank', 'teal', 'تحويل Paymob إلى حساب المنصة', 'التحويل ' + B(x.id), chip(XBx[0], XBx[1]) + '<span class="gw-n">' + dD(x.at) + '</span>' + (x.bank ? '<span>' + B(x.bank) + '</span>' : ''), 'المودَع', x.net == null ? '<span class="gw-sm">بانتظار التقرير</span>' : Mb(x.net), XBx[1]);
    h += strip([['coins', 'blue', 'الإجمالي', '', N(x.gross)], ['receipt', 'red', 'الرسوم مع الضريبة', 'neg', N(-x.fee)], ['bank', 'slate', 'رسم التحويل', 'neg', N(-(x.tf || 0))]]);
    var P = ['ctr', 'par', 'out'].map(function (k) { return [k, x.ops.filter(function (o) { return o.k === k; })]; }).filter(function (q) { return q[1].length; });
    var main = card('list-checks', 'عمليات التحويل', P.map(function (q) { var key = 'xp' + x.id + q[0], on = ST.open[key] !== false, L2 = q[1].filter(function (o) { return o.st !== 'rf'; }), gg = sum(L2, function (o) { return o.amt; }), ff = sum(L2, function (o) { return o.fee + o.vat; });
      return '<button type="button" class="gw-lg" data-a="grp:' + key + ':0" aria-expanded="' + on + '">' + T(PARTY[q[0]][1], PARTY[q[0]][2], 'is-sm') + '<span><b>' + PARTY[q[0]][0] + '</b><small> · ' + cnt(q[1].length, OPW) + ' · الرسوم ' + N(ff) + '</small></span><span class="gw-am gw-n">' + N(R2(gg - ff)) + '<small>ر.س</small></span>' + I('caret-down', 18).replace('class="gx-i"', 'class="gx-i gw-cv"') + '</button>' + (on ? '<div class="gw-xrow">' + q[1].map(opRow).join('') + '</div>' : ''); }).join('') || emp('list-checks', 'slate', 'لا عمليات مربوطة بهذا التحويل'), cnt(x.ops.length, OPW))
      + card('arrows-left-right', 'المطابقة', '<div class="gw-bd">' + amT([['مجموع العمليات في المنصة', N(g)], ['الإجمالي في تقرير Paymob', N(x.gross)], x.rf ? ['مسترد من هذا التحويل', N(-x.rf), 'is-neg'] : null].filter(Boolean), ['الفرق بين المنصة والتقرير', N(R2(x.gross - g))]) + '</div>');
    var side = acts([x.net != null && !x.ok && CAN.methods ? { k: 'bank', g: 'check-circle', c: 'green', t: 'تأكيد الوصول للبنك', s: 'بعد ظهوره في كشف الحساب البنكي', pri: 1, form: function () { return '<p>يُسجَّل أن ' + N(x.net) + ' ر.س وصلت الحساب ' + B(x.bank || '') + '.</p>' + fBtns('bank:' + x.id, 'تأكيد الوصول'); } } : null,
      { k: 'csv', g: 'download-simple', c: 'slate', t: 'تنزيل كشف التحويل', s: 'عملياته ومبالغه (CSV)', form: function () { return fBtns('csv:xf:' + x.id, 'تنزيل', { g: 'download-simple' }); } }])
      + rel(D.map(function (d) { return ['go:df:' + d.id, (DK[d.k] || DK.other)[0], (DK[d.k] || DK.other)[1], d.t + ' · ' + B(d.trx), 'الفرق ' + N(d.diff) + ' ر.س · ' + DST[d.st][0]]; }))
      + tlog([['bank', 'أنشأ Paymob التحويل', dD(x.at)], x.net == null ? ['hourglass-medium', 'بانتظار تقرير التحويل من Paymob', '', 'is-w'] : ['upload-simple', 'طوبق من تقرير التحويلات', ''], x.ok ? ['check-circle', 'وصل البنك', x.bank ? B(x.bank) : ''] : x.net != null ? ['hourglass-medium', 'بانتظار تأكيد وصوله للبنك', '', 'is-w'] : null]);
    return h + rec(main, side);
  }
  function setOpts(d) {
    var pk = dfPk(d);
    if (pk === 'par' && d.k === 'par') return d.diff > 0 ? [['buildings', 'تتحمله المنصة', 'يُقيَّد مصروفًا على المنصة — لا يمس محفظة الشريك', 0], ['wallet', 'يُخصم من محفظة الشريك', 'بعملية DED بمبلغ ' + N(d.diff) + ' ر.س من رصيده المتاح', 1, 'deduct']]
      : [['buildings', 'يبقى للمنصة', 'لا يمس محفظة الشريك', 0], ['wallet', 'يُعاد لمحفظة الشريك', 'بعملية GRT بمبلغ ' + N(-d.diff) + ' ر.س تُضاف لرصيده', 1, 'grant']];
    if (d.k === 'amt') return [['clipboard-text', 'يبقى مستحقًا في الدفعة', 'يظهر الباقي ' + N(Math.abs(d.diff)) + ' ر.س على الدفعة نفسها', 1], ['link-simple', 'تحصيله برابط دفع للعميل', 'يُنشأ رابط بالباقي من «رابط دفع لعميل»', 1], ['buildings', 'تتحمله المنصة', 'تُقفل الدفعة ويُقيَّد الفرق على المنصة', 0]];
    return [['arrow-counter-clockwise', 'استُرد من Paymob', 'يُسجَّل المبلغ المسترد وتاريخه في التحويل القادم', 0], ['file-text', 'خطأ في التقرير', 'لا فرق فعلي — يُصحَّح من التقرير التالي', 0], ['buildings', 'تتحمله المنصة', 'يُقيَّد مصروفًا على المنصة', 0]];
  }
  /* v2108: «ملاحظاتنا على العملية» — المشكلة · تفصيل الرسوم (الرسوم · الضريبة 15٪ · الإجمالي) · نقطة جوهرية ونص الملحق (1) · المطلوب
     + ملحق: عمليات البطاقة نفسها برقم العملية والتاريخ والتصنيف والرسوم ورقم التحويل ومبلغه. pm: بلا رقم البطاقة ولا بيانات العميل */
  function dfWhy(d, pm) {
    var o = opBy(d.op) || {}, a = o.amt || 0, F = function (v) { return R2(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var isM = function (x) { return (x.t && x.t.net === 'mada') || x.m === 'mada'; };
    var cl = function (x) { return isM(x) ? (x.m === 'apple' ? 'مدى (عبر Apple Pay)' : 'مدى') : (MT[x.m] || '—'); };
    var rate = function (fee, amt) { if (!amt || fee == null) return ''; var r = Math.round((fee - 1) / amt * 10000) / 100; return r > 0 && r < 20 ? r + '٪ + 1' : ''; };
    var parts = function (pct) { var f = R2(a * pct / 100 + 1), v = R2(f * 0.15); return [f, v, R2(f + v)]; };
    var pf = o.fee != null ? R2(o.fee) : R2(d.act / 1.15), pv = o.vat != null ? R2(o.vat) : R2(d.act - pf), rAct = rate(pf, a);
    var KEY = 'جميع البطاقات المستخدمة في الدفع لدينا صادرة في السعودية من بنوك ومحافظ سعودية، فلا ينطبق عليها سعر البطاقات الدولية.' + (o.m === 'apple' ? ' وينص الملحق رقم (1) من الاتفاقية على أن رسوم Apple Pay «على حسب نوع البطاقة».' : '');
    var q = d.k === 'q', pct = q ? 2.7 : 1, E = parts(pct);
    if (d.k !== 'q' && d.k !== 'claim') return d.t ? { p: d.t + (d.note ? ' — ' + d.note : '') } : null;
    /* عمليات البطاقة نفسها حتى هذه العملية: المطالبة = عمليات «مدى» السابقة · الاستفسار = كل عمليات البطاقة */
    var C = OPS.filter(function (x) { return o.l4 && x.l4 === o.l4 && OKST.indexOf(x.st) >= 0 && String(x.at) <= String(o.at) && (x.id === o.id || q || isM(x)); }).sort(function (p1, p2) { return String(p1.at) < String(p2.at) ? -1 : 1; });
    var nP = C.filter(function (x) { return x.id !== o.id; }).length, nT = nP === 1 ? 'عملية سابقة' : nP === 2 ? 'عمليتين سابقتين' : nP + ' عمليات سابقة';
    /* v2118: «ما المشكلة» لهذه العملية وحدها — بلا رقم البطاقة؛ تُعرَّف البطاقة بآخر عملية «مدى» سابقة لها */
    var PR = C.filter(function (x) { return x.id !== o.id && isM(x); }), lastM = PR[PR.length - 1];
    /* v2119: المشكلة سطر قصير لكل عملية، وسجلّ البطاقة (عمليات «مدى») يُذكر مرة واحدة في ملخص البطاقات */
    var probTxt = q ? 'احتُسبت ' + (rAct || 'نسبة') + ' وهي غير موجودة في الاتفاقية — الصحيح 2.7٪ + 1 على الأكثر (بطاقة سعودية)'
      : isM(o) ? 'صُنّفت «مدى» واحتُسبت ' + (rAct || 'بسعر أعلى') + ' — الصحيح 1٪ + 1'
      : 'صُنّفت «' + (MT[o.m] || '—') + '» واحتُسبت ' + (rAct || 'بسعر أعلى') + ' — الصحيح 1٪ + 1 لأن البطاقة نفسها احتُسبت «مدى» قبلها';
    var dS0 = function (x) { return dD(x.at).replace(/\s*\d{4}$/, ''); };
    var MO = o.l4 ? OPS.filter(function (x) { return x.l4 === o.l4 && OKST.indexOf(x.st) >= 0 && isM(x); }).sort(function (p1, p2) { return String(p1.at) < String(p2.at) ? -1 : 1; }).map(function (x) { return x.trx + ' (' + dS0(x) + ')'; }) : [];
    var ann = C.length > 1 ? { tt: 'عمليات البطاقة نفسها في تقارير Paymob' + (q ? '' : ' — صُنّفت «مدى» ثم هذه العملية'), head: ['رقم العملية', 'التاريخ', 'المبلغ', 'التصنيف', 'السعر', 'الرسوم', 'الضريبة 15٪', 'رقم التحويل', 'صافي التحويل'],
      rows: C.map(function (x) { var xf = x.xf && xfBy(x.xf); return [String(x.trx), dD(x.at), F(x.amt), cl(x), rate(x.fee, x.amt) || '—', F(x.fee || 0), F(x.vat || 0), x.xf ? String(x.xf) : 'لم يُحوَّل', xf && xf.net != null ? F(xf.net) : '—']; }), hl: C.length - 1 } : null;
    return {
      p: q ? 'احتسب Paymob رسوم هذه العملية بنسبة ' + (rAct || 'غير معروفة') + '، وهي غير موجودة في الاتفاقية، ولم يحدّد نوع البطاقة في تقريره.'
        : isM(o) ? 'صنّف Paymob هذه العملية «مدى»، لكنه احتسب رسومها بسعر أعلى من سعر مدى.'
        : 'البطاقة نفسها' + (pm ? '' : ' •' + o.l4) + ' صنّفها Paymob «مدى» في ' + (nP ? nT : 'عمليات سابقة') + (ann ? ' (الملحق)' : '') + '، ثم صنّف هذه العملية «' + (MT[o.m] || '—') + '» واحتسب رسومها بسعر أعلى.',
      tt: 'تفصيل رسوم هذه العملية (' + F(a) + ' ريال)', head: ['البيان', 'الرسوم', 'الضريبة 15٪', 'الإجمالي'],
      rows: [['المحتسب من Paymob' + (rAct ? ' (' + rAct + ')' : ''), F(pf), F(pv), F(d.act)], ['المستحق حسب الاتفاقية (' + (q ? 'محلية 2.7٪ + 1' : 'مدى 1٪ + 1') + ')', F(E[0]), F(E[1]), F(E[2])], ['الفرق المطلوب ردّه', F(pf - E[0]), F(pv - E[1]), F(d.diff)]], hl: 2,
      key: KEY,
      need: 'ردّ ' + F(d.diff) + ' ريال شاملة الضريبة' + (o.xf ? ' عن هذه العملية المحوَّلة ضمن التحويل رقم ' + o.xf + (xfBy(o.xf) && xfBy(o.xf).net != null ? ' (المحوَّل ' + F(xfBy(o.xf).net) + ' ريال)' : '') : ' عن هذه العملية') + '.' + (q ? ' وإن كانت البطاقة مدى فالمستحق ' + F(parts(1)[2]) + ' ريال والفرق ' + F(d.act - parts(1)[2]) + ' ريال.' : ''),
      ann: ann, n: { trx: String(o.trx), d: dD(o.at), xf: o.xf ? String(o.xf) : '', amt: a, pf: pf, pv: pv, ef: E[0], ev: E[1], act: d.act, diff: d.diff, k: d.k, c: o.l4 || '', pm: q ? 0 : nP, cls: MT[o.m] || '—', rt: rAct || '—', xd: o.xf && xfBy(o.xf) ? dD(xfBy(o.xf).at) : '', xn: o.xf && xfBy(o.xf) && xfBy(o.xf).net != null ? xfBy(o.xf).net : null, xc: o.xf && xfBy(o.xf) ? xfBy(o.xf).ops.length : 0, prob: probTxt, ds: dS0(o), mo: MO } };
  }
  function whyHtml(w) { if (!w) return '';
    return '<div class="gw-why"><p><b>المشكلة:</b> ' + H(w.p) + '</p>' + (w.rows ? '<small>' + H(w.tt || '') + '</small><table class="gw-wt"><thead><tr>' + w.head.map(function (h) { return '<th>' + H(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + w.rows.map(function (r, i) { return '<tr' + (i === w.hl ? ' class="is-hl"' : '') + '>' + r.map(function (c) { return '<td>' + WH(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '') + (w.key ? '<p class="gw-key"><b>نقطة جوهرية:</b> ' + H(w.key) + '</p>' : '') + (w.need ? '<p><b>المطلوب:</b> ' + H(w.need) + '</p>' : '') + (w.ann ? '<small>' + H(w.ann.tt) + '</small><div class="gw-wtx"><table class="gw-wt"><thead><tr>' + w.ann.head.map(function (h) { return '<th>' + H(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + w.ann.rows.map(function (r, i) { return '<tr' + (i === w.ann.hl ? ' class="is-hl"' : '') + '>' + r.map(function (c) { return '<td>' + WH(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>'; }
  function pageDf(d) {
    var o = opBy(d.op) || { id: '', trx: d.trx, name: '', m: 'unk', l4: '' }, K = DK[d.k] || DK.other, x = d.xf && xfBy(d.xf), S0 = DST[d.st], pk = dfPk(d);
    var lab = { claim: ['المتفق عليه مع الضريبة', 'في تقرير Paymob'], q: ['أقرب سعر في الاتفاق', 'في تقرير Paymob'], amt: ['المطلوب', 'المدفوع'], par: ['المحصّل من الشريك', 'رسوم Paymob الفعلية'], other: ['المتوقع', 'الفعلي'] }[d.k] || ['المتوقع', 'الفعلي'];
    var h = rhead(K[0], K[1], K[2] + ' · ' + (d.manual ? 'سُجّل ' : 'رُصد ') + dD(d.at), H(d.t), chip(S0[0], d.st === 'closed' ? 'ok' : d.st === 'open' ? 'warn' : 'info') + '<span>العملية ' + B(d.trx) + (o.name ? ' · ' + H(o.name) : '') + '</span>', 'الفرق', Mb(d.diff), d.st === 'closed' ? 'ok' : 'warn');
    var rt = function (v) { var a = o.amt || 0; if (!a || !v) return ''; var r = (v / 1.15 - 1) / a * 100; return r > 0 && r < 20 ? (Math.round(r * 100) / 100) + '٪ + 1' : ''; }, rAct = rt(d.act), rExp = rt(d.exp);
    var AGR = 'مدى <bdi dir="ltr">1٪ + 1</bdi> · البطاقات المحلية <bdi dir="ltr">2.7٪ + 1</bdi> · الدولية <bdi dir="ltr">3.7٪ + 1</bdi> ر.س (والضريبة 15٪ على الرسوم)';
    var why = d.k === 'q' || d.k === 'claim' ? whyHtml(dfWhy(d, false)) : '';
    var main = card('arrows-left-right', 'المقارنة', '<div class="gw-bd gw-stack"><div class="gw-cmp"><div><small>' + lab[0] + '</small><b class="gw-n">' + N(d.exp) + '</b></div>' + I('arrows-left-right', 20) + '<div class="is-hl"><small>' + lab[1] + '</small><b class="gw-n">' + N(d.act) + '</b></div></div>'
      + why
      + (d.note ? '<div class="gw-note">' + I('note-pencil', 16) + '<span>' + H(d.note) + '</span></div>' : '') + '</div>')
      + (o.id ? card('list-checks', 'العملية ' + B(o.trx), kv([['الدافع', H(o.name)], ['المرجع', WH(refOf(o))], ['المبلغ', N(o.amt) + ' ر.س'], ['الوسيلة', (MT[o.m] || '—') + (o.l4 ? ' ' + B('•' + o.l4) : '')], ['التاريخ', dD(o.at)]]) + '<div class="gw-bd gw-pt0">' + btn('فتح العملية', 'go:op:' + o.id, { sm: 1, g: 'caret-left' }) + '</div>') : '')
      + (d.st === 'closed' ? card('check-circle', 'التسوية', kv([['كيف سُوّي', H(d.res || 'أُغلق')], ['بواسطة', H(d.by || '—')], ['التاريخ', d.sat ? dD(d.sat) : '—'], d.rnote ? ['الملاحظة', H(d.rnote)] : null]) + (d.att && d.uid ? '<div class="gw-bd gw-pt0">' + btn(H(d.att.n || 'المرفق'), 'dfdl:' + d.uid, { sm: 1, g: 'paperclip' }) + '</div>' : '')) : '');
    var O = setOpts(d), canS = CAN.methods && d.st !== 'closed';
    var side = acts([canS && (d.k === 'claim' || d.k === 'q') && d.st === 'open' ? { k: 'send', g: 'paper-plane-tilt', c: 'red', t: 'تسجيل إرسالها إلى Paymob', s: 'بعد إرسال المطالبة من قناتك المعتادة', pri: 1, form: function () { return '<p>أرسل المطالبة لـ Paymob ثم سجّل هنا أنها أُرسلت — وتبقى مفتوحة حتى تسويتها.</p>' + fBtns('dfsend:' + d.id, 'سُجّل الإرسال'); } } : null,
      canS ? { k: 'set', g: 'check-circle', c: 'blue', t: 'تسوية الفرق', s: 'اختر كيف سُوّي', pri: d.k !== 'claim' && d.k !== 'q', form: function () {
        return O.map(function (op, j) { return '<button type="button" class="gw-opt' + (ST.opt === j ? ' is-on' : '') + '" data-a="opt:' + j + '"><i class="gw-ck"></i><span><b>' + op[1] + '</b><small>' + op[2] + '</small></span></button>'; }).join('')
          + (ST.opt != null && O[ST.opt][3] ? warnB('هذه التسوية تمس ' + (pk === 'par' ? 'محفظة الشريك' : 'حساب العميل') + ' وتصله رسالة بها. وإن أردت فأكمل.') : '')
          + '<label class="gw-fld"><small>ملاحظة التسوية (تُحفظ في السجل)</small><textarea class="gw-inp" rows="2" data-dsn="1" placeholder="مثال: ردّت Paymob المبلغ في التحويل القادم"></textarea></label>'
          + (ST.dfa && ST.dfa.path ? '<div class="gw-sir"><span><b>' + H(ST.dfa.name) + '</b><small>أُرفق — اختياري</small></span>' + btn('إزالة', 'dfax', { sm: 1, gh: 1 }) + '</div>' : '<label class="gw-pick">' + I('paperclip', 18) + '<span><b>' + (ST.dfa && ST.dfa.busy ? 'جارٍ رفع المرفق…' : 'مرفق (اختياري)') + '</b><small>رد Paymob أو كشف البنك · PDF أو صورة حتى 10 ميغابايت</small></span><input type="file" data-dfa="1" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></label>')
          + fBtns('dsok:' + d.id, 'اعتماد التسوية', { dis: ST.opt == null || !!ST.busy || !!(ST.dfa && ST.dfa.busy) }); } } : null,
      { k: 'pdfpm', g: 'receipt', c: 'red', t: 'إيصال لـ Paymob', s: 'العملية والفرق فقط — بلا بيانات العميل', form: function () { return '<p>للإرسال إلى Paymob: رقم العملية والطلب والتحويل، ومبلغ العملية وتاريخها وشبكة البطاقة، والرسوم المتفق عليها والتي في التقرير والفرق. لا اسم عميل ولا رقم بطاقة ولا عقد.</p>' + fBtns('dfpdf:pm:' + d.id, ST.busy === 'pdf' ? 'جارٍ التجهيز…' : 'تنزيل', { g: 'download-simple', dis: ST.busy === 'pdf' }); } },
      { k: 'pdffull', g: 'receipt', c: 'slate', t: 'إيصال داخلي كامل', s: 'بكل تفاصيل العملية والعميل', form: function () { return '<p>للاستخدام الداخلي: اسم العميل، والعملية ومرجعها ومبلغها ووسيلتها، والتحويل، والمتفق عليه والفعلي، والتسوية.</p>' + fBtns('dfpdf:full:' + d.id, ST.busy === 'pdf' ? 'جارٍ التجهيز…' : 'تنزيل', { g: 'download-simple', dis: ST.busy === 'pdf' }); } }], d.st === 'closed' ? 'سُوّي الفرق — لا إجراءات عليه' : d.st === 'sent' ? 'أُرسلت لـ Paymob — بانتظار ردها' : '')
      + rel([x ? ['go:xf:' + x.id, 'bank', 'teal', 'التحويل ' + B(x.id), XB(x)[0] + ' · ' + dD(x.at)] : null])
      + tlog([d.manual ? ['note-pencil', 'سُجّل يدويًا', dD(d.at)] : ['upload-simple', 'رصده النظام من تقرير Paymob', dD(d.at)]].concat(d.st === 'sent' ? [['paper-plane-tilt', 'أُرسلت لـ Paymob', ''], ['hourglass-medium', 'بانتظار الرد', '', 'is-w']] : d.st === 'closed' ? [['check-circle', 'سُوّي: ' + H(d.res || ''), (d.by ? H(d.by) + ' · ' : '') + (d.sat ? dD(d.sat) : '')]] : [['hourglass-medium', 'لم يُسوَّ بعد', '', 'is-w']]));
    return h + rec(main, side);
  }
  function pageRq(r) {
    var o = opBy(r.op) || { id: '', trx: r.trx, k: 'ctr', m: 'unk', l4: '', ref: '' }, S0 = RQS[r.st], par = rqPk(r) === 'par';
    var h = rhead(r.kind === 'void' ? 'x-circle' : 'arrow-counter-clockwise', 'blue', 'طلب ' + RQK[r.kind] + ' · من ' + RQW[r.who][0] + ' · قُدّم ' + dD(r.at), H(r.name), chip(S0[0], S0[1]) + '<span>العملية ' + B(r.trx) + '</span>', 'المطلوب', Mb(r.amt), r.st === 'open' ? 'warn' : r.st === 'done' ? 'ok' : 'bad');
    h += strip([['credit-card', 'teal', 'يُعاد إلى', '', '<span class="gw-sm">' + (MT[o.m] || '—') + (o.l4 ? ' ' + B('•' + o.l4) : '') + '</span>'], ['receipt', 'slate', 'رسوم البوابة', '', '<span class="gw-sm">تُلغى</span>']]);
    var main = card('chat-circle-dots', 'سبب الطلب كما كتبه', '<div class="gw-bd"><p class="gw-p">' + H(r.why || '—') + '</p></div>')
      + (r.st === 'open' ? card('receipt', 'أثر الاعتماد', '<div class="gw-bd">' + amT([[r.kind === 'void' ? 'العملية' : 'يُعاد إلى', r.kind === 'void' ? 'تُلغى في Paymob' : (MT[o.m] || '') + ' •' + o.l4 + ' — ' + N(r.amt) + ' ر.س'], ['رسوم البوابة', 'تُلغى — لا تُحسب على المنصة ولا على الدافع'], [par ? 'محفظة الشريك' : 'أثره على العقد', par ? 'يُخصم منها ' + N(o.base || r.amt) + ' ر.س' : 'الدفعة ' + (o.inst || '') + (o.n ? ' من ' + o.n : '') + ' تعود مستحقة']]) + '</div>') : card(r.st === 'done' ? 'check-circle' : 'x-circle', r.st === 'done' ? 'نُفّذ الطلب' : 'سبب الرفض', '<div class="gw-bd"><p class="gw-p">' + (r.note ? H(r.note) : r.st === 'done' ? 'أُعيد المبلغ للبطاقة' : 'أُبلغ صاحب الطلب') + '</p></div>'))
      + (r.failed && r.st === 'open' ? warnB('تعذّر التنفيذ في المرة السابقة' + (r.note ? ': ' + H(r.note) : '') + ' — الطلب باقٍ مفتوحًا، أعد المحاولة') : '');
    var side = acts(r.st === 'open' ? [CAN.methods ? { k: 'ok', g: 'check-circle', c: 'green', t: 'اعتماد وتنفيذ في Paymob', s: r.kind === 'void' ? 'تُلغى العملية' : 'يُعاد المبلغ للبطاقة', pri: 1, form: function () { return warnB('يُعاد ' + N(r.amt) + ' ر.س لبطاقة ' + (MT[o.m] || '') + ' •' + o.l4 + ' عبر Paymob. لا يمكن التراجع. وإن أردت فأكمل.') + '<label class="gw-fld"><small>ملاحظة تصل صاحب الطلب (اختياري)</small><textarea class="gw-inp" rows="2" data-rqn="1"></textarea></label>' + fBtns('rqok:' + r.uid, 'نعم، نفّذ'); } } : null,
      CAN.links ? { k: 'no', g: 'x-circle', c: 'red', t: 'رفض الطلب', s: 'مع سبب يصل صاحبه', form: function () { return '<label class="gw-fld"><small>سبب الرفض (يصل صاحب الطلب)</small><textarea class="gw-inp" rows="3" data-rqn="1" placeholder="مثال: الدفعة مستحقة في عقد قائم"></textarea></label>' + fBtns('rqno:' + r.uid, 'رفض وإبلاغه', { pri: 0, dng: 1, f: 1, g: 'x-circle' }); } } : null] : [], 'الطلب ' + S0[0])
      + rel([o.id ? ['go:op:' + o.id, 'list-checks', 'blue', 'العملية ' + B(o.trx), H(o.name || r.name) + ' · ' + N(o.amt) + ' ر.س'] : null])
      + tlog([['chat-circle-dots', 'قدّمه ' + RQW[r.who][0], dD(r.at)], r.st === 'open' ? ['hourglass-medium', 'بانتظار القرار', '', 'is-w'] : [r.st === 'done' ? 'check-circle' : 'x-circle', S0[0], '', r.st === 'done' ? '' : 'is-b']]);
    return h + rec(main, side);
  }
  function pageLk(l) {
    var S0 = LKS[l.st] || ['—', 'none'], par = l.who === 'par', o = l.op && opBy(l.op);
    var h = rhead(par ? 'handshake' : 'link-simple', par ? 'violet' : 'teal', 'رابط دفع · ' + (par ? 'شريك' : 'عميل'), H(l.name), chip(S0[0], S0[1]) + '<span>' + B(l.id) + '</span>', par ? 'يدفع الشريك' : 'المبلغ', Mb(l.amt), S0[1]);
    var sh = par ? Number(l.meta && l.meta.shares) || 0 : 0, lb = par && l.meta && l.meta.base != null ? Number(l.meta.base) : l.amt, lf = par ? Number(l.meta && l.meta.fee) || 0 : 0, lv = par ? Number(l.meta && l.meta.vat) || 0 : 0;
    var main = card('link-simple', 'الرابط', '<div class="gw-bd gw-stack">' + (l.st === 'open' && l.url ? '<div class="gw-link">' + I('link-simple', 16) + '<span>' + H(String(l.url).replace(/^https?:\/\//, '')) + '</span></div>' : '<div class="gw-note">' + I('info', 16) + '<span>' + (l.st === 'paid' ? 'دُفع الرابط' + (l.paid ? ' في ' + dD(l.paid) : '') : l.st === 'stop' ? 'توقف تلقائيًا: ' + H(l.why) + ' — لم يُخصم شيء' : l.st === 'exp' ? 'انتهى في ' + dD(l.exp) + ' دون دفع — أنشئ رابطًا جديدًا من «' + (par ? 'رابط دفع لشريك' : 'رابط دفع لعميل') + '»' : 'أُلغي الرابط') + '</span></div>') + '</div>')
      + card('note-pencil', 'التفاصيل', kv([['الدافع', H(l.name)], ['مقابل', WH(l.what)], ['أُنشئ', dD(l.at) + ' · ' + tT(l.at)], ['أُرسل', l.sent ? dD(l.sent) + ' · ' + tT(l.sent) : 'لم يُرسل'], ['ينتهي', dD(l.exp)], ['دُفع', l.paid ? dD(l.paid) : '—']]))
      + (par ? card('receipt', 'المبالغ مفصّلة', '<div class="gw-bd">' + amT((l.pk === 'opp' ? [['الفرصة', B(l.meta.opp_no || '')], ['قيمة الحصة', N(Number(l.meta.price) || (sh ? lb / sh : 0))], ['عدد الحصص', String(sh)]] : []).concat([['يُضاف لمحفظة الشريك', N(lb)]]).concat(lf ? [['رسوم البوابة على الشريك ' + (l.meta.pct || '') + '٪', N(lf)], ['ضريبة الرسوم', N(lv)]] : [['رسوم البوابة', 'لا رسوم على الشريك']]), ['يدفع الشريك', N(l.amt)]) + '</div>') : '');
    var side = acts(l.st === 'open' && CAN.links ? [l.url ? { k: 'cp', g: 'copy', c: 'teal', t: 'نسخ الرابط', s: 'لإرساله يدويًا', form: function () { return fBtns('lkcopy:' + l.uid, 'نسخ', { g: 'copy' }); } } : null, { k: 'rs', g: 'paper-plane-tilt', c: 'blue', t: 'إعادة الإرسال', s: 'بالقنوات نفسها', form: function () { return fBtns('lksend:' + l.uid, 'أرسل', { g: 'paper-plane-tilt' }); } }, { k: 'cx', g: 'x-circle', c: 'red', t: 'إلغاء الرابط', s: 'لا يُفتح بعده', form: function () { return '<p>لن يُفتح الرابط بعد الإلغاء.</p>' + fBtns('lkx:' + l.uid, 'نعم، ألغِ الرابط', { pri: 0, dng: 1, f: 1, g: 'x-circle' }); } }] : [], l.st === 'paid' ? 'دُفع الرابط — لا إجراءات عليه' : 'الرابط مغلق — لا إجراءات عليه')
      + rel([o ? ['go:op:' + o.id, 'list-checks', 'blue', 'العملية ' + B(o.trx), STL[o.st][0] + ' · ' + N(o.amt) + ' ر.س'] : null])
      + tlog([['link-simple', 'أُنشئ', dD(l.at) + ' · ' + tT(l.at)], l.sent ? ['paper-plane-tilt', 'أُرسل للدافع', dD(l.sent)] : null, l.st === 'paid' ? ['check-circle', 'دُفع', l.paid ? dD(l.paid) : ''] : l.st === 'exp' ? ['hourglass-medium', 'انتهى دون دفع', dD(l.exp), 'is-w'] : l.st === 'cnl' ? ['x-circle', 'أُلغي', '', 'is-b'] : l.st === 'stop' ? ['lock-key', 'توقف تلقائيًا', H(l.why), 'is-w'] : ['hourglass-medium', 'صالح حتى ' + dD(l.exp), '', 'is-w']]);
    return h + rec(main, side);
  }
  function pageFl(f) {
    var c = f.ch || {}, tx = f.k === 'txns', att = f.k === 'att', miss = flMiss(f), S0 = flSt(f);
    if (!att && f.st === 'ok') flLoad(f);
    var fd = ST.fd[f.id], full = fd && fd.c, rows = full ? flRows(f) : [], mr = (full && full.miss_rows) || [];
    var h = rhead(att ? 'paperclip' : tx ? 'file-text' : 'bank', att ? 'violet' : tx ? 'blue' : 'teal', (att ? 'مرفق' : tx ? 'تقرير العمليات' : 'تقرير التحويلات') + ' · رفعه ' + H(f.by || '—'), B(fnm(f.n)), chip(S0[0], S0[1]) + '<span class="gw-n">' + dD(f.at) + ' · ' + tT(f.at) + '</span>' + (c.from ? '<span class="gw-n">' + dS(c.from) + ' – ' + dD(c.to) + '</span>' : ''), '', '', S0[1]);
    if (att) return h + rec(card('file-text', 'الملف', kv([['الاسم', B(f.n)], ['الحجم', f.size ? B(f.size) : '—'], ['رفعه', H(f.by || '—')], ['رُفع', dD(f.at) + ' · ' + tT(f.at)]])), acts([{ k: 'dl', g: 'download-simple', c: 'slate', t: 'فتح الملف', s: 'كما رُفع', pri: 1, form: function () { return fBtns('fdl:' + f.id, 'فتح', { g: 'download-simple' }); } }]));
    h += strip(tx ? [['list-checks', 'blue', 'صفوف الملف', '', f.rows], ['check-circle', 'green', 'في المنصة', '', f.matched != null ? f.matched : '—'], ['question', 'saffron', 'غير مسجّلة في المنصة', miss ? 'neg' : '', miss], ['arrows-clockwise', 'teal', 'أُضيف للعمليات', '', c.added || 0]]
      : [['list-checks', 'blue', 'تحويلات الملف', '', f.rows], ['arrows-clockwise', 'teal', 'حُدّثت', '', c.update || 0], ['plus', 'green', 'جديدة', '', c.fresh || 0], ['wallet', 'slate', 'صافيها', '', c.net != null ? N(c.net) : '—']]);
    h += '<div class="gw-rt">' + [['ops', tx ? 'العمليات' : 'التحويلات'], ['it', 'البنود'], ['file', 'الملف']].map(function (t) { return '<button type="button" aria-pressed="' + (ST.rt === t[0]) + '" data-a="rt:' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (f.st === 'fail') return h + '<div class="gw-wbox">' + I('x-circle', 16) + '<span>' + H(f.note || 'تعذّر تطبيق الملف') + '</span></div>';
    if (!full && ST.rt !== 'file') return h + '<section class="gw-pn">' + emp(fd && fd.st === 'err' ? 'warning' : 'hourglass-medium', 'slate', fd && fd.st === 'err' ? 'تعذّر تحميل تفاصيل الملف' : 'جارٍ تحميل تفاصيل الملف…', fd && fd.err ? H(fd.err) : '') + '</section>';
    if (ST.rt === 'ops') {
      var RC = 'minmax(0,1.6fr) 110px minmax(0,1fr) 130px 190px', fst = function (r) { var v = String(((r.b.st || [])[0]) || '').toLowerCase(); return tx ? (v === 'success' ? ['ناجحة', 'ok'] : v === 'failed' ? ['فشلت', 'bad'] : v === 'pending' ? ['معلّقة', 'warn'] : ['—', 'none']) : [STN[v] || ((r.b.st || [])[0]) || '—', 'info']; };
      var cnt3 = function (k) { return rows.filter(function (r) { return fst(r)[0] === k; }).length; };
      h += tx ? sumBar([['ok', 'ناجحة في الملف', cnt3('ناجحة'), null, 0, 'check-circle', 'green'], ['fail', 'فاشلة في الملف', cnt3('فشلت'), null, 0, 'x-circle', 'red'], ['pend', 'معلّقة', cnt3('معلّقة'), null, 0, 'hourglass-medium', 'saffron']].filter(function (x) { return x[2]; }), true) : '';
      return h + card('list-checks', tx ? 'عمليات الملف' : 'تحويلات الملف', '<div class="gw-lt"><div class="gw-lh" style="grid-template-columns:' + RC + '"><span>' + (tx ? 'العملية' : 'التحويل') + '</span><span>الحالة في الملف</span><span>المرجع</span><span class="gw-am">المبلغ</span><span>المطابقة مع المنصة</span></div>'
        + mr.map(function (m) { return '<div class="gw-lr" style="grid-template-columns:' + RC + '"><span class="gw-nm">' + T('question', 'saffron', 'is-sm') + '<span><b>' + B(m.id) + '</b><small>' + H(m.msg || m.name || '') + '</small></span></span>' + stc(String(m.st) === 'success' ? 'ناجحة' : String(m.st) === 'failed' ? 'فشلت' : H(m.st || '—'), String(m.st) === 'success' ? 'ok' : 'warn').replace('gw-st', 'gw-st gw-cx') + '<small class="gw-m gw-cx">' + (m.xfer ? 'التحويل ' + B(m.xfer) : '—') + '</small><span class="gw-am gw-n">' + N(m.amt) + '</span>' + stc('غير مسجّلة في المنصة', 'warn') + '</div>'; }).join('')
        + rows.map(function (r) { var o = opBy(r.id), xx = xfBy(r.id), b = r.b, amtv = tx ? (b.amt || [])[0] : (b.net || [])[0], ref = tx ? ((b.ctr || [])[0] || (b.ref || [])[0]) : null, res = r.n.diff ? [r.n.diff + ' بند مختلف', 'bad'] : r.n.upd ? ['حدّث ' + r.n.upd + ' بند', 'info'] : r.n.add ? ['مطابق · أُضيف ' + r.n.add + ' بند', 'ok'] : ['مطابق', 'ok'];
          var to = tx ? (o ? 'go:op:' + o.id : '') : (xx ? 'go:xf:' + xx.id : '');
          return '<' + (to ? 'button type="button" data-a="' + to + '"' : 'div') + ' class="gw-lr" style="grid-template-columns:' + RC + '"><span class="gw-nm">' + T(tx ? 'credit-card' : 'bank', tx ? 'blue' : 'teal', 'is-sm') + '<span><b>' + B(r.id) + '</b><small>' + (o ? H(o.name) : xx ? dD(xx.at) : '') + '</small></span></span>' + stc(fst(r)[0], fst(r)[1]).replace('gw-st', 'gw-st gw-cx') + '<small class="gw-m gw-cx">' + (ref ? WH(ref) : '—') + '</small><span class="gw-am gw-n">' + (amtv != null ? N(amtv) : '—') + '</span>' + stc(res[0], res[1]) + '</' + (to ? 'button' : 'div') + '>'; }).join('') + '</div>', cnt(f.rows || rows.length, tx ? OPW : ['تحويل واحد', 'تحويلان', 'تحويلات', 'تحويلًا']));
    }
    if (ST.rt === 'it') {
      return h + (SG[f.k] || []).map(function (g) { return card(g[1], g[0], '<div class="gw-lt">' + g[2].map(function (k) { var K = CK[f.k].filter(function (x) { return x[0] === k; })[0]; if (!K) return ''; var n = { ok: 0, diff: 0, upd: 0, add: 0 }, tot = 0; rows.forEach(function (r) { var s = r.b[k] && r.b[k][2]; if (s && s !== 'na') { n[s]++; tot++; } }); if (!tot) return '';
        return '<div class="gw-sir"><span><b>' + K[1] + '</b><small>' + (K[3] === 'cmp' ? 'يُقارن بالمنصة' : K[3] === 'upd' ? 'يُحدِّث المنصة' : 'يُضاف للعملية') + ' · في ' + tot + ' صفًا</small></span><span class="gw-sia">' + (n.diff ? chip(n.diff + ' مختلف', 'bad') : '') + (n.upd ? chip(n.upd + ' حُدّث', 'info') : '') + (n.add ? chip(n.add + ' أُضيف', 'vi') : '') + (n.ok ? chip(n.ok + ' مطابق', 'ok') : '') + '</span></div>'; }).join('') + '</div>'); }).join('');
    }
    return h + card('file-text', 'الملف', kv([['الاسم', B(f.n)], ['الحجم', f.size ? B(f.size) : '—'], ['رفعه', H(f.by || '—')], ['رُفع', dD(f.at) + ' · ' + tT(f.at)], ['الفترة', c.from ? dD(c.from) + ' – ' + dD(c.to) : '—'], ['الأعمدة المقروءة', (f.cols || []).length]]) + '<div class="gw-bd gw-pt0">' + btn('تنزيل الملف الأصلي', 'fdl:' + f.id, { g: 'download-simple', sm: 1 }) + '</div>')
      + card('list-checks', 'خريطة الأعمدة', '<div class="gw-lt">' + (f.cols || []).map(function (x) { return '<div class="gw-sir"><span><b>' + H(x[0]) + '</b><small>' + B(x[1]) + '</small></span>' + chip('مستخدم', 'ok') + '</div>'; }).join('') + ((f.unused || []).length ? '<div class="gw-sir"><span><b>أعمدة لا تُستخدم</b><small>' + f.unused.map(function (u) { return B(u); }).join(' · ') + '</small></span>' + chip(f.unused.length, 'none') + '</div>' : '') + '</div>');
  }

  /* ===== تسجيل فرق — في الصفحة نفسها ===== */
  function dfnPage() {
    var pk = ST.party, MY = OPS.filter(function (o) { return o.k === pk && OKST.indexOf(o.st) >= 0; }).slice(0, 40);
    var K = pk === 'par' ? [['par', 'فرق رسوم الشريك']] : [['claim', 'رسوم أعلى من المتفق عليه'], ['amt', 'المبلغ لا يطابق المطلوب'], ['q', 'نوع البطاقة غير مؤكد']];
    return '<div class="gw-col">' + back('تحتاج إجراء · ' + PARTY[pk][0], 'dfnx') + '<section class="gw-cd"><h3>' + T('note-pencil', 'violet', 'is-xs') + '<span>تسجيل فرق</span><span class="gw-x">' + PARTY[pk][0] + ' — يُسجَّل في فروقاته وحدها</span></h3><div class="gw-bd gw-stack">'
      + '<label class="gw-fld"><small>العملية</small><select class="gw-inp" data-dfn="op">' + MY.map(function (o) { return '<option value="' + o.id + '">' + o.trx + ' · ' + H(o.name) + ' · ' + N(o.amt) + '</option>'; }).join('') + '</select></label>'
      + '<label class="gw-fld"><small>نوع الفرق</small><select class="gw-inp" data-dfn="k">' + K.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + '</option>'; }).join('') + '</select></label>'
      + '<div class="gw-2f"><label class="gw-fld"><small>المتوقع (ر.س)</small><input class="gw-inp" data-dfn="exp" inputmode="decimal" dir="ltr" placeholder="0.00"></label><label class="gw-fld"><small>الفعلي (ر.س)</small><input class="gw-inp" data-dfn="act" inputmode="decimal" dir="ltr" placeholder="0.00"></label></div>'
      + '<label class="gw-fld"><small>ملاحظة</small><textarea class="gw-inp" rows="2" data-dfn="note" placeholder="ما الذي لاحظته؟"></textarea></label><div class="gw-row">' + btn(ST.busy ? 'جارٍ…' : 'حفظ الفرق', 'dfnok:' + pk, { pri: 1, g: 'check', dis: !!ST.busy }) + btn('إلغاء', 'dfnx', { gh: 1 }) + '</div></div></section></div>';
  }

  /* ===== رابط دفع لعميل — في الصفحة نفسها (الإنشاء /admin/api/pay/links والإرسال /:id/send) ===== */
  function wz(title, sub, stp, body, foot, backT) { return '<div class="gw-col">' + back(backT, 'wzx') + '<section class="gw-cd"><h3>' + T('link-simple', 'teal', 'is-xs') + '<span>' + title + '</span><span class="gw-x">' + sub + '</span></h3><div class="gw-bd gw-stack">' + stp + body + (foot ? '<div class="gw-row gw-wf">' + foot + '</div>' : '') + '</div></section></div>'; }
  /* الاسم والجوال والبريد إلزامية للدافع بلا حساب — والخادم يتحقق منها أيضًا */
  function nwMiss(w) {
    var ph = String(w.phone || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/[^0-9+]/g, '');
    return [String(w.name || '').trim().length < 2 ? 'اسم العميل' : '', /^(?:\+?966|00966|0)?5\d{8}$|^\+(?!966)\d{8,15}$/.test(ph) ? '' : 'الجوال كاملًا', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(w.email || '').trim()) ? '' : 'البريد بصيغة صحيحة'].filter(Boolean);
  }
  function nlPage() {
    var w = ST.nw, D = NWD.D, S3 = ['الدافع', 'الغرض والمبلغ', 'الصلاحية والإرسال'], bt = 'الروابط · العقود';
    if (!D) return wz('رابط دفع لعميل', S3.join(' ← '), '', NWD.err ? '<div class="gw-wbox">' + I('warning', 16) + '<span>' + H(NWD.err) + '</span></div>' + btn('إعادة المحاولة', 'nw:load', { sm: 1 }) : emp('hourglass-medium', 'slate', 'جارٍ تحميل العملاء…'), '', bt);
    var C = D.clients || [], g = D.gateway || {}, PL = D.settings && D.settings.subscriptions ? (D.plans || []).filter(function (x) { return x.active && x.mode === g.mode; }) : [];
    var cu = w.uid ? C.filter(function (c) { return c.id === w.uid; })[0] : null, ctr = !!w.uid && w.ltype === 'contract', pays = ctr ? NWD.pays[w.uid] : null; if (ctr && !pays) nwPays(w.uid);
    var due = function (x) { return R2((Number(x.amount) || 0) - (Number(x.paid_amount) || 0)); }, selP = pays ? pays.filter(function (x) { return x.id === w.pid; })[0] : null;
    var plan = !w.uid && w.plan ? PL.filter(function (x) { return x.id === w.plan; })[0] : null, amt = plan ? Number(plan.amount) : R2(Number(w.amount) || 0), whoName = cu ? cu.name : w.ext ? (w.name || 'دافع خارجي') : '';
    var who = '<div class="gw-opt is-on"><i class="gw-ck"></i><span><b>' + H(whoName) + '</b><small>' + (cu ? B(cu.no || '') : 'دافع خارجي بلا حساب') + '</small></span>' + btn('تغيير', 'nw:step:1', { gh: 1, sm: 1 }) + '</div>';
    var body = '', foot = '', ok = true;
    if (w.res) { var R0 = w.res, SD = R0.sent;
      body = '<div class="gw-okbox">' + I('check-circle', 18) + '<span><b>أُنشئ الرابط' + (R0.ref_no ? ' ' + B(R0.ref_no) : '') + '</b><small>يظهر في قائمة الروابط · ' + H(whoName) + '</small></span></div>' + (R0.url ? '<div class="gw-link">' + I('link-simple', 16) + '<span>' + H(String(R0.url).replace(/^https?:\/\//, '')) + '</span></div>' : '')
        + amT([['الدافع', H(whoName)], ['الوصف', WH(R0.snap.desc)]], ['المبلغ', N(R0.snap.amt)]) + (SD ? (SD.ok ? '<div class="gw-note">' + I('paper-plane-tilt', 16) + '<span>أُرسل للدافع: ' + Object.keys(SD.results || {}).filter(function (k) { return SD.results[k] && SD.results[k].ok !== false; }).map(function (k) { return { email: 'البريد', whatsapp: 'واتساب', push: 'إشعار الجوال', inbox: 'مركز الإشعارات' }[k] || k; }).join(' · ') + '</span></div>' : warnB('لم يُرسل — ' + H(SD.message || 'انسخ الرابط وأرسله بنفسك'))) : '');
      return wz('رابط دفع لعميل', 'أُنشئ الرابط', '', body, (R0.url ? btn('نسخ الرابط', 'nw:copy', { pri: 1, g: 'copy' }) : '') + btn('تم', 'nw:done', { gh: !!R0.url, pri: !R0.url }), bt); }
    if (w.step === 1) { var q = String(w.q || '').trim(), M = q ? C.filter(function (c) { return (c.name + ' ' + (c.no || '') + ' ' + (c.phone || '')).indexOf(q) >= 0; }) : C;
      body = '<label class="gw-q">' + I('magnifying-glass', 18) + '<input type="search" placeholder="ابحث بالاسم أو رقم الحساب أو الجوال" value="' + H(w.q || '') + '" data-nlq="1"></label>'
        + '<button type="button" class="gw-opt' + (w.ext ? ' is-on' : '') + '" data-a="nw:ext"><i class="gw-ck"></i><span><b>دافع خارجي</b><small>بلا حساب في المنصة، تكتب اسمه وجواله وبريده</small></span></button>'
        + (w.ext ? '<div class="gw-2f"><label class="gw-fld"><small>اسم العميل (إلزامي)</small><input class="gw-inp" data-nlf="name" value="' + H(w.name || '') + '"></label><label class="gw-fld"><small>الجوال (إلزامي)</small><input class="gw-inp" data-nlf="phone" dir="ltr" inputmode="tel" placeholder="05xxxxxxxx" value="' + H(w.phone || '') + '"></label><label class="gw-fld"><small>البريد الإلكتروني (إلزامي)</small><input class="gw-inp" data-nlf="email" dir="ltr" type="text" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="name@example.com" value="' + H(w.email || '') + '"></label></div>' + (nwMiss(w).length ? '<div class="gw-note">' + I('info', 16) + '<span>لإكمال الرابط: ' + nwMiss(w).join('، ') + '</span></div>' : '') : '')
        + M.slice(0, 8).map(function (c) { return '<button type="button" class="gw-opt' + (w.uid === c.id ? ' is-on' : '') + '" data-a="nw:who:' + c.id + '"><i class="gw-ck"></i><span><b>' + H(c.name) + '</b><small>' + B(c.no || '') + (c.phone ? ' · ' + B(c.phone) : '') + '</small></span></button>'; }).join('')
        + (M.length > 8 ? '<small class="gw-mut">' + (M.length - 8) + ' آخرون — ضيّق البحث</small>' : !M.length ? emp('user', 'slate', 'لا نتائج') : '');
      ok = !!w.uid || (w.ext && !nwMiss(w).length); }
    else if (w.step === 2) { body = who + (w.uid ? seg([['contract', 'دفعة من عقد'], ['direct', 'مبلغ مستقل']], w.ltype, 'nw:lt') : '');
      if (ctr) { body += !pays ? emp('hourglass-medium', 'slate', 'جارٍ تحميل دفعات العميل…') : !pays.length ? '<div class="gw-note">' + I('info', 16) + '<span>لا دفعة غير مسدّدة في عقد مفتوح لهذا العميل — اختر «مبلغ مستقل» إن كان الدفع لغرض آخر</span></div>'
          : pays.map(function (x) { var cc = x.client_contracts || {}, on = w.pid === x.id; return '<button type="button" class="gw-opt' + (on ? ' is-on' : '') + '" data-a="nw:pid:' + x.id + '"><i class="gw-ck"></i><span><b>الدفعة ' + x.seq + ' · ' + B(cc.contract_no || cc.legacy_no || '—') + '</b><small>تستحق ' + dD(String(x.due_date || '').slice(0, 10)) + '</small></span><b class="gw-n">' + N(due(x)) + '</b></button>'; }).join('');
        if (selP) body += '<div class="gw-note">' + I('paper-plane-tilt', 16) + '<span>دفعات العقود تُرسل من «التحصيل ← التذكير» — رابط سداد الدفعة الآمن ويُسجَّل في سجل التذكير هناك</span></div>';
        foot = btn('متابعة الإرسال في التحصيل', 'nw:rem', { pri: 1, g: 'paper-plane-tilt', dis: !selP }) + btn('رجوع', 'nw:step:1', { gh: 1 }); }
      else { if (PL.length && !w.uid) body += '<label class="gw-fld"><small>نوع الدفع</small>' + seg([['', 'دفعة واحدة']].concat(PL.map(function (x) { return [x.id, 'اشتراك: ' + x.name]; })), w.plan || '', 'nw:plan') + '</label>';
        body += '<div class="gw-2f"><label class="gw-fld"><small>المبلغ (ر.س)</small>' + (plan ? '<b class="gw-inp" dir="ltr">' + N(plan.amount) + '</b>' : '<input class="gw-inp" data-nlf="amount" inputmode="decimal" dir="ltr" placeholder="0.00" value="' + H(w.amount || '') + '">') + '</label><label class="gw-fld"><small>الوصف الذي يراه الدافع</small><input class="gw-inp" data-nlf="desc" placeholder="مثال: رسوم خدمة إضافية" value="' + H(w.desc || '') + '"></label></div>';
        ok = amt > 0 && !!String(w.desc || '').trim(); } }
    else { body = who + amT([['الوصف', WH(w.desc || '')]], ['المبلغ', N(amt)]) + '<label class="gw-fld"><small>صالح لمدة</small>' + seg([['24', 'يوم واحد'], ['72', '3 أيام'], ['168', 'أسبوع'], ['720', '30 يومًا']], String(w.hours), 'nw:hrs') + '</label>'
        + (g.mode === 'test' ? '<div class="gw-note">' + I('info', 16) + '<span>وضع الاختبار — لا يُخصم مبلغ حقيقي</span></div>' : '') + '<div class="gw-note">' + I('paper-plane-tilt', 16) + '<span>' + (g.send ? '«إنشاء وإرسال» يرسل الرابط للدافع بالبريد وواتساب وإشعار الجوال حسب المتاح له، وتظهر نتيجة كل قناة بعد الإنشاء.' : 'الإرسال الآلي غير مفعّل — انسخ الرابط بعد الإنشاء وأرسله.') + '</span></div>' + (w.err ? warnB(H(w.err)) : '');
      foot = (g.send ? btn(w.busy ? 'جارٍ الإنشاء…' : 'إنشاء وإرسال', 'nw:make:1', { pri: 1, g: 'paper-plane-tilt', dis: !!w.busy }) : '') + btn(g.send ? 'إنشاء فقط' : 'إنشاء الرابط', 'nw:make:0', { pri: !g.send, g: 'link-simple', dis: !!w.busy }) + btn('رجوع', 'nw:step:2', { gh: 1 }); }
    if (!foot) foot = btn('التالي: ' + S3[w.step], 'nw:step:' + (w.step + 1), { pri: 1, dis: !ok }) + (w.step > 1 ? btn('رجوع', 'nw:step:' + (w.step - 1), { gh: 1 }) : '');
    return wz('رابط دفع لعميل', S3.join(' ← '), steps(S3, w.step), body, foot, bt);
  }
  function nwAct(p) {
    var w = ST.nw; if (p[1] === 'open') { ST.nw = { step: 1, q: '', hours: '72', ltype: 'direct' }; ST.pl = null; ST.ly = window.scrollY; ST.scr = 'top'; if (!NWD.D) nwLoad(); return; }
    if (!w) return;
    if (p[1] === 'load') nwLoad();
    else if (p[1] === 'ext') { w.ext = true; w.uid = ''; w.pid = ''; w.ltype = 'direct'; }
    else if (p[1] === 'who') { w.uid = p[2]; w.ext = false; w.pid = ''; w.plan = ''; w.amount = ''; w.desc = ''; w.ltype = 'contract'; }
    else if (p[1] === 'lt') { w.ltype = p[2]; w.pid = ''; w.amount = ''; w.desc = ''; }
    else if (p[1] === 'pid') w.pid = p[2];
    else if (p[1] === 'plan') { w.plan = p[2] || ''; var x = ((NWD.D || {}).plans || []).filter(function (y) { return y.id === w.plan; })[0]; if (x) { w.amount = String(x.amount); w.desc = 'اشتراك: ' + x.name; } }
    else if (p[1] === 'hrs') w.hours = p[2];
    else if (p[1] === 'step') { w.step = +p[2]; w.err = ''; ST.scr = 'top'; }
    else if (p[1] === 'rem') { var u = w.uid, pid = w.pid; ST.nw = null; window.__pxv.remPay(u, pid); return 'x'; }
    else if (p[1] === 'copy') { var uu = w.res && w.res.url; if (uu) (navigator.clipboard ? navigator.clipboard.writeText(uu) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; paint(); }, function () { ST.toast = ['warn', 'انسخ الرابط من الصفحة']; paint(); }); return 'x'; }
    else if (p[1] === 'done') { ST.nw = null; ST.scr = ST.ly || 'top'; load(true); }
    else if (p[1] === 'make') {
      if (w.busy) return 'x'; var snd = p[2] === '1', D = NWD.D, plan = !w.uid && w.plan ? (D.plans || []).filter(function (x) { return x.id === w.plan; })[0] : null, amt = plan ? Number(plan.amount) : R2(Number(w.amount) || 0);
      w.busy = true; w.err = ''; paint();
      api('POST', '/admin/api/pay/links', { plan_id: w.plan || null, user_id: w.uid || null, payment_id: null, amount: amt, description: String(w.desc || '').trim(), name: w.uid ? '' : w.name, phone: w.uid ? '' : w.phone, email: w.uid ? '' : w.email, hours: Number(w.hours) || 72 })
        .then(function (j) { var res = Object.assign({}, j, { snap: { amt: amt, desc: String(w.desc || '').trim() } }); if (!snd || !j.id) return res;
          return api('POST', '/admin/api/pay/links/' + j.id + '/send', {}).then(function (r) { res.sent = r; return res; }, function (e) { res.sent = { ok: false, message: (e && e.message) || 'تعذّر الإرسال' }; return res; }); })
        .then(function (res) { w.busy = false; w.res = res; ST.scr = 'top'; paint(); }).catch(function (e) { w.busy = false; w.err = (e && e.message) || 'تعذّر إنشاء الرابط.'; paint(); });
      return 'x';
    }
  }
  /* ===== رابط دفع لشريك — في الصفحة نفسها ===== */
  function plPage() {
    var s = ST.pl, P = s.p || {}, O = PLD.opps.filter(function (o) { return o.id === s.opp; })[0], S4 = ['الشريك', 'مقابل ماذا', 'المبلغ والمدة', 'الإرسال'], bt = 'الروابط · الشركاء';
    var amt = s.kind === 'opp' ? (O ? R2(O.price * (Number(s.sh) || 0)) : 0) : R2(Number(s.amt) || 0), FE = plCalc(amt, s.fee == null ? !!PLD.fee.on : s.fee);
    var what = s.kind === 'opp' ? 'مشاركة في ' + (O ? O.no : '') + ' · ' + (s.sh || 0) + ((+s.sh) === 1 ? ' حصة' : ' حصص') : 'شحن المحفظة';
    var who = '<div class="gw-opt is-on"><i class="gw-ck"></i><span><b>' + H(P.name || '') + '</b><small>' + B(P.no || '') + '</small></span>' + btn('تغيير', 'pl:step:1', { gh: 1, sm: 1 }) + '</div>';
    var body = '', foot = '', ok = true;
    if (s.res) { var R0 = s.res, SD = R0.send;
      body = '<div class="gw-okbox">' + I('check-circle', 18) + '<span><b>أُنشئ الرابط ' + B(R0.ref_no) + '</b><small>يُضاف المبلغ لمحفظة الشريك فور نجاح الدفع</small></span></div><div class="gw-link">' + I('link-simple', 16) + '<span>' + H(String(R0.url || '').replace(/^https?:\/\//, '')) + '</span></div>'
        + amT([['الشريك', H(P.name || '')], ['مقابل', WH(R0.description || what)], ['ينتهي', dD(R0.expires_at) + ' ' + tT(R0.expires_at)]], ['المبلغ', N(R0.amount)])
        + (SD ? (SD.ok ? '<div class="gw-note">' + I('paper-plane-tilt', 16) + '<span>أُرسل للشريك</span></div>' : warnB('لم يُرسل — ' + H(SD.message || 'انسخ الرابط وأرسله بنفسك'))) : '');
      return wz('رابط دفع لشريك', 'أُنشئ الرابط', '', body, btn('نسخ الرابط', 'pl:copy', { pri: 1, g: 'copy' }) + btn('تم', 'pl:done', { gh: 1 }), bt); }
    if (!PLD.on) body += '<div class="gw-note">' + I('pause', 16) + '<span>روابط الشركاء موقوفة — شغّلها من تبويب «الإعدادات» ← الشركاء قبل الإنشاء</span></div>';
    if (s.step === 1) { body += '<label class="gw-q">' + I('magnifying-glass', 18) + '<input type="search" placeholder="ابحث بالاسم أو رقم الحساب أو الجوال" value="' + H(s.q || '') + '" data-plq="1"></label>'
        + (PLD.people.length ? PLD.people.map(function (x) { return '<button type="button" class="gw-opt' + (s.who === x.id ? ' is-on' : '') + '" data-a="pl:who:' + x.id + '"><i class="gw-ck"></i><span><b>' + H(x.name) + '</b><small>' + B(x.no) + (x.ph ? ' · ' + B(x.ph) : '') + (x.wal != null ? ' · رصيده ' + N(x.wal) + ' ر.س' : '') + '</small></span></button>'; }).join('') : emp('user', 'slate', PLD.busy ? 'جارٍ البحث…' : 'لا شركاء مطابقون'));
      ok = !!s.who; }
    else if (s.step === 2) { body += who;
      var opt = function (k, t, sub, dis) { return '<button type="button" class="gw-opt' + (s.kind === k ? ' is-on' : '') + '" data-a="pl:kind:' + k + '"' + (dis ? ' disabled' : '') + '><i class="gw-ck"></i><span><b>' + t + '</b><small>' + sub + '</small></span></button>'; };
      body += opt('opp', 'مشاركة في فرصة', PLD.opps.length ? PLD.opps.length + ' فرص مفتوحة له — تختار الفرصة وعدد الحصص' : PLD.busy ? 'جارٍ جلب الفرص…' : 'لا فرص مفتوحة له الآن', !PLD.opps.length) + opt('wal', 'شحن المحفظة', 'رصيد المحفظة الآن ' + (P.wal != null ? N(P.wal) + ' ر.س' : '—'));
      if (s.kind === 'opp') { body += '<b class="gw-lb">الفرصة</b>' + PLD.opps.map(function (o) { return '<button type="button" class="gw-opt' + (s.opp === o.id ? ' is-on' : '') + '" data-a="pl:opp:' + o.id + '"><i class="gw-ck"></i><span><b>' + B(o.no) + ' · ' + H(o.title) + '</b><small>سعر الحصة ' + N(o.price) + ' ر.س · المتاح ' + o.left + '</small></span></button>'; }).join('');
        if (O) body += '<label class="gw-fld"><small>عدد الحصص' + (O.min ? ' · الأقل ' + O.min : '') + (O.room != null ? ' · المتبقي له ' + O.room : '') + '</small><input class="gw-inp" data-plf="sh" inputmode="numeric" dir="ltr" value="' + H(s.sh || '') + '" placeholder="1"></label>';
        var cap0 = O ? (O.room != null ? Math.min(O.left, O.room) : O.left) : 0; ok = !!O && !O.pending && (+s.sh) >= 1 && (+s.sh) <= cap0 && (!O.min || (+s.sh) >= O.min);
        if (O && O.pending) body += warnB('للشريك طلب انضمام معلّق في هذه الفرصة — يُنتظر قراره قبل أي دفع جديد فيها.'); else if (O && O.room != null && (+s.sh) > O.room) body += warnB('تجاوز المحدد له في هذه الفرصة — المتبقي له ' + O.room + '.'); else if (O && (+s.sh) > O.left) body += warnB('انتبه: المتاح في الفرصة ' + O.left + ' فقط'); }
      else if (s.kind === 'wal') { body += '<label class="gw-fld"><small>مبلغ الشحن (ر.س) · من 10 إلى 200,000</small><input class="gw-inp" data-plf="amt" inputmode="decimal" dir="ltr" value="' + H(s.amt || '') + '" placeholder="0.00"></label>'; ok = amt >= 10 && amt <= 200000; }
      else ok = false; }
    else if (s.step === 3) { body += '<div class="gw-opt is-on"><i class="gw-ck"></i><span><b>' + H(P.name || '') + '</b><small>' + WH(what) + '</small></span>' + btn('تغيير', 'pl:step:2', { gh: 1, sm: 1 }) + '</div>'
        + '<div class="gw-sir"><span><b>رسوم البوابة على الشريك</b><small>' + (PLD.fee.pct ? PLD.fee.pct + '٪ وضريبتها 15٪ — ' + (FE.on ? 'يدفعها الشريك فوق المبلغ' : 'لا رسوم — تتحملها المنصة') : 'لم تُضبط نسبة في الإعدادات') + '</small></span><button type="button" class="gw-sw' + (FE.on ? ' is-on' : '') + '" role="switch" aria-checked="' + FE.on + '" aria-label="رسوم البوابة" data-a="pl:fee"' + (PLD.fee.pct ? '' : ' disabled') + '></button></div>'
        + amT((s.kind === 'opp' && O ? [['قيمة الحصة', N(O.price)], ['عدد الحصص', String(s.sh)], ['قيمة الحصص', N(amt)]] : [['يُضاف لمحفظته', N(amt)]]).concat(FE.on ? [['رسوم البوابة ' + FE.pct + '٪', N(FE.fee)], ['ضريبة الرسوم', N(FE.vat)]] : [['رسوم البوابة', 'لا رسوم على الشريك']]), ['يدفع الشريك', N(FE.tot)])
        + '<label class="gw-fld"><small>صلاحية الرابط</small>' + seg([['24', '24 ساعة'], ['72', '72 ساعة'], ['168', '7 أيام']], String(s.hrs || 72), 'pl:hrs') + '</label>';
      var dup = LK.filter(function (l) { return l.who === 'par' && l.st === 'open' && l.uidP === s.who && (s.kind === 'opp' ? l.meta && l.meta.opp === s.opp : l.pk === 'wal'); })[0]; if (dup) body += warnB('انتبه: لهذا الشريك رابط مفتوح ' + B(dup.id) + ' للغرض نفسه. وإن أردت فأكمل.'); }
    else { body += amT([['الشريك', H(P.name || '')], ['مقابل', WH(what)], ['يُضاف لمحفظته', N(amt)], ['رسوم البوابة', FE.on ? N(FE.fee + FE.vat) + ' (مع الضريبة)' : 'لا رسوم'], ['ينتهي بعد', { 24: '24 ساعة', 72: '72 ساعة', 168: '7 أيام' }[s.hrs || 72]]], ['يدفع الشريك', N(FE.tot)]) + '<div class="gw-note">' + I('file-text', 16) + '<span>الرسالة من قالب «رابط دفع» في فهرس الرسائل — تصل الشريك بالقنوات المفعّلة</span></div>'; }
    foot = s.step < 4 ? btn('التالي: ' + S4[s.step], 'pl:step:' + (s.step + 1), { pri: 1, dis: !ok || (s.step === 1 && PLD.busy) }) + (s.step > 1 ? btn('رجوع', 'pl:step:' + (s.step - 1), { gh: 1 }) : '')
      : btn(ST.busy ? 'جارٍ…' : 'إنشاء وإرسال', 'pl:make:1', { pri: 1, g: 'paper-plane-tilt', dis: !PLD.on || !!ST.busy }) + btn('إنشاء ونسخ فقط', 'pl:make:0', { g: 'copy', dis: !PLD.on || !!ST.busy }) + btn('رجوع', 'pl:step:3', { gh: 1 });
    return wz('رابط دفع لشريك', S4.join(' ← '), steps(S4, s.step), body, foot, bt);
  }

  /* ===== المسار (من المنصة) والرسم ===== */
  var VT = { op: function (v) { return 'عملية ' + v; }, xf: function (v) { return 'التحويل ' + v; }, df: function (v) { return 'فرق العملية ' + String(v).split('_')[0]; }, rq: function (v) { return 'الطلب ' + v; }, lk: function (v) { return 'الرابط ' + v; }, fl: function (v) { var f = flBy(v); return f ? fnm(f.n) : 'الملف'; }, sg: function (v) { var g = setGroups().filter(function (x) { return x.id === v; })[0]; return g ? g.t : ''; } };
  var flBy = function (id) { return FL.filter(function (f) { return f.id === id; })[0]; };
  var fnm = function (n) { return String(n || '').replace(/^[0-9a-f]{8}-/, ''); };
  function listName() { var t = TABS.filter(function (x) { return x[0] === ST.tab; })[0][2]; return ST.tab === 'xf' ? (ST.xfv === 'all' ? 'التحويلات' : ST.xfv === 'gen' ? 'الكشف العام' : 'كشف ' + PARTY[ST.xfv][0]) : ST.tab === 'fl' ? 'الملفات' : ST.tab === 'set' ? 'الإعدادات' : t + ' · ' + PARTY[ST.party][0]; }
  function crumbs() {
    var ol = document.querySelector('.tqn-cr-ol'); if (!ol) return;
    var it = function (t, a, cur) { return '<li class="tqn-cr-li gx-cr"><' + (cur ? 'span class="tqn-cr-c" aria-current="page"' : 'button class="tqn-cr-a" type="button" data-a="' + a + '"') + '><span class="tqn-cr-l">' + H(t) + '</span></' + (cur ? 'span' : 'button') + '></li>'; };
    [].slice.call(ol.children).forEach(function (li) { if (!/is-home|is-grp/.test(li.className)) ol.removeChild(li); });
    var v = ST.view, sub = v ? VT[v[0]](v[1]) : ST.nw ? 'رابط دفع لعميل' : ST.pl ? 'رابط دفع لشريك' : ST.up ? 'رفع تقرير' : ST.dfn ? 'تسجيل فرق' : '';
    ol.insertAdjacentHTML('beforeend', it('بوابة الدفع Paymob', 'tab:ops', false) + it(listName(), 'home', !sub) + (sub ? it(sub, '', true) : ''));
  }
  var IDRX = /((?:[A-Z]{2,}(?:-[A-Z0-9]+)+)|(?:#\d{4,}))/g;
  function fixBidi(el) { if (!el) return; var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = [], n;
    while ((n = tw.nextNode())) { if (/[\u0600-\u06FF]/.test(n.nodeValue) && IDRX.test(n.nodeValue) && !n.parentElement.closest('bdi,code,[dir=ltr],input,textarea,option')) L.push(n); IDRX.lastIndex = 0; }
    L.forEach(function (t) { var f = document.createDocumentFragment(); t.nodeValue.split(IDRX).forEach(function (p, i) { if (!p) return; if (i % 2) { var b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = p; f.appendChild(b); } else f.appendChild(document.createTextNode(p)); }); t.parentNode.replaceChild(f, t); }); }
  function content() {
    var v = ST.view;
    if (v) { var p = v[0] === 'op' ? pageOp(opBy(v[1])) : v[0] === 'xf' ? pageXf(xfBy(v[1])) : v[0] === 'df' ? pageDf(DF.filter(function (d) { return d.id === v[1]; })[0]) : v[0] === 'rq' ? pageRq(RQ.filter(function (r) { return r.id === v[1]; })[0]) : v[0] === 'lk' ? pageLk(LK.filter(function (l) { return l.id === v[1]; })[0]) : v[0] === 'fl' ? pageFl(flBy(v[1])) : pageSg(v[1]);
      return '<div class="gw-col">' + back(ST.prev ? H(VT[ST.prev[0]](ST.prev[1])) : listName(), ST.prev ? 'back' : 'home') + p + '</div>'; }
    return ST.tab === 'ops' ? tabOps() : ST.tab === 'act' ? tabAct() : ST.tab === 'lk' ? tabLk() : ST.tab === 'xf' ? tabXf() : ST.tab === 'fl' ? tabFl() : tabSet();
  }
  var viewOk = function (v) { return v[0] === 'op' ? opBy(v[1]) : v[0] === 'xf' ? xfBy(v[1]) : v[0] === 'df' ? DF.some(function (d) { return d.id === v[1]; }) : v[0] === 'rq' ? RQ.some(function (r) { return r.id === v[1]; }) : v[0] === 'lk' ? LK.some(function (l) { return l.id === v[1]; }) : v[0] === 'fl' ? flBy(v[1]) : true; };
  var root = null, ANC = null; /* v2100: الشاشة ثابتة — الزر المضغوط يبقى في مكانه بعد إعادة الرسم */
  function paint() {
    if (!root) return;
    if (LOAD.st !== 'ok') { root.innerHTML = '<div class="gw-pn">' + emp(LOAD.st === 'err' ? 'warning' : 'hourglass-medium', LOAD.st === 'err' ? 'red' : 'slate', LOAD.st === 'err' ? 'تعذّر تحميل بوابة الدفع' : 'جارٍ تحميل بوابة الدفع…', LOAD.st === 'err' ? H(LOAD.err) + '<br>' + btn('إعادة المحاولة', 'refresh', { pri: 1, g: 'arrows-clockwise' }) : '') + '</div>'; return; }
    if (ST.view && !viewOk(ST.view)) { ST.view = null; ST.prev = null; }
    var ae = document.activeElement, foc = ae && ae.getAttribute && ['data-q', 'data-nlq', 'data-plq', 'data-nlf', 'data-plf'].filter(function (k) { return ae.getAttribute(k); })[0], fsel = foc ? '[' + foc + '="' + ae.getAttribute(foc) + '"]' : null;
    var keep = {}; ['data-rqn', 'data-dsn'].forEach(function (k) { var e = root.querySelector('[' + k + ']'); if (e) keep[k] = e.value; });
    root.innerHTML = '<div class="gw">' + head() + tabs() + scope() + '<div class="gw-body">' + content() + '</div></div>' + (ST.toast ? '<div class="gw-toast is-' + ST.toast[0] + '" role="status">' + I(ST.toast[0] === 'ok' ? 'check-circle' : ST.toast[0] === 'bad' ? 'x-circle' : 'info', 18) + '<span>' + H(ST.toast[1]) + '</span><button type="button" class="gw-ib" data-a="untoast" aria-label="إغلاق">' + I('x', 14) + '</button></div>' : '');
    Object.keys(keep).forEach(function (k) { var e = root.querySelector('[' + k + ']'); if (e) e.value = keep[k]; });
    if (fsel) { var e = root.querySelector(fsel); if (e) { e.focus(); try { e.setSelectionRange(e.value.length, e.value.length); } catch (er) { void er; } } }
    if (ST.scr) { var sk = ST.scr; ST.scr = 0; var tb = root.querySelector('.gw-tabs'), bd = root.querySelector('.gw-body');
      if (typeof sk === 'number') window.scrollTo(0, sk);
      else if (tb && bd) { var hd = document.querySelector('.t2-head'), hh = (hd ? hd.getBoundingClientRect().height : 0) + 8, stk = getComputedStyle(tb).position === 'sticky', y = stk ? bd.getBoundingClientRect().top + window.scrollY - hh - tb.getBoundingClientRect().height - 6 : tb.getBoundingClientRect().top + window.scrollY - hh;
        if (window.scrollY > y) window.scrollTo(0, Math.max(0, y)); } }
    else if (ANC) { var ea = null; try { ea = root.querySelector('[data-a="' + (window.CSS && CSS.escape ? CSS.escape(ANC.a) : ANC.a) + '"]'); } catch (er) { ea = null; } if (ea) { var dy = ea.getBoundingClientRect().top - ANC.y; if (Math.abs(dy) > 1) window.scrollBy(0, dy); } }
    ANC = null;
    crumbs(); fixBidi(root); fixBidi(document.querySelector('.tqn-cr'));
    if (ST.toast && ST.toast[0] === 'ok') { clearTimeout(window.__gwT); window.__gwT = setTimeout(function () { ST.toast = null; paint(); }, 3500); }
  }

  /* ===== الإجراءات ===== */
  function act(a) {
    var p = a.split(':'), k = p[0], v = p.slice(1).join(':');
    if (k !== 'dd' && k !== 'pick') ST.dd = null;
    var reset = function () { ST.selm = false; ST.sel = {}; ST.view = null; ST.prev = null; ST.form = null; ST.opt = null; ST.nw = null; ST.pl = null; ST.up = false; ST.dfn = false; ST.sgo = null; ST.f = F0(); ST.page = 1; ST.dfa = null; };
    if (k === 'tab') { reset(); ST.tab = v; if (v === 'lk' && ST.party === 'out') ST.party = 'ctr'; ST.scr = 'up'; }
    else if (k === 'party') { reset(); ST.party = v; }
    else if (k === 'lkv' || k === 'xfv' || k === 'flv' || k === 'av') { reset(); ST[k] = v; }
    else if (k === 'cfv') ST.cfv = v;
    else if (k === 'cfpdf') { var XC = claimData(); if (XC.ids.length) diffPdf(XC.ids, v, true); return; }
    else if (k === 'cfx') { var XC2 = claimData(), want = p[2]; var ids2 = XC2.S.filter(function (x) { return (x.xf || '-') === want; }).map(function (x) { return x.id; }); if (ids2.length) diffPdf(ids2, p[1], true); return; }
    else if (k === 'go') { var nv = [p[1], p.slice(2).join(':')]; if (!(ST.view && ST.view.join(':') === nv.join(':'))) { if (!ST.view) ST.ly = window.scrollY; ST.prev = ST.view && nv[0] !== 'sg' ? ST.view : null; ST.view = nv; } ST.form = null; ST.opt = null; ST.dfa = null; ST.rt = 'ops'; ST.sgo = null; ST.scr = 'top'; }
    else if (k === 'back') { ST.view = ST.prev; ST.prev = null; ST.form = null; ST.opt = null; ST.scr = 'top'; }
    else if (k === 'home') { var y0 = ST.ly; ST.view = null; ST.prev = null; ST.form = null; ST.opt = null; ST.nw = null; ST.pl = null; ST.up = false; ST.dfn = false; ST.sgo = null; ST.scr = y0 || 'top'; ST.ly = 0; }
    else if (k === 'grp') { var key = p[1]; if (p[2] === '0') ST.open[key] = ST.open[key] === false; else ST.open[key] = !ST.open[key]; }
    else if (k === 'fst') { ST.f.st = v; ST.page = 1; }
    else if (k === 'dd') ST.dd = ST.dd === v ? null : v;
    else if (k === 'pick') { ST.f[p[1]] = p.slice(2).join(':'); ST.page = 1; }
    else if (k === 'size') { ST.size = +v; ST.page = 1; ST.gpg = {}; } else if (k === 'pg') ST.page = Math.max(1, ST.page + (+v));
    else if (k === 'gpg') { ST.gpg = ST.gpg || {}; ST.gpg[p[1]] = Math.max(1, (ST.gpg[p[1]] || 1) + (+p[2] || 0)); }
    else if (k === 'form') { ST.form = !v || ST.form === v ? null : v; ST.opt = null; ST.dfa = null; }
    else if (k === 'opt') ST.opt = +v;
    else if (k === 'rt') ST.rt = v;
    else if (k === 'untoast') ST.toast = null;
    else if (k === 'refresh') { load(); return; }
    else if (k === 'selm') { ST.selm = true; ST.sel = {}; /* v2100: وضع التحديد يفتح الأشهر كلها */
      if (ST.tab === 'xf') OPS.filter(function (o) { return ST.xfv === 'gen' || o.k === ST.xfv; }).forEach(function (o) { ST.open['st' + (ST.xfv === 'gen' ? 'all' : ST.xfv) + mk(o.at)] = true; });
      else queue(ST.av === 'done').filter(function (x) { return x.party === ST.party && x.ty === 'df'; }).forEach(function (x) { ST.open[ST.tab + ST.party + mk(x.at)] = true; }); }
    else if (k === 'selx') { ST.selm = false; ST.sel = {}; }
    else if (k === 'sel') ST.sel[v] = !ST.sel[v];
    else if ((k === 'selall' || k === 'selnone') && ST.tab === 'xf') { OPS.filter(function (o) { return ST.xfv === 'gen' || o.k === ST.xfv; }).forEach(function (o) { ST.sel[o.id] = k === 'selall'; if (k === 'selall') ST.open['st' + (ST.xfv === 'gen' ? 'all' : ST.xfv) + mk(o.at)] = true; }); }
    else if (k === 'selall' || k === 'selnone') { var Lq = queue(ST.av === 'done').filter(function (x) { return x.party === ST.party && x.ty === 'df'; }); Lq.forEach(function (x) { ST.sel[x.id] = k === 'selall'; if (k === 'selall') ST.open[ST.tab + ST.party + mk(x.at)] = true; }); if (k === 'selall') ST.size = 9999; }
    else if (k === 'selpdf') { diffPdf(Object.keys(ST.sel).filter(function (k2) { return ST.sel[k2]; }), v); return; }
    else if (k === 'dfpdf') { diffPdf([p.slice(2).join(':')], p[1]); return; }
    else if (k === 'stpdf') { stPdf(v); return; }
    else if (k === 'nw') { if (nwAct(p) === 'x') return; }
    else if (k === 'wzx') { ST.nw = null; ST.pl = null; ST.scr = ST.ly || 'top'; }
    else if (k === 'pl') { var sp = ST.pl;
      if (p[1] === 'open') { ST.pl = { step: 1, q: '', hrs: 72 }; ST.nw = null; ST.ly = window.scrollY; ST.scr = 'top'; plFetch(''); return; }
      if (!sp) return;
      if (p[1] === 'who') { sp.who = p[2]; sp.p = PLD.people.filter(function (x) { return x.id === p[2]; })[0]; sp.kind = null; sp.opp = null; sp.sh = ''; PLD.opps = []; }
      else if (p[1] === 'step') { var to = +p[2]; ST.scr = 'top'; if (to === 2 && sp.who && sp.step === 1) { sp.step = 2; plFetch(null, sp.who); return; } sp.step = to; }
      else if (p[1] === 'kind') { sp.kind = p[2]; if (p[2] !== 'opp') sp.opp = null; }
      else if (p[1] === 'opp') { sp.opp = p[2]; if (!sp.sh) sp.sh = '1'; }
      else if (p[1] === 'hrs') sp.hrs = +p[2];
      else if (p[1] === 'fee') sp.fee = !(sp.fee == null ? !!PLD.fee.on : sp.fee);
      else if (p[1] === 'make') { var snd = p[2] === '1'; run('pl', function () { return api('POST', '/admin/api/pay/par-links', { user_id: sp.who, kind: sp.kind, amount: Number(sp.amt) || 0, opp: sp.opp, shares: Number(sp.sh) || 0, hours: sp.hrs || 72, fee: sp.fee == null ? !!PLD.fee.on : sp.fee, send: snd }); },
          function (r) { sp.res = r; ST.pl = sp; return snd ? (r.send && r.send.ok ? 'أُنشئ الرابط ' + r.ref_no + ' وأُرسل للشريك' : 'أُنشئ الرابط ' + r.ref_no + ' — لم يُرسل، انسخه وأرسله') : 'أُنشئ الرابط ' + r.ref_no; }); return; }
      else if (p[1] === 'copy') { var uu = sp.res && sp.res.url; if (uu) (navigator.clipboard ? navigator.clipboard.writeText(uu) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; paint(); }, function () { ST.toast = ['warn', 'انسخ الرابط من الصفحة']; paint(); }); return; }
      else if (p[1] === 'done') { ST.pl = null; ST.scr = ST.ly || 'top'; } }
    else if (k === 'up') { ST.ly = window.scrollY; ST.up = true; ST.scr = 'top'; }
    else if (k === 'upx') { window.__pxv.clearUp(); if (upNext()) return; ST.upq = []; ST.upn = 0; }
    else if (k === 'upcl') { window.__pxv.clearUp(); ST.upq = []; ST.upn = 0; ST.up = false; ST.scr = ST.ly || 'top'; }
    else if (k === 'upgo') { var U0 = window.__pxv.up(); if (U0 && !U0.busy) window.__pxv.upGo(paint, function () { ST.upDone = (ST.upDone || 0) + 1; if (upNext()) { ST.toast = ['ok', 'طُبّق الملف ' + (ST.upi - 1) + ' — جارٍ قراءة التالي']; return; } var n = ST.upDone; ST.upDone = 0; ST.upn = 0; ST.up = false; ST.toast = ['ok', n > 1 ? 'طُبّقت ' + n + ' ملفات وحُفظت' : 'طُبّق التقرير وحُفظ الملف']; load(true); }); return; }
    else if (k === 'dfn') { ST.ly = window.scrollY; ST.dfn = true; ST.scr = 'top'; }
    else if (k === 'dfnx') { ST.dfn = false; ST.scr = ST.ly || 'top'; }
    else if (k === 'dfnok') { var gv = function (f) { var e = document.querySelector('[data-dfn="' + f + '"]'); return e ? e.value : ''; }, oo = opBy(gv('op')), ex = Number(gv('exp')), ac = Number(gv('act'));
      if (!oo || !isFinite(ex) || !isFinite(ac) || gv('exp') === '' || gv('act') === '') { ST.toast = ['warn', 'اختر العملية واكتب المتوقع والفعلي']; paint(); return; }
      var kk = gv('k'), tt = { claim: 'رسوم أعلى من المتفق عليه', amt: 'المبلغ لا يطابق المطلوب', q: 'نوع البطاقة غير مؤكد في التقرير', par: 'فرق رسوم الشريك' }[kk] || 'فرق';
      run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'save', trx: oo.trx, kind: kk, party: oo.k, xfer: oo.xf, title: tt, expected: ex, actual: ac, note: gv('note') }); }, 'سُجّل الفرق على العملية ' + oo.trx); ST.dfn = false; ST.view = ['df', oo.trx + '_' + kk]; ST.scr = 'top'; return; }
    else if (k === 'inq') { run('inq', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(v) + '/refresh', {}); }, 'حُدّثت العملية ' + v + ' من Paymob'); return; }
    else if (k === 'rfgo') { run('rf', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(v) + '/refund', {}); }, function (r) { return r && r.pending ? (r.message || 'أُرسل الاسترداد — بانتظار تأكيد Paymob') : 'نُفّذ استرداد العملية ' + v + ' في Paymob'; }); return; }
    else if (k === 'ntfgo') { run('ntf', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(v) + '/notify', {}); }, 'أُعيد إرسال الإيصال للعميل'); return; }
    else if (k === 'bank') { run('bank', function () { return api('POST', '/admin/api/pay/xfers/' + encodeURIComponent(v) + '/bank', { ok: true }); }, 'سُجّل وصول التحويل ' + v + ' للبنك'); return; }
    else if (k === 'rqok') { var n1 = document.querySelector('[data-rqn]'); run('rq', function () { return api('POST', '/admin/api/pay-ops/' + encodeURIComponent(v) + '/approve', { note: n1 ? n1.value : '' }); }, function (r) { return r && r.pending ? 'أُرسل إلى Paymob — بانتظار التأكيد' : 'نُفّذ الطلب في Paymob وأُبلغ صاحبه'; }); return; }
    else if (k === 'rqno') { var n2 = document.querySelector('[data-rqn]'), t2 = n2 ? n2.value.trim() : ''; if (t2.length < 4) { ST.toast = ['warn', 'اكتب سبب الرفض — يراه صاحب الطلب']; paint(); return; } run('rq', function () { return api('POST', '/admin/api/pay-ops/' + encodeURIComponent(v) + '/reject', { note: t2 }); }, 'رُفض الطلب وأُبلغ صاحبه'); return; }
    else if (k === 'dfsend') { var ds = DF.filter(function (d) { return d.id === v; })[0]; if (!ds) return; run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'send', trx: ds.trx, kind: ds.k, party: dfPk(ds), xfer: ds.xf, title: ds.t, expected: ds.exp, actual: ds.act }); }, 'سُجّل إرسال المطالبة'); return; }
    else if (k === 'dsok') { var d0 = DF.filter(function (d) { return d.id === v; })[0], nt = document.querySelector('[data-dsn]'); if (!d0 || ST.opt == null) return; var O = setOpts(d0)[ST.opt];
      run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'settle', trx: d0.trx, kind: d0.k, party: dfPk(d0), xfer: d0.xf, title: d0.t, expected: d0.exp, actual: d0.act, att_path: ST.dfa && ST.dfa.path || undefined, att_name: ST.dfa && ST.dfa.name || undefined, resolution: O[1], wallet: O[4] || '', res_note: nt ? nt.value : '' }); }, 'سُوّي الفرق'); ST.opt = null; ST.dfa = null; return; }
    else if (k === 'dfax') ST.dfa = null;
    else if (k === 'dfdl' || k === 'fdl') { api('GET', (k === 'dfdl' ? '/admin/api/pay/diffs/' : '/admin/api/pay/reports/') + encodeURIComponent(v) + '/file').then(function (j) { if (j && j.url) window.open(j.url, '_blank', 'noopener'); }).catch(function (e) { ST.toast = ['bad', e.message]; paint(); }); return; }
    else if (k === 'lkx') { run('lk', function () { return api('POST', '/admin/api/pay/links/' + encodeURIComponent(v) + '/cancel', {}); }, 'أُلغي الرابط'); return; }
    else if (k === 'lksend') { run('lk', function () { return api('POST', '/admin/api/pay/links/' + encodeURIComponent(v) + '/send', {}); }, 'أُعيد إرسال الرابط'); return; }
    else if (k === 'lkcopy') { var lc = LK.filter(function (l) { return l.uid === v; })[0]; if (lc && lc.url) (navigator.clipboard ? navigator.clipboard.writeText(lc.url) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; ST.form = null; paint(); }, function () { ST.toast = ['warn', 'انسخ الرابط من الصفحة']; paint(); }); return; }
    else if (k === 'csv') { csv(p.slice(1)); ST.form = null; }
    else if (k === 'sgt') { ST.sgo = ST.sgo === v ? null : v; }
    else if (k === 'sgx') ST.sgo = null;
    else if (k === 'sgok' || k === 'sgpf') { var gi = setGroups().filter(function (x) { return x.id === p[1]; })[0], x4 = gi && gi.items[+p[2]]; if (!x4) return; var key4 = x4[4], want = k === 'sgpf' ? x4[3] : !x4[3];
      var pfp = document.querySelector('[data-pfp]'), pfv = pfp ? pfp.value.trim() : null, pfch = key4 === 's:par_fee' && pfv !== null && pfv !== '' && Number(pfv) !== Number(OV && OV.par_fee ? OV.par_fee.pct : NaN);
      if (pfch && !(Number(pfv) >= 0 && Number(pfv) <= 10)) { ST.toast = ['warn', 'النسبة بين 0 و10٪']; paint(); return; }
      ST.sgo = null; run('se', function () { return key4.indexOf('s:') === 0 ? api('POST', '/admin/api/pay/settings', { key: key4.slice(2), enabled: want, num: pfch ? Number(pfv) : undefined }) : api('POST', '/admin/api/pay/methods/' + encodeURIComponent(key4.slice(2)) + '/toggle', { enabled: want }); }, k === 'sgpf' ? 'حُفظت النسبة' : (want ? 'شُغّل «' : 'أُوقف «') + x4[1] + '»'); return; }
    paint();
  }
  function csv(w) {
    var rows = [], name = 'paymob', esc = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var opRows = function (L) { rows.push(['رقم العملية', 'التاريخ', 'الطرف', 'الاسم', 'المرجع', 'المبلغ', 'الرسوم', 'الضريبة', 'الصافي', 'الحالة', 'البطاقة', 'التحويل']);
      L.forEach(function (o) { rows.push([o.trx, String(o.at || '').slice(0, 10), tabName(o.k), o.name, o.ref, N(o.amt).replace(/,/g, ''), N(o.fee).replace(/,/g, ''), N(o.vat).replace(/,/g, ''), N(o.st === 'rf' ? 0 : o.amt - o.fee - o.vat).replace(/,/g, ''), STL[o.st][0], MT[o.m] + (o.l4 ? ' ' + o.l4 : ''), o.xf || '']); }); };
    if (w[0] === 'xf') { var x = xfBy(w[1]); if (!x) return; name = 'paymob-transfer-' + x.id; opRows(x.ops); rows.push([]); rows.push(['الإجمالي', '', '', '', '', N(x.gross).replace(/,/g, ''), '', '', x.net == null ? '' : N(x.net).replace(/,/g, '')]); }
    else if (w[0] === 'pk') { name = 'paymob-' + w[1]; opRows(OPS.filter(function (o) { return o.k === w[1] && isOk(o); })); }
    else if (w[0] === 'sel') { name = 'paymob-selected'; opRows(OPS.filter(function (o) { return ST.sel[o.id]; })); }
    else if (w[0] === 'mo') { name = 'paymob-' + w[1]; opRows(OPS.filter(function (o) { return isOk(o) && String(o.at || '').slice(0, 7) === w[1]; })); }
    else { name = 'paymob-all'; opRows(OPS.filter(isOk)); }
    var b = new Blob(['\ufeff' + rows.map(function (r) { return r.map(esc).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function upNext() { if (!ST.upq || !ST.upq.length) return false; ST.upi = (ST.upi || 1) + 1; window.__pxv.upPick(ST.upq.shift(), paint); return true; }
  document.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute('data-upf') && t.files && t.files[0]) { var fs = Array.prototype.slice.call(t.files); ST.upq = fs.slice(1); ST.upn = fs.length; ST.upi = 1; ST.upDone = 0; window.__pxv.upPick(fs[0], paint); }
    /* v2045: مرفق تسوية الفرق — يُرفع للمخزن ثم يُحفظ مع التسوية عند اعتمادها */
    if (t && t.getAttribute && t.getAttribute('data-dfa') && t.files && t.files[0]) { var fl = t.files[0];
      if (fl.size > 10 * 1024 * 1024) { ST.toast = ['warn', 'المرفق أكبر من 10 ميغابايت']; paint(); return; }
      ST.dfa = { busy: true, name: fl.name, size: fl.size }; paint();
      api('POST', '/admin/api/pay/diffs/upload-url', { type: fl.type, size: fl.size }).then(function (u) {
        return fetch(u.url, { method: 'PUT', headers: { 'Content-Type': u.mime, 'x-upsert': 'false' }, body: fl }).then(function (r) { if (!r.ok) throw new Error('تعذّر رفع المرفق — أعد المحاولة.'); ST.dfa = { path: u.path, name: fl.name, size: fl.size }; paint(); });
      }).catch(function (e) { ST.dfa = null; ST.toast = ['bad', (e && e.message) || 'تعذّر رفع المرفق.']; paint(); }); } });
  document.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('.gw-root [data-a], .tqn-cr [data-a]'); if (!t || t.disabled) return; ev.preventDefault(); if (root && root.contains(t)) ANC = { a: t.getAttribute('data-a'), y: t.getBoundingClientRect().top }; act(t.getAttribute('data-a')); });
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.getAttribute || !root || !root.contains(t)) return;
    if (t.getAttribute('data-q')) { ST.f.q = t.value; ST.page = 1; paint(); }
    if (ST.nw && t.getAttribute('data-nlq')) { ST.nw.q = t.value; paint(); }
    if (ST.nw && t.getAttribute('data-nlf')) { ST.nw[t.getAttribute('data-nlf')] = t.value; paint(); }
    if (ST.pl && t.getAttribute('data-plq')) { ST.pl.q = t.value; clearTimeout(window.__plT); window.__plT = setTimeout(function () { plFetch(ST.pl && ST.pl.q); }, 350); }
    if (ST.pl && t.getAttribute('data-plf')) { ST.pl[t.getAttribute('data-plf')] = t.value; paint(); }
  });
  function mount(tab, party) {
    var d = document.createElement('div'); d.className = 'gw-root adm-live'; d.dir = 'rtl'; root = d;
    if (tab) { ST.tab = tab; if (party) ST.party = party; }
    ST.view = null; ST.prev = null; ST.form = null; ST.nw = null; ST.pl = null; ST.up = false; ST.dfn = false; ST.sgo = null; ST.f = F0(); ST.page = 1; /* الدخول للبوابة يفتح قائمتها لا آخر تفاصيل */
    document.documentElement.classList.remove('gx-noscroll');
    if (!window.__gwEsc) { window.__gwEsc = 1; document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && root.isConnected && ST.view) act(ST.prev ? 'back' : 'home'); }); }
    if (LOAD.st === 'idle' || LOAD.st === 'err') load(); else { setTimeout(paint, 0); load(true); }
    return d;
  }
  /* الروابط القديمة إلى «بوابة الدفع» تفتح القسم المقابل هنا */
  var OLD = { x: ['xf'], p: ['ops', 'ctr'], l: ['lk', 'ctr'], f: ['fl'], s: ['set'], j: ['xf'], k: ['act', 'ctr'] };
  window.pxvTab = function (t) { var o = OLD[t] || ['ops', 'ctr']; return mount(o[0], o[1]); };
  window.pxvOpenAt = function (t, page) { var o = OLD[t] || ['ops', 'ctr']; window.__gxBackTo = o; if (page && /^p:/.test(page)) window.__gxOpen = ['op', page.slice(2)]; try { window.__pxv.go('other', 'fin-xfer'); } catch (er) { void er; } };
  var _ld = load; load = async function (q) { await _ld(q); if (window.__gxOpen && LOAD.st === 'ok') { var v = window.__gxOpen; window.__gxOpen = null; var o = opBy(v[1]); if (o) { ST.tab = 'ops'; ST.party = o.k; ST.view = ['op', o.id]; paint(); } } };
  function run0() { var b = window.__gxBackTo; window.__gxBackTo = null; return b ? mount(b[0], b[1]) : mount(); }
  window.__pgwRun = run0;
  function reg() { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page('fin-xfer', 'بوابة الدفع Paymob', ['bank', 'saffron'], run0, 'fin'); return true; } return false; }
  if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
  window.__gxAct = act; window.__gxPaint = paint; window.__gxLoad = load;
})();
