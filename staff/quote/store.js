/* «عرض سعر» — مخزن مشترك بين نوافذ القسم (لوحة الطلبات · التحقق من الأهلية · الحاسبة).
   يحفظ كل مستند في localStorage بمفتاح tera-quote:<المسار>، ويرسل تحديثات لكل مشترك.
   واجهة مطابقة لما تستعمله الصفحات: collection(...).onSnapshot و doc(...).set / delete. */
(function () {
  var PFX = 'tera-quote:';
  var subs = [];

  function keysIn(col) {
    var out = [], p = PFX + col + '/';
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(p) === 0) out.push(k);
    }
    return out;
  }
  function snapFor(col) {
    var p = PFX + col + '/';
    var docs = keysIn(col).map(function (k) {
      var raw = localStorage.getItem(k);
      var data = raw ? JSON.parse(raw) : {};
      return { id: k.slice(p.length), data: function () { return JSON.parse(JSON.stringify(data)); } };
    });
    return { docs: docs, metadata: { fromCache: false } };
  }
  function emit() {
    subs.forEach(function (s) { s.cb(snapFor(s.col)); });
  }
  /* التحديث يصل بعد انتهاء الكود الحالي، فلا يعيد الرسم داخل الكتابة نفسها */
  function later() { setTimeout(emit, 0); }

  window.addEventListener('storage', function (e) {
    if (e.key && e.key.indexOf(PFX) === 0) emit();
  });

  window.QSTORE = {
    collection: function (col) {
      return {
        onSnapshot: function (cb) {
          subs.push({ col: col, cb: cb });
          setTimeout(function () { cb(snapFor(col)); }, 0);
        }
      };
    },
    doc: function (path) {
      var k = PFX + path;
      return {
        set: function (o) {
          localStorage.setItem(k, JSON.stringify(o));
          later();
          return Promise.resolve();
        },
        delete: function () {
          localStorage.removeItem(k);
          later();
          return Promise.resolve();
        }
      };
    }
  };
})();
