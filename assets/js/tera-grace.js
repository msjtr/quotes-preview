/* tera-grace.js (v1157) — رابط «مهلة السداد» بهوية رابط طلبات العقود (crq.css):
   التحقق برمز ← اختيار الموعد ← التوقيع والإقرار ← الاعتماد ← تقييم الخدمة داخل الرابط (وإن لم يقيّم تصله الدعوة بعد 24 ساعة) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  /* v1318: معاينة الموظف — /api/grace/pv/<رمز> نفس الصفحة بلا تحقق حقيقي ولا حفظ */
  var PV = /\/api\/grace\/pv\//.test(location.pathname);
  var TOK = (location.pathname.match(/\/api\/grace\/pv?\/([^/?#]+)/) || [])[1] || '';
  if (PV) { try { var pb = document.createElement('div'); pb.className = 'gr-pvbar'; pb.textContent = 'معاينة للموظف كما يراها العميل — لا يُرسل رمز ولا يُحفظ شيء. أي رمز من 6 أرقام يكفي للمتابعة.'; document.body.insertBefore(pb, document.body.firstChild); } catch (e) { void e; } }
  var GK = 'gr.g.' + TOK.slice(0, 16);
  var S = { info: null, v: null, grant: '', ch: '', sent: false, busy: false, err: '', errAt: '', day: '', step: 1, sName: '', sImg: '', ack: false, fm: '', sk: 'draw', uImg: '' };
  try { S.grant = sessionStorage.getItem(GK) || ''; S.ch = sessionStorage.getItem(GK + '.c') || ''; } catch (e) { void e; }
  var NS = 'http://www.w3.org/2000/svg';
  var IC = { check: 'M5 12.5l4.5 4.5L19 7.5', shield: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3zM9 12l2 2 4-4', chat: 'M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6', alert: 'M12 7.5v6M12 16.6v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    doc: 'M14 3H6v18h12V7l-4-4zM14 3v4h4M9 13h6M9 17h6', pen: 'M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3', star: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9z' };
  function icon(n, big) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'cq-ic' + (big ? ' is-big' : '')); var p = document.createElementNS(NS, 'path'); p.setAttribute('d', IC[n]); s.appendChild(p); return s; }
  function el(tag, a, kids) {
    var n = document.createElement(tag);
    Object.keys(a || {}).forEach(function (k) { var v = a[k]; if (v == null || v === false) return; if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else if (k === 'checked') n.checked = !!v; else n.setAttribute(k, v === true ? '' : v); });
    (kids || []).forEach(function (c) { if (c == null || c === false) return; n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function tile(n, c) { return el('span', { class: 'cq-tile' + (c ? ' is-' + c : '') }, [icon(n)]); }
  function card(kids, cls) { return el('section', { class: 'cq-card' + (cls ? ' ' + cls : '') }, kids); }
  function box(title, n, kids, c) { return el('section', { class: 'cq-card cq-box' }, [el('div', { class: 'cq-bh' }, [tile(n, c), el('b', { text: title })]), el('div', { class: 'cq-bb' }, kids)]); }
  function money(x) { var n = Math.round((Number(x) || 0) * 100) / 100; return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function day(d) { if (!d) return '—'; try { return new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(d); } }
  function when(t) { try { return new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch (e) { return String(t); } }
  function dayTxt(n) { n = Number(n) || 0; return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يومًا'; }
  var STEPS = ['التحقق', 'الدفعة والموعد', 'الإقرار والتوقيع', 'الاعتماد'];
  function steps(at) {
    var out = [];
    STEPS.forEach(function (l, i) { if (i) out.push(el('span', { class: 'cq-sep' + (i <= at ? ' is-dn' : '') })); out.push(el('div', { class: 'cq-st' + (i < at ? ' is-dn' : i === at ? ' is-on' : ''), 'aria-current': i === at ? 'step' : null }, [el('i', { text: i < at ? '✓' : String(i + 1) }), el('b', { text: l })])); });
    return el('div', { class: 'cq-steps', role: 'list', 'aria-label': 'المراحل' }, out);
  }
  function paint(nodes, center) { app.innerHTML = ''; app.className = 'cq-main' + (center ? ' is-center' : ''); nodes.forEach(function (n) { if (n) app.appendChild(n); }); window.scrollTo(0, 0); }
  function done(ok, title, text, btn) { paint([card([icon(ok ? 'check' : 'alert', true), el('h1', { class: 'cq-h1', text: title }), el('p', { class: 'cq-muted', text: text }), btn ? el('div', { class: 'cq-btns is-one' }, [btn]) : null], 'cq-done' + (ok ? '' : ' is-off'))], true); }
  /* v1175: المهلة مجانية أو برسوم — الرسوم يحددها فريق تيرا، والعميل يختار طريقة إضافتها */
  function feeTot() { var t = (S.v && S.v.fee_total) || (S.info && S.info.fee_total); return Number(t) || 0; }
  /* v1493 (stf_536 · طلب المشرف 2/12): تمديد المهلة — مهلة إضافية بعد انتهاء السابقة */
  function extOf() { return (S.v && S.v.ext) || (S.info && S.info.ext) || null; }
  function extBox() {
    var x = extOf(); if (!x) return null;
    return el('div', { class: 'gr-ext', role: 'note' }, [el('b', { text: 'تمديد مهلة السداد — مهلة إضافية' + (Number(x.no) > 1 ? ' (التمديد رقم ' + x.no + ')' : '') }),
      el('span', { text: x.live ? 'مهلتك الحالية' + (x.ref ? ' ' + x.ref : '') + ' سارية' + (x.until_t ? ' حتى ' + x.until_t : '') + '، ومنحك فريق تيرا مهلة إضافية تبدأ بعدها. اختر موعدك الجديد ووقّع.' : 'انتهت مهلتك السابقة' + (x.ref ? ' ' + x.ref : '') + (x.until_t ? ' في ' + x.until_t : '') + ' ولم تُسدَّد الدفعة، ومنحك فريق تيرا مهلة إضافية. اختر موعدك الجديد ووقّع.' }) /* v1762: تمديد مهلة سارية */]);
  }
  function free() {
    var t = feeTot();
    var nm = (S.v && S.v.fee_name) || (S.info && S.info.fee_name) || 'رسوم الخدمة', vt = S.v ? Number(S.v.vat) > 0 : !!(S.info && S.info.fee_vat);
    if (t > 0) return el('div', { class: 'gr-free is-fee', role: 'note' }, [icon('doc'), el('span', {}, [el('b', { text: nm + ' ' + money(t) + ' ريال' }), (vt ? ' شاملة ضريبة القيمة المضافة' : '') + ' — وتختار طريقة إضافتها.'])]);
    return el('div', { class: 'gr-free', role: 'note' }, [icon('check'), el('span', {}, [el('b', { text: 'خدمة مجانية لعملائنا' }), ' — لا تُحتسب أي رسوم على المهلة.'])]);
  }
  function kvT(rows) { return el('table', { class: 'cq-kv' }, [el('tbody', {}, rows.filter(Boolean).map(function (r) { return el('tr', {}, [el('th', { text: r[0] }), el('td', {}, [el('bdi', { text: r[1] })])]); }))]); }
  /* v1318 (طلب المشرف 29/11): بلا علامة «+» — الرسوم والضريبة لكل دفعة، ثم المجموع قبل الضريبة والضريبة والإجمالي */
  function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
  function vatSplit(P, v) {
    var tot = r2(Number(v.fee || 0) + Number(v.vat || 0)), vt = Number(v.vat) || 0, acc = 0;
    return P.map(function (x, i) { var vi = i < P.length - 1 ? r2(Number(x.add) * vt / (tot || 1)) : r2(vt - acc); acc = r2(acc + vi); return { x: x, vat: vi, fee: r2(Number(x.add) - vi) }; });
  }
  function planT(P, v) {
    var hv = Number(v.vat) > 0, R = vatSplit(P, v), F = R.reduce(function (t, r) { return r2(t + r.fee); }, 0), V = R.reduce(function (t, r) { return r2(t + r.vat); }, 0);
    var H = ['الدفعة', 'المبلغ الحالي', v.fee_name || 'الرسوم'].concat(hv ? ['الضريبة 15%'] : []).concat(['المبلغ الجديد']);
    var foot = [el('tr', {}, [el('td', { colspan: '2', text: 'المجموع قبل الضريبة' }), el('td', { text: money(F) }), hv ? el('td', { text: '' }) : null, el('td', { text: '' })])];
    if (hv) foot.push(el('tr', {}, [el('td', { colspan: '2', text: 'ضريبة القيمة المضافة 15%' }), el('td', { text: '' }), el('td', { text: money(V) }), el('td', { text: '' })]));
    foot.push(el('tr', { class: 'is-tot' }, [el('td', { colspan: '2', text: hv ? 'الإجمالي بعد الضريبة' : 'الإجمالي' }), el('td', { colspan: hv ? '2' : '1' }, [el('b', { text: money(r2(F + V)) + ' ريال' })]), el('td', { text: '' })]));
    return el('div', { class: 'gr-plan' }, [el('table', { class: 'gr-pt' }, [el('thead', {}, [el('tr', {}, H.map(function (h) { return el('th', { text: h }); }))]),
      /* v1330: على الجوال يتحوّل كل صف إلى بطاقة بعناوين (data-l) بدل التمرير الأفقي */
      el('tbody', {}, (function () { var TR = function (r) { var x = r.x; return el('tr', { class: x.self ? 'is-self' : null }, [el('td', { class: 'gr-pt-k', text: 'الدفعة ' + x.seq + (x.self ? ' (هذه)' : '') + ' · ' + x.due_t }), el('td', { 'data-l': 'المبلغ الحالي', text: money(x.before) }), el('td', { 'data-l': v.fee_name || 'الرسوم', text: money(r.fee) }), hv ? el('td', { 'data-l': 'الضريبة 15%', text: money(r.vat) }) : null, el('td', { 'data-l': 'المبلغ الجديد' }, [el('b', { text: money(x.after) })])]); }; /* v1332: أكثر من 6 دفعات — أول 3 والأخيرة، والبقية بزر */
        if (R.length <= 6) return R.map(TR); var mid = R.slice(3, R.length - 1);
        var more = el('tr', { class: 'gr-pt-more' }, [el('td', { colspan: '6' }, [el('button', { type: 'button', class: 'lnk', onclick: function (ev) { var row = ev.currentTarget.closest('tr'); mid.forEach(function (r) { row.parentNode.insertBefore(TR(r), row); }); row.remove(); } }, ['عرض كل الدفعات (' + R.length + ') — ' + mid.length + ' دفعة أخرى بالمبالغ نفسها تقريبًا'])])]);
        return R.slice(0, 3).map(TR).concat([more, TR(R[R.length - 1])]); })()),
      el('tfoot', {}, foot)])]);
  }
  var FML = { same: 'كاملة على هذه الدفعة', next: 'كاملة على الدفعة القادمة', spread: 'مقسّمة بالتساوي على أكثر من دفعة' };
  function feeBox(v) {
    var N0 = (v.plan_next || [])[0], SP = v.plan_spread || [];
    var opts = [['same', FML.same, 'الدفعة ' + v.seq + ' — الرسوم كاملة ' + money(v.fee_total) + ' ريال.', v.plan_same],
      ['next', FML.next, N0 ? 'الدفعة ' + N0.seq + ' (' + N0.due_t + ') — الرسوم كاملة ' + money(v.fee_total) + ' ريال، وتبقى دفعتك هذه بمبلغها.' : '', v.plan_next],
      ['spread', FML.spread, SP.length ? 'على الدفعات ' + SP.map(function (x) { return x.seq; }).join(' و') + ' بالتساوي.' : '', v.plan_spread]].filter(function (o) { return o[3] && o[3].length; }); /* v1318: ثلاث طرق، تظهر المتاحة فقط */
    var ch = el('div', { class: 'gr-fm' + (S.errAt === 'fee' ? ' is-err' : ''), role: 'radiogroup', 'aria-label': 'طريقة إضافة الرسوم' }, opts.map(function (o) {
      var on = S.fm === o[0], dis = !o[3];
      /* v1326: بطاقة مختصرة — العنوان ثم «الدفعة ← المبلغ الجديد» لكل دفعة؛ الجدول الكامل يظهر عند الاختيار */
      return el('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', class: on ? 'is-on' : '', disabled: dis, onclick: function () { S.fm = o[0]; S.err = ''; S.errAt = ''; form(); } },
        [el('span', { class: 'gr-fm-h' }, [el('i', { class: 'gr-fm-r', 'aria-hidden': 'true' }), el('b', { text: o[1] })]),
         el('span', { class: 'gr-fm-l' }, (o[3] || []).map(function (x) { return el('span', { class: 'gr-fm-x' }, [el('em', { text: 'الدفعة ' + x.seq }), el('strong', { text: money(x.after) + ' ريال' })]); }))]);
    }));
    var P = S.fm === 'same' ? v.plan_same : S.fm === 'next' ? v.plan_next : S.fm === 'spread' ? v.plan_spread : null;
    var nm = v.fee_name || 'رسوم الخدمة', vt = Number(v.vat) > 0;
    return box(nm + ' وطريقة إضافتها', 'doc', [kvT(vt ? [[nm, money(v.fee) + ' ريال'], ['ضريبة القيمة المضافة 15%', money(v.vat) + ' ريال'], ['الإجمالي', money(v.fee_total) + ' ريال']] : [[nm, money(v.fee_total) + ' ريال']]),
      el('p', { class: 'gr-note', style: 'margin:12px 0 8px', text: 'كيف تريد إضافة ' + nm + '؟' }), ch, ferr('fee'), P ? el('p', { class: 'gr-note', style: 'margin:12px 0 6px', text: 'تفاصيل «' + (FML[S.fm] || '') + '»:' }) : null, P ? planT(P, v) : null], 'gd');
  }
  /* v1326 (طلب المشرف 29/11): المعلومات عن الدفعة نفسها — بلا إجمالي العقد والمدفوع وعدد المسدد؛ المتبقي والمتأخر فقط */
  function acctBox(v) {
    var a = v.acct || {};
    return box('دفعتك', 'doc', [kvT([['العقد', v.contract_no], ['الدفعة', v.seq + (v.n ? ' من ' + v.n : '')], ['مبلغ الدفعة', money(v.left) + ' ريال'], ['تاريخ الاستحقاق', v.due_t],
      Number(v.late) > 0 ? ['الحالة', 'متأخرة ' + dayTxt(v.late)] : null, a.left != null ? ['المتبقي في العقد', money(a.left) + ' ريال'] : null, Number(a.late_n) > 0 ? ['الدفعات المتأخرة', String(a.late_n)] : null])], 'nv');
  }
  function ferr(k) { return S.errAt === k && S.err ? el('p', { class: 'cq-ferr', role: 'alert', text: S.err }) : null; }
  function payBtn(href) { return href ? el('a', { class: 'pri', href: href, style: 'display:flex;align-items:center;justify-content:center;text-decoration:none' }, ['ادفع الآن']) : null; }
  function msgOf(j, d) { return (j && (j.message || (j.errors && j.errors[0]))) || d || 'تعذّر تنفيذ الطلب.'; }
  async function api(path, body) {
    var r = await fetch('/api/grace/' + (PV ? 'pv/' : 'p/') + TOK + '/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body || {}), cache: 'no-store' });
    var j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (r.status === 410 && j) { done(false, 'الرابط غير متاح', j.message || ''); throw new Error('gone'); }
    if (r.status === 401) { S.grant = ''; try { sessionStorage.removeItem(GK); } catch (e) { void e; } verifyPage(); throw new Error('verify'); }
    return j || { ok: false, message: 'تعذّر الاتصال الآن. حاول مرة أخرى.' };
  }

  /* ── البداية ── */
  async function start() {
    var j; try { j = await api('info'); } catch (e) { return; }
    if (!j || !j.ok) { done(false, 'تعذّر فتح الرابط', msgOf(j)); return; }
    S.info = j;
    if (j.state === 'done') return donePage(j);
    if (j.state === 'link_expired') return done(false, 'انتهت صلاحية الرابط', 'اطلب رابطًا جديدًا من فريق تيرا، أو ادفع الدفعة الآن.', payBtn(j.pay));
    if (j.state === 'paid') return done(true, 'تم سداد هذه الدفعة', 'لا حاجة لأي إجراء. شكرًا لك.');
    if (j.state === 'off') return done(false, 'الخدمة غير متاحة الآن', 'تواصل مع فريق تيرا من حسابك إن احتجت مهلة.', payBtn(j.pay));
    if (j.state === 'early') return done(false, 'موعد دفعتك لم يقترب بعد', 'تتاح المهلة قبل الاستحقاق بـ' + dayTxt(j.window) + '. موعد دفعتك ' + day(j.due) + '.', payBtn(j.pay));
    if (S.grant) return load();
    verifyPage();
  }

  /* ── 1) التحقق برمز ── */
  function verifyPage() {
    var I = S.info || {};
    var head = [el('div', { class: 'cq-vh' }, [TeraOtp.hero(), el('h1', { class: 'cq-h1', text: I.ext ? 'تمديد مهلة السداد' : 'طلب مهلة سداد' })]), extBox(),
      el('span', { class: 'cq-no', text: 'الدفعة ' + I.seq + (I.n ? ' من ' + I.n : '') + ' · ' + (I.contract_no || '') }),
      el('p', { class: 'cq-muted', text: (I.name ? 'أهلًا ' + I.name + '، ' : '') + (I.code === false ? 'اضغط «متابعة» لعرض دفعتك.' : 'للحفاظ على خصوصيتك نرسل رمز تحقق إلى وسيلتك المسجلة قبل عرض دفعتك.') }),
      I.link_expires ? el('p', { class: 'gr-note', text: 'الرابط صالح حتى ' + when(I.link_expires) }) : null];
    if (!S.sent) {
      var F = I.factors || []; if (I.code === false) F = F.slice(0, 1); /* stf_832: الرمز موقوف من مركز الأمان */
      var ch = el('div', { class: 'cq-ch' }, F.map(function (f) {
        return el('button', { type: 'button', disabled: S.busy, onclick: function () { send(f); } }, I.code === false ? ['متابعة'] : [icon(f === 'whatsapp' ? 'chat' : 'mail'), el('span', {}, [f === 'whatsapp' ? 'أرسل الرمز إلى واتساب ' : 'أرسل الرمز إلى البريد ', el('bdi', { dir: 'ltr', text: (I.masked || {})[f] || '' })])]);
      }));
      paint([steps(0), free(), card(head.concat([F.length ? ch : el('p', { class: 'cq-err', text: 'لا توجد وسيلة تحقق مرتبطة بحسابك. تواصل مع فريق تيرا.' }), S.err ? el('p', { class: 'cq-err', text: S.err }) : null]), 'tov-c')]);      return;
    }
    var bx = TeraOtp.box({ bad: !!S.err, full: verify, enter: verify });
    paint([steps(0), card(head.concat([el('p', { class: 'tov-to' }, ['اكتب الرمز الذي أرسلناه إلى', TeraOtp.dest(S.ch, (I.masked || {})[S.ch])]), bx.node, S.err ? el('p', { class: 'cq-err', text: S.err }) : null,
      el('div', { class: 'cq-btns' }, [el('button', { type: 'button', class: 'pri', disabled: S.busy, onclick: function () { verify(bx.value()); } }, ['تحقق']),
        el('button', { type: 'button', onclick: function () { S.sent = false; S.err = ''; verifyPage(); } }, ['وسيلة أخرى'])])]), 'tov-c')]);
    bx.focus();
  }
  async function send(ch) {
    if (S.busy) return; S.busy = true; S.err = ''; S.ch = ch; verifyPage();
    try { var j = await api('send', { channel: ch }); S.busy = false; if (j.ok && j.auto) return verify(j.auto); if (j.ok || j.code === 'RESEND_TOO_SOON') { S.sent = true; if (!j.ok) S.err = msgOf(j); } else S.err = msgOf(j, 'تعذّر إرسال الرمز.'); verifyPage(); } catch (e) { S.busy = false; }
  }
  async function verify(code) {
    if (S.busy) return;
    if (!/^\d{6}$/.test(String(code || '').trim())) { S.err = 'أدخل الرمز المكوّن من 6 أرقام.'; verifyPage(); return; }
    S.busy = true; S.err = '';
    try {
      var j = await api('verify', { channel: S.ch, code: String(code).trim() }); S.busy = false;
      if (!j.ok) { S.err = msgOf(j, 'الرمز غير صحيح.'); verifyPage(); return; }
      S.grant = j.grant; try { sessionStorage.setItem(GK, j.grant); sessionStorage.setItem(GK + '.c', S.ch); } catch (e) { void e; }
      load();
    } catch (e) { S.busy = false; }
  }

  /* ── 2) الموعد والتوقيع ── */
  async function load() {
    var j; try { j = await api('view', { grant: S.grant }); } catch (e) { return; }
    if (!j.ok) { done(false, 'تعذّر عرض الدفعة', msgOf(j)); return; }
    S.v = j.view; form();
  }
  function form() {
    var v = S.v;
    if (S.step === 2) return signStep();
    var kv = el('table', { class: 'cq-kv' }, [el('tbody', {}, [
      ['العقد', v.contract_no], ['الدفعة', 'الدفعة ' + v.seq + (v.n ? ' من ' + v.n : '')], ['قيمة الدفعة', money(v.left) + ' ريال'], ['تاريخ الاستحقاق', v.due_t]
    ].concat(Number(v.late) > 0 ? [['الحالة', 'متأخرة ' + dayTxt(v.late)]] : []).map(function (r) { return el('tr', {}, [el('th', { text: r[0] }), el('td', {}, [el('bdi', { text: r[1] })])]); }))]);
    /* v1536: مهلة طويلة (أكثر من 31 يومًا) — تقويم بين أول وآخر موعد بدل الأزرار */
    var longD = v.days.length > 31, okD = {}; v.days.forEach(function (d) { okD[d.d] = 1; });
    var days = longD ? el('label', { class: 'gr-dpick' + (S.errAt === 'day' ? ' is-err' : '') }, [el('small', { text: 'اختر التاريخ بين ' + v.days[0].t + ' و' + v.days[v.days.length - 1].t }),
      el('input', { type: 'date', min: v.days[0].d, max: v.days[v.days.length - 1].d, value: S.day || '', onchange: function (ev) { var x = ev.target.value; S.day = okD[x] ? x : ''; S.err = S.day ? '' : 'اختر تاريخًا ضمن المدة المتاحة.'; S.errAt = S.day ? '' : 'day'; form(); } })])
      : el('div', { class: 'gr-days' + (S.errAt === 'day' ? ' is-err' : ''), role: 'group', 'aria-label': 'المواعيد المتاحة' }, v.days.map(function (d, i) {
      return el('button', { type: 'button', class: S.day === d.d ? 'is-on' : '', 'aria-pressed': S.day === d.d ? 'true' : 'false', onclick: function () { S.day = d.d; S.err = ''; S.errAt = ''; form(); } },
        [el('small', { text: d.w }), el('b', { text: d.t }), el('small', { text: 'مهلة ' + dayTxt(i + 1) })]);
    }));
    var next = el('button', { type: 'button', class: 'pri', onclick: function () { if (!S.day) { S.err = 'اختر موعد السداد الجديد من المواعيد أعلاه.'; S.errAt = 'day'; form(); return; } if (feeTot() > 0 && !S.fm) { S.err = 'اختر طريقة إضافة رسوم المهلة.'; S.errAt = 'fee'; form(); return; } S.err = ''; S.errAt = ''; S.step = 2; form(); } }, ['التالي: الإقرار والتوقيع']);
    void kv; /* v1326: «دفعتك» صندوق واحد (acctBox) بدل «ملخص حسابك» + «دفعتك» */
    paint([steps(1), extBox(), free(), acctBox(v),
      box('اختر موعد السداد الجديد', 'clock', [days, ferr('day'), el('p', { class: 'gr-note', text: (v.ext ? 'مهلة إضافية حتى ' + dayTxt(v.max_days) + ' تُحسب من اليوم.' : 'بناءً على طلبك: مهلة حتى ' + dayTxt(v.max_days) + '، ومرة واحدة لهذه الدفعة.') + ' تاريخ الاستحقاق في العقد لا يتغيّر.' })], 'gd'),
      feeTot() > 0 ? feeBox(v) : null,
      card([el('div', { class: 'cq-btns is-one' }, [next])])]);
    var f0 = S.errAt ? app.querySelector('.cq-ferr') : null; if (f0 && f0.scrollIntoView) f0.scrollIntoView({ block: 'center' });
  }
  function signStep() {
    var v = S.v, dd = (v.days.filter(function (d) { return d.d === S.day; })[0] || {});
    var P = feeTot() > 0 ? (S.fm === 'same' ? v.plan_same : S.fm === 'next' ? v.plan_next : v.plan_spread) : null;
    var sum = kvT([['الدفعة', 'الدفعة ' + v.seq + (v.n ? ' من ' + v.n : '') + ' · ' + v.contract_no], ['قيمة الدفعة', money(v.left) + ' ريال'], ['الاستحقاق الأصلي', v.due_t], ['موعد السداد الجديد', day(S.day)],
      P ? [v.fee_name || 'رسوم الخدمة', money(v.fee_total) + ' ريال' + (Number(v.vat) > 0 ? ' شاملة الضريبة' : '')] : null, P ? ['طريقة إضافتها', FML[S.fm] || ''] : null]);
    var cb = el('input', { type: 'checkbox', checked: S.ack, onchange: function (e) { S.ack = e.target.checked; if (S.errAt === 'ack') { S.err = ''; S.errAt = ''; lab.className = 'cq-ack'; var f = lab.nextSibling; if (f && f.className === 'cq-ferr') f.remove(); } } });
    var lab = el('label', { class: 'cq-ack' + (S.errAt === 'ack' ? ' is-err' : '') }, [cb, el('span', { text: v.ack })]);
    /* v1191: التوقيع = الاسم الكامل + رسم التوقيع (الاثنان مطلوبان) — الاسم أولًا ويظهر تحت خط التوقيع */
    var cap = el('div', { class: 'gr-sgn-nm' + (S.sName.trim() ? '' : ' is-empty'), id: 'gr-sgn-nm', text: S.sName.trim() || 'سيظهر اسمك هنا' });
    var pad = el('div', {}, [el('div', { class: 'gr-sgn' }, [el('canvas', { class: 'cq-pad' + (S.errAt === 'pad' ? ' is-err' : ''), id: 'gr-pad', 'aria-label': 'مكان التوقيع' }), cap]),
      el('button', { type: 'button', class: 'lnk', onclick: function () { S.sImg = ''; setupPad(true); } }, ['مسح التوقيع'])]);
    var nm = el('input', { type: 'text', id: 'gr-name', value: S.sName, placeholder: 'مثال: محمد صالح الشمري', autocomplete: 'name', enterkeyhint: 'done', class: S.errAt === 'name' ? 'is-err' : null,
      style: 'width:100%;font:inherit;min-height:48px;border:1px solid ' + (S.errAt === 'name' ? 'var(--red)' : '#D5DBE8') + ';border-radius:12px;padding:8px 12px',
      oninput: function (e) { S.sName = e.target.value; var t = S.sName.trim(); cap.textContent = t || 'سيظهر اسمك هنا'; cap.className = 'gr-sgn-nm' + (t ? '' : ' is-empty'); var w = document.getElementById('gr-sgn-w'); if (w) w.textContent = t || 'اسمك يظهر هنا توقيعًا'; },
      onkeydown: function (e) { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } } });
    var go = el('button', { type: 'button', class: 'pri', disabled: S.busy, onclick: submit }, [S.busy ? 'جارٍ الاعتماد…' : 'اعتماد المهلة']);
    var back = el('button', { type: 'button', disabled: S.busy, onclick: function () { S.step = 1; S.err = ''; S.errAt = ''; form(); } }, ['رجوع لتغيير الموعد']);
    paint([steps(2), free(),
      box('ملخص طلبك', 'doc', [sum, dd.w ? el('p', { class: 'gr-note', text: 'يوم ' + dd.w + ' · مهلة ' + dayTxt(v.days.indexOf(dd) + 1) }) : null, P ? planT(P, v) : null], 'nv'),
      box('الإقرار', 'shield', [lab, ferr('ack')], 'nv'),
      box('التوقيع', 'pen', [el('p', { class: 'gr-note', style: 'margin:0 0 12px', text: 'اكتب اسمك الكامل، ثم اختر طريقة التوقيع: ارسمه، أو اعتمد اسمك المكتوب توقيعًا، أو ارفع صورة توقيعك.' }),
        el('label', { class: 'gr-sgn-l', for: 'gr-name' }, [el('b', { text: '١' }), 'اسمك الكامل']), nm, ferr('name'),
        el('div', { class: 'gr-sgn-l', style: 'margin-top:14px' }, [el('b', { text: '٢' }), 'طريقة التوقيع']), skTabs(),
        S.sk === 'name' ? el('div', { class: 'gr-sgn gr-sgn-t' }, [el('div', { class: 'gr-sgn-w', id: 'gr-sgn-w', text: S.sName.trim() || 'اسمك يظهر هنا توقيعًا' }), el('div', { class: 'gr-sgn-nm', text: 'توقيع بالاسم المكتوب' })])
          : S.sk === 'upload' ? upBox() : pad, ferr('pad')], 'gd'),
      card([S.errAt === 'srv' ? el('p', { class: 'cq-err', role: 'alert', text: S.err }) : null, el('div', { class: 'cq-btns' }, [go, back])])]);
    if (S.sk === 'draw') setupPad(false);
    var f = app.querySelector('.cq-ferr, .cq-err'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' });
  }
  /* v1326 (stf_466): ثلاث طرق للتوقيع — رسم · كتابة الاسم · رفع صورة (تُحوَّل PNG في المتصفح ≤ 200KB) */
  function skTabs() {
    return el('div', { class: 'gr-sk', role: 'radiogroup', 'aria-label': 'طريقة التوقيع' }, [['draw', 'رسم التوقيع'], ['name', 'كتابة الاسم'], ['upload', 'صورة التوقيع']].map(function (t) {
      var on = S.sk === t[0];
      return el('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', class: on ? 'is-on' : '', onclick: function () { S.sk = t[0]; S.err = ''; S.errAt = ''; form(); } }, [t[1]]);
    }));
  }
  function upBox() {
    var fi = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', style: 'display:none', onchange: function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 8 * 1024 * 1024) { S.err = 'الصورة كبيرة — اختر صورة أصغر من 8 ميغابايت.'; S.errAt = 'pad'; form(); return; }
      var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () {
        var W0 = 600, sc = Math.min(1, W0 / im.width, 240 / im.height), out = '';
        for (var k = 0; k < 4; k++) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * sc)); c.height = Math.max(1, Math.round(im.height * sc));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/png'); if (out.length <= 195000) break; sc *= 0.7; }
        if (out.length > 195000) { S.err = 'تعذّر تجهيز الصورة — جرّب صورة أوضح وأصغر.'; S.errAt = 'pad'; form(); return; }
        S.uImg = out; S.err = ''; S.errAt = ''; form(); }; im.onerror = function () { S.err = 'الملف ليس صورة صالحة.'; S.errAt = 'pad'; form(); }; im.src = rd.result; };
      rd.readAsDataURL(f); } });
    return el('div', { class: 'gr-up' }, [fi, S.uImg ? el('img', { class: 'gr-up-i', src: S.uImg, alt: 'صورة التوقيع' }) : el('p', { class: 'gr-note', style: 'margin:0', text: 'صوّر توقيعك على ورقة بيضاء، أو اختر صورة محفوظة.' }),
      el('button', { type: 'button', class: 'lnk', onclick: function () { fi.click(); } }, [S.uImg ? 'تغيير الصورة' : 'اختيار صورة التوقيع'])]);
  }
  function setupPad(clear) {
    var c = document.getElementById('gr-pad'); if (!c) return;
    var r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr;
    var x = c.getContext('2d'); x.scale(dpr, dpr); x.lineWidth = 2.4; x.lineCap = 'round'; x.strokeStyle = '#0B2552';
    if (S.sImg && !clear) { var im = new Image(); im.onload = function () { x.drawImage(im, 0, 0, r.width, r.height); }; im.src = S.sImg; }
    var on = false, any = !!S.sImg && !clear;
    function pt(e) { var b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    c.onpointerdown = function (e) { on = true; try { c.setPointerCapture(e.pointerId); } catch (er) { void er; } var p = pt(e); x.beginPath(); x.moveTo(p[0], p[1]); e.preventDefault(); };
    c.onpointermove = function (e) { if (!on) return; var p = pt(e); x.lineTo(p[0], p[1]); x.stroke(); any = true; e.preventDefault(); };
    c.onpointerup = c.onpointercancel = function () { on = false; if (any) S.sImg = c.toDataURL('image/png'); };
    c.style.touchAction = 'none';
  }
  async function submit() {
    if (S.busy) return;
    if (!S.ack) { S.err = 'وافق على الإقرار قبل الاعتماد.'; S.errAt = 'ack'; form(); return; }
    if (!/\S{2,}\s+\S{2,}/.test(S.sName.trim())) { S.err = 'اكتب اسمك الكامل (الاسم الأول واسم العائلة على الأقل).'; S.errAt = 'name'; form(); return; }
    if (S.sk === 'draw' && !S.sImg) { S.err = 'ارسم توقيعك داخل المربع.'; S.errAt = 'pad'; form(); return; }
    if (S.sk === 'upload' && !S.uImg) { S.err = 'اختر صورة توقيعك.'; S.errAt = 'pad'; form(); return; }
    S.busy = true; S.err = ''; S.errAt = ''; form();
    try {
      var j = await api('sign', { grant: S.grant, until: S.day, kind: S.sk, name: S.sName.trim(), img: S.sk === 'draw' ? S.sImg : S.sk === 'upload' ? S.uImg : null, ack: true, factor: S.ch, fee_mode: feeTot() > 0 ? S.fm : null });
      S.busy = false;
      if (!j.ok) { S.err = msgOf(j, 'تعذّر اعتماد المهلة.'); S.errAt = j.error === 'bad_date' ? 'day' : j.error === 'bad_fee_mode' ? 'fee' : j.error === 'bad_ack' ? 'ack' : j.error === 'bad_sign' ? 'pad' : j.error === 'bad_name' ? 'name' : 'srv'; if (S.errAt === 'day' || S.errAt === 'fee') S.step = 1; form(); return; }
      donePage({ until: j.until, ref_no: j.ref_no, pay: j.pay, survey: j.survey, status: 'active', fresh: true, fee_total: j.fee_total, fee_mode: j.fee_mode, fee_name: S.v && S.v.fee_name });
    } catch (e) { S.busy = false; }
  }

  /* ── 3) الاعتماد والتقييم ── */
  function donePage(j) {
    var st = j.status, broken = st === 'broken';
    var en = document.getElementById('cq-en'); if (en) en.textContent = broken ? 'GRACE ENDED' : 'GRACE APPROVED';
    var main = broken
      ? card([icon('alert', true), el('h1', { class: 'cq-h1', text: 'انتهت مهلة هذه الدفعة' }), el('p', { class: 'cq-muted', text: 'انتهت مهلتك يوم ' + day(j.until) + ' ولم تُسدَّد الدفعة. ادفعها الآن.' }), el('div', { class: 'cq-btns is-one' }, [payBtn(j.pay)])], 'cq-done is-off')
      : card([icon('check', true), el('h1', { class: 'cq-h1', text: extOf() ? 'تم اعتماد تمديد المهلة' : 'تم اعتماد مهلة السداد' }),
          el('p', { class: 'cq-muted', text: 'موعد السداد الجديد بناءً على طلبك: ' + day(j.until) + '.' }),
          el('span', { class: 'cq-no', text: 'رقم المرجع ' + (j.ref_no || '') }),
          Number(j.fee_total) > 0 ? el('p', { class: 'cq-muted', text: 'أُضيفت ' + (j.fee_name || 'رسوم الخدمة') + ' ' + money(j.fee_total) + ' ريال ' + (j.fee_mode === 'same' ? 'على هذه الدفعة.' : j.fee_mode === 'next' ? 'على دفعتك القادمة.' : 'مقسّمة بالتساوي على دفعاتك.') }) : null,
          el('p', { class: 'cq-muted', text: PV ? 'معاينة — لم يُعتمد شيء ولم تُرسل رسالة. هذه الشاشة التي يراها العميل بعد التوقيع.' : j.fresh ? 'وصلتك رسالة التأكيد، ونذكّرك قبل الموعد برابط السداد.' : 'نذكّرك قبل الموعد برابط السداد.' })], 'cq-done'); /* v1187: لا «ادفع الآن» بعد اعتماد المهلة — يلخبط العميل (قرار المشرف) */
    var sv = j.survey, rc = null;
    if (sv && sv.status === 'answered') rc = thanks();
    else if (sv && Array.isArray(sv.q) && sv.q.length && !broken) rc = rateBox(sv.q);
    paint([broken ? null : steps(3), main, rc], true);
  }
  function thanks() { return card([icon('star', true), el('h2', { class: 'cq-h2', text: 'شكرًا لتقييمك' }), el('p', { class: 'cq-muted', text: 'رأيك يساعدنا على تحسين خدماتنا.' })], 'cq-done'); }
  function rateBox(Q) {
    var A = {}, L5 = ['ضعيف', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'], err = el('p', { class: 'cq-err', hidden: true }), sent = false;
    var qs = Q.map(function (q, qi) {
      var opts = q.type === 'nps10' ? Array.apply(null, Array(11)).map(function (_, i) { return [String(i), '']; }) : q.type === 'yesno' ? [['yes', 'نعم'], ['no', 'لا']] : q.type === 'scale5' ? L5.map(function (l, i) { return [String(i + 1), l]; }) : null;
      var body;
      if (opts) {
        var bs = opts.map(function (o) { return el('button', { type: 'button', 'aria-pressed': 'false', onclick: function () { A[q.k] = o[0]; bs.forEach(function (b, bi) { var on = opts[bi][0] === o[0]; b.className = on ? 'is-on' : ''; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); err.hidden = true; } }, [el('b', { text: q.type === 'yesno' ? o[1] : o[0] }), q.type === 'scale5' ? o[1] : null]); });
        body = el('div', { class: 'cq-sc' + (q.type === 'nps10' ? ' is-11' : q.type === 'yesno' ? ' is-2' : ''), role: 'group', 'aria-label': q.t }, bs);
      } else body = el('textarea', { 'aria-label': q.t, oninput: function (e) { A[q.k] = e.target.value; } });
      return el('div', { class: 'cq-q' }, [el('p', {}, [el('i', { text: String(qi + 1) }), q.t]), body]);
    });
    var cm = el('textarea', { placeholder: 'ملاحظاتك (اختياري)', 'aria-label': 'ملاحظاتك' });
    var btn = el('button', { type: 'button', class: 'pri', onclick: async function () {
      if (sent) return;
      var miss = Q.filter(function (q) { return q.type !== 'text' && !A[q.k]; });
      if (miss.length) { err.textContent = 'أجب عن كل الأسئلة.'; err.hidden = false; return; }
      sent = true; btn.disabled = true; btn.textContent = 'جارٍ الإرسال…';
      try {
        var j = await api('survey', { answers: A, comment: cm.value });
        if (!j || !j.ok) { sent = false; btn.disabled = false; btn.textContent = 'إرسال التقييم'; err.textContent = msgOf(j, 'تعذّر حفظ التقييم.'); err.hidden = false; return; }
        wrap.replaceWith(thanks());
      } catch (e) { sent = false; btn.disabled = false; btn.textContent = 'إرسال التقييم'; }
    } }, ['إرسال التقييم']);
    var wrap = el('section', { class: 'cq-card cq-rate cq-sv' }, [el('div', { class: 'cq-rate-h' }, [tile('star', 'gd'), el('div', {}, [el('b', { text: 'قيّم تجربتك مع خدمة مهلة السداد' }), el('p', { class: 'cq-muted', text: 'أسئلة سريعة، والملاحظات اختيارية.' })])]),
      el('div', {}, qs), cm, err, btn, el('p', { class: 'cq-sv-hint', text: 'إن لم تُكمل التقييم الآن تصلك الاستمارة نفسها بعد 24 ساعة.' })]);
    return wrap;
  }

  start();
})();
