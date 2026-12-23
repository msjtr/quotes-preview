/* صفحة طلب الأهلية في قسم «الطلبات» الجديد (staff/next/): رأس بالإجراءات · مسار جانبي هو التنقّل · صفحة واحدة لكل مرحلة تبدأ بالمهم.
 * يستدعيها محرّك الأهلية (eg9Page) بسياق الطلب C ودواله H. هنا العرض والترتيب فقط: القراءة والنماذج والحفظ والصلاحيات من المحرّك نفسه بلا نسخة ثانية.
 * null = الطلب مفتوح من القسم الحالي أو لم يكتمل ما يلزم، فتُرسم صفحته كما هي. */
(function () {
'use strict';
var R = window.__rqX; if (!R) return;
var U = R.ui, el = U.el, btn = U.btn, pill = U.pill, ltr = U.ltr, num = U.num, tile = U.tile, ic = U.ic;
var ST = {}, FIC = R.fic;
Object.assign(FIC, { 'قسط هذا الطلب': ['coin', 'saffron'], 'سبب خفض المبلغ': ['list', 'slate'], 'ما عُدّل في طلبه': ['list', 'violet'], 'رأي الفريق': ['lock', 'slate'], 'تاريخ القرار': ['clock', 'sky'], 'السبب': ['alert', 'red'] });
var TI = { req: ['tray', 'sky'], dec: ['check', 'saffron'], grt: ['shield', 'violet'], qt: ['coin', 'teal'], snd: ['send', 'red'], adm: ['doc', 'green'], msg: ['chat', 'teal'], log: ['hist', 'slate'] };
function st(id) { return ST[id] || (ST[id] = { pnl: '', who: 'all', cat: '', more: {} }); }
function txt(n) { return n ? (n.textContent || '').trim() : ''; }
function card(cls, kids) { return el('section', { class: 'rqe-c ' + (cls || '') }, kids); }
function hd(t, sub, right) { return el('div', { class: 'rqe-ch' }, [el('h3', {}, [t]), sub ? el('small', {}, [sub]) : null].concat(right || [])); }
function fact(k, v, hi) { var g = FIC[k] || FIC[k.replace(/ \d+$/, '')] || ['list', 'slate']; return el('div', { class: hi ? 'is-hi' : '' }, [tile(g[0], g[1], 34), el('span', {}, [el('small', {}, [k]), el('b', {}, [v])])]); }
function sar(H, v, d) { return el('span', { class: 'rqe-m' }, [ltr(H.n(v, d)), ' ر.س']); }
function fold(S, C, k, t, kids) { var on = !!S.more[k]; return el('div', { class: 'rqe-fold' + (on ? ' is-on' : '') }, [el('button', { type: 'button', 'data-go': '', 'data-live-ok': '', 'aria-expanded': on ? 'true' : 'false', onclick: function () { S.more[k] = !on; C.paint(); } }, [el('b', {}, [t]), ic(on ? 'down' : 'left', 16, 2.4)]), on ? el('div', { class: 'rqe-fold-b' }, kids()) : null]); }
function note(tone, t, s) { return el('div', { class: 'rqe-nt is-' + tone, role: tone === 'bad' ? 'alert' : null }, [el('b', {}, [t]), s ? el('span', {}, [s]) : null]); }

/* ════════ الرأس: من هو · أين وصل · ما الذي يُفعل الآن ════════ */
function staffName(C, H) { var x = C.x, id = x.assigned_to; if (!id) return ''; var L = (x.log || []).filter(function (l) { return l && l.by === id && l.by_name; }), n = L.length ? L[L.length - 1].by_name : H.who(id); return n && n !== 'موظف' ? n : ''; }
function nextAct(C, H) { var x = C.x, B = C.B, k = C.k, q = B && B.q, go = function (t, l, i) { return C.tab === t && t !== 'adm' ? null : H.main(l, { ic: i || 'arrow-left', on: function () { C.go(t, ''); } }); };
  if (C.dead || x.executed_at && k >= 7) return null;
  if (x.status === 'submitted') return H.main(H.W9.busy === 'admin_sr_decide' ? 'جارٍ الاستلام…' : 'استلام الطلب', { ic: 'tray', disabled: !!H.W9.busy, on: function () { H.run('admin_sr_decide', { p_id: x.id, p_act: 'review', p_note: null }, 'تم استلام الطلب', ['الطلب ' + x.req_no + ' الآن «قيد المراجعة» — التالي: القرار.', 'وصل العميلَ: «استلمنا طلبك وهو قيد المراجعة».'], C.paint, null, function () { H.drop(x.id); H.asgDrop(x.id); }); } });
  if (x.status === 'in_review') return go('dec', 'إصدار القرار', 'seal-check');
  if (q && q.st === 'pending_approval') return go('qt', 'اعتماد عرض السعر', 'seal-check');
  if (k <= 2) return go('qt', 'إعداد عرض السعر');
  if (k === 3) return go('snd', 'المعاينة والإرسال', 'paper-plane-tilt');
  if (k === 4) return go('snd', 'متابعة العميل');
  if (k === 5) return C.tab === 'adm' ? null : go('adm', 'إكمال إجراءات العقد');
  if (k === 6) return C.tab === 'adm' && C.V.admOpen === 'pts' ? null : H.main('اعتماد النقاط', { ic: 'star', on: function () { C.V.admOpen = 'pts'; C.go('adm', ''); } });
  return null; }
function head(P, C, H, S) {
  var x = C.x, l = H.lbl(x, C.B, C.k, C.dead), who = staffName(C, H), nm = H.name(x), TN = { ok: 'green', warn: 'saffron', danger: 'red', info: 'sky' }, r = P.cur, acts = [], na = nextAct(C, H);
  var pn = function (k, t, g, cls) { var on = S.pnl === k; return el('button', { type: 'button', class: 'rqe-a' + (on ? ' is-on' : '') + (cls || ''), 'data-go': '', 'data-live-ok': '', 'aria-expanded': on ? 'true' : 'false', onclick: function () { S.pnl = on ? '' : k; S.fn = null; C.paint(); } }, [ic(g, 18), t]); };
  if (na) acts.push(na);
  acts.push(pn('asg', x.assigned_to ? 'تغيير المسؤول' : 'إسناد لموظف', 'users'));
  if (x.executed_at) acts.push(pn('ro', 'إعادة فتح المعاملة', 'refresh'));
  else if (C.open && !(C.B && C.B.sign)) acts.push(el('button', { type: 'button', class: 'rqe-a is-x', 'data-live-ok': '', onclick: function () { H.W9.cx[x.id] = H.W9.cx[x.id] ? null : { note: '', internal: false }; C.paint(); } }, [ic('x', 16, 2.6), x.status === 'submitted' ? 'رفض الطلب' : 'إلغاء الطلب']));
  acts.push(el('button', { type: 'button', class: 'rqe-a', 'data-go': '', 'data-live-ok': '', onclick: function () { R.file(x.user_id); } }, [ic('user', 18), 'ملف العميل']));
  return card('rqe-h', [el('div', { class: 'rqe-h1' }, [
      el('button', { type: 'button', class: 'rqe-bk', 'aria-label': 'رجوع إلى طلبات الأهلية', 'data-go': '', 'data-live-ok': '', onclick: function () { R.back(P); } }, [ic('right', 20, 2.6)]),
      el('i', { class: 'rqm-av', 'aria-hidden': 'true' }, [R.ini(r)]),
      el('div', { class: 'rqe-id' }, [el('h2', {}, [nm]), el('small', {}, [ltr(x.req_no), el('span', {}, [U.day(x.created_at)])])]),
      el('div', { class: 'rqe-st' }, [pill(l[0], x.executed_at ? 'green' : C.dead ? 'slate' : TN[l[1]] || 'sky'), R.trial ? pill(r.test ? 'حساب تجربة' : 'للاطلاع', r.test ? 'teal' : 'slate') : null]),
      el('div', { class: 'rqe-own' }, [el('small', {}, ['المسؤول عن المعاملة']), el('b', {}, [who || (x.assigned_to ? '—' : 'لم تُسند بعد')])])]),
    el('div', { class: 'rqe-as' }, acts)]);
}
/* الإسناد وإعادة الفتح: داخليان، يُفتحان تحت الرأس مباشرة */
function panel(C, H, S) {
  var x = C.x; if (!S.pnl) return null; var close = el('button', { type: 'button', class: 'rqe-xx', 'aria-label': 'إغلاق', 'data-go': '', 'data-live-ok': '', onclick: function () { S.pnl = ''; C.paint(); } }, [ic('x', 16, 2.6)]);
  if (S.pnl === 'ro') { if (!x.executed_at) { S.pnl = ''; return null; } var p = reopen(C, H); return card('rqe-p', [hd('إعادة فتح المعاملة', 'تعود إلى «الإدارة والتنفيذ» لتعديلها. لا يصل العميل إشعار، ويُحفظ السبب في السجل.', [close]), el('div', { 'data-int': '' }, [p])]); }
  H.asgLoad(C.paint); var A = H.asg(x, C.paint); if (!A) return card('rqe-p', [hd('الإسناد', '', [close]), H.wait('جارٍ التحميل…')]);
  if (x.executed_at || C.dead) return card('rqe-p', [hd('الإسناد', '', [close]), note('info', C.dead ? 'المعاملة مغلقة' : 'المعاملة مكتملة ومغلقة', C.dead ? 'الإسناد للمعاملات المفتوحة.' : 'أعد فتحها أولًا، ثم أسندها إلى من يكمل الإجراء.'), C.dead ? null : el('div', { class: 'rqe-row' }, [btn('إعادة فتح المعاملة', { ic: 'refresh', cls: 'pri rqx-ok', on: function () { S.pnl = 'ro'; C.paint(); } })])]);
  var G = H.asgS(x, A), D = H.asgA(x, A, C.paint), L = H.asgL(A), f = el('div', { 'data-int': '', class: 'rqe-asg-f' }, D.rows.length ? D.rows : [note('info', 'لا إجراء إسناد متاح لك على هذه المعاملة')]);
  /* إعادة الرسم في الخلفية لا تمحو ما اختاره الموظف: يبقى النموذج نفسه ما لم تتغيّر حالة الإسناد */
  var ky = [x.id, A.to, A.at, A.task && A.task.st, A.pend && A.pend.at, H.AS.act, f.querySelectorAll('option').length, D.rows.length].join('|'); if (S.fk === ky && S.fn) f = S.fn; else { S.fk = ky; S.fn = f; }
  return card('rqe-p', [hd('إسناد المعاملة', 'اختر الموظف والمطلوب منه والمدة. يصله تنبيه، ولا يصل العميل شيء.', [close]),
    el('div', { class: 'rqe-asg' }, [f,
      el('div', { class: 'rqe-asg-l' }, [el('b', {}, ['من تولّاها']), L.length ? el('ol', {}, L.slice(0, 6).map(function (v) { return el('li', {}, [el('b', {}, [v.t]), v.n ? el('span', {}, [v.n]) : null, el('small', {}, [H.dt(v.at)])]); })) : el('small', {}, [G.title || 'لا إسناد سابق'])])])]);
}
function reopen(C, H) { var x = C.x, V = C.V, keep = V.admOpen; V.admOpen = 'close'; var L = H.adm(C); V.admOpen = keep; var b = el('div', {}, []), n = null; L.forEach(function (z) { if (z && z.querySelector) n = n || z.querySelector('.eg14-ro'); }); if (n) { var t = n.querySelector(':scope > b'); if (t) t.remove(); b.appendChild(n); return b; }
  return H.CT.at ? note('info', 'لا تتاح إعادة الفتح هنا', C.B && C.B.q && C.B.q.cid ? 'تحتاج صلاحية «إعادة فتح العقد».' : 'لا عقد مرتبط بهذه المعاملة.') : H.wait('جارٍ القراءة…'); }

/* ════════ المسار الجانبي ════════ */
function side(C, H) {
  var x = C.x, cur = null, S = H.T.slice(0, H.NS).map(function (t) { var d = H.dot(t[0], C), on = C.tab === t[0], v = H.note(t[0], C); if (d === 'w' && !C.dead) cur = t[0]; if (t[0] === 'dec' && x.status === 'approved' && C.B && C.B.elig) v = v + ' · ' + H.n(C.B.elig) + ' ر.س'; if (t[0] === 'grt') v = String(v).replace(/^1 ضمان$/, 'ضمان واحد').replace(/^2 ضمانات$/, 'ضمانان'); if (t[0] === 'adm' && C.k === 5) v = 'مطلوب إكمالها';
    return el('li', { class: (d === 'ok' ? 'is-done' : d === 'w' && !C.dead ? 'is-now' : '') + (on ? ' is-on' : '') }, [el('button', { type: 'button', 'data-go': '', 'data-live-ok': '', 'aria-current': on ? 'page' : null, onclick: function () { C.go(t[0], ''); } }, [el('i', { 'aria-hidden': 'true' }, [d === 'ok' ? ic('check', 12, 3.4) : null]), el('span', {}, [el('b', {}, [t[1]]), v && v !== '—' ? el('small', {}, [v]) : null])])]); });
  var T = H.T.slice(H.NS).map(function (t) { var on = C.tab === t[0]; return el('button', { type: 'button', class: on ? 'is-on' : '', 'data-go': '', 'data-live-ok': '', 'aria-current': on ? 'page' : null, onclick: function () { C.go(t[0], ''); } }, [tile(TI[t[0]][0], TI[t[0]][1], 30), t[1]]); });
  return el('aside', { class: 'rqe-s' }, [el('nav', { class: 'rqe-c rqe-pth', 'aria-label': 'مسار المعاملة' }, [el('h3', {}, ['مسار المعاملة']), el('ol', {}, S)]), el('nav', { class: 'rqe-c rqe-tls', 'aria-label': 'السجل والمراسلات' }, T), cli(C)]);
}
function cli(C) { var J = R.cj.elig(C.B); if (!J) return null; var F = R.rail.fix(J), n = R.rail.cur(F), l = R.rail.last(J), bad = J.some(function (z) { return z[2]; }), done = F.filter(function (z) { return z[1] && !z[2]; }).length;
  return el('button', { type: 'button', class: 'rqe-c rqe-cl', 'data-go': '', 'data-live-ok': '', onclick: function () { C.go('snd', ''); } }, [el('h3', {}, ['العميل']), el('b', {}, [bad ? 'اعتذر العميل' : n < 0 ? 'أكمل كل المطلوب منه' : R.rail.wt[F[n][0]] || 'بانتظار العميل']), el('span', { class: 'rqe-seg', role: 'img', 'aria-label': 'أتم ' + done + ' من ' + F.length }, F.map(function (z) { return el('i', { class: z[2] ? 'is-bad' : z[1] ? 'is-ok' : '' }); })), l ? el('small', {}, [(l === J[0] ? 'وصله ' : 'آخر ما فعله ') + U.day(l[1])]) : null]); }

/* ════════ الطلب ════════ */
function facts(C, H, full) { var x = C.x, B = C.B || {}, q = B.q, F = [], pr = B.prod ? H.prod(B.prod) : null, d = q && q.disc;
  if (full) { var s = String(H.src(x).t || '').split(/\s*—\s*/); F.push(['المصدر', s[0]]); if (s[1]) F.push(['أنشأه', s[1]]); }
  if (pr && pr.n) F.push(['المنتج', pr.n]); if (pr && pr.q) { F.push(['الكمية', num(pr.q)]); F.push(['سعر الوحدة', sar(H, pr.u, 2)]); }
  if (Number(B.req)) F.push(['المطلوب', sar(H, B.req)]); if (Number(B.elig) && x.status === 'approved') F.push(['المؤهَّل له', sar(H, B.elig)]);
  if (q) { F.push([q.ct ? 'إجمالي العقد' : 'إجمالي العرض', sar(H, q.total), 1]); if (Number(q.plan_n)) F.push(['عدد الدفعات', num(q.plan_n)]); if (Number(q.plan_n) > 1) F.push(['قيمة الدفعة', q.plan_mn != null && Math.abs(q.plan_mx - q.plan_mn) > .009 ? el('span', {}, ['من ', ltr(H.n(q.plan_mn)), ' إلى ', ltr(H.n(q.plan_mx)), ' ر.س']) : sar(H, q.plan_a)]); }
  if (full && d) { F.push(['النقاط المستبدلة', num(d.points)]); F.push(['الخصم', sar(H, d.amount)]); }
  return F.length ? el('div', { class: 'rqe-f' + (full ? ' is-full' : '') }, F.map(function (f) { return fact(f[0], f[1], f[2]); })) : null; }
function pgReq(C, H) { var f = facts(C, H, true), L = H.req(C), t = L[0] && L[0].querySelector && L[0].querySelector('h4 span'); if (t) t.textContent = 'ما قدّمه العميل'; return [f ? card('', [hd('ملخص الطلب'), f]) : null].concat(L); }

/* ════════ القرار: النتيجة ← هل يقدر؟ ← سلوكه ← القرار ════════ */
function pgDec(C, H, S) {
  var x = C.x, B = C.B, M = (x.meta || {}).report || null, W = H.repW(x), ed = H.resEd(x), done = x.status === 'approved' || x.status === 'rejected', edit = !(done && !(ed && W.edit)), out = [];
  var cr = H.credit(x, C.paint), O = (H.EXT[x.id] || {}).out || {}, X = O.MX || {}, sal = Number((H.EXT[x.id] || {}).sal) || 0, rt = cr && cr.querySelector ? cr.querySelector('.tqn-rec') : null;
  if (done && !edit) { var ok = x.status === 'approved', F = [];
    if (ok && M) { F.push(['المطلوب', sar(H, M.req_amt)], ['المؤهَّل له', sar(H, M.elig_amt), 1]); if (M.n) F.push(['عدد الدفعات', num(M.n)]); if (M.prod) F.push(['المنتج', M.prod]); if (M.less_reason) F.push(['سبب خفض المبلغ', M.less_reason + (M.less_show === false ? ' — مخفي عن العميل' : '')]); if (M.mod) F.push(['ما عُدّل في طلبه', M.mod]); }
    if (!ok && x.decision_note) F.push(['السبب', x.decision_note]); if (M && M.note) F.push(['رأي الفريق', M.note]);
    out.push(card('rqe-v is-' + (!ok ? 'bad' : M && M.rec === 'eligible_less' ? 'warn' : 'ok'), [el('div', { class: 'rqe-v1' }, [tile(ok ? 'check' : 'x', !ok ? 'red' : M && M.rec === 'eligible_less' ? 'saffron' : 'green', 58, true), el('div', {}, [el('h3', {}, [M ? H.REC[M.rec] || M.rec : ok ? 'مؤهَّل' : 'غير مؤهَّل']), el('small', {}, [x.decided_at ? 'صدر القرار ' + H.dt(x.decided_at) : ''])]), ed ? H.btn('تعديل النتيجة', { cls: 'is-pri', ic: 'note-pencil', on: function () { W.edit = true; C.paint(); } }) : null]),
      F.length ? el('div', { class: 'rqe-f is-full' }, F.map(function (f) { return fact(f[0], f[1], f[2]); })) : null, el('small', { class: 'rqe-ft' }, [ed ? 'يمكن تعديل النتيجة حتى يصل الرابط للعميل.' : ok ? 'لا تُعدَّل النتيجة بعد وصول الرابط للعميل.' : 'أُغلق الطلب ووصل العميلَ السبب.'])]));
  } else if (rt) { var T = txt(rt.querySelector('.tqn-rec-tt b')), bad = /غير مؤهل/.test(T); out.push(card('rqe-v is-' + (bad ? 'bad' : /حتى|تحفظ/.test(T) ? 'warn' : 'ok'), [el('div', { class: 'rqe-v1' }, [tile(bad ? 'x' : 'star', bad ? 'red' : 'teal', 58, true), el('div', {}, [el('small', {}, ['توصية النظام']), el('h3', {}, [T])])]), why(rt)])); }
  /* الدخل كاملًا على شريط واحد: ما عليه الآن · قسط هذا الطلب · ما يبقى له */
  if (sal && X.dbrNow !== null && X.dbrNow !== undefined) { var lim = 0, em = cr.querySelector('.tqn-gauge em'); if (em) lim = parseFloat(em.style.insetInlineStart) || 0; var te = X.teraOb || 0, ou = (X.obExt || 0) + (X.exp || 0), inst = done && C.B && C.B.q && C.B.q.cid ? 0 : X.tera || 0, left = sal - te - ou - inst, w = function (v) { return Math.max(0, Math.min(100, v / sal * 100)).toFixed(2) + '%'; }, pct = Math.round((te + ou + inst) / sal * 1000) / 10, over = lim && pct > lim;
    var LG = [['te', 'أقساطه في تيرا', te], ['ou', 'التزامات ومصروفات خارجية', ou], inst ? ['in', 'قسط هذا الطلب', inst] : null, ['lf', left < 0 ? 'عجز' : 'يبقى له كل شهر', Math.abs(left)]].filter(Boolean);
    out.push(card('rqe-cap', [hd('هل يقدر على السداد؟', null, [el('span', { class: 'rqe-pct' + (over ? ' is-bad' : '') }, [el('b', {}, [num(pct) + '%']), ' من دخله التزامات'])]),
      el('div', { class: 'rqe-inc' }, [el('span', {}, ['دخله الشهري']), el('b', {}, [sar(H, sal)])]),
      el('div', { class: 'rqe-bar', role: 'img', 'aria-label': 'الالتزامات ' + pct + '% من الدخل والحد المسموح ' + lim + '%' }, LG.map(function (g) { return g[2] > 0 && !(g[0] === 'lf' && left < 0) ? el('i', { class: 'is-' + g[0], style: 'width:' + w(g[2]) }) : null; }).concat(lim ? [el('em', { style: 'inset-inline-start:' + lim + '%' }, [el('span', {}, ['الحد ' + num(lim) + '%'])])] : [])),
      el('div', { class: 'rqe-lg' }, LG.map(function (g) { return el('div', { class: 'is-' + g[0] }, [el('i', { 'aria-hidden': 'true' }), el('small', {}, [g[1]]), el('b', {}, [sar(H, g[2])])]); })),
      fold(S, C, 'cap', 'تفصيل الدخل والالتزامات', function () { var n = cr.querySelector('.tqn-c3s'); return [n || H.wait('—')]; })]));
  } else if (cr) out.push(card('', [hd('هل يقدر على السداد؟'), note('info', 'لا دخل مسجَّل في الطلب', 'لا يمكن حساب القدرة على السداد.')]));
  if (rt) { var BG = [].map.call(rt.querySelectorAll('.tqn-rb'), function (b) { return { t: txt(b.querySelector('small')), v: txt(b.querySelector('b')), s: txt(b.querySelector('em')), c: /is-ok/.test(b.className) ? 'ok' : /is-bad/.test(b.className) ? 'bad' : /is-warn/.test(b.className) ? 'warn' : '' }; }), late = [].slice.call(cr.querySelectorAll('.tqn-rw-late')), ac = cr.querySelector('.tqn-xp-a'), has = cr.querySelector('.tqn-xp-v,.tqn-xp-ks,.tqn-sc-l'), er = cr.querySelector('.t2-note,.ds-note'), bz = cr.querySelector('.tqn-xp-busy');
    out.push(card('', [hd('سلوكه الائتماني', null, ac ? [ac] : []), el('div', { class: 'rqe-bh' }, BG.map(function (b) { return el('div', { class: 'is-' + b.c }, [el('small', {}, [b.t]), el('b', {}, [b.v]), el('span', {}, [b.s])]); })), done && !edit ? why(rt) : null, late.length ? el('div', { class: 'rqe-late' }, late) : null, bz, er, has ? fold(S, C, 'sim', 'تفاصيل تقرير سمة', function () { ['.tqn-xp-h', '.tqn-cap2', '.tqn-rec'].forEach(function (q) { var n = cr.querySelector(q); if (n) n.remove(); }); return [cr]; }) : null])); }
  if (edit) { var dn = H.decision(x, B, C.paint, C.show, C.k === 1), h = dn.querySelector(':scope > .eg9-card-h'); if (h) h.remove(); out.push(card('rqe-form', [hd(ed ? 'تعديل النتيجة' : 'قرارك', x.status === 'submitted' ? '' : 'اختر النتيجة، ثم أكمل ما يخصها فقط.'), dn])); }
  var cm = null; try { cm = H.cmp(x); } catch (e) { void e; } if (cm && cm.querySelector('.eg15-cc')) out.push(card('', [fold(S, C, 'cmp', 'مقارنة بطلبه السابق', function () { var t = cm.querySelector('.eg15-cmp-h'); if (t) t.remove(); return [cm]; })]));
  return out; }
function why(rt) { var L = [].map.call(rt.querySelectorAll('.tqn-rec-why li'), txt); return L.length ? el('ul', { class: 'rqe-why' }, L.map(function (t) { return el('li', {}, [t]); })) : null; }

/* ════════ الضمانات: ماذا نطلب؟ (ومنه عدم المطالبة) ← ما وصل ← التغطية ════════ */
function pgGrt(C, H, S) {
  var x = C.x, p = C.paint, M = (x.meta || {}).report || null, W = H.repW(x), ed = H.resEd(x), open = ['submitted', 'in_review'].indexOf(x.status) >= 0;
  if (x.status === 'rejected' || (M && M.rec === 'not_eligible')) return [card('', [note('info', 'لا ضمانات', 'الطلب غير مؤهَّل.')])];
  if (open && !W.rec && !W.recAuto) { try { var K = H.rec(x, p) || {}; if (K.rec) { W.recAuto = true; W.rec = K.rec; if (K.rec !== 'not_eligible') { W.amt = String(K.amt || ''); if (K.n) W.n = String(K.n); } } } catch (e) { void e; } }
  if (W.rec !== 'eligible' && W.rec !== 'eligible_less') return [card('', [note('info', 'الضمانات بعد اختيار النتيجة', open ? 'اختر «مؤهَّل» في القرار، وتُقترح الضمانات من قواعدها.' : 'لا ضمانات لهذا الطلب.'), open ? el('div', { class: 'rqe-row' }, [H.main('إلى القرار', { ic: 'arrow-left', on: function () { C.go('dec', ''); } })]) : null])];
  var edit = open || ed, auto = H.grFor(W.rec, H.num(W.amt)), cur = W.guar || auto, ON = H.GRK.filter(function (k) { return H.GR.t[k[0]] && H.GR.t[k[0]].on; }), no = !cur.length, chg = !!W.guar && W.guar.slice().sort().join() !== auto.slice().sort().join();
  var GI = { bond: ['doc', 'navy'], cheque: ['coin', 'saffron'], standing_order: ['refresh', 'teal'] }, DS = { bond: 'يوقّعه العميل إلكترونيًا في منصة نافذ', cheque: 'يسلّمه العميل بقيمة العقد', standing_order: 'خصم شهري من حسابه البنكي' };
  var opt = function (k, t, s, on, g, f) { return el('button', { type: 'button', class: 'rqe-g1' + (on ? ' is-on' : '') + (k === 'none' ? ' is-none' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: edit ? null : true, 'data-live-ok': '', onclick: f }, [tile(g[0], g[1], 44), el('span', {}, [el('b', {}, [t]), el('small', {}, [s])]), el('i', { 'aria-hidden': 'true' }, [on ? ic('check', 13, 3.4) : null])]); };
  var out = [card('', [hd('ما الضمان المطلوب من العميل؟', edit ? 'اختر ضمانًا أو أكثر، أو «عدم المطالبة بضمان».' : null, [no ? pill('بلا ضمان', 'slate') : null]),
    el('div', { class: 'rqe-gs' }, ON.map(function (k) { var on = cur.indexOf(k[0]) >= 0; return opt(k[0], H.grLbl(k[0]), auto.indexOf(k[0]) >= 0 ? 'مقترح حسب المبلغ' : DS[k[0]] || '', on, GI[k[0]] || ['shield', 'violet'], function () { var L = cur.slice(), i = L.indexOf(k[0]); if (i >= 0) L.splice(i, 1); else L.push(k[0]); W.guar = L; W.err = ''; p(); }); }).concat([opt('none', 'عدم المطالبة بضمان', 'يكمل العميل بلا أي ضمان', no, ['x', 'slate'], function () { W.guar = []; W.err = ''; p(); })])),
    no && edit ? note('warn', 'لن يُطلب من العميل أي ضمان', 'تُحذف خطوة الضمانات من رابطه، ولا يُنتظر ضمان عند إغلاق العقد.') : null, W.err ? note('bad', W.err) : null,
    edit ? el('div', { class: 'rqe-row' }, [H.main(H.W9.busy === 'rep' ? 'جارٍ الحفظ…' : no ? 'حفظ: بلا ضمان' : 'حفظ الضمانات', { ic: 'check-circle', disabled: !!H.W9.busy, on: function () { H.repSave(x, W, p, C.show, false); } }), chg ? H.btn('الرجوع للمقترح', { ic: 'arrow-counter-clockwise', on: function () { W.guar = null; p(); } }) : null, el('small', {}, [open ? 'تُحفظ مع مسودة القرار وتُعتمد معه.' : 'التعديل متاح حتى تصل النتيجة للعميل.'])]) : el('small', { class: 'rqe-ft' }, [H.resWhy(x) || 'لا تعديل بعد وصول النتيجة للعميل.'])])];
  var rc = H.recv(x, p); if (rc) { var h = rc.querySelector('h5'); if (h) h.remove(); out.push(card('rqe-rcv', [hd('هل وصلت الضمانات؟'), rc])); }
  var qB = C.B && C.B.q, tot = qB && Number(qB.total) > 0, cv = H.cov(x, tot ? Number(qB.total) : Number(H.num(W.amt)) || 0, tot ? 'عرض السعر شامل الضريبة' : 'المبلغ المؤهَّل', p), g = H.G[x.id];
  if (cv) { var ch = cv.querySelector(':scope > h5'); if (ch) ch.remove(); var kids = [hd('هل تكفي ضماناته الحالية؟')];
    if (g && g.st === 'ok') { var d = g.d, ob = Number(d.obligation) || 0, cr = Number(d.cover) || 0, gap = Number(d.gap) || 0, okc = d.state === 'covered', mx = Math.max(ob, cr, 1), bar = function (t, v, c) { return el('div', { class: 'is-' + c }, [el('span', {}, [t]), el('b', {}, [sar(H, v)]), el('i', {}, [el('u', { style: 'width:' + (v / mx * 100).toFixed(1) + '%' })])]); };
      kids.push(el('div', { class: 'rqe-cv is-' + (okc ? 'ok' : cr ? 'warn' : 'bad') }, [el('b', {}, [okc ? 'نعم، تكفي' : cr ? 'لا تكفي' : 'لا ضمانات قائمة']), el('span', {}, [okc ? (cr - ob > .004 ? 'تزيد على ما عليه بـ ' + H.n(cr - ob, 2) + ' ر.س' : 'تساوي ما عليه') : 'ينقص ' + H.n(gap || ob - cr, 2) + ' ر.س'])]), el('div', { class: 'rqe-cb' }, [bar('ما عليه للمنصة', ob, 'o'), bar('ضماناته القائمة', cr, 'c')]), fold(S, C, 'cov', 'العقود والضمانات بالتفصيل', function () { return [].slice.call(cv.querySelectorAll('.eg15-cov-two,.eg15-cov-ct')); }));
    } else kids.push(cv); out.push(card('', kids)); }
  return out; }

/* ════════ عرض السعر: فاتورة تُقرأ من أعلى لأسفل، ودفعاتها بجانبها ════════ */
function pgQt(C, H, S) {
  var x = C.x, B = C.B, p = C.paint, J = H.qj(x, p), D = J.J, Q = D && D.q, can = (D && D.can) || {}, T = H.Q.qt[x.id] || {}, n = H.quote(x, B, p, C.show, C.k === 2), h = n.querySelector(':scope > .eg9-card-h'); if (h) h.remove();
  if (!Q || T.form || ((Q.status === 'draft' || H.retd(Q)) && can.edit)) return [x.status === 'in_review' ? note('info', 'تجهيز مبكر', 'لا يصل العميل شيء قبل اعتماد القرار.') : null, card('rqe-form', [Q ? hd('إعداد العرض', Q.quotation_number || '') : null, n])];
  var c = Q.calc || {}, I = (c.items || []).filter(function (y) { return Number(y.amt) > 0; }), PL = Array.isArray(c.plan) ? c.plan : [], pr = H.prod(Q.product_type), SR = Q.calc_staff || {}, HD = (SR.src || {}).hide || SR.hide || c.hide || [], SL = (SR.src || {}).svc_label || c.svc_label || H.svcT(), d = c.disc, QS = { pending_approval: ['بانتظار الاعتماد', 'saffron'], approved: ['معتمد', 'green'], sent: ['عند العميل', 'sky'], accepted: ['قبله العميل', 'green'], declined: ['اعتذر العميل', 'red'] }[Q.status] || [Q.status, 'slate'];
  var ln = function (t, s, v, cls) { return el('div', { class: 'rqe-ln' + (cls ? ' is-' + cls : '') }, [el('span', {}, [el('b', {}, [t]), s ? el('small', {}, [].concat(s)) : null]), el('strong', {}, [ltr((v < 0 ? '−' : '') + H.n(Math.abs(v), 2))])]); }, val = Number(c.value) || 0, vat = Number(c.vat) || 0, tot = Number(Q.total || c.total) || 0;
  var L = [ln(pr.n || 'المنتج', pr.q ? ['الكمية ' + num(pr.q), el('br'), 'سعر الوحدة ' + H.n(pr.u, 2) + ' ر.س'] : null, d && Number(d.amount) ? Number(d.value_before) || val + Number(d.amount) : val)];
  if (d && Number(d.amount)) L.push(ln('خصم النقاط', 'استبدل ' + num(d.points) + ' نقطة', -Number(d.amount), 'dc'));
  I.forEach(function (y) { L.push(ln(y.t, HD.indexOf(y.id) >= 0 ? 'يظهر للعميل ضمن «' + SL + '»' : null, Number(y.amt))); });
  L.push(ln('ضريبة القيمة المضافة', vat ? null : 'غير خاضع', vat)); L.push(ln('الإجمالي', 'ر.س شامل الضريبة', tot, 'tt'));
  var un = PL.length > 1 && PL.some(function (z) { return Math.abs(z.amount - PL[0].amount) > .009; }), foot = n.querySelector('.eg12-foot'), inl = n.querySelector('.eg11-inl'), w = [].slice.call(n.querySelectorAll(':scope .eg10-warn, :scope .t2-note'));
  return [card('rqe-qh', [el('div', { class: 'rqe-v1' }, [tile('coin', 'teal', 58, true), el('div', {}, [el('small', {}, ['عرض السعر ', ltr(Q.quotation_number || '')]), el('h3', {}, [sar(H, tot)])]), pill(QS[0], QS[1])]),
      el('div', { class: 'rqe-who' }, [['أعدّه', Q.prepared_by_name], ['اعتمده', Q.approved_by_name], ['صالح حتى', Q.valid_until ? U.day(Q.valid_until) : '']].filter(function (z) { return z[1]; }).map(function (z) { return el('span', {}, [el('small', {}, [z[0]]), el('b', {}, [z[1]])]); }))].concat(w, [foot || inl])),
    el('div', { class: 'rqe-2' }, [card('rqe-inv', [hd('تفصيل السعر')].concat(L)),
      card('rqe-pl', [hd('خطة الدفع', PL.length > 1 ? num(PL.length) + (PL.length < 11 ? ' دفعات' : ' دفعة') + (un ? '' : '، قيمة كل دفعة ' + H.n(PL[0].amount) + ' ر.س') : 'دفعة واحدة'), el('ol', {}, PL.map(function (z, i) { return el('li', {}, [el('i', {}, [num(i + 1)]), el('span', {}, [U.day(z.due)]), el('b', {}, [sar(H, z.amount)])]); }))])])]; }

/* ════════ المعاينة والإرسال: خطوات العميل هي التي تفتح ما يراه ════════ */
var STP = { 'أُرسل الرابط': 'msg', 'فتح الرابط وتحقق': 'verify', 'أهلية شراء منتج': 'elig', 'عرض سعر منتج': 'quote', 'الضمانات': 'guar', 'فاتورة المنتج': 'purchase', 'الحساب المعتمد': 'contract', 'عقد بيع منتج': 'contract', 'التقييم': 'done' };
var STN = { 'أُرسل الرابط': 'الرسالة', 'فتح الرابط وتحقق': 'الدخول والتحقق', 'أهلية شراء منتج': 'نتيجة الأهلية', 'عرض سعر منتج': 'عرض السعر', 'الحساب المعتمد': 'حساب الاستلام', 'عقد بيع منتج': 'العقد والتوقيع' };
function pgSnd(C, H) {
  var x = C.x, V = C.V, p = C.paint; if (x.status !== 'approved' && x.status !== 'rejected') return [card('', [note('info', 'المعاينة والإرسال بعد القرار', 'يظهر هنا ما سيراه العميل خطوة بخطوة، ثم يُرسل له رابط واحد.')])];
  var L = H.lnk(C), R0 = [].map.call(L.querySelectorAll('.eg12-tl > li'), function (li) { return { t: txt(li.querySelector('b')), s: txt(li.querySelector('small')), c: /is-d/.test(li.className) ? 'ok' : /is-x/.test(li.className) ? 'bad' : /is-o/.test(li.className) ? 'now' : '' }; }), ft = L.querySelector('.eg12-foot'), wr = L.querySelector('.eg10-warn'), pv = H.pv(C), sl = pv.querySelector('.eg12-dsel'), t0 = pv.querySelector('h4'), cur = V.part === 'msg' ? 'msg' : V.step, used = 0; if (sl) sl.remove(); if (t0) t0.remove();
  if (ft && !txt(ft)) ft = null; if (ft && !ft.querySelector('button')) { var fs = txt(ft); ft = fs ? el('small', { class: 'rqe-ft' }, [fs]) : null; }
  var nOk = R0.filter(function (r) { return r.c === 'ok'; }).length, sent = !!(C.B && C.B.link);
  return [card('rqe-sh', [hd(sent ? 'الرابط عند العميل' : 'راجع ما سيراه العميل ثم أرسل', sent ? 'أتم ' + num(nOk) + ' من ' + num(R0.length) + ' خطوات' : 'رابط واحد يمر فيه بكل الخطوات.'), wr, ft]),
    el('div', { class: 'rqe-sn' }, [card('rqe-stp', [hd('خطوات العميل', 'اضغط الخطوة لترى شاشتها'), el('ol', {}, R0.map(function (r) { var k = STP[r.t], on = k && k === cur && !(k === 'contract' && r.t === 'الحساب المعتمد'); if (on) used++; return el('li', { class: (r.c ? 'is-' + r.c : '') + (on ? ' is-on' : '') }, [el('button', { type: 'button', 'data-go': '', 'data-live-ok': '', 'aria-pressed': on ? 'true' : 'false', onclick: function () { if (!k) return; if (k === 'msg') { V.step = 'elig'; V.part = 'msg'; } else { V.step = k; if (V.part === 'msg') V.part = 'page'; } p(); } }, [el('i', { 'aria-hidden': 'true' }, [r.c === 'ok' ? ic('check', 12, 3.4) : r.c === 'bad' ? ic('x', 12, 3.4) : null]), el('span', {}, [el('b', {}, [STN[r.t] || r.t]), r.s && r.s !== '—' ? el('small', {}, [H.bidi(r.s)]) : null])])]); }))]), card('rqe-pv', [pv])])]; }

/* ════════ الإدارة والتنفيذ: خطوات مرقّمة بالترتيب، والمطلوب الآن أولًا ════════ */
function pgAdm(C, H, S) {
  var x = C.x, V = C.V, p = C.paint, a = C.B && C.B.acc; if (C.dead) return [card('', [note('info', 'أُغلق الطلب قبل هذه المرحلة')])];
  var L = H.adm(C).filter(Boolean), box = el('div', {}, L), nav = box.querySelector('.eg14-nav'); if (!nav) return [card('', L)];
  var tb = [].slice.call(nav.querySelectorAll('.eg14-tab')), T = tb.map(function (b) { return { b: b, t: txt(b.querySelector('b')), s: b.querySelector('small'), ok: /is-ok/.test(b.className), on: /is-on/.test(b.className) }; }), nx = T.filter(function (z) { return !z.ok; })[0], add = nav.querySelector('.eg14-navh .eg9-btn'), frm = nav.querySelector('.eg14-add'), pane = box.querySelector('.eg14-pane'), rest = L.filter(function (n) { return n !== nav && n !== pane; }), ex = x.executed_at, mk = (x.meta || {}).exec_mark, ro = pane.querySelector('.eg14-ro'); if (ro) ro.remove();
  var bn = ex && (!a || a.st !== 'pending') ? ['ok', 'اكتملت المعاملة', 'أُغلقت ' + H.dt(ex)] : ex ? ['now', 'المطلوب الآن: اعتماد النقاط', 'أُغلق العقد، وبقي اعتماد النقاط المكتسبة.'] : !(C.B && C.B.sign) ? ['wait', 'بانتظار توقيع العميل', 'تبدأ الإجراءات بعد توقيع العقد. يمكنك تجهيز المطلوب من الآن.'] : nx ? ['now', 'المطلوب الآن: ' + nx.t, mk ? 'سُجّل التنفيذ، وبقي الإغلاق.' : 'أكمل الخطوات بالترتيب حتى يُغلق العقد.'] : ['ok', 'اكتملت الخطوات', ''];
  return [card('rqe-bn is-' + bn[0], [el('div', { class: 'rqe-v1' }, [tile(bn[0] === 'ok' ? 'check' : bn[0] === 'wait' ? 'clock' : 'flag', bn[0] === 'ok' ? 'green' : bn[0] === 'wait' ? 'sky' : 'saffron', 50, true), el('div', {}, [el('h3', {}, [bn[1]]), bn[2] ? el('small', {}, [H.bidi(bn[2])]) : null])])]),
    card('rqe-ad', [hd('خطوات التنفيذ', C.B && C.B.q && C.B.q.ct ? 'العقد ' + C.B.q.ct : null, add ? [add] : []), frm,
      el('ol', { class: 'rqe-ex' }, T.map(function (z, i) { return el('li', { class: (z.ok ? 'is-ok' : z === nx ? 'is-now' : '') + (z.on ? ' is-on' : '') }, [el('button', { type: 'button', 'data-go': '', 'data-live-ok': '', 'aria-current': z.on ? 'step' : null, onclick: function () { z.b.click(); } }, [el('i', { 'aria-hidden': 'true' }, [z.ok ? ic('check', 15, 3.2) : num(i + 1)]), el('b', {}, [z.t]), el('small', {}, z.s ? [].slice.call(z.s.childNodes) : [])])]); })),
      el('div', { class: 'rqe-exb' }, [el('h4', {}, [(T.filter(function (z) { return z.on; })[0] || {}).t || '']), pane])].concat(rest))]; }

/* ════════ المراسلات ════════ */
function pgMsg(C, H) { var iss = C.k >= 5 || C.dead || !!C.x.executed_at, n = H.msg(iss ? Object.assign({}, C, { open: false }) : C), tb = n.querySelector('.eg15-mt'); if (tb) tb.remove(); return [tb ? el('div', { class: 'rqe-mt' }, [tb]) : null, card('rqe-ms', [n])]; }

/* ════════ السجل: ما حدث ومن فعله ومتى، مع تصفية ════════ */
var LT = { bad: 'red', ok: 'green', rcv: 'sky', sub: 'teal', up: 'saffron', open: 'sky', 'new': 'violet', dec: 'violet', qt: 'teal', sign: 'navy', msg: 'sky', ntf: 'saffron', asg: 'violet', exe: 'green', etc: 'slate' }, LG = { bad: 'x', ok: 'check', rcv: 'tray', sub: 'send', up: 'uplo', open: 'eye', 'new': 'plus', dec: 'flag', qt: 'coin', sign: 'edit', msg: 'chat', ntf: 'bell', asg: 'users', exe: 'check', etc: 'clock' };
function pgLog(C, H, S) {
  var x = C.x, E = H.log(x, C.B, C.paint, 'data').map(function (r) { return { at: r[0], t: r[1], w: r[2], c: H.logC(r[1]) }; }), cats = [];
  E = E.filter(function (r) { return !(/^أُنشئ الطلب من تيرا/.test(r.t) && E.some(function (y) { return y !== r && /^أنشأه/.test(y.t) && String(y.at).slice(0, 16) === String(r.at).slice(0, 16); })); }); E.forEach(function (r) { if (cats.indexOf(r.c) < 0) cats.push(r.c); });
  var V = E.filter(function (r) { return (S.who === 'all' || (S.who === 'cl') === (r.w === 'العميل')) && (!S.cat || r.c === S.cat); }), G = [], hm = function (v) { return new Date(v).toLocaleTimeString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }); }, dy = function (v) { return new Date(v).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  V.forEach(function (r) { var d = dy(r.at), g = G[G.length - 1]; if (g && g.d === d) g.L.push(r); else G.push({ d: d, L: [r] }); });
  var chip = function (on, t, n, f) { return el('button', { type: 'button', class: on ? 'is-on' : '', 'aria-pressed': on ? 'true' : 'false', 'data-go': '', 'data-live-ok': '', onclick: f }, [t, n === null ? null : el('small', {}, [num(n)])]); }, nc = E.filter(function (r) { return r.w === 'العميل'; }).length;
  var q = H.qs(x, C.paint), QR = (q.rows || []).slice().sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); }), QN = { draft: ['مسودة', 'slate'], pending_approval: ['بانتظار الاعتماد', 'saffron'], approved: ['معتمد', 'green'], sent: ['أُرسل', 'sky'], accepted: ['قبله العميل', 'green'], declined: ['اعتذر', 'red'], superseded: ['سُحب واستُبدل', 'slate'], cancelled: ['ملغى', 'slate'], 'void': ['ملغى', 'slate'], rejected: ['مرفوض', 'red'], expired: ['منتهٍ', 'slate'] };
  return [card('rqe-lf', [el('div', { class: 'rqe-ch3', role: 'group', 'aria-label': 'من قام به' }, [['all', 'الكل', E.length], ['cl', 'العميل', nc], ['tm', 'فريق تيرا', E.length - nc]].map(function (z) { return chip(S.who === z[0], z[1], z[2], function () { S.who = z[0]; S.cat = ''; C.paint(); }); })),
      el('div', { class: 'rqe-ch2', role: 'group', 'aria-label': 'نوع الحدث' }, cats.map(function (c) { return chip(S.cat === c, H.LK[c][0], null, function () { S.cat = S.cat === c ? '' : c; C.paint(); }); }))]),
    V.length ? card('rqe-lg2', G.map(function (g) { return el('div', { class: 'rqe-day' }, [el('h4', {}, [g.d]), el('ol', {}, g.L.map(function (r) { return el('li', { class: r.w === 'العميل' ? 'is-cl' : '' }, [tile(LG[r.c], LT[r.c], 34), el('div', {}, [el('b', {}, [H.bidi(r.t)]), el('small', {}, [r.w])]), el('time', {}, [hm(r.at)])]); }))]); })) : card('', [note('info', 'لا أحداث بهذا الاختيار')]),
    QR.length ? card('', [hd('نسخ عرض السعر', QR.length === 1 ? 'نسخة واحدة' : QR.length === 2 ? 'نسختان' : num(QR.length) + (QR.length < 11 ? ' نسخ' : ' نسخة')), el('div', { class: 'rqe-vs' }, QR.map(function (r, i) { var s = QN[r.status] || [r.status || '—', 'slate']; return el('div', { class: i ? '' : 'is-now' }, [el('b', {}, [ltr(r.no || '—')]), pill(s[0], s[1]), el('strong', {}, [sar(H, r.total, 2)]), el('small', {}, [[r.prepared_by_name, U.day(r.at)].filter(Boolean).join(' · ')]), r.ret_note || r.reason ? el('span', {}, [r.ret_note || r.reason]) : null]); }))]) : null]; }

/* ════════ التجميع ════════ */
var PG = { req: pgReq, dec: pgDec, grt: pgGrt, qt: pgQt, snd: pgSnd, adm: pgAdm, msg: pgMsg, log: pgLog };
window.__rqElig = function (C, E, H) {
  var P = R.pages[0], r = P.cur; if (P.k !== 'elig' || P.v !== 'item' || !r || r.id !== C.x.id) return null; /* عند فتح قسم آخر تعود الحالة إلى القائمة (tq-key) فتُرسم صفحته هو */
  var S = st(C.x.id), B; try { B = (PG[C.tab] || pgReq)(C, H, S); } catch (e) { try { console.error('[rqe]', C.tab, e); } catch (y) { void y; } B = [card('', [note('bad', 'تعذّر عرض هذه الصفحة', 'أعد تحميل الصفحة.')])]; }
  var f = C.tab === 'req' || C.tab === 'log' || C.tab === 'msg' || C.tab === 'qt' || C.tab === 'adm' || C.tab === 'grt' || C.tab === 'snd' || C.tab === 'dec' && C.x.status === 'approved' ? null : facts(C, H, false);
  setTimeout(function () { var o = P.R.querySelector('.rqe-pth .is-on'), l = o && o.parentNode; if (l && l.scrollWidth > l.clientWidth + 4) { var a = o.getBoundingClientRect(), b = l.getBoundingClientRect(); l.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; } }, 0);
  return el('div', { class: 'eg9 eg10 eg12 eg13 rqe', 'data-sr': C.x.id }, [el('i', { class: 'eg12-hd', hidden: true }), head(P, C, H, S), panel(C, H, S), E.extra && E.extra.length ? el('div', { class: 'rqe-ext' }, E.extra) : null, E.ob,
    el('div', { class: 'rqe-b' }, [side(C, H), el('div', { class: 'rqe-w eg12-sec', 'data-t': C.tab }, [f ? card('rqe-fs', [f]) : null].concat(B).filter(Boolean))])]);
};
})();
