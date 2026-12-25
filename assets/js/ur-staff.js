/* «الطلب الموحّد» — قسم مستقل معزول قيد التجربة، للمشرف العام وحده (المرجع: docs/unified/REPORT.md).
 * لا علاقة له بالطلبات ولا العروض ولا العقود ولا المالية: بياناته من /admin/api/ur/* فقط. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var U = window.__cmxKit; if (!U) return;
var el = U.el, btn = U.btn, pill = U.pill, ltr = U.ltr, num = U.num, tile = U.tile, IC = U.IC;
IC.urway = 'M12 3v18M5 5h11l3 2.500-3 2.500H5zM19 12H8l-3 2.500L8 17h11z';
var KEY = 'adm-ur', TITLE = 'الطلب الموحّد', R = el('div', { class: 'cmx syx ur', dir: 'rtl' }), ST = { tab: 'list', D: null, err: '', busy: false, ask: false, msg: '', at: 0 };
var TABS = [['list', 'الطلبات', 'list', 'navy'], ['new', 'طلب جديد', 'plus', 'green'], ['set', 'الإعدادات', 'gear', 'slate']];
function A() { return window.__teraApp; }
function sup() { try { return A().rqx.sup() === true; } catch (e) { return false; } }
function load() {
  if (ST.busy) return; ST.busy = true; ST.err = '';
  A().cmx().get('/admin/api/ur/home').then(function (j) { if (!j || !j.rows) throw new Error((j && j.message) || ''); ST.D = j; ST.at = Date.now(); }).catch(function (e) { ST.err = (e && e.message) || 'تعذّر تحميل القسم'; }).then(function () { ST.busy = false; draw(); });
}
function wipe() {
  ST.busy = true; draw();
  A().post('/admin/api/ur/wipe', {}).then(function (j) { if (!j || j.ok === false) throw new Error((j && j.message) || ''); ST.msg = 'مُسحت بيانات التجربة: الطلبات ' + num(j.requests || 0) + '، والملفات ' + num(j.files || 0); ST.D = null; }).catch(function (e) { ST.msg = (e && e.message) || 'تعذّر المسح، حاول مرة أخرى'; })
    .then(function () { ST.busy = false; ST.ask = false; load(); draw(); });
}
function kv(L) { return el('div', { class: 'ur-kv' }, L.map(function (x) { return el('div', {}, [el('small', {}, [x[0]]), el('b', {}, [x[1]])]); })); }
function head(g, tone, t, s) { return el('header', { class: 'ur-ch' }, [tile(g, tone, 42, true), el('div', {}, [el('b', {}, [t]), s ? el('small', {}, [s]) : null])]); }
function acct() { var a = ST.D.account || {}; return el('section', { class: 'cmx-card' }, [head('user', 'sky', 'حساب التجربة', 'لا يُرسل أي شيء لغيره'), kv([['الاسم', a.full_name || '—'], ['الجوال', ltr(a.phone || '—')], ['البريد', ltr(a.email || '—')]])]); }
var BODY = {
  list: function () { return [el('section', { class: 'cmx-card ur-no' }, [tile('urway', 'violet', 64, true), el('b', {}, ['لا طلبات بعد']), el('small', {}, ['يظهر هنا كل طلب من أول رسالة حتى إغلاقه'])])]; },
  new: function () { return [acct(), el('section', { class: 'cmx-card ur-no' }, [tile('clock', 'saffron', 54, true), el('b', {}, ['الإرسال غير مفعّل الآن']), el('small', {}, ['يُفتح مع مرحلة العرض المبدئي'])])]; },
  set: function () { var n = ST.D.rows.length;
    return [acct(), el('section', { class: 'cmx-card' }, [head('trash', 'red', 'بيانات التجربة', 'تخص هذا القسم وحده'), kv([['الطلبات', num(n)], ['الملفات', num(ST.D.files || 0)]]),
      ST.msg ? el('p', { class: 'ur-msg', role: 'status' }, [ST.msg]) : null,
      ST.ask ? el('div', { class: 'ur-ask' }, [el('b', {}, ['تُحذف كل طلبات التجربة وملفاتها، ولا يمكن استرجاعها.']), el('div', { class: 'ur-row' }, [btn(ST.busy ? 'جارٍ المسح…' : 'نعم، امسحها', { cls: 'pri', disabled: ST.busy, on: wipe }), btn('إلغاء', { disabled: ST.busy, on: function () { ST.ask = false; draw(); } })])])
        : el('div', { class: 'ur-row' }, [btn('مسح بيانات التجربة', { ic: 'trash', disabled: !n && !ST.D.files, on: function () { ST.ask = true; ST.msg = ''; draw(); } })])])]; }
};
function draw() {
  var top = [el('section', { class: 'ur-top' }, [tile('urway', 'violet', 56, true), el('div', { class: 'ur-tt' }, [el('h1', {}, [TITLE]), el('small', {}, ['تجربة معزولة عن العمل والمالية'])]), pill('تجريبي', 'violet')]),
    el('div', { class: 'cmx-tabs is-3', role: 'tablist', 'aria-label': TITLE }, TABS.map(function (t) { var on = ST.tab === t[0]; return el('button', { type: 'button', role: 'tab', class: 'cmx-tab' + (on ? ' is-on' : ''), 'aria-selected': on ? 'true' : 'false', 'data-live-ok': '', onclick: function () { ST.tab = t[0]; ST.ask = false; ST.msg = ''; draw(); } }, [tile(t[2], t[3], 34), el('span', {}, [t[1]])]); }))];
  var b = ST.err ? [el('section', { class: 'cmx-card ur-no' }, [tile('alert', 'red', 54), el('b', {}, [ST.err]), btn('إعادة المحاولة', { ic: 'refresh', on: function () { load(); draw(); } })])]
    : !ST.D ? [el('div', { class: 'syx-sk', role: 'status', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i')])] : BODY[ST.tab]();
  R.replaceChildren.apply(R, top.concat(b));
}
function run() {
  if (!sup()) return el('div', { class: 'cmx syx ur', dir: 'rtl' }, [el('section', { class: 'cmx-card ur-no' }, [tile('lock', 'slate', 54), el('b', {}, ['هذا القسم غير متاح'])])]);
  if (!ST.err && (!ST.D || Date.now() - ST.at > 20000)) load(); draw(); return R;
}
function reg() { var a = A(); if (!a || typeof a.page !== 'function' || typeof a.cmx !== 'function') return false; a.page(KEY, TITLE, ['signpost', 'violet'], run, ''); return true; }
(function f(n) { if (!reg() && n < 200) setTimeout(function () { f(n + 1); }, 100); })(0);
})();
