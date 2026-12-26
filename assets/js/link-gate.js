/* link-gate.js (stf_827) — صفحة التحقق قبل روابط الدفع والتحويل، بخزنة التحقق (TeraVault في gate.js) ثم يُفتح الرابط نفسه */
(function () {
'use strict';
var app = document.getElementById('app'), D; try { D = JSON.parse(app.getAttribute('data-lg')); } catch (e) { return; }
var BAD = 'تعذّر الاتصال. أعد المحاولة.';
function api(p, b) { return fetch('/api/lg/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', cache: 'no-store', body: JSON.stringify(Object.assign({ k: D.k, t: D.t }, b || {})) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, message: BAD }; }); }
TeraVault.flow({
  host: app, place: 'pay', nocode: !D.code, swift: true, q0: D.q, via: [['whatsapp', D.wa], ['email', D.email]].filter(function (x) { return x[1]; }).map(function (x) { return { k: x[0], d: x[1] }; }),
  sub: (D.first ? 'أهلًا ' + D.first + '، ' : '') + 'تحقق سريع ' + D.why + '.', doneSub: D.k === 't' ? 'نفتح لك بيانات التحويل.' : 'نفتح لك صفحة الدفع.',
  send: function (k) { return api(D.code ? 'send' : 'enter', { channel: k }).then(function (j) { var again = j.code === 'RESEND_TOO_SOON'; return { ok: !!j.ok || again, auto: j.ok && j.open ? 'open' : '', note: again ? 'أرسلنا لك رمزًا قبل قليل. اكتبه هنا.' : '', message: j.message || 'تعذّر إرسال الرمز. أعد المحاولة.', wait: Number(j.resend_after_seconds || j.retry_after_seconds) || 60 }; }); },
  verify: function (k, c) { return c === 'open' ? { ok: true } : api('verify', { channel: k, code: c }); },
  done: function () { location.reload(); }
});
})();
