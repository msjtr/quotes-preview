/* مركز الإشعارات (v2176) — لمنصة الموظفين (staff/next/) ومنصة المسوّق (clients/marketer/): صفحة «إشعاراتي» والبطاقة المنبثقة.
 * البيانات والصلاحيات كما هي: platform.js (dbNotifs) يمرّر إشعارات صاحب الجلسة وحده، وهنا الشكل فقط — مجمّعة بالأيام، ولكل نوع رمزه، والمتشابه في اليوم نفسه يُطوى. */
(function () {
'use strict';
if (!/^\/(staff\/next|clients\/marketer)(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, tile = U.tile, ic = U.ic, num = U.num;
/* [النوع، القسم، الرمز، اللون] — الأول المطابق */
var K = [[/^assignment_sent/, 'asg', 'clip', 'violet'], [/^assignment_delivered/, 'asg', 'tray', 'violet'], [/^assignment_approve/, 'asg', 'check', 'green'], [/^assignment_return/, 'asg', 'refresh', 'saffron'], [/^assignment_(reject|stopped|cancelled|declined)/, 'asg', 'alert', 'red'], [/^assignment_accepted/, 'asg', 'check', 'green'], [/^assignment_/, 'asg', 'clip', 'violet'],
  [/^((emp_contract|mkt)_active|emp_contract_ok)$/, 'ctr', 'shield', 'green'], [/^(emp_contract|mkt)_exp$/, 'ctr', 'clock', 'saffron'], [/^(emp_contract|mkt)_over$/, 'ctr', 'refresh', 'violet'], [/^(emp_contract_end|mkt_ended|mkt_withdrawn)$/, 'ctr', 'file', 'slate'], [/^(emp_contract_(reply|msg)|mkt_reply)$/, 'ctr', 'chat', 'sky'], [/^(emp_contract|mkt_agreement)/, 'ctr', 'file', 'saffron'],
  [/^(emp|mkt)_client/, 'req', 'users', 'teal'], [/^(emp|mkt)_cancelled|^fin_reject|^pay_failed/, 'pay', 'alert', 'red'], [/^(emp|mkt|fin)_paid|^pay_received/, 'pay', 'check', 'green'], [/^pay_(refund|op_)/, 'pay', 'repeat', 'saffron'], [/^transfer_|^bank_transfer/, 'pay', 'send', 'sky'], [/^(emp|mkt)_commission|^fin_|^pay_/, 'pay', 'bag', 'green'],
  [/^backup$/, 'oth', 'shield', 'sky'], [/^service_request/, 'req', 'list', 'navy'], [/^profile_review/, 'req', 'shield', 'navy'], [/^desk_|^direct_message/, 'msg', 'chat', 'teal'], [/^par_/, 'par', 'hand', 'teal']];
var S = { all: ['الكل', 'inb'], asg: ['التكليفات', 'clip'], ctr: ['العقود', 'file'], pay: ['المالية', 'bag'], req: ['الطلبات', 'list'], msg: ['المراسلات', 'chat'], par: ['الشركاء', 'hand'], oth: ['أخرى', 'bell'] };
function kind(n) { return K.filter(function (x) { return x[0].test(n.kind || ''); })[0] || [0, 'oth', 'bell', 'saffron']; }
function iso(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
function dayT(k) { var t = iso(new Date()), y = iso(new Date(Date.now() - 864e5)); if (k === t) return 'اليوم'; if (k === y) return 'أمس'; return new Date(k + 'T12:00:00+03:00').toLocaleDateString('ar-SA-u-nu-latn-ca-gregory', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }); }
/* إشعار الفريق يفتح التكليف أو العقد نفسه، لا القسم وحده */
/* رقم المستند يُعرض في خانته لا داخل الجملة */
var NO = /\s*\b((?:CONTRACT|MKT|ASG|SR|TRA|FIN|DEP|COM|TL|QOT|ORD)-[A-Z0-9][A-Z0-9-]*[A-Z0-9])\b/;
function split(n) { var t = String(n.title || ''), b = String(n.text || '').trim(), m = NO.exec(t), only = /^(?:العقد|الاتفاقية|التكليف|الطلب)?\s*[:،.]*$/, o = { t: t, b: b, no: '' }; if (m) { o.no = m[1]; o.t = t.replace(NO, '').trim(); if (only.test(b.replace(NO, ''))) o.b = ''; } else if ((m = NO.exec(b)) && only.test(b.replace(NO, '').trim())) { o.no = m[1]; o.b = ''; } return o; }
function act(n) { var k = kind(n), T = window.__teamX; if (!/^(assignment|fin|emp|mkt)_/.test(n.kind || '') || !T || !T.open) return n.act; return [{ asg: 'فتح التكليف', ctr: 'فتح العقد', pay: 'فتح المستحقات', req: 'فتح المعاملة' }[k[1]] || 'فتح', function () { T.open(n.kind, n.eid, k[1], (n.title || '') + ' ' + (n.text || '')); }]; }
var V = { f: 'all', n: 15, fresh: {}, open: {}, full: {} };
function item(n, more, redraw) { var k = kind(n), C = act(n), Z = split(n), t = Z.b, long = t.length > 150 || t.split('\n').length > 2, on = V.full[n.id];
  return el('article', { class: 'nc-i c-' + k[3] + (V.fresh[n.id] ? ' is-new' : '') }, [tile(k[2], k[3], 44, true), el('div', {}, [el('b', {}, [Z.t]), t ? el('p', { class: long && !on ? 'is-cl' : '' }, [t]) : null, el('time', { datetime: n.at.toISOString() }, [V.fresh[n.id] ? el('em', {}, ['جديد']) : null, Z.no ? el('bdi', { dir: 'ltr' }, [Z.no]) : null, iso(n.at) === iso(new Date()) ? U.rel(n.at) : U.dt(n.at).split(' · ')[1],
    long ? el('button', { type: 'button', class: 'nc-m', 'data-live-ok': '', onclick: function () { V.full[n.id] = !on; redraw(); } }, [on ? 'عرض أقل' : 'عرض النص كاملًا']) : null, more])]), C ? btn(C[0], { on: function () { C[1](); } }) : null]); }
function page(L, isNew, wait, redraw) {
  L.forEach(function (n) { if (isNew(n)) V.fresh[n.id] = 1; });
  var c = { all: L.length }; L.forEach(function (n) { var g = kind(n)[1]; c[g] = (c[g] || 0) + 1; }); if (!c[V.f]) V.f = 'all';
  var T = Object.keys(S).filter(function (k) { return c[k]; }), R = L.filter(function (n) { return V.f === 'all' || kind(n)[1] === V.f; }), D = [], M = {}, shown = 0;
  R.slice(0, V.n).forEach(function (n) { var d = iso(n.at); if (!M[d]) D.push(M[d] = { d: d, L: [] }); M[d].L.push(n); });
  var body = wait ? el('div', { class: 'scx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')]) : !L.length ? el('div', { class: 'tv-no' }, [tile('bell', 'saffron', 60, true), el('b', {}, ['لا إشعارات بعد'])]) : null;
  return el('div', { class: 'cmx scx tmx nc', dir: 'rtl' }, body ? [body] : [T.length > 2 ? el('div', { class: 'tv-sg is-' + T.length, role: 'tablist', 'aria-label': 'أنواع الإشعارات' }, T.map(function (k) { var on = V.f === k; return el('button', { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', class: on ? 'is-on' : '', 'data-live-ok': '', onclick: function () { V.f = k; V.n = 15; redraw(); } }, [ic(S[k][1], 17), el('span', {}, [S[k][0]]), el('i', {}, [num(c[k])])]); })) : null].concat(D.map(function (g) {
    var G = [], Q = {}; g.L.forEach(function (n) { var q = (n.kind || '') + '|' + n.title; if (Q[q]) Q[q].push(n); else G.push(Q[q] = [n]); });
    return el('section', { class: 'nc-d' }, [el('h3', {}, [dayT(g.d)])].concat(G.map(function (q) { var k = g.d + q[0].id, on = V.open[k]; if (q.length < 3 || on) return q.map(function (n, i) { return item(n, i === 0 && on ? el('button', { type: 'button', class: 'nc-m', 'data-live-ok': '', onclick: function () { V.open[k] = 0; redraw(); } }, ['طي المتشابه']) : null, redraw); });
      return item(q[0], el('button', { type: 'button', class: 'nc-m', 'data-live-ok': '', onclick: function () { V.open[k] = 1; redraw(); } }, ['و' + U.W(q.length - 1, 'واحد مثله', 'اثنان مثله', 'مثله', 'مثله')]), redraw); }))); }),
    [R.length > V.n ? btn('عرض المزيد (' + num(R.length - V.n) + ')', { cls: 'more', on: function () { V.n += 15; redraw(); } }) : null]).filter(Boolean)); }
var TM = 0;
function toast(n) { try { var o = document.getElementById('nc-t'), k = kind(n), C = act(n), Z = split(n); if (o) o.remove(); clearTimeout(TM); var x = function () { clearTimeout(TM); if (o) o.remove(); }, arm = function () { clearTimeout(TM); TM = setTimeout(x, 14000); };
  o = el('div', { id: 'nc-t', class: 'cmx', dir: 'rtl', role: 'status', onmouseenter: function () { clearTimeout(TM); }, onmouseleave: arm }, [el('div', { class: 'c-' + k[3] }, [tile(k[2], k[3], 48, true), el('div', {}, [el('small', {}, [S[k[1]] ? S[k[1]][0] : 'إشعار جديد', Z.no ? el('bdi', { dir: 'ltr' }, [Z.no]) : null]), el('b', {}, [Z.t]), Z.b ? el('p', {}, [Z.b]) : null]), el('div', { class: 'cmx-row' }, [C ? btn(C[0], { cls: 'pri', on: function () { x(); C[1](); } }) : null, btn(C ? 'لاحقًا' : 'إغلاق', { on: x })])])]);
  document.body.appendChild(o); arm(); return true; } catch (e) { return false; } }
window.__ntc = { page: page, toast: toast };
})();
