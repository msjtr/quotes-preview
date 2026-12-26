/* «الطلب الموحّد» — قسم مستقل معزول قيد التجربة، للمشرف العام وحده (المرجع: docs/unified/REPORT.md).
 * لا علاقة له بالطلبات ولا العروض ولا العقود ولا المالية: بياناته من /admin/api/ur/* فقط.
 * المسار (خمسة أقراص على شريط صاعد) مشترك مع صفحة العميل: /ur/scene.js — والحقول والقوائم من /ur/schema.js. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, ltr = U.ltr, num = U.num, tile = U.tile, ic = U.ic, IC = U.IC;
IC.doc = IC.doc || 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'; IC.urway = IC.urway || 'M12 3v18M5 5h11l3 2.500-3 2.500H5zM19 12H8l-3 2.500L8 17h11z'; IC.urjob = 'M4 8h16v11H4zM9 8V5h6v3M4 13h16'; IC.urbank = 'M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18'; IC.urcash = 'M3 7h18v10H3zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'; IC.urstop = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12'; IC.urpen = 'M4 20l1-5L16 4l4 4L9 19l-5 1zM13 7l4 4';
var KEY = 'adm-ur', TITLE = 'الطلب الموحّد', R = el('div', { class: 'cmx syx ur', dir: 'rtl' }), VER = ((document.querySelector('script[src*="ur-staff.js"]') || {}).src || '').split('v=')[1] || '1';
var ST = { v: 'list', D: null, at: 0, X: null, stg: 0, f: '', q: '', err: '', busy: '', ask: '', msg: null, log: false, open: '', B: null, bq: null, bt: 0, more: [], rej: {}, dec: '', why: '', guar: null, blob: {}, view: null };
function A() { return window.__teraApp; }
function sup() { try { return A().rqx.sup() === true; } catch (e) { return false; } }
/* الملفان المشتركان يُحمَّلان عند فتح القسم وحده */
var libs = null; function lib() { return libs || (libs = Promise.all(['schema.js', 'scene.js', 'ack.js'].map(function (f) { return new Promise(function (ok, no) { var s = el('script', { src: '/ur/' + f + '?v=' + VER }); s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }).concat([new Promise(function (ok) { var l = el('link', { rel: 'stylesheet', href: '/ur/scene.css?v=' + VER }); l.onload = l.onerror = ok; document.head.appendChild(l); })])).catch(function (e) { libs = null; throw e; })); }
function get(p) { return A().cmx().get('/admin/api/ur/' + p).then(ok1); }
function post(p, b) { return A().post('/admin/api/ur/' + p, b || {}).then(ok1); }
function ok1(j) { if (!j || j.ok === false || j.error) throw new Error((j && (j.message || j.error)) || 'تعذّر تنفيذ الإجراء. حاول مرة أخرى.'); return j; }
function n2(x) { return (Number(x) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function day(d) { return d ? new Date(String(d).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }) : '—'; }
function when(t) { return t ? new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''; }
/* الحالة: ما المطلوب الآن، ومن عليه الدور، وفي أي محطة */
var NOW = { msg: ['ينتظر أن يفتح العميل الرابط ويعبّئ بياناته', 'c'], sent: ['استلم الطلب', 's'], got: ['أضف المنتج وأرسل العرض المبدئي', 's'], offer: ['ينتظر رد العميل على العرض المبدئي', 'c'], ok: ['ينتظر أن يكمل العميل التحقق', 'c'], chk: ['راجع المستندات وأصدر القرار', 's'], fix: ['ينتظر المستندات من العميل', 'c'], prep: ['أرسل العرض النهائي', 's'], fin: ['ينتظر رد العميل على العرض النهائي', 'c'], inv: ['ينتظر توقيع العميل للعقد', 'c'], exec: ['نفّذ الطلب ثم أغلقه', 's'], done: ['اكتمل الطلب', 'd'], no: ['أُغلق: غير مؤهَّل', 'x'], dcl: ['أُغلق: اعتذر العميل', 'x'] };
function stg(r) { var a = window.URS.AT[r.state]; return a === undefined ? (r.fquote ? 2 : 0) : a; }

/* ── القراءة ── */
function load() { if (ST.busy === 'load') return; ST.busy = 'load'; ST.err = ''; lib().then(function () { return get('home'); }).then(function (j) { conf(j.cfg); ST.D = j; ST.at = Date.now(); }).catch(function (e) { ST.err = e.message || 'تعذّر تحميل القسم'; }).then(function () { ST.busy = ''; draw(); }); }
function openReq(id) { ST.busy = 'open'; ST.err = ''; draw(); get('req/' + id).then(function (j) { conf(j.cfg); ST.fees = j.fees; ST.GR = j.guar; ST.WHY = j.why; setX(j.req, true); ST.v = 'req'; deep(); }).catch(function (e) { ST.msg = ['bad', e.message]; }).then(function () { ST.busy = ''; draw(); top0(); }); }
function setX(x, fresh) { var ch = !ST.X || ST.X.id !== x.id || ST.X.state !== x.state; ST.X = x; if (ch || fresh) { ST.stg = Math.min(stg(x), 4); ST.ask = ''; ST.open = ''; ST.more = []; ST.rej = {}; ST.dec = ''; ST.why = ''; ST.guar = null; ST.gd = 3; ST.log = false; ST.bq = null; ST.B = x.state === 'got' || x.state === 'prep' ? build0(x) : null; if (ST.B) calc(); } }
function act(a, b, okT) { if (ST.busy) return; ST.busy = a; ST.msg = null; draw(); post('req/' + ST.X.id + '/act', Object.assign({ a: a }, b || {})).then(function (j) { setX(j.req); ST.at = 0; var s = j.sent; if (okT) ST.msg = ['ok', okT, s ? s.whatsapp && s.email ? 'وصلت الرسالة إلى واتساب والبريد.' : s.whatsapp ? 'أُرسلت على واتساب، ولم يُرسل البريد.' : s.email ? 'أُرسلت على البريد، ولم يُرسل واتساب.' : 'لم تُرسل الرسالة. أعد إرسال الرابط من الأعلى.' : '']; }).catch(function (e) { ST.msg = ['bad', e.message]; }).then(function () { ST.busy = ''; draw(); if (ST.msg) top0(); }); }
function top0() { requestAnimationFrame(function () { var y = R.getBoundingClientRect().top; if (y < 0) window.scrollBy({ top: y - 90 }); }); }

/* الحقول والمستندات والمدة كما ضُبطت في «إعدادات الرابط» */
function conf(c) { if (c) { window.URS.cfg(c); window.URAck.cfg(c); } }

/* ── قطع مشتركة ── */
function b0(cls, fn, kids, a) { return el('button', Object.assign({ type: 'button', class: cls, 'data-live-ok': '', onclick: fn }, a || {}), kids); }
/* شريط الأدوات: ثابت تحت رأس المنصة في كل شاشات القسم. الرجوع أوله، ثم العنوان، ثم الأدوات بأسمائها */
function tool(g, tone, t, fn, o) { o = o || {}; return b0('ur-tl3' + (o.on ? ' is-on' : ''), fn, [tile(g, tone, 30, true), el('span', { class: o.s ? 'l' : '' }, [t]), o.s ? el('span', { class: 's', 'aria-hidden': 'true' }, [o.s]) : null], { 'aria-pressed': o.on ? 'true' : null, disabled: !!o.dis }); }
function tbar(back, t, sub, tools) { return el('header', { class: 'ur-tb' }, [el('div', { class: 'ur-tbb' }, [back ? b0('ur-bk', function () { goList(); }, [ic('right', 25, 2.6), 'الطلبات']) : null, el('div', { class: 'ur-tbt' }, [el('b', {}, [t]), sub ? el('span', {}, [sub].flat()) : null])]), el('div', { class: 'ur-tbx' }, tools)]); }
/* الرجوع: من الزر، ومن زر المتصفح أو الجوال، ومن البند في القائمة الجانبية */
function deep() { try { if (!(history.state && history.state.ur)) history.pushState({ ur: 1 }, '', location.href); } catch (e) { void e; } }
function toList() { ST.v = 'list'; ST.X = null; ST.msg = null; ST.view = null; ST.log = false; ST.ask = ''; draw(); if (R.isConnected && Date.now() - ST.at > 3000) load(); window.scrollTo(0, 0); }
function goList() { if (ST.busy) return; toList(); try { if (history.state && history.state.ur) { window.__tqovSkip = Date.now(); history.back(); } } catch (e) { void e; } }
window.addEventListener('popstate', function () { if (R.isConnected && ST.v !== 'list' && !(history.state && history.state.ur)) toList(); });
document.addEventListener('click', function (e) { var n = e.target.closest && e.target.closest('[data-next-nav="' + KEY + '"]'); if (n && ST.v !== 'list') { ST.busy = ''; goList(); } }, true);
function scene(o) {
  var s = el('section', { class: 'ln ur-ln' }), m = el('div'); m.innerHTML = window.URScene(Object.assign({ names: window.URS.STAGES, act: 'data-st' }, o));
  while (m.firstChild) s.appendChild(m.firstChild);
  if (o.live) { var g = el('div', { class: 'ur-lv' }, o.live[0]); s.appendChild(g); s.appendChild(o.live[1]); s.classList.add('has-ph'); }
  [].forEach.call(s.querySelectorAll('[data-st]'), function (b) { b.setAttribute('data-live-ok', ''); b.addEventListener('click', function () { o.pick(Number(b.getAttribute('data-st'))); }); }); return s;
}
function box(cls, kids) { return el('section', { class: 'ur-bx ' + (cls || '') }, kids); }
function ttl(g, tone, t, right) { return el('header', { class: 'ur-tl' }, [tile(g, tone, 42, true), el('h2', {}, [t]), right || null]); }
function sig(t, tone) { return el('span', { class: 'ur-sg is-' + tone }, [t]); }
function note() { var m = ST.msg; return m ? el('div', { class: 'ur-ms is-' + m[0], role: 'status' }, [tile(m[0] === 'ok' ? 'check' : 'alert', m[0] === 'ok' ? 'green' : 'red', 40), el('div', {}, [el('b', {}, [m[1]]), m[2] ? el('span', {}, [m[2]]) : null]), b0('ur-x', function () { ST.msg = null; draw(); }, ['×'], { 'aria-label': 'إغلاق' })]) : null; }
function none(g, tone, t, s, b) { return box('ur-no', [tile(g, tone, 74, true), el('b', {}, [t]), s ? el('span', {}, [s]) : null, b || null]); }
/* إيصال ورقي: الحسبة كاملة ومواعيد الدفعات */
function receipt(q, t, tag) {
  if (!q) return null; var L = function (a, b, c) { return el('div', { class: 'ur-rl' + (c || '') }, [el('span', {}, [a]), el('b', {}, [typeof b === 'string' ? ltr(b) : b])]); };
  return el('section', { class: 'ur-rc' }, [tag || null, el('div', { class: 'ur-rt' }, [el('small', {}, [t]), el('strong', {}, [ltr(n2(q.total))]), el('small', {}, ['ريال شامل الضريبة']), el('b', {}, [(q.lines && q.lines[0] && q.lines[0].name) || ''])]),
    L('قيمة المنتج', n2(q.value)), q.qty > 1 ? L('الكمية', num(q.qty)) : null, q.qty > 1 ? L('سعر الوحدة', n2(q.unit)) : null].concat((q.items || []).filter(function (i) { return i.amt > 0; }).map(function (i) { return L(i.t + (q.hide.indexOf(i.id) >= 0 ? ' (مدمج للعميل)' : ''), n2(i.amt)); }), [L('المجموع قبل الضريبة', n2(q.sub)), L('ضريبة القيمة المضافة (' + num(q.vat_rate) + '٪)', n2(q.vat)), L('الإجمالي', n2(q.total), ' is-t'),
    el('div', { class: 'ur-rp' }, [['الدفعات', num(q.n)], ['قيمة الدفعة', n2(q.per)], ['أول دفعة', day(q.first)], ['آخر دفعة', day(q.last)]].map(function (x) { return el('div', {}, [el('small', {}, [x[0]]), el('b', {}, [x[1]])]); })),
    el('details', { class: 'ur-dt' }, [el('summary', {}, ['مواعيد الدفعات']), el('div', { class: 'ur-py' }, q.plan.map(function (p) { return el('div', {}, [el('small', {}, [day(p.due)]), el('b', {}, [ltr(n2(p.amount))])]); }))])]));
}
/* ── جوال العميل: الشاشة التي هو عليها الآن، من بيانات الطلب نفسها ── */
function hm(t) { return t ? new Date(t).toLocaleTimeString('ar-SA-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }) : ''; }
function fst(x) { return String(x.name || 'العميل').split(' ')[0]; }
var FST = ['بياناتك', 'الوظيفة', 'المالية', 'الالتزامات', 'دخل إضافي', 'الإيقاف', 'الطلب', 'كيف عرفت', 'مراجعة'];
function lines(n) { var L = []; for (var i = 0; i < n; i++) L.push(el('i', { class: 'ph-f' })); return L; }
function bar(t) { return el('div', { class: 'ph-b' }, [el('b', {}, ['منصة تيرا']), el('small', {}, [t || 'طلبك في تيرا'])]); }
function vault(k) { var s = '', P = function (d) { d = d * Math.PI / 180; return (60 + 50 * Math.cos(d)).toFixed(1) + ' ' + (60 + 50 * Math.sin(d)).toFixed(1); }; for (var i = 0; i < 6; i++) s += '<path d="M' + P(i * 60 - 81) + 'A50 50 0 0 1 ' + P(i * 60 - 39) + '" class="' + (k ? 'k' : i < 2 ? 'o' : '') + '"/>'; var d = el('div', { class: 'ph-v' }); d.innerHTML = '<svg viewBox="0 0 120 120">' + s + '<circle cx="60" cy="60" r="32"/><path class="m" d="' + (k ? 'M47 61l9 9 18-19' : 'M60 42l14 5v10c0 9-6 15-14 18-8-3-14-9-14-18V47z') + '"/></svg>'; return d; }
function rcp(q, t) { return el('div', { class: 'ph-p' }, [el('small', {}, [t]), el('strong', {}, [ltr(n2(q.total))]), el('span', {}, [num(q.n) + ' دفعات × ', ltr(n2(q.per))]), el('i', { class: 'ph-ok' }, ['أوافق على العرض']), el('i', { class: 'ph-no' }, ['أعتذر'])]); }
function docL(L, x) { return el('div', { class: 'ph-l' }, L.slice(0, 5).map(function (d) { var f = x.files.filter(function (z) { return z.doc === d && z.state !== 'bad'; })[0]; return el('span', { class: f ? 'k' : '' }, [d]); })); }
function noti(x, a) { return el('div', { class: 'ph-n' + (a ? ' is-in' : '') }, [el('img', { src: '/crq/logo.svg', alt: '' }), el('div', {}, [el('b', {}, ['منصة تيرا']), el('span', {}, ['رابط طلبك وصل ', x ? ltr(x.no) : null])]), el('small', {}, ['الآن'])]); }
function lock(kids) { var n = new Date(); return [el('div', { class: 'ph-t' }, [el('b', {}, [n.toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit' })]), el('small', {}, [n.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' })])])].concat(kids); }
function screen(x) {
  var s = x.state, m = x.marks, L = x.live || {};
  if (s === 'msg' && !m.open) return ['lk', lock([noti(x, true)])];
  if (s === 'msg' && !m.ver) return ['nv', [vault(), el('b', { class: 'ph-h' }, ['تحقق سريع'])]];
  if (s === 'msg' && !L.acks) return ['', [bar(), el('b', { class: 'ph-h' }, ['قبل أن تبدأ']), el('div', { class: 'ph-l' }, window.URAck.need('start').slice(0, 5).map(function (n) { return el('span', {}, [window.URAck.title(n)]); }))]];
  if (s === 'msg') return ['', [bar(), el('div', { class: 'ph-g' }, FST.map(function (f, i) { return el('i', { class: i < L.step ? 'd' : i === L.step ? 'c' : '' }); })), el('b', { class: 'ph-h' }, [FST[L.step]])].concat(lines(4), [el('i', { class: 'ph-ok' }, [L.step < 8 ? 'التالي' : 'إرسال الطلب'])])];
  if (s === 'offer') return ['', [bar(), rcp(x.quote, 'عرض سعر مبدئي')]];
  if (s === 'fin') return ['', [bar(), rcp(x.fquote, 'العرض النهائي')]];
  if (s === 'ok') return ['', [bar(), el('b', { class: 'ph-h' }, ['أكمل التحقق']), docL(x.docs || [], x), el('i', { class: 'ph-ok' }, ['إرسال التحقق'])]];
  if (s === 'fix') return ['', [bar(), el('b', { class: 'ph-h' }, ['مطلوب منك مستندات']), docL(L.need || [], x), el('i', { class: 'ph-ok' }, ['إرسال المستندات'])]];
  if (s === 'sent') return ['', [bar(), vault(true), el('b', { class: 'ph-h is-c' }, ['وصلنا طلبك']), el('span', { class: 'ph-s' }, ['يستلمه فريق تيرا ويبلغك.'])]];
  return ['', [bar('عقدك'), el('div', { class: 'ph-c' }, [el('b', {}, [((x.contract || {}).doc || {}).title || 'العقد'])].concat([1, 2, 3, 4, 5].map(function () { return el('i'); }), [sign(s !== 'inv')])), s === 'inv' ? el('i', { class: 'ph-ok' }, ['توقيع العقد']) : null]];
}
function sign(k) { var d = el('div', { class: 'ph-w' + (k ? ' k' : '') }); d.innerHTML = '<svg viewBox="0 0 120 40"><path pathLength="100" d="M8 28c10-22 18-22 14-4s8 4 14-8 8-4 6 4 10 6 16-4 8 0 8 4 12 4 20-6 14-4 24-2"/><path class="u" d="M4 36h112"/></svg>'; return d; }
function phone(sc) { return el('div', { class: 'ur-ph', 'aria-hidden': 'true' }, [el('div', { class: 'ph' }, [el('span', { class: 'ph-d' }, [el('span', { class: 'ph-x is-' + (sc[0] || 'w') }, sc[1])])])]); }
/* مسار صغير: ما حدث ووقته، ثم ما ننتظره */
/* مصدر الطلب: رابط أرسلناه لعميل محدد · رابط مفتوح باسم صاحبه · من حساب العميل */
function srcT(r) { var s = r.src || {}; return s.k === 'acct' ? 'من حسابه' : s.k === 'open' ? s.l === 'tera' ? 'رابط تيرا العام' : 'رابط ' + s.t : 'أرسلناه له'; }
function who(r) { return el('span', { class: 'ur-wh' }, [el('i', { class: 'is-' + ((r.src || {}).k || 'sys') }, [srcT(r)]), el('i', { class: r.asg ? 'is-on' : 'is-no' }, [r.asg ? 'مع ' + r.asg.t : 'لم يُسند'])]); }
/* الإسناد: للمشرف العام، والطلب يبقى أمامه بكل صلاحياته */
function asgQ() {
  var x = ST.X; if (ST.ask !== 'asg') return null; var set = function (id, t) { ST.ask = ''; act('assign', { to: id }, t); };
  return el('div', { class: 'ur-rmq is-as' }, [tile('assign', 'sky', 54, true), el('div', { class: 'ur-rmt' }, [el('b', {}, [x.asg ? 'مع ' + x.asg.t : 'أسند الطلب لموظف']), el('span', {}, ['يبقى الطلب أمامك وبكل صلاحياتك. لا تصل الموظف رسالة أثناء التجربة.'])]), el('div', { class: 'ur-ch', role: 'group', 'aria-label': 'الموظف' }, (ST.D.team || []).map(function (s) { var on = x.asg && x.asg.id === s.id; return b0(on ? 'is-on' : '', function () { if (!on) set(s.id, 'أُسند الطلب إلى ' + s.t); }, [s.t], { 'aria-pressed': on ? 'true' : 'false', disabled: !!ST.busy }); }).concat(x.asg ? [b0('', function () { set('', 'أُلغي الإسناد'); }, ['إلغاء الإسناد'], { disabled: !!ST.busy })] : []))]);
}
/* الروابط المفتوحة: رابط واحد لأي عميل. رمز كل رابط هو رمز الموظف أو المسوّق القائم نفسه */
var LK = { tera: ['urway', 'teal', 'يصلك الطلب مباشرة'], emp: ['assign', 'sky', 'رمز الموظف '], mkt: ['user', 'saffron', 'رمز المسوّق '] };
function linksV() {
  var D = ST.D, cp = function (l) { navigator.clipboard.writeText(l.url).then(function () { ST.msg = ['ok', 'نُسخ ' + (l.k === 'tera' ? l.t : 'رابط ' + l.t), 'ألصقه في أي محادثة.']; draw(); }, function () { ST.msg = ['bad', 'تعذّر النسخ']; draw(); }); };
  return [box('', [ttl('urway', 'teal', 'رابط واحد لأي عميل'), el('p', { class: 'ur-qt' }, ['أرسله بلا كتابة أي بيانات. النظام يعرف العميل بعد الرمز، وكل الطلبات تصلك لتسندها.']), el('div', { class: 'ur-lks' }, (D.links || []).map(function (l) { var m = LK[l.k], n = D.rows.filter(function (r) { return r.src && r.src.code === l.code; }).length;
    return el('div', { class: 'ur-lk' }, [tile(m[0], m[1], 46, true), el('div', {}, [el('b', {}, [l.t]), el('small', {}, l.k === 'tera' ? [m[2]] : [m[2], ltr(l.code)])]), el('span', { class: 'ur-lkn' }, [n ? n === 1 ? 'طلب واحد' : num(n) + ' طلبات' : 'لا طلبات بعد']), el('div', { class: 'ur-row' }, [btn('نسخ الرابط', { cls: 'pri', ic: 'file', on: function () { cp(l); } }), btn('فتح', { ic: 'eye', on: function () { window.open(l.url, '_blank', 'noopener'); } })])]); }))]),
    box('', [ttl('user', 'saffron', 'جرّب الرابط المفتوح'), el('p', { class: 'ur-qt' }, ['يفتح الآن بجوالك أو بريدك فقط. اختر كيف يعاملك النظام عند فتحه:']), el('div', { class: 'ur-ch', role: 'group', 'aria-label': 'صفة التجربة' }, [['reg', 'عميل مسجّل، وبياناته من ملفه'], ['new', 'عميل جديد، ويكتب بياناته']].map(function (o) { var on = D.as === o[0]; return b0(on ? 'is-on' : '', function () { if (on || ST.busy) return; ST.busy = 'as'; draw(); post('as', { as: o[0] }).then(function (j) { D.as = j.as; ST.msg = null; }).catch(function (e) { ST.msg = ['bad', e.message]; }).then(function () { ST.busy = ''; draw(); }); }, [o[1]], { 'aria-pressed': on ? 'true' : 'false', disabled: !!ST.busy }); }))])];
}
function trk(L) { var on = false; return el('ol', { class: 'ur-tk2' }, L.map(function (l) { var c = l[1] ? 'd' : on ? '' : 'n'; if (!l[1]) on = true; return el('li', { class: c }, [el('i'), el('b', {}, [l[0]]), el('small', {}, [l[1] ? hm(l[1]) : (c === 'n' && l[2]) || ''])]); })); }
function pill() { var m = ST.msg; return m ? el('p', { class: 'ur-pl is-' + m[0], role: 'status' }, [m[1] + (m[2] ? '. ' + m[2] : '')]) : null; }
/* الرسالة تطير من الزر إلى الجوال */
function fly(from) { var p = R.querySelector('.ph-d'); if (!p || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) return; var a = from.getBoundingClientRect(), b = p.getBoundingClientRect(), n = el('span', { class: 'ur-fly', 'aria-hidden': 'true' }, [ic('send', 26, 2.2)]), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .35 - a.top - a.height / 2; n.style.left = a.left + a.width / 2 - 26 + 'px'; n.style.top = a.top + a.height / 2 - 26 + 'px'; document.body.appendChild(n); n.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(0, dy) - 70) + 'px) rotate(-14deg) scale(1.15)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { n.remove(); }; }
function left(e) { if (!e) return ''; var h = Math.floor((new Date(e) - Date.now()) / 36e5), D = h >= 72, n = D ? Math.floor(h / 24) : h, u = D ? ['يوم', 'يومان', 'أيام', 'يومًا'] : ['ساعة', 'ساعتان', 'ساعات', 'ساعة']; return h < 0 ? 'انتهت مدة الرابط، أرسل تذكيرًا لتجديدها' : 'الرابط مفتوح حتى ' + when(e) + '، ويبقى ' + (n < 1 ? 'أقل من ساعة' : n === 1 ? u[0] : n === 2 ? u[1] : num(n) + ' ' + (n < 11 ? u[2] : u[3])); }
var SPAN = [[24, 'يوم'], [48, 'يومان'], [72, '3 أيام'], [168, 'أسبوع']];
function spans(cur, set) { return el('div', { class: 'ur-ch ur-spn', role: 'group', 'aria-label': 'مدة الرابط' }, SPAN.map(function (p) { return b0(cur === p[0] ? 'is-on' : '', function () { set(p[0]); draw(); }, [p[1]], { 'aria-pressed': cur === p[0] ? 'true' : 'false' }); })); }
/* التذكير: يعيد إرسال الرابط نفسه بمدة جديدة */
function canRem(x) { return ['exec', 'done', 'dcl', 'no'].indexOf(x.state) < 0 && NOW[x.state][1] === 'c'; }
function remQ() {
  var x = ST.X, m = x.marks; if (ST.ask !== 'rem' || !canRem(x)) return null; var h = ST.hrs || x.hours || 48;
  return el('div', { class: 'ur-rmq' }, [tile('bell', 'saffron', 54, true), el('div', { class: 'ur-rmt' }, [el('b', {}, ['ذكّر ' + fst(x)]), el('span', {}, [m.rem ? 'آخر تذكير ' + when(m.rem) + (m.remn > 1 ? '، وعددها ' + num(m.remn) : '') : 'لم يُرسل له تذكير بعد'])]), el('div', { class: 'ur-rmd' }, [el('small', {}, ['مدة الرابط من الآن']), spans(h, function (v) { ST.hrs = v; })]),
    b0('ur-go', function (e) { fly(e.currentTarget); ST.ask = ''; act('resend', { hours: h }, 'أُرسل التذكير'); }, [ST.busy ? 'جارٍ الإرسال…' : 'إرسال التذكير'], { disabled: !!ST.busy })]);
}
function live(x) {
  var s = x.state, m = x.marks, L = x.live || {}, n = fst(x), h, d = '', K, b = null, go = function (a, o, t, w) { return b0('ur-nw', function () { act(a, o, t); }, [ST.busy ? 'لحظة…' : w], { disabled: !!ST.busy }); };
  var till = left(x.exp);
  if (s === 'msg') { h = !m.open ? 'الرابط في طريقه إلى ' + n : !m.ver ? n + ' فتح الرابط' : !L.acks ? n + ' يقرأ الإقرارات' : L.step < 8 ? n + ' يعبّئ بياناته' : n + ' يراجع قبل الإرسال'; d = till; K = [['أُرسل', m.msg], ['فتحه', m.open, 'ننتظره'], ['تحقق', m.ver, 'الآن'], ['يعبّئ', null, L.acks ? num(L.step + 1) + ' من 9' : 'الإقرارات'], ['يرسل', null]]; }
  else if (s === 'sent') { h = 'وصل طلب ' + n; d = 'باستلامه تصله رسالة «استلمنا طلبك».'; K = [['أُرسل', m.msg], ['فتحه', m.open], ['تحقق', m.ver], ['أرسل بياناته', m.sent], ['تستلمه', null, 'عليك']]; b = go('receive', {}, 'استلمت الطلب', 'استلام الطلب'); }
  else if (s === 'offer') { h = 'العرض المبدئي أمام ' + n; d = till; K = [['استلمته', m.got], ['أُرسل العرض', m.offer], ['رده', null, 'ننتظره']]; }
  else if (s === 'ok') { var D = x.docs || [], c = D.filter(function (z) { return x.files.some(function (f) { return f.doc === z; }); }).length; h = 'وافق ' + n + '، ويكمل التحقق'; d = till; K = [['وافق', m.ok], ['المستندات', null, num(c) + ' من ' + num(D.length)], ['يرسلها', null]]; }
  else if (s === 'fix') { h = 'طلبت من ' + n + ' مستندات'; d = till; K = [['طُلبت', m.fix], ['يرفقها', null, 'ننتظرها'], ['تراجعها', null]]; }
  else if (s === 'fin') { h = 'العرض النهائي أمام ' + n; d = till; K = [['القرار', m.dec], ['أُرسل العرض', m.fin], ['رده', null, 'ننتظره'], ['العقد', null]]; }
  else if (s === 'inv') { h = 'العقد بانتظار توقيع ' + n; d = till; K = [['وافق على العرض', m.inv], ['يوقّع', null, 'ننتظره'], ['التنفيذ', null]]; }
  else if (s === 'exec') { h = 'وقّع ' + n + ' العقد'; d = 'نفّذ الطلب ثم أغلقه، ويصله إشعار الاكتمال.'; K = [['وافق على العرض', m.inv], ['وقّع', m.sign], ['التنفيذ', null, 'عليك']]; b = go('close', {}, 'اكتمل الطلب', 'تم التنفيذ، أغلق الطلب'); }
  else if (s === 'done') { h = 'اكتمل طلب ' + n; d = 'الإجمالي ' + n2(x.fquote.total) + ' ريال على ' + window.URS.mon(x.fquote.n) + '.'; K = [['أُرسل الرابط', m.msg], ['وافق', m.ok], ['وقّع العقد', m.sign], ['أُغلق', m.done]]; }
  else return null;
  return [[pill(), el('h2', {}, [h]), d ? el('p', {}, [d]) : null, trk(K), b ? el('div', { class: 'ur-row' }, [b]) : null].filter(Boolean), phone(screen(x))];
}
/* حقائب البيانات: كل مجموعة حقيبة تُفتح تحتها */
var BAG = { user: ['user', 'sky'], job: ['urjob', 'teal'], cash: ['urcash', 'green'], stop: ['urstop', 'red'], box: ['box', 'saffron'], ask: ['chat', 'sky'], file: ['file', 'teal'], bank: ['urbank', 'saffron'] };
var GT = { 'بياناتك الأساسية': 'البيانات الأساسية', 'معلوماتي الوظيفية': 'الوظيفة', 'معلوماتي المالية': 'الدخل', 'الالتزامات والمصروفات': 'الالتزامات', 'مصدر دخل إضافي': 'دخل إضافي', 'كيف عرفت عنا': 'كيف عرف عنا' };
function bags(G, key) {
  var i = G.map(function (g, j) { return key + j; }).indexOf(ST.open), cur = G[i], out = [el('div', { class: 'ur-bg' }, G.map(function (g, j) { var k = key + j, on = ST.open === k, B = BAG[g.ic] || ['file', 'slate'], H = g.rows.filter(function (r) { return r.star && r.v; })[0] || g.rows.filter(function (r) { return r.v; })[0]; return b0('ur-bgi' + (on ? ' is-on' : ''), function () { ST.open = on ? '' : k; draw(); }, [tile(B[0], B[1], 46, true), el('span', {}, [el('b', {}, [GT[g.t] || g.t]), H ? el('small', {}, [H.v]) : null])], { 'aria-expanded': on ? 'true' : 'false' }); }))];
  if (cur) out.push(el('div', { class: 'ur-bgo' }, cur.rows.map(function (r) { return el('div', { class: r.star ? 'is-star' : '' }, [el('small', {}, [r.t]), el('b', {}, [/^\+?[\d.\- ]+$/.test(r.v) || /@/.test(r.v) ? ltr(r.v) : r.v || '—'])]); })));
  return out;
}
function client(x) {
  if (!x.a) return null; var m = x.money || {}, via = x.emp ? ['موظف', x.emp] : x.mkt ? ['مسوّق', x.mkt] : null, sus = x.form.sus === 'نعم';
  return box('', [ttl('user', 'sky', 'العميل كما كتب بياناته'), el('div', { class: 'ur-kp' }, [['طلب', n2(x.want), 'ريال'], ['على', window.URS.mon(x.n), ''], ['الدخل', n2(m.income), 'ريال شهريًا'], ['الالتزامات والمصروفات', n2(m.obl), 'ريال شهريًا'], m.sday ? ['نزول الراتب', m.sday, ''] : null, ['إيقاف خدمات الآن', x.form.sus, sus ? 'انتبه' : '', sus ? 'is-w' : '']].filter(Boolean).map(function (k) { return el('div', { class: k[3] || '' }, [el('small', {}, [k[0]]), el('b', {}, [/^[\d,.]+$/.test(k[1]) ? ltr(k[1]) : k[1]]), k[2] ? el('i', {}, [k[2]]) : null]); })),
    via ? el('div', { class: 'ur-via' }, [tile('star', 'saffron', 40), el('div', {}, [el('b', {}, ['جاء عن طريق ' + via[0] + '، الرمز ', ltr(via[1])]), el('span', {}, ['ينتقل الرمز مع الطلب حتى العقد لحساب النسبة.'])])]) : null].concat(bags(x.a, 'a')));
}

/* ── الحسبة ── */
function build0(x) { var p = x.product, q = x.quote, f = x.form || {}; return { p: Object.assign({}, p ? p.form : { qty: '1' }), value: String(p ? p.value : x.want), card: p && p.card ? String(p.card) : '', n: q ? q.n : x.n || 1, first: q ? q.first : f.pay, items: q ? q.items.map(function (i) { return { id: i.id, amt: i.amt, man: i.man || i.kind === 'manual', vat: i.vat }; }) : null, hide: q ? q.hide.slice() : [] }; }
function calc() { clearTimeout(ST.bt); var X = ST.X, k = ST.ck = (ST.ck || 0) + 1; ST.bt = setTimeout(function () { post('req/' + X.id + '/calc', ST.B).then(function (j) { if (k !== ST.ck || ST.X !== X) return; ST.bq = j.err ? { err: j.err } : j; if (j.q && !ST.B.items) ST.B.items = j.q.items.map(function (i) { return { id: i.id, amt: i.amt, man: false, vat: i.vat }; }); paper(); }).catch(function (e) { if (k === ST.ck) { ST.bq = { err: e.message }; paper(); } }); }, 350); }
/* الإيصال يتجدد وحده فلا تنقطع الكتابة */
function paper() { var h = R.querySelector('.ur-pv'); if (h) h.replaceChildren.apply(h, pv()); [].forEach.call(R.querySelectorAll('[data-fee]'), function (i) { var z = ST.bq && ST.bq.q && ST.bq.q.items.filter(function (t) { return t.id === i.getAttribute('data-fee'); })[0]; if (z && document.activeElement !== i) i.value = z.amt || ''; }); var go = R.querySelector('.ur-go'); if (go) go.disabled = !(ST.bq && ST.bq.q) || !!ST.busy; }
function pv() { var B = ST.bq; if (!B) return [el('div', { class: 'ur-wt' }, [tile('clock', 'slate', 48), el('span', {}, ['جارٍ الحساب…'])])]; if (B.err) return [el('div', { class: 'ur-wt' }, [tile('edit', 'saffron', 56, true), el('b', {}, [B.err])])]; var up = B.product.value - B.product.asked; return [up > .004 ? el('div', { class: 'ur-tip' }, ['رُفعت القيمة ' + n2(up) + ' ريال ليكون عدد البطاقات صحيحًا.']) : null, receipt(B.q, 'هكذا يصل العميل')].filter(Boolean); }
function fld(t, c, s) { return el(c.tagName === 'INPUT' ? 'label' : 'div', { class: 'ur-fd' }, [el('span', {}, [t]), c, s ? el('small', {}, [s]) : null]); }
function inp(v, on, a) { return el('input', Object.assign({ class: 'cmx-in', dir: 'ltr', inputmode: 'decimal', value: v == null ? '' : v, oninput: function (e) { on(e.target.value); calc(); } }, a || {})); }
function datePick(v, on) { var K = null; try { K = A().kit && A().kit(); } catch (e) { K = null; } return K && K.datePick ? el('div', { class: 't2 cmx-dp' }, [K.datePick({ value: v || '', title: 'أول دفعة', onChange: function (z) { on(z || ''); } })]) : el('input', { type: 'date', class: 'cmx-in', value: v || '', onchange: function (e) { on(e.target.value); } }); }
function builder(final) {
  var S = window.URS, B = ST.B, P = B.p, ch = function () { calc(); draw(); }; S.use(P); var F = S.fields(S.SP[0]).filter(function (f) { return f[0] !== 'qty'; }), pre = P.ptype === S.L.TYP[0], fees = ST.fees || [], v = S.num(B.value), mx = S.maxN(v), L = [];
  for (var i = 1; i <= Math.max(mx, Number(B.n) || 1); i++) L.push([String(i), S.mon(i)]);
  var x = ST.X, more = x.form && x.form.more, less = final && x.decision && x.decision.d === 'less';
  return el('div', { class: 'ur-2' }, [el('div', {}, [
    box('', [ttl('box', 'saffron', 'المنتج'), more ? el('p', { class: 'ur-qt' }, ['كتب العميل: ' + more]) : null, el('div', { class: 'ur-fs' }, F.map(function (f) { var k = f[0]; return fld(f[1], f[2] === 's' ? U.sel(P[k] || '', [['', 'اختر']].concat(f[3].map(function (o) { return [o, o]; })), function (z) { P[k] = z; if (k === 'ptype') ['car', 'br', 'sku', 'pname', 'desc'].forEach(function (d) { delete P[d]; }); if (k === 'br') { delete P.sku; delete P.pname; } ch(); }, f[1]) : inp(P[k], function (z) { P[k] = z; }, { dir: 'rtl', inputmode: 'text', maxlength: '160' })); }))]),
    box('', [ttl('urcash', 'green', 'القيمة والدفعات'), less ? el('p', { class: 'ur-qt is-w' }, ['القرار بمبلغ أقل: خفّض القيمة عن ', ltr(n2(x.quote.value)), ' ريال.']) : null, el('div', { class: 'ur-fs' }, [fld('قيمة المنتج (ريال)', inp(B.value, function (z) { B.value = z; }), 'طلب العميل ' + n2(x.want)), pre ? fld('سعر البطاقة (ريال)', inp(B.card, function (z) { B.card = z; }), 'يحدد عدد البطاقات') : P.ptype ? fld('الكمية', U.sel(P.qty || '1', Array.from({ length: 20 }, function (_, i) { return [String(i + 1), String(i + 1)]; }), function (z) { P.qty = z; ch(); }, 'الكمية')) : null,
      fld('عدد الدفعات', U.sel(String(B.n), L, function (z) { B.n = Number(z); ch(); }, 'عدد الدفعات'), 'حتى ' + S.mon(mx) + ' لهذه القيمة'), fld('تاريخ أول دفعة', datePick(B.first, function (z) { B.first = z; calc(); }))])]),
    box('', [ttl('list', 'teal', 'البنود'), el('div', { class: 'ur-fe' }, fees.map(function (f) { var it = (B.items || []).filter(function (z) { return z.id === f.k; })[0], hid = B.hide.indexOf(f.k) >= 0, put = function (z) { B.items = B.items || []; it = B.items.filter(function (y) { return y.id === f.k; })[0]; if (!it) { it = { id: f.k, vat: f.taxable !== false }; B.items.push(it); } it.amt = Number(String(z).replace(/[^\d.]/g, '')) || 0; it.man = true; };
      return el('div', {}, [el('b', {}, [f.name]), inp(it && (it.man || it.amt) ? it.amt : '', put, { placeholder: '0', 'data-fee': f.k, 'aria-label': f.name }), b0('ur-tg' + (hid ? ' is-on' : ''), function () { var i = B.hide.indexOf(f.k); if (i >= 0) B.hide.splice(i, 1); else B.hide.push(f.k); ch(); }, [hid ? 'مدمج' : 'بند مستقل'], { 'aria-pressed': hid ? 'true' : 'false', title: 'كيف يظهر للعميل' })]); }))]),
    final ? guars() : null]), el('div', { class: 'ur-sd' }, [el('div', { class: 'ur-pv' }, pv()), b0('ur-go', function () { act(final ? 'final' : 'offer', final ? Object.assign({ guar: ST.guar || [], days: ST.gd || 3 }, B) : B, final ? 'أُرسل العرض النهائي' : 'أُرسل العرض المبدئي'); }, [ST.busy ? 'جارٍ الإرسال…' : final ? 'إرسال العرض النهائي للعميل' : 'إرسال العرض: مؤهَّل مبدئيًا'], { disabled: !(ST.bq && ST.bq.q) || !!ST.busy })])]);
}
var GI = { bond: ['doc', 'navy'], cheque: ['urcash', 'saffron'], standing_order: ['cal', 'sky'], none: ['shield', 'slate'] };
function guars() { ST.guar = ST.guar || []; return box('', [ttl('shield', 'teal', 'الضمان المطلوب من العميل'), el('div', { class: 'ur-gr' }, ST.GR.map(function (g) { var on = ST.guar.indexOf(g[0]) >= 0; return b0('ur-gi' + (on ? ' is-on' : ''), function () { if (g[0] === 'none') ST.guar = on ? [] : ['none']; else { ST.guar = ST.guar.filter(function (k) { return k !== 'none' && k !== g[0]; }); if (!on) ST.guar.push(g[0]); } draw(); }, [tile(GI[g[0]][0], GI[g[0]][1], 48, true), el('b', {}, [g[1]])], { 'aria-pressed': on ? 'true' : 'false' }); })), ST.guar.length && ST.guar[0] !== 'none' ? el('div', { class: 'ur-gd' }, [el('b', {}, ['مدة تسليم الضمانات']), el('div', { class: 'ur-ch', role: 'group', 'aria-label': 'مدة تسليم الضمانات' }, [3, 5, 7].map(function (n) { var on = (ST.gd || 3) === n; return b0(on ? 'is-on' : '', function () { ST.gd = n; draw(); }, [num(n) + ' أيام'], { 'aria-pressed': on ? 'true' : 'false' }); })), el('span', {}, ['لو وافق اليوم فآخر موعد ' + new Date(Date.now() + (ST.gd || 3) * 864e5).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }) + '. ويُحسب من يوم موافقته.'])]) : null]); }

/* ── المحطات ── */
function later(t) { return none('clock', 'slate', t, '', b0('ur-go is-s', function () { ST.stg = stg(ST.X); draw(); top0(); }, ['المرحلة الحالية'])); }
var PG = [
  function (x) { /* العرض المبدئي */
    if (x.state === 'msg') return [];
    if (x.state === 'sent') return [client(x)];
    if (x.state === 'got') return [client(x), builder(false)];
    return [el('div', { class: 'ur-2' }, [el('div', {}, [client(x)]), el('div', { class: 'ur-sd' }, [receipt(x.quote, 'العرض المبدئي', x.marks.ok ? sig('وافق العميل ' + when(x.marks.ok), 'ok') : x.state === 'dcl' ? sig('اعتذر العميل', 'no') : sig('بانتظار رد العميل', 'wt'))])])];
  },
  function (x) { /* التحقق */
    if (stg(x) < 1 || (x.state === 'dcl' && !x.marks.ok)) return [later('تبدأ بعد موافقة العميل على العرض المبدئي')]; if (x.state === 'ok') return [client(x)];
    var can = x.state === 'chk', F = x.files, bad = F.filter(function (f) { return f.state === 'bad'; }).length, left = F.filter(function (f) { return f.state !== 'ok'; }).length;
    return [box('', [ttl('file', 'teal', 'المستندات', sig(left ? 'بقي ' + num(left) : 'قُبلت كلها', left ? 'wt' : 'ok')), el('div', { class: 'ur-ds' }, F.map(function (f) { return docCard(f, can); })),
      can ? el('div', { class: 'ur-mo' }, [el('b', {}, ['تحتاج مستندًا آخر؟']), el('div', { class: 'ur-ch' }, x.askable.filter(function (d) { return !F.some(function (f) { return f.doc === d; }); }).map(function (d) { var on = ST.more.indexOf(d) >= 0; return b0(on ? 'is-on' : '', function () { if (on) ST.more.splice(ST.more.indexOf(d), 1); else ST.more.push(d); draw(); }, [d], { 'aria-pressed': on ? 'true' : 'false' }); })), bad || ST.more.length ? b0('ur-go is-s', function () { act('ask', { docs: ST.more }, 'أُرسل الطلب للعميل'); }, [ST.busy === 'ask' ? 'جارٍ الإرسال…' : 'إرسال المطلوب للعميل'], { disabled: !!ST.busy }) : null]) : null]),
      x.b ? box('', [ttl('urbank', 'saffron', 'ما أكمله العميل')].concat(bags(x.b, 'b'))) : null, scale(x), can ? decide(x, left) : x.decision && x.decision.d ? verdict(x) : null];
  },
  function (x) { /* العرض النهائي */
    if (stg(x) < 2) return [later('يبدأ بعد القرار')]; if (x.state === 'prep') return [builder(true)];
    return [el('div', { class: 'ur-2 is-e' }, [receipt(x.quote, 'العرض المبدئي'), receipt(x.fquote, 'العرض النهائي', stg(x) > 2 ? sig('وافق العميل ' + when(x.marks.inv), 'ok') : x.state === 'dcl' ? sig('اعتذر العميل', 'no') : sig('بانتظار رد العميل', 'wt'))]), box('ur-cta', [tile('shield', 'teal', 54, true), el('div', {}, [el('b', {}, ['الضمان: ' + ((x.contract || {}).guar_t || []).join('، ')]), el('span', {}, [((x.contract || {}).guar_ok ? 'وافق عليه العميل مع العرض النهائي.' : 'يوافق عليه العميل مع العرض النهائي.') + (x.due ? ' آخر موعد للتسليم: ' + x.due.t + (x.contract.due ? '' : ' إن وافق اليوم') + '.' : '')])])])];
  },
  function (x) { if (stg(x) < 3) return [later('يبدأ بعد موافقة العميل على العرض النهائي')]; return [paperCt(x)]; },
  function (x) {
    if (x.state !== 'done') return [later('يصل إليها الطلب بعد التنفيذ')]; var M = x.marks, L = [['وصل الرابط', M.msg], ['أرسل العميل بياناته', M.sent], ['العرض المبدئي', M.offer], ['وافق على المبدئي', M.ok], ['أكمل التحقق', M.chk], ['القرار', M.dec], ['العرض النهائي', M.fin], ['وافق على النهائي', M.inv], ['توقيع العقد', M.sign], ['الإغلاق', M.done]];
    return [x.emp || x.mkt ? el('div', { class: 'ur-via' }, [tile('star', 'saffron', 40), el('div', {}, [el('b', {}, [(x.emp ? 'رمز الموظف ' : 'رمز المسوّق '), ltr(x.emp || x.mkt)]), el('span', {}, ['وصل مع الطلب إلى العقد. في التجربة لا تُحسب نسبة.'])])]) : null, box('', [ttl('clock', 'sky', 'رحلة الطلب'), el('ol', { class: 'ur-jn' }, L.map(function (l) { return el('li', {}, [el('i'), el('b', {}, [l[0]]), el('small', {}, [when(l[1])])]); }))])];
  }];
function blob(f) { var z = ST.blob[f.id]; if (z) return z; z = ST.blob[f.id] = { u: '' }; A().token().then(function (t) { return fetch('/admin/api/ur/file/' + f.id, { headers: { Authorization: 'Bearer ' + t } }); }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { z.u = URL.createObjectURL(b); draw(); }).catch(function () { z.er = true; draw(); }); return z; }
function docCard(f, can) {
  var z = blob(f), img = /^image/.test(f.mime), rj = ST.rej[f.id], set = function (st, n) { act('doc', { file: f.id, st: st, note: n || '' }); };
  return el('article', { class: 'ur-dc is-' + f.state }, [b0('ur-th', function () { if (z.u) { ST.view = ST.view === f.id ? null : f.id; draw(); } }, [img && z.u ? el('img', { src: z.u, alt: f.doc }) : tile('file', f.state === 'ok' ? 'green' : f.state === 'bad' ? 'red' : 'teal', 62, true), el('i', {}, [z.er ? 'تعذّر التحميل' : !z.u ? 'جارٍ التحميل…' : ST.view === f.id ? 'إغلاق' : 'عرض'])], { 'aria-label': 'عرض ' + f.doc }), el('b', {}, [f.doc]), f.state === 'ok' ? sig('مقبول', 'ok') : f.state === 'bad' ? sig('مرفوض: ' + (f.note || ''), 'no') : sig('بانتظار مراجعتك', 'wt'),
    !can ? null : rj !== undefined ? el('div', { class: 'ur-rj' }, [el('input', { class: 'cmx-in', value: rj, maxlength: '160', placeholder: 'سبب الرفض', 'aria-label': 'سبب الرفض', oninput: function (e) { ST.rej[f.id] = e.target.value; } }), el('div', { class: 'ur-row' }, [btn('تأكيد الرفض', { cls: 'pri', disabled: !!ST.busy, on: function () { set('bad', ST.rej[f.id]); } }), btn('رجوع', { on: function () { delete ST.rej[f.id]; draw(); } })])]) : f.state === 'up' ? el('div', { class: 'ur-row' }, [btn('قبول', { cls: 'pri', disabled: !!ST.busy, on: function () { set('ok'); } }), btn('رفض', { on: function () { ST.rej[f.id] = ''; draw(); } })]) : el('div', { class: 'ur-row' }, [btn('تراجع', { disabled: !!ST.busy, on: function () { set('up'); } })])]);
}
function viewer() { var f = ST.view && ST.X && ST.X.files.filter(function (z) { return z.id === ST.view; })[0], z = f && ST.blob[f.id]; if (!f || !z || !z.u) return null; return box('ur-vw', [ttl('eye', 'sky', f.doc, btn('إغلاق', { ic: 'x', on: function () { ST.view = null; draw(); } })), /^image/.test(f.mime) ? el('img', { src: z.u, alt: f.doc }) : el('iframe', { src: z.u, title: f.doc })]); }
/* الدخل كاملًا شريطًا واحدًا: ما عليه، ثم الدفعة، ثم ما يبقى له */
function scale(x) { var m = x.money, i = m.income, o = m.obl, p = (x.fquote || x.quote).per, l = i - o - p, W = function (v) { return Math.max(0, Math.min(100, i > 0 ? v / i * 100 : 0)).toFixed(1) + '%'; }; return box('', [ttl('chart', 'sky', 'هل يتسع دخله للدفعة؟', sig(l >= 0 ? 'يبقى له ' + n2(l) : 'ينقصه ' + n2(-l), l >= 0 ? 'ok' : 'no')), el('div', { class: 'ur-sc', role: 'img', 'aria-label': 'الدخل ' + n2(i) + '، الالتزامات ' + n2(o) + '، الدفعة ' + n2(p) }, [el('i', { class: 'o', style: 'width:' + W(o) }), el('i', { class: 'p', style: 'width:' + W(p) })]), el('div', { class: 'ur-lg' }, [['الدخل الشهري', i, 'l'], ['التزاماته ومصروفاته', o, 'o'], ['الدفعة', p, 'p']].map(function (z) { return el('div', { class: z[2] }, [el('small', {}, [z[0]]), el('b', {}, [ltr(n2(z[1]))])]); })), m.sday ? el('p', { class: 'ur-qt' }, ['ينزل راتبه: ' + m.sday]) : null]); }
var DC = [['ok', 'مؤهَّل', 'بالمبلغ نفسه', 'check', 'green'], ['less', 'مؤهَّل بمبلغ أقل', 'تخفّض القيمة في العرض النهائي', 'chart', 'saffron'], ['no', 'غير مؤهَّل', 'يُغلق الطلب ويصل العميل السبب', 'urstop', 'red']];
function decide(x, left) { var d = ST.dec, need = d && d !== 'no' && left; return box('', [ttl('flag', 'red', 'القرار'), el('div', { class: 'ur-gr' }, DC.map(function (c) { return b0('ur-gi' + (d === c[0] ? ' is-on' : ''), function () { ST.dec = c[0]; ST.why = ''; draw(); }, [tile(c[3], c[4], 52, true), el('b', {}, [c[1]]), el('small', {}, [c[2]])], { 'aria-pressed': d === c[0] ? 'true' : 'false' }); })),
  d && d !== 'ok' ? el('div', { class: 'ur-ch' }, ST.WHY[d].map(function (w) { return b0(ST.why === w ? 'is-on' : '', function () { ST.why = w; draw(); }, [w]); })) : null, need ? el('p', { class: 'ur-qt is-w' }, ['اقبل كل المستندات أولًا، وبقي ' + num(left) + '.']) : null,
  d ? b0('ur-go', function () { act('decide', { dec: d, why: ST.why }, d === 'no' ? 'أُغلق الطلب وأُبلغ العميل' : 'سُجّل القرار، جهّز العرض النهائي'); }, [ST.busy === 'decide' ? 'لحظة…' : 'اعتماد القرار'], { disabled: !!ST.busy || !!need || (d !== 'ok' && !ST.why) }) : null]); }
function verdict(x) { var c = DC.filter(function (z) { return z[0] === x.decision.d; })[0]; return box('ur-cta', [tile(c[3], c[4], 62, true), el('div', {}, [el('b', {}, ['القرار: ' + c[1]]), el('span', {}, [(x.decision.why ? x.decision.why + '، ' : '') + when(x.decision.at)])])]); }
/* العقد كما بناه الخادم من إعدادات المنصة: النموذج نفسه الذي يراه العميل */
function paperCt(x) {
  var c = x.contract, d = c.doc; if (!d) return none('doc', 'slate', 'لا عقد لهذا الطلب بعد');
  var kv = function (L) { return el('div', { class: 'ur-ck' }, L.map(function (k) { return el('div', {}, [el('small', {}, [k[0]]), el('b', {}, [/^[+\d\sA-Za-z@._-]+$/.test(k[1]) ? ltr(k[1]) : k[1]])]); })); };
  return el('article', { class: 'ur-ct' }, [el('h2', {}, [d.title]), el('p', { class: 'c' }, [d.org + (d.slogan ? ' · ' + d.slogan : '')]), d.meta.length ? kv(d.meta) : null].concat(d.sec.map(function (s) {
    return el('section', {}, [el('h3', {}, [s.t])].concat(s.p ? s.p.map(function (p) { return el('p', {}, [p]); }) : s.rows ? [kv(s.rows)] : s.lines ? [kv(s.lines.map(function (l) { return [l[0] + (l[1] ? ' (' + l[1] + ')' : ''), l[2]]; }).concat(s.tot))] : s.plan ? [kv(s.plan.map(function (r) { return ['الدفعة ' + r[0] + '، ' + r[1], r[2]]; }))] : s.terms.map(function (z, i) { return el('p', {}, [el('b', {}, [num(i + 1) + '. ' + (z[0] ? z[0] + ': ' : '')]), z[1]]); })));
  }), [el('div', { class: 'ur-sn' }, [el('div', {}, [el('b', {}, ['الطرف الأول']), d.org]), el('div', {}, [el('b', {}, ['الطرف الثاني']), c.signed_at ? c.party.name : 'بانتظار التوقيع', c.signed_at ? el('small', {}, ['وُقّع ' + when(c.signed_at)]) : null])]), c.emp || c.mkt ? el('p', { class: 'c' }, [c.emp ? 'رمز الموظف ' : 'رمز المسوّق ', ltr(c.emp || c.mkt)]) : null]));
}
function logV(x) { return box('', [ttl('hist', 'slate', 'سجل الطلب', btn('إغلاق', { ic: 'x', on: function () { ST.log = false; draw(); } })), el('ol', { class: 'ur-jn is-v' }, x.events.map(function (e) { return el('li', { class: 'is-' + e.who }, [el('i'), el('b', {}, [e.text]), el('small', {}, [({ client: 'العميل', staff: 'الموظف', system: 'النظام' })[e.who] + '، ' + when(e.at)])]); }))]); }

/* إقرارات العميل كما قرأها ووافق عليها، مطوية بحسب المرحلة */
function akV(x) { return x.ak && x.ak.length ? box('', [ttl('check', 'green', 'إقرارات العميل')].concat(x.ak.map(function (g) { return el('details', { class: 'ur-ka' }, [el('summary', { 'data-live-ok': '' }, [el('b', {}, [g.t]), el('small', {}, [(g.list.length === 1 ? 'إقرار واحد' : g.list.length === 2 ? 'إقراران' : num(g.list.length) + ' إقرارات') + '، ' + when(g.at)])])].concat(g.list.map(function (z) { return el('p', {}, [el('b', {}, [z[0]]), z[1]]); }))); }))) : null; }

/* ── الشاشات ── */
function ticket(r) { var a = stg(r), n = NOW[r.state], amt = r.total || r.want, S = window.URS.STAGES; return b0('ur-tk is-' + n[1], function () { ST.msg = null; openReq(r.id); }, [el('span', { class: 'ur-tm' }, [el('span', { class: 'ur-tn' }, [el('b', {}, [r.name || 'عميل جديد']), el('small', {}, [ltr(r.no), r.prod ? '، ' + r.prod : ''])]), el('span', { class: 'ur-tr', style: '--at:' + a, 'aria-hidden': 'true' }, S.map(function (s, i) { return el('i', { class: i < a || r.state === 'done' ? 'd' : i === a ? 'n' : '' }); })), el('span', { class: 'ur-tw' }, [n[0]]), who(r)]), el('span', { class: 'ur-ta' }, [el('small', {}, [r.total ? 'الإجمالي' : r.want ? 'طلب' : 'المبلغ']), el('b', {}, [amt ? ltr(n2(amt)) : '—']), el('small', {}, [r.n ? 'على ' + window.URS.mon(r.n) : day(r.at)])])]); }
function hub() {
  var isN = ST.v === 'new' || (ST.v === 'list' && !ST.D.rows.length);
  var D = ST.D, L = D.rows, cnt = [0, 0, 0, 0, 0], us = L.filter(function (r) { return NOW[r.state][1] === 's'; }), f = ST.f; L.forEach(function (r) { cnt[stg(r)]++; }); var W = L.filter(function (r) { return f === '' || stg(r) === f; });
  var lks = ST.v === 'links', set = ST.v === 'set' || lks, nw = isN && L.length, out = [tbar(set || nw, lks ? 'الرابط المفتوح' : set ? 'إعدادات الرابط' : nw ? 'طلب جديد' : us.length ? us.length === 1 ? 'طلب واحد ينتظرك' : num(us.length) + ' طلبات تنتظرك' : L.length ? 'لا شيء ينتظرك الآن' : 'الطلب الأول', 'تجربة معزولة عن العمل والمالية', [!isN && !set ? b0('ur-nw', function () { ST.v = 'new'; ST.msg = null; deep(); draw(); }, [ic('plus', 25, 2.6), 'طلب جديد']) : null, lks ? null : tool('urway', 'teal', 'الرابط المفتوح', function () { ST.v = 'links'; ST.ask = ''; ST.msg = null; deep(); draw(); }, { s: 'الروابط' }), tool('refresh', 'green', 'تحديث', load), !set ? tool('gear', 'slate', 'الإعدادات', function () { ST.v = 'set'; ST.ask = ''; ST.msg = null; deep(); loadSet(); draw(); }) : null]),
    set ? null : scene({ live: isN ? newV() : null, at: -1, cur: ST.v === 'list' ? f : '', badges: cnt, pick: function (i) { ST.v = 'list'; ST.f = f === i ? '' : i; draw(); } }), isN ? null : note()];
  if (isN) { } else if (lks) out = out.concat(linksV()); else if (ST.v === 'set') out = out.concat(cfgV());
  else out.push(W.length ? el('div', { class: 'ur-tks' }, W.map(ticket)) : none('urway', 'teal', 'لا طلبات في هذه المرحلة'));
  return out;
}
function newV() { var a = ST.D.account || {}, go = function (as) { if (ST.busy) return; ST.busy = 'new'; draw(); post('new', { as: as, hours: ST.nh || 48 }).then(function (j) { ST.at = 0; ST.msg = j.sent && (j.sent.whatsapp || j.sent.email) ? ['ok', 'أُرسل الرابط إلى ' + (j.sent.whatsapp && j.sent.email ? 'واتساب والبريد' : j.sent.whatsapp ? 'واتساب، ولم يُرسل البريد' : 'البريد، ولم يُرسل واتساب')] : ['bad', 'أُنشئ الطلب ولم تُرسل الرسالة. افتح شاشة العميل من الطلب.']; ST.busy = ''; openReq(j.id); }).catch(function (e) { ST.busy = ''; ST.msg = ['bad', e.message]; draw(); }); };
  return [[pill(), el('h2', {}, ['لمن نرسل الرابط؟']), el('p', {}, [a.full_name || '—', '، ', ltr(a.phone || '—')]), el('div', { class: 'ur-spr' }, [el('b', {}, ['مدة الرابط']), spans(ST.nh || 48, function (v) { ST.nh = v; })]), el('div', { class: 'ur-as' }, [['reg', 'عميل مسجّل', 'هويته محفوظة فلا تُطلب', 'user', 'sky'], ['new', 'عميل جديد', 'تُطلب منه بيانات الهوية', 'assign', 'saffron']].map(function (o) { return b0('ur-a is-' + o[4], function (e) { fly(e.currentTarget); go(o[0]); }, [tile(o[3], o[4], 48, true), el('span', {}, [el('b', {}, [ST.busy === 'new' ? 'جارٍ الإرسال…' : o[1]]), el('small', {}, [o[2]])]), ic('send', 22, 2)], { disabled: !!ST.busy }); })), el('small', { class: 'ur-tn2' }, ['حساب التجربة وحده، ولا يُرسل شيء لغيره.'])], phone(['lk', lock([el('div', { class: 'ph-n is-gh' }, ['هنا يصل الرابط'])])])]; }
/* ── إعدادات الرابط: كل تغيير يُحفظ فورًا ويصل الرابط خلال ثوانٍ. ما لم يُغيَّر هنا يتبع إعداد المنصة ── */
var SEC = [['dur', 'مدة السداد', 'أقصى مدة يختارها العميل', 'clock', 'navy'], ['req', 'حقول الطلب', 'أصلها: عرض سعر مبدئي ← الإعدادات ← الحقول', 'urjob', 'sky'], ['acc', 'حساب العميل الجديد', 'أصلها: نموذج التسجيل', 'user', 'violet'], ['doc', 'المستندات حسب الحالة الوظيفية', 'أصلها: مركز إعدادات الأهلية ← المرفقات', 'file', 'teal'], ['quo', 'عرض السعر', 'أصلها: مركز إعدادات الأهلية ← عرض السعر', 'urcash', 'green'], ['trm', 'شروط الخدمة', 'البنود التي يوافق عليها العميل', 'list', 'saffron'], ['con', 'العقد', 'أصله: مركز إعدادات الأهلية ← العقد والقوالب المشتركة', 'doc', 'navy']];
function loadSet() { ST.serr = ''; get('cfg').then(gotSet).catch(function (e) { ST.serr = e.message; }).then(draw); }
function gotSet(j) { ST.C = j; conf(j.cfg); }
/* التغيير يظهر فورًا، وإن لم يُحفظ يرجع كما كان مع السبب */
function saveSetK(b, now) { if (ST.busy) return; ST.busy = 'set'; ST.msg = null; if (now) now(); draw(); post('cfg', b).then(gotSet).catch(function (e) { ST.msg = ['bad', 'لم يُحفظ التغيير', e.message]; return get('cfg').then(gotSet, function () { }); }).then(function () { ST.busy = ''; ST.ask = ''; draw(); }); }
function swRow(x) {
  var rq = (x.g === 'req' || x.g === 'acc') && x.v && !x.lock;
  return el('div', { class: 'ur-sr' + (x.ch ? ' is-ch' : '') }, [U.sw(x.v, x.t, x.lock ? 'أساسي، يظهر دائمًا' : x.ch ? x.own ? 'غيّرته أنت' : 'خاص بالرابط. في المنصة: ' + (x.bv ? 'ظاهر' : 'مخفي') + (x.br === undefined || !x.bv ? '' : x.br ? '، إلزامي' : '، اختياري') : x.note ? x.note + '، حتى ' + num(x.mb) + ' م.ب' : '', function (v) { saveSetK({ k: x.k, v: v }, function () { x.v = v; }); }, x.lock || !!ST.busy),
    rq ? b0('ur-rq' + (x.r ? ' is-on' : ''), function () { saveSetK({ k: x.k, r: !x.r }, function () { x.r = !x.r; }); }, [x.r ? 'إلزامي' : 'اختياري'], { 'aria-label': x.t + ': ' + (x.r ? 'إلزامي' : 'اختياري') + '، اضغط للتغيير', disabled: !!ST.busy }) : null]);
}
function stepR(t, n, set) { return el('div', { class: 'ur-stp' }, [el('b', {}, [t]), el('span', {}, [b0('', function () { set(n + 1); }, ['+'], { 'aria-label': 'زيادة شهر', disabled: n >= 60 || !!ST.busy }), el('strong', {}, [window.URS.mon(n)]), b0('', function () { set(n - 1); }, ['−'], { 'aria-label': 'إنقاص شهر', disabled: n <= 1 || !!ST.busy })])]); }
function durB() { var d = ST.C.dur, put = function (f) { var c = JSON.parse(JSON.stringify(d)); f(c); saveSetK({ dur: c }, function () { ST.C.dur = c; }); };
  return [stepR('أقصى مدة للعميل', d.max, function (n) { put(function (c) { c.max = n; }); }), U.sw(d.tier, 'حد حسب قيمة الطلب', d.tier ? 'المدة تتغير مع القيمة' : 'متوقف: المدة مفتوحة لكل القيم', function (v) { put(function (c) { c.tier = v; }); }, !!ST.busy)].concat(d.tier ? d.tiers.map(function (t, i) { return stepR('أقل من ' + num(t[0]) + ' ريال', t[1], function (n) { put(function (c) { c.tiers[i][1] = n; }); }); }) : []); }
function secB(k) {
  var L = ST.C.list.filter(function (x) { return x.g === k; }); if (k === 'dur') return durB();
  if (k === 'doc') { var J = window.URS.JOB, j = ST.sj || J[0]; return [el('div', { class: 'ur-ch', role: 'group', 'aria-label': 'الحالة الوظيفية' }, J.map(function (z) { return b0(z === j ? 'is-on' : '', function () { ST.sj = z; draw(); }, [z], { 'aria-pressed': z === j ? 'true' : 'false' }); })), el('div', { class: 'ur-sg2' }, L.filter(function (x) { return x.s === j; }).map(swRow))]; }
  if (k !== 'acc' && k !== 'con') return [el('div', { class: 'ur-sg2' + (k === 'trm' ? ' is-1' : '') }, L.map(swRow))];
  return L.map(function (x) { return x.s; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).map(function (s) { return el('div', { class: 'ur-sgp' }, [el('h3', {}, [s]), el('div', { class: 'ur-sg2' }, L.filter(function (x) { return x.s === s; }).map(swRow))]); });
}
function cfgV() {
  if (ST.serr) return [none('alert', 'red', ST.serr, '', btn('إعادة المحاولة', { ic: 'refresh', on: loadSet }))]; if (!ST.C) return [el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])];
  var ch = ST.C.list.filter(function (x) { return x.ch; }).length;
  return [el('div', { class: 'ur-sts' }, SEC.map(function (s) {
    var on = ST.so === s[0], L = ST.C.list.filter(function (x) { return x.g === s[0]; }), hd = L.filter(function (x) { return !x.v; }).length;
    return el('section', { class: 'ur-stc' + (on ? ' is-on' : '') }, [b0('ur-sth', function () { ST.so = on ? '' : s[0]; draw(); }, [tile(s[3], s[4], 46, true), el('span', {}, [el('b', {}, [s[1]]), el('small', {}, [s[2]])]), el('em', {}, [s[0] === 'dur' ? 'حتى ' + window.URS.mon(ST.C.dur.max) : hd ? num(hd) + ' مخفي' : 'كلها ظاهرة']), ic('down', 20, 2.4)], { 'aria-expanded': on ? 'true' : 'false' }), on ? el('div', { class: 'ur-stb' }, secB(s[0])) : null]);
  })), ch || JSON.stringify(ST.C.dur) !== '{"max":36,"tier":false,"tiers":[[5000,6],[10000,12]]}' ? ST.ask === 'reset' ? el('div', { class: 'ur-ak' }, [el('b', {}, ['يرجع الرابط لإعدادات المنصة ويُلغى كل ما غيّرته هنا. تأكيد؟']), el('div', { class: 'ur-row' }, [btn('نعم، أرجعها', { cls: 'pri', disabled: !!ST.busy, on: function () { saveSetK({ reset: true }); } }), btn('إلغاء', { on: function () { ST.ask = ''; draw(); } })])]) : el('div', { class: 'ur-row' }, [btn('الرجوع لإعدادات المنصة', { ic: 'refresh', on: function () { ST.ask = 'reset'; draw(); } })]) : null, setV()];
}
function setV() { var n = ST.D.rows.length; return box('', [ttl('trash', 'red', 'بيانات التجربة'), el('div', { class: 'ur-kp' }, [['الطلبات', num(n)], ['الملفات', num(ST.D.files)]].map(function (k) { return el('div', {}, [el('small', {}, [k[0]]), el('b', {}, [k[1]])]); })), el('p', { class: 'ur-qt' }, ['يحذف طلبات هذا القسم وملفاته وسجل رسائل التجربة، ولا يمس أي شيء آخر.']),
  ST.ask === 'wipe' ? el('div', { class: 'ur-ak' }, [el('b', {}, ['لا يمكن استرجاعها بعد المسح. تأكيد؟']), el('div', { class: 'ur-row' }, [btn(ST.busy === 'wipe' ? 'جارٍ المسح…' : 'نعم، امسحها', { cls: 'pri', disabled: !!ST.busy, on: wipe }), btn('إلغاء', { on: function () { ST.ask = ''; draw(); } })])]) : el('div', { class: 'ur-row' }, [btn('مسح بيانات التجربة', { ic: 'trash', on: function () { ST.ask = 'wipe'; draw(); } })])]); }
function wipe() { ST.busy = 'wipe'; draw(); post('wipe').then(function () { ST.msg = ['ok', 'مُسحت بيانات التجربة']; ST.v = 'list'; ST.f = ''; }).catch(function (e) { ST.msg = ['bad', e.message]; }).then(function () { ST.busy = ''; ST.ask = ''; load(); }); }
function drop() { ST.busy = 'del'; draw(); post('req/' + ST.X.id + '/delete').then(function () { ST.msg = ['ok', 'حُذف الطلب وملفاته']; ST.X = null; ST.v = 'list'; }).catch(function (e) { ST.msg = ['bad', e.message]; }).then(function () { ST.busy = ''; ST.ask = ''; load(); }); }
function delQ() { return ST.ask === 'del' ? el('div', { class: 'ur-ak' }, [el('b', {}, ['حذف هذا الطلب التجريبي وملفاته نهائيًا؟']), el('div', { class: 'ur-row' }, [btn(ST.busy === 'del' ? 'جارٍ الحذف…' : 'نعم، احذفه', { cls: 'pri', disabled: !!ST.busy, on: drop }), btn('إلغاء', { on: function () { ST.ask = ''; draw(); } })])]) : null; }
function reqV() {
  var x = ST.X, a = stg(x), n = NOW[x.state], on = n[1] !== 'd' && n[1] !== 'x', lv = !ST.log && ST.stg === a ? live(x) : null;
  var out = [tbar(true, x.name || 'عميل جديد', [ltr(x.no), '، ' + srcT(x), x.reg ? '' : '، عميل جديد', x.asg ? '، مع ' + x.asg.t : ''], [x.state === 'done' || x.state === 'dcl' || x.state === 'no' ? null : tool('assign', 'sky', 'إسناد', function () { ST.ask = ST.ask === 'asg' ? '' : 'asg'; draw(); }, { on: ST.ask === 'asg' }), tool('eye', 'sky', 'شاشة العميل', function () { window.open(x.link, '_blank', 'noopener'); }, { s: 'شاشته' }), canRem(x) ? tool('bell', 'saffron', 'تذكير', function () { ST.ask = ST.ask === 'rem' ? '' : 'rem'; ST.hrs = 0; draw(); }, { on: ST.ask === 'rem' }) : null, tool('file', 'teal', 'نسخ الرابط', function () { navigator.clipboard.writeText(x.link).then(function () { ST.msg = ['ok', 'نُسخ رابط العميل']; draw(); }, function () { ST.msg = ['bad', 'تعذّر النسخ']; draw(); }); }, { s: 'نسخ' }), tool('hist', 'slate', 'السجل', function () { ST.log = !ST.log; draw(); }, { on: ST.log }), tool('refresh', 'green', 'تحديث', function () { ST.msg = null; openReq(x.id); }), tool('trash', 'red', 'حذف', function () { ST.ask = ST.ask === 'del' ? '' : 'del'; draw(); }, { on: ST.ask === 'del' })]),
    delQ(), remQ(), asgQ(), scene({ live: lv, at: a, st: x.state, done: x.state === 'done', cur: ST.log ? '' : ST.stg, subs: window.URS.STAGES.map(function (s, i) { return i < a || x.state === 'done' ? 'تمّ' : i === a ? on ? 'الآن' : 'توقف هنا' : ''; }), pick: function (i) { ST.stg = i; ST.log = false; ST.open = ''; ST.view = null; draw(); } }),
    lv ? null : el('div', { class: 'ur-bd is-' + n[1] }, [el('span', { class: 'ur-lp', 'aria-hidden': 'true' }), el('b', {}, [n[0]]), el('span', {}, [n[1] === 's' ? 'الدور عليك' : n[1] === 'c' ? 'الدور على العميل' : ''])]), lv ? null : note()];
  return out.concat(ST.log ? [logV(x), akV(x)] : [viewer()].concat(PG[ST.stg](x)));
}
function draw() {
  var ae = document.activeElement, y = window.scrollY, L;
  if (ST.err) L = [none('alert', 'red', ST.err, '', btn('إعادة المحاولة', { ic: 'refresh', on: function () { load(); draw(); } }))]; else if (!ST.D || !window.URScene) L = [el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])]; else L = ST.v === 'req' && ST.X ? reqV() : hub(); void ae;
  R.replaceChildren.apply(R, L.filter(Boolean)); if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
}
function run() { if (!sup()) return el('div', { class: 'cmx syx ur', dir: 'rtl' }, [none('lock', 'slate', 'هذا القسم غير متاح')]); if (!ST.err && (!ST.D || (ST.v !== 'req' && Date.now() - ST.at > 20000))) load(); draw(); return R; }
function sg0(x) { var m = x.marks, L = x.live || {}; return [x.state, !!m.open, !!m.ver, L.acks, L.step, x.files.length].join(); }
/* رد العميل يظهر وحده والطلب مفتوح */
setInterval(function () { var x = ST.X; if (document.hidden || !R.isConnected || !x || ST.v !== 'req' || ST.busy || NOW[x.state][1] !== 'c') return; get('req/' + x.id).then(function (j) { if (ST.X === x && !ST.busy && (sg0(j.req) !== sg0(x))) { ST.msg = null; setX(j.req); draw(); } }, function () { }); }, 6000);
function reg() { var a = A(); if (!a || typeof a.page !== 'function' || typeof a.cmx !== 'function') return false; a.page(KEY, TITLE, ['signpost', 'violet'], run, ''); return true; }
(function f(n) { if (!reg() && n < 200) setTimeout(function () { f(n + 1); }, 100); })(0);
})();
