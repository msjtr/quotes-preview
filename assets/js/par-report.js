/* تقارير الشركاء — نواة واحدة للحساب والمستند (بلا واجهة ولا شبكة):
 *   build(D) ← صفوف القاعدة كما هي (par_my_* · admin_par_*) وتعيد أرقام كل قسم.
 *   doc(R, tab) ← أقسام المستند بالأرقام نفسها؛ يرسمها القالب الرسمي في الخادم (d3doc.reportPages).
 * النسخة نفسها حرفيًا في المتصفح (assets/js/par-report.js) والخادم (server/lib/parreport.js) — tests/par_report_t.js يفشل إن اختلفتا.
 * الأقسام: pos المركز المالي · inv المشاركات · prf الأرباح · mv حركة المحفظة · opp إيراد المنصة (للإدارة فقط). */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.TeraParReport = f(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
var SECS = { pos: 'المركز المالي', inv: 'المشاركات', prf: 'الأرباح', mv: 'حركة المحفظة', opp: 'إيراد المنصة' };
var CT = { pending: 'قيد الانتظار', active: 'نشط', extended: 'ممدد', suspended: 'موقوف', completed: 'مكتمل', ended: 'منتهي', cancelled: 'ملغى', closed: 'مغلق' };
var LIVE = ['active', 'extended', 'suspended'], DONE = ['completed', 'ended', 'closed'];
/* نوع الحركة في المحفظة: [المفتاح, الاسم] — رد رأس المال وحده لا مع المشاركة */
var MV = [['deposit', 'إيداعات'], ['profit', 'أرباح'], ['capital', 'رأس مال أُعيد'], ['cancel', 'إلغاء مشاركات'], ['participation', 'مشاركات من الإيداعات'], ['reinvest', 'أرباح حُوّلت إلى رأس مال'], ['recap', 'مشاركات من رأس مال أُعيد استثماره'], ['withdrawal', 'سحب إلى الحساب البنكي'], ['refund', 'استرداد إيداعات'], ['fee', 'رسوم'], ['diff', 'فروقات التحويل'], ['deduction', 'تسويات الإدارة']];
var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
function add(L, f) { return r2((L || []).reduce(function (a, x) { return a + (Number(f(x)) || 0); }, 0)); }
/* التاريخ بتوقيت الرياض (UTC+3 ثابت) — الحركة بعد التاسعة مساءً UTC تُحسب لليوم والشهر الصحيحين */
function dy(t) { if (!t) return ''; var s = String(t); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; var d = new Date(s); return isNaN(d) ? s.slice(0, 10) : new Date(d.getTime() + 108e5).toISOString().slice(0, 10); }
function n2(x) { var n = r2(x); if (!n) n = 0; return n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }
function mAr(m) { return MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
function kOf(l) { return l.kind === 'participation' && l.direction === 'credit' ? (l.ref_type === 'schedule' ? 'capital' : 'cancel') : l.kind; }
/* مصدر رأس مال المشاركة: [المفتاح, الاسم] */
var SRC = { dep: 'من الإيداعات', prf: 'من أرباح حُوّلت إلى رأس مال', cap: 'من رأس مال أُعيد استثماره', out: 'دُفع خارج المحفظة' };
/* يتتبّع مال كل شريك يومًا بيوم: ما دخل محفظته من إيداع وأرباح ورأس مال عائد، ومن أيها دُفعت كل مشاركة (ما دخل في اليوم نفسه يُحسب قبل ما خرج) */
function fundOf(L) { var U = {}, F = {};
  L.filter(function (l) { return l.wallet !== false; }).slice().sort(function (a, b) { return dy(a.at).localeCompare(dy(b.at)) || (a.direction === b.direction ? 0 : a.direction === 'credit' ? -1 : 1) || Number(a.id) - Number(b.id); }).forEach(function (l) {
    var u = pid(l), P = U[u] = U[u] || { dep: 0, prf: 0, cap: 0, wd: 0, pt: 0, oth: 0 }, k = kOf(l), v = r2(l.amount);
    if (l.direction === 'credit') { var to = k === 'profit' ? 'prf' : k === 'capital' ? 'cap' : 'dep'; P[to] = r2(P[to] + v); return; }
    var t = (l.d || {}).wd_type, ord = k === 'withdrawal' && t === 'profit' ? ['prf', 'dep', 'cap'] : k === 'withdrawal' && t === 'capital' ? ['cap', 'dep', 'prf'] : ['dep', 'cap', 'prf'], got = {};
    ord.forEach(function (x) { var q = Math.min(P[x], v); if (q > 0) { P[x] = r2(P[x] - q); v = r2(v - q); got[x] = q; } }); if (v > 0) got.out = v; if (got.prf) { var to2 = k === 'withdrawal' ? 'wd' : k === 'participation' ? 'pt' : 'oth'; P[to2] = r2(P[to2] + got.prf); }
    if (k === 'participation') F[l.id] = got; });
  return { F: F, U: U }; }
function dayN(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function addMon(d, n) { var y = +d.slice(0, 4), m = +d.slice(5, 7) - 1 + n, q = +d.slice(8, 10), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(q, last))).toISOString().slice(0, 10); }
/* «تنتهي خلال شهر»: باقٍ على نهايتها شهر أو أقل · «انتهت»: مضت نهايتها ورأس مالها ما زال قائمًا */
function endOf(c, today) { var e = dy(c.end_date || c.maturity_date); if (!e || LIVE.indexOf(c.status) < 0) return null; var n = dayN(today, e); return n < 0 ? { end: e, days: n, over: true } : e <= addMon(today, 1) ? { end: e, days: n } : null; }
function pid(x) { return x.user_id || (x.partner && x.partner.id) || ''; }

/* المرشّحات: st الحالة (live·done·pend·soon) · opp الفرصة · src مصدر رأس المال · pk نوع الأرباح · mk نوع الحركة · md دخل/خرج · from/to الفترة
 * D: { admin, today, partners:[{id,full_name,tera_id,balance,available,held,pending,joins,test}], user, tests:{id:1}, ctrs, sch, led|null, opps, clr:{oppId:report}, from, to, st, opp } */
function build(D) {
  var T = D.tests || {}, today = D.today || dy(new Date().toISOString()), one = D.admin ? D.user || '' : '*';
  /* النطاق: شريك محدد، أو كل الشركاء بلا الحسابات التجريبية */
  var inU = function (id) { return one === '*' ? true : one ? id === one : !T[id]; };
  var PS = (D.partners || []).filter(function (p) { return one === '*' || inU(p.id); });
  var C = (D.ctrs || []).filter(function (c) { return inU(pid(c)); }), okC = {}, cBy = {};
  C.forEach(function (c) { cBy[c.id] = c; if (c.status !== 'cancelled' && c.status !== 'pending') okC[c.id] = 1; });
  var X = (D.sch || []).filter(function (s) { return inU(pid(s) || (cBy[s.contract_id] ? pid(cBy[s.contract_id]) : one)) && s.status !== 'cancelled' && okC[s.contract_id]; });
  var L = D.led ? D.led.filter(function (l) { return inU(pid(l) || one); }) : null;
  var capBack = {}; X.forEach(function (s) { if (s.status === 'paid') capBack[s.contract_id] = r2((capBack[s.contract_id] || 0) + (Number(s.capital) || 0)); });

  var FO = L ? fundOf(L) : { F: {}, U: {} }, FD = FO.F, fBy = {}; (L || []).forEach(function (l) { if (l.wallet !== false && kOf(l) === 'participation' && l.direction === 'debit' && l.ref_type === 'contract') { var o = fBy[l.ref_id] = fBy[l.ref_id] || {}, g = FD[l.id] || {}; Object.keys(g).forEach(function (k) { o[k] = r2((o[k] || 0) + g[k]); }); } });
  var inv = C.filter(function (c) { return c.status !== 'cancelled'; }).map(function (c) {
    var S = X.filter(function (s) { return s.contract_id === c.id; }), pend = c.status === 'pending', cap = r2(c.amount), back = capBack[c.id] || 0;
    var got = add(S.filter(function (s) { return s.status === 'paid'; }), function (s) { return s.profit; }), rem = add(S.filter(function (s) { return s.status !== 'paid'; }), function (s) { return s.profit; });
    var nx = S.filter(function (s) { return s.status !== 'paid' && Number(s.profit) > 0; }).sort(function (a, b) { return String(a.due_date).localeCompare(String(b.due_date)); })[0], b = (S[0] || {}).ct || {};
    return { id: c.id, no: c.req_no, user: pid(c), name: (c.partner && c.partner.full_name) || '', opp: (c.opp && c.opp.opp_no) || '', title: (c.opp && c.opp.title) || '', type: (c.opp && (c.opp.opp_type_label || c.opp.opp_type)) || '', ty: (c.opp && c.opp.opp_type) || '', status: c.status, stT: CT[c.status] || c.status,
      g: pend ? 'pend' : LIVE.indexOf(c.status) >= 0 ? 'live' : 'done', start: b.start || '', end: c.maturity_date || c.end_date || '', shares: Number(c.shares) || 0, cap: cap, back: back, left: pend || LIVE.indexOf(c.status) < 0 ? 0 : r2(cap - back), total: r2(c.total_profit), got: got, rem: pend ? r2(c.total_profit) : rem, next: nx ? nx.due_date : '', nextV: nx ? r2(nx.profit) : 0, n: S.length, nPaid: S.filter(function (s) { return s.status === 'paid'; }).length,
      price: r2(c.share_price), months: Number(b.months) || 0, first: c.first_profit_date || b.first || '', ct: b, soon: endOf(c, today), renew: c.renew_choice || '', fund: pend || !L ? null : fBy[c.id] || { out: cap },
      sched: S.slice().sort(function (x, y) { return Number(x.seq) - Number(y.seq); }).map(function (s) { var pd = s.status === 'paid', e = pd && L ? L.filter(function (l) { return l.kind === 'profit' && l.ref_type === 'schedule' && l.ref_id === s.id; })[0] : null; return { seq: s.seq, due: dy(s.due_date), v: r2(s.profit), cap: r2(s.capital), at: pd ? dy(e ? e.at : (s.hw && s.hw.at) || s.paid_at) : '', st: pd ? 'paid' : dy(s.due_date) <= today ? 'due' : 'next' }; }) };
  });
  var exec = inv.filter(function (c) { return c.g !== 'pend'; });
  var led = function (k, dir, id) { return add((L || []).filter(function (l) { return l.wallet !== false && kOf(l) === k && (!dir || l.direction === dir) && (!id || pid(l) === id || !pid(l)); }), function (l) { return l.amount; }); };

  /* المركز المالي — لكل شريك: أين ماله الآن، ومن أين تكوّن */
  var pos = PS.map(function (p) {
    var I = exec.filter(function (c) { return one === '*' || c.user === p.id; }), fin = p.balance != null, id = one === '*' ? '' : p.id;
    var o = { id: p.id, name: p.full_name || '', tera: p.tera_id || '', test: !!T[p.id], fin: fin, bal: fin ? r2(p.balance) : null, avail: fin ? r2(p.available) : null, joins: r2(p.joins), held: fin ? r2((Number(p.held) || 0) - (Number(p.joins) || 0)) : null, wdp: fin ? r2(p.pending) : null,
      cap: add(I, function (c) { return c.left; }), capFx: add(I.filter(function (c) { return c.ty !== 'partnership'; }), function (c) { return c.left; }), capCl: add(I.filter(function (c) { return c.ty === 'partnership'; }), function (c) { return c.left; }), nLive: I.filter(function (c) { return c.g === 'live'; }).length,
      got: add(I, function (c) { return c.got; }), rem: add(I, function (c) { return c.rem; }) };
    o.total = fin ? r2(o.bal + o.cap) : null;
    if (L && fin) {
      o.dep = r2(led('deposit', 'credit', id) - led('refund', 'debit', id)); o.wd = led('withdrawal', 'debit', id);
      o.fee = r2(led('fee', 'debit', id) - led('fee', 'credit', id));
      o.adj = r2(led('diff', 'credit', id) - led('diff', 'debit', id) + led('deduction', 'credit', id) - led('deduction', 'debit', id));
      o.prf = led('profit', 'credit', id);
      /* مشاركات سجّلتها الإدارة بلا خصم من المحفظة: رأس مالها دخل من خارجها */
      o.out = r2(add(I, function (c) { return c.cap; }) - (led('participation', 'debit', id) - led('cancel', 'credit', id)));
      ['dep', 'prf', 'cap', 'out'].forEach(function (k) { o['f_' + k] = add(I, function (c) { return (c.fund || {})[k]; }); }); ['dep', 'prf', 'cap', 'out'].forEach(function (k) { o['l_' + k] = add(I, function (c) { return c.left && c.cap ? ((c.fund || {})[k] || 0) * c.left / c.cap : 0; }); });
      /* الأرباح المستلمة: ما سُحب منها، وما حُوّل إلى رأس مال، وما بقي في المحفظة */
      var uk = one === '*' ? Object.keys(FO.U)[0] : p.id, U0 = FO.U[uk]; o.use = U0 && o.prf ? { wd: U0.wd, pt: U0.pt, oth: U0.oth, left: r2(o.prf - U0.wd - U0.pt - U0.oth) } : null; o.ptNo = I.filter(function (c) { return (c.fund || {}).prf > 0; }).map(function (c) { return c.no; });
      o.gap = r2(o.total - (o.dep + o.prf + o.out + o.adj - o.wd - o.fee));
    }
    return o; });

  /* الأرباح بالأشهر — المستلم بشهر دخوله، والمتبقي بشهر استحقاقه */
  var cN = {}; X.forEach(function (s) { cN[s.contract_id] = (cN[s.contract_id] || 0) + 1; });
  var inP = function (d) { return (!D.from || d >= D.from) && (!D.to || d <= D.to); }, PM = {};
  var pm = function (m) { return (PM[m] = PM[m] || { m: m, got: 0, rem: 0, late: 0, items: [] }); };
  X.forEach(function (s) { var v = r2(s.profit); if (!v) return; var paid = s.status === 'paid'; if (D.opp && D.opp !== 'all' && ((cBy[s.contract_id] || {}).opp || {}).opp_no !== D.opp) return; if ((D.pk === 'got' && !paid) || (D.pk === 'rem' && paid)) return; var d = paid ? dy((s.hw && s.hw.at) || s.paid_at || s.due_date) : dy(s.due_date);
    if (paid && L) { var e = L.filter(function (l) { return l.kind === 'profit' && l.ref_type === 'schedule' && l.ref_id === s.id; })[0]; if (e) d = dy(e.at); }
    if (!d || !inP(d)) return; var c = cBy[s.contract_id] || {}, o = pm(d.slice(0, 7)); if (paid) o.got = r2(o.got + v); else { o.rem = r2(o.rem + v); if (d <= today) o.late = r2(o.late + v); }
    o.items.push({ cid: s.contract_id, no: c.req_no || s.req_no, name: (c.partner && c.partner.full_name) || '', seq: s.seq, n: (cN[s.contract_id] || 0), opp: ((c.opp || {}).opp_no) || '', due: dy(s.due_date), date: d, v: v, st: paid ? 'paid' : d <= today ? 'due' : 'next' }); });
  var prf = Object.keys(PM).sort().map(function (m) { PM[m].items.sort(function (a, b) { return a.date.localeCompare(b.date) || String(a.no).localeCompare(String(b.no)); }); return PM[m]; });

  /* حركة المحفظة بالأشهر — رصيد أول المدة وما دخل وما خرج ورصيد آخرها */
  var mv = null, open0 = 0, mvF = false;
  if (L) { var W = L.filter(function (l) { return l.wallet !== false; }).slice().sort(function (a, b) { return String(a.at).localeCompare(String(b.at)) || Number(a.id) - Number(b.id); }), MM = {}, run = 0;
    /* دفعة المشاركة الواحدة تُقسم حسب مصدرها، فيظهر رأس المال الذي دخل من الأرباح باسمه */
    var FK = { dep: 'participation', out: 'participation', prf: 'reinvest', cap: 'recap' }, mkOn = D.mk && D.mk !== 'all', mdOn = D.md && D.md !== 'all'; mvF = !!(mkOn || mdOn);
    W.forEach(function (l) { var d = dy(l.at), cr = l.direction === 'credit', v0 = r2(l.amount), before = run, k0 = kOf(l); run = r2(run + (cr ? v0 : -v0)); if (D.from && d < D.from) { open0 = run; return; } if (!inP(d)) { run = before; return; }
      var g = k0 === 'participation' ? FD[l.id] || { dep: v0 } : null, parts = {}; if (g) Object.keys(g).forEach(function (x) { parts[FK[x]] = r2((parts[FK[x]] || 0) + g[x]); }); else parts[k0] = v0;
      var m = d.slice(0, 7), o = MM[m] = MM[m] || { m: m, open: before, inn: 0, out: 0, n: 0, k: {}, items: [] }; o.close = run;
      Object.keys(parts).forEach(function (k) { var v = parts[k]; if ((mkOn && k !== D.mk) || (mdOn && (D.md === 'in') !== cr)) return; var q = o.k[k] = o.k[k] || { inn: 0, out: 0, n: 0 }; q.n++; o.n++; if (cr) { o.inn = r2(o.inn + v); q.inn = r2(q.inn + v); } else { o.out = r2(o.out + v); q.out = r2(q.out + v); }
        o.items.push({ k: k, l: l, d: d, v: v, cr: cr, bal: run, name: (l.partner && l.partner.full_name) || '' }); }); });
    mv = Object.keys(MM).sort().filter(function (m) { return MM[m].n; }).map(function (m) { var o = MM[m]; o.rows = MV.filter(function (k) { return o.k[k[0]]; }).map(function (k) { return Object.assign({ k: k[0], t: k[1] }, o.k[k[0]]); }); return o; }); }

  /* إيراد المنصة — الفرص المرتبطة بعملاء: من موّل، ونصيب الشركاء، ومن أي بند خرج، وما بقي للمنصة */
  var opp = !D.admin ? null : (D.opps || []).filter(function (o) { return o.alloc; }).map(function (o) {
    var all = (D.ctrs || []).filter(function (c) { return (c.opp_id || (c.opp && c.opp.id)) === o.id && c.status !== 'cancelled' && c.status !== 'pending'; }), mine = all.filter(function (c) { return inU(pid(c)); }); if (!mine.length) return null;
    var a = o.alloc, q = (D.clr || {})[o.id] || {}, g = q.collected || null, w = q.partners || null;
    var z = { id: o.id, no: o.opp_no, title: o.title || '', cc: a.cc_no || '', risk: [o.risk_label, o.risk_to_label].filter(function (x, i, A) { return x && A.indexOf(x) === i; }).join(' – '), total: r2(a.total), cap: r2(a.cap), prf: r2(a.profit), vat: r2(a.vat), net: r2(a.platform),
      items: (a.items || []).filter(function (x) { return Number(x.take) > 0; }).map(function (x) { return { t: x.t, amt: r2(x.amt), take: r2(x.take), keep: r2(x.keep) }; }), lump: r2(a.lump), partners: all.map(function (c) { return { name: (c.partner && c.partner.full_name) || '—', no: c.req_no, cap: r2(c.amount), prf: r2(c.total_profit) }; }),
      n: q.n || Number(a.n) || 0, paidN: q.paid_n || 0, col: g ? { total: r2(g.total), cap: r2(g.cap), prf: r2(g.profit), vat: r2(g.vat), net: r2(g.platform) } : null, paid: w ? r2((Number(w.paid_cap) || 0) + (Number(w.paid_profit) || 0)) : null };
    z.gap = r2(z.total - z.cap - z.prf - z.vat - z.net); return z; }).filter(Boolean);

  var fin = pos.length && pos.every(function (p) { return p.fin; }), s1 = function (k) { return add(pos, function (p) { return p[k]; }); };
  var fInv = inv.filter(function (c) { return (!D.st || D.st === 'all' ? c.g !== 'pend' : D.st === 'soon' ? !!c.soon : c.g === D.st) && (!D.src || D.src === 'all' || (c.fund || {})[D.src] > 0) && (!D.opp || D.opp === 'all' || c.opp === D.opp); });
  var posA = pos; if (!one && D.pf && D.pf !== 'all') posA = pos.filter(function (p) { return D.pf === 'cap' ? p.cap > 0 : D.pf === 'nocap' ? !p.cap : D.pf === 'bal' ? p.bal > 0 : true; });
  var s2 = function (k) { return add(posA, function (p) { return p[k]; }); };
  return { flt: fltT(D), admin: !!D.admin, first: L ? L.filter(function (l) { return l.wallet !== false; }).map(function (l) { return dy(l.at); }).sort()[0] || '' : '', single: one === '*' || !!one, who: one === '*' || one ? pos[0] || null : null, today: today, from: D.from || '', to: D.to || '', fin: !!fin, st: D.st || 'all', pk: D.pk || 'all', oppF: D.opp || 'all',
    kpi: { bal: fin ? s1('bal') : null, cap: s1('cap'), got: s1('got'), rem: s1('rem') }, nP: pos.length, pos: posA, posT: { bal: fin ? s2('bal') : null, cap: s2('cap'), total: fin ? r2(s2('bal') + s2('cap')) : null, got: s2('got'), rem: s2('rem') },
    inv: fInv, invT: { n: fInv.length, cap: add(fInv, function (c) { return c.cap; }), left: add(fInv, function (c) { return c.left; }), total: add(fInv, function (c) { return c.total; }), got: add(fInv, function (c) { return c.got; }), rem: add(fInv, function (c) { return c.rem; }) }, invN: { live: inv.filter(function (c) { return c.g === 'live'; }).length, done: inv.filter(function (c) { return c.g === 'done'; }).length, pend: inv.filter(function (c) { return c.g === 'pend'; }).length, soon: inv.filter(function (c) { return c.soon; }).length }, soon: inv.filter(function (c) { return c.soon; }), opps: inv.map(function (c) { return [c.opp, c.title]; }).filter(function (x, i, A) { return x[0] && A.findIndex(function (y) { return y[0] === x[0]; }) === i; }),
    prf: prf, prfT: { got: add(prf, function (m) { return m.got; }), rem: add(prf, function (m) { return m.rem; }), late: add(prf, function (m) { return m.late; }) },
    mv: mv, mvF: mvF, mvT: mv ? { open: open0, inn: add(mv, function (m) { return m.inn; }), out: add(mv, function (m) { return m.out; }), close: mv.length ? mv[mv.length - 1].close : open0, k: MV.map(function (k) { return { t: k[1], inn: add(mv, function (m) { return (m.k[k[0]] || {}).inn; }), out: add(mv, function (m) { return (m.k[k[0]] || {}).out; }), n: add(mv, function (m) { return (m.k[k[0]] || {}).n; }) }; }).filter(function (x) { return x.n; }) } : null,
    opp: opp, oppT: opp ? { total: add(opp, function (o) { return o.total; }), cap: add(opp, function (o) { return o.cap; }), prf: add(opp, function (o) { return o.prf; }), vat: add(opp, function (o) { return o.vat; }), net: add(opp, function (o) { return o.net; }) } : null };
}

var ST = { live: 'المشاركات القائمة', done: 'المشاركات المنتهية', pend: 'قيد الانتظار', soon: 'تنتهي خلال شهر' }, PF = { cap: 'لهم رأس مال قائم', nocap: 'بلا رأس مال قائم', bal: 'لهم رصيد في المحفظة' };
/* ما طُبّق من تصفية، ليُكتب في المستند: [الأقسام, النص] */
function fltT(D) { var on = function (k) { return D[k] && D[k] !== 'all'; }, M = MV.filter(function (k) { return k[0] === D.mk; })[0], P0 = ['pos', 'inv'];
  return [on('st') && ST[D.st] ? [P0, ST[D.st]] : null, on('opp') ? [['pos', 'inv', 'prf'], D.opp] : null, on('src') && SRC[D.src] ? [P0, SRC[D.src]] : null, on('mk') && M ? [['mv'], M[1]] : null, on('md') ? [['mv'], D.md === 'in' ? 'الدخل فقط' : 'الخرج فقط'] : null, on('pf') && D.admin && !D.user && PF[D.pf] ? [['pos'], PF[D.pf]] : null].filter(Boolean); }

/* أين المال الآن · من أين تكوّن — صفوف واحدة للشاشة والمستند */
function posLines(p, admin) {
  var parts = !!(p.joins || p.held || p.wdp), both = !!(p.capFx && p.capCl); /* المكوّن الوحيد لا يُكتب مرتين */
  var LS = { dep: 'رأس مال من الإيداعات', prf: 'أرباح حُوّلت إلى رأس مال', cap: 'رأس مال أُعيد استثماره', out: 'رأس مال دُفع خارج المحفظة' }, ks = ['dep', 'prf', 'cap', 'out'].filter(function (k) { return p['l_' + k]; });
  var split = ks.length > 1 ? ks.map(function (k) { return [LS[k], p['l_' + k]]; }) : both ? [['رأس مال في شراكات العائد الثابت', p.capFx], ['رأس مال في شراكات مرتبطة بعملاء', p.capCl]] : [];
  var now = [parts ? ['متاح في المحفظة', p.avail] : null, p.joins ? ['محجوز للمشاركة في الفرص', p.joins] : null, p.held ? ['معلّق بقرار الإدارة', p.held] : null, p.wdp ? ['سحب قيد التنفيذ', p.wdp] : null, [parts ? 'رصيد المحفظة' : 'رصيد المحفظة — متاح كله', p.bal, 's']].concat(split, [['رأس المال القائم', p.cap, 's'], ['إجمالي المركز المالي', p.total, 't']]).filter(Boolean);
  var src = p.dep == null ? null : [['إيداعات', p.dep, '', 'in'], ['أرباح مستلمة', p.prf, '', 'in'], p.out ? ['رأس مال دُفع خارج المحفظة', p.out, '', 'in'] : null, p.adj ? ['منح وتسويات', p.adj, '', p.adj > 0 ? 'in' : 'out'] : null, ['سُحب إلى الحساب البنكي', p.wd, '', 'out'], p.fee ? ['رسوم', p.fee, '', 'out'] : null, admin || p.gap === 0 ? ['الصافي', r2(p.total - p.gap), 't'] : null].filter(Boolean);
  /* الأرباح المستلمة: أين ذهبت */
  var u = p.use, prf = !u ? null : [['سُحبت إلى الحساب البنكي', u.wd], ['حُوّلت إلى رأس مال', u.pt], u.oth ? ['رسوم وخصومات', u.oth] : null, ['باقية في المحفظة', u.left], ['الأرباح المستلمة', p.prf, 't']].filter(Boolean);
  return { now: now, src: src, prf: prf }; }
function fundT(c) { var f = c.fund || {}, K = Object.keys(SRC).filter(function (k) { return f[k]; }); return K.length === 1 ? SRC[K[0]] : K.map(function (k) { return SRC[k] + ' ' + n2(f[k]); }).join(' · '); }
/* عنوان الحركة ومرجعها من تفاصيل القيد نفسه */
function mvX(i) { var l = i.l, d = l.d || {}, W = { profit: 'سحب أرباح', capital: 'سحب رأس مال', wallet: 'سحب رصيد' };
  var t = i.k === 'deposit' ? 'إيداع' : i.k === 'profit' ? 'أرباح' + (d.seq ? ' الدفعة ' + d.seq + (d.n ? ' من ' + d.n : '') : '') : i.k === 'capital' ? 'رأس مال أُعيد' : i.k === 'participation' ? 'مشاركة من الإيداعات' : i.k === 'reinvest' ? 'أرباح حُوّلت لرأس مال' : i.k === 'recap' ? 'مشاركة من رأس مال عائد' : i.k === 'withdrawal' ? W[d.wd_type] || 'سحب إلى الحساب البنكي' : i.k === 'cancel' ? 'إلغاء مشاركة' : i.k === 'refund' ? 'استرداد إيداع' : i.k === 'fee' ? 'رسوم' : i.k === 'diff' ? 'فروقات التحويل' : 'تسوية';
  return { t: t, ref: d.req_no || '', opp: d.opp_no || '' }; }
/* عمليات الكشف: ما تكرّر في اليوم نفسه للمشاركة نفسها سطر واحد، والدخل قبل الخرج، والرصيد بعد كل سطر متصل */
function seqT(L) { L = L.filter(Boolean).sort(function (a, b) { return a - b; }); var run = L.every(function (v, i) { return !i || v === L[i - 1] + 1; }); return !L.length ? '' : L.length === 1 ? 'الدفعة ' + L[0] : run ? 'الدفعات ' + L[0] + ' إلى ' + L[L.length - 1] : 'الدفعات ' + L.join('، '); }
var OPT = { deposit: 'إيداع في المحفظة', profit: 'أرباح المشاركة', capital: 'رجوع رأس مال المشاركة', cancel: 'إلغاء المشاركة', participation: 'مشاركة جديدة', reinvest: 'مشاركة جديدة من الأرباح', recap: 'مشاركة جديدة من رأس مال عائد', withdrawal: 'سحب إلى الحساب البنكي', refund: 'استرداد إيداع', fee: 'رسوم', diff: 'فروقات تحويل', deduction: 'تسوية من الإدارة' };
function ops(R, M) { var one = R.single, out = []; (M || R.mv || []).forEach(function (m) { var D = {}, ks = [];
    m.items.forEach(function (i) { var x = mvX(i), d = i.l.d || {}, u = one ? '' : i.name, key = [i.d, u, i.k, i.cr ? 1 : 0, x.ref].join('|'), g = D[key]; if (!g) { g = D[key] = { d: i.d, k: i.k, cr: i.cr, v: 0, ref: x.ref, opp: x.opp, name: i.name, n: 0, seq: [], o: ks.length }; ks.push(g); } g.v = r2(g.v + i.v); g.n++; if (i.k === 'profit' && d.seq) g.seq.push(Number(d.seq)); });
    ks.sort(function (a, b) { return a.d.localeCompare(b.d) || (a.cr === b.cr ? a.o - b.o : a.cr ? -1 : 1); }); var run = m.open;
    ks.forEach(function (g) { run = r2(run + (g.cr ? g.v : -g.v)); g.bal = one && !R.mvF ? run : null; g.t = OPT[g.k] + (g.ref ? ' ' + g.ref : ''); g.s = seqT(g.seq); out.push(g); }); });
  return out; }
/* ═══ أقسام المستند — بيانات بلا شكل؛ الشكل من القالب الرسمي للمنصة وحده (server/lib/d3doc.js) ═══
 * القسم: { t, ic, pairs:[[اسم، قيمة]], tots:[[اسم، قيمة، 'gt']] } أو { t, ic, head, rows, foot } */
function sar(v) { return v == null ? '—' : n2(v) + ' ريال'; }
function nz(v) { return v ? n2(v) : '—'; }
function dmy(v) { var d = dy(v); return d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '—'; }
var PST = { paid: 'مستلمة', due: 'حلّ موعدها', next: 'قادمة' };
function daysT(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n + (n % 100 >= 3 && n % 100 <= 10 ? ' أيام' : ' يومًا'); }
function srcS(c) { var S1 = { dep: 'إيداعات', prf: 'أرباح محوّلة', cap: 'رأس مال عائد', out: 'خارج المحفظة' }, f = c.fund || {}, K = Object.keys(S1).filter(function (k) { return f[k]; }); return K.length ? K.map(function (k) { return S1[k]; }).join(' و') : '—'; }
function capDoc(R) { var L = R.inv.filter(function (c) { return c.fund; }), who = R.admin && !R.single; return !L.length ? [] : [{ t: 'رأس المال في الفرص ومصدره', ic: 'pct', head: [who ? 'الشريك' : 'الفرصة', 'المشاركة', 'تاريخ الدخول', 'رأس المال', 'مصدره', 'القائم'], rows: L.map(function (c) { return [who ? c.name : c.opp, c.no, dmy(c.start), n2(c.cap), fundT(c), n2(c.left)]; }), foot: ['الإجمالي', '', '', n2(add(L, function (c) { return c.cap; })), '', n2(add(L, function (c) { return c.left; }))] }]; }
var DOC = {
  pos: function (R, solo) { if (!R.pos.length) return []; var cd = solo ? capDoc(R) : [];
    if (R.single) { var p = R.pos[0]; if (!p.fin) return [{ t: SECS.pos, ic: 'shield', note: 'الأرقام المالية لصاحب صلاحية مالية الشركاء.' }]; var Q = posLines(p, R.admin), pick = function (L) { return L.filter(function (x) { return x[2] !== 't'; }).map(function (x) { return [x[0].split(' — ')[0], sar(x[1])]; }); };
      return [{ t: 'المركز المالي — أين المال الآن', ic: 'card', pairs: pick(Q.now), tots: [['إجمالي المركز المالي', sar(p.total), 'gt']] }].concat(Q.src ? [{ t: 'المركز المالي — مصدره', ic: 'list', head: ['البند', 'دخل (ريال)', 'خرج (ريال)'], rows: Q.src.filter(function (x) { return x[2] !== 't'; }).map(function (x) { return x[3] === 'out' ? [x[0], '—', n2(Math.abs(x[1]))] : [x[0], n2(x[1]), '—']; }), foot: Q.src.some(function (x) { return x[2] === 't'; }) ? ['الصافي', n2(r2(p.total - p.gap)), ''] : null }] : []).concat(Q.prf ? [{ t: 'الأرباح المستلمة — أين ذهبت', ic: 'cal', pairs: pick(Q.prf), tots: [['الأرباح المستلمة', sar(p.prf), 'gt']] }] : [], cd); }
    return [{ t: SECS.pos, ic: 'users', head: ['الشريك', 'رقم الحساب', 'رصيد المحفظة', 'رأس المال القائم', 'إجمالي المركز', 'أرباح مستلمة', 'أرباح متبقية'], rows: R.pos.map(function (p) { return [p.name || '—', p.tera, p.bal == null ? '—' : n2(p.bal), n2(p.cap), p.total == null ? '—' : n2(p.total), n2(p.got), n2(p.rem)]; }), foot: ['الإجمالي', '', R.posT.bal == null ? '—' : n2(R.posT.bal), n2(R.posT.cap), R.posT.total == null ? '—' : n2(R.posT.total), n2(R.posT.got), n2(R.posT.rem)] }].concat(cd); },
  inv: function (R) { var who = R.admin && !R.single;
    return [{ t: SECS.inv, ic: 'doc', head: ['المشاركة', who ? 'الشريك' : 'الفرصة', 'الحالة', 'البداية', 'النهاية', 'رأس المال', 'الأرباح', 'المستلم', 'المتبقي'], rows: R.inv.map(function (c) { return [c.no, who ? c.name || '—' : c.opp || '—', c.stT, dmy(c.start), dmy(c.end), n2(c.cap), n2(c.total), n2(c.got), n2(c.rem)]; }), foot: R.inv.length ? ['الإجمالي', '', '', '', '', n2(R.invT.cap), n2(R.invT.total), n2(R.invT.got), n2(R.invT.rem)] : null, none: 'لا مشاركات في هذا النطاق.' }].concat(R.inv.length ? [{ t: 'تفاصيل المشاركات', ic: 'list', head: ['المشاركة', 'الأسهم', 'قيمة السهم', 'يعود كاملًا', 'مصدر رأس المال', 'الدفعات', 'القادمة', 'الباقي'], rows: R.inv.map(function (c) { return [c.no, c.shares ? String(c.shares) : '—', c.price ? n2(c.price) : '—', n2(r2(c.cap + c.total)), srcS(c), c.n ? c.nPaid + ' من ' + c.n : '—', c.next ? dmy(c.next) : '—', c.g !== 'live' ? c.stT : c.soon && c.soon.over ? 'انتهت المدة' : c.end ? daysT(dayN(R.today, dy(c.end))) : '—']; }) }] : []); },
  prf: function (R, solo) { var g = R.pk !== 'rem', w = R.pk !== 'got', cut = function (A) { return A.filter(function (x, i) { return i < 2 || (i === 2 ? g : w); }); };
    if (solo && R.prf.length) { var wh = R.admin && !R.single; return [{ t: 'ملخص الأرباح', ic: 'cal', pairs: [g ? ['أرباح مستلمة', sar(R.prfT.got)] : null, w ? ['أرباح متبقية', sar(R.prfT.rem)] : null].filter(Boolean) }, { t: 'الدفعات', ic: 'list', head: [wh ? 'الشريك' : 'الفرصة', 'المشاركة', 'الدفعة', 'الاستحقاق', 'الاستلام', 'الحالة', 'المبلغ (ريال)'], rows: R.prf.reduce(function (a, m) { return a.concat(m.items); }, []).map(function (x) { return [wh ? x.name : x.opp || '—', x.no, x.seq + (x.n ? ' من ' + x.n : ''), dmy(x.due), x.st === 'paid' ? dmy(x.date) : '—', PST[x.st], n2(x.v)]; }) }]; }
    return [{ t: g && w ? SECS.prf : g ? 'الأرباح المستلمة' : 'الأرباح المتبقية', ic: 'cal', head: cut(['الشهر', 'عدد الدفعات', 'مستلمة (ريال)', 'متبقية (ريال)']), rows: R.prf.map(function (m) { return cut([mAr(m.m), String(m.items.length), nz(m.got), nz(m.rem)]); }), foot: R.prf.length ? cut(['الإجمالي', String(R.prf.reduce(function (a, m) { return a + m.items.length; }, 0)), n2(R.prfT.got), n2(R.prfT.rem)]) : null, none: 'لا أرباح في هذه الفترة.' }]; },
  /* كشف الحساب البنكي: افتتاحي + دائن − مدين = ختامي، ثم العمليات بالتاريخ والمرجع والرصيد — الشكل في القالب (d3doc bank) */
  mv: function (R, solo) { if (!R.mv) return [{ t: 'كشف الحساب', ic: 'card', note: 'حركة المحفظة لصاحب صلاحية مالية الشركاء.' }];
    var who = R.admin && !R.single, O = ops(R), F = R.mvF || who, T = R.mvT, x2 = span2(R), S = {}, NM = [['deposit', 'إيداعات'], ['profit', 'أرباح'], ['capital', 'رأس مال مُعاد'], ['cancel', 'مشاركات مُلغاة'], ['part', 'مشاركات في الفرص'], ['withdrawal', 'سحب إلى الحساب البنكي'], ['refund', 'إيداعات مستردة'], ['fee', 'رسوم'], ['diff', 'فروقات تحويل'], ['deduction', 'تسويات الإدارة']];
    O.forEach(function (g) { var k = (g.k === 'participation' || g.k === 'reinvest' || g.k === 'recap' ? 'part' : g.k) + (g.cr ? '+' : '-'); S[k] = r2((S[k] || 0) + g.v); });
    var side = function (z) { return NM.filter(function (n) { return S[n[0] + z]; }).map(function (n) { return [n[1], m2(S[n[0] + z])]; }); }, cn = function (c) { return O.filter(function (g) { return g.cr === c; }).length; };
    return [{ bank: { bal: !F, open: m2(T.open), openD: x2[0] ? dmy(x2[0]) : '', cr: m2(T.inn), db: m2(T.out), nCr: cn(true), nDb: cn(false), close: m2(T.close), closeD: dmy(x2[1]), ins: side('+'), outs: side('-'), rows: !solo ? null : O.map(function (g) { return { d: dmy(g.d), t: OPT[g.k], s: [who ? g.name : '', g.s, g.opp].filter(Boolean).join(' · '), ref: g.ref || '—', db: g.cr ? '' : m2(g.v), cr: g.cr ? m2(g.v) : '', bal: g.bal == null ? '' : m2(g.bal) }; }) } }]; },
  opp: function (R) { return [{ t: SECS.opp, ic: 'pct', head: ['الفرصة', 'عقد العميل', 'قيمة العقد', 'رأس مال الشركاء', 'أرباح الشركاء', 'الضريبة', 'إيراد المنصة'], rows: (R.opp || []).map(function (o) { return [o.no, o.cc || '—', n2(o.total), n2(o.cap), n2(o.prf), n2(o.vat), n2(o.net)]; }), foot: R.opp && R.opp.length ? ['الإجمالي', '', n2(R.oppT.total), n2(R.oppT.cap), n2(R.oppT.prf), n2(R.oppT.vat), n2(R.oppT.net)] : null, none: 'لا فرص مرتبطة بعملاء في هذا النطاق.' }].concat((R.opp || []).filter(function (o) { return o.items.length; }).map(function (o) { return { t: 'من أي بند خرجت أرباح الشركاء — ' + o.no, ic: 'list', head: ['البند', 'قيمته', 'للشركاء', 'للمنصة'], rows: o.items.map(function (x) { return [x.t, n2(x.amt), n2(x.take), n2(x.keep)]; }) }; })); }
};
function secsOf(R, tab) { var A = ['pos', 'inv', 'prf', 'mv'].concat(R.admin && R.opp ? ['opp'] : []); return tab === 'all' || A.indexOf(tab) < 0 ? A : [tab]; }
/* مبلغ بنكي بخانتين دائمًا */
function m2(v) { return (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
/* الفترة «من تاريخ إلى تاريخ» دائمًا — والكشف العام من أول حركة إلى يوم الإصدار */
function span2(R) { var f = R.from || R.first || '', t = R.to && (R.to < R.today || R.fut) ? R.to : R.today; return [f, t]; }
function perT(R) { var x = span2(R); return x[0] && x[0] !== x[1] ? 'من ' + dmy(x[0]) + ' إلى ' + dmy(x[1]) : 'يوم ' + dmy(x[1]); }
/* نوع الكشف من فترته: عام · شهري (أشهر كاملة) · يوم · فترة محددة */
function kindT(R) { if (!R.from && !R.to) return 'كشف حساب عام'; if (R.from && R.from === R.to) return 'كشف حساب يومي'; var e = R.to ? new Date(Date.UTC(+R.to.slice(0, 4), +R.to.slice(5, 7), 0)).toISOString().slice(0, 10) : ''; return R.from && R.from.slice(8) === '01' && R.to === e ? 'كشف حساب شهري' : 'كشف حساب لفترة محددة'; }
/* اسم الكشف كما يُكتب على المستند والرسالة — كشف الحساب واحد في التقارير والمحفظة */
var KT = { all: 'التقرير الكامل', pos: 'المركز المالي', inv: 'المشاركات', prf: 'الأرباح', mv: 'كشف الحساب', opp: 'إيراد المنصة' };
/* بطاقة الإرسال: نوع الكشف وفترته وثلاثة أرقام منه — من أرقام المستند نفسه */
function brief(R, tab0) { var tab = KT[tab0] ? tab0 : 'all', p = R.pos[0] || {}, sr = function (v) { return v == null ? '—' : n2(v) + ' ريال'; }, live = R.inv.filter(function (c) { return c.g === 'live' && c.end; }).sort(function (a, b) { return String(a.end).localeCompare(String(b.end)); })[0], nx = R.prf.reduce(function (a, m) { return a.concat(m.items); }, []).filter(function (x) { return x.st === 'next'; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
  var W = ['رصيد المحفظة', sr(R.kpi.bal)], rows = tab === 'mv' ? [['دخل المحفظة', sr(R.mvT && R.mvT.inn)], ['خرج منها', sr(R.mvT && R.mvT.out)], W] : tab === 'pos' ? [W, ['رأس المال القائم', sr(R.kpi.cap)], ['إجمالي المركز', sr(p.total)]] : tab === 'inv' ? [['عدد المشاركات', String(R.invT.n)], ['رأس المال القائم', sr(R.invT.left)], ['الأقرب نهاية', live ? dmy(live.end) : '—']] : tab === 'prf' ? [['أرباح مستلمة', sr(R.prfT.got)], ['أرباح متبقية', sr(R.prfT.rem)], nx ? ['الدفعة القادمة', dmy(nx.date)] : W] : [W, ['رأس المال القائم', sr(R.kpi.cap)], ['أرباح مستلمة', sr(R.kpi.got)]];
  var dated = tab === 'mv' || tab === 'prf' || tab === 'all', per = dated ? perT(Object.assign({}, R, { fut: tab === 'prf' && R.pk !== 'got' })) : 'حتى ' + dmy(R.today);
  return { tab: tab, kind: tab === 'mv' ? kindT(R) : KT[tab], period: per, rows: rows, bal: R.kpi.bal == null ? '—' : n2(R.kpi.bal), name: (R.who && R.who.name) || '', no: ((R.who && R.who.tera) || 'PARTNER') + '-' + R.today.replace(/-/g, '') }; }
/* إشعار عملية واحدة على الورق الرسمي نفسه */
function opDoc(R, id) { var i = (R.mv || []).reduce(function (a, m) { return a.concat(m.items); }, []).filter(function (x) { return String(x.l.id) === String(id); }), a = i[0], p = R.who; if (!a) return null; var x = mvX(a), v = add(i, function (z) { return z.v; });
  return { vf: { k: 'op', u: (p && p.tera) || '', d: R.today, f: a.d, t: a.d, b: v }, title: 'إشعار عملية', en: 'TRANSACTION NOTICE', kind: x.t, no: (x.ref || 'TRX') + '-' + a.l.id, meta: [['الشريك', (p && p.name) || a.name || '—', 'user'], p && p.tera ? ['رقم الحساب', p.tera, 'hash'] : null, ['تاريخ العملية', dmy(a.d), 'cal'], ['تاريخ الإصدار', dmy(R.today), 'date']].filter(Boolean),
    secs: [{ t: 'بيانات العملية', ic: 'receipt', pairs: [['العملية', x.t], ['الاتجاه', a.cr ? 'دخل المحفظة' : 'خرج من المحفظة'], x.ref ? ['المرجع', x.ref] : null, x.opp ? ['الفرصة', x.opp] : null, R.single ? ['رصيد المحفظة بعدها', sar(a.bal)] : null].filter(Boolean), tots: [['المبلغ', sar(v), 'gt']] }] }; }
function doc(R, tab0) { var tab = SECS[tab0] ? tab0 : 'all', S = secsOf(R, tab), p = R.single ? R.who : null, dated = S.indexOf('prf') >= 0 || S.indexOf('mv') >= 0, F = R.flt.filter(function (x) { return x[0].some(function (k) { return S.indexOf(k) >= 0; }); }).map(function (x) { return x[1]; });
  var per = dated ? perT(Object.assign({}, R, { fut: tab === 'prf' && R.pk !== 'got' })) : null, st = tab === 'mv';
  return { title: st ? 'كشف حساب' : p ? 'تقرير الشريك' : 'تقرير الشركاء', en: st ? 'ACCOUNT STATEMENT' : 'PARTNER REPORT', kind: tab === 'all' ? '' : st ? 'محفظة الشريك' : KT[tab], no: (p && p.tera ? p.tera : 'PARTNERS') + '-' + R.today.replace(/-/g, ''),
    /* صاحب الحساب: الاسم في سطر وحده، وتحته بيانات الكشف */
    holder: { l: p ? 'صاحب الحساب' : 'النطاق', n: p ? p.name || '—' : 'كل الشركاء (' + R.nP + ')', items: [p ? ['رقم الحساب', p.tera || '—'] : null, st ? ['نوع الكشف', kindT(R).replace('كشف حساب ', '')] : null, per ? ['الفترة', per, 1] : null, ['العملة', 'ريال سعودي'], ['تاريخ الإصدار', dmy(R.today)]].filter(Boolean) }, meta: [], vf: { k: tab, u: p ? p.tera : '', d: R.today, f: dated ? span2(R)[0] : '', t: dated ? span2(R)[1] : R.today, b: st ? (R.mvF || !p || !R.mvT ? null : R.mvT.close) : R.kpi.bal },
    secs: (F.length ? [{ t: 'التصفية المطبقة', ic: 'receipt', pairs: [['المعروض', F.join(' · ')]] }] : []).concat(S.reduce(function (a, x) { return a.concat(DOC[x](R, tab !== 'all')); }, [])) }; }
return { SECS: SECS, MV: MV, ST: ST, PF: PF, PST: PST, daysT: daysT, mvX: mvX, ops: ops, OPT: OPT, KT: KT, perT: perT, brief: brief, opDoc: opDoc, SRC: SRC, endOf: endOf, fundT: fundT, dayN: dayN, build: build, doc: doc, posLines: posLines, n2: n2, mAr: mAr, r2: r2 };
});
