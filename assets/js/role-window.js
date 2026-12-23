/* role-window.js (v2189) — كل نافذة تحمل صفتها مع كل طلب، فلا تسحب نافذة العميل أو الشريك أو المسوّق صفة المشرف أو الموظف من نافذة أخرى.
 * القاعدة لا تقبل إلا صفة يملكها الحساب (stf_837 — active_role). يُحمَّل بعد version.js مباشرة وقبل كل من يستعمل fetch.
 * platform.js يضبط window.TQ_ROLE حين تتبدّل الصفة داخل الصفحة نفسها؛ وقبل ذلك تُعرف من الرابط. */
(function () {
  'use strict';
  if (window.TQ_ROLE_OF || !window.fetch) return;
  var P = location.pathname, D = /^\/(staff|security)(\/|$)/.test(P) ? 'staff' : /^\/clients\/partner(\/|$)/.test(P) ? 'investor' : /^\/clients\/marketer(\/|$)/.test(P) ? 'marketer' : /^\/clients(\/|$)/.test(P) ? 'client' : '';
  /* الموظف داخل «صفحة العميل» أو «الوصول للصفحات»: الصفة صفته هو */
  function role() { return window.__pgView || window.__cpvUid ? 'staff' : window.TQ_ROLE || D; }
  window.TQ_ROLE_OF = role;
  if (!D) return;
  var F = window.fetch;
  window.fetch = function (input, init) {
    try {
      var isR = typeof Request === 'function' && input instanceof Request, u = new URL(isR ? input.url : String(input), location.href), r = role();
      if (r && u.origin === location.origin && /^\/(sb|api|admin)\//.test(u.pathname)) {
        var h = new Headers((init && init.headers) || (isR ? input.headers : undefined));
        if (!h.has('x-tera-role')) { h.set('x-tera-role', r); init = Object.assign({}, init, { headers: h }); }
      }
    } catch (e) { void e; }
    return F.call(window, input, init);
  };
})();
