/* link-gate.js (stf_827) — صفحة التحقق قبل روابط الدفع والتحويل: يختار العميل وسيلة الرمز ← العملية الحسابية والتحقق البشري (gate.js) ← الرمز ← يُفتح الرابط نفسه */
(function () {
'use strict';
var app = document.getElementById('app'), D; try { D = JSON.parse(app.getAttribute('data-lg')); } catch (e) { return; }
var S = { ch: '', sent: false, busy: false, err: '', left: 0, code: '' }, tm = 0;
var IC = { shield: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3zM9 12l2 2 4-4', chat: 'M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z', mail: 'M3 6h18v12H3zM3 7l9 6 9-6' };
function icon(n, big) { var N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'cq-ic' + (big ? ' is-big' : '')); p.setAttribute('d', IC[n]); s.appendChild(p); return s; }
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { var v = a[x]; if (v == null || v === false) return; if (x === 'text') n.textContent = v; else if (x === 'class') n.className = v; else if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); }); (k || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function api(p, b) { return fetch('/api/lg/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', cache: 'no-store', body: JSON.stringify(Object.assign({ k: D.k, t: D.t }, b || {})) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, message: 'تعذّر الاتصال. أعد المحاولة.' }; }); }
function open() { location.reload(); }
function tick() { clearInterval(tm); tm = setInterval(function () { S.left -= 1; var b = document.getElementById('lg-re'); if (b) { b.disabled = S.left > 0; b.textContent = S.left > 0 ? 'إعادة الإرسال بعد ' + S.left + ' ثانية' : 'إعادة إرسال الرمز'; } if (S.left <= 0) clearInterval(tm); }, 1000); }
function send(ch) {
  if (S.busy) return; S.busy = true; S.err = ''; S.ch = ch; paint();
  api(ch ? 'send' : 'enter', { channel: ch }).then(function (j) { S.busy = false; if (j.ok && j.open) return open(); if (j.ok || j.code === 'RESEND_TOO_SOON') { S.sent = true; S.code = ''; S.left = Number(j.resend_after_seconds || j.retry_after_seconds) || 60; if (!j.ok) S.err = 'أرسلنا لك رمزًا قبل قليل. اكتبه هنا.'; paint(); tick(); return; } S.err = j.message || 'تعذّر إرسال الرمز. أعد المحاولة.'; paint(); });
}
function check(v) { if (S.busy) return; if (!/^\d{6}$/.test(v)) { S.err = 'أدخل الرمز المكوّن من 6 أرقام.'; paint(); return; } S.busy = true; S.err = ''; S.code = v; paint(); api('verify', { channel: S.ch, code: v }).then(function (j) { if (j.ok) return open(); S.busy = false; S.code = ''; S.err = j.message || 'الرمز غير صحيح.'; paint(); }); }
function paint() {
  var k = [icon('shield', true), el('h1', { class: 'cq-h1', text: 'أهلًا' + (D.first ? ' ' + D.first : '') })];
  if (!D.code) k.push(el('p', { class: 'cq-muted', text: 'أكمل تحققًا سريعًا ' + D.why + '.' }), S.err && el('p', { class: 'cq-err', role: 'alert', text: S.err }), el('div', { class: 'cq-btns is-one' }, [el('button', { type: 'button', class: 'pri', disabled: S.busy, onclick: function () { send(''); }, text: S.busy ? 'لحظة…' : 'متابعة' })]));
  else if (!S.sent) {
    var one = function (c, t, m, i) { return m && el('button', { type: 'button', disabled: S.busy, onclick: function () { send(c); } }, [icon(i), el('span', {}, [t + ' ', el('bdi', { dir: 'ltr', text: m })])]); };
    k.push(el('p', { class: 'cq-muted', text: 'اختر أين نرسل لك رمز التحقق ' + D.why + '.' }), S.err && el('p', { class: 'cq-err', role: 'alert', text: S.err }), el('div', { class: 'cq-ch' }, [one('whatsapp', 'واتساب', D.wa, 'chat'), one('email', 'البريد', D.email, 'mail')]));
  } else {
    var inp = el('input', { class: 'cq-code', id: 'lg-code', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', 'aria-label': 'رمز التحقق', disabled: S.busy, oninput: function () { var v = this.value.replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/\D/g, ''); this.value = v; if (v.length === 6) check(v); }, onkeydown: function (e) { if (e.key === 'Enter') check(this.value); } });
    inp.value = S.code;
    k.push(el('p', { class: 'cq-muted' }, ['أرسلنا رمزًا من 6 أرقام إلى ' + (S.ch === 'whatsapp' ? 'واتساب ' : 'بريدك '), el('bdi', { dir: 'ltr', text: S.ch === 'whatsapp' ? D.wa : D.email })]), inp, S.err && el('p', { class: 'cq-err', role: 'alert', text: S.err }),
      el('div', { class: 'cq-btns is-one' }, [el('button', { type: 'button', class: 'pri', disabled: S.busy, onclick: function () { check(inp.value); }, text: S.busy ? 'جارٍ التحقق…' : 'تحقق وافتح الرابط' }), el('button', { type: 'button', id: 'lg-re', disabled: S.left > 0 || S.busy, onclick: function () { send(S.ch); }, text: S.left > 0 ? 'إعادة الإرسال بعد ' + S.left + ' ثانية' : 'إعادة إرسال الرمز' }), D.wa && D.email && el('button', { type: 'button', disabled: S.busy, onclick: function () { clearInterval(tm); S.sent = false; S.err = ''; paint(); }, text: 'استخدم وسيلة أخرى' })]));
  }
  app.textContent = ''; app.appendChild(el('section', { class: 'cq-card cq-done lg-c' }, k)); var c = document.getElementById('lg-code'); if (c && !S.busy) c.focus();
}
paint();
if (!D.code) send(''); /* تحقق بشري فقط: يبدأ وحده */
})();
