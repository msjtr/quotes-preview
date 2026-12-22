/* sec-stepup.js — تأكيد الهوية قبل العمليات المالية الحساسة (stf_822).
 * القاعدة ترفض العملية بـ STEPUP_REQUIRED إن لم يُؤكَّد صاحب الجلسة خلال آخر 15 دقيقة؛ هنا تظهر نافذة الرمز ثم تُعاد العملية نفسها.
 * الرمز يُرسل ويُتحقق منه من بوابة التحقق القائمة، ولا يُحفظ شيء في المتصفح. */
(function () {
'use strict';
var F = window.fetch.bind(window), job = null, P = 'change_security', LB = { email_code: 'رمز إلى بريدك', whatsapp_code: 'رمز إلى واتساب', totp: 'تطبيق المصادقة', extra_code: 'الرمز الإضافي' };
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), a[x]); else if (a[x] != null) n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function tok() { try { return (JSON.parse(localStorage.getItem('tera.admin.session') || 'null') || {}).access_token || ''; } catch (e) { return ''; } }
function api(u, b) { return F(u, { method: b ? 'POST' : 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json(); }).catch(function () { return null; }); }
function dig(v) { return String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 0x660); }).replace(/\D/g, '').slice(0, 8); }
function ask() {
  if (job) return job;
  return job = new Promise(function (done) {
    var back = document.activeElement, fac = '', msg = el('p', { class: 'stp-m', role: 'status', 'aria-live': 'polite' }), inp = el('input', { class: 'stp-i', dir: 'ltr', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '8', 'aria-label': 'رمز التأكيد', placeholder: '••••••' }), ways = el('div', { class: 'stp-w', role: 'group', 'aria-label': 'طريقة التأكيد' }), ok = el('button', { type: 'button', class: 'stp-ok', onclick: go }, ['تأكيد ومتابعة']);
    var box = el('div', { class: 'stp', dir: 'rtl' }, [el('div', { class: 'stp-c', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'stp-t' }, [el('span', { class: 'stp-g', 'aria-hidden': 'true' }), el('h2', { id: 'stp-t' }, ['أكّد أنك أنت']), el('p', {}, ['هذه عملية مالية. أدخل رمز التأكيد لإكمالها.']), ways, inp, msg, ok, el('button', { type: 'button', class: 'stp-no', onclick: function () { end(false); } }, ['إلغاء'])])]);
    function end(v) { document.removeEventListener('keydown', key, true); box.remove(); job = null; try { back && back.focus(); } catch (e) { void e; } done(v); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); end(false); } else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); go(); } else if (e.key === 'Tab') { var L = box.querySelectorAll('button:not([disabled]),input'), a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
    function pick(f, b) { fac = f; ways.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); msg.textContent = ''; msg.className = 'stp-m';
      if (f !== 'email_code' && f !== 'whatsapp_code') { inp.focus(); return; }
      b.disabled = true; msg.textContent = 'جارٍ إرسال الرمز…'; api('/api/security/gateway/' + (f === 'email_code' ? 'email' : 'whatsapp'), { purpose: P }).then(function (j) { msg.textContent = j && j.ok ? (j.sent === false ? 'الرمز السابق ما زال صالحًا، أدخله.' : 'أرسلنا الرمز. صالح 5 دقائق.') : (j && j.message) || 'تعذّر إرسال الرمز.'; setTimeout(function () { b.disabled = false; }, ((j && Number(j.retry_after_seconds)) || 30) * 1000); inp.focus(); }); }
    function go() { var c = dig(inp.value); if (!fac) { bad('اختر طريقة التأكيد أولًا.'); return; } if (c.length < 4) { bad('أدخل الرمز كاملًا.'); inp.focus(); return; }
      ok.disabled = true; msg.className = 'stp-m'; msg.textContent = 'جارٍ التحقق…'; api('/api/security/gateway/verify', { purpose: P, factor: fac, code: c }).then(function (j) { ok.disabled = false; if (j && j.ok && j.grant_id) return end(true); inp.value = ''; bad((j && j.message) || 'الرمز غير صحيح أو انتهت صلاحيته.'); inp.focus(); }); }
    function bad(t) { msg.className = 'stp-m is-bad'; msg.textContent = t; }
    document.body.appendChild(box); document.addEventListener('keydown', key, true);
    api('/api/security/gateway/factors?purpose=' + P).then(function (j) { var L = ((j && j.factors) || []).map(function (x) { return x.factor || x; }).filter(function (x) { return LB[x]; }); if (!L.length) L = ['email_code']; L.forEach(function (f) { var b = el('button', { type: 'button', 'aria-pressed': 'false', onclick: function () { pick(f, b); } }, [LB[f]]); ways.appendChild(b); }); ways.firstChild.focus(); });
  });
}
window.fetch = function (u, o) {
  var url = String((u && u.url) || u || ''), p = F(u, o); if (!/\/rest\/v1\/rpc\/|\/admin\/api\//.test(url) || typeof u !== 'string') return p;
  return p.then(function (r) { if (r.ok || r.status < 400 || r.status === 401) return r; return r.clone().text().then(function (t) { if (t.length > 4000 || t.indexOf('STEPUP_REQUIRED') < 0) return r;
    return ask().then(function (y) { return y ? F(u, o) : new Response(JSON.stringify({ ok: false, error: 'stepup_cancelled', message: 'أُلغيت العملية لأن الهوية لم تُؤكَّد.' }), { status: 403, headers: { 'Content-Type': 'application/json' } }); }); }, function () { return r; }); });
};
window.TeraStepUp = { ask: ask };
})();
