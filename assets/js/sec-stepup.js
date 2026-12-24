/* sec-stepup.js — تأكيد الهوية قبل العمليات المالية الحساسة (stf_822).
 * القاعدة ترفض العملية بـ STEPUP_REQUIRED إن لم يُؤكَّد صاحب الجلسة خلال آخر 15 دقيقة؛ هنا تظهر خزنة التحقق (TeraVault في gate.js) ثم تُعاد العملية نفسها.
 * الرمز يُرسل ويُتحقق منه من بوابة التحقق القائمة، ولا يُحفظ شيء في المتصفح. */
(function () {
'use strict';
var F = window.fetch.bind(window), job = null;
function ask() { return job || (job = window.TeraVault.step('change_security', { title: 'عملية مالية', sub: 'هذه عملية مالية. أكّد هويتك لإكمالها.' }).then(function (g) { job = null; return !!g; }, function () { job = null; return false; })); }
window.fetch = function (u, o) {
  var url = String((u && u.url) || u || ''), p = F(u, o); if (!/\/rest\/v1\/rpc\/|\/admin\/api\//.test(url) || typeof u !== 'string') return p;
  return p.then(function (r) { if (r.ok || r.status < 400 || r.status === 401) return r; return r.clone().text().then(function (t) { if (t.length > 4000 || t.indexOf('STEPUP_REQUIRED') < 0) return r;
    return ask().then(function (y) { return y ? F(u, o) : new Response(JSON.stringify({ ok: false, error: 'stepup_cancelled', message: 'أُلغيت العملية لأن الهوية لم تُؤكَّد.' }), { status: 403, headers: { 'Content-Type': 'application/json' } }); }); }, function () { return r; }); });
};
window.TeraStepUp = { ask: ask };
})();
