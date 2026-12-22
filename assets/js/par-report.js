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
var MV = [['deposit', 'إيداعات'], ['profit', 'أرباح'], ['capital', 'رأس مال أُعيد'], ['cancel', 'إلغاء مشاركات'], ['participation', 'مشاركات في الفرص'], ['withdrawal', 'سحب إلى الحساب البنكي'], ['refund', 'استرداد إيداعات'], ['fee', 'رسوم'], ['diff', 'فروقات التحويل'], ['deduction', 'تسويات الإدارة']];
var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
function add(L, f) { return r2((L || []).reduce(function (a, x) { return a + (Number(f(x)) || 0); }, 0)); }
/* التاريخ بتوقيت الرياض (UTC+3 ثابت) — الحركة بعد التاسعة مساءً UTC تُحسب لليوم والشهر الصحيحين */
function dy(t) { if (!t) return ''; var s = String(t); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; var d = new Date(s); return isNaN(d) ? s.slice(0, 10) : new Date(d.getTime() + 108e5).toISOString().slice(0, 10); }
function n2(x) { var n = r2(x); if (!n) n = 0; return n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }
function mAr(m) { return MN[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
function kOf(l) { return l.kind === 'participation' && l.direction === 'credit' ? (l.ref_type === 'schedule' ? 'capital' : 'cancel') : l.kind; }
function pid(x) { return x.user_id || (x.partner && x.partner.id) || ''; }

/* D: { admin, today, partners:[{id,full_name,tera_id,balance,available,held,pending,joins,test}], user, tests:{id:1}, ctrs, sch, led|null, opps, clr:{oppId:report}, from, to, st, opp } */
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

  var inv = C.filter(function (c) { return c.status !== 'cancelled'; }).map(function (c) {
    var S = X.filter(function (s) { return s.contract_id === c.id; }), pend = c.status === 'pending', cap = r2(c.amount), back = capBack[c.id] || 0;
    var got = add(S.filter(function (s) { return s.status === 'paid'; }), function (s) { return s.profit; }), rem = add(S.filter(function (s) { return s.status !== 'paid'; }), function (s) { return s.profit; });
    var nx = S.filter(function (s) { return s.status !== 'paid' && Number(s.profit) > 0; }).sort(function (a, b) { return String(a.due_date).localeCompare(String(b.due_date)); })[0], b = (S[0] || {}).ct || {};
    return { id: c.id, no: c.req_no, user: pid(c), name: (c.partner && c.partner.full_name) || '', opp: (c.opp && c.opp.opp_no) || '', title: (c.opp && c.opp.title) || '', type: (c.opp && (c.opp.opp_type_label || c.opp.opp_type)) || '', ty: (c.opp && c.opp.opp_type) || '', status: c.status, stT: CT[c.status] || c.status,
      g: pend ? 'pend' : LIVE.indexOf(c.status) >= 0 ? 'live' : 'done', start: b.start || '', end: c.maturity_date || c.end_date || '', shares: Number(c.shares) || 0, cap: cap, back: back, left: pend || LIVE.indexOf(c.status) < 0 ? 0 : r2(cap - back), total: r2(c.total_profit), got: got, rem: pend ? r2(c.total_profit) : rem, next: nx ? nx.due_date : '', nextV: nx ? r2(nx.profit) : 0, n: S.length, nPaid: S.filter(function (s) { return s.status === 'paid'; }).length };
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
      o.gap = r2(o.total - (o.dep + o.prf + o.out + o.adj - o.wd - o.fee));
    }
    return o; });

  /* الأرباح بالأشهر — المستلم بشهر دخوله، والمتبقي بشهر استحقاقه */
  var inP = function (d) { return (!D.from || d >= D.from) && (!D.to || d <= D.to); }, PM = {};
  var pm = function (m) { return (PM[m] = PM[m] || { m: m, got: 0, rem: 0, late: 0, items: [] }); };
  X.forEach(function (s) { var v = r2(s.profit); if (!v) return; var paid = s.status === 'paid'; if ((D.pk === 'got' && !paid) || (D.pk === 'rem' && paid)) return; var d = paid ? dy((s.hw && s.hw.at) || s.paid_at || s.due_date) : dy(s.due_date);
    if (paid && L) { var e = L.filter(function (l) { return l.kind === 'profit' && l.ref_type === 'schedule' && l.ref_id === s.id; })[0]; if (e) d = dy(e.at); }
    if (!d || !inP(d)) return; var c = cBy[s.contract_id] || {}, o = pm(d.slice(0, 7)); if (paid) o.got = r2(o.got + v); else { o.rem = r2(o.rem + v); if (d <= today) o.late = r2(o.late + v); }
    o.items.push({ cid: s.contract_id, no: c.req_no || s.req_no, name: (c.partner && c.partner.full_name) || '', seq: s.seq, date: d, v: v, st: paid ? 'paid' : d <= today ? 'due' : 'next' }); });
  var prf = Object.keys(PM).sort().map(function (m) { PM[m].items.sort(function (a, b) { return a.date.localeCompare(b.date) || String(a.no).localeCompare(String(b.no)); }); return PM[m]; });

  /* حركة المحفظة بالأشهر — رصيد أول المدة وما دخل وما خرج ورصيد آخرها */
  var mv = null, open0 = 0;
  if (L) { var W = L.filter(function (l) { return l.wallet !== false; }).slice().sort(function (a, b) { return String(a.at).localeCompare(String(b.at)) || Number(a.id) - Number(b.id); }), MM = {}, run = 0;
    W.forEach(function (l) { var d = dy(l.at), v = (l.direction === 'credit' ? 1 : -1) * r2(l.amount); if (D.from && d < D.from) { run = r2(run + v); return; } if (!inP(d)) return;
      var m = d.slice(0, 7), o = MM[m] = MM[m] || { m: m, inn: 0, out: 0, n: 0, k: {} }, k = kOf(l), q = o.k[k] = o.k[k] || { inn: 0, out: 0, n: 0 }; o.n++; q.n++; if (v > 0) { o.inn = r2(o.inn + v); q.inn = r2(q.inn + v); } else { o.out = r2(o.out - v); q.out = r2(q.out - v); } });
    open0 = run; mv = Object.keys(MM).sort().map(function (m) { var o = MM[m]; o.open = run; run = r2(run + o.inn - o.out); o.close = run; o.rows = MV.filter(function (k) { return o.k[k[0]]; }).map(function (k) { return Object.assign({ k: k[0], t: k[1] }, o.k[k[0]]); }); return o; }); }

  /* إيراد المنصة — الفرص المرتبطة بعملاء: من موّل، ونصيب الشركاء، ومن أي بند خرج، وما بقي للمنصة */
  var opp = !D.admin ? null : (D.opps || []).filter(function (o) { return o.alloc; }).map(function (o) {
    var all = (D.ctrs || []).filter(function (c) { return (c.opp_id || (c.opp && c.opp.id)) === o.id && c.status !== 'cancelled' && c.status !== 'pending'; }), mine = all.filter(function (c) { return inU(pid(c)); }); if (!mine.length) return null;
    var a = o.alloc, q = (D.clr || {})[o.id] || {}, g = q.collected || null, w = q.partners || null;
    var z = { id: o.id, no: o.opp_no, title: o.title || '', cc: a.cc_no || '', risk: [o.risk_label, o.risk_to_label].filter(function (x, i, A) { return x && A.indexOf(x) === i; }).join(' – '), total: r2(a.total), cap: r2(a.cap), prf: r2(a.profit), vat: r2(a.vat), net: r2(a.platform),
      items: (a.items || []).filter(function (x) { return Number(x.take) > 0; }).map(function (x) { return { t: x.t, amt: r2(x.amt), take: r2(x.take), keep: r2(x.keep) }; }), lump: r2(a.lump), partners: all.map(function (c) { return { name: (c.partner && c.partner.full_name) || '—', no: c.req_no, cap: r2(c.amount), prf: r2(c.total_profit) }; }),
      n: q.n || Number(a.n) || 0, paidN: q.paid_n || 0, col: g ? { total: r2(g.total), cap: r2(g.cap), prf: r2(g.profit), vat: r2(g.vat), net: r2(g.platform) } : null, paid: w ? r2((Number(w.paid_cap) || 0) + (Number(w.paid_profit) || 0)) : null };
    z.gap = r2(z.total - z.cap - z.prf - z.vat - z.net); return z; }).filter(Boolean);

  var fin = pos.length && pos.every(function (p) { return p.fin; }), s1 = function (k) { return add(pos, function (p) { return p[k]; }); };
  var fInv = inv.filter(function (c) { return (!D.st || D.st === 'all' ? c.g !== 'pend' : c.g === D.st) && (!D.opp || D.opp === 'all' || c.opp === D.opp); });
  return { admin: !!D.admin, single: one === '*' || !!one, who: one === '*' || one ? pos[0] || null : null, today: today, from: D.from || '', to: D.to || '', fin: !!fin, st: D.st || 'all', pk: D.pk || 'all', oppF: D.opp || 'all',
    kpi: { bal: fin ? s1('bal') : null, cap: s1('cap'), got: s1('got'), rem: s1('rem') }, pos: pos, posT: { bal: fin ? s1('bal') : null, cap: s1('cap'), total: fin ? r2(s1('bal') + s1('cap')) : null, got: s1('got'), rem: s1('rem') },
    inv: fInv, invT: { n: fInv.length, cap: add(fInv, function (c) { return c.cap; }), left: add(fInv, function (c) { return c.left; }), total: add(fInv, function (c) { return c.total; }), got: add(fInv, function (c) { return c.got; }), rem: add(fInv, function (c) { return c.rem; }) }, invN: { live: inv.filter(function (c) { return c.g === 'live'; }).length, done: inv.filter(function (c) { return c.g === 'done'; }).length, pend: inv.filter(function (c) { return c.g === 'pend'; }).length }, opps: inv.map(function (c) { return [c.opp, c.title]; }).filter(function (x, i, A) { return x[0] && A.findIndex(function (y) { return y[0] === x[0]; }) === i; }),
    prf: prf, prfT: { got: add(prf, function (m) { return m.got; }), rem: add(prf, function (m) { return m.rem; }), late: add(prf, function (m) { return m.late; }) },
    mv: mv, mvT: mv ? { open: open0, inn: add(mv, function (m) { return m.inn; }), out: add(mv, function (m) { return m.out; }), close: mv.length ? mv[mv.length - 1].close : open0, k: MV.map(function (k) { return { t: k[1], inn: add(mv, function (m) { return (m.k[k[0]] || {}).inn; }), out: add(mv, function (m) { return (m.k[k[0]] || {}).out; }), n: add(mv, function (m) { return (m.k[k[0]] || {}).n; }) }; }).filter(function (x) { return x.n; }) } : null,
    opp: opp, oppT: opp ? { total: add(opp, function (o) { return o.total; }), cap: add(opp, function (o) { return o.cap; }), prf: add(opp, function (o) { return o.prf; }), vat: add(opp, function (o) { return o.vat; }), net: add(opp, function (o) { return o.net; }) } : null };
}

/* أين المال الآن · من أين تكوّن — صفوف واحدة للشاشة والمستند */
function posLines(p, admin) {
  var parts = !!(p.joins || p.held || p.wdp), both = !!(p.capFx && p.capCl); /* المكوّن الوحيد لا يُكتب مرتين */
  var now = [parts ? ['متاح في المحفظة', p.avail] : null, p.joins ? ['محجوز للمشاركة في الفرص', p.joins] : null, p.held ? ['معلّق بقرار الإدارة', p.held] : null, p.wdp ? ['سحب قيد التنفيذ', p.wdp] : null, [parts ? 'رصيد المحفظة' : 'رصيد المحفظة — متاح كله', p.bal, 's'], both ? ['رأس مال في شراكات العائد الثابت', p.capFx] : null, both ? ['رأس مال في شراكات مرتبطة بعملاء', p.capCl] : null, ['رأس المال القائم', p.cap, 's'], ['إجمالي المركز المالي', p.total, 't']].filter(Boolean);
  var src = p.dep == null ? null : [['إيداعات', p.dep, '', 'in'], ['أرباح مستلمة', p.prf, '', 'in'], p.out ? ['رأس مال دُفع خارج المحفظة', p.out, '', 'in'] : null, p.adj ? ['منح وتسويات', p.adj, '', p.adj > 0 ? 'in' : 'out'] : null, ['سُحب إلى الحساب البنكي', p.wd, '', 'out'], p.fee ? ['رسوم', p.fee, '', 'out'] : null, admin || p.gap === 0 ? ['الصافي', r2(p.total - p.gap), 't'] : null].filter(Boolean);
  return { now: now, src: src }; }
/* ═══ أقسام المستند — بيانات بلا شكل؛ الشكل من القالب الرسمي للمنصة وحده (server/lib/d3doc.js) ═══
 * القسم: { t, ic, pairs:[[اسم، قيمة]], tots:[[اسم، قيمة، 'gt']] } أو { t, ic, head, rows, foot } */
function sar(v) { return v == null ? '—' : n2(v) + ' ريال'; }
function nz(v) { return v ? n2(v) : '—'; }
function dmy(v) { var d = dy(v); return d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '—'; }
var DOC = {
  pos: function (R) { if (!R.pos.length) return [];
    if (R.single) { var p = R.pos[0]; if (!p.fin) return [{ t: SECS.pos, ic: 'shield', note: 'الأرقام المالية لصاحب صلاحية مالية الشركاء.' }]; var Q = posLines(p, R.admin), pick = function (L) { return L.filter(function (x) { return x[2] !== 't'; }).map(function (x) { return [x[0].split(' — ')[0], sar(x[1])]; }); };
      return [{ t: 'المركز المالي — أين المال الآن', ic: 'card', pairs: pick(Q.now), tots: [['إجمالي المركز المالي', sar(p.total), 'gt']] }].concat(Q.src ? [{ t: 'المركز المالي — مصدره', ic: 'list', head: ['البند', 'دخل (ريال)', 'خرج (ريال)'], rows: Q.src.filter(function (x) { return x[2] !== 't'; }).map(function (x) { return x[3] === 'out' ? [x[0], '—', n2(Math.abs(x[1]))] : [x[0], n2(x[1]), '—']; }), foot: Q.src.some(function (x) { return x[2] === 't'; }) ? ['الصافي', n2(r2(p.total - p.gap)), ''] : null }] : []); }
    return [{ t: SECS.pos, ic: 'users', head: ['الشريك', 'رقم الحساب', 'رصيد المحفظة', 'رأس المال القائم', 'إجمالي المركز', 'أرباح مستلمة', 'أرباح متبقية'], rows: R.pos.map(function (p) { return [p.name || '—', p.tera, p.bal == null ? '—' : n2(p.bal), n2(p.cap), p.total == null ? '—' : n2(p.total), n2(p.got), n2(p.rem)]; }), foot: ['الإجمالي', '', R.posT.bal == null ? '—' : n2(R.posT.bal), n2(R.posT.cap), R.posT.total == null ? '—' : n2(R.posT.total), n2(R.posT.got), n2(R.posT.rem)] }]; },
  inv: function (R) { var who = R.admin && !R.single;
    return [{ t: SECS.inv, ic: 'doc', head: ['المشاركة', who ? 'الشريك' : 'الفرصة', 'الحالة', 'البداية', 'النهاية', 'رأس المال', 'الأرباح', 'المستلم', 'المتبقي'], rows: R.inv.map(function (c) { return [c.no, who ? c.name || '—' : c.opp || '—', c.stT, dmy(c.start), dmy(c.end), n2(c.cap), n2(c.total), n2(c.got), n2(c.rem)]; }), foot: R.inv.length ? ['الإجمالي', '', '', '', '', n2(R.invT.cap), n2(R.invT.total), n2(R.invT.got), n2(R.invT.rem)] : null, none: 'لا مشاركات في هذا النطاق.' }]; },
  prf: function (R) { var g = R.pk !== 'rem', w = R.pk !== 'got', cut = function (A) { return A.filter(function (x, i) { return i < 2 || (i === 2 ? g : w); }); };
    return [{ t: g && w ? SECS.prf : g ? 'الأرباح المستلمة' : 'الأرباح المتبقية', ic: 'cal', head: cut(['الشهر', 'عدد الدفعات', 'مستلمة (ريال)', 'متبقية (ريال)']), rows: R.prf.map(function (m) { return cut([mAr(m.m), String(m.items.length), nz(m.got), nz(m.rem)]); }), foot: R.prf.length ? cut(['الإجمالي', String(R.prf.reduce(function (a, m) { return a + m.items.length; }, 0)), n2(R.prfT.got), n2(R.prfT.rem)]) : null, none: 'لا أرباح في هذه الفترة.' }]; },
  mv: function (R) { if (!R.mv) return [{ t: SECS.mv, ic: 'card', note: 'حركة المحفظة لصاحب صلاحية مالية الشركاء.' }];
    return [{ t: SECS.mv, ic: 'card', head: ['الشهر', 'أول المدة', 'دخل', 'خرج', 'آخر المدة'], rows: R.mv.map(function (m) { return [mAr(m.m), n2(m.open), nz(m.inn), nz(m.out), n2(m.close)]; }), foot: R.mv.length ? ['الإجمالي', n2(R.mvT.open), n2(R.mvT.inn), n2(R.mvT.out), n2(R.mvT.close)] : null, none: 'لا حركات في هذه الفترة.' }].concat(R.mv.length ? [{ t: 'حركة المحفظة حسب النوع', ic: 'list', head: ['النوع', 'عدد الحركات', 'دخل', 'خرج'], rows: R.mvT.k.map(function (k) { return [k.t, String(k.n), nz(k.inn), nz(k.out)]; }) }] : []); },
  opp: function (R) { return [{ t: SECS.opp, ic: 'pct', head: ['الفرصة', 'عقد العميل', 'قيمة العقد', 'رأس مال الشركاء', 'أرباح الشركاء', 'الضريبة', 'إيراد المنصة'], rows: (R.opp || []).map(function (o) { return [o.no, o.cc || '—', n2(o.total), n2(o.cap), n2(o.prf), n2(o.vat), n2(o.net)]; }), foot: R.opp && R.opp.length ? ['الإجمالي', '', n2(R.oppT.total), n2(R.oppT.cap), n2(R.oppT.prf), n2(R.oppT.vat), n2(R.oppT.net)] : null, none: 'لا فرص مرتبطة بعملاء في هذا النطاق.' }].concat((R.opp || []).filter(function (o) { return o.items.length; }).map(function (o) { return { t: 'من أي بند خرجت أرباح الشركاء — ' + o.no, ic: 'list', head: ['البند', 'قيمته', 'للشركاء', 'للمنصة'], rows: o.items.map(function (x) { return [x.t, n2(x.amt), n2(x.take), n2(x.keep)]; }) }; })); }
};
function secsOf(R, tab) { var A = ['pos', 'inv', 'prf', 'mv'].concat(R.admin && R.opp ? ['opp'] : []); return tab === 'all' || A.indexOf(tab) < 0 ? A : [tab]; }
function perT(R) { return !R.from && !R.to ? 'كل الفترات' : (R.from ? dmy(R.from) : 'البداية') + ' – ' + (R.to ? dmy(R.to) : 'اليوم'); }
function doc(R, tab0) { var tab = SECS[tab0] ? tab0 : 'all', S = secsOf(R, tab), p = R.single ? R.who : null, dated = S.indexOf('prf') >= 0 || S.indexOf('mv') >= 0;
  return { title: p ? 'تقرير الشريك' : 'تقرير الشركاء', en: 'PARTNER REPORT', kind: tab === 'all' ? '' : SECS[tab], no: (p && p.tera ? p.tera : 'PARTNERS') + '-' + R.today.replace(/-/g, ''),
    meta: [p ? ['الشريك', p.name || '—', 'user'] : ['النطاق', 'كل الشركاء (' + R.pos.length + ')', 'users'], p ? ['رقم الحساب', p.tera || '—', 'hash'] : null, dated ? ['الفترة', perT(R), 'cal'] : null, ['تاريخ الإصدار', dmy(R.today), 'date']].filter(Boolean),
    secs: [{ t: 'الملخص حتى تاريخ الإصدار', ic: 'receipt', pairs: [['رصيد المحفظة', sar(R.kpi.bal)], ['رأس المال القائم', sar(R.kpi.cap)], ['أرباح مستلمة', sar(R.kpi.got)], ['أرباح متبقية', sar(R.kpi.rem)]] }].concat(S.reduce(function (a, x) { return a.concat(DOC[x](R)); }, [])) }; }
return { SECS: SECS, build: build, doc: doc, posLines: posLines, n2: n2, mAr: mAr, r2: r2 };
});
