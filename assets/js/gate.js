/* gate.js — خزنة التحقق (TeraVault): الشكل الوحيد لأي تحقق في منصة تيرا (قرار المشرف العام 2026-12-24).
 * ════ القاعدة: أي رابط أو صفحة أو نافذة جديدة فيها تحقق (عملية حسابية · تحقق بشري · رمز) تستدعي TeraVault.flow ولا ترسم خانات أو نافذة خاصة بها. التفاصيل في docs/VAULT.md ════
 *  1) التحقق: ناتج الجمع بضغطة ومعه التحقق البشري في مكان ثابت (300×65)   2) الوسيلة   3) الرمز   ثم «تم التحقق».
 *  • الخادم هو الذي يقرر ويتحقق (428 gate ← /api/human/gate)؛ هنا العرض ثم إعادة الطلب نفسه بترويسة x-tera-gate.
 *  • مفاتيح العملية الحسابية والتحقق البشري والرمز لكل مدخل من «مركز الأمان ← الإعدادات» كما هي. */
(function () {
'use strict';
if (window.TeraGate) return;
var F = window.fetch.bind(window), jobs = {}, pass = {}, TS = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
var TT = { login: 'بوابة الدخول الموحدة', forgot: 'استعادة كلمة المرور', recover: 'استعادة الوصول', register: 'إنشاء حساب جديد', quote: 'طلب عرض سعر', track: 'متابعة الطلب', prefill: 'تعبئة بياناتك', resume: 'إكمال الطلب', link: 'رابط طلبك', elig: 'طلب الأهلية', pq: 'عرض سعر مبدئي', pay: 'رابط الدفع', rate: 'تقييم الخدمة' };
var STP = { login: ['التحقق', 'الوسيلة', 'الرمز'], forgot: ['التحقق', 'الرمز'], track: ['التحقق', 'الرمز'], prefill: ['التحقق', 'الرمز'], resume: ['التحقق', 'الرمز'] };
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { var v = a[x]; if (v === null || v === undefined || v === false) return; if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); }); (k || []).forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function norm(v) { return String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/[۰-۹]/g, function (x) { return String(x.charCodeAt(0) - 0x6F0); }).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ''); }
/* الرمز من أي نص ملصوق: الرسالة كاملة، أو أرقام عربية، أو بمسافات */
function pick(v, n) { n = n || 6; v = norm(v); var m = new RegExp('(?:^|\\D)(\\d{' + n + '})(?!\\d)').exec(v) || new RegExp('(?:^|\\D)(\\d(?:[ \\u00a0.\\-–]{0,3}\\d){' + (n - 1) + '})(?!\\d)').exec(v); return (m ? m[1] : v).replace(/\D/g, '').slice(0, n); }
var NS = 'http://www.w3.org/2000/svg';
function sv(t, a, k) { var n = document.createElementNS(NS, t); Object.keys(a).forEach(function (x) { n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { n.appendChild(c); }); return n; }
var IC = { sh: 'M12 3l7.5 2.8v5.4c0 4.7-3.2 8.3-7.5 9.8-4.3-1.5-7.5-5.1-7.5-9.8V5.8z|M8.7 12.1l2.3 2.3 4.4-4.6', wa: 'M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7z', em: 'M3.5 6h17v12h-17z|M4 7l8 6 8-6', ap: 'M7 3h10v18H7z|M10.5 18h3|M12 7v4l2 1.5', sms: 'M4 5h16v11H10l-5 4v-4H4z|M8 10.5h8', key: 'M14.5 4a5.5 5.5 0 1 1-4 9.2L6 17.7V20H3v-3l7-7A5.5 5.5 0 0 1 14.5 4z|M16 8h.01', ok: 'M5 12.5l4.5 4.5L19 7.5', ar: 'M14 6l-6 6 6 6', x: 'M7 7l10 10|M17 7L7 17' };
function ic(k, c) { return sv('svg', { viewBox: '0 0 24 24', 'class': 'tv-i' + (c ? ' ' + c : ''), 'aria-hidden': 'true' }, IC[k].split('|').map(function (d) { return sv('path', { d: d }); })); }
/* الوسائل: مفاتيح الخادم المختلفة تعود إلى خمس وسائل */
var KIND = { whatsapp: 'wa', whatsapp_code: 'wa', wa: 'wa', email: 'em', email_code: 'em', mail: 'em', totp: 'ap', app: 'ap', sms: 'sms', extra_code: 'key', recovery_code: 'key', xc: 'key' }, KN = { wa: 'واتساب', em: 'البريد', ap: 'تطبيق المصادقة', sms: 'رسالة نصية', key: 'الرقم الإضافي' }, KD = { wa: 'إلى جوالك المسجّل', em: 'إلى بريدك المسجّل', ap: 'الرمز الظاهر في التطبيق', sms: 'إلى جوالك المسجّل', key: 'الرقم الذي أنشأته وحفظته' };
function kd(k) { return KIND[k] || 'em'; }

/* ── القرص ── */
function dial(mid) {
  var pt = function (d) { d = d * Math.PI / 180; return (120 + 106 * Math.cos(d)).toFixed(1) + ' ' + (120 + 106 * Math.sin(d)).toFixed(1); }, segs = [0, 1, 2, 3, 4, 5].map(function (i) { return sv('path', { 'class': 'tv-sg', d: 'M' + pt(i * 60 - 84) + 'A106 106 0 0 1 ' + pt(i * 60 - 36) }); }), tk = [], i;
  for (i = 0; i < 48; i++) tk.push(sv('path', { d: 'M120 36v' + (i % 4 ? 5 : 10), transform: 'rotate(' + i * 7.5 + ' 120 120)', stroke: '#fff', 'stroke-opacity': i % 4 ? .35 : .8, 'stroke-width': 2 }));
  var kn = sv('g', { 'class': 'tv-kn' }, tk.concat([sv('circle', { cx: 120, cy: 120, r: 66, fill: '#1D5796' }), sv('circle', { cx: 120, cy: 120, r: 66, fill: 'none', stroke: '#5FA6DE', 'stroke-width': 3 })], [0, 120, 240].map(function (r) { return sv('circle', { cx: 120, cy: 64, r: 6, fill: '#F0A83A', transform: 'rotate(' + r + ' 120 120)' }); })));
  var m = el('div', { 'class': 'tv-mid' }, [mid]), n = el('div', { 'class': 'tv-dl', 'aria-hidden': 'true' }, [sv('svg', { viewBox: '0 0 240 240' }, segs.concat([sv('circle', { cx: 120, cy: 120, r: 88, fill: '#123767' }), kn])), m]);
  return { n: n, set: function (lit, turn, ok) { segs.forEach(function (s, i) { s.setAttribute('class', 'tv-sg' + (lit(i) ? ok ? ' is-ok' : ' is-on' : '')); }); kn.style.transform = 'rotate(' + turn + 'deg)'; }, mid: function (x) { m.textContent = ''; m.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); } };
}

/* ── المسرح: داخل صفحة الرابط (host) أو يغطي الشاشة ── */
var R = null, pid = 0, HOST = null, back = null;
function trap(e) { if (!R || R.host || e.key !== 'Tab') return; var L = [].filter.call(R.n.querySelectorAll('button:not(:disabled),input,iframe'), function (x) { return x.offsetParent; }), a = L[0], z = L[L.length - 1]; if (!a) return; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
function stage(title, sub, kids, cls) {
  var h = HOST && HOST.isConnected ? HOST : null; pid++;
  if (R && (R.host !== h || !R.n.isConnected)) shut();
  if (!R) {
    R = { host: h, n: el('section', { 'class': 'tv' + (h ? '' : ' is-ov'), dir: 'rtl', lang: 'ar', role: h ? null : 'dialog', 'aria-modal': h ? null : 'true', 'aria-label': 'خزنة التحقق' }) };
    if (h) { h.textContent = ''; h.classList.add('tv-h'); h.appendChild(R.n); document.documentElement.classList.add('tv-pg'); }
    else { back = document.activeElement; R.n.appendChild(el('header', { 'class': 'tv-top' }, [el('img', { src: '/crq/logo.svg', alt: 'منصة تيرا' }), el('div', {}, [el('b', {}, ['']), el('small', {}, ['منصة تيرا'])])])); document.body.appendChild(R.n); document.documentElement.classList.add('tv-lock'); document.addEventListener('keydown', trap, true); }
    R.b = el('div', { 'class': 'tv-b' }); R.n.appendChild(R.b);
  }
  if (!R.host) { R.n.querySelector('.tv-top b').textContent = title || 'التحقق'; }
  R.b.className = 'tv-b' + (cls ? ' ' + cls : ''); R.b.textContent = ''; kids.forEach(function (k) { R.b.appendChild(k); }); R.b.scrollTop = 0; if (R.host) window.scrollTo(0, 0);
  return pid;
}
function shut() { if (!R) return; var r = R; R = null; pid++; if (r.host) { if (r.n.isConnected) r.n.remove(); r.host.classList.remove('tv-h'); document.documentElement.classList.remove('tv-pg'); } else { r.n.remove(); document.documentElement.classList.remove('tv-lock'); document.removeEventListener('keydown', trap, true); try { if (back) back.focus({ preventScroll: true }); } catch (e) { void e; } } }
function later(ms) { var p = pid; setTimeout(function () { if (p === pid) shut(); }, ms); }
function chips(L, cur) { return L && L.length > 1 ? el('div', { 'class': 'tv-st' }, L.map(function (x, i) { return el('span', { 'class': i === cur ? 'is-on' : i < cur ? 'is-dn' : '', 'aria-current': i === cur ? 'step' : null }, [x]); })) : null; }
function head(t, d) { return el('div', {}, [el('h2', {}, [t]), d ? el('p', { 'class': 'tv-d' }, [d]) : null]); }
function err(t) { return el('p', { 'class': 'tv-er', role: 'alert' }, [t]); }

/* ── 1) التحقق: ناتج الجمع والتحقق البشري ── */
function loadTs(cb) { if (window.turnstile && window.turnstile.render) return cb(); var s = document.getElementById('tera-gate-ts'); if (!s) { s = el('script', { id: 'tera-gate-ts', src: TS }); s.async = true; s.onerror = function () { s.remove(); }; document.head.appendChild(s); } var n = 0, t = setInterval(function () { if ((window.turnstile && window.turnstile.render) || ++n > 250) { clearInterval(t); cb(); } }, 60); }
function getQ(place) { return F('/api/human/gate?place=' + encodeURIComponent(place), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }); }
function ask(place, o) {
  o = o || {}; if (jobs[place]) return jobs[place];
  return jobs[place] = new Promise(function (done) {
    var q = null, ans = 0, tok = '', wid = null, hs = 'run', busy = false, over = false, D = dial(ic('sh')), an = el('div', { 'class': 'tv-an', role: 'group', 'aria-label': 'خيارات الناتج' }), cf = el('div', { 'class': 'tv-cf' }), cv = el('div', { 'class': 'tv-fk' }, [el('i', {}), el('span', {}, ['']), el('small', {}, ['Cloudflare'])]), dock = el('div', { 'class': 'tv-dk is-run', role: 'group', 'aria-label': 'التحقق البشري' }, [cf, cv]), slot = el('div', { 'class': 'tv-sl', role: 'status', 'aria-live': 'polite' }), hd = el('div', {});
    var my = stage(o.title || TT[place], '', [D.n, el('div', { 'class': 'tv-tx' }, [chips(o.steps || STP[place], 0), hd, an, dock, slot])], 'q1'), msg = '', bd = false;
    dock.hidden = true; paint('جارٍ التجهيز…');
    function esc(e) { if (e.key === 'Escape' && !R.host && !o.first) { e.preventDefault(); e.stopPropagation(); end(''); } }
    document.addEventListener('keydown', esc, true);
    function end(v) { if (over) return; over = true; document.removeEventListener('keydown', esc, true); delete jobs[place]; if (v) { pass[place] = { v: v, x: Date.now() + 9 * 60000 }; } else shut(); try { if (wid != null && window.turnstile) window.turnstile.remove(wid); } catch (e) { void e; } done(v); }
    function paint(t, bad) {
      msg = t || ''; bd = !!bad; var m = !!(q && q.math), h = !!(q && q.human);
      D.set(function (i) { return m && h ? (i < 3 ? !!ans : hs === 'ok') : m ? !!ans : h ? hs === 'ok' : false; }, 20); D.mid(m ? q.a + ' + ' + q.b : ic('sh'));
      hd.textContent = ''; hd.appendChild(head('تحقق سريع', q ? m ? 'اختر ناتج الجمع.' : hs === 'need' ? 'اضغط المربع لتكمل.' : 'يكتمل وحده خلال لحظات.' : '')); an.hidden = !m; dock.hidden = !h; dock.className = 'tv-dk is-' + hs; cv.hidden = hs === 'need' || hs === 'bad'; cv.childNodes[0].textContent = ''; if (hs === 'ok') cv.childNodes[0].appendChild(ic('ok')); cv.childNodes[1].textContent = hs === 'ok' ? 'تم التحقق منك' : 'جارٍ التحقق منك';
      [].forEach.call(an.children, function (b) { var on = Number(b.textContent) === ans; b.className = on ? 'is-on' : ''; b.disabled = !!ans || busy; });
      slot.textContent = ''; var w = msg || (busy ? 'جارٍ التحقق…' : h && hs !== 'ok' && (ans || !m) ? { run: ans ? 'لحظة، يكتمل التحقق البشري' : '', need: 'بقي أن تؤكد أنك إنسان', bad: 'أعد التحقق البشري لتكمل' }[hs] : '');
      if (w) slot.appendChild(bad ? err(w) : el('p', { 'class': 'tv-wt' }, [w]));
      slot.appendChild(el('div', { 'class': 'tv-lks' }, [q && m && !ans && !busy ? el('button', { type: 'button', 'class': 'tv-lk', onclick: function () { fresh(''); } }, ['تغيير العملية']) : !q && bad ? el('button', { type: 'button', 'class': 'tv-lk', onclick: function () { first(); } }, ['إعادة المحاولة']) : null, R && !R.host && !busy && !o.first ? el('button', { type: 'button', 'class': 'tv-lk is-mu', onclick: function () { end(''); } }, ['إلغاء']) : null]));
    }
    function opts() { var r = q.a + q.b, P = [r - 2, r - 1, r + 1, r + 2].filter(function (x) { return x > 1 && x < 19; }), L = [r]; while (L.length < 3) L.push(P.splice(Math.floor(Math.random() * P.length), 1)[0]); L.sort(function () { return Math.random() - .5; }); an.textContent = ''; L.forEach(function (x) { an.appendChild(el('button', { type: 'button', onclick: function () { if (ans || busy) return; if (x !== q.a + q.b) return fresh('الناتج غير صحيح، وهذه عملية جديدة.'); ans = x; paint(''); next(); } }, [String(x)])); }); }
    function put(j) { q = Object.assign({}, q || {}, j); ans = 0; if (q.math) opts(); }
    function fresh(t) { if (busy) return; busy = true; paint(''); (o.demo || o.local ? Promise.resolve(fake()) : getQ(place)).then(function (j) { busy = false; if (over) return; if (!j || !j.ok) { paint((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); return; } put(j); paint(t, !!t); }); }
    function fake() { return { ok: true, math: true, human: !o.local, a: 1 + Math.floor(Math.random() * 9), b: 1 + Math.floor(Math.random() * 9) }; }
    function hset(x) { hs = x; if (!over) { paint(/جارٍ/.test(msg) ? '' : msg, bd); if (x === 'ok') next(); } }
    function retry() { hs = 'run'; cf.textContent = ''; wid = null; paint(''); human(); }
    function badDock() { try { if (wid != null) window.turnstile.remove(wid); } catch (e) { void e; } wid = null; tok = ''; cf.textContent = ''; cf.appendChild(el('div', { 'class': 'tv-bd' }, [el('i', {}, [ic('x')]), el('button', { type: 'button', onclick: retry }, ['أعد التحقق البشري'])])); hset('bad'); }
    function human() {
      if (!q.human) return; tok = '';
      if (o.demo) { setTimeout(function () { if (over) return; tok = 'demo'; hset('ok'); }, 1800); return; }
      loadTs(function () {
        if (over || !dock.isConnected) return; if (!window.turnstile || !window.turnstile.render) return badDock();
        try { cf.textContent = ''; wid = window.turnstile.render(cf, { sitekey: q.site, language: 'ar', theme: 'dark', retry: 'never', appearance: 'interaction-only', /* مربع Cloudflare يظهر فقط إن طلب ضغطة؛ وإلا يبقى الشريط بلون الخزنة */ callback: function (t) { tok = t || ''; hset(tok ? 'ok' : 'run'); }, 'before-interactive-callback': function () { hset('need'); }, 'after-interactive-callback': function () { if (hs === 'need') hset('run'); }, 'expired-callback': function () { tok = ''; hs = 'run'; paint(''); try { window.turnstile.reset(wid); } catch (e) { void e; } }, 'timeout-callback': function () { badDock(); }, 'error-callback': function () { badDock(); return true; } }); } catch (e) { badDock(); }
      });
    }
    function next() {
      if (busy || over || !q || (q.math && !ans) || (q.human && !tok)) return; busy = true; paint('');
      if (o.demo || o.local) return void setTimeout(function () { end('demo'); }, o.local ? 350 : 700);
      F('/api/human/gate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ place: place, t: q.t, v: q.math ? String(ans) : '', turnstile: tok }) }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) {
        if (j && j.ok && j.pass) return void setTimeout(function () { end(j.pass); }, 350);
        busy = false; if (j && j.t) put(j); else ans = 0; if (q.human) { hs = 'run'; tok = ''; try { if (wid != null) window.turnstile.reset(wid); else human(); } catch (e) { badDock(); } } paint((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); });
    }
    function first(j0) { paint('جارٍ التجهيز…'); (j0 ? Promise.resolve(j0) : o.demo || o.local ? Promise.resolve(fake()) : getQ(place)).then(function (j) { if (over) return; if (!j || !j.ok) { paint((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); return; } put(j); paint(''); human(); if (!j.math && !j.human) next(); }); }
    void my; first(o.q);
  });
}

/* ── 2) الوسيلة ← 3) الرمز ← تم ──
 * TeraVault.flow({ host, place, title, steps, checked, demo, via: [{k, t, d}], seq, q, sub, doneSub, code: {k, d, len, wait, ttl, msg}, single, cancel, other,
 *   send(k) → {ok, message, auto, d, len, wait, ttl} · verify(k, رمز) → {ok, message, next} · done() })  — التفاصيل في docs/VAULT.md */
function flow(o) {
  var dead = false, ST = { k: '', len: 6 }, tm = 0, ck = !!(o.place && !o.checked), did = false, via = o.via || [];
  var C = { end: function () { if (dead) return; dead = true; clearInterval(tm); HOST = null; shut(); } };
  function labels() { if (o.steps) return o.steps; return (ck || o.checked ? ['التحقق'] : []).concat(o.seq && !o.nocode ? o.seq.map(function (k) { return kd(k) === 'em' ? 'رمز البريد' : 'رمز الجوال'; }) : o.code || o.nocode ? o.nocode ? [] : ['الرمز'] : ['الوسيلة', 'الرمز']); }
  function at(x) { var L = labels(), b = ck || o.checked ? 1 : 0; return o.seq ? b + Math.max(0, o.seq.indexOf(ST.k || o.seq[0])) : x === 'code' ? L.length - 1 : Math.max(b, L.length - 2); }
  function esc(e) { if (dead) return document.removeEventListener('keydown', esc, true); if (e.key === 'Escape' && R && !R.host && o.cancel && !jobs[o.place]) { e.preventDefault(); e.stopPropagation(); stop(); } }
  function stop() { C.end(); if (o.cancel) o.cancel(); }
  function host() { HOST = o.host || null; }
  function lk(t, f, mu) { return el('button', { type: 'button', 'class': 'tv-lk' + (mu ? ' is-mu' : ''), onclick: f }, [t]); }
  function d(k) { var v = via.filter(function (x) { return x.k === k; })[0] || {}; return ST.d || v.d || KD[kd(k)]; }
  function choose(e, wait) {
    host(); ST.k = o.seq ? ST.k || o.seq[0] : ''; var D = dial(ic('sh')), L = o.seq ? via.filter(function (v) { return v.k === ST.k; }) : via, cs = L.map(function (v) { var K = kd(v.k), b = el('button', { type: 'button', 'class': 'tv-ch', disabled: !!wait, onclick: function () { cs.forEach(function (x) { x.disabled = true; }); b.classList.add('is-bz'); send(v.k); } }, [el('span', { 'class': 'tv-tl is-' + K }, [ic(K)]), el('span', {}, [v.t || KN[K], el('small', {}, [el('bdi', {}, [v.d || KD[K]])])]), ic('ar', 'ar')]); return b; });
    D.set(function () { return false; }, 0);
    stage(o.title || TT[o.place], '', [D.n, el('div', { 'class': 'tv-tx' }, [chips(labels(), at('via')), head(o.nocode ? 'فتح الرابط' : L.length > 1 ? o.q || 'أين نرسل لك الرمز؟' : 'نرسل لك رمزًا', o.sub || 'لحماية بياناتك قبل فتح طلبك.'), o.nocode ? el('button', { type: 'button', 'class': 'tv-go', disabled: !!wait, onclick: function () { this.disabled = true; send(via[0] ? via[0].k : ''); } }, ['متابعة']) : el('div', { 'class': 'tv-chs' }, cs), e ? err(e) : null, L.length || o.nocode ? null : err('لا توجد وسيلة تحقق مرتبطة بحسابك. تواصل مع فريق تيرا.'), !o.host && o.cancel ? el('div', { 'class': 'tv-lks' }, [lk('إلغاء', stop, true)]) : null])]);
  }
  /* swift: شاشة واحدة بعد التحقق («تم التحقق») تبقى حتى تنتقل الصفحة، بلا شاشة انتظار ولا مهلة */
  function ok1() { host(); var D = dial(ic('ok')); D.set(function () { return true; }, 420, true); stage(o.title || TT[o.place], '', [D.n, el('div', { 'class': 'tv-tx', role: 'status' }, [head('تم التحقق', o.doneSub || 'نفتح لك طلبك.')])]); }
  function wait(t) { if (o.swift && o.nocode) return ok1(); host(); var D = dial(ic('sh')); D.set(function () { return true; }, 40); stage(o.title || TT[o.place], '', [D.n, el('div', { 'class': 'tv-tx' }, [head(t || 'لحظة…', '')])]); }
  function send(k, again) {
    Promise.resolve(o.send(k)).catch(function () { return null; }).then(function (j) {
      if (dead) return; if (j && j.gone) return C.end(); j = j || { ok: false, message: 'تعذّر الاتصال. أعد المحاولة.' };
      if (j.ok && j.auto) { wait(); return verify(k, j.auto); }
      if (j.ok) { ST = { k: k, d: j.d || (again ? ST.d : ''), len: j.len || 6, wait: j.wait == null ? 60 : j.wait, exp: j.ttl ? Date.now() + j.ttl * 1000 : 0 }; ST.at = Date.now() + ST.wait * 1000; return code(j.note || ''); }
      if (again) return code('', j.message || 'تعذّر إرسال الرمز. أعد المحاولة.'); choose(j.message || 'تعذّر إرسال الرمز. أعد المحاولة.');
    });
  }
  function verify(k, v) { return Promise.resolve(o.verify(k, v)).catch(function () { return null; }).then(function (j) { if (dead) return; if (j && j.gone) return C.end(); if (j && j.ok && j.next) { ST = { k: j.next, len: 6 }; wait('نرسل الرمز الثاني…'); return send(j.next); } if (j && j.ok) return fin(j); if (o.nocode) return choose((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.'); code('', (j && j.message) || 'تعذّر الاتصال. أعد المحاولة.'); }); }
  function code(note, e) {
    host(); clearInterval(tm); var K = kd(ST.k), key = K === 'key', n = ST.len || 6, D = dial(ic(K)), last = '', bz = false, cells = [], inp, go, re = K === 'ap' || key || !o.send ? null : el('button', { type: 'button', 'class': 'tv-lk', onclick: function () { if (Date.now() < ST.at) return; re.disabled = true; re.textContent = 'جارٍ الإرسال…'; send(ST.k, true); } }, ['إعادة إرسال الرمز']), bx, er = el('div', { 'class': 'tv-sl2' });
    function say(t, b) { er.textContent = ''; if (t) er.appendChild(b ? err(t) : el('p', { 'class': 'tv-wt' }, [t])); }
    function draw() { var v = inp.value; if (key) { D.set(function (i) { return i < Math.min(6, Math.floor(v.length / 2)); }, 40 + v.length * 30); return; } cells.forEach(function (c, i) { c.textContent = v[i] || ''; c.className = v[i] ? 'is-f' : i === v.length ? 'is-c' : ''; }); D.set(function (i) { return i < Math.round(v.length * 6 / n); }, 40 + v.length * 60); }
    function run() { var v = key ? norm(inp.value).replace(/\D/g, '') : inp.value; if (bz) return; if (key ? !/^\d{8,20}$/.test(v) : v.length < n) { say(key ? 'اكتب الرقم الإضافي كاملًا.' : 'أكمل أرقام الرمز.', true); inp.focus(); return; } bz = true; go.disabled = true; go.textContent = 'جارٍ التحقق…'; bx.classList.add('is-off'); verify(ST.k, v); }
    function set(v) { v = v.slice(0, n); if (inp.value !== v) inp.value = v; last = v; if (er.querySelector('.tv-er')) say(''); draw(); if (v.length === n) setTimeout(function () { if (inp.isConnected && inp.value.length === n) run(); }, 180); }
    if (key) { inp = el('input', { 'class': 'tv-xc', type: 'password', inputmode: 'numeric', autocomplete: 'off', dir: 'ltr', 'aria-label': 'الرقم الإضافي', oninput: draw }); bx = inp; }
    else {
      for (var i = 0; i < n; i++) cells.push(el('i', {}));
      inp = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'رمز التحقق من ' + n + ' أرقام' }); bx = el('div', { 'class': 'tv-ov', dir: 'ltr' }, cells.concat([inp])); bx.style.setProperty('--n', n);
      inp.addEventListener('input', function () { if (bz) { inp.value = last; return; } var r = norm(inp.value), g = r.replace(/\D/g, ''); if (last && r.indexOf(last) === 0 && g.length - last.length >= n) return set(pick(r.slice(last.length), n)); set(g.length > n || /\D/.test(r) ? pick(r, n) : g); });
      inp.addEventListener('paste', function (ev) { var t = ''; try { t = (ev.clipboardData || window.clipboardData).getData('text'); } catch (x) { t = ''; } var v = pick(t, n); if (!v) return; ev.preventDefault(); if (!bz) set(v); });
      ['focus', 'click'].forEach(function (x) { inp.addEventListener(x, function () { try { inp.setSelectionRange(9, 9); } catch (q) { void q; } }); });
    }
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); run(); } });
    go = el('button', { type: 'button', 'class': 'tv-go', onclick: run }, [o.btn || 'تحقق']);
    stage(o.title || TT[o.place], '', [D.n, el('div', { 'class': 'tv-tx' }, [chips(labels(), at('code')), head(key ? 'اكتب الرقم الإضافي' : K === 'ap' ? 'اكتب رمز التطبيق' : 'اكتب الرمز', ''), el('span', { 'class': 'tv-to' }, [ic(K), el('bdi', {}, [d(ST.k)])]), bx, er, go, el('div', { 'class': 'tv-lks' }, [re, via.length > 1 && !o.seq && !o.code ? lk(o.other || 'تغيير الوسيلة', function () { clearInterval(tm); ST = { k: '', len: 6 }; choose(); }) : !o.host && o.cancel ? lk('إلغاء', stop, true) : null])])]);
    if (e || note) say(e || note, !!e); draw(); setTimeout(function () { try { if (inp.isConnected) inp.focus({ preventScroll: true }); } catch (x) { void x; } }, 60);
    var tick = function () { if (!inp.isConnected) return clearInterval(tm); var l = Math.ceil((ST.at - Date.now()) / 1000); if (re) { re.disabled = l > 0; re.textContent = l > 0 ? 'إعادة الإرسال بعد ' + (l > 59 ? Math.floor(l / 60) + ':' + ('0' + l % 60).slice(-2) : l) : 'إعادة إرسال الرمز'; } if (ST.exp && Date.now() > ST.exp && !bz) { ST.exp = 0; say('انتهت صلاحية الرمز. أعد إرسال رمز جديد.', true); } }; if (re) { tick(); tm = setInterval(tick, 1000); }
  }
  function fin(j) {
    /* keep: الخزنة تبقى تغطي الشاشة بعد القبول حتى تنتقل الصفحة أو تستدعي close() — فلا تنكشف شاشة الدخول خلفها */
    if (o.keep) { dead = true; clearInterval(tm); HOST = null; hold('تم التحقق', o.doneSub, { title: o.title || TT[o.place], steps: labels() }); setTimeout(function () { if (o.done) o.done(j); }, 500); return; }
    if (o.swift) { if (!o.nocode) ok1(); return o.done && o.done(j); }
    if (o.quiet) { C.end(); return o.done && o.done(j); } var D = dial(ic('ok')); D.set(function () { return true; }, 420, true); stage(o.title || TT[o.place], '', [D.n, el('div', { 'class': 'tv-tx' }, [head('تم التحقق', o.doneSub || 'نفتح لك طلبك.')])]); setTimeout(function () { if (dead) return; if (!o.host) C.end(); if (o.done) o.done(j); }, 1100); /* داخل صفحة: يبقى «تم التحقق» حتى ترسم الصفحة محتواها (paint يستدعي end) */ }
  function start() {
    if (dead) return; if (o.at) { ST = { k: o.at, len: 6, wait: 60, at: Date.now() + 60000 }; return code(''); } if (o.code) { ST = Object.assign({ len: 6, wait: 60 }, o.code); ST.at = Date.now() + ST.wait * 1000; ST.exp = ST.ttl ? Date.now() + ST.ttl * 1000 : 0; return code(o.code.msg || ''); }
    if (did && (o.seq || o.nocode || via.length === 1)) { wait(o.nocode ? '' : 'نرسل لك الرمز…'); return send(o.seq ? o.seq[0] : via[0] ? via[0].k : ''); } choose(o.err);
  }
  document.addEventListener('keydown', esc, true); host();
  if (!ck || (pass[o.place] && pass[o.place].x > Date.now())) { did = !!o.go; start(); } /* go: اختار الوسيلة في الصفحة، فيُرسل الرمز مباشرة */
  else if (o.demo) ask(o.place, { demo: true, title: o.title, steps: labels() }).then(function () { did = true; start(); });
  else { if (!o.q0) wait(); (o.q0 ? Promise.resolve(o.q0) : getQ(o.place)).then(function (j) { if (dead) return; if (j && j.ok && !j.math && !j.human) { ck = false; return start(); } host(); ask(o.place, { q: j, title: o.title, steps: labels() }).then(function (v) { if (dead) return; if (!v) return stop(); did = true; start(); }); }); }
  return C;
}

/* ── شاشة «تم» ثابتة: تغطي الصفحة حتى الانتقال أو close() ── */
var held = false;
function hold(t, d, o) {
  o = o || {}; HOST = null; held = true; var D = dial(ic('ok')), L = o.steps || []; D.set(function () { return true; }, 420, true);
  stage(o.title, '', [D.n, el('div', { 'class': 'tv-tx', role: 'status' }, [chips(L, L.length), head(t, d)])]);
}
function close() { held = false; shut(); }
window.addEventListener('pageshow', function (e) { if (e.persisted && held) close(); }); /* الرجوع بزر المتصفح لا يعيد شاشة «تم» */

/* ── تأكيد الهوية داخل الحساب (بوابة التحقق الأمني): step(الغرض) ← {grant_id, expires_in} أو null عند الإلغاء ── */
function step(purpose, o) {
  o = o || {}; var tk = ''; try { tk = (JSON.parse(localStorage.getItem('tera.admin.session') || 'null') || {}).access_token || ''; } catch (e) { tk = ''; }
  function api(u, b) { return F('/api/security/gateway/' + u, { method: b ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json(); }).catch(function () { return null; }); }
  return api('factors?purpose=' + encodeURIComponent(purpose)).then(function (j) {
    var L = ((j && j.factors) || []).map(function (x) { return x && (x.factor || x.key || x); }).filter(function (x) { return KIND[x]; }), g = null; if (!L.length && j && j.ok) L = ['email_code'];
    return new Promise(function (done) {
      flow({ title: o.title || 'تأكيد هويتك', q: 'كيف تؤكد هويتك؟', sub: o.sub || 'خطوة واحدة قبل إكمال العملية.', doneSub: 'نكمل العملية.', via: L.map(function (k) { return { k: k, d: k === 'email_code' ? o.email : '' }; }), err: j ? '' : 'تعذّر الاتصال. أعد المحاولة.',
        send: function (k) { return kd(k) === 'ap' || kd(k) === 'key' ? { ok: true } : api(kd(k) === 'wa' ? 'whatsapp' : 'email', { purpose: purpose }).then(function (r) { return r && r.ok ? { ok: true, note: r.sent === false ? 'الرمز السابق ما زال صالحًا.' : '', d: r.destination || r.masked || '', wait: Number(r.retry_after_seconds) || 60, ttl: Number(r.expires_in_seconds) || 300 } : { ok: false, message: r && r.message }; }); },
        verify: function (k, c) { return api('verify', { purpose: purpose, factor: k, code: c }).then(function (r) { if (r && r.ok && r.grant_id) { g = r; return { ok: true }; } return { ok: false, message: (r && r.message) || 'الرمز غير صحيح أو انتهت صلاحيته.' }; }); },
        cancel: function () { done(null); }, done: function () { done(g); } });
    });
  });
}
/* عملية جمع وحدها داخل الحساب قبل العمليات الحساسة */
function sum(title) { return ask('sum', { local: true, title: title || 'تحقق إضافي', steps: [] }).then(function (v) { later(v ? 200 : 0); return !!v; }); }

/* ── اعتراض 428 وإعادة الطلب نفسه ── */
function run(u, o, place, again) {
  var p = pass[place], o2 = Object.assign({}, o || {}), h = new Headers(o2.headers || {}); if (p && p.x > Date.now()) h.set('x-tera-gate', p.v); o2.headers = h;
  return F(u, o2).then(function (r) { return r.status === 428 ? hit(r, u, o, again) : r; });
}
function hit(r, u, o, again) {
  return r.clone().json().catch(function () { return null; }).then(function (j) {
    if (!j || !j.gate || !j.place || again > 1) return r; var p = pass[j.place];
    if (again === 0 && p && p.x > Date.now()) return run(u, o, j.place, 1);
    delete pass[j.place];
    return ask(j.place).then(function (v) { if (v) return run(u, o, j.place, 2).then(function (x) { later(350); return x; }, function (e) { later(0); throw e; }); return new Response(JSON.stringify({ ok: false, error: 'human_check', message: 'لم يكتمل التحقق. أعد المحاولة متى شئت.', errors: ['لم يكتمل التحقق. أعد المحاولة متى شئت.'] }), { status: 400, headers: { 'Content-Type': 'application/json' } }); });
  });
}
window.fetch = function (u, o) { if (typeof u !== 'string' || !o || String(o.method || 'GET').toUpperCase() !== 'POST') return F(u, o); return F(u, o).then(function (r) { return r.status === 428 ? hit(r, u, o, 0) : r; }); };
window.TeraGate = { ask: function (p) { return ask(p).then(function (v) { later(v ? 350 : 0); return v; }); }, fetch: function (u, o) { return window.fetch(u, o); } };
/* خطوة التحقق وحدها أول ما تُفتح الصفحة: لا إلغاء فيها، وإذنها يُستعمل في أول طلب بعدها */
function check(o) { var p = pass[o.place]; if (p && p.x > Date.now()) return Promise.resolve(p.v); return getQ(o.place).then(function (j) { if (j && j.ok && !j.math && !j.human) return 'none'; HOST = null; return ask(o.place, { first: true, q: j && j.ok ? j : null, title: o.title, steps: o.steps }).then(function (v) { if (R && R.b.classList.contains('q1')) shut(); return v; }); }); }
window.TeraVault = { flow: flow, check: check, step: step, sum: sum, pick: pick, hold: hold, close: close };
})();
