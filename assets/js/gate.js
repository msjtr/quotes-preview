/* gate.js — نافذة بوابة الدخول (stf_825): عملية حسابية + التحقق البشري عند الحاجة، قبل الدخول والتسجيل والاستعادة والروابط.
 * الخادم هو الذي يقرر ويتحقق (428 gate)؛ هنا العرض فقط ثم إعادة الطلب نفسه. */
(function () {
'use strict';
if (window.TeraGate) return;
var F = window.fetch.bind(window), jobs = {}, pass = {}, TS = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', ST = { login: 'الدخول', forgot: 'استعادة الحساب', recover: 'استعادة الحساب', register: 'إنشاء الحساب', quote: 'طلبك', track: 'متابعة طلبك', link: 'فتح الرابط', elig: 'فتح طلبك', pq: 'فتح عرضك', pay: 'فتح الرابط', rate: 'تسجيل تقييمك' };
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), a[x]); else if (a[x] != null) n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function dig(v) { return String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/\D/g, '').slice(0, 2); }
function ts(cb) { if (window.turnstile && window.turnstile.render) return cb(); var s = document.getElementById('tera-gate-ts'); if (!s) { s = el('script', { id: 'tera-gate-ts', src: TS }); s.async = true; document.head.appendChild(s); } var n = 0, t = setInterval(function () { if ((window.turnstile && window.turnstile.render) || ++n > 60) { clearInterval(t); cb(); } }, 250); }
function ask(place) {
  if (jobs[place]) return jobs[place];
  return jobs[place] = new Promise(function (done) {
    var q = null, tok = '', wid = null, busy = false, back = document.activeElement;
    var A = el('b', {}), B = el('b', {}), inp = el('input', { inputmode: 'numeric', autocomplete: 'off', maxlength: '2', 'aria-label': 'ناتج الجمع' }), row = el('div', { class: 'tgt-q', dir: 'ltr' }, [A, el('i', {}, ['+']), B, el('i', {}, ['=']), inp]), cf = el('div', { class: 'tgt-cf' }), msg = el('p', { class: 'tgt-m', role: 'status', 'aria-live': 'polite' }), ok = el('button', { type: 'button', class: 'tgt-ok', onclick: go }, ['متابعة']), hint = el('p', {}, ['']);
    var box = el('div', { class: 'tgt', dir: 'rtl' }, [el('div', { class: 'tgt-c', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tgt-t' }, [el('span', { class: 'tgt-g', 'aria-hidden': 'true' }), el('h2', { id: 'tgt-t' }, ['تحقق سريع قبل ' + (ST[place] || 'المتابعة')]), hint, row, cf, msg, ok, el('button', { type: 'button', class: 'tgt-no', onclick: function () { end(''); } }, ['إلغاء'])])]);
    function end(v) { document.removeEventListener('keydown', key, true); try { if (wid != null) window.turnstile.remove(wid); } catch (e) { void e; } box.remove(); delete jobs[place]; if (v) pass[place] = { v: v, x: Date.now() + 9 * 60000 }; try { back && back.focus(); } catch (e) { void e; } done(v); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(''); } else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); e.stopPropagation(); go(); } else if (e.key === 'Tab') { var L = [inp, ok, box.querySelector('.tgt-no')].filter(function (x) { return x.offsetParent; }), a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
    function say(t, bad) { msg.textContent = t || ''; msg.className = 'tgt-m' + (bad ? ' is-bad' : ''); }
    function put(j) { q = j; A.textContent = j.a; B.textContent = j.b; inp.value = ''; }
    function human() { if (!q.human) return; tok = ''; ts(function () { if (!box.isConnected) return; if (!window.turnstile || !window.turnstile.render) { say('تعذّر تحميل التحقق البشري. تأكد من الاتصال ثم أعد المحاولة.', true); return; } try { if (wid != null) { window.turnstile.reset(wid); return; } wid = window.turnstile.render(cf, { sitekey: q.site, language: 'ar', callback: function (t) { tok = t || ''; if (/انتظر/.test(msg.textContent)) say(''); if (tok && !q.math && !busy) go(); /* بشري فقط: يكمل وحده */ }, 'expired-callback': function () { tok = ''; try { window.turnstile.reset(wid); } catch (e) { void e; } } }); } catch (e) { say('تعذّر تحميل التحقق البشري.', true); } }); }
    function go() {
      if (busy) return; if (!q) { load(); return; } var v = dig(inp.value); if (q.math && !v) { say('اكتب ناتج الجمع أولًا.', true); inp.focus(); return; } if (q.human && !tok) { say('انتظر اكتمال التحقق البشري…'); return; }
      busy = true; ok.disabled = true; say('جارٍ التحقق…');
      F('/api/human/gate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ place: place, t: q.t, v: v, turnstile: tok }) }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) {
        busy = false; ok.disabled = false; if (j && j.ok && j.pass) return end(j.pass); say((j && j.message) || 'تعذّر الاتصال. أعد المحاولة.', true); if (j && j.t) { q = Object.assign({}, q, { a: j.a, b: j.b, t: j.t }); put(q); human(); } inp.focus(); });
    }
    function load() { say('جارٍ التجهيز…'); F('/api/human/gate?place=' + encodeURIComponent(place), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) { if (!j || !j.ok) { say((j && j.message) || 'تعذّر الاتصال. اضغط «متابعة» لإعادة المحاولة.', true); return; } put(j); row.hidden = !j.math; cf.hidden = !j.human; hint.textContent = j.math ? 'اجمع الرقمين واكتب الناتج.' : 'لحظة للتأكد أنك لست برنامجًا آليًا.'; say(''); human(); if (j.math) inp.focus(); else ok.focus(); }); }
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
