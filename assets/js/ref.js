/* رابط الإحالة (v2171) — /home/?ref=الرمز: يُتحقق من الرمز في الخادم ثم يُحفظ على جهاز الزائر المدة المحددة في الإعدادات،
 * ويُملأ به «كيف عرفت عنا» في طلب التحقق من الأهلية وعرض السعر. آخر رابط صالح يحل محل ما قبله، والعميل يستطيع تغييره.
 * v2209 (stf_843): بعد الدخول يُحفظ مع الحساب أيضًا، فيتبع صاحبه على أي جهاز. o: صاحب الرمز القادم من حسابه، فلا يُستعمل لحساب آخر على الجهاز نفسه. */
(function () {
  var K = 'tera.ref';
  function get() { try { var x = JSON.parse(localStorage.getItem(K) || 'null'); if (!x || !/^[A-Z0-9-]{3,20}$/.test(x.c) || !/^(mkt|emp)$/.test(x.k)) return null; if (Date.now() > x.till) { localStorage.removeItem(K); return null; } return { code: x.c, kind: x.k }; } catch (e) { return null; } }
  function put(x) { try { if (x) localStorage.setItem(K, JSON.stringify(x)); else localStorage.removeItem(K); } catch (e) { void e; } }
  function raw() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  /* call(الرمز أو null) ينادي my_ref بجلسة العميل */
  function sync(uid, call) { var x = get() ? raw() : null; if (x && x.o && x.o !== uid) { put(null); x = null; } var send = x && x.s !== uid && !x.o;
    return Promise.resolve(call(send ? x.c : null)).then(function (j) { if (!j || !j.ok) return; var ok = j.ref && j.ref.code; if (send && ok && j.ref.code === x.c) { x.s = uid; put(x); return; } if (x && (!ok || j.ref.code !== x.c)) { put(null); x = null; } /* رمز صاحب الحساب نفسه أو رمز متوقف: لا يبقى على جهازه */ if (!x && ok) put({ c: j.ref.code, k: j.ref.kind, till: new Date(j.ref.till).getTime(), o: uid }); }).catch(function () { /* الرمز المحفوظ على الجهاز يبقى */ }); }
  window.__teraRef = { get: get, sync: sync };
  try {
    var u = new URL(location.href), c = String(u.searchParams.get('ref') || '').trim().toUpperCase(); if (!/^[A-Z0-9-]{3,20}$/.test(c) || !window.fetch) return;
    fetch('/api/ref/' + encodeURIComponent(c), { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok) localStorage.setItem(K, JSON.stringify({ c: j.code, k: j.kind, till: Date.now() + (Number(j.days) || 30) * 864e5 }));
    }).catch(function () { /* بلا اتصال: لا يُحفظ شيء */ }).then(function () { try { var v = new URL(location.href); v.searchParams.delete('ref'); history.replaceState(history.state, '', v.pathname + v.search + v.hash); } catch (e) { void e; } });
  } catch (e) { void e; }
})();
