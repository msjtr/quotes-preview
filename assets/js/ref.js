/* رابط الإحالة (v2171) — /home/?ref=الرمز: يُتحقق من الرمز في الخادم ثم يُحفظ على جهاز الزائر المدة المحددة في الإعدادات،
 * ويُملأ به «كيف عرفت عنا» في طلب التحقق من الأهلية وعرض السعر. آخر رابط صالح يحل محل ما قبله، والعميل يستطيع تغييره. */
(function () {
  var K = 'tera.ref';
  function get() { try { var x = JSON.parse(localStorage.getItem(K) || 'null'); if (!x || !/^[A-Z0-9-]{3,20}$/.test(x.c) || !/^(mkt|emp)$/.test(x.k)) return null; if (Date.now() > x.till) { localStorage.removeItem(K); return null; } return { code: x.c, kind: x.k }; } catch (e) { return null; } }
  window.__teraRef = { get: get };
  try {
    var u = new URL(location.href), c = String(u.searchParams.get('ref') || '').trim().toUpperCase(); if (!/^[A-Z0-9-]{3,20}$/.test(c) || !window.fetch) return;
    fetch('/api/ref/' + encodeURIComponent(c), { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok) localStorage.setItem(K, JSON.stringify({ c: j.code, k: j.kind, till: Date.now() + (Number(j.days) || 30) * 864e5 }));
    }).catch(function () { /* بلا اتصال: لا يُحفظ شيء */ }).then(function () { try { var v = new URL(location.href); v.searchParams.delete('ref'); history.replaceState(history.state, '', v.pathname + v.search + v.hash); } catch (e) { void e; } });
  } catch (e) { void e; }
})();
