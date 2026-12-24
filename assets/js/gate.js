/* gate.js — نافذة بوابة الدخول (stf_825): عملية حسابية + التحقق البشري عند الحاجة، قبل الدخول والتسجيل والاستعادة والروابط.
 * الخادم هو الذي يقرر ويتحقق (428 gate)؛ هنا العرض فقط ثم إعادة الطلب نفسه. */
(function () {
'use strict';
if (window.TeraGate) return;
var F = window.fetch.bind(window), jobs = {}, pass = {}, TS = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', ST = { login: 'الدخول', forgot: 'استعادة الحساب', recover: 'استعادة الحساب', register: 'إنشاء الحساب', quote: 'طلبك', track: 'متابعة طلبك', link: 'فتح الرابط', elig: 'فتح طلبك', pq: 'فتح عرضك', pay: 'فتح الرابط', rate: 'تسجيل تقييمك' };
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), a[x]); else if (a[x] != null) n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function dig(v) { return norm(v).replace(/\D/g, '').slice(0, 2); }
/* TeraOtp — خانات رمز التحقق لكل الروابط (v2310): حقل واحد حقيقي فوق ست خانات، بلا maxlength لأنه كان يقص الرمز الملصوق مع مسافة أو كلمة فتأتي الأرقام ناقصة.
 * otpPick يلتقط الأرقام الستة من أي نص ملصوق (عربية أو إنجليزية، بمسافات أو داخل الرسالة كاملة). */
function norm(v) { return String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/[۰-۹]/g, function (x) { return String(x.charCodeAt(0) - 0x6F0); }).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ''); }
function otpPick(v) { v = norm(v); var m = /(?:^|\D)(\d{6})(?!\d)/.exec(v) || /(?:^|\D)(\d(?:[ \u00a0.\-–]{0,3}\d){5})(?!\d)/.exec(v); return (m ? m[1] : v).replace(/\D/g, '').slice(0, 6); }
var SH = 'http://www.w3.org/2000/svg';
function svg(d, c) { var s = document.createElementNS(SH, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (c) s.setAttribute('class', c); d.forEach(function (x) { var p = document.createElementNS(SH, 'path'); p.setAttribute('d', x); s.appendChild(p); }); return s; }
function shield() { return svg(['M12 3l7.5 2.8v5.4c0 4.7-3.2 8.3-7.5 9.8-4.3-1.5-7.5-5.1-7.5-9.8V5.8L12 3z', 'M8.7 12.1l2.3 2.3 4.4-4.6']); }
window.TeraOtp = { pick: otpPick,
  hero: function () { return el('span', { class: 'tov-g', 'aria-hidden': 'true' }, [shield()]); },
  dest: function (ch, t) { return el('span', { class: 'tov-d is-' + (ch === 'email' ? 'em' : 'wa') }, [svg(ch === 'email' ? ['M3.5 6h17v12h-17z', 'M4 7l8 6 8-6'] : ['M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7z']), el('bdi', { dir: 'ltr' }, [t || ''])]); },
  box: function (o) {
    o = o || {}; var last = '', done = '', cells = [0, 1, 2, 3, 4, 5].map(function () { return el('i', {}); });
    var inp = el('input', { class: 'cq-code tov-in', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'رمز التحقق من 6 أرقام' }); if (o.id) inp.id = o.id; if (o.disabled) inp.disabled = true;
    var node = el('div', { class: 'tov' + (o.bad ? ' is-bad' : '') + (o.disabled ? ' is-off' : ''), dir: 'ltr' }, cells.concat([inp]));
    function draw() { var v = inp.value, f = document.activeElement === inp; cells.forEach(function (c, i) { c.textContent = v[i] || ''; c.className = (v[i] ? 'is-f' : '') + (f && i === Math.min(v.length, 5) ? ' is-c' : ''); }); }
    function set(v) { v = v.slice(0, 6); if (inp.value !== v) inp.value = v; last = v; node.classList.remove('is-bad'); draw(); try { inp.setSelectionRange(v.length, v.length); } catch (e) { void e; } if (v.length < 6) done = ''; else if (done !== v) { done = v; if (o.full) setTimeout(function () { o.full(v); }, 120); } }
    inp.addEventListener('input', function () { var raw = norm(inp.value), d = raw.replace(/\D/g, ''); /* رمز جديد فوق القديم (اقتراح لوحة المفاتيح) يحل محله */ if (last && raw.indexOf(last) === 0 && d.length - last.length >= 6) return set(otpPick(raw.slice(last.length))); set(d.length > 6 || /\D/.test(raw) ? otpPick(raw) : d); });
    inp.addEventListener('paste', function (e) { var t = ''; try { t = (e.clipboardData || window.clipboardData).getData('text'); } catch (x) { t = ''; } var v = otpPick(t); if (!v) return; e.preventDefault(); set(v); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && o.enter) { e.preventDefault(); o.enter(inp.value); } });
    ['focus', 'blur', 'click', 'keyup'].forEach(function (k) { inp.addEventListener(k, function () { if (k !== 'blur') { try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { void e; } } draw(); }); });
    if (o.value) { inp.value = otpPick(o.value); last = done = inp.value; } draw();
    return { node: node, input: inp, value: function () { return inp.value; }, focus: function () { try { inp.focus(); } catch (e) { void e; } } };
  } };
function ts(cb) { if (window.turnstile && window.turnstile.render) return cb(); var s = document.getElementById('tera-gate-ts'); if (!s) { s = el('script', { id: 'tera-gate-ts', src: TS }); s.async = true; document.head.appendChild(s); } var n = 0, t = setInterval(function () { if ((window.turnstile && window.turnstile.render) || ++n > 60) { clearInterval(t); cb(); } }, 250); }
function ask(place) {
  if (jobs[place]) return jobs[place];
  return jobs[place] = new Promise(function (done) {
    var q = null, err = false, tok = '', wid = null, busy = false, back = document.activeElement;
    var A = el('b', {}), B = el('b', {}), inp = el('input', { inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'ناتج الجمع', oninput: function () { var v = dig(inp.value); if (inp.value !== v) inp.value = v; if (/is-bad/.test(msg.className)) say(''); } }), row = el('div', { class: 'tgt-q', dir: 'ltr' }, [A, el('i', {}, ['+']), B, el('i', {}, ['=']), inp]), cf = el('div', { class: 'tgt-cf' }), msg = el('p', { class: 'tgt-m', role: 'status', 'aria-live': 'polite' }), ok = el('button', { type: 'button', class: 'tgt-ok', onclick: go }, ['متابعة']), hint = el('p', {}, ['']), nw = el('button', { type: 'button', class: 'tgt-nw', onclick: fresh }, [svg(['M20 11a8 8 0 1 0-2.2 6.5', 'M20 5v6h-6']), 'تغيير العملية']);
    var box = el('div', { class: 'tgt', dir: 'rtl' }, [el('div', { class: 'tgt-c', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tgt-t' }, [el('span', { class: 'tgt-g', 'aria-hidden': 'true' }, [shield()]), el('h2', { id: 'tgt-t' }, ['تحقق سريع قبل ' + (ST[place] || 'المتابعة')]), hint, row, nw, cf, msg, ok, el('button', { type: 'button', class: 'tgt-no', onclick: function () { end(''); } }, ['إلغاء'])])]);
    function end(v) { document.removeEventListener('keydown', key, true); try { if (wid != null) window.turnstile.remove(wid); } catch (e) { void e; } box.remove(); delete jobs[place]; if (v) pass[place] = { v: v, x: Date.now() + 9 * 60000 }; try { back && back.focus(); } catch (e) { void e; } done(v); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(''); } else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); e.stopPropagation(); go(); } else if (e.key === 'Tab') { var L = [inp, nw, ok, box.querySelector('.tgt-no')].filter(function (x) { return x.offsetParent; }), a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
    function say(t, bad) { msg.textContent = t || ''; msg.className = 'tgt-m' + (bad ? ' is-bad' : ''); }
    function put(j) { q = j; A.textContent = j.a; B.textContent = j.b; inp.value = ''; }
    /* عملية جديدة من الخادم، والتحقق البشري المكتمل يبقى كما هو */
    function fresh() { if (busy) return; busy = true; nw.disabled = true; nw.className = 'tgt-nw is-on'; F('/api/human/gate?place=' + encodeURIComponent(place), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) { busy = false; nw.disabled = false; nw.className = 'tgt-nw'; if (!j || !j.ok) { say((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); return; } put(Object.assign({}, q || {}, j)); say(''); inp.focus(); }); }
    function human() { if (!q.human) return; tok = ''; ts(function () { if (!box.isConnected) return; if (!window.turnstile || !window.turnstile.render) { say('تعذّر تحميل التحقق البشري. تأكد من الاتصال ثم أعد المحاولة.', true); return; } try { if (wid != null) { window.turnstile.reset(wid); return; } wid = window.turnstile.render(cf, { sitekey: q.site, language: 'ar', callback: function (t) { tok = t || ''; if (/انتظر/.test(msg.textContent)) say(''); if (tok && !q.math && !busy) go(); /* بشري فقط: يكمل وحده */ }, 'expired-callback': function () { tok = ''; try { window.turnstile.reset(wid); } catch (e) { void e; } }, 'error-callback': function () { tok = ''; say('تعذّر التحقق البشري. اضغط «متابعة» لإعادة المحاولة.', true); err = true; return true; } }); } catch (e) { say('تعذّر تحميل التحقق البشري.', true); } }); }
    function go() {
      if (busy) return; if (!q) { load(); return; } var v = dig(inp.value); if (q.math && !v) { say('اكتب ناتج الجمع أولًا.', true); inp.focus(); return; } if (q.human && !tok && err) { err = false; say('جارٍ إعادة التحقق…'); human(); return; } if (q.human && !tok) { say('انتظر اكتمال التحقق البشري…'); return; }
      busy = true; ok.disabled = true; say('جارٍ التحقق…');
      F('/api/human/gate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ place: place, t: q.t, v: v, turnstile: tok }) }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) {
        busy = false; ok.disabled = false; if (j && j.ok && j.pass) return end(j.pass); say((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); if (j && j.t) { q = Object.assign({}, q, { a: j.a, b: j.b, t: j.t }); put(q); human(); } inp.focus(); });
    }
    function load() { say('جارٍ التجهيز…'); F('/api/human/gate?place=' + encodeURIComponent(place), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) { if (!j || !j.ok) { say((j && j.message) || 'تعذّر الاتصال. اضغط «متابعة» لإعادة المحاولة.', true); return; } put(j); row.hidden = nw.hidden = !j.math; cf.hidden = !j.human; hint.textContent = j.math ? 'اجمع الرقمين واكتب الناتج.' : 'لحظة للتأكد أنك لست برنامجًا آليًا.'; say(''); human(); if (j.math) inp.focus(); else ok.focus(); }); }
    document.body.appendChild(box); document.addEventListener('keydown', key, true); load();
  });
}
function run(u, o, place, again) {
  var p = pass[place], o2 = Object.assign({}, o || {}), h = new Headers(o2.headers || {}); if (p && p.x > Date.now()) h.set('x-tera-gate', p.v); o2.headers = h;
  return F(u, o2).then(function (r) { return r.status === 428 ? hit(r, u, o, again) : r; });
}
function hit(r, u, o, again) {
  return r.clone().json().catch(function () { return null; }).then(function (j) {
    if (!j || !j.gate || !j.place || again > 1) return r; var p = pass[j.place];
    if (again === 0 && p && p.x > Date.now()) return run(u, o, j.place, 1);
    delete pass[j.place];
    return ask(j.place).then(function (v) { return v ? run(u, o, j.place, 2) : new Response(JSON.stringify({ ok: false, error: 'human_check', message: 'لم يكتمل التحقق. أعد المحاولة متى شئت.', errors: ['لم يكتمل التحقق. أعد المحاولة متى شئت.'] }), { status: 400, headers: { 'Content-Type': 'application/json' } }); });
  });
}
window.fetch = function (u, o) { if (typeof u !== 'string' || !o || String(o.method || 'GET').toUpperCase() !== 'POST') return F(u, o); return F(u, o).then(function (r) { return r.status === 428 ? hit(r, u, o, 0) : r; }); };
window.TeraGate = { ask: ask, fetch: function (u, o) { return window.fetch(u, o); } };
})();
