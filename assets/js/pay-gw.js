/* v2033 — «بوابة الدفع Paymob» (المالية) بالتصميم المعتمد 18/12/2026: نظام واحد، لكل طرف تبويبه بوظائفه —
   العقود · الشركاء · خارج العقود · تحويلات Paymob · الملفات · الإعدادات. البيانات والإجراءات حقيقية من خادم المنصة.
   واجهة العميل لا تتغير. دفع الشركاء عبر البوابة يُفعَّل في المرحلة التالية (DPG · RPG). */
(function () {
  'use strict';
  if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
  var T = function (g, c) { return (window.__tqTile && window.__tqTile(g, c || 'teal')) || ''; };
  var I = function (g, s) { var d = (window.__PGL || {})[g]; return d ? '<svg class="gx-i" viewBox="0 0 256 256" width="' + (s || 16) + '" height="' + (s || 16) + '" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>' : ''; };
  var R2 = function (v) { return Math.round(v * 100) / 100; };
  var N = function (v) { v = Number(v) || 0; var s = Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + s; };
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var B = function (s) { return '<bdi dir="ltr">' + H(s) + '</bdi>'; };
  var SAR = function (v) { return '<span class="gx-m">' + N(v) + '<small>ر.س</small></span>'; };
  var sum = function (L, f) { return R2(L.reduce(function (s, x) { return s + (Number(f(x)) || 0); }, 0)); };
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var dD = function (s) { var d = new Date(s); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  var dS = function (s) { var d = new Date(s); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; };
  var tT = function (s) { var d = new Date(s), h = (d.getUTCHours() + 3) % 24, mm = String(d.getUTCMinutes()).padStart(2, '0'); return (h % 12 || 12) + ':' + mm + (h < 12 ? ' ص' : ' م'); };
  var pill = function (t, c, g) { return '<span class="gx-p is-' + c + '">' + (g ? I(g, 13) : '') + t + '</span>'; };
  var btn = function (t, a, o) { o = o || {}; return '<button type="button" class="gx-b' + (o.pri ? ' is-pri' : '') + (o.dng ? ' is-dng' : '') + (o.gh ? ' is-gh' : '') + (o.sm ? ' is-sm' : '') + '" data-a="' + a + '"' + (o.dis ? ' disabled' : '') + '>' + (o.g ? I(o.g, 16) : '') + '<span>' + t + '</span></button>'; };

  /* ===== البيانات — حقيقية من خادم المنصة =====
     العمليات والتحويلات من /admin/api/pay/xfers (ومنطق التصنيف نفسه pxvBuild) · الفاشلة والمعلّقة والطلبات من /admin/api/pay/gw-extra
     الروابط والإعدادات والوسائل والاشتراكات من /admin/api/pay/overview · الملفات من /admin/api/pay/reports · الفروقات المحفوظة من /admin/api/pay/diffs */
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
        st: x.st === 'failed' ? 'fail' : 'pend', why: whyAr(x.why), fee: 0, vat: 0, xf: null, gw: {} });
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
    try { var r = await fn(); ST.busy = ''; ST.modal = null; ST.toast = ['ok', typeof okMsg === 'function' ? okMsg(r) : okMsg]; await load(true); }
    catch (e) { ST.busy = ''; ST.toast = ['bad', (e && e.message) || 'تعذّر تنفيذ الإجراء.']; paint(); }
  }

  /* ===== الحالة ===== */
  var F0 = function () { return { q: '', st: '', mt: '', per: '', sort: '', pk: '', oc: '', who: '', kind: '', k: '' }; };
  var ST = window.__gxS = { tab: 'ctr', pv: { ctr: 'ops', par: 'ops', out: 'ops' }, pxm: 'list', dso: null, seg: 'all', op: {}, xo: {}, fo: {}, fd: {}, flt: 'ops', flc: null, flv: 'txns', f: F0(), page: 1, size: 10, shut: {}, view: null, prev: null, lpk: 'ctr', lav: 'rq', stack: [], modal: null, toast: null, dd: null, sheet: false, xs: 'list', ls: 'all', ss: 'svc', subs: 'plans', rq: 'open', xv: 'all', nl: null };
  var root = null;
  var TABS = [['ctr', 'users-three', 'العقود'], ['par', 'handshake', 'الشركاء'], ['out', 'tray', 'خارج العقود'], ['xf', 'bank', 'تحويلات Paymob'], ['fl', 'files', 'الملفات'], ['set', 'gear-six', 'الإعدادات']];
  /* v2086: تبويبات البوابة بالوظيفة لا بالطرف — والطرف (العقود · الشركاء · خارج العقود) شرائح داخل التبويب، فلا تتكرر وظائف كل طرف في ثلاثة أماكن */
  var FT = [['ops', 'list-checks', 'العمليات'], ['act', 'warning', 'تحتاج إجراء'], ['lk', 'link-simple', 'الروابط والاشتراكات'], ['xf', 'bank', 'التحويلات والتسويات'], ['fl', 'files', 'الملفات'], ['set', 'gear-six', 'الإعدادات']];
  var PV2FT = { ops: 'ops', rq: 'act', df: 'act', lk: 'lk', sub: 'lk', px: 'xf' };
  var fx = function () { return PSUB[ST.tab] ? PV2FT[ST.pv[ST.tab]] || 'ops' : ST.tab; };
  var hasPv = function (pk, v) { return (PSUB[pk] || []).some(function (x) { return x[0] === v; }); };
  /* كل طرف له تبويبه ووظائفه — العقود (العملاء) والشركاء لا تختلط قوائمهم ولا نوافذهم */
  var PSUB = { ctr: [['ops', 'العمليات', 'list-checks'], ['lk', 'الروابط', 'link-simple'], ['rq', 'الطلبات', 'arrow-counter-clockwise'], ['df', 'الفروقات', 'warning'], ['px', 'التسويات', 'bank'], ['sub', 'الاشتراكات', 'calendar-check']], par: [['ops', 'العمليات', 'list-checks'], ['lk', 'الروابط', 'link-simple'], ['rq', 'الطلبات', 'arrow-counter-clockwise'], ['df', 'الفروقات', 'warning'], ['px', 'التسويات', 'bank']], out: [['ops', 'العمليات', 'list-checks'], ['px', 'التسويات', 'bank']] };
  var cur = function () { return PSUB[ST.tab] ? ST.pv[ST.tab] : ST.tab === 'fl' ? 'fl-' + ST.flv : ST.tab; };
  var rqPk = function (r) { return ((opBy(r.op) || {}).k) || 'ctr'; };
  /* ملاحظة النظام: r = تحتاج مراجعة (تبقى في «تحتاج مراجعة») · n = ملاحظة تُعالَج في مكانها */
  function issues(o) {
    var L = [], rq = RQ.filter(function (r) { return r.op === o.id && r.st === 'open'; })[0], df = DF.filter(function (d) { return d.op === o.id && d.st === 'open'; })[0];
    if (o.st === 'rev' && o.req) L.push(['r', 'warning', 'المبلغ لا يطابق المطلوب', 'دفع ' + N(o.amt) + ' والمطلوب ' + N(o.req) + ' — ناقص ' + N(R2(o.req - o.amt))]);
    if (o.k === 'out' && o.oc === 'unk') L.push(['r', 'question', 'لا يُعرف الدافع', 'وصلت عبر Paymob دون مرجع من المنصة — اربطها بعقد أو شريك']);
    if (o.st === 'pend') L.push(['r', 'hourglass-medium', 'لم يصل تأكيد Paymob', 'لا تُسجَّل حتى يتأكد الدفع — استعلم عنها']);
    if (o.st === 'rf') L.push(o.xf ? ['n', 'arrow-counter-clockwise', 'مستردة', 'أُعيد ' + N(o.amt) + ' للبطاقة •' + o.l4 + ' وظهر في تقرير Paymob — الرسوم ملغاة'] : ['r', 'arrow-counter-clockwise', 'الاسترداد لم يظهر في تقرير Paymob', 'أُعيد ' + N(o.amt) + ' للبطاقة •' + o.l4 + ' — طابِقه عند رفع التقرير']);
    if (o.st === 'fail') L.push(['n', 'x-circle', 'لم تتم العملية', H(o.why || 'رفض البنك المُصدر') + ' — لم يُخصم شيء من الدافع']);
    if (rq) L.push(['n', 'arrow-counter-clockwise', 'طلب ' + RQK[rq.kind] + ' بانتظار القرار', 'يُعالَج في «الطلبات» · ' + B(rq.id)]);
    if (df) L.push(['n', 'scales', 'فرق غير مسوّى ' + N(Math.abs(df.diff)) + ' ر.س', 'يُعالَج في «الفروقات» · ' + B(df.id)]);
    return L;
  }
  var needOp = function (o) { return issues(o).some(function (x) { return x[0] === 'r'; }); };
  var tabName = function (k) { return TABS.filter(function (t) { return t[0] === k; })[0][2]; };

  /* ===== أدوات ===== */
  function dd(id, label, val, opts, def) {
    var open = ST.dd === id, v = val || def || 'الكل';
    return '<div class="gx-dd' + (open ? ' is-open' : '') + '"><button type="button" class="gx-ddb" data-a="dd:' + id + '"><small>' + label + '</small><b>' + H(v) + '</b>' + I('caret-down', 14) + '</button>'
      + (open ? '<div class="gx-ddm" role="listbox">' + opts.map(function (o) { return '<button type="button" role="option" aria-selected="' + (v === o) + '" data-a="pick:' + id + ':' + o + '">' + H(o) + (v === o ? I('check', 14) : '') + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }
  function toolbar(ph, D) {
    var act = D.filter(function (d) { return d[2] && d[2] !== 'الكل' && d[2] !== d[4]; });
    return '<div class="gx-tb"><label class="gx-q">' + I('magnifying-glass', 18) + '<input type="search" data-q="1" value="' + H(ST.f.q) + '" placeholder="' + ph + '" aria-label="بحث"></label>'
      + '<div class="gx-dds">' + D.map(function (d) { return dd(d[0], d[1], d[2], d[3], d[4]); }).join('') + '</div>'
      + '<button type="button" class="gx-b is-fl" data-a="sheet">' + I('funnel-simple', 16) + '<span>تصفية' + (act.length ? ' · ' + act.length : '') + '</span></button></div>'
      + (act.length || ST.f.q ? '<div class="gx-af">' + act.map(function (d) { return '<button type="button" class="gx-chip" data-a="pick:' + d[0] + ':الكل">' + d[1] + ': ' + H(d[2]) + I('x', 12) + '</button>'; }).join('') + (ST.f.q ? '<button type="button" class="gx-chip" data-a="unq">بحث: ' + H(ST.f.q) + I('x', 12) + '</button>' : '') + '<button type="button" class="gx-lnk" data-a="clear">مسح الكل</button></div>' : '');
  }
  function pager(n) {
    var pages = Math.max(1, Math.ceil(n / ST.size));
    return '<div class="gx-pg"><div class="gx-sz"><small>عرض</small>' + [10, 20, 50, 100, 'الكل'].map(function (s) { return '<button type="button" aria-pressed="' + (ST.size === s || (s === 'الكل' && ST.size >= 999)) + '" data-a="size:' + s + '">' + s + '</button>'; }).join('') + '</div>'
      + '<div class="gx-nx"><button type="button" class="gx-b is-sm is-gh" data-a="pg:-1"' + (ST.page <= 1 ? ' disabled' : '') + '>' + I('caret-right', 14) + '<span>السابق</span></button><span class="gx-mut">' + (n ? Math.min(n, (ST.page - 1) * ST.size + 1) : 0) + '–' + Math.min(n, ST.page * ST.size) + ' من ' + n + '</span><button type="button" class="gx-b is-sm is-gh" data-a="pg:1"' + (ST.page >= pages ? ' disabled' : '') + '><span>التالي</span>' + I('caret-left', 14) + '</button></div></div>';
  }
  /* القائمة: ترتيب ← صفحة ← مجموعات الأشهر (مفتوحة، تُطوى بالضغط) */
  var cntL = function (n, W) { return n === 1 ? W[0] : n === 2 ? W[1] : n + ' ' + (n <= 10 ? W[2] : W[3]); };
  function listed(L, row, sumf, sumLabel) {
    var p = Math.min(ST.page, Math.max(1, Math.ceil(L.length / ST.size))); ST.page = p;
    var P = L.slice((p - 1) * ST.size, p * ST.size), byM = {}, keys = [];
    P.forEach(function (o) { var k = o.at.slice(0, 7); if (!byM[k]) { byM[k] = []; keys.push(k); } byM[k].push(o); });
    if (!L.length) return '<div class="gx-emp">' + T('magnifying-glass', 'slate') + '<b>لا نتائج</b><small>غيّر التصفية أو امسحها</small></div>';
    return keys.map(function (k) {
      var A = byM[k], all = L.filter(function (o) { return o.at.slice(0, 7) === k; }), d = new Date(k + '-01'), gk = ST.tab + ':' + cur() + ':' + k, shut = !ST.op[gk];
      return '<section class="gx-grp is-mo' + (shut ? '' : ' is-open') + '"><button type="button" class="gx-gh" data-a="grp:' + gk + '" aria-expanded="' + !shut + '">' + T('calendar-blank', 'blue') + '<span><b>' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + '</b><small>' + cntL(all.length, row === opRow ? ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية'] : row === lkRow ? ['رابط واحد', 'رابطان', 'روابط', 'رابطًا'] : row === xfRow ? ['تحويل واحد', 'تحويلان', 'تحويلات', 'تحويلًا'] : row === flRow ? ['ملف واحد', 'ملفان', 'ملفات', 'ملفًا'] : ['عنصر واحد', 'عنصران', 'عناصر', 'عنصرًا']) + '</small></span>' + (sumf ? '<span class="gx-gs"><small>' + sumLabel + '</small>' + SAR(sum(all, sumf)) + '</span>' : '') + I('caret-down', 16) + '</button>'
        + (shut ? '' : '<div class="gx-gb' + (row === opRow || row === lkRow || row === xfRow || row === flRow ? ' is-cards' : '') + '">' + A.map(function (x) { return row(x); }).join('') + '</div>') + '</section>';
    }).join('') + pager(L.length);
  }
  function sorter(L, key) {
    var s = ST.f.sort;
    return L.slice().sort(s === 'الأقدم' || s === 'الأقدم أولًا' ? function (a, b) { return a.at > b.at ? 1 : -1; } : s === 'الأعلى مبلغًا' ? function (a, b) { return b[key || 'amt'] - a[key || 'amt']; } : function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  var qm = function (o, fields) { if (!ST.f.q) return true; var q = ST.f.q.toLowerCase(); return fields.some(function (f) { return String(o[f] || '').toLowerCase().indexOf(q) >= 0; }); };
  function kv(g, l, v) { return '<div class="gx-kv">' + I(g, 18) + '<small>' + l + '</small><b>' + v + '</b></div>'; }
  function sec(key, g, col, t, extra, body, open) {
    var o = ST.shut['s:' + key] === false;
    return '<section class="gx-sec' + (o ? ' is-open' : '') + '"><button type="button" class="gx-sh" data-a="sec:' + key + ':' + (o ? 0 : 1) + '">' + T(g, col) + '<b>' + t + '</b>' + (extra || '') + I('caret-down', 16) + '</button>' + (o ? '<div class="gx-sb">' + body + '</div>' : '') + '</section>';
  }
  function amTb(R, tot) { return '<div class="gx-am">' + R.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + (tot ? '<div class="is-tot"><span>' + tot[0] + '</span><b>' + tot[1] + '</b></div>' : '') + '</div>'; }
  function tl(R) { return '<ol class="gx-tl">' + R.map(function (r) { return '<li class="' + (r[3] || '') + '">' + I(r[0], 16) + '<span><b>' + r[1] + '</b><small>' + r[2] + '</small></span></li>'; }).join('') + '</ol>'; }
  function al(cls, g, c, t, s, side) { return '<div class="gx-al is-' + cls + '">' + T(g, c) + '<span><b>' + t + '</b><small>' + s + '</small></span>' + (side || '') + '</div>'; }
  function links(L) { ST._rel = L.filter(Boolean); return ''; }
  function relDD() {
    var L = ST._rel || []; if (!L.length) return '';
    return '<button type="button" class="gx-relb" data-a="m:rel">' + I('link-simple', 14) + '<span>مرتبط بـ</span><em>' + L.length + '</em></button>';
  }
  function mdRel() {
    var L = ST._rel || [], ext = function (a) { return a.indexOf('toast:') === 0; };
    var subOfA = function (a) { var q = a.split(':'), id = q.slice(2).join(':'), x;
      if (q[0] === 'toast') return /الشركاء|الإيداع|المشاركة/.test(a) ? 'في مالية الشركاء' : 'في قسم العملاء';
      if (q[1] === 'xf') { x = xfBy(id); return XS[x.st][0] + ' · ' + dD(x.at); }
      if (q[1] === 'op') { x = opBy(id); return STL[x.st][0] + ' · ' + N(x.amt) + ' ر.س'; }
      if (q[1] === 'lk') { x = LK.filter(function (l) { return l.id === id; })[0]; return LKS[x.st][0]; }
      if (q[1] === 'rq') { x = RQ.filter(function (r) { return r.id === id; })[0]; return RQS[x.st][0]; }
      if (q[1] === 'df') { x = DF.filter(function (d) { return d.id === id; })[0]; return DST[x.st][0] + ' · ' + N(x.diff) + ' ر.س'; }
      if (q[1] === 'fl') return 'ملف مرفوع'; return ''; };
    var row = function (l) { return '<button type="button" class="gx-opt gx-relo" data-a="' + l[0] + '">' + T(l[1], ext(l[0]) ? 'slate' : 'blue') + '<span><b>' + l[2].replace(/ · بانتظار القرار$/, '') + '</b><small>' + subOfA(l[0]) + '</small></span>' + I('caret-left', 16) + '</button>'; };
    var In = L.filter(function (l) { return !ext(l[0]); }), Ex = L.filter(function (l) { return ext(l[0]); });
    return modal('link-simple', 'blue', 'مرتبط بـ', 'اختر ما تريد فتحه', (In.length ? '<b class="gx-lb">في بوابة الدفع</b><div class="gx-ppl">' + In.map(row).join('') + '</div>' : '') + (Ex.length ? '<b class="gx-lb">في أقسام أخرى</b><div class="gx-ppl">' + Ex.map(row).join('') + '</div>' : ''), '');
  }

  function hero(g, c, small, title, pills, mlabel, amt, tn) { return '<section class="gx-hero' + (tn ? ' is-' + tn : '') + '">' + T(g, c) + '<div class="gx-ht"><small>' + small + '</small><h2>' + title + '</h2><div class="gx-hp">' + pills + '<!--REL--></div></div><div class="gx-hm"><small>' + mlabel + '</small>' + amt + '</div></section>'; }

  /* ===== الرأس والملخص العام ===== */
  function head() {
    /* v2086: رأس واحد للبوابة في كل التبويبات — أرقامها لكل الأطراف مع تقسيمها */
    var ok = OPS.filter(function (o) { return OKST.indexOf(o.st) >= 0; });
    var c = sum(ok.filter(function (o) { return o.k === 'ctr'; }), function (o) { return o.amt; }), p = sum(ok.filter(function (o) { return o.k === 'par'; }), function (o) { return o.amt; }), out = sum(ok.filter(function (o) { return o.k === 'out'; }), function (o) { return o.amt; });
    var tot = R2(c + p + out), fee = sum(ok, function (o) { return o.fee + o.vat; }), net = R2(tot - fee);
    var bank = sum(XF.filter(function (x) { return x.st !== 'wait'; }), function (x) { return x.net; }), noRep = ok.filter(function (o) { return !o.xf; }).length;
    var K = function (g, col, l, v, foot) { return '<div class="gx-k">' + T(g, col) + '<div class="gx-kt"><small>' + l + '</small><b>' + v + '</b></div>' + foot + '</div>'; };
    return '<header class="gx-hd"><div class="gx-ttl">' + T('credit-card', 'saffron') + '<div><b class="gx-h1">كل الدفع الإلكتروني في مكان واحد</b><p>نظام واحد عبر Paymob — العمليات والتحويلات والملفات، ولكل طرف (العقود · الشركاء · خارج العقود) أرقامه منفصلة</p></div></div>'
      + '<div class="gx-act"><button type="button" class="gx-ib" data-a="refresh" aria-label="تحديث">' + I('arrows-clockwise', 18) + '</button></div></header>'
      + '<section class="gx-ks">'
      + K('coins', 'blue', 'المحصّل عبر البوابة', SAR(tot), '<div class="gx-split"><i style="width:' + (tot ? c / tot * 100 : 0).toFixed(1) + '%"></i><b style="width:' + (tot ? p / tot * 100 : 0).toFixed(1) + '%"></b></div><div class="gx-leg"><span><i></i>العقود ' + N(c) + '</span><span><b></b>الشركاء ' + N(p) + '</span></div>')
      + K('receipt', 'red', 'رسوم Paymob مع الضريبة', SAR(fee), '<div class="gx-kf">' + (noRep ? pill(noRep + ' بانتظار التقرير', 'warn', 'hourglass-medium') : pill('كلها في التقارير', 'ok')) + '</div>')
      + K('wallet', 'green', 'الصافي', SAR(net), '<div class="gx-kf"><span class="gx-mut">بعد الرسوم والضريبة</span></div>')
      + K('bank', 'teal', 'وصل البنك', SAR(bank), '<div class="gx-prog"><i style="width:' + (net ? Math.min(100, bank / net * 100) : 0).toFixed(0) + '%"></i></div><div class="gx-kf"><span class="gx-mut">لم يصل بعد ' + N(net - bank) + '</span></div>')
      + '</section>';
  }
  function tabs() {
    var nrq = RQ.filter(function (r) { return r.st === 'open'; }).length + DF.filter(function (d) { return d.st === 'open'; }).length, nop = OPS.filter(needOp).length;
    var bd = { ops: nop, act: nrq }, cn = { ops: OPS.length, lk: LK.length, xf: XF.length, fl: FL.length }, f = fx();
    return '<nav class="gx-tabs" role="tablist">' + FT.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (f === t[0]) + '" data-a="ft:' + t[0] + '">' + I(t[1], 18) + '<span>' + t[2] + '</span>' + (bd[t[0]] ? '<em class="gx-bd" title="تحتاج إجراء">' + bd[t[0]] + '</em>' : cn[t[0]] ? '<em class="gx-cn">' + cn[t[0]] + '</em>' : '') + '</button>'; }).join('') + '</nav>';
  }
  /* v2086: شريط النطاق تحت التبويب — الطرف ثم العرض، وزر الإنشاء في تبويبه وحده */
  function scope() {
    var f = fx();
    /* v2089: الملفات — أقسامها وزر الرفع في شريط النطاق نفسه (الرفع هنا وحده، لا في رأس البوابة) */
    if (f === 'fl') return '<div class="gx-scope"><div class="gx-sub">' + ['txns', 'xfers', 'att'].map(function (k) { var n = FL.filter(function (x) { return x.k === k; }), bad = n.filter(function (x) { return x.st === 'fail' || flMiss(x); }).length;
      return '<button type="button" aria-pressed="' + (ST.flv === k) + '" data-a="flv:' + k + '">' + I(FK[k][0], 15) + FK[k][2] + (bad ? ' <i class="is-bd">' + bad + '</i>' : n.length ? ' <i>' + n.length + '</i>' : '') + '</button>'; }).join('') + '</div>'
      + (CAN.methods && !ST.view ? '<span class="gx-scope-a">' + btn('رفع تقرير Paymob', 'm:up', { pri: 1, sm: 1, g: 'upload-simple' }) + '</span>' : '') + '</div>';
    if (['ops', 'act', 'lk', 'xf'].indexOf(f) < 0) return '';
    var pk = PSUB[ST.tab] ? ST.tab : null, v = pk ? ST.pv[pk] : '';
    var need = { ops: 'ops', act: v === 'df' ? 'df' : 'rq', lk: v === 'sub' ? 'lk' : 'lk', xf: 'px' }[f];
    var bdg = function (k) { return f === 'ops' ? OPS.filter(function (o) { return o.k === k && needOp(o); }).length : f === 'act' ? RQ.filter(function (r) { return r.st === 'open' && rqPk(r) === k; }).length + DF.filter(function (d) { return d.st === 'open' && dfPk(d) === k; }).length : 0; };
    var P = [['ctr', 'العقود', 'users-three'], ['par', 'الشركاء', 'handshake'], ['out', 'خارج العقود', 'tray']].filter(function (x) { return hasPv(x[0], need); });
    var seg = (f === 'xf' ? '<button type="button" aria-pressed="' + (ST.tab === 'xf') + '" data-a="sc:all">' + I('bank', 15) + 'التحويلات</button>' : '') + P.map(function (x) { var b = bdg(x[0]); return '<button type="button" aria-pressed="' + (pk === x[0]) + '" data-a="sc:' + x[0] + '">' + I(x[2], 15) + (f === 'xf' ? 'كشف ' : '') + x[1] + (b ? ' <i class="is-bd">' + b + '</i>' : '') + '</button>'; }).join('');
    var V = f === 'act' ? [['rq', 'الطلبات', RQ.filter(function (r) { return r.st === 'open' && rqPk(r) === pk; }).length], ['df', 'الفروقات', DF.filter(function (d) { return d.st === 'open' && dfPk(d) === pk; }).length]].filter(function (x) { return hasPv(pk, x[0]); })
      : f === 'lk' && pk === 'ctr' ? [['lk', 'الروابط', 0], ['sub:plans', 'الخطط', 0], ['sub:subs', 'الاشتراكات', 0], ['sub:cards', 'البطاقات المحفوظة', 0]] : [];
    var vw = V.length > 1 ? '<div class="gx-chips gx-scv">' + V.map(function (x) { return '<button type="button" class="gx-chip' + (v === x[0] || (v === 'sub' && x[0] === 'sub:' + ST.subs) ? ' is-on' : '') + '" data-a="sv:' + x[0] + '">' + x[1] + (x[2] ? ' <b>' + x[2] + '</b>' : '') + '</button>'; }).join('') + '</div>' : '';
    var mk = f === 'lk' && v === 'lk' && CAN.links && !ST.nw && !ST.modal && !ST.view ? (pk === 'ctr' ? btn('رابط دفع لعميل', 'nlnew', { pri: 1, sm: 1, g: 'plus' }) : pk === 'par' ? btn('رابط دفع لشريك', 'pl:open', { pri: 1, sm: 1, g: 'plus' }) : '') : '';
    return '<div class="gx-scope"><div class="gx-sub">' + seg + '</div>' + vw + (mk ? '<span class="gx-scope-a">' + mk + '</span>' : '') + '</div>';
  }
  /* ===== محتوى الطرف حسب العرض المختار ===== */
  function tabParty(pk) {
    if (pk === 'par' && ST.pv.par === 'ops' && !OPS.some(function (o) { return o.k === 'par'; })) return '<section class="gx-pn"><div class="gx-emp">' + T('handshake', 'violet') + '<b>لا عمليات للشركاء عبر البوابة بعد</b><small>تظهر هنا عمليات شحن المحفظة والدفع في الفرصة وروابط الشريك (DPG) بعد تشغيلها من «الإعدادات ← الشركاء» — وفروقاتها وتسوياتها هنا وحدها</small></div></section>';
    var v = ST.pv[pk], b = v === 'ops' ? tabOps(pk) : v === 'lk' ? tabLk(pk) : v === 'rq' ? tabRq(pk) : v === 'df' ? tabDf(pk) : v === 'px' ? tabPx(pk) : tabSub();
    return b;
  }

  /* ===== العمليات ===== */
  var LOGO = { mada: '/assets/brand/pay/mada.png', visa: '/assets/brand/pay/visa.svg', mc: '/assets/brand/pay/mastercard.svg', apple: '/assets/brand/pay/applepay-b.png' };
  var mth = function (o) { return '<span class="gx-mt">' + (LOGO[o.m] ? '<img src="' + LOGO[o.m] + '" alt="' + MT[o.m] + '">' : MT[o.m]) + B('•' + o.l4) + '</span>'; };
  function opRow(o, why) {
    var S = STL[o.st]; why = typeof why === 'string' ? why : '';
    var noPay = o.st === 'fail' || o.st === 'pend';
    return '<button type="button" class="gx-oc is-' + tone(o) + '" data-a="go:op:' + o.id + '">'
      + '<span class="gx-och">' + T(KIND[o.k][0], KIND[o.k][1]) + '<span class="gx-rt"><b>' + H(o.name) + '</b><small>' + B(o.ref) + '</small></span>' + pill(S[0], S[1], S[2]) + '</span>'
      + '<span class="gx-ocb"><span class="gx-ocs">' + H(subOf(o)) + '</span>' + (noPay ? '<b class="gx-mut gx-ocm">' + N(o.amt) + '<small>ر.س</small></b>' : '<span class="gx-ocm">' + SAR(o.amt) + '</span>') + '</span>'
      + (function () { var IS = issues(o); if (!IS.length) return ''; var rv = needOp(o), x = IS.filter(function (y) { return y[0] === 'r'; })[0] || IS[0];
        return '<span class="gx-ocw is-' + (rv ? 'r' : o.st === 'fail' ? 'b' : 'n') + '">' + I(x[1], 16) + '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + (IS.length > 1 ? '<em>+' + (IS.length - 1) + '</em>' : '') + '</span>'; })()
      + '<span class="gx-ocf"><span>' + I('calendar-blank', 14) + dS(o.at) + ' · ' + tT(o.at) + '</span>' + (noPay ? '' : mth(o)) + '</span></button>';
  }

  function miniRow(o, why) { return '<button type="button" class="gx-mini" data-a="go:op:' + o.id + '">' + I(STL[o.st][2], 16) + '<span><b>' + H(o.name) + ' · ' + SAR(o.amt) + '</b><small>' + why + '</small></span>' + I('caret-left', 14) + '</button>'; }
  function tabOps(kind) {
    var S0 = OPS.filter(function (o) { return o.k === kind; });
    var OSG = [['', 'الكل', 'list-checks', 'slate', function () { return 1; }], ['ناجحة', 'ناجحة', 'check-circle', 'green', function (o) { return ['ok', 'add', 'held', 'part'].indexOf(o.st) >= 0; }], ['فشلت', 'فشلت', 'x-circle', 'red', function (o) { return o.st === 'fail'; }], ['مستردة', 'مستردة', 'arrow-counter-clockwise', 'blue', function (o) { return o.st === 'rf'; }]];
    var segH = '<div class="gx-segs">' + OSG.map(function (g) { var L = S0.filter(g[4]); return '<button type="button" class="gx-seg" aria-pressed="' + ((ST.f.st || '') === g[0]) + '" data-a="ost:' + g[0] + '">' + T(g[2], g[3]) + '<span><small>' + g[1] + '</small><b>' + (g[0] ? N(sum(L, function (o) { return o.amt; })) : cntL(L.length, ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية'])) + '</b></span>' + (g[0] ? '<em>' + L.length + '</em>' : '') + '</button>'; }).join('') + '</div>';
    var why = function (o) { return o.st === 'pend' ? '' : o.k === 'out' ? 'لا يُعرف الدافع' : 'دفع ' + N(o.amt) + ' والمطلوب ' + N(o.req); };
    var D = [['mt', 'الوسيلة', ST.f.mt, ['الكل', 'مدى', 'Visa', 'Mastercard', 'Apple Pay']]].concat(kind === 'par' ? [['pk', 'النوع', ST.f.pk, ['الكل', 'شحن المحفظة', 'مشاركة في فرصة']]] : []).concat([['per', 'الفترة', ST.f.per, ['الكل', 'هذا الشهر', 'الشهر الماضي', 'فترة مخصّصة…']], ['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأعلى مبلغًا'], 'الأحدث']]);
    var L = S0.filter(function (o) {
      if (ST.f.st && !OSG.filter(function (g) { return g[0] === ST.f.st; })[0][4](o)) return false;
      if (ST.f.mt && MT[o.m] !== ST.f.mt) return false;
      if (ST.f.pk && PK[o.pk] !== ST.f.pk) return false;
      if (ST.f.per === 'هذا الشهر' && o.at.slice(0, 7) !== '2026-12') return false;
      if (ST.f.per === 'الشهر الماضي' && o.at.slice(0, 7) !== '2026-11') return false;
      return qm(o, ['name', 'trx', 'ref', 'l4']);
    });
    var need = ST.f.st ? [] : L.filter(needOp), rest = need.length ? L.filter(function (o) { return need.indexOf(o) < 0; }) : L;
    var pk0 = 'pin:' + kind, pOn = !!ST.op[pk0];
    var pin = need.length ? '<section class="gx-grp is-pin' + (pOn ? ' is-open' : '') + '"><button type="button" class="gx-gh" data-a="grp:' + pk0 + '" aria-expanded="' + pOn + '">' + T('warning', 'saffron') + '<span><b>تحتاج مراجعة</b><small>تبقى هنا حتى تُعالَج</small></span><em class="is-bd">' + need.length + '</em>' + I('caret-down', 16) + '</button>' + (pOn ? '<div class="gx-gb is-cards">' + need.map(function (o) { return opRow(o); }).join('') + '</div>' : '') + '</section>' : '';
    return '<section class="gx-pn">' + segH + toolbar(kind === 'par' ? 'ابحث بالاسم أو رقم العملية أو DPG أو الفرصة…' : kind === 'out' ? 'ابحث بالاسم أو رقم العملية…' : 'ابحث بالاسم أو رقم العملية أو العقد…', D) + pin + listed(sorter(rest), opRow, function (o) { return OKST.indexOf(o.st) >= 0 ? o.amt : 0; }, 'المحصّل') + '</section>';
  }

  /* ===== صفحة العملية ===== */
  function pageOp(o) {
    var S = STL[o.st], par = o.k === 'par', rq = RQ.filter(function (r) { return r.op === o.id && r.st === 'open'; })[0], df = DF.filter(function (d) { return d.op === o.id; })[0], lk = LK.filter(function (l) { return l.op === o.id; })[0];
    var h = hero(KIND[o.k][0], KIND[o.k][1], KIND[o.k][2] + ' · ' + H(subOf(o)), H(o.name), pill(S[0], S[1], S[2]) + (o.st === 'fail' || o.st === 'pend' ? '' : '<span class="gx-card">' + MT[o.m] + ' ' + B('•' + o.l4) + '</span>') + '<span class="gx-mut">' + dD(o.at) + ' · ' + tT(o.at) + '</span>', par ? 'دفع الشريك' : 'المبلغ', SAR(o.amt), tone(o));
    var IS = issues(o), rv = needOp(o);
    if (IS.length) h += '<section class="gx-sys is-' + (rv ? 'r' : o.st === 'fail' ? 'b' : 'n') + '"><div class="gx-sysh">' + T(rv ? 'warning' : o.st === 'fail' ? 'x-circle' : 'info', rv ? 'saffron' : o.st === 'fail' ? 'red' : 'blue') + '<span><b>' + (rv ? 'ملاحظة النظام — تحتاج مراجعة' : 'ملاحظة النظام') + '</b><small>' + cntL(IS.length, ['ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة']) + '</small></span></div>'
      + IS.map(function (x) { return '<div class="gx-sysi is-' + x[0] + '">' + I(x[1], 18) + '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + (x[4] ? btn(x[5], x[4], { sm: 1 }) : '') + '</div>'; }).join('') + '</section>';
    var at = function (g, c, t, s2, a) { return '<button type="button" class="gx-at" data-a="' + a + '">' + T(g, c) + '<span><b>' + t + '</b><small>' + s2 + '</small></span></button>'; };
    var acts = [];
    if (o.k === 'ctr' && o.st === 'ok' && o.t && CAN.links) acts.push(at('paper-plane-tilt', 'red', 'الإيصال', 'إعادة إرساله للعميل', 'm:ntf:' + o.id));
    if (!o.t || !o.t.ext) acts.push(at('magnifying-glass', 'blue', 'استعلام', 'تحديث الحالة من Paymob', 'inq:' + o.trx));
    if (o.st === 'ok' && o.t && !o.t.ext && !rq && CAN.methods) acts.push(at('arrow-counter-clockwise', 'saffron', 'استرداد', 'يُعاد المبلغ كاملًا للبطاقة', 'm:rf:' + o.id));
    h += '<div class="gx-ats is-' + acts.length + '">' + acts.join('') + '</div>';
    h += links([o.xf && xfBy(o.xf) ? ['go:xf:' + o.xf, 'bank', 'التحويل ' + B(o.xf)] : null, lk ? ['go:lk:' + lk.id, 'link-simple', 'الرابط ' + B(lk.id)] : null, rq ? ['go:rq:' + rq.id, 'arrow-counter-clockwise', 'طلب ' + RQK[rq.kind] + ' ' + B(rq.id)] : null, df ? ['go:df:' + df.id, 'warning', 'الفرق ' + B(df.id)] : null]);
    /* v2039: رسوم البوابة على الشريك (إن فُعّلت لهذه العملية) يدفعها فوق المبلغ — ويُضاف لمحفظته المبلغ وحده */
    var R = par ? [['دفع الشريك', N(o.amt)]].concat(o.pfee ? [['رسوم البوابة على الشريك ' + o.pct + '٪', N(o.pfee)], ['ضريبة رسوم الشريك', N(o.pvat)]] : [['رسوم البوابة على الشريك', 'لا رسوم']]).concat([['أُضيف لمحفظة الشريك ' + (o.ref ? B(o.ref) : ''), N(o.base)], ['رسوم Paymob الفعلية', o.fee ? '−' + N(o.fee) : '—'], ['ضريبة رسوم Paymob', o.vat ? '−' + N(o.vat) : '—']])
      : [['رسوم Paymob', o.fee ? '−' + N(o.fee) : '—'], ['ضريبة الرسوم', o.vat ? '−' + N(o.vat) : '—']];
    if (o.st === 'rf') R = [['المبلغ المدفوع', N(o.amt)], ['أُعيد للدافع', '−' + N(o.amt)], ['رسوم البوابة', 'ملغاة — لا تُحسب على أحد']];
    var net = o.st === 'rf' ? 0 : o.amt - o.fee - o.vat;
    h += '<div class="gx-2">' + (isOk(o) ? sec('am', 'receipt', 'saffron', par ? 'المبالغ مفصّلة' : 'من المبلغ إلى الصافي', !o.est ? pill('الرسوم من تقرير Paymob', 'ok', 'check-circle') : pill('الرسوم تقديرية حتى يصل تقرير Paymob', 'warn', 'hourglass-medium'), amTb(R, ['الصافي للمنصة', N(net)]), true) : '')
      + sec('pm', 'credit-card', 'slate', 'بيانات Paymob', '', '<div class="gx-kvs">' + kv('hash', 'رقم العملية', B(o.trx)) + (o.gw.order ? kv('list-checks', 'رقم الطلب في Paymob', B(o.gw.order)) : '') + (o.gw.s3d != null ? kv('shield-check', B('3-D Secure'), o.gw.s3d ? 'نعم' : 'لا') : '') + (o.gw.auth ? kv('key', 'رمز الموافقة', B(o.gw.auth)) : '') + (o.gw.rrn ? kv('receipt', B('RRN'), B(o.gw.rrn)) : '') + (o.gw.receipt && o.gw.receipt !== o.gw.rrn ? kv('receipt', 'رقم الإيصال', B(o.gw.receipt)) : '') /* v2084: لا يُكرر إن طابق RRN */ + (o.gw.paid ? kv('timer', 'وقت التأكيد', dD(o.gw.paid) + ' · ' + tT(o.gw.paid)) : '') + (o.gw.kind ? kv('identification-card', 'نوع الحساب', H(CTN[String(o.gw.kind).toUpperCase()] || o.gw.kind)) : '') + (o.gw.country ? kv('globe-hemisphere-east', 'بلد البطاقة', H(CNN[String(o.gw.country).toUpperCase()] || o.gw.country)) : '') + (o.gw.mada != null ? kv('credit-card', 'شبكة مدى', o.gw.mada ? 'نعم' : 'لا') : '') + (o.gw.batch ? kv('stack', 'دفعة التسوية', B(o.gw.batch)) : '') + (o.src ? kv('storefront', 'المصدر', { gate: 'بوابة الدفع', plink: 'رابط دفع', link: 'رابط دفع', app: 'تطبيق Paymob', old: 'النظام السابق' }[o.src] || '—') : '') + '</div>', true) + '</div>';
    var log = [['credit-card', 'بدأ الدفع', (o.pl ? 'من الرابط ' + o.pl : o.src === 'app' ? 'من تطبيق Paymob' : par ? 'من «إيداع رصيد»' : 'من بوابة الدفع') + ' · ' + dD(o.at) + ' ' + tT(o.at)]];
    if (o.st === 'fail') log.push(['x-circle', 'رُفضت', H(o.why || 'رفض البنك'), 'is-wait']);
    else if (o.st === 'pend') log.push(['hourglass-medium', 'بانتظار تأكيد Paymob', 'لم يصل الإشعار', 'is-wait']);
    else { log.push(['check-circle', 'نجح الدفع', 'تأكيد Paymob · ' + tT(o.at)]); log.push(par ? ['wallet', 'أُضيف لمحفظة الشريك ' + (o.ref || ''), o.opp ? 'للمشاركة في ' + o.opp + ' — يُحجز عند إكمال انضمامه' : 'تلقائيًا'] : o.k === 'ctr' ? ['receipt', 'سُجّلت في العقد ' + o.ref, ''] : ['tray', 'سُجّلت خارج العقود', '']); log.push(o.xf && xfBy(o.xf) ? ['bank', 'دخلت التحويل ' + o.xf, xfBy(o.xf).at ? dD(xfBy(o.xf).at) : ''] : ['hourglass-medium', 'تنتظر تحويل Paymob', '', 'is-wait']); }
    if (o.st === 'rf') log.push(['arrow-counter-clockwise', 'استُردت', N(o.rfd) + ' ر.س أُعيدت للبطاقة — الرسوم ملغاة']);
    h += sec('tl', 'clock-counter-clockwise', 'navy', 'السجل', '', tl(log), false);
    return h;
  }

  /* ===== التسويات ===== */
  function xfRow(x) { var S = XS[x.st], C = x.ops.filter(function (o) { return o.k === 'ctr'; }).length, P2 = x.ops.filter(function (o) { return o.k === 'par'; }).length, O2 = x.ops.length - C - P2;
    return card('go:xf:' + x.id, x.st === 'ok' ? 'ok' : x.st === 'claim' ? 'bad' : x.st === 'q' ? 'warn' : 'info', 'bank', 'teal', 'التحويل ' + B(x.id), dD(x.at), pill(S[0], S[1], S[2]), [C ? 'العقود ' + C : '', P2 ? 'الشركاء ' + P2 : '', O2 ? 'خارج العقود ' + O2 : ''].filter(Boolean).join(' · '), SAR(x.net), I('receipt', 14) + 'الرسوم ' + N(x.fee)); }

  function tabXf() {
    ST.xs = 'list';
    var sub = '<div class="gx-sub">' + [['list', 'التحويلات', XF.length], ['stmt', 'كشف الحساب']].map(function (s) { return '<button type="button" aria-pressed="' + (ST.xs === s[0]) + '" data-a="xs:' + s[0] + '">' + s[1] + (s[2] ? ' <i>' + s[2] + '</i>' : '') + '</button>'; }).join('') + '</div>';
    var ok = OPS.filter(function (o) { return OKST.indexOf(o.st) >= 0; });
    if (ST.xs === 'stmt') {
      var months = {}; OPS.forEach(function (o) { var k = o.at.slice(0, 7); if (!months[k]) months[k] = []; months[k].push(o); });
      var rows = Object.keys(months).sort().reverse().map(function (k) { var A = months[k], ok2 = A.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), g = sum(ok2, function (o) { return o.amt; }), f = sum(ok2, function (o) { return o.fee + o.vat; }), rf = sum(A.filter(function (o) { return o.st === 'rf'; }), function (o) { return o.amt; }), b = sum(ok2.filter(function (o) { return o.xf && xfBy(o.xf).st !== 'wait'; }), function (o) { return o.amt - o.fee - o.vat; }), d = new Date(k + '-01');
        return '<button type="button" class="gx-tr is-ok is-st" role="row" data-a="go:st:' + k + '"><span><b>' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + '</b><small>' + ok2.length + ' عمليات ناجحة</small></span><span data-l="المحصّل">' + N(g) + '</span><span data-l="الرسوم">−' + N(f) + '</span><span data-l="المسترد">' + (rf ? '−' + N(rf) : '—') + '</span><span data-l="وصل البنك"><b>' + N(b) + '</b></span></button>'; }).join('');
      return '<section class="gx-pn">' + sub + '<div class="gx-bar is-flat">' + dd('per', 'السنة', '2026', ['2026', '2025']) + btn('تنزيل الكشف (CSV)', 'csv:all', { g: 'download-simple' }) + '</div>'
        + '<div class="gx-tbl is-5" role="table"><div class="gx-tr is-h" role="row"><span>الشهر</span><span>المحصّل</span><span>الرسوم والضريبة</span><span>المسترد</span><span>وصل البنك</span></div>' + rows + '</div>'
        + '<p class="gx-mut gx-note">' + I('info', 14) + ' الفرق بين الصافي ووصل البنك = عمليات لم تدخل تحويلًا بعد، أو تحويلات بانتظار البنك.</p></section>';
    }
    var XSG = [['', 'الكل', 'list-checks', 'slate'], ['wait', 'بانتظار البنك', 'hourglass-medium', 'blue'], ['claim', 'فيه مطالبة', 'warning', 'red'], ['q', 'فيه استفسار', 'question', 'saffron'], ['ok', 'مطابق', 'check-circle', 'green']];
    var segX = '<div class="gx-segs is-5">' + XSG.map(function (g) { var L = XF.filter(function (x) { return !g[0] || x.st === g[0]; }); return '<button type="button" class="gx-seg" aria-pressed="' + ((ST.f.st || '') === g[0]) + '" data-a="xst:' + g[0] + '">' + T(g[2], g[3]) + '<span><small>' + g[1] + '</small><b>' + N(sum(L, function (x) { return x.net; })) + '</b></span><em>' + L.length + '</em></button>'; }).join('') + '</div>';
    var D = [['per', 'الفترة', ST.f.per, ['الكل', 'هذا الشهر', 'الشهر الماضي']], ['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأعلى مبلغًا'], 'الأحدث']];
    var L = XF.filter(function (x) { return (!ST.f.st || x.st === ST.f.st) && (!ST.f.per || (ST.f.per === 'هذا الشهر' ? x.at.slice(0, 7) === '2026-12' : x.at.slice(0, 7) === '2026-11')) && qm(x, ['id']); });
    return '<section class="gx-pn">' + segX + toolbar('ابحث برقم التحويل…', D) + listed(sorter(L, 'net'), xfRow, function (x) { return x.net; }, 'المودَع') + '</section>';
  }
  /* صف عملية يُفتح في مكانه (داخل التحويل وكشف الشهر) — بلا صفحة فوق صفحة */
  function xoRow(o) {
    var on = !!ST.xo[o.id], S = STL[o.st], net = o.st === 'rf' ? -(o.fee + o.vat) : o.amt - o.fee - o.vat;
    return '<div class="gx-xo' + (on ? ' is-open' : '') + ' is-' + tone(o) + '"><button type="button" class="gx-xoh" data-a="xo:' + o.id + '" aria-expanded="' + on + '">' + T(KIND[o.k][0], KIND[o.k][1]) + '<span class="gx-rt"><b>' + H(o.name) + '</b><small>' + B(o.ref) + ' · ' + H(subOf(o)) + '</small></span>' + pill(S[0], S[1]) + '<span class="gx-ra">' + SAR(o.amt) + '</span>' + I('caret-down', 16) + '</button>'
      + (on ? '<div class="gx-xob"><div class="gx-kvs">' + kv('hash', 'رقم العملية', B(o.trx)) + kv('calendar-blank', 'التاريخ', dD(o.at) + ' · ' + tT(o.at)) + (o.st === 'fail' || o.st === 'pend' ? '' : kv('credit-card', 'الوسيلة', mth(o))) + '</div>'
        + amTb([['المبلغ', N(o.amt)], ['رسوم Paymob مع الضريبة', '−' + N(o.fee + o.vat)]].concat(o.st === 'rf' ? [['أُعيد للدافع', '−' + N(o.amt)]] : []), ['الصافي', N(net)]) + '</div>' : '') + '</div>';
  }
  function pageXf(x) {
    var S = XS[x.st], C = x.ops.filter(function (o) { return o.k === 'ctr'; }), P = x.ops.filter(function (o) { return o.k === 'par'; }), O = x.ops.filter(function (o) { return o.k === 'out'; });
    var h = hero('bank', 'teal', 'تحويل Paymob إلى حساب المنصة · ' + dD(x.at), 'التحويل ' + B(x.id), pill(S[0], S[1], S[2]) + '<span class="gx-mut">' + x.ops.length + ' عمليات</span>', 'المودَع', SAR(x.net), x.st === 'ok' ? 'ok' : x.st === 'claim' ? 'bad' : x.st === 'q' ? 'warn' : 'info');
    var d = DF.filter(function (q) { return q.xf === x.id; });
    h += '<div class="gx-bar">' + (x.net == null ? pill('بانتظار تقرير التحويل من Paymob', 'warn', 'hourglass-medium') : !x.ok ? (CAN.methods ? btn('تأكيد الوصول للبنك', 'bank:' + x.id, { pri: 1, g: 'check-circle' }) : pill('لم يُؤكَّد وصوله للبنك', 'warn', 'hourglass-medium')) : pill('وصل البنك' + (x.bank ? ' · ' + H(x.bank) : ''), 'ok', 'check-circle')) + btn('تنزيل كشف التحويل', 'csv:xf:' + x.id, { gh: 1, g: 'download-simple' }) + '</div>';
    h += links(d.map(function (q) { return ['go:df:' + q.id, 'warning', 'الفرق ' + B(q.id) + ' · ' + DK[q.k][2]]; }));
    if (false) h += sec('xa', 'receipt', 'saffron', 'كيف تكوّن المودَع', '', amTb([].concat(C.length ? [['دفعات العقود · ' + C.length, N(sum(C.filter(function (o) { return o.st !== 'rf'; }), function (o) { return o.amt; }))]] : []).concat(P.length ? [['عمليات الشركاء · ' + P.length, N(sum(P, function (o) { return o.amt; }))]] : []).concat(O.length ? [['خارج العقود · ' + O.length, N(sum(O, function (o) { return o.amt; }))]] : []).concat([['رسوم Paymob مع الضريبة', '−' + N(x.fee)]]).concat(x.rf ? [['مسترد من هذا التحويل', '−' + N(x.rf)]] : [])), true);
    h += '<div class="gx-xos">' + [['ctr', C, 'دفعات العقود'], ['par', P, 'عمليات الشركاء'], ['out', O, 'خارج العقود']].filter(function (q) { return q[1].length; }).map(function (q) { var L2 = q[1].filter(function (o) { return o.st !== 'rf'; }), g = sum(L2, function (o) { return o.amt; }), f = sum(L2, function (o) { return o.fee + o.vat; });
      var ky = 'xp' + q[0] + x.id, on = !!ST.xo[ky];
      return '<div class="gx-xo' + (on ? ' is-open' : '') + ' is-info"><button type="button" class="gx-xoh" data-a="xo:' + ky + '" aria-expanded="' + on + '">' + T(KIND[q[0]][0], KIND[q[0]][1]) + '<span class="gx-rt"><b>' + q[2] + '</b><small>' + cntL(q[1].length, ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية']) + ' · الرسوم ' + N(f) + '</small></span><span></span><span class="gx-ra">' + SAR(R2(g - f)) + '</span>' + I('caret-down', 16) + '</button>'
        + (on ? '<div class="gx-xob"><div class="gx-xos">' + q[1].map(xoRow).join('') + '</div></div>' : '') + '</div>'; }).join('') + '</div>';
    return h;
  }

  function tabPx(pk) {
    var mode = 'stmt', MY = OPS.filter(function (o) { return o.k === pk; });
    var chips = '';
    var grp = function (key, g, c, title, sub2, amt, tn, pl, body) { var on = !!ST.xo[key]; return '<div class="gx-xo' + (on ? ' is-open' : '') + ' is-' + tn + '"><button type="button" class="gx-xoh" data-a="xo:' + key + '" aria-expanded="' + on + '">' + T(g, c) + '<span class="gx-rt"><b>' + title + '</b><small>' + sub2 + '</small></span>' + (pl || '<span></span>') + '<span class="gx-ra">' + SAR(amt) + '</span>' + I('caret-down', 16) + '</button>' + (on ? '<div class="gx-xob">' + body + '</div>' : '') + '</div>'; };
    var calc = function (L) { var ok = L.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), g = sum(ok, function (o) { return o.amt; }), f = sum(ok, function (o) { return o.fee + o.vat; }), rf = sum(L.filter(function (o) { return o.st === 'rf'; }), function (o) { return o.amt; }), b = sum(ok.filter(function (o) { return o.xf && xfBy(o.xf).st !== 'wait'; }), function (o) { return o.amt - o.fee - o.vat; }); return { ok: ok, g: g, f: f, rf: rf, n: R2(g - f), b: b }; };
    var h = '';
    if (mode === 'stmt') {
      var months = {}; MY.forEach(function (o) { var k = o.at.slice(0, 7); (months[k] = months[k] || []).push(o); });
      var pnd = MY.filter(function (o) { return OKST.indexOf(o.st) >= 0 && !o.xf; });
      h = '<div class="gx-bar is-flat">' + btn('تنزيل كشف ' + tabName(pk) + ' (CSV)', 'csv:pk:' + pk, { g: 'download-simple', sm: 1 }) + '</div><div class="gx-xos">' + (pnd.length ? grp('pend' + pk, 'hourglass-medium', 'saffron', 'لم تدخل تحويلًا بعد', cntL(pnd.length, ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية']), calc(pnd).n, 'warn', pill('بانتظار Paymob', 'warn'), '<div class="gx-xos">' + pnd.map(xoRow).join('') + '</div>') : '') + Object.keys(months).sort().reverse().map(function (k) { var L = months[k], c = calc(L), d = new Date(k + '-01');
        return grp('m' + pk + k, 'calendar-blank', 'blue', MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(), cntL(c.ok.length, ['عملية واحدة ناجحة', 'عمليتان ناجحتان', 'عمليات ناجحة', 'عملية ناجحة']), c.n, 'ok', '',
          amTb([['المحصّل', N(c.g)], ['رسوم Paymob مع الضريبة', '−' + N(c.f)], ['المسترد', c.rf ? '−' + N(c.rf) : '—'], ['وصل البنك', N(c.b), 'is-sub'], ['لم يصل بعد', N(R2(c.n - c.b))]]) + '<div class="gx-xos">' + L.map(xoRow).join('') + '</div>'); }).join('') + '</div>';
    } else {
      var pend = MY.filter(function (o) { return OKST.indexOf(o.st) >= 0 && !o.xf; });
      h = '<div class="gx-xos">' + (pend.length ? grp('pend' + pk, 'hourglass-medium', 'saffron', 'لم تدخل تحويلًا بعد', cntL(pend.length, ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية']), calc(pend).n, 'warn', pill('بانتظار Paymob', 'warn'), '<div class="gx-xos">' + pend.map(xoRow).join('') + '</div>') : '')
        + XF.filter(function (x) { return x.ops.some(function (o) { return o.k === pk; }); }).map(function (x) { var L = x.ops.filter(function (o) { return o.k === pk; }), c = calc(L), S = XS[x.st];
          return grp('x' + pk + x.id, 'bank', 'teal', 'التحويل ' + B(x.id), dD(x.at) + ' · ' + cntL(L.length, ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية']), c.n, x.st === 'ok' ? 'ok' : x.st === 'wait' ? 'info' : 'warn', pill(S[0], S[1]),
            amTb([['المبلغ', N(c.g)], ['رسوم Paymob مع الضريبة', '−' + N(c.f)]].concat(c.rf ? [['المسترد', '−' + N(c.rf)]] : [])) + '<div class="gx-xos">' + L.map(xoRow).join('') + '</div>'); }).join('') + '</div>';
    }
    return '<section class="gx-pn">' + chips + h + '</section>';
  }

  /* ===== كشف شهر: يفتح من «كشف الحساب» ===== */
  function pageSt(k) {
    var d = new Date(k + '-01'), mn = MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(), A = OPS.filter(function (o) { return o.at.slice(0, 7) === k; });
    var ok = A.filter(function (o) { return OKST.indexOf(o.st) >= 0; }), by = function (kk) { return ok.filter(function (o) { return o.k === kk; }); };
    var g = sum(ok, function (o) { return o.amt; }), f = sum(ok, function (o) { return o.fee + o.vat; }), rf = sum(A.filter(function (o) { return o.st === 'rf'; }), function (o) { return o.amt; });
    var bank = sum(ok.filter(function (o) { return o.xf && xfBy(o.xf).st !== 'wait'; }), function (o) { return o.amt - o.fee - o.vat; }), net = R2(g - f);
    var X = XF.filter(function (x) { return x.at.slice(0, 7) === k; });
    var h = hero('calendar-blank', 'blue', 'كشف حساب بوابة الدفع', 'كشف ' + mn, pill(ok.length + ' عملية ناجحة', 'ok', 'check-circle') + (X.length ? '<span class="gx-mut">' + X.length + ' تحويلات</span>' : ''), 'المحصّل', SAR(g), 'info');
    h += '<div class="gx-bar">' + btn('تنزيل الكشف (CSV)', 'csv:mo:' + k, { pri: 1, g: 'download-simple' }) + '</div>';
    h += sec('sa' + k, 'receipt', 'saffron', 'الحساب', '', amTb([['دفعات العقود · ' + by('ctr').length, N(sum(by('ctr'), function (o) { return o.amt; }))], ['عمليات الشركاء · ' + by('par').length, N(sum(by('par'), function (o) { return o.amt; }))], ['خارج العقود · ' + by('out').length, N(sum(by('out'), function (o) { return o.amt; }))], ['رسوم Paymob مع الضريبة', '−' + N(f)], ['الصافي', N(net), 'is-sub'], ['المسترد هذا الشهر', rf ? '−' + N(rf) : '—'], ['وصل البنك', N(bank)], ['لم يصل بعد', N(R2(net - bank))]]), true);
    if (X.length) h += sec('sx' + k, 'bank', 'teal', 'التحويلات', '<em class="gx-cn">' + X.length + '</em>', '<div class="gx-chips">' + X.map(function (x) { return '<span class="gx-chip is-on">' + B(x.id) + ' · ' + N(x.net) + ' · ' + XS[x.st][0] + '</span>'; }).join('') + '</div>', false);
    [['ctr', 'users-three', 'blue', 'دفعات العقود'], ['par', 'handshake', 'violet', 'عمليات الشركاء'], ['out', 'tray', 'saffron', 'خارج العقود']].forEach(function (q) { var L = A.filter(function (o) { return o.k === q[0]; }); if (L.length) h += sec('so' + q[0] + k, q[1], q[2], q[3], '<em class="gx-cn">' + L.length + '</em>', '<div class="gx-xos">' + L.map(xoRow).join('') + '</div>', false); });
    return h;
  }

  /* ===== الطلبات ===== */
  function rqRow(r) { var W = RQW[r.who], S = RQS[r.st]; return card('go:rq:' + r.id, r.st === 'open' ? 'warn' : r.st === 'done' ? 'ok' : 'bad', r.kind === 'void' ? 'x-circle' : 'arrow-counter-clockwise', W[1], H(r.name), B(r.id) + ' · ' + W[0], pill(S[0], S[1]), RQK[r.kind] + ' · ' + B(r.ref), SAR(r.amt), I('calendar-blank', 14) + dD(r.at)); }

  function tabRq(pk) {
    var RQ0 = RQ.filter(function (r) { return rqPk(r) === pk; });
    var sub = '<div class="gx-segs is-3">' + [['open', 'بانتظار القرار', 'hourglass-medium', 'saffron'], ['done', 'نُفِّذت', 'check-circle', 'green'], ['rej', 'رُفضت', 'x-circle', 'red']].map(function (s) { var L2 = RQ0.filter(function (r) { return r.st === s[0]; }); return '<button type="button" class="gx-seg" aria-pressed="' + (ST.rq === s[0]) + '" data-a="rq:' + s[0] + '">' + T(s[2], s[3]) + '<span><small>' + s[1] + '</small><b>' + N(sum(L2, function (r) { return r.amt; })) + '</b></span><em>' + L2.length + '</em></button>'; }).join('') + '</div>';
    var D = [['who', 'مقدّم الطلب', ST.f.who, ['الكل', pk === 'par' ? 'شريك' : 'عميل', 'الفريق']], ['kind', 'النوع', ST.f.kind, ['الكل', 'استرداد', 'إلغاء العملية']], ['sort', 'الترتيب', ST.f.sort, ['الأقدم أولًا', 'الأحدث', 'الأعلى مبلغًا'], 'الأقدم أولًا']];
    var L = RQ0.filter(function (r) { return r.st === ST.rq && (!ST.f.who || RQW[r.who][0] === ST.f.who) && (!ST.f.kind || RQK[r.kind] === ST.f.kind) && qm(r, ['id', 'name', 'trx', 'ref']); });
    if (!ST.f.sort) L.sort(function (a, b) { return a.at > b.at ? 1 : -1; }); else L = sorter(L);
    return '<section class="gx-pn">' + sub + toolbar('ابحث برقم الطلب أو العملية أو الاسم…', D) + (L.length ? '<div class="gx-cards">' + L.map(rqRow).join('') + '</div>' : '<div class="gx-emp">' + T('check-circle', 'green') + '<b>لا طلبات هنا</b></div>') + '</section>';
  }
  function pageRq(r) {
    var o = opBy(r.op) || { id: '', trx: r.trx, k: 'ctr', m: 'unk', l4: '', ref: '' }, par = r.who === 'par', S = RQS[r.st];
    var h = hero(r.kind === 'void' ? 'x-circle' : 'arrow-counter-clockwise', RQW[r.who][1], 'طلب ' + RQK[r.kind] + ' · ' + RQW[r.who][0] + ' · قُدّم ' + dD(r.at), H(r.name), pill(S[0], S[1]), 'المطلوب', SAR(r.amt), r.st === 'open' ? 'warn' : r.st === 'done' ? 'ok' : 'bad');
    h += '<div class="gx-quote">' + I('chat-circle-dots', 16) + '<span><small>سبب الطلب كما كتبه</small><b>' + H(r.why) + '</b></span></div>';
    if (r.st === 'open') h += '<div class="gx-bar">' + (CAN.methods ? btn('اعتماد وتنفيذ في Paymob', 'm:cf:' + r.id, { pri: 1, g: 'check-circle' }) : '') + (CAN.links ? btn('رفض', 'm:rj:' + r.id, { dng: 1, g: 'x-circle' }) : '') + '</div>';
    else h += al(r.st === 'done' ? 'none' : 'bad', r.st === 'done' ? 'check-circle' : 'x-circle', r.st === 'done' ? 'green' : 'red', r.st === 'done' ? 'أُعيد المبلغ للبطاقة' : 'سبب الرفض', r.note ? H(r.note) : 'أُبلغ صاحب الطلب');
    h += links([o.id ? ['go:op:' + o.id, 'list-checks', 'العملية ' + B(o.trx)] : null]);
    if (r.failed && r.st === 'open') h += al('warn', 'warning', 'saffron', 'تعذّر التنفيذ في المرة السابقة', r.note ? H(r.note) : 'الطلب باقٍ مفتوحًا — أعد المحاولة');
    if (false) h += al('warn', 'warning', 'saffron', 'انتبه', 'المبلغ محجوز للمشاركة ' + o.prt + ' — الاعتماد يلغي المشاركة ثم يخصم من محفظته ويعيده لبطاقته. وإن أردت فأكمل.');
    if (r.st === 'open') h += sec('ef', 'receipt', 'saffron', 'أثر الاعتماد مفصّلًا', '', amTb([[r.kind === 'void' ? 'العملية' : 'يُعاد إلى', r.kind === 'void' ? 'تُلغى في Paymob' : MT[o.m] + ' •' + o.l4 + ' — ' + N(r.amt) + ' ر.س'], ['رسوم البوابة', 'تُلغى — لا تُحسب على المنصة ولا على الدافع'], [par ? 'محفظة الشريك' : 'أثره على العقد', par ? 'يُخصم منها ' + N(o.base) + ' ر.س' : 'الدفعة ' + o.inst + ' من ' + o.n + ' تعود مستحقة'], ['الإيصال', o.k === 'ctr' ? 'يُلغى ويصدر إشعار استرداد' : 'يصدر إشعار استرداد']]), true);
    return h;
  }

  /* ===== الفروقات ===== */
  function card(a, tn, g, c, title, sub, pl, mid, amt, foot) { return '<button type="button" class="gx-oc is-' + tn + '" data-a="' + a + '"><span class="gx-och">' + T(g, c) + '<span class="gx-rt"><b>' + title + '</b><small>' + sub + '</small></span>' + pl + '</span><span class="gx-ocb"><span class="gx-ocs">' + mid + '</span><span class="gx-ocm">' + amt + '</span></span>' + (foot ? '<span class="gx-ocf"><span>' + foot + '</span></span>' : '') + '</button>'; }
  function dfRow(d) { var k = DK[d.k] || DK.other, S = DST[d.st], o = opBy(d.op) || {}; return card('go:df:' + d.id, d.st === 'open' ? 'warn' : d.st === 'closed' ? 'ok' : 'info', k[0], k[1], d.t, 'العملية ' + B(d.trx) + ' · ' + k[2], pill(S[0], S[1]), 'الفرق' + (d.res ? ' · ' + H(d.res) : ''), SAR(d.diff), I('user', 14) + H(o.name || '—') + (d.xf ? ' · التحويل ' + B(d.xf) : '')); }

  function tabDf(pk) {
    var DF0 = DF.filter(function (d) { return dfPk(d) === pk; });
    var G = [['', 'الكل', 'list-checks', 'slate'], ['open', 'مفتوحة', 'warning', 'saffron'], ['sent', 'أُرسلت لـ Paymob', 'paper-plane-tilt', 'blue'], ['info', 'للمتابعة', 'info', 'violet'], ['closed', 'أُغلقت', 'check-circle', 'green']];
    G = G.filter(function (g) { return g[0] !== 'info' && (pk !== 'par' || g[0] !== 'sent'); });
    var seg = '<div class="gx-segs' + (G.length === 3 ? ' is-3' : '') + '">' + G.map(function (g) { var L = DF0.filter(function (d) { return !g[0] || d.st === g[0]; }); return '<button type="button" class="gx-seg" aria-pressed="' + ((ST.f.st || '') === g[0]) + '" data-a="dst:' + g[0] + '">' + T(g[2], g[3]) + '<span><small>' + g[1] + '</small><b>' + N(sum(L, function (d) { return Math.abs(d.diff); })) + '</b></span><em>' + L.length + '</em></button>'; }).join('') + '</div>';
    var D = pk === 'par' ? [['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأعلى مبلغًا'], 'الأحدث']] : [['k', 'النوع', ST.f.k, ['الكل', 'مطالبة على Paymob', 'استفسار', 'مبلغ لا يطابق']], ['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأعلى مبلغًا'], 'الأحدث']];
    var L = DF0.filter(function (d) { return (!ST.f.k || (DK[d.k] || DK.other)[2] === ST.f.k) && (!ST.f.st || d.st === ST.f.st) && qm(d, ['trx', 't', 'xf']); });
    return '<section class="gx-pn">' + seg + '<div class="gx-tbr">' + toolbar('ابحث برقم العملية أو التحويل…', D).replace('<div class="gx-bar', '<div class="gx-bar is-in') + (CAN.methods ? btn('تسجيل فرق', 'm:dfn:' + pk, { pri: 1, g: 'plus' }) : '') + '</div>' + (L.length ? '<div class="gx-cards">' + sorter(L, 'diff').map(dfRow).join('') + '</div>' : '<div class="gx-emp">' + T('check-circle', 'green') + '<b>لا فروقات هنا</b></div>') + '</section>';
  }
  function pageDf(d) {
    var k = DK[d.k] || DK.other, S = DST[d.st], o = opBy(d.op) || { id: '', trx: d.trx, name: '', m: 'unk' };
    var h = hero(k[0], k[1], k[2] + ' · ' + (d.manual ? 'سُجّل ' : 'رُصد ') + dD(d.at), H(d.t), pill(S[0], S[1]), 'الفرق', SAR(d.diff), d.st === 'open' ? 'warn' : d.st === 'closed' ? 'ok' : 'info');
    var lab = { claim: ['الرسوم المتفق عليها مع الضريبة', 'الرسوم في تقرير Paymob مع الضريبة'], q: ['أقرب سعر في الاتفاق مع الضريبة', 'الرسوم في تقرير Paymob مع الضريبة'], amt: ['المطلوب', 'المدفوع'], par: ['المحصّل من الشريك', 'رسوم Paymob الفعلية'], other: ['المتوقع', 'الفعلي'] }[d.k] || ['المتوقع', 'الفعلي'];
    h += sec('cmp', 'arrows-left-right', 'blue', 'المقارنة', '', '<div class="gx-cmp"><div><small>' + lab[0] + '</small>' + SAR(d.exp) + '</div>' + I('arrows-left-right', 20) + '<div><small>' + lab[1] + '</small>' + SAR(d.act) + '</div></div>'
      + (d.k === 'claim' ? '<p class="gx-mut gx-note">' + I('info', 14) + ' المتفق عليه مع Paymob: ' + (o.m === 'mada' || o.m === 'stc' ? 'مدى <bdi dir="ltr">1٪ + 1</bdi> ر.س' : 'البطاقات المحلية <bdi dir="ltr">2.7٪ + 1</bdi> ر.س · الدولية <bdi dir="ltr">3.7٪ + 1</bdi> ر.س') + ' — وما سجّله Paymob «مدى» يُحاسَب بسعر مدى.</p>' : d.k === 'q' ? '<p class="gx-mut gx-note">' + I('info', 14) + ' الرسوم لا تطابق أي سعر في الاتفاق، وPaymob لم يحدد نوع البطاقة — استفسار لا يُحسب مطالبة.</p>' : d.note ? '<p class="gx-mut gx-note">' + I('note-pencil', 14) + ' ' + H(d.note) + '</p>' : ''), true);
    h += links([o.id ? ['go:op:' + o.id, 'list-checks', 'العملية ' + B(d.trx) + (o.name ? ' · ' + H(o.name) : '')] : null, d.xf && xfBy(d.xf) ? ['go:xf:' + d.xf, 'bank', 'التحويل ' + B(d.xf)] : null]);
    var acts = (d.k === 'claim' || d.k === 'q') && CAN.methods ? (d.st === 'open' ? btn('تسجيل إرسالها إلى Paymob', 'm:claim:' + d.id, { pri: 1, g: 'paper-plane-tilt' }) : d.st === 'sent' ? pill('أُرسلت · بانتظار رد Paymob', 'info', 'hourglass-medium') : '') : '';
    h += d.st === 'closed' ? al('ok', 'check-circle', 'green', 'سُوّي الفرق', H(d.res || 'أُغلق') + (d.rnote ? ' — ' + H(d.rnote) : '') + (d.by ? ' · ' + H(d.by) : '')) + (d.att && d.uid ? '<button type="button" class="gx-file" data-a="dfdl:' + d.uid + '">' + I('paperclip', 20) + '<span><b>' + H(d.att.n || 'المرفق') + '</b><small>مرفق التسوية — اضغط للفتح</small></span></button>' : '') : CAN.methods ? '<div class="gx-bar">' + acts + btn('تسوية الفرق', 'm:dset:' + d.id, { gh: !!acts, pri: !acts, g: 'scales' }) + '</div>' : '';
    var lg = [d.manual ? ['note-pencil', 'سُجّل يدويًا', dD(d.at)] : ['upload-simple', 'رصده النظام من تقرير Paymob', dD(d.at)]];
    if (d.st === 'sent') lg.push(['paper-plane-tilt', 'أُرسلت لـ Paymob', ''], ['hourglass-medium', 'بانتظار الرد', '', 'is-wait']);
    else if (d.st === 'closed') { lg.push(['scales', 'سُوّي: ' + H(d.res || ''), (d.by ? H(d.by) + ' · ' : '') + (d.sat ? dD(d.sat) : '')]); if (d.att) lg.push(['paperclip', 'أُرفق: ' + H(d.att.n || ''), '']); }
    else lg.push(['hourglass-medium', 'لم يُسوَّ بعد', '', 'is-wait']);
    h += sec('tl', 'clock-counter-clockwise', 'navy', 'السجل', '', tl(lg), false);
    return h;
  }
  /* ===== الروابط ===== */
  function lkRow(l) { var S = LKS[l.st], par = l.who === 'par', tn = { open: 'info', paid: 'ok', stop: 'warn', exp: 'none', cnl: 'bad' }[l.st];
    return '<button type="button" class="gx-oc is-' + tn + '" data-a="go:lk:' + l.id + '">'
      + '<span class="gx-och">' + T(par ? (/شحن/.test(l.what) ? 'wallet' : 'handshake') : (/المتجر/.test(l.what) ? 'storefront' : /الدفع/.test(l.what) ? 'clipboard-text' : 'note-pencil'), par ? 'violet' : 'teal') + '<span class="gx-rt"><b>' + H(l.name) + '</b><small>' + B(l.id) + '</small></span>' + pill(S[0], S[1], S[2]) + '</span>'
      + '<span class="gx-ocb"><span class="gx-ocs">' + WH(l.what) + '</span><span class="gx-ocm">' + SAR(l.amt) + '</span></span>'
      + '<span class="gx-ocf"><span>' + I(l.st === 'open' ? 'hourglass-medium' : 'calendar-blank', 14) + (l.st === 'open' ? 'صالح حتى ' + dD(l.exp) : l.st === 'stop' ? H(l.why) : 'أُنشئ ' + dD(l.at)) + '</span></span></button>'; }

  function tabLk(pk) {
    var LK0 = LK.filter(function (l) { return (l.who === 'par') === (pk === 'par'); });
    var G = [['', 'الكل', 'list-checks', 'slate'], ['open', 'مفتوحة', 'clock', 'blue'], ['paid', 'مدفوعة', 'check-circle', 'green'], ['stop', 'متوقفة', 'lock-key', 'saffron'], ['end', 'منتهية وملغاة', 'x-circle', 'slate']];
    var inG = function (l, g) { return !g || (g === 'end' ? l.st === 'exp' || l.st === 'cnl' : l.st === g); };
    var seg = '<div class="gx-segs is-5">' + G.map(function (g) { var L = LK0.filter(function (l) { return inG(l, g[0]); }); return '<button type="button" class="gx-seg" aria-pressed="' + ((ST.f.st || '') === g[0]) + '" data-a="lst:' + g[0] + '">' + T(g[2], g[3]) + '<span><small>' + g[1] + '</small><b>' + N(sum(L, function (l) { return l.amt; })) + '</b></span><em>' + L.length + '</em></button>'; }).join('') + '</div>';
    var D = [['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأعلى مبلغًا'], 'الأحدث']];
    var L = LK0.filter(function (l) { return inG(l, ST.f.st) && qm(l, ['id', 'name', 'what']); });
    return '<section class="gx-pn">' + seg + toolbar('ابحث برقم الرابط أو الاسم…', D) + listed(sorter(L), lkRow) + '</section>';
  }
  var WH = function (t) { return H(t).replace(/((?:ORD|TR-QT|OPP|PL|DEP)-[\w-]+)/g, '<bdi dir="ltr">$1</bdi>'); };
  function pageLk(l) {
    var S = LKS[l.st], par = l.who === 'par', tn = { open: 'info', paid: 'ok', stop: 'warn', exp: 'none', cnl: 'bad' }[l.st];
    var h = hero(par ? 'handshake' : 'user', par ? 'violet' : 'blue', 'رابط دفع · ' + (par ? 'شريك' : 'عميل'), H(l.name), pill(S[0], S[1], S[2]) + (l.st === 'open' ? '<span class="gx-mut">صالح حتى ' + dD(l.exp) + '</span>' : ''), par ? 'يدفع الشريك' : 'المبلغ', SAR(l.amt), tn);
    var card = '<section class="gx-lcard"><div class="gx-lch">' + T(par ? (/شحن/.test(l.what) ? 'wallet' : 'handshake') : (/المتجر/.test(l.what) ? 'storefront' : /الدفعة/.test(l.what) ? 'clipboard-text' : 'note-pencil'), par ? 'violet' : 'teal') + '<span><small>مقابل</small><b>' + WH(l.what) + '</b></span></div>';
    if (l.st === 'open' && l.url) card += '<div class="gx-lurl"><code dir="ltr">' + H(l.url.replace(/^https?:\/\//, '')) + '</code></div>';
    else if (l.st === 'stop') card += '<div class="gx-lnote is-warn">' + I('lock-key', 16) + '<span>توقف تلقائيًا: ' + H(l.why) + ' — لم يُخصم شيء</span></div>';
    else if (l.st === 'exp') card += '<div class="gx-lnote">' + I('hourglass-medium', 16) + '<span>انتهى في ' + dD(l.exp) + ' دون دفع — أنشئ رابطًا جديدًا من «' + (par ? 'رابط دفع لشريك' : 'رابط دفع لعميل') + '»</span></div>';
    else if (l.st === 'paid') card += '<div class="gx-lnote is-ok">' + I('check-circle', 16) + '<span>دُفع' + (l.paid ? ' في ' + dD(l.paid) : '') + '</span></div>';
    else if (l.st === 'cnl') card += '<div class="gx-lnote is-bad">' + I('x-circle', 16) + '<span>أُلغي</span></div>';
    h += card + '</section>';
    if (par) { var sh = Number(l.meta && l.meta.shares) || 0;
      var lb = l.meta.base != null ? Number(l.meta.base) : l.amt, lf = Number(l.meta.fee) || 0, lv = Number(l.meta.vat) || 0;
      h += sec('la' + l.id, 'receipt', 'saffron', 'المبالغ مفصّلة', '', amTb((l.pk === 'opp' ? [['الفرصة', B(l.meta.opp_no || '')], ['قيمة الحصة', N(Number(l.meta.price) || (sh ? lb / sh : 0))], ['عدد الحصص', String(sh)]] : []).concat([['يُضاف لمحفظة الشريك', N(lb)]]).concat(lf ? [['رسوم البوابة على الشريك ' + (l.meta.pct || '') + '٪', N(lf)], ['ضريبة الرسوم', N(lv)]] : [['رسوم البوابة', 'لا رسوم على الشريك']]), ['يدفع الشريك', N(l.amt)])); }
    var at = function (g, c, t, s2, a) { return '<button type="button" class="gx-at" data-a="' + a + '">' + T(g, c) + '<span><b>' + t + '</b><small>' + s2 + '</small></span></button>'; };
    if (l.st === 'open' && CAN.links) h += '<div class="gx-ats is-3">' + (l.url ? at('copy', 'teal', 'نسخ الرابط', 'لإرساله يدويًا', 'lkcopy:' + l.uid) : '') + at('paper-plane-tilt', 'blue', 'إعادة الإرسال', 'بالقنوات نفسها', 'lksend:' + l.uid) + at('x-circle', 'red', 'إلغاء الرابط', 'لا يُفتح بعده', 'm:cnl:' + l.uid) + '</div>';
    h += links([l.op ? ['go:op:' + l.op, 'list-checks', 'العملية ' + B(opBy(l.op).trx)] : null]);
    h += sec('tl', 'clock-counter-clockwise', 'navy', 'السجل', '', tl([['link-simple', 'أُنشئ', dD(l.at) + ' ' + tT(l.at)]].concat(l.sent ? [['paper-plane-tilt', 'أُرسل للدافع', dD(l.sent)]] : []).concat(l.st === 'paid' ? [['check-circle', 'دُفع', l.paid ? dD(l.paid) : '']] : l.st === 'exp' ? [['hourglass-medium', 'انتهى دون دفع', dD(l.exp)]] : l.st === 'cnl' ? [['x-circle', 'أُلغي', '']] : [['hourglass-medium', 'صالح حتى ' + dD(l.exp), '', 'is-wait']])), false);
    return h;
  }





  /* ===== الاشتراكات ===== */
  function tabSub() {
    var sub = '';
    var set = (OV && OV.settings) || {}, on = ST.subs === 'cards' ? set.saved_cards : set.subscriptions;
    var off = on ? '' : al('none', 'pause', 'slate', ST.subs === 'cards' ? 'البطاقات المحفوظة موقوفة' : 'الاشتراكات (الخصم المتكرر) موقوفة', 'تُشغَّل من تبويب «الإعدادات» ← الخصم المتكرر');
    var L = ST.subs === 'plans' ? ((OV && OV.plans) || []) : ST.subs === 'subs' ? ((OV && OV.subs) || []) : ((OV && OV.cards) || []);
    var row = function (x) { var t = ST.subs === 'plans' ? [x.name, (x.active ? 'مفعّلة' : 'موقوفة') + ' · ' + (x.mode === 'live' ? 'حي' : 'اختبار'), x.amount] : ST.subs === 'subs' ? [(x.users && x.users.full_name) || '—', ((x.payment_plans && x.payment_plans.name) || '') + ' · ' + (x.state || ''), x.amount] : [(x.users && x.users.full_name) || '—', (x.masked_pan || '') + ' · ' + (x.card_subtype || '') + (x.disabled_at ? ' · معطّلة' : ''), null];
      return '<div class="gx-row is-none">' + T(ST.subs === 'cards' ? 'credit-card' : 'calendar-check', 'slate') + '<span class="gx-rt"><b>' + H(t[0]) + '</b><small>' + H(t[1]) + '</small></span>' + (t[2] != null ? '<span class="gx-ocm">' + SAR(t[2]) + '</span>' : '') + '</div>'; };
    return '<section class="gx-pn">' + sub + off + (L.length ? '<div class="gx-ls">' + L.map(row).join('') + '</div>' : '<div class="gx-emp">' + T(ST.subs === 'cards' ? 'credit-card' : 'calendar-check', 'slate') + '<b>لا ' + (ST.subs === 'plans' ? 'خطط' : ST.subs === 'subs' ? 'اشتراكات' : 'بطاقات محفوظة') + ' بعد</b></div>') + '</section>';
  }
  /* ===== الملفات ===== */
  /* ===== v2080: الملفات — ملفات العمليات · ملفات التحويلات · المرفقات، لكل قسم حالته وملخصه، ولكل ملف صفحة تفاصيل كاملة =====
     ما حدث للملف (رُفع ← قُرئ ← طُبّق أو فشل ← حُفظ) · ما طابق في المنصة · ما ليس فيها · ما تغيّر · الأعمدة المقروءة */
  var FK = { txns: ['file-text', 'blue', 'ملفات العمليات', 'تقرير العمليات'], xfers: ['bank', 'teal', 'ملفات التحويلات', 'تقرير التحويلات'], att: ['paperclip', 'violet', 'المرفقات', 'مرفق'] };
  var FS = { ok: ['طُبّق على المنصة', 'ok', 'check-circle'], fail: ['فشل التطبيق', 'bad', 'x-circle'], kept: ['محفوظ مرفقًا', 'info', 'paperclip'] };
  var flBy = function (id) { return FL.filter(function (f) { return f.id === id; })[0]; };
  var flMiss = function (f) { return f.k === 'txns' && f.st === 'ok' ? Number(f.ch.missing) || 0 : 0; };
  var flTone = function (f) { return f.st === 'fail' ? 'bad' : flMiss(f) ? 'warn' : f.st === 'kept' ? 'info' : 'ok'; };
  var flRowsW = function (f, n) { return cntL(n, f.k === 'xfers' ? ['تحويل واحد', 'تحويلان', 'تحويلات', 'تحويلًا'] : ['عملية واحدة', 'عمليتان', 'عمليات', 'عملية']); };
  var flPer = function (c) { return c.from ? (c.to && c.to !== c.from ? dS(c.from) + ' – ' + dD(c.to) : dD(c.from)) : ''; };
  /* مؤشرات البطاقة والصفحة — من سجل الملف نفسه */
  /* v2083: بطاقة الملف — سطر واحد يلخص ما حدث له، بلا مربعات مؤشرات */
  function flSum(f) {
    var c = f.ch || {};
    if (f.st === 'fail') return H(f.note || 'تعذّر تطبيق الملف');
    if (f.k === 'txns') return (f.matched != null ? f.matched + ' من ' + f.rows + ' في المنصة' : flRowsW(f, f.rows)) + (flMiss(f) ? ' · ' + flMiss(f) + ' ليست في المنصة' : '');
    if (f.k === 'xfers') return flRowsW(f, f.rows) + (c.fresh ? ' · ' + c.fresh + ' جديدة' : '') + (c.update ? ' · ' + c.update + ' حُدّثت' : '');
    return 'مرفق' + (f.size ? ' · ' + B(f.size) : '');
  }
  function flRow(f) {
    var K = FK[f.k], S = FS[f.st];
    return '<button type="button" class="gx-oc gx-flc is-' + flTone(f) + '" data-a="go:fl:' + f.id + '">'
      + '<span class="gx-och">' + T(K[0], K[1]) + '<span class="gx-rt"><b>' + B(f.n) + '</b><small>' + flSum(f) + '</small></span>' + pill(S[0], S[1], S[2]) + '</span>'
      + '<span class="gx-ocf"><span>' + I('calendar-blank', 14) + dD(f.at) + ' · ' + tT(f.at) + '</span><span class="gx-flb">' + I('user', 14) + H(f.by || '—') + '</span></span></button>';
  }
  function tabFl() {
    var v = ST.flv, L0 = FL.filter(function (f) { return f.k === v; });
    var sub = '';
    var G = v === 'txns' ? [['', 'كل الملفات', 'files', 'slate'], ['ok', 'طُبّقت كاملة', 'check-circle', 'green'], ['miss', 'فيها ما ليس في المنصة', 'question', 'saffron'], ['fail', 'فشلت', 'x-circle', 'red']]
      : v === 'xfers' ? [['', 'كل الملفات', 'files', 'slate'], ['ok', 'طُبّقت', 'check-circle', 'green'], ['fail', 'فشلت', 'x-circle', 'red']] : [];
    var inG = function (f, g) { return !g || (g === 'ok' ? f.st === 'ok' && !flMiss(f) : g === 'miss' ? !!flMiss(f) : f.st === g); };
    /* v2083: تصفية بشرائح صغيرة بدل المربعات */
    var seg = G.length && L0.length ? '<div class="gx-chips">' + G.map(function (g) { var L = L0.filter(function (f) { return inG(f, g[0]); });
      return '<button type="button" class="gx-chip' + ((ST.f.st || '') === g[0] ? ' is-on' : '') + '" data-a="fst:' + g[0] + '">' + g[1] + ' <b>' + L.length + '</b></button>'; }).join('') + '</div>' : '';
    var D = [['per', 'الفترة', ST.f.per, ['الكل', 'هذا الشهر', 'الشهر الماضي']], ['sort', 'الترتيب', ST.f.sort, ['الأحدث', 'الأقدم', 'الأكثر صفوفًا'], 'الأحدث']];
    var L = L0.filter(function (f) { if (!inG(f, ST.f.st)) return false; var m0 = String(f.at).slice(0, 7), now = new Date(), tm = now.toISOString().slice(0, 7), pm = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
      if (ST.f.per === 'هذا الشهر' && m0 !== tm) return false; if (ST.f.per === 'الشهر الماضي' && m0 !== pm) return false; return qm(f, ['n', 'by']); });
    var S = ST.f.sort === 'الأكثر صفوفًا' ? L.slice().sort(function (a, b) { return b.rows - a.rows; }) : sorter(L);
    var emp = !L0.length ? '<div class="gx-emp">' + T(FK[v][0], FK[v][1]) + '<b>لا ' + FK[v][2] + ' بعد</b><small>' + (v === 'att' ? 'ملفات PDF المرفوعة من زر «رفع تقرير Paymob» تُحفظ هنا' : 'ارفع ' + FK[v][3] + ' من زر «رفع تقرير Paymob» أعلاه — يُعاين ثم يُطبَّق ويُحفظ هنا') + '</small></div>' : '';
    return '<section class="gx-pn">' + sub + seg + (emp || toolbar('ابحث باسم الملف أو من رفعه…', D) + listed(S, flRow)) + '</section>';
  }
  /* ===== v2081: صفحة الملف — تبويبات: النتيجة · العمليات (أو التحويلات) · الأعمدة · السجل =====
     كل عمود في التقرير له مكانه: مفتاح ربط، أو بند يُقارن بالمنصة، أو يُحدِّث المنصة، أو يُضاف للعملية — وما لا يُستخدم يُذكر سببه */
  var CK = { txns: [['amt', 'المبلغ', 'coins', 'cmp', 'amount'], ['st', 'حالة الدفع', 'check-circle', 'cmp', 'status'], ['at', 'وقت الدفع', 'clock', 'cmp', 'date'], ['ord', 'رقم الطلب في Paymob', 'hash', 'cmp', 'order'], ['ref', 'مرجع الدفع', 'link-simple', 'cmp', 'mref'], ['ctr', 'العقد', 'clipboard-text', 'cmp', 'prod'],
      ['rcp', 'رقم الإيصال', 'receipt', 'cmp', 'receipt'], ['auth', 'رمز التفويض', 'key', 'cmp', 'auth'], ['msg', 'رد البنك', 'chat-circle-dots', 'cmp', 'msg'], ['rfd', 'المسترد', 'arrow-counter-clockwise', 'cmp', 'rfd'], ['s3d', 'التحقق <bdi dir="ltr">3-D Secure</bdi>', 'shield-check', 'cmp', 's3d'], ['cur', 'العملة', 'coins', 'cmp', 'cur'],
      ['sch', 'نوع البطاقة', 'credit-card', 'upd', 'scheme'], ['fee', 'الرسوم مع الضريبة', 'receipt', 'upd', 'fee'], ['xf', 'رقم التحويل', 'bank', 'upd', 'xfer'],
      ['paid', 'وقت التأكيد', 'timer', 'add', 'paid'], ['ctype', 'نوع الحساب', 'identification-card', 'add', 'ctype'], ['country', 'بلد البطاقة', 'globe-hemisphere-east', 'add', 'country'], ['mada', 'شبكة مدى', 'credit-card', 'add', 'mada'], ['batch', 'دفعة التسوية', 'stack', 'add', 'batch']],
    xfers: [['ops', 'عمليات التحويل', 'list-checks', 'cmp', 'tids'], ['net', 'الصافي', 'wallet', 'upd', 'net'], ['gross', 'الإجمالي', 'coins', 'upd', 'gross'], ['fee', 'الرسوم مع الضريبة', 'receipt', 'upd', 'fees'], ['tf', 'رسم التحويل', 'bank', 'upd', 'tfee'], ['at', 'تاريخ التحويل', 'calendar-blank', 'upd', 'date'], ['st', 'الحالة في Paymob', 'info', 'upd', 'status'], ['bk', 'الحساب البنكي', 'bank', 'upd', 'bank']] };
  var STN = { success: 'ناجحة', failed: 'فشلت', pending: 'معلّقة' }, SCN = { APPLE_PAY: 'Apple Pay', MADA: 'مدى', VISA: 'Visa', MASTERCARD: 'Mastercard', AMEX: 'Amex' }, CTN = { DEBIT: 'خصم مباشر (Debit)', CREDIT: 'ائتمانية (Credit)', PREPAID: 'مسبقة الدفع' }, CNN = { SA: 'السعودية', US: 'الولايات المتحدة', AE: 'الإمارات', KW: 'الكويت', BH: 'البحرين', QA: 'قطر', OM: 'عُمان', GB: 'بريطانيا', EG: 'مصر', JO: 'الأردن' };
  var fv = function (k, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '<span class="gx-mut">—</span>';
    if (k === 'ops') return '<span class="gx-tids">' + v.map(function (t) { return B(t); }).join('') + '</span>';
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
  /* ===== v2085: صفحة الملف — إحصائيات الملف فوق (بنفس بطاقات البوابة)، ثم تبويبات: العمليات · البنود · الملف =====
     البنود مجمّعة بمعناها (الدفع · المرجع والعقد · البطاقة · الرسوم والتحويل)؛ القيمة المطابقة تُكتب مرة واحدة، والمختلفة تُعرض بطرفيها */
  var SG = { txns: [['الدفع', 'coins', ['amt', 'st', 'at', 'paid', 'rfd', 'cur']], ['المرجع والعقد', 'link-simple', ['ord', 'ref', 'ctr', 'rcp', 'auth', 'msg']], ['البطاقة', 'credit-card', ['sch', 'ctype', 'country', 'mada', 's3d']], ['الرسوم والتحويل', 'bank', ['fee', 'xf', 'batch']]],
    xfers: [['المبالغ', 'coins', ['net', 'gross', 'fee', 'tf']], ['التحويل', 'bank', ['at', 'st', 'bk']], ['العمليات', 'list-checks', ['ops']]] };
  var RW = { ok: ['مطابق', 'ok', 'check-circle'], diff: ['مختلف', 'bad', 'x-circle'], upd: ['حُدّث من الملف', 'info', 'arrows-clockwise'], add: ['أُضيف للعملية', 'vi', 'plus'], na: ['ليس في الملف', 'none', 'minus'] };
  var GT = { cmp: 'يُقارن بالمنصة', upd: 'يُحدِّث المنصة', add: 'يُضاف للعملية' };
  var ck = function (f, k) { return (CK[f.k] || []).filter(function (x) { return x[0] === k; })[0]; };
  /* إحصائيات الملف — بنفس بطاقات رأس البوابة */
  function flStats(f, R) {
    var c = flD(f) || f.ch || {}, K1 = function (g, col, l, v, foot) { return '<div class="gx-k">' + T(g, col) + '<div class="gx-kt"><small>' + l + '</small><b>' + v + '</b></div><div class="gx-kf"><span class="gx-mut">' + foot + '</span></div></div>'; };
    if (f.k === 'txns') { var nd = R.filter(function (r) { return r.n.diff; }).length, ok = R.filter(function (r) { return r.b.st[0] === 'success'; });
      return '<section class="gx-ks">' + K1('file-text', 'blue', 'عمليات الملف', f.rows, c.from ? flPer(c) : '') + K1('check-circle', 'green', 'في المنصة ومطابقة', R.length ? R.length - nd : (f.matched != null ? f.matched : '—'), ok.length ? ok.length + ' ناجحة · ' + SAR(ok.reduce(function (s, r) { return s + (Number(r.b.amt[0]) || 0); }, 0)) : '')
        + K1('x-circle', 'red', 'فيها اختلاف', R.length ? nd : '—', 'بند يُقارن ولا يطابق') + K1('question', 'saffron', 'ليست في المنصة', c.missing != null ? c.missing : '—', 'رقمها غير موجود في المنصة') + '</section>'; }
    if (f.k === 'xfers') return '<section class="gx-ks">' + K1('bank', 'blue', 'تحويلات الملف', f.rows, c.from ? flPer(c) : '') + K1('wallet', 'green', 'صافي التحويلات', c.net != null ? SAR(c.net) : '—', c.gross != null ? 'الإجمالي ' + N(c.gross) : '')
      + K1('arrows-clockwise', 'teal', 'موجودة حُدّثت', c.update != null ? c.update : '—', c.fresh ? c.fresh + ' جديدة أُضيفت' : 'لا جديد') + K1('link-simple', 'violet', 'عمليات رُبطت بتحويلها', c.linked != null ? c.linked : '—', 'من قائمة عمليات كل تحويل') + '</section>';
    return '';
  }
  /* تبويب «العمليات» */
  function flOps(f, R) {
    var c = flD(f) || {}, mr = f.k === 'txns' ? (c.miss_rows || (c.miss || []).map(function (t) { return { id: String(t) }; })) : [], isX = f.k === 'xfers';
    if (!R.length && !mr.length) return '<div class="gx-emp">' + T('info', 'slate') + '<b>تفاصيل الصفوف غير محفوظة لهذا الملف</b></div>';
    var nd = R.filter(function (r) { return r.n.diff; }).length, v = ST.f.st || '';
    var G = [['', 'الكل', R.length + mr.length], ['ok', isX ? 'مطابقة' : 'في المنصة ومطابقة', R.length - nd], ['bad', 'فيها اختلاف', nd]].concat(mr.length ? [['miss', 'ليست في المنصة', mr.length]] : []);
    var h = '<div class="gx-ftop"><div class="gx-chips">' + G.map(function (g) { return '<button type="button" class="gx-chip' + (v === g[0] ? ' is-on' : '') + '" data-a="fst:' + g[0] + '">' + g[1] + ' <b>' + g[2] + '</b></button>'; }).join('') + '</div>'
      + '<label class="gx-q gx-fq">' + I('magnifying-glass', 16) + '<input type="search" data-q="1" value="' + H(ST.f.q) + '" placeholder="' + (isX ? 'رقم التحويل…' : 'رقم العملية أو الاسم أو العقد…') + '" aria-label="بحث"></label></div>';
    var L = v === 'miss' ? [] : R.filter(function (r) { return !v || (v === 'bad' ? r.n.diff : !r.n.diff); }), M = v === '' || v === 'miss' ? mr : [];
    if (ST.f.q) { var q = ST.f.q.toLowerCase(); L = L.filter(function (r) { var o = opBy(r.id); return r.id.indexOf(q) >= 0 || (o && (String(o.name).toLowerCase().indexOf(q) >= 0 || String(o.ref || '').toLowerCase().indexOf(q) >= 0)); }); M = M.filter(function (m) { return m.id.indexOf(q) >= 0 || String(m.name || '').toLowerCase().indexOf(q) >= 0; }); }
    L.sort(function (a, b) { return (b.n.diff ? 1 : 0) - (a.n.diff ? 1 : 0); });
    var all = M.map(function (m) { return { miss: m }; }).concat(L), p = Math.min(ST.page, Math.max(1, Math.ceil(all.length / ST.size))); ST.page = p;
    var rows = all.slice((p - 1) * ST.size, p * ST.size).map(function (r) { return r.miss ? flMissRow(r.miss) : flOpRow(f, r); }).join('');
    return h + '<div class="gx-ftb">' + (rows || '<div class="gx-emp">' + T('magnifying-glass', 'slate') + '<b>لا نتائج</b></div>') + '</div>' + (all.length > 10 ? pager(all.length) : '');
  }
  /* لوح تفاصيل صف: مجموعات بعناوين، والقيمة المطابقة مرة واحدة */
  function flPanel(kind, b, extra) {
    var G = SG[kind].map(function (g) {
      var L = g[2].map(function (k) { return [ck({ k: kind }, k), b[k]]; }).filter(function (x) { return x[0] && x[1] && x[1][2] !== 'na'; }); if (!L.length) return '';
      return '<div class="gx-dg"><b class="gx-dg-h">' + I(g[1], 14) + g[0] + '</b>' + L.map(function (x) { var k = x[0], v = x[1], R0 = RW[v[2]];
        var val = v[2] === 'diff' ? '<span class="gx-dv2"><span><small>Paymob</small>' + fv(k[0], v[0]) + '</span><span><small>المنصة</small>' + fv(k[0], v[1]) + '</span></span>'
          : v[2] === 'upd' ? fv(k[0], v[0]) + '<small class="gx-was">كان ' + fv(k[0], v[1]) + '</small>' : fv(k[0], v[0]);
        return '<div class="gx-dr is-' + v[2] + '"><span class="gx-dl">' + k[1] + '</span><span class="gx-dv">' + val + '</span><span class="gx-ds" title="' + R0[0] + '">' + I(R0[2], 14) + (v[2] === 'ok' ? '' : '<em>' + R0[0] + '</em>') + '</span></div>'; }).join('') + '</div>'; }).join('');
    return '<div class="gx-dp">' + G + (extra || '') + '</div>';
  }
  function flMissRow(m) {
    var on = !!ST.fo['m' + m.id], o = opBy(String(m.id));
    var t = m.name ? H(m.name) : m.msg ? H(m.msg) : 'العملية ' + B(m.id);
    var h = '<div class="gx-flo is-miss' + (on ? ' is-open' : '') + '"><button type="button" class="gx-flo-h" data-a="fo:m' + m.id + '" aria-expanded="' + on + '"><span class="gx-flo-t"><b>' + t + '</b><small>' + B(m.id) + (m.at ? ' · ' + dS(m.at) : '') + (m.st ? ' · ' + (STN[m.st] || m.st) : '') + '</small></span><span class="gx-flo-s is-warn">ليست في المنصة</span>' + (m.amt != null ? SAR(m.amt) : '') + I('caret-down', 14) + '</button>';
    if (on) {
      var kv2 = [['رقم العملية', B(m.id)], ['المبلغ', m.amt != null ? N(m.amt) : ''], ['الوقت', m.at ? dD(m.at) + ' · ' + tT(m.at) : ''], ['الحالة في Paymob', m.st ? STN[m.st] || H(m.st) : ''], ['الدافع', m.name ? H(m.name) : ''], ['رد Paymob', m.msg ? H(m.msg) : ''], ['مرجع الطلب', m.mref ? B(m.mref) : ''], ['رقم التحويل', m.xfer ? B(m.xfer) : '']].filter(function (x) { return x[1]; });
      h += '<div class="gx-dp is-one"><div class="gx-dg"><b class="gx-dg-h">' + I('file-text', 14) + 'كما في ملف Paymob</b>' + kv2.map(function (x) { return '<div class="gx-dr"><span class="gx-dl">' + x[0] + '</span><span class="gx-dv">' + x[1] + '</span><span></span></div>'; }).join('') + '</div>'
        + '<div class="gx-dn">' + I('info', 14) + '<span>' + (o ? 'حُفظت مع تحويلها في «خارج العقود» — لا تدخل العقود ولا الشركاء.' : 'رقمها غير موجود في عمليات المنصة، فلا تدخل العقود ولا الحسابات.') + '</span></div></div>';
    }
    return h + '</div>';
  }
  function flOpRow(f, r) {
    var on = !!ST.fo[r.id], isX = f.k === 'xfers', o = isX ? null : opBy(r.id), x = isX ? xfBy(r.id) : null;
    var t = isX ? 'التحويل ' + B(r.id) : o ? H(o.name) : 'العملية ' + B(r.id);
    var s = isX ? (x ? dD(x.at) + ' · ' + x.ops.length + ' عمليات' : '') : B(r.id) + (o && o.ref ? ' · ' + B(o.ref) : '') + (o ? ' · ' + dS(o.at) + ' · ' + STL[o.st][0] : '');
    var amt = isX ? r.b.net[0] : r.b.amt[0], st = r.n.diff ? ['مختلف في ' + r.n.diff, 'bad'] : ['مطابق', 'ok'];
    var h = '<div class="gx-flo' + (on ? ' is-open' : '') + '"><button type="button" class="gx-flo-h" data-a="fo:' + r.id + '" aria-expanded="' + on + '"><span class="gx-flo-t"><b>' + t + '</b><small>' + s + '</small></span><span class="gx-flo-s is-' + st[1] + '">' + st[0] + '</span>' + (amt != null ? SAR(amt) : '') + I('caret-down', 14) + '</button>';
    if (on) h += flPanel(f.k, r.b, isX && r.out.length ? '<div class="gx-dn is-warn">' + I('question', 14) + '<span>في التحويل عمليات ليست في المنصة: ' + r.out.map(function (q) { return B(q); }).join(' · ') + '</span></div>' : '');
    return h + '</div>';
  }
  /* تبويب «البنود»: مجموعات بمعناها، ولكل بند نتيجته على صفوف الملف بشريط واحد */
  function flItems(f, R) {
    var c = flD(f) || {};
    if (!R.length) return '<div class="gx-emp">' + T('info', 'slate') + '<b>المقارنة غير محفوظة لهذا الملف</b></div>';
    var tot = R.length;
    return (c.pre_lost ? '<div class="gx-dn">' + I('info', 14) + '<span>«المنصة» لهذا الملف هي قيمها الآن — رُفع قبل حفظ القيم السابقة.</span></div>' : '') + '<div class="gx-igrid">' + SG[f.k].map(function (g) {
      return '<section class="gx-ig"><header>' + T(g[1], 'navy') + '<b>' + g[0] + '</b></header>' + g[2].map(function (k0) { var k = ck(f, k0); if (!k) return '';
        var n = { ok: 0, diff: 0, upd: 0, add: 0, na: 0 }; R.forEach(function (r) { n[r.b[k0][2]]++; });
        var main = n.diff ? 'diff' : n.upd ? 'upd' : n.add ? 'add' : n.ok ? 'ok' : 'na', used = tot - n.na;
        return '<div class="gx-ii is-' + main + '"><span class="gx-ii-t"><b>' + k[1] + '</b><small>' + GT[k[3]] + '</small></span><span class="gx-ii-r"><span class="gx-ii-n">' + I(RW[main][2], 14) + '<b>' + (main === 'na' ? '—' : n[main]) + '</b><small>' + (main === 'na' ? 'ليس في الملف' : RW[main][0]) + '</small></span>'
          + '<span class="gx-ii-bar"><i class="is-' + main + '" style="width:' + (used ? n[main] / tot * 100 : 0).toFixed(1) + '%"></i></span>' + (n.na && main !== 'na' ? '<small class="gx-mut">' + n.na + ' ليس في الملف</small>' : '') + '</span></div>'; }).join('') + '</section>'; }).join('') + '</div>';
  }
  /* تبويب «الملف»: بطاقة الملف، ثم أعمدته مجمّعة بمعناها، وغير المستخدم مجمّع بسببه */
  function flFile(f) {
    var K = FK[f.k], cols = f.cols || [], M = CL[f.k] || {};
    /* بطاقة الملف: ما لا يظهر في الرأس والإحصائيات فقط — الصيغة والحجم والتطبيق والأعمدة، وزر التنزيل */
    var bits = [B(String(f.ext || '').toUpperCase()) + (f.size ? ' · ' + B(f.size) : ''), f.k === 'att' ? '' : f.st === 'fail' ? 'فشل التطبيق' : 'طُبّق ' + (f.ap ? dD(f.ap) + ' · ' + tT(f.ap) : 'مع الرفع'), cols.length ? cols.length + ' عمودًا مقروءًا' + (f.unused.length ? ' · ' + f.unused.length + ' لا تُستخدم' : '') : ''].filter(Boolean);
    var h = '<section class="gx-fcard"><div class="gx-fcard-h">' + T(K[0], K[1]) + '<span><b>الملف الأصلي</b><small>' + bits.join(' · ') + '</small></span>' + btn('تنزيل', 'fdl:' + f.id, { g: 'download-simple' }) + '</div></section>';
    if (f.k === 'att' || !cols.length) return h;
    var colOf = function (k) { return cols.filter(function (m) { return (M[k] || []).indexOf(m[0]) >= 0; }).map(function (m) { return m[1]; }); }, used = {};
    cols.forEach(function (m) { Object.keys(M).forEach(function (k) { if ((M[k] || []).indexOf(m[0]) >= 0) used[m[0]] = 1; }); });
    var map = function (it, H0) { return '<div class="gx-cm"><span class="gx-cm-c">' + (H0.length ? H0.map(function (x) { return '<code class="gx-colh">' + H(x) + '</code>'; }).join('') : '<span class="gx-mut">—</span>') + '</span>' + I('caret-left', 14) + '<span class="gx-cm-i">' + it + '</span></div>'; };
    h += '<div class="gx-igrid">' + [['مفتاح الربط', 'hash', ['key']]].concat(SG[f.k]).map(function (g) {
      return '<section class="gx-ig' + (g[2][0] === 'key' ? ' is-key' : '') + '"><header>' + T(g[1], g[2][0] === 'key' ? 'teal' : 'navy') + '<b>' + g[0] + '</b></header>' + g[2].map(function (k0) { var it = k0 === 'key' ? (f.k === 'txns' ? 'رقم العملية' : 'رقم التحويل') : (ck(f, k0) || [])[1]; return it ? map(it, colOf(k0)) : ''; }).join('') + '</section>'; }).join('');
    var aux = cols.filter(function (m) { return !used[m[0]]; });
    if (aux.length) h += '<section class="gx-ig"><header>' + T('info', 'slate') + '<b>معلومة مساعدة مع الصف</b></header>' + aux.map(function (m) { return map(H(m[0]), [m[1]]); }).join('') + '</section>';
    h += '</div>';
    if (f.unused.length) { var by = {}; f.unused.forEach(function (u) { var r0 = UR.filter(function (x) { return x[0].test(String(u)); })[0], why = r0 ? r0[1] : 'لا معلومة فيه تحتاجها المنصة'; (by[why] = by[why] || []).push(u); });
      h += sec('flu-' + f.id, 'minus', 'slate', 'أعمدة لا تُستخدم', '<em class="gx-cn">' + f.unused.length + '</em>', Object.keys(by).map(function (w) { return '<div class="gx-uw"><b>' + w + '</b><div class="gx-uw-c">' + by[w].map(function (u) { return '<code class="gx-colh">' + H(u) + '</code>'; }).join('') + '</div></div>'; }).join('')); }
    return h;
  }
  var UR = [[/^(is_?live|integration|api_?source|transaction_?source|trx_?source|terminal|created_?by|merchant_?staff|other_?endpoint|purchase_?ref|is_?standalone|is_?auth|is_?capture|is_?captured|captured_?amount|split_?description|extra_?description)/i, 'تقني داخلي في Paymob — لا يخص العملية في المنصة'],
    [/^(trx_?amount_?cents|converted_?gross|trx_?settlement_?curr|is_?refund|is_?refunded|is_?void|is_?voided|in_?transfer|error_?occured|error_?data|payment_?method|description|is_?international)$/i, 'مكرّر — معلومته في بند آخر (المبلغ أو العملة أو المسترد أو رقم التحويل أو رد البنك أو نوع البطاقة أو مرجع الدفع)'],
    [/^client_/i, 'بيانات الدافع — محفوظة في حساب العميل بالمنصة'],
    [/(install|discount|tip|loan|deliver|conversion|fx|tenure|down_?payment|financed|administrative|instant_?refund|card_?tier)/i, 'لخدمات Paymob لا نستخدمها (التقسيط والخصومات وغيرها) — فارغ في تقاريرنا']];
  /* أي أعمدة التقرير (بأسمائها في PXF_KL) تغذّي كل بند */
  var CL = { txns: { key: ['رقم العملية'], amt: ['المبلغ'], st: ['ناجحة', 'معلّقة', 'الحالة'], at: ['التاريخ'], ord: ['رقم الطلب في Paymob'], ref: ['مرجع الطلب'], ctr: ['مرجع الطلب', 'وصف المنتج'], rcp: ['رقم الإيصال'], auth: ['رمز التفويض'], msg: ['رد البنك'], rfd: ['المسترد'], s3d: ['التحقق 3-D Secure'], cur: ['العملة'],
      sch: ['نوع البطاقة'], fee: ['رسوم Paymob', 'الضريبة'], xf: ['رقم التحويل'], paid: ['وقت التأكيد'], ctype: ['نوع الحساب'], country: ['بلد البطاقة'], mada: ['شبكة مدى', 'بنك البطاقة'], batch: ['دفعة التسوية'] },
    xfers: { key: ['رقم التحويل'], ops: ['عمليات التحويل'], net: ['الصافي'], gross: ['الإجمالي'], fee: ['رسوم المعالجة', 'الضريبة'], tf: ['رسم التحويل'], at: ['التاريخ'], st: ['الحالة'], bk: ['الحساب البنكي'] } };
  function pageFl(f) {
    var K = FK[f.k], S = FS[f.st], c = f.ch || {}, per = flPer(c);
    if (f.k !== 'att' && f.st === 'ok') flLoad(f);
    var R = flRows(f), d = ST.fd[f.id], v = f.k === 'att' || f.st === 'fail' ? 'file' : ST.flt || 'ops';
    var h = hero(K[0], K[1], K[3] + (per ? ' · ' + per : ''), B(f.n), pill(S[0], S[1], S[2]) + '<span class="gx-mut">' + dD(f.at) + ' · ' + tT(f.at) + (f.by ? ' · ' + H(f.by) : '') + '</span>', '', '', flTone(f));
    h = h.replace('class="gx-hero', 'class="gx-hero is-file').replace('<div class="gx-hm"><small></small></div>', '');
    if (f.st === 'fail') h += al('bad', 'x-circle', 'red', c.done ? 'توقف التطبيق بعد أول ' + c.done + ' صفًا' : 'فشل تطبيق الملف — لم يتغيّر شيء في المنصة', H(f.note || 'تعذّر تطبيق الملف') + ' · ' + (c.done ? 'أعد رفعه ليكتمل — الصفوف المطبّقة لا تتكرر' : 'صحّح السبب ثم ارفعه من جديد'));
    else h += flStats(f, R);
    var TB = f.k === 'att' || f.st === 'fail' ? [] : [['ops', f.k === 'txns' ? 'العمليات' : 'التحويلات', 'list-checks'], ['it', 'البنود', 'check-circle'], ['file', 'الملف', 'file-text']];
    if (TB.length) h += '<div class="gx-pbar is-fltabs"><div class="gx-sub">' + TB.map(function (t) { return '<button type="button" aria-pressed="' + (v === t[0]) + '" data-a="flt:' + t[0] + '">' + I(t[2], 15) + t[1] + '</button>'; }).join('') + '</div></div>';
    if (d && d.st === 'ld' && v !== 'file') return h + '<div class="gx-emp">' + T('hourglass-medium', 'slate') + '<b>جارٍ التحميل…</b></div>';
    if (d && d.st === 'err' && v !== 'file') h += al('bad', 'warning', 'red', 'تعذّر تحميل تفاصيل الملف', H(d.err || ''));
    return h + '<section class="gx-pn gx-flp">' + (v === 'ops' ? flOps(f, R) : v === 'it' ? flItems(f, R) : flFile(f)) + '</section>';
  }
  function mdUp() {
    var U = window.__pxv.up(), d = U && U.dry, flow = function (g, c, t, s2, n) { return n ? '<div class="gx-fr">' + T(g, c) + '<span><b>' + t + '</b><small>' + s2 + '</small></span><em>' + n + '</em></div>' : ''; };
    var st = !U ? 1 : d || U.ext === 'pdf' ? 2 : 1;
    var body = '<div class="gx-stw"><ol class="gx-stp"><li class="' + (st > 1 ? 'is-ok' : 'is-now') + '"><i>' + (st > 1 ? '✓' : '1') + '</i>الملف</li><li class="' + (st === 2 ? 'is-now' : '') + '"><i>2</i>المعاينة</li><li><i>3</i>التطبيق</li></ol></div>';
    if (!U) body += '<label class="gx-file is-pick">' + T('upload-simple', 'blue') + '<span><b>اختر ملف التقرير أو أكثر</b><small>Excel (xlsx) أو CSV من لوحة Paymob بالعربي أو الإنجليزي — أو PDF مرفقًا · يمكن اختيار عدة ملفات معًا</small></span><input type="file" accept=".xlsx,.csv,.pdf,.xls" data-upf="1" multiple hidden></label>';
    else {
      body += '<div class="gx-file">' + T(U.ext === 'pdf' ? 'file-pdf' : 'file-text', U.ext === 'pdf' ? 'red' : 'blue') + '<span><b>' + B(U.name) + '</b><small>' + (U.P ? U.P.rows.length + ' صفًا · عُرف ' + U.P.cols.length + ' عمود' + (U.P.unused.length ? ' · ' + U.P.unused.length + ' لم يُستخدم' : '') : U.ext === 'pdf' ? 'مرفق يُحفظ كما هو' : '') + '</small></span><button type="button" class="gx-ib" data-a="upx" aria-label="اختيار ملف آخر">' + I('x', 16) + '</button></div>';
      if (ST.upn > 1) body += '<p class="gx-mut gx-note">' + I('file-text', 14) + ' الملف ' + ST.upi + ' من ' + ST.upn + (ST.upq && ST.upq.length ? ' · التالي: ' + H(ST.upq[0].name) : ' · الأخير') + '</p>';
      if (U.busy) body += '<p class="gx-mut gx-note">' + I('hourglass-medium', 14) + ' ' + H(U.busy) + '</p>';
      if (U.err) body += al('bad', 'x-circle', 'red', 'تعذّر', H(U.err));
      if (d) body += '<b class="gx-lb">المعاينة — لا يُكتب شيء قبل «تطبيق»</b>' + flow('check-circle', 'green', 'عمليات تطابق المنصة', 'تُحدَّث رسومها وبطاقتها وتحويلها', d.matched) + flow('credit-card', 'blue', 'نوع البطاقة', 'يتغيّر كما سجّله Paymob', d.scheme) + flow('receipt', 'saffron', 'الرسوم', 'تُكتب من التقرير', d.fee) + flow('bank', 'teal', 'التحويل', 'تُربط العملية بتحويلها', d.xfer) + flow('tray', 'violet', 'من خارج المنصة', 'تُحفظ في «خارج العقود»', d.ext) + flow('question', 'red', 'غير موجودة في المنصة', 'تبقى للمراجعة', d.missing);
    }
    return modal('upload-simple', 'blue', 'رفع تقرير Paymob', 'Excel أو CSV من لوحة Paymob — لا يُطبَّق شيء قبل المعاينة', body,
      btn(U && U.busy ? 'جارٍ…' : 'تطبيق', 'upgo', { pri: 1, g: 'check', dis: !U || !!U.busy || !!U.err || (!d && U.ext !== 'pdf') }) + btn('إلغاء', 'upcl', { gh: 1 }));
  }
  /* ===== الإعدادات ===== */


  var SETG = [];
  function setg() {
    var st = (OV && OV.settings) || {}, M = (OV && OV.methods) || [], on = function (k) { return st[k] ? 'on' : 'off'; };
    SETG = [
      { id: 'ctr', g: 'users-three', c: 'blue', t: 'العقود (العملاء)', d: 'السداد الإلكتروني · روابط الدفع · إرسال الرابط', items: [
        ['السداد', 'السداد الإلكتروني', 'زر «ادفع» لدفعات العقود في حساب العميل', on('client_pay'), 'sw', 's:client_pay'], ['السداد', 'روابط الدفع', 'إنشاء روابط دفع للعملاء ومبالغ بلا عقد', on('pay_links'), 'sw', 's:pay_links'],
        ['الإرسال', 'إرسال الرابط بالبريد', 'يصل الدافع بريد فيه الرابط', on('link_email'), 'sw', 's:link_email']] },
      { id: 'ops', g: 'scales', c: 'saffron', t: 'العمليات', d: 'الاسترداد · الإلغاء · الاستعلام · التحصيل اللاحق', items: [
        ['العمليات', 'الاسترداد', 'كامل المبلغ — والرسوم تُلغى مع العملية', on('refunds'), 'sw', 's:refunds'], ['العمليات', 'الإلغاء', 'قبل التسوية في اليوم نفسه', on('voids'), 'sw', 's:voids'],
        ['العمليات', 'الاستعلام', 'سؤال Paymob عن حالة العملية', on('inquiry'), 'sw', 's:inquiry'], ['العمليات', 'التحصيل اللاحق', 'للعمليات المحجوزة قبل التحصيل', on('capture'), 'sw', 's:capture']] },
      { id: 'mt', g: 'credit-card', c: 'teal', t: 'وسائل الدفع', d: 'أرقام الربط في Paymob · الوضع الحي والاختبار', items: M.map(function (m) { return [m.mode === 'live' ? 'الوضع الحي' : 'الاختبار', m.label, 'رقم الربط ' + m.integration_id, m.enabled ? 'on' : 'off', 'sw', 'm:' + m.id]; }) },
      { id: 'par', g: 'handshake', c: 'violet', t: 'الشركاء', d: 'شحن المحفظة · الدفع في الفرصة · الرسوم · الاسترداد', items: [
        ['الخدمات', 'شحن المحفظة عبر البوابة', 'خيار «بوابة الدفع» في «إيداع رصيد» — عمليته DPG وتُضاف للمحفظة فورًا', on('par_wallet'), 'sw', 's:par_wallet'], ['الخدمات', 'الدفع في الفرصة عبر البوابة', 'خيار «بوابة الدفع» في الانضمام — يُضاف للمحفظة ثم يُحجز للمشاركة', on('par_opp'), 'sw', 's:par_opp'], ['الخدمات', 'روابط الشركاء', 'رابط يُرسل للشريك لشحن محفظته أو الدفع في فرصة — يتوقف تلقائيًا إن أُغلقت الفرصة أو اكتملت', on('par_links'), 'sw', 's:par_links'],
        ['الرسوم', 'رسوم البوابة على الشريك', (OV && OV.par_fee ? OV.par_fee.pct : 0) + '٪ وضريبتها — تشغيل وإيقاف يدوي، ومع كل رابط تختار تفعيلها أو لا', on('par_fee'), 'sw', 's:par_fee'], ['الاسترداد', 'الرسوم عند الاسترداد', 'تُلغى ويُعاد المبلغ كاملًا (RPG) — لا تُحسب على المنصة ولا على الدافع', 'on', 'ro']] },
      { id: 'rec', g: 'calendar-check', c: 'slate', t: 'الخصم المتكرر', d: 'البطاقات المحفوظة · الاشتراكات', items: [
        ['الخدمة', 'البطاقات المحفوظة', 'يحفظ الدافع بطاقته في صفحة Paymob', on('saved_cards'), 'sw', 's:saved_cards'], ['الخدمة', 'الاشتراكات', 'تحتاج مفتاح API ووسيلة MOTO', on('subscriptions'), 'sw', 's:subscriptions']] }];
  }
  var SS = { on: ['مفعّل', 'ok'], off: ['موقوف', 'none'], note: ['يحتاج ملاحظة', 'warn'] };
  function setStats(L) { return { all: L.length, on: L.filter(function (x) { return x[3] === 'on'; }).length, off: L.filter(function (x) { return x[3] === 'off'; }).length, note: L.filter(function (x) { return x[3] === 'note'; }).length }; }
  function setKs(c) { var K = function (g, col, l, v) { return '<div class="gx-k gx-ksm">' + T(g, col) + '<div class="gx-kt"><small>' + l + '</small><b>' + v + '</b></div></div>'; };
    return '<section class="gx-ks">' + K('squares-four', 'blue', 'الإجمالي', c.all) + K('check-circle', 'green', 'مفعّل', c.on) + K('pause', 'slate', 'موقوف', c.off) + K('warning', 'saffron', 'يحتاج ملاحظة', c.note) + '</section>'; }
  function setBar(c, ph) { var F = ST.sf || 'all';
    return '<div class="gx-sbar"><label class="gx-q">' + I('magnifying-glass', 18) + '<input type="search" placeholder="' + ph + '" value="' + H(ST.f.q) + '" data-q="1"></label><div class="gx-chips">' + [['all', 'الكل', c.all], ['on', 'مفعّل', c.on], ['off', 'موقوف', c.off], ['note', 'يحتاج ملاحظة', c.note]].map(function (x) { return '<button type="button" class="gx-chip' + (F === x[0] ? ' is-on' : '') + '" data-a="sf:' + x[0] + '"><i class="gx-cnt">' + x[2] + '</i>' + x[1] + '</button>'; }).join('') + '</div></div>'; }
  function tabSet() {
    setg(); var all = [], q = ST.f.q, F = ST.sf || 'all'; SETG.forEach(function (g) { all = all.concat(g.items); });
    var G = SETG.filter(function (g) { var c = setStats(g.items); return (!q || (g.t + g.d + g.items.map(function (x) { return x[1] + x[2]; }).join('')).indexOf(q) >= 0) && (F === 'all' || c[F] > 0); });
    return '<section class="gx-pn"><div class="gx-sh0">' + T('gear-six', 'teal') + '<span><b>إعدادات بوابة الدفع</b><small>كل ما يخص بوابة الدفع — ' + SETG.length + ' مجموعات · ' + all.length + ' عنصرًا</small></span></div>' + setKs(setStats(all)) + setBar(setStats(all), 'ابحث في الإعدادات وعناصرها')
      + '<div class="gx-sgs">' + G.map(function (g) { var c = setStats(g.items);
        return '<button type="button" class="gx-sgc' + (c.note ? ' is-note' : '') + '" data-a="go:sg:' + g.id + '"><span class="gx-sgh">' + T(g.g, g.c) + '<em><b>' + c.all + '</b><small>عنصر</small></em></span><b class="gx-sgt">' + g.t + '</b><small class="gx-sgd">' + g.d + '</small><span class="gx-sgp">' + (c.on ? pill(c.on + ' مفعّل', 'ok') : '') + (c.note ? pill(c.note + ' ملاحظة', 'warn') : '') + (c.off ? pill(c.off + ' موقوف', 'none') : '') + '</span><span class="gx-sgf">عرض وتعديل' + I('caret-left', 14) + '</span></button>'; }).join('') + '</div></section>';
  }
  function pageSg(id) {
    setg(); var g = SETG.filter(function (x) { return x.id === id; })[0], c = setStats(g.items), q = ST.f.q, F = ST.sf || 'all';
    var L = g.items.map(function (x, i) { return [x, i]; }).filter(function (p2) { var x = p2[0]; return (!q || (x[1] + x[2]).indexOf(q) >= 0) && (F === 'all' || x[3] === F); });
    var secs = {}, order = []; L.forEach(function (p2) { var k = p2[0][0]; if (!secs[k]) { secs[k] = []; order.push(k); } secs[k].push(p2); });
    var h = '<section class="gx-pn"><div class="gx-sh0">' + T(g.g, g.c) + '<span><b>' + g.t + '</b><small>' + g.d + '</small></span></div>' + setKs(c) + setBar(c, 'ابحث في «' + g.t + '»');
    h += order.length ? order.map(function (k) { return '<div class="gx-sgs-h"><b>' + k + '</b><em>' + secs[k].length + '</em><i></i></div><div class="gx-sis">' + secs[k].map(function (p2) { var x = p2[0], S0 = SS[x[3]];
      return '<button type="button" class="gx-si is-' + x[3] + '" data-a="m:se:' + id + ':' + p2[1] + '"><span class="gx-sih">' + T(g.g, 'navy') + pill(S0[0], S0[1]) + '</span><b>' + x[1] + '</b><small>' + H(x[2]) + '</small><span class="gx-sgf">تعديل' + I('caret-left', 14) + '</span></button>'; }).join('') + '</div>'; }).join('') : '<div class="gx-emp">' + T('magnifying-glass', 'slate') + '<b>لا عناصر</b><small>غيّر البحث أو التصفية</small></div>';
    return h + '</section>';
  }
  function mdSe(arg) {
    setg(); var a = arg.split(':'), g = SETG.filter(function (x) { return x.id === a[0]; })[0], x = g.items[+a[1]], on = ST.seOn == null ? x[3] !== 'off' : ST.seOn, ro = x[4] === 'ro' || !CAN.methods;
    return modal(g.g, g.c, x[1], g.t + ' · ' + x[0], (ro ? '<div class="gx-am"><div><span>الحالة</span><b>' + (x[3] === 'off' ? 'موقوف' : 'مفعّل') + '</b></div><div><span>الإعداد</span><b>' + H(x[2]) + '</b></div></div>' + (x[4] === 'ro' ? '<p class="gx-mut gx-note">' + I('info', 14) + ' يُضبط هنا عند تفعيل دفع الشركاء عبر البوابة.</p>' : '<p class="gx-mut gx-note">' + I('lock-key', 14) + ' التعديل لمن يملك صلاحية إعدادات النظام.</p>')
      : '<div class="gx-tg"><span><b>الحالة</b><small>' + (on ? 'مفعّل' : 'موقوف') + '</small></span><button type="button" class="gx-sw' + (on ? ' is-on' : '') + '" role="switch" aria-checked="' + on + '" data-a="seon"><i></i></button></div><div class="gx-am"><div><span>الإعداد</span><b>' + H(x[2]) + '</b></div></div>'
        + (x[5] === 's:par_fee' ? '<label class="gx-fld"><small>نسبة رسوم البوابة على الشريك (٪) — وتُضاف ضريبتها 15٪</small><input class="gx-inp" data-pfp="1" inputmode="decimal" dir="ltr" value="' + H(String(OV && OV.par_fee ? OV.par_fee.pct : '')) + '" placeholder="2.3"></label>' : '')
        + (!on && x[3] !== 'off' ? al('warn', 'warning', 'saffron', 'انتبه', 'إيقافه يُخفي الخدمة عمّن يستخدمها الآن. وإن أردت فأكمل.') : '')),
      ro ? btn('إغلاق', 'close', { gh: 1 }) : btn('حفظ', 'seok:' + arg, { pri: 1, g: 'check' }) + btn('تراجع', 'close', { gh: 1 }));
  }

  /* ===== النوافذ والتنبيهات ===== */
  /* v2036 (stf_778): رابط دفع لشريك — من بيانات المنصة (الشركاء والفرص المفتوحة لهم)، رقم الرابط PL ورقم الدفع DPG */
  var PLD = { people: [], opps: [], on: true, q: null, busy: false, fee: { on: false, pct: 0 } };
  function plCalc(base, on) { var pct = PLD.fee.pct || 0, f = on && pct > 0 ? R2(base * pct / 100) : 0, v = R2(f * 0.15); return { base: R2(base), fee: f, vat: v, tot: R2(base + f + v), pct: pct, on: on && pct > 0 }; }
  function plRe(w) { if (!w) return; var e = document.querySelector('[data-plq]'); if (e) { e.focus(); try { e.setSelectionRange(e.value.length, e.value.length); } catch (er) { void er; } } }
  function plFetch(q, uid) { var ae = document.activeElement, w = !!(ae && ae.getAttribute && ae.getAttribute('data-plq')); PLD.busy = true; paint(); plRe(w);
    return api('GET', '/admin/api/pay/par-pick?' + (uid ? 'user=' + encodeURIComponent(uid) : 'q=' + encodeURIComponent(q || ''))).then(function (j) {
      PLD.busy = false; PLD.on = !!j.on; if (j.fee) PLD.fee = j.fee; if (uid) { PLD.opps = j.opps || []; var me = (j.people || [])[0]; if (me && ST.pl) ST.pl.p = me; } else { PLD.people = j.people || []; PLD.q = q || ''; } paint(); plRe(w);
    }).catch(function (e) { PLD.busy = false; ST.toast = ['bad', e.message]; paint(); }); }
  function mdPl() {
    var s = ST.pl || {}, P = s.p || {}, O = PLD.opps.filter(function (o) { return o.id === s.opp; })[0];
    var steps = ['الشريك', 'مقابل ماذا', 'المبلغ والمدة', 'الإرسال'];
    var stp = '<ol class="gx-stp">' + steps.map(function (t, j) { var n = j + 1; return '<li class="' + (s.step > n ? 'is-ok' : s.step === n ? 'is-now' : '') + '"><i>' + (s.step > n ? '✓' : n) + '</i>' + t + '</li>'; }).join('') + '</ol>';
    var amt = s.kind === 'opp' ? (O ? R2(O.price * (Number(s.sh) || 0)) : 0) : R2(Number(s.amt) || 0), FE = plCalc(amt, s.fee == null ? !!PLD.fee.on : s.fee);
    var who = '<div class="gx-who">' + T('user', 'violet') + '<span><b>' + H(P.name || '') + '</b><small>' + B(P.no || '') + '</small></span><button type="button" class="gx-lnk" data-a="pl:step:1">تغيير</button></div>';
    var what = s.kind === 'opp' ? 'مشاركة في ' + (O ? O.no : '') + ' · ' + (s.sh || 0) + ((+s.sh) === 1 ? ' حصة' : ' حصص') : 'شحن المحفظة';
    var body = '', foot = '', ok = true;
    if (s.res) {
      var R0 = s.res, SD = R0.send;
      body = al('ok', 'check-circle', 'green', 'أُنشئ الرابط ' + B(R0.ref_no), 'رقم عملية الدفع DPG يُعطى عند فتح الدفع، ويُضاف المبلغ لمحفظة الشريك فور نجاحه')
        + '<div class="gx-lurl"><code dir="ltr">' + H(String(R0.url || '').replace(/^https?:\/\//, '')) + '</code></div>'
        + amTb([['الشريك', H(P.name || '')], ['مقابل', WH(R0.description || what)], ['ينتهي', dD(R0.expires_at) + ' ' + tT(R0.expires_at)]], ['المبلغ', N(R0.amount)])
        + (SD ? (SD.ok ? al('ok', 'paper-plane-tilt', 'blue', 'أُرسل للشريك', Object.keys(SD.results || {}).filter(function (k) { return SD.results[k].ok; }).map(function (k) { return { email: 'البريد', whatsapp: 'واتساب', push: 'إشعار الجوال', inbox: 'مركز الإشعارات' }[k] || k; }).join(' · ')) : al('warn', 'warning', 'saffron', 'لم يُرسل', H(SD.message || 'لم يصل عبر أي قناة — انسخ الرابط وأرسله بنفسك'))) : '');
      foot = btn('نسخ الرابط', 'pl:copy', { pri: 1, g: 'copy' }) + btn('إغلاق', 'pl:done', { gh: 1 });
      return panel('link-simple', 'violet', 'رابط دفع لشريك', 'أُنشئ الرابط', body, foot, 'is-wide');
    }
    if (!PLD.on) body += al('warn', 'pause', 'slate', 'روابط الشركاء موقوفة', 'شغّلها من تبويب «الإعدادات» ← الشركاء قبل الإنشاء');
    if (s.step === 1) {
      body += '<label class="gx-q gx-qb">' + I('magnifying-glass', 18) + '<input type="search" placeholder="ابحث بالاسم أو رقم الحساب أو الجوال" value="' + H(s.q || '') + '" data-plq="1"></label><b class="gx-lb">' + (s.q ? 'النتائج' : 'الشركاء') + (PLD.busy ? ' …' : '') + '</b>'
        + '<div class="gx-ppl">' + (PLD.people.length ? PLD.people.map(function (x) { return '<button type="button" class="gx-opt' + (s.who === x.id ? ' is-on' : '') + '" data-a="pl:who:' + x.id + '">' + T('user', 'violet') + '<span><b>' + H(x.name) + '</b><small>' + B(x.no) + (x.ph ? ' · ' + B(x.ph) : '') + (x.wal != null ? ' · رصيده ' + N(x.wal) + ' ر.س' : '') + '</small></span><i>' + I('check', 14) + '</i></button>'; }).join('') : '<div class="gx-emp">' + T('user', 'slate') + '<b>' + (PLD.busy ? 'جارٍ البحث…' : 'لا نتائج') + '</b></div>') + '</div>';
      ok = !!s.who;
    } else if (s.step === 2) {
      body += who;
      var opt = function (k, g, c, t, sub, dis) { return '<button type="button" class="gx-opt' + (s.kind === k ? ' is-on' : '') + '" data-a="pl:kind:' + k + '"' + (dis ? ' disabled' : '') + '>' + T(g, c) + '<span><b>' + t + '</b><small>' + sub + '</small></span><i>' + I('check', 14) + '</i></button>'; };
      body += opt('opp', 'handshake', 'violet', 'مشاركة في فرصة', PLD.opps.length ? (PLD.opps.length === 1 ? 'فرصة واحدة مفتوحة له' : PLD.opps.length === 2 ? 'فرصتان مفتوحتان له' : PLD.opps.length + ' فرص مفتوحة له') + ' — تختار الفرصة وعدد الحصص' : PLD.busy ? 'جارٍ جلب الفرص…' : 'لا فرص مفتوحة له الآن', !PLD.opps.length)
        + opt('wal', 'wallet', 'green', 'شحن المحفظة', 'رصيد المحفظة الآن ' + (P.wal != null ? N(P.wal) + ' ر.س' : '—'));
      if (s.kind === 'opp') { body += '<div class="gx-sub2"><b class="gx-lb">الفرصة</b><div class="gx-ins">' + PLD.opps.map(function (o) { var on = s.opp === o.id; return '<button type="button" class="gx-in1' + (on ? ' is-on' : '') + '" data-a="pl:opp:' + o.id + '"><span class="gx-ck' + (on ? ' is-on' : '') + '">' + I('check', 14) + '</span><span><b>' + B(o.no) + ' · ' + H(o.title) + '</b><small>سعر الحصة ' + N(o.price) + ' ر.س · المتاح ' + o.left + (o.left === 1 ? ' حصة' : ' حصص') + (o.max ? ' · حدّه ' + o.max + ' · المتبقي له ' + (o.room || 0) : '') + (o.pending ? ' · له طلب معلّق' : '') + '</small></span></button>'; }).join('') + '</div>';
        if (O) body += '<label class="gx-fld"><small>عدد الحصص' + (O.min ? ' · الأقل ' + O.min : '') + (O.room != null ? ' · المتبقي له ' + O.room : '') + '</small><input class="gx-inp" data-plf="sh" inputmode="numeric" dir="ltr" value="' + H(s.sh || '') + '" placeholder="1"></label>';
        body += '</div>';
        var cap0 = O ? (O.room != null ? Math.min(O.left, O.room) : O.left) : 0;
        ok = !!O && !O.pending && (+s.sh) >= 1 && (+s.sh) <= cap0 && (!O.min || (+s.sh) >= O.min);
        if (O && O.pending) body += al('bad', 'x-circle', 'red', 'لا يمكن إنشاء الرابط', 'للشريك طلب انضمام معلّق في هذه الفرصة — يُنتظر قراره قبل أي دفع جديد فيها.');
        else if (O && O.room != null && (+s.sh) > O.room) body += al('bad', 'x-circle', 'red', 'تجاوز المحدد له', 'المحدد للشريك في هذه الفرصة ' + O.max + ' حصص (' + N(O.max * O.price) + ' ر.س)' + (O.mine ? ' — شارك بـ' + O.mine + (O.mine === 1 ? ' حصة' : ' حصص') : '') + '، والمتبقي له ' + O.room + '.');
        else if (O && (+s.sh) > O.left) body += al('warn', 'warning', 'saffron', 'انتبه', 'المتاح في الفرصة ' + O.left + ' فقط');
      } else if (s.kind === 'wal') { body += '<div class="gx-sub2"><label class="gx-fld"><small>مبلغ الشحن (ر.س) · من 10 إلى 200,000</small><input class="gx-inp" data-plf="amt" inputmode="decimal" dir="ltr" value="' + H(s.amt || '') + '" placeholder="0.00"></label></div>'; ok = amt >= 10 && amt <= 200000; }
      else ok = false;
    } else if (s.step === 3) {
      body += '<div class="gx-who">' + T('user', 'violet') + '<span><b>' + H(P.name || '') + '</b><small>' + WH(what) + '</small></span><button type="button" class="gx-lnk" data-a="pl:step:2">تغيير</button></div>'
        + '<div class="gx-tg"><span><b>رسوم البوابة على الشريك</b><small>' + (PLD.fee.pct ? PLD.fee.pct + '٪ وضريبتها 15٪ — ' + (FE.on ? 'يدفعها الشريك فوق المبلغ' : 'لا رسوم — تتحملها المنصة') : 'لم تُضبط نسبة في الإعدادات') + '</small></span><button type="button" class="gx-sw' + (FE.on ? ' is-on' : '') + '" role="switch" aria-checked="' + FE.on + '" data-a="pl:fee"' + (PLD.fee.pct ? '' : ' disabled') + '><i></i></button></div>'
        + amTb((s.kind === 'opp' && O ? [['قيمة الحصة', N(O.price)], ['عدد الحصص', String(s.sh)], ['قيمة الحصص', N(amt)]] : [['يُضاف لمحفظته', N(amt)]]).concat(FE.on ? [['رسوم البوابة ' + FE.pct + '٪', N(FE.fee)], ['ضريبة الرسوم', N(FE.vat)]] : [['رسوم البوابة', 'لا رسوم على الشريك']]), ['يدفع الشريك', N(FE.tot)])
        + '<label class="gx-fld"><small>صلاحية الرابط</small><div class="gx-chips">' + [[24, '24 ساعة'], [72, '72 ساعة'], [168, '7 أيام']].map(function (d) { return '<button type="button" class="gx-chip' + ((s.hrs || 72) === d[0] ? ' is-on' : '') + '" data-a="pl:hrs:' + d[0] + '">' + d[1] + '</button>'; }).join('') + '</div></label>'
        + (s.kind === 'opp' ? '<p class="gx-mut gx-note">' + I('lock-key', 14) + ' يتوقف الرابط تلقائيًا إن أُغلقت الفرصة أو اكتملت قبل الدفع، ولا يُخصم شيء.</p>' : '');
      var dup = LK.filter(function (l) { return l.who === 'par' && l.st === 'open' && l.uidP === s.who && (s.kind === 'opp' ? l.meta && l.meta.opp === s.opp : l.pk === 'wal'); })[0];
      if (dup) body += al('warn', 'warning', 'saffron', 'انتبه', 'لهذا الشريك رابط مفتوح ' + B(dup.id) + ' للغرض نفسه. وإن أردت فأكمل.');
    } else {
      body += amTb([['الشريك', H(P.name || '')], ['مقابل', WH(what)], ['يُضاف لمحفظته', N(amt)], ['رسوم البوابة', FE.on ? N(FE.fee + FE.vat) + ' (مع الضريبة)' : 'لا رسوم'], ['ينتهي بعد', { 24: '24 ساعة', 72: '72 ساعة', 168: '7 أيام' }[s.hrs || 72]]], ['يدفع الشريك', N(FE.tot)])
        + '<div class="gx-tpl">' + I('file-text', 16) + '<span><b>الرسالة من قالب «رابط دفع» في فهرس الرسائل</b><small>تصل الشريك بالقنوات المفعّلة (البريد · واتساب · إشعار الجوال · مركز إشعارات الشريك) — المبلغ · مقابل · الرابط · تاريخ الانتهاء</small></span></div>';
    }
    if (s.step < 4) foot = btn('التالي: ' + steps[s.step], 'pl:step:' + (s.step + 1), { pri: 1, dis: !ok || (s.step === 1 && PLD.busy) }) + (s.step > 1 ? btn('رجوع', 'pl:step:' + (s.step - 1), { gh: 1 }) : '');
    else foot = btn('إنشاء وإرسال', 'pl:make:1', { pri: 1, g: 'paper-plane-tilt', dis: !PLD.on }) + btn('إنشاء ونسخ فقط', 'pl:make:0', { g: 'copy', dis: !PLD.on }) + btn('رجوع', 'pl:step:3', { gh: 1 });
    return panel('link-simple', 'violet', 'رابط دفع لشريك', 'الشريك ← مقابل ماذا ← المبلغ ← الإرسال', '<div class="gx-stw">' + stp + '</div>' + body, foot, 'is-wide');
  }

  /* v2089: «رابط دفع لعميل» داخل البوابة نفسها (كان يفتح صفحة أخرى) — نفس طلب الإنشاء /admin/api/pay/links والإرسال /:id/send.
     دفعة من عقد تُرسل من «التحصيل ← التذكير» وحده (قرار سابق) — فيظهر زر المتابعة هناك بدل الإنشاء هنا */
  var NWD = { D: null, busy: false, err: '', pays: {}, pld: '' };
  function nwLoad() { NWD.busy = true; NWD.err = ''; paint(); return window.__pxv.plLoad().then(function (D) { NWD.D = D; NWD.busy = false; paint(); }).catch(function (e) { NWD.busy = false; NWD.err = (e && e.message) || 'تعذّر تحميل العملاء.'; paint(); }); }
  function nwPays(uid) { if (NWD.pays[uid] || NWD.pld === uid) return; NWD.pld = uid; window.__pxv.pays(uid).then(function (L) { NWD.pays[uid] = L || []; NWD.pld = ''; paint(); }).catch(function () { NWD.pays[uid] = []; NWD.pld = ''; paint(); }); }
  function nlPage() {
    var w = ST.nw, D = NWD.D, steps = ['العميل', 'الغرض والمبلغ', 'الصلاحية والإرسال'];
    if (!D) return panel('link-simple', 'teal', 'رابط دفع لعميل', 'العميل ← الغرض والمبلغ ← الإرسال', NWD.err ? al('bad', 'warning', 'red', 'تعذّر التحميل', H(NWD.err), btn('إعادة المحاولة', 'nw:load', { sm: 1 })) : '<div class="gx-emp">' + T('hourglass-medium', 'slate') + '<b>جارٍ تحميل العملاء…</b></div>', '');
    var C = D.clients || [], g = D.gateway || {}, PL = D.settings && D.settings.subscriptions ? (D.plans || []).filter(function (x) { return x.active && x.mode === g.mode; }) : [];
    var cu = w.uid ? C.filter(function (c) { return c.id === w.uid; })[0] : null, ctr = !!w.uid && w.ltype === 'contract';
    var pays = ctr ? NWD.pays[w.uid] : null; if (ctr && !pays) nwPays(w.uid);
    var due = function (x) { return R2((Number(x.amount) || 0) - (Number(x.paid_amount) || 0)); }, selP = pays ? pays.filter(function (x) { return x.id === w.pid; })[0] : null;
    var plan = !w.uid && w.plan ? PL.filter(function (x) { return x.id === w.plan; })[0] : null;
    var amt = plan ? Number(plan.amount) : R2(Number(w.amount) || 0);
    var stp = '<ol class="gx-stp is-3">' + steps.map(function (t, j) { var n = j + 1; return '<li class="' + (w.step > n ? 'is-ok' : w.step === n ? 'is-now' : '') + '"><i>' + (w.step > n ? '✓' : n) + '</i>' + t + '</li>'; }).join('') + '</ol>';
    var whoName = cu ? cu.name : w.ext ? (w.name || 'دافع خارجي') : '';
    var who = '<div class="gx-who">' + T(cu ? 'user' : 'user-circle', 'teal') + '<span><b>' + H(whoName) + '</b><small>' + (cu ? B(cu.no || '') : 'دافع خارجي بلا حساب') + '</small></span><button type="button" class="gx-lnk" data-a="nw:step:1">تغيير</button></div>';
    var body = '', foot = '', ok = true;
    if (w.res) {
      var R0 = w.res, SD = R0.sent;
      body = al('ok', 'check-circle', 'green', 'أُنشئ الرابط' + (R0.ref_no ? ' ' + B(R0.ref_no) : ''), 'يظهر في قائمة الروابط · ' + H(whoName))
        + (R0.url ? '<div class="gx-lurl"><code dir="ltr">' + H(String(R0.url).replace(/^https?:\/\//, '')) + '</code></div>' : '')
        + amTb([['الدافع', H(whoName)], ['الوصف', WH(R0.snap.desc)], ['صالح لمدة', { 24: 'يوم واحد', 72: '3 أيام', 168: 'أسبوع', 720: '30 يومًا' }[R0.snap.hours] || '']], ['المبلغ', N(R0.snap.amt)])
        + (SD ? (SD.ok ? al('ok', 'paper-plane-tilt', 'blue', 'أُرسل للدافع', Object.keys(SD.results || {}).filter(function (k) { return SD.results[k] && SD.results[k].ok !== false; }).map(function (k) { return { email: 'البريد', whatsapp: 'واتساب', push: 'إشعار الجوال', inbox: 'مركز الإشعارات' }[k] || k; }).join(' · ')) : al('warn', 'warning', 'saffron', 'لم يُرسل', H(SD.message || 'لم يصل عبر أي قناة — انسخ الرابط وأرسله بنفسك'))) : '');
      return panel('link-simple', 'teal', 'رابط دفع لعميل', 'أُنشئ الرابط', body, (R0.url ? btn('نسخ الرابط', 'nw:copy', { pri: 1, g: 'copy' }) : '') + btn('تم', 'nw:done', { gh: !!R0.url, pri: !R0.url }));
    }
    if (w.step === 1) {
      var q = String(w.q || '').trim(), M = q ? C.filter(function (c) { return (c.name + ' ' + (c.no || '') + ' ' + (c.phone || '')).indexOf(q) >= 0; }) : C;
      body += '<label class="gx-q gx-qb">' + I('magnifying-glass', 18) + '<input type="search" placeholder="ابحث بالاسم أو رقم الحساب أو الجوال" value="' + H(w.q || '') + '" data-nlq="1"></label>'
        + '<div class="gx-ppl">' + '<button type="button" class="gx-opt' + (w.ext ? ' is-on' : '') + '" data-a="nw:ext">' + T('user-circle', 'slate') + '<span><b>دافع خارجي</b><small>بلا حساب في المنصة — تكتب اسمه وجواله أو بريده</small></span><i>' + I('check', 14) + '</i></button>'
        + M.slice(0, 8).map(function (c) { return '<button type="button" class="gx-opt' + (w.uid === c.id ? ' is-on' : '') + '" data-a="nw:who:' + c.id + '">' + T('user', 'teal') + '<span><b>' + H(c.name) + '</b><small>' + B(c.no || '') + (c.phone ? ' · ' + B(c.phone) : '') + '</small></span><i>' + I('check', 14) + '</i></button>'; }).join('')
        + (M.length > 8 ? '<p class="gx-mut gx-note">' + I('info', 14) + ' ' + (M.length - 8) + ' آخرون — ضيّق البحث</p>' : !M.length ? '<div class="gx-emp">' + T('user', 'slate') + '<b>لا نتائج</b></div>' : '') + '</div>';
      if (w.ext) body += '<div class="gx-sub2"><label class="gx-fld"><small>اسم الدافع</small><input class="gx-inp" data-nlf="name" value="' + H(w.name || '') + '"></label><label class="gx-fld"><small>جوال الدافع</small><input class="gx-inp" data-nlf="phone" dir="ltr" inputmode="tel" placeholder="05xxxxxxxx" value="' + H(w.phone || '') + '"></label><label class="gx-fld"><small>بريد الدافع</small><input class="gx-inp" data-nlf="email" dir="ltr" type="email" value="' + H(w.email || '') + '"></label></div>';
      ok = !!w.uid || (w.ext && !!String(w.name || '').trim() && !!(String(w.phone || '').trim() || String(w.email || '').trim()));
    } else if (w.step === 2) {
      body += who;
      if (w.uid) body += '<div class="gx-chips">' + [['contract', 'دفعة من عقد'], ['direct', 'مبلغ مستقل']].map(function (x) { return '<button type="button" class="gx-chip' + (w.ltype === x[0] ? ' is-on' : '') + '" data-a="nw:lt:' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      if (ctr) {
        body += !pays ? '<div class="gx-emp">' + T('hourglass-medium', 'slate') + '<b>جارٍ تحميل دفعات العميل…</b></div>' : !pays.length ? al('info', 'info', 'blue', 'لا دفعات مستحقة', 'لا دفعة غير مسدّدة في عقد مفتوح لهذا العميل — اختر «مبلغ مستقل» إن كان الدفع لغرض آخر')
          : '<div class="gx-ins">' + pays.map(function (x) { var c = x.client_contracts || {}, on = w.pid === x.id; return '<button type="button" class="gx-in1' + (on ? ' is-on' : '') + '" data-a="nw:pid:' + x.id + '"><span class="gx-ck' + (on ? ' is-on' : '') + '">' + I('check', 14) + '</span><span><b>الدفعة ' + x.seq + ' · ' + B(c.contract_no || c.legacy_no || '—') + '</b><small>تستحق ' + dD(String(x.due_date || '').slice(0, 10)) + '</small></span><em>' + SAR(due(x)) + '</em></button>'; }).join('') + '</div>';
        if (selP) body += al('info', 'paper-plane-tilt', 'blue', 'دفعات العقود تُرسل من «التحصيل ← التذكير»', 'رابط سداد الدفعة الآمن يُرسل ويُسجَّل في سجل التذكير هناك — اضغط «متابعة الإرسال في التحصيل»');
        ok = false;
        foot = btn('متابعة الإرسال في التحصيل', 'nw:rem', { pri: 1, g: 'paper-plane-tilt', dis: !selP }) + btn('رجوع', 'nw:step:1', { gh: 1 });
      } else {
        if (PL.length && !w.uid) body += '<label class="gx-fld"><small>نوع الدفع</small><div class="gx-chips">' + [['', 'دفعة واحدة']].concat(PL.map(function (x) { return [x.id, 'اشتراك: ' + x.name]; })).map(function (x) { return '<button type="button" class="gx-chip' + ((w.plan || '') === x[0] ? ' is-on' : '') + '" data-a="nw:plan:' + x[0] + '">' + H(x[1]) + '</button>'; }).join('') + '</div></label>';
        body += '<div class="gx-sub2"><label class="gx-fld"><small>المبلغ (ر.س)</small>' + (plan ? '<b class="gx-inp" dir="ltr">' + N(plan.amount) + '</b>' : '<input class="gx-inp" data-nlf="amount" inputmode="decimal" dir="ltr" placeholder="0.00" value="' + H(w.amount || '') + '">') + '</label>'
          + '<label class="gx-fld"><small>الوصف الذي يراه الدافع</small><input class="gx-inp" data-nlf="desc" placeholder="مثال: رسوم خدمة إضافية" value="' + H(w.desc || '') + '"></label></div>';
        ok = amt > 0 && !!String(w.desc || '').trim();
      }
    } else {
      body += who + amTb([['الوصف', WH(w.desc || '')]], ['المبلغ', N(amt)])
        + '<label class="gx-fld"><small>صالح لمدة</small><div class="gx-chips">' + [['24', 'يوم واحد'], ['72', '3 أيام'], ['168', 'أسبوع'], ['720', '30 يومًا']].map(function (d) { return '<button type="button" class="gx-chip' + (String(w.hours) === d[0] ? ' is-on' : '') + '" data-a="nw:hrs:' + d[0] + '">' + d[1] + '</button>'; }).join('') + '</div></label>'
        + (g.mode === 'test' ? al('info', 'info', 'blue', 'وضع الاختبار', 'لا يُخصم مبلغ حقيقي') : '')
        + '<p class="gx-mut gx-note">' + I('paper-plane-tilt', 14) + ' ' + (g.send ? '«إنشاء وإرسال» يرسل الرابط للدافع بالبريد وواتساب وإشعار الجوال حسب المتاح له، وتظهر نتيجة كل قناة بعد الإنشاء.' : 'الإرسال الآلي غير مفعّل — انسخ الرابط بعد الإنشاء وأرسله.') + '</p>'
        + (w.err ? al('bad', 'x-circle', 'red', 'لم يُنشأ الرابط', H(w.err)) : '');
      foot = (g.send ? btn(w.busy ? 'جارٍ الإنشاء…' : 'إنشاء وإرسال', 'nw:make:1', { pri: 1, g: 'paper-plane-tilt', dis: !!w.busy }) : '') + btn(w.busy && !g.send ? 'جارٍ الإنشاء…' : g.send ? 'إنشاء فقط' : 'إنشاء الرابط', 'nw:make:0', { pri: !g.send, g: 'link-simple', dis: !!w.busy }) + btn('رجوع', 'nw:step:2', { gh: 1 });
    }
    if (!foot) foot = btn('التالي: ' + steps[w.step], 'nw:step:' + (w.step + 1), { pri: 1, dis: !ok }) + (w.step > 1 ? btn('رجوع', 'nw:step:' + (w.step - 1), { gh: 1 }) : '');
    return panel('link-simple', 'teal', 'رابط دفع لعميل', 'العميل ← الغرض والمبلغ ← الإرسال', '<div class="gx-stw">' + stp + '</div>' + body, foot);
  }
  function nwAct(p) {
    var w = ST.nw; if (!w) return;
    if (p[1] === 'load') { nwLoad(); return true; }
    if (p[1] === 'ext') { w.ext = true; w.uid = ''; w.pid = ''; w.ltype = 'direct'; }
    else if (p[1] === 'who') { w.uid = p[2]; w.ext = false; w.pid = ''; w.plan = ''; w.amount = ''; w.desc = ''; w.ltype = 'contract'; }
    else if (p[1] === 'lt') { w.ltype = p[2]; w.pid = ''; w.amount = ''; w.desc = ''; }
    else if (p[1] === 'pid') w.pid = p[2];
    else if (p[1] === 'plan') { w.plan = p[2] || ''; var x = (NWD.D.plans || []).filter(function (y) { return y.id === w.plan; })[0]; if (x) { w.amount = String(x.amount); w.desc = 'اشتراك: ' + x.name; } }
    else if (p[1] === 'hrs') w.hours = p[2];
    else if (p[1] === 'step') { w.step = +p[2]; w.err = ''; ST._scr = 'top'; }
    else if (p[1] === 'rem') { var u = w.uid, pid = w.pid; ST.nw = null; window.__pxv.remPay(u, pid); return true; }
    else if (p[1] === 'copy') { var uu = w.res && w.res.url; if (uu) (navigator.clipboard ? navigator.clipboard.writeText(uu) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; paint(); }, function () { ST.toast = ['warn', 'انسخ الرابط من الصفحة']; paint(); }); return true; }
    else if (p[1] === 'done') { ST.nw = null; ST._scr = ST._ly || 'top'; ST._ly = null; load(true); }
    else if (p[1] === 'make') {
      if (w.busy) return true; var snd = p[2] === '1', D = NWD.D, plan = !w.uid && w.plan ? (D.plans || []).filter(function (x) { return x.id === w.plan; })[0] : null, amt = plan ? Number(plan.amount) : R2(Number(w.amount) || 0);
      w.busy = true; w.err = ''; paint();
      api('POST', '/admin/api/pay/links', { plan_id: w.plan || null, user_id: w.uid || null, payment_id: null, amount: amt, description: String(w.desc || '').trim(), name: w.uid ? '' : w.name, phone: w.uid ? '' : w.phone, email: w.uid ? '' : w.email, hours: Number(w.hours) || 72 })
        .then(function (j) { var res = Object.assign({}, j, { snap: { amt: amt, desc: String(w.desc || '').trim(), hours: Number(w.hours) || 72 } });
          if (!snd || !j.id) return res;
          return api('POST', '/admin/api/pay/links/' + j.id + '/send', {}).then(function (r) { res.sent = r; return res; }, function (e) { res.sent = { ok: false, message: (e && e.message) || 'تعذّر الإرسال' }; return res; }); })
        .then(function (res) { w.busy = false; w.res = res; ST._scr = 'top'; paint(); })
        .catch(function (e) { w.busy = false; w.err = (e && e.message) || 'تعذّر إنشاء الرابط.'; paint(); });
      return true;
    }
    return false;
  }
  /* v2089: الإنشاء (رابط لعميل أو لشريك) يُفتح في الصفحة تحت التبويبات — لا نافذة فوقها ولا صفحة أخرى */
  function panel(g, c, t, s, body, foot) { return '<div class="gx-dtl">' + dbar('الروابط · ' + tabName(PSUB[ST.tab] ? ST.tab : 'ctr'), 'close') + '<section class="gx-pn gx-wz"><div class="gx-wzh">' + T(g, c) + '<span><b>' + t + '</b><small>' + s + '</small></span></div><div class="gx-wzb">' + body + '</div>' + (foot ? '<div class="gx-mf">' + foot + '</div>' : '') + '</section></div>'; }
  function modal(g, c, t, s, body, foot, cls) { return '<div class="gx-ov" data-a="close"></div><div class="gx-md ' + (cls || '') + '" role="dialog" aria-modal="true"><div class="gx-mh">' + T(g, c) + '<span><b>' + t + '</b><small>' + s + '</small></span><button type="button" class="gx-ib" data-a="close" aria-label="إغلاق">' + I('x', 18) + '</button></div><div class="gx-mb">' + body + '</div>' + (foot ? '<div class="gx-mf">' + foot + '</div>' : '') + '</div>'; }
  function mdRf(o) {
    return modal('arrow-counter-clockwise', 'saffron', 'استرداد العملية', 'عملية ' + o.trx + ' · ' + H(o.name),
      amTb([[o.k === 'ctr' ? 'أثره على العقد' : o.k === 'par' ? 'محفظة الشريك' : 'العملية', o.k === 'ctr' ? 'الدفعة ' + (o.inst || '') + ' تعود مستحقة' : o.k === 'par' ? 'يُخصم منها ' + N(o.amt) + ' ر.س بعملية RPG' : 'خارج العقود'], ['رسوم البوابة', 'تُلغى — لا تُحسب على المنصة ولا على الدافع']], ['يُعاد إلى ' + MT[o.m] + (o.l4 ? ' ' + B('•' + o.l4) : ''), N(o.amt)])
      + al('warn', 'warning', 'saffron', 'انتبه', 'يُنفَّذ الآن في Paymob ولا يمكن التراجع عنه، ويصل الدافع إشعار الاسترداد. وإن أردت فأكمل.'),
      btn(ST.busy ? 'جارٍ التنفيذ…' : 'نعم، نفّذ الاسترداد', 'rfgo:' + o.trx, { pri: 1, g: 'check-circle', dis: !!ST.busy }) + btn('تراجع', 'close', { gh: 1 }));
  }
  function mdNtf(o) {
    return modal('paper-plane-tilt', 'red', 'إعادة إرسال الإيصال', 'عملية ' + o.trx + ' · ' + H(o.name), '<p class="gx-p0">يصل العميل إيصال هذه العملية من جديد بقنواته المفعّلة.</p>',
      btn(ST.busy ? 'جارٍ…' : 'نعم، أرسل', 'ntfgo:' + o.trx, { pri: 1, g: 'paper-plane-tilt', dis: !!ST.busy }) + btn('تراجع', 'close', { gh: 1 }));
  }
  function mdCf(r) { var o = opBy(r.op); return modal('warning', 'saffron', 'تأكيد التنفيذ', 'طلب ' + RQK[r.kind] + ' · ' + H(r.name), al('warn', 'warning', 'saffron', 'انتبه', (r.who === 'par' && o.prt ? 'سيُلغى ' + o.prt + '، ويُخصم ' + N(o.base) + ' من محفظة الشريك، وتُلغى رسوم البوابة، و' : '') + 'يُعاد ' + N(r.amt) + ' لبطاقة ' + MT[o.m] + ' •' + o.l4 + ' عبر Paymob. لا يمكن التراجع. وإن أردت فأكمل.') + '<label class="gx-fld"><small>ملاحظة تصل صاحب الطلب (اختياري)</small><textarea rows="2" data-rqn="1"></textarea></label>', btn(ST.busy ? 'جارٍ التنفيذ…' : 'نعم، نفّذ', 'rqok:' + r.uid, { pri: 1, g: 'check-circle' }) + btn('تراجع', 'close', { gh: 1 })); }
  function mdRj(r) { return modal('x-circle', 'red', 'رفض الطلب', r.id, '<label class="gx-fld"><small>سبب الرفض (يصل صاحب الطلب)</small><textarea rows="3" data-rqn="1" placeholder="مثال: الدفعة مستحقة في عقد قائم"></textarea></label>', btn('رفض وإبلاغه', 'rqno:' + r.uid, { dng: 1, g: 'x-circle' }) + btn('تراجع', 'close', { gh: 1 })); }
  function mdClaim(d) { var o = opBy(d.op) || {}; return modal('paper-plane-tilt', 'red', 'تسجيل إرسال المطالبة', 'العملية ' + d.trx + ' · ' + H(d.t), amTb([['التحويل', d.xf ? B(d.xf) : '—'], ['العملية', B(d.trx) + (o.name ? ' · ' + H(o.name) : '')], ['المتوقع', N(d.exp)], ['في تقرير Paymob', N(d.act)]], ['الفرق', N(d.diff)]) + '<p class="gx-mut gx-note">' + I('info', 14) + ' أرسل المطالبة لـ Paymob من قناتك المعتادة، ثم سجّل هنا أنها أُرسلت — وتبقى مفتوحة حتى تسويتها.</p>', btn(ST.busy ? 'جارٍ…' : 'سُجّل الإرسال', 'dfsend:' + d.id, { pri: 1, g: 'check' }) + btn('تراجع', 'close', { gh: 1 })); }
  function setOpts(d) {
    var pk = dfPk(d);
    if (pk === 'par' && d.k === 'par') return d.diff > 0 ? [['buildings', 'تتحمله المنصة', 'يُقيَّد مصروفًا على المنصة — لا يمس محفظة الشريك', 0], ['wallet', 'يُخصم من محفظة الشريك', 'بعملية DED بمبلغ ' + N(d.diff) + ' ر.س من رصيده المتاح', 1, 'deduct']]
      : [['buildings', 'يبقى للمنصة', 'لا يمس محفظة الشريك', 0], ['wallet', 'يُعاد لمحفظة الشريك', 'بعملية GRT بمبلغ ' + N(-d.diff) + ' ر.س تُضاف لرصيده', 1, 'grant']];
    if (d.k === 'amt') return [['clipboard-text', 'يبقى مستحقًا في الدفعة', 'يظهر الباقي ' + N(Math.abs(d.diff)) + ' ر.س على الدفعة نفسها', 1], ['link-simple', 'تحصيله برابط دفع للعميل', 'يُنشأ رابط بالباقي من «رابط دفع لعميل»', 1], ['buildings', 'تتحمله المنصة', 'تُقفل الدفعة ويُقيَّد الفرق على المنصة', 0]];
    return [['arrow-counter-clockwise', 'استُرد من Paymob', 'يُسجَّل المبلغ المسترد وتاريخه في التحويل القادم', 0], ['file-text', 'خطأ في التقرير', 'لا فرق فعلي — يُصحَّح من التقرير التالي', 0], ['buildings', 'تتحمله المنصة', 'يُقيَّد مصروفًا على المنصة', 0]];
  }
  function mdSet(d) {
    var O = setOpts(d), sel = ST.dso, pk = dfPk(d), o0 = opBy(d.op) || { trx: d.trx, name: '' };
    return modal('scales', 'blue', 'تسوية الفرق', 'العملية ' + d.trx + ' · ' + tabName(pk), amTb([['العملية', B(o0.trx) + (o0.name ? ' · ' + H(o0.name) : '')]], ['الفرق', N(Math.abs(d.diff))])
      + '<div class="gx-opts">' + O.map(function (o, j) { return '<button type="button" class="gx-opt' + (sel === j ? ' is-on' : '') + '" data-a="dso:' + j + '">' + T(o[0], j === 0 ? 'teal' : j === 1 ? 'blue' : 'slate') + '<span><b>' + o[1] + '</b><small>' + o[2] + '</small></span><i>' + I('check', 14) + '</i></button>'; }).join('') + '</div>'
      + (sel != null && O[sel][3] ? al('warn', 'warning', 'saffron', 'انتبه', 'هذه التسوية تمس ' + (pk === 'par' ? 'محفظة الشريك' : 'حساب العميل') + ' وتصله رسالة بها. وإن أردت فأكمل.') : '')
      + '<label class="gx-fld"><small>ملاحظة التسوية (تُحفظ في السجل)</small><textarea rows="2" data-dsn="1" placeholder="مثال: ردّت Paymob المبلغ في تحويل #48700"></textarea></label>' + (ST.dfa && ST.dfa.path ? '<div class="gx-file">' + I('paperclip', 20) + '<span><b>' + H(ST.dfa.name) + '</b><small>أُرفق · ' + (Math.round(ST.dfa.size / 1024) || 1) + ' ك.ب — اختياري</small></span><button type="button" class="gx-lnk" data-a="dfax">إزالة</button></div>'
        : '<label class="gx-file">' + I('paperclip', 20) + '<span><b>' + (ST.dfa && ST.dfa.busy ? 'جارٍ رفع المرفق…' : 'مرفق (اختياري)') + '</b><small>رد Paymob أو كشف البنك · PDF أو صورة حتى 10 ميغابايت</small></span><input type="file" data-dfa="1" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif" hidden' + (ST.dfa && ST.dfa.busy ? ' disabled' : '') + '></label>'),
      btn(ST.busy ? 'جارٍ…' : 'اعتماد التسوية', 'dsok:' + d.id, { pri: 1, g: 'check', dis: sel == null || !!ST.busy || !!(ST.dfa && ST.dfa.busy) }) + btn('تراجع', 'close', { gh: 1 }), 'is-wide');
  }
  function mdDfn(pk) {
    var MY = OPS.filter(function (o) { return o.k === pk && OKST.indexOf(o.st) >= 0; }).slice(0, 12);
    var K = pk === 'par' ? [['par', 'فرق رسوم الشريك']] : [['claim', 'رسوم أعلى من المتفق عليه'], ['amt', 'المبلغ لا يطابق المطلوب'], ['q', 'نوع البطاقة غير مؤكد']];
    return modal('note-pencil', pk === 'par' ? 'violet' : 'blue', 'تسجيل فرق', pk === 'par' ? 'الشركاء — يُسجَّل في فروقات الشركاء وحدها' : 'العقود — يُسجَّل في فروقات العقود وحدها',
      '<label class="gx-fld"><small>العملية</small><select class="gx-inp" data-dfn="op">' + MY.map(function (o) { return '<option value="' + o.id + '">' + o.trx + ' · ' + H(o.name) + ' · ' + N(o.amt) + '</option>'; }).join('') + '</select></label>'
      + '<label class="gx-fld"><small>نوع الفرق</small><select class="gx-inp" data-dfn="k">' + K.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + '</option>'; }).join('') + '</select></label>'
      + '<div class="gx-2f"><label class="gx-fld"><small>المتوقع (ر.س)</small><input class="gx-inp" data-dfn="exp" inputmode="decimal" dir="ltr" placeholder="0.00"></label><label class="gx-fld"><small>الفعلي (ر.س)</small><input class="gx-inp" data-dfn="act" inputmode="decimal" dir="ltr" placeholder="0.00"></label></div>'
      + '<label class="gx-fld"><small>ملاحظة</small><textarea rows="2" data-dfn="note" placeholder="ما الذي لاحظته؟"></textarea></label>',
      btn('حفظ الفرق', 'dfnok:' + pk, { pri: 1, g: 'check' }) + btn('إلغاء', 'close', { gh: 1 }), 'is-wide');
  }

  function mdCnl(id) { var l = LK.filter(function (x) { return x.uid === id; })[0] || { id: id }; return modal('x-circle', 'red', 'إلغاء الرابط؟', l.id, '<p class="gx-p0">لن يُفتح الرابط بعد الإلغاء.</p>', btn(ST.busy ? 'جارٍ…' : 'نعم، ألغِ الرابط', 'lkx:' + id, { dng: 1, g: 'x-circle', dis: !!ST.busy }) + btn('تراجع', 'close', { gh: 1 })); }
  function toast() { if (!ST.toast) return ''; var t = ST.toast; return '<div class="gx-toast is-' + t[0] + '" role="status">' + I(t[0] === 'ok' ? 'check-circle' : t[0] === 'bad' ? 'x-circle' : t[0] === 'warn' ? 'warning' : 'info', 20) + '<span>' + H(t[1]) + '</span><button type="button" class="gx-ib" data-a="untoast" aria-label="إغلاق">' + I('x', 14) + '</button></div>'; }
  function sheet() {
    if (!ST.sheet) return '';
    var C = cur();
    var G = C === 'ops' ? [['mt', 'الوسيلة', ['الكل', 'مدى', 'Visa', 'Mastercard', 'Apple Pay']], ['per', 'الفترة', ['الكل', 'هذا الشهر', 'الشهر الماضي']], ['sort', 'الترتيب', ['الأحدث', 'الأقدم', 'الأعلى مبلغًا']]]
      : C === 'xf' ? [['per', 'الفترة', ['الكل', 'هذا الشهر', 'الشهر الماضي']], ['sort', 'الترتيب', ['الأحدث', 'الأقدم', 'الأعلى مبلغًا']]]
        : C === 'rq' ? [['who', 'مقدّم الطلب', ['الكل', ST.tab === 'par' ? 'شريك' : 'عميل', 'الفريق']], ['kind', 'النوع', ['الكل', 'استرداد', 'إلغاء العملية']]]
          : C === 'df' ? [['k', 'النوع', ['الكل', 'مطالبة على Paymob', 'استفسار', 'رسوم الشركاء', 'مبلغ لا يطابق']]] : C === 'lk' ? [['sort', 'الترتيب', ['الأحدث', 'الأقدم', 'الأعلى مبلغًا']]] : [['k', 'النوع', ['الكل', 'تقرير العمليات', 'تقرير التحويلات', 'مرفق']]];
    return '<div class="gx-ov" data-a="sheet"></div><div class="gx-shx" role="dialog"><div class="gx-mh"><b>تصفية</b><button type="button" class="gx-ib" data-a="sheet" aria-label="إغلاق">' + I('x', 18) + '</button></div><div class="gx-mb">'
      + G.map(function (g) { var v = ST.f[g[0]] || g[2][0]; return '<div class="gx-fld"><small>' + g[1] + '</small><div class="gx-chips">' + g[2].map(function (o) { return '<button type="button" class="gx-chip' + (v === o ? ' is-on' : '') + '" data-a="spick:' + g[0] + ':' + o + '">' + o + '</button>'; }).join('') + '</div></div>'; }).join('')
      + '</div><div class="gx-mf">' + btn('عرض النتائج', 'sheet', { pri: 1 }) + btn('مسح', 'clear', { gh: 1 }) + '</div></div>';
  }

  /* ===== المسار (breadcrumb) والرسم ===== */
  var VT = { sg: function (v) { return SETG.filter(function (x) { return x.id === v; })[0].t; }, st: function (v) { var d = new Date(v + '-01'); return 'كشف ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }, op: function (v) { return 'عملية ' + v; }, xf: function (v) { return 'التحويل ' + v; }, rq: function (v) { return 'الطلب ' + v; }, df: function (v) { return 'فرق العملية ' + String(v).split('_')[0]; }, lk: function (v) { return 'الرابط ' + v; }, fl: function (v) { var f = flBy(v); return f ? f.n : 'الملف'; } };
  /* v2089: زر الرجوع الوحيد فوق ما يُفتح في الصفحة */
  function dbar(t, a) { return '<div class="gx-dbar"><button type="button" class="gx-dbk" data-a="' + a + '">' + I('caret-right', 16) + '<span>رجوع إلى ' + t + '</span></button></div>'; }
  function listName() { var f = fx(), tn = (FT.filter(function (t) { return t[0] === f; })[0] || ['', '', ''])[2], pk = PSUB[ST.tab] ? ST.tab : null;
    return f === 'xf' && pk ? 'كشف ' + tabName(pk) : tn + (pk && f !== 'set' ? ' · ' + tabName(pk) : ''); }
  /* v2086: المسار — يبقى «الرئيسية» و«المالية» من المنصة نفسها (بروابطهما)، ثم البوابة والتبويب والعنصر المفتوح */
  function crumbs() {
    var ol = document.querySelector('.tqn-cr-ol'); if (!ol) return;
    var it = function (t, a, cur) { return '<li class="tqn-cr-li gx-cr"><' + (cur ? 'span class="tqn-cr-c" aria-current="page"' : 'button class="tqn-cr-a" type="button" data-a="' + a + '"') + '><span class="tqn-cr-l">' + H(t) + '</span></' + (cur ? 'span' : 'button') + '></li>'; };
    [].slice.call(ol.children).forEach(function (li) { if (!/is-home|is-grp/.test(li.className)) ol.removeChild(li); });
    var tn = (FT.filter(function (t) { return t[0] === fx(); })[0] || ['', '', ''])[2], v = ST.view, pk = PSUB[ST.tab] ? ST.tab : null;
    var h = it('بوابة الدفع Paymob', 'ft:ops', fx() === 'ops' && pk === 'ctr' && !v) + (fx() === 'ops' && pk === 'ctr' && !v ? '' : it(tn + (pk && fx() !== 'set' ? ' · ' + tabName(pk) : ''), v && v[0] !== 'sg' ? 'dwx' : v ? 'home' : '', !v));
    if (v) h += it(String(VT[v[0]](v[1])), '', 1);
    ol.insertAdjacentHTML('beforeend', h);
  }

  /* اتجاه الأرقام والرموز اللاتينية داخل النص العربي — يُطبَّق على كل ما يُرسم */
  var IDRX = /((?:[A-Z]{2,}(?:-[A-Z0-9]+)+)|(?:#\d{4,}))/g;
  function fixBidi(el) {
    if (!el) return; var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = [], n;
    while ((n = tw.nextNode())) { if (/[\u0600-\u06FF]/.test(n.nodeValue) && IDRX.test(n.nodeValue) && !n.parentElement.closest('bdi,code,[dir=ltr],input,textarea')) L.push(n); IDRX.lastIndex = 0; }
    L.forEach(function (t) { var f = document.createDocumentFragment(); t.nodeValue.split(IDRX).forEach(function (p, i) { if (!p) return; if (i % 2) { var b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = p; f.appendChild(b); } else f.appendChild(document.createTextNode(p)); }); t.parentNode.replaceChild(f, t); });
  }
  function paint() {
    if (!root) return;
    if (LOAD.st !== 'ok') { root.innerHTML = '<div class="gx-in0"><div class="gx-emp">' + T(LOAD.st === 'err' ? 'warning' : 'hourglass-medium', LOAD.st === 'err' ? 'red' : 'slate') + '<b>' + (LOAD.st === 'err' ? 'تعذّر تحميل بوابة الدفع' : 'جارٍ تحميل بوابة الدفع…') + '</b>' + (LOAD.st === 'err' ? '<small>' + H(LOAD.err) + '</small>' + btn('إعادة المحاولة', 'refresh', { pri: 1, g: 'arrows-clockwise' }) : '') + '</div></div>'; return; }
    var v = ST.view, body; ST._rel = [];
    if (v) { var ok0 = v[0] === 'op' ? opBy(v[1]) : v[0] === 'xf' ? xfBy(v[1]) : v[0] === 'rq' ? RQ.filter(function (r) { return r.id === v[1]; })[0] : v[0] === 'df' ? DF.filter(function (d) { return d.id === v[1]; })[0] : v[0] === 'lk' ? LK.filter(function (l) { return l.id === v[1]; })[0] : v[0] === 'fl' ? flBy(v[1]) : v[0] === 'st' || v[0] === 'sg';
      if (!ok0) { ST.view = null; ST.prev = null; ST.stack = []; v = null; } }
    /* v2089: البوابة ثابتة (الرأس والتبويبات والنطاق) وكل شيء يُفتح تحتها مباشرة في الصفحة نفسها — لا لوح جانبي ولا صفحة فوق صفحة.
       زر رجوع واحد: إلى العنصر السابق إن فُتح منه، وإلا إلى القائمة */
    var pageOf = function (x) { return x[0] === 'op' ? pageOp(opBy(x[1])) : x[0] === 'xf' ? pageXf(xfBy(x[1])) : x[0] === 'rq' ? pageRq(RQ.filter(function (r) { return r.id === x[1]; })[0]) : x[0] === 'df' ? pageDf(DF.filter(function (d) { return d.id === x[1]; })[0]) : x[0] === 'lk' ? pageLk(LK.filter(function (l) { return l.id === x[1]; })[0]) : x[0] === 'fl' ? pageFl(flBy(x[1])) : x[0] === 'sg' ? pageSg(x[1]) : pageSt(x[1]); };
    var nm = function (x) { return H(String(VT[x[0]](x[1]))); }, M0 = ST.modal && ST.modal[0] === 'pl';
    var content = M0 ? mdPl() : ST.nw ? nlPage() : v ? '<div class="gx-dtl">' + dbar(ST.prev ? nm(ST.prev) : v[0] === 'sg' ? 'الإعدادات' : listName(), ST.prev ? 'back' : v[0] === 'sg' ? 'home' : 'dwx') + pageOf(v).replace('<!--REL-->', relDD()) + '</div>'
      : PSUB[ST.tab] ? tabParty(ST.tab) : ST.tab === 'xf' ? tabXf() : ST.tab === 'fl' ? tabFl() : tabSet();
    body = head() + tabs() + scope() + '<div class="gx-body">' + content + '</div>';
    var M = ST.modal, mh = '';
    if (M && M[0] !== 'pl') { var k = M[0], rqm = RQ.filter(function (r) { return r.id === M[1]; })[0], dfm = DF.filter(function (d) { return d.id === M[1]; })[0]; mh = k === 'pl' ? mdPl() : k === 'rel' ? mdRel() : k === 'up' ? mdUp() : k === 'rf' ? mdRf(opBy(M[1])) : k === 'ntf' ? mdNtf(opBy(M[1])) : k === 'cnl' ? mdCnl(M[1]) : k === 'cf' && rqm ? mdCf(rqm) : k === 'rj' && rqm ? mdRj(rqm) : k === 'claim' && dfm ? mdClaim(dfm) : k === 'dset' && dfm ? mdSet(dfm) : k === 'se' ? mdSe(M[1]) : k === 'dfn' ? mdDfn(M[1]) : ''; }
    var foc = document.activeElement && document.activeElement.getAttribute && (document.activeElement.getAttribute('data-q') ? '[data-q]' : document.activeElement.getAttribute('data-nlf') ? '[data-nlf="' + document.activeElement.getAttribute('data-nlf') + '"]' : document.activeElement.getAttribute('data-nlq') ? '[data-nlq]' : null);
    root.innerHTML = '<div class="gx-in0">' + body + '</div>' + mh + sheet() + toast();
    document.documentElement.classList.remove('gx-noscroll');
    if (ST._scr) { var sk = ST._scr; ST._scr = 0; var tb = root.querySelector('.gx-tabs'), bd = root.querySelector('.gx-body'); if ((sk === 'top' || sk === 'up') && tb && bd) { var hd = document.querySelector('.t2-head'), hh = (hd ? hd.getBoundingClientRect().height : 0) + 8, stk = getComputedStyle(tb).position === 'sticky', y = stk ? bd.getBoundingClientRect().top + window.scrollY - hh - tb.getBoundingClientRect().height - 4 : tb.getBoundingClientRect().top + window.scrollY - hh; if (sk === 'top' || window.scrollY > y) window.scrollTo(0, Math.max(0, y)); } else if (typeof sk === 'number') window.scrollTo(0, sk); }
    if (foc) { var e = root.querySelector(foc); if (e) { e.focus(); var l = e.value.length; try { e.setSelectionRange(l, l); } catch (er) { void er; } } }
    crumbs(); fixBidi(root); fixBidi(document.querySelector('.tqn-cr'));
  }
  function csv(w) {
    var rows = [], name = 'paymob', esc = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var opRows = function (L) { rows.push(['رقم العملية', 'التاريخ', 'الطرف', 'الاسم', 'المرجع', 'المبلغ', 'الرسوم', 'الضريبة', 'الصافي', 'الحالة', 'البطاقة', 'التحويل']);
      L.forEach(function (o) { rows.push([o.trx, String(o.at || '').slice(0, 10), tabName(o.k), o.name, o.ref, N(o.amt).replace(/,/g, ''), N(o.fee).replace(/,/g, ''), N(o.vat).replace(/,/g, ''), N(o.st === 'rf' ? 0 : o.amt - o.fee - o.vat).replace(/,/g, ''), STL[o.st][0], MT[o.m] + (o.l4 ? ' ' + o.l4 : ''), o.xf || '']); }); };
    if (w[0] === 'xf') { var x = xfBy(w[1]); if (!x) return; name = 'paymob-transfer-' + x.id; opRows(x.ops); rows.push([]); rows.push(['الإجمالي', '', '', '', '', N(x.gross).replace(/,/g, ''), '', '', x.net == null ? '' : N(x.net).replace(/,/g, '')]); }
    else if (w[0] === 'pk') { name = 'paymob-' + w[1]; opRows(OPS.filter(function (o) { return o.k === w[1] && isOk(o); })); }
    else if (w[0] === 'mo') { name = 'paymob-' + w[1]; opRows(OPS.filter(function (o) { return isOk(o) && String(o.at || '').slice(0, 7) === w[1]; })); }
    else { name = 'paymob-all'; opRows(OPS.filter(isOk)); }
    var b = new Blob(['\ufeff' + rows.map(function (r) { return r.map(esc).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function act(a) {
    var p = a.split(':'), k = p[0], s = ST.nl;
    if (k !== 'dd' && k !== 'pick') ST.dd = null;
    if (k === 'm' && p[1] === 'dset') { ST.dso = null; ST.dfa = null; }
    if (k === 'm' && p[1] === 'se') ST.seOn = null;
    if (k === 'tab' || (k === 'go' && p[1] === 'sg') || k === 'home') ST.sf = 'all';
    if (k === 'tab') { ST.tab = p[1]; ST.view = null; ST.prev = null; ST.stack = []; ST.modal = null; ST.nw = null; ST.f = F0(); ST.page = 1; ST.dd = null; window.scrollTo(0, 0); }
    /* v2086: تبويب بالوظيفة — يبقى الطرف الأخير، ويُختار العرض المناسب له */
    else if (k === 'ft') { var w = p[1], lp = PSUB[ST.tab] ? ST.tab : ST.lpk || 'ctr';
      if (w === 'ops') { ST.tab = lp; ST.pv[lp] = 'ops'; }
      else if (w === 'act') { var ap = hasPv(lp, 'rq') ? lp : 'ctr'; ST.tab = ap; ST.pv[ap] = hasPv(ap, ST.lav) ? ST.lav : 'rq'; }
      else if (w === 'lk') { var kp = hasPv(lp, 'lk') ? lp : 'ctr'; ST.tab = kp; ST.pv[kp] = 'lk'; }
      else ST.tab = w;
      ST.view = null; ST.prev = null; ST.stack = []; ST.modal = null; ST.nw = null; ST.f = F0(); ST.page = 1; ST.dd = null; ST.rq = 'open'; ST._scr = 'up'; }
    else if (k === 'sc') { var f0 = fx(), np = p[1];
      if (np === 'all') ST.tab = 'xf';
      else { var nv = f0 === 'ops' ? 'ops' : f0 === 'act' ? (hasPv(np, ST.pv[ST.tab]) && /rq|df/.test(ST.pv[ST.tab]) ? ST.pv[ST.tab] : 'rq') : f0 === 'lk' ? 'lk' : 'px'; ST.tab = np; ST.pv[np] = nv; ST.lpk = np; }
      ST.view = null; ST.prev = null; ST.modal = null; ST.nw = null; ST.f = F0(); ST.page = 1; ST.dd = null; ST.rq = 'open'; }
    else if (k === 'sv') { ST.modal = null; ST.nw = null; if (p[2]) ST.subs = p[2]; ST.pv[ST.tab] = p[1]; if (/rq|df/.test(p[1])) ST.lav = p[1]; ST.view = null; ST.prev = null; ST.f = F0(); ST.page = 1; ST.rq = 'open'; }
    else if (k === 'dwx') { ST.view = null; ST.prev = null; ST._scr = ST._ly || 'top'; ST._ly = null; }
    else if (k === 'home') { ST.view = null; ST.prev = null; ST.stack = []; ST._scr = ST._ly || 'top'; ST._ly = null; }
    else if (k === 'jump') { ST.tab = p[2]; if (ST.pv[p[2]]) ST.pv[p[2]] = 'ops'; ST.view = null; ST.prev = null; ST.stack = []; ST.f = F0(); ST.page = 1; window.scrollTo(0, 0); }
    else if (k === 'pv') { ST.tab = p[1]; ST.pv[p[1]] = p[2]; ST.view = null; ST.prev = null; ST.stack = []; ST.f = F0(); ST.page = 1; ST.rq = 'open'; window.scrollTo(0, 0); }
    else if (k === 'ost') { ST.f.st = p[1] || ''; ST.page = 1; }
    else if (k === 'xst' || k === 'dst' || k === 'lst') { ST.f.st = p[1] || ''; ST.page = 1; }
    else if (k === 'dd') ST.dd = ST.dd === p[1] ? null : p[1];
    else if (k === 'pick' || k === 'spick') { var vv = p.slice(2).join(':'); ST.f[p[1]] = vv === 'الكل' ? '' : vv; if (k === 'pick') ST.dd = null; ST.page = 1; }
    else if (k === 'unq') ST.f.q = '';
    else if (k === 'clear') { ST.f = F0(); ST.sheet = false; ST.page = 1; }
    else if (k === 'sheet') ST.sheet = !ST.sheet;
    else if (k === 'grp') { var gk2 = p.slice(1).join(':'); ST.op[gk2] = !ST.op[gk2]; }
    else if (k === 'xo') ST.xo[p[1]] = !ST.xo[p[1]];
    else if (k === 'fo') ST.fo[p[1]] = !ST.fo[p[1]];
    else if (k === 'flt') { ST.flt = p[1]; ST.f = F0(); ST.page = 1; }
    else if (k === 'flv') { ST.flv = p[1]; ST.f = F0(); ST.page = 1; }
    else if (k === 'fst') { ST.f.st = p[1] || ''; ST.page = 1; }
    else if (k === 'sec') ST.shut['s:' + p[1]] = p[2] !== '1';
    else if (k === 'size') { ST.size = p[1] === 'الكل' ? 999 : +p[1]; ST.page = 1; }
    else if (k === 'pg') ST.page = Math.max(1, ST.page + +p[1]);
    else if (k === 'go') { var nv2 = [p[1], p.slice(2).join(':')]; if (!(ST.view && ST.view.join(':') === nv2.join(':'))) { if (!ST.view) ST._ly = window.scrollY; ST.prev = ST.view && ST.view[0] !== 'sg' && p[1] !== 'sg' ? ST.view : null; ST.view = nv2; ST._scr = 'top'; } ST.modal = null; ST.nw = null; ST.xv = 'all'; if (p[1] === 'fl') { ST.flt = 'ops'; ST.flc = null; ST.fo = {}; } }
    else if (k === 'back') { ST.view = ST.prev || null; ST.prev = null; ST._scr = 'top'; }
    else if (k === 'xs' || k === 'ls' || k === 'ss' || k === 'subs' || k === 'rq' || k === 'xv') { ST[k] = p[1]; ST.f = F0(); ST.page = 1; }
    else if (k === 'm') ST.modal = [p[1], p.slice(2).join(':')];
    else if (k === 'close') { if ((ST.modal && ST.modal[0] === 'pl') || (!ST.modal && ST.nw)) { ST._scr = ST._ly || 'top'; ST._ly = null; if (!ST.modal) ST.nw = null; } ST.modal = null; }
    else if (k === 'nlnew') { ST.nw = { step: 1, q: '', hours: '72', ltype: 'direct' }; ST.modal = null; ST._ly = window.scrollY; ST._scr = 'top'; if (!NWD.D) nwLoad(); }
    else if (k === 'nw') { if (nwAct(p)) return; }
    else if (k === 'pl') { var sp = ST.pl;
      if (p[1] === 'open') { ST.pl = { step: 1, q: '', hrs: 72 }; ST.modal = ['pl', '']; ST.nw = null; ST._ly = window.scrollY; ST._scr = 'top'; plFetch(''); return; }
      if (!sp) return;
      if (p[1] === 'who') { var pp = PLD.people.filter(function (x) { return x.id === p[2]; })[0]; sp.who = p[2]; sp.p = pp; sp.kind = null; sp.opp = null; sp.sh = ''; PLD.opps = []; }
      else if (p[1] === 'step') { var to = +p[2]; if (to === 2 && sp.who && sp.step === 1) { sp.step = 2; plFetch(null, sp.who); return; } sp.step = to; }
      else if (p[1] === 'kind') { sp.kind = p[2]; if (p[2] !== 'opp') sp.opp = null; }
      else if (p[1] === 'opp') { sp.opp = p[2]; if (!sp.sh) sp.sh = '1'; }
      else if (p[1] === 'hrs') sp.hrs = +p[2];
      else if (p[1] === 'fee') sp.fee = !(sp.fee == null ? !!PLD.fee.on : sp.fee);
      else if (p[1] === 'make') { var snd = p[2] === '1';
        run('pl', function () { return api('POST', '/admin/api/pay/par-links', { user_id: sp.who, kind: sp.kind, amount: Number(sp.amt) || 0, opp: sp.opp, shares: Number(sp.sh) || 0, hours: sp.hrs || 72, fee: sp.fee == null ? !!PLD.fee.on : sp.fee, send: snd }); },
          function (r) { sp.res = r; ST.modal = ['pl', '']; return snd ? (r.send && r.send.ok ? 'أُنشئ الرابط ' + r.ref_no + ' وأُرسل للشريك' : 'أُنشئ الرابط ' + r.ref_no + ' — لم يُرسل، انسخه وأرسله') : 'أُنشئ الرابط ' + r.ref_no; }); return; }
      else if (p[1] === 'copy') { var uu = sp.res && sp.res.url; if (uu) { (navigator.clipboard ? navigator.clipboard.writeText(uu) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; paint(); }, function () { ST.toast = ['warn', 'انسخ الرابط من النافذة']; paint(); }); } return; }
      else if (p[1] === 'done') { ST.pl = null; ST.modal = null; ST.pv.par = 'lk'; ST._scr = 'top'; }
    }
    else if (k === 'inq') { run('inq', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(p[1]) + '/refresh', {}); }, 'حُدّثت العملية ' + p[1] + ' من Paymob'); return; }
    else if (k === 'rfgo') { run('rf', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(p[1]) + '/refund', {}); }, function (r) { return r && r.pending ? (r.message || 'أُرسل الاسترداد — بانتظار تأكيد Paymob') : 'نُفّذ استرداد العملية ' + p[1] + ' في Paymob'; }); return; }
    else if (k === 'ntfgo') { run('ntf', function () { return api('POST', '/admin/api/pay/txns/' + encodeURIComponent(p[1]) + '/notify', {}); }, 'أُعيد إرسال الإيصال للعميل'); return; }
    else if (k === 'bank') { run('bank', function () { return api('POST', '/admin/api/pay/xfers/' + encodeURIComponent(p[1]) + '/bank', { ok: true }); }, 'سُجّل وصول التحويل ' + p[1] + ' للبنك'); return; }
    else if (k === 'rqok') { var nt1 = document.querySelector('[data-rqn]'); run('rq', function () { return api('POST', '/admin/api/pay-ops/' + encodeURIComponent(p[1]) + '/approve', { note: nt1 ? nt1.value : '' }); }, function (r) { return r && r.pending ? 'أُرسل إلى Paymob — بانتظار التأكيد' : 'نُفّذ الطلب في Paymob وأُبلغ صاحبه'; }); return; }
    else if (k === 'rqno') { var nt2 = document.querySelector('[data-rqn]'), v2 = nt2 ? nt2.value.trim() : ''; if (v2.length < 4) { ST.toast = ['warn', 'اكتب سبب الرفض — يراه صاحب الطلب']; paint(); return; } run('rq', function () { return api('POST', '/admin/api/pay-ops/' + encodeURIComponent(p[1]) + '/reject', { note: v2 }); }, 'رُفض الطلب وأُبلغ صاحبه'); return; }
    else if (k === 'dfsend') { var ds = DF.filter(function (d) { return d.id === p[1]; })[0]; if (!ds) return; run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'send', trx: ds.trx, kind: ds.k, party: dfPk(ds), xfer: ds.xf, title: ds.t, expected: ds.exp, actual: ds.act }); }, 'سُجّل إرسال المطالبة'); return; }
    else if (k === 'dso') ST.dso = +p[1];
    else if (k === 'dfax') ST.dfa = null;
    else if (k === 'dfdl') { api('GET', '/admin/api/pay/diffs/' + encodeURIComponent(p[1]) + '/file').then(function (j) { if (j && j.url) window.open(j.url, '_blank', 'noopener'); }).catch(function (e) { ST.toast = ['bad', e.message]; paint(); }); return; }
    else if (k === 'sf') { ST.sf = p[1]; }
    else if (k === 'seon') { setg(); var a3 = ST.modal[1].split(':'), x3 = SETG.filter(function (x) { return x.id === a3[0]; })[0].items[+a3[1]]; ST.seOn = !(ST.seOn == null ? x3[3] !== 'off' : ST.seOn); }
    else if (k === 'seok') { setg(); var x4 = SETG.filter(function (x) { return x.id === p[1]; })[0].items[+p[2]], want = ST.seOn == null ? x4[3] !== 'off' : ST.seOn, key = x4[5] || '';
      var pfp = document.querySelector('[data-pfp]'), pfv = pfp ? pfp.value.trim() : null, pfch = key === 's:par_fee' && pfv !== null && pfv !== '' && Number(pfv) !== Number(OV && OV.par_fee ? OV.par_fee.pct : NaN);
      if (pfch && !(Number(pfv) >= 0 && Number(pfv) <= 10)) { ST.toast = ['warn', 'النسبة بين 0 و10٪']; paint(); return; }
      if (want === (x4[3] !== 'off') && !pfch) { ST.modal = null; ST.seOn = null; paint(); return; }
      ST.seOn = null;
      run('se', function () { return key.indexOf('s:') === 0 ? api('POST', '/admin/api/pay/settings', { key: key.slice(2), enabled: want, num: pfch ? Number(pfv) : undefined }) : api('POST', '/admin/api/pay/methods/' + encodeURIComponent(key.slice(2)) + '/toggle', { enabled: want }); }, (want ? 'شُغّل «' : 'أُوقف «') + x4[1] + '»'); return; }
    else if (k === 'dsok') { var dd0 = DF.filter(function (d) { return d.id === p[1]; })[0], nt = document.querySelector('[data-dsn]'); if (!dd0 || ST.dso == null) return;
      run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'settle', trx: dd0.trx, kind: dd0.k, party: dfPk(dd0), xfer: dd0.xf, title: dd0.t, expected: dd0.exp, actual: dd0.act, att_path: ST.dfa && ST.dfa.path || undefined, att_name: ST.dfa && ST.dfa.name || undefined, resolution: setOpts(dd0)[ST.dso][1], wallet: setOpts(dd0)[ST.dso][4] || '', res_note: nt ? nt.value : '' }); }, 'سُوّي الفرق'); ST.dso = null; return; }
    else if (k === 'dfnok') { var gv = function (f) { var e = document.querySelector('[data-dfn="' + f + '"]'); return e ? e.value : ''; }, oo = opBy(gv('op')), ex = Number(gv('exp')), ac = Number(gv('act'));
      if (!oo || !isFinite(ex) || !isFinite(ac) || gv('exp') === '' || gv('act') === '') { ST.toast = ['warn', 'اختر العملية واكتب المتوقع والفعلي']; paint(); return; }
      var kk = gv('k'), tt = { claim: 'رسوم أعلى من المتفق عليه', amt: 'المبلغ لا يطابق المطلوب', q: 'نوع البطاقة غير مؤكد في التقرير', par: 'فرق رسوم الشريك', other: 'فرق آخر' }[kk] || 'فرق';
      run('df', function () { return api('POST', '/admin/api/pay/diffs', { act: 'save', trx: oo.trx, kind: kk, party: oo.k, xfer: oo.xf, title: tt, expected: ex, actual: ac, note: gv('note') }); }, 'سُجّل الفرق على العملية ' + oo.trx); ST.view = ['df', oo.trx + '_' + kk]; ST.stack = []; return; }
    else if (k === 'pxm') { ST.pxm = p[1]; }
    else if (k === 'jumpx') { ST.tab = p[1]; ST.pv[p[1]] = 'px'; ST.pxm = 'list'; ST.xo['x' + p[1] + p.slice(2).join(':')] = true; ST.view = null; ST.prev = null; ST.stack = []; ST.f = F0(); window.scrollTo(0, 0); }
    else if (k === 'lkx') { run('lk', function () { return api('POST', '/admin/api/pay/links/' + encodeURIComponent(p[1]) + '/cancel', {}); }, 'أُلغي الرابط'); return; }
    else if (k === 'lksend') { run('lk', function () { return api('POST', '/admin/api/pay/links/' + encodeURIComponent(p[1]) + '/send', {}); }, 'أُعيد إرسال الرابط'); return; }
    else if (k === 'lkcopy') { var lc = LK.filter(function (l) { return l.uid === p[1]; })[0]; if (lc && lc.url) { (navigator.clipboard ? navigator.clipboard.writeText(lc.url) : Promise.reject()).then(function () { ST.toast = ['ok', 'نُسخ الرابط']; paint(); }).catch(function () { window.prompt('انسخ الرابط:', lc.url); }); } return; }
    else if (k === 'fdl') { api('GET', '/admin/api/pay/reports/' + encodeURIComponent(p[1]) + '/file').then(function (j) { if (j && j.url) window.open(j.url, '_blank', 'noopener'); }).catch(function (e) { ST.toast = ['bad', e.message]; paint(); }); return; }
    else if (k === 'csv') { csv(p.slice(1)); return; }
    else if (k === 'upx') { window.__pxv.clearUp(); if (upNext()) return; ST.upq = []; ST.upn = 0; }
    else if (k === 'upcl') { window.__pxv.clearUp(); ST.upq = []; ST.upn = 0; ST.modal = null; }
    else if (k === 'upgo') { var U0 = window.__pxv.up(); if (U0 && !U0.busy) window.__pxv.upGo(paint, function () { ST.upDone = (ST.upDone || 0) + 1; if (upNext()) { ST.toast = ['ok', 'طُبّق الملف ' + (ST.upi - 1) + ' — جارٍ قراءة التالي']; return; } var n = ST.upDone; ST.upDone = 0; ST.upn = 0; ST.modal = null; ST.toast = ['ok', n > 1 ? 'طُبّقت ' + n + ' ملفات وحُفظت' : 'طُبّق التقرير وحُفظ الملف']; load(true); }); return; }
    else if (k === 'toast') { ST.modal = null; ST.toast = [p[1], p.slice(2).join(':')]; }
    else if (k === 'untoast') ST.toast = null;
    else if (k === 'refresh') { load(); return; }
    paint();
  }
  document.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('.gx [data-a], .tqn-cr [data-a]'); if (!t || t.disabled) return; ev.preventDefault(); act(t.getAttribute('data-a')); });
  /* v2079: رفع عدة تقارير معًا — كل ملف يُقرأ ويُعاين ثم يُطبَّق بالترتيب، و«×» يتخطّى الملف إلى التالي */
  function upNext() { if (!ST.upq || !ST.upq.length) return false; ST.upi = (ST.upi || 1) + 1; window.__pxv.upPick(ST.upq.shift(), paint); return true; }
  document.addEventListener('change', function (ev) { var t = ev.target; if (t && t.getAttribute && t.getAttribute('data-upf') && t.files && t.files[0]) { var fs = Array.prototype.slice.call(t.files); ST.upq = fs.slice(1); ST.upn = fs.length; ST.upi = 1; ST.upDone = 0; window.__pxv.upPick(fs[0], paint); }
    /* v2045: مرفق تسوية الفرق — يُرفع للمخزن ثم يُحفظ مع التسوية عند اعتمادها */
    if (t && t.getAttribute && t.getAttribute('data-dfa') && t.files && t.files[0]) { var fl = t.files[0];
      if (fl.size > 10 * 1024 * 1024) { ST.toast = ['warn', 'المرفق أكبر من 10 ميغابايت']; paint(); return; }
      ST.dfa = { busy: true, name: fl.name, size: fl.size }; paint();
      api('POST', '/admin/api/pay/diffs/upload-url', { type: fl.type, size: fl.size }).then(function (u) {
        return fetch(u.url, { method: 'PUT', headers: { 'Content-Type': u.mime, 'x-upsert': 'false' }, body: fl }).then(function (r) { if (!r.ok) throw new Error('تعذّر رفع المرفق — أعد المحاولة.'); ST.dfa = { path: u.path, name: fl.name, size: fl.size }; paint(); });
      }).catch(function (e) { ST.dfa = null; ST.toast = ['bad', (e && e.message) || 'تعذّر رفع المرفق.']; paint(); }); } });
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.getAttribute) return;
    if (t.getAttribute('data-q')) { ST.f.q = t.value; ST.page = 1; paint(); }
    if (ST.nw && t.getAttribute('data-nlq')) { ST.nw.q = t.value; paint(); }
    if (ST.nw && t.getAttribute('data-nlf')) { ST.nw[t.getAttribute('data-nlf')] = t.value; paint(); }
    if (t.getAttribute('data-plq') && ST.pl) { ST.pl.q = t.value; clearTimeout(window.__plT); window.__plT = setTimeout(function () { plFetch(ST.pl && ST.pl.q); }, 350); }
    if (t.getAttribute('data-plf') && ST.pl) { ST.pl[t.getAttribute('data-plf')] = t.value; clearTimeout(window.__plF); window.__plF = setTimeout(function () { var a = document.activeElement, f = a && a.getAttribute && a.getAttribute('data-plf'), pos = a && a.selectionStart; paint(); if (f) { var e2 = document.querySelector('[data-plf="' + f + '"]'); if (e2) { e2.focus(); try { e2.setSelectionRange(pos, pos); } catch (er) { void er; } } } }, 250); }
  });
  function mount(tab, sub) {
    var d = document.createElement('div'); d.className = 'gx adm-live'; d.dir = 'rtl'; root = d;
    if (window.__gxBackTo) { tab = window.__gxBackTo[0]; sub = window.__gxBackTo[1]; window.__gxBackTo = null; }
    if (tab) { ST.tab = tab; if (sub && ST.pv[tab]) ST.pv[tab] = sub; ST.f = F0(); }
    ST.view = null; ST.prev = null; ST.stack = []; ST.modal = null; ST.nw = null; /* v2086: الدخول للبوابة يفتح قائمتها لا آخر تفاصيل */
    if (!window.__gxEsc) { window.__gxEsc = 1; document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && root.isConnected && ST.view && !ST.modal) { act(ST.prev ? 'back' : ST.view[0] === 'sg' ? 'home' : 'dwx'); } }); }
    if (LOAD.st === 'idle' || LOAD.st === 'err') load(); else { setTimeout(paint, 0); load(true); }
    return d;
  }
  /* الروابط القديمة إلى «بوابة الدفع» تفتح القسم المقابل هنا */
  var OLD = { x: ['xf'], p: ['ctr', 'ops'], l: ['ctr', 'lk'], f: ['fl'], s: ['set'], j: ['xf'], k: ['ctr', 'df'] };
  window.pxvTab = function (t) { var o = OLD[t] || ['ctr', 'ops']; return mount(o[0], o[1]); };
  window.pxvOpenAt = function (t, page) { var o = OLD[t] || ['ctr', 'ops']; window.__gxBackTo = o; if (page && /^p:/.test(page)) window.__gxOpen = ['op', page.slice(2)]; try { window.__pxv.go('other', 'fin-xfer'); } catch (er) { void er; } };
  var _ld = load; load = async function (q) { await _ld(q); if (window.__gxOpen && LOAD.st === 'ok') { var v = window.__gxOpen; window.__gxOpen = null; if (opBy(v[1])) { ST.view = v; paint(); } } };
  function run0() { return mount(); }
  window.__pgwRun = run0;
  function reg() { if (window.__teraApp && typeof window.__teraApp.page === 'function') { window.__teraApp.page('fin-xfer', 'بوابة الدفع Paymob', ['bank', 'saffron'], run0, 'fin'); return true; } return false; }
  if (!reg()) { (window.__crqQ = window.__crqQ || []).push(reg); }
  window.__gxAct = act; window.__gxPaint = paint; window.__gxLoad = load;
})();
