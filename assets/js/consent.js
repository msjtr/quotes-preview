/* consent.js — ملفات الارتباط: موافقة الزائر واختياره (الضرورية · التفضيلات · الإشعارات).
 * الاختيار يعمل فعلًا: رفض الإشعارات يمنع تحميل خدمة الإشعارات (tera-push.js)، ورفض التفضيلات يمنع حفظ شكل العرض ويمسح المحفوظ منه.
 * لا تظهر لموظف داخل لوحته ولا داخل إطار. إعادة الفتح: TeraConsent.open() أو الرابط #cookies */
(function () {
'use strict';
var K = 'tera.consent.v1', PREF = ['tera-preview-dark', 'tera-es-coach', 'tera.eqs.view', 'tera.egh.view'], box = null, L = [['need', 'ضرورية', 'الدخول والحماية وتشغيل المنصة'], ['pref', 'التفضيلات', 'شكل العرض واختياراتك'], ['push', 'الإشعارات', 'تنبيهات الجوال والمتصفح']];
function get() { try { var v = JSON.parse(localStorage.getItem(K) || 'null'); return v && typeof v === 'object' && v.at && Date.now() - v.at < 31536e6 ? v : null; } catch (e) { return null; } }
function wipe() { PREF.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { void e; } }); }
function put(p, n) { var v = { pref: !!p, push: !!n, at: Date.now() }; try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { void e; } if (!v.pref) wipe(); close(); window.dispatchEvent(new CustomEvent('tera:consent', { detail: v })); }
try { var S0 = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.localStorage && PREF.indexOf(k) >= 0) { var c = get(); if (c && c.pref === false) return; } return S0.call(this, k, v); }; } catch (e) { void e; }
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), a[x]); else if (a[x] != null) n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function close() { if (box) { box.remove(); box = null; } }
function open(det) {
  close(); var c = get() || { pref: true, push: true }, sw = {};
  var rows = el('div', { class: 'tck-r', id: 'tck-r' }, L.map(function (x) { var i = x[0] === 'need' ? null : sw[x[0]] = el('input', { type: 'checkbox', role: 'switch' }); if (i) i.checked = c[x[0]] !== false; return el('label', {}, [el('span', {}, [el('b', {}, [x[1]]), el('small', {}, [x[2]])]), i || el('em', {}, ['تعمل دائمًا'])]); }));
  rows.hidden = !det;
  var more = el('button', { type: 'button', class: 'tck-x', 'aria-expanded': String(!!det), 'aria-controls': 'tck-r', onclick: function () { if (rows.hidden) { rows.hidden = false; more.setAttribute('aria-expanded', 'true'); more.textContent = 'حفظ اختياري'; sw.pref.focus(); } else put(sw.pref.checked, sw.push.checked); } }, [det ? 'حفظ اختياري' : 'تخصيص']);
  box = el('section', { class: 'tck', dir: 'rtl', role: 'region', 'aria-label': 'ملفات الارتباط' }, [el('div', { class: 'tck-h' }, [el('span', { class: 'tck-g', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]), el('b', {}, ['ملفات الارتباط'])]), el('p', {}, ['نستخدمها لحماية حسابك وتشغيل المنصة. اختر ما يناسبك. ', el('a', { href: '/policies/privacy' }, ['سياسة الخصوصية'])]), rows, el('div', { class: 'tck-b' }, [el('button', { type: 'button', class: 'is-p', onclick: function () { put(true, true); } }, ['موافق']), el('button', { type: 'button', onclick: function () { put(false, false); } }, ['الضروري فقط'])]), more]);
  document.body.appendChild(box);
}
window.TeraConsent = { get: get, grant: function (k) { var c = get(); if (c && c[k] === false) { c[k] = true; put(c.pref, c.push); } }, open: function () { open(true); }, allows: function (k) { var c = get(); return !c || c[k] !== false; } };
function start() { if (window.top !== window.self) return; var c = get(); if (c && !c.pref) wipe(); if (location.hash === '#cookies') return open(true); if (!c && !/^\/(portal|staff)(\/|$)/.test(location.pathname)) /* صفحة الدخول لا يغطيها شيء */ setTimeout(function () { fetch('/api/public-config', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) { if (j && j.cookies === false) return; if (!box && !get()) open(false); }); }, 2600); /* stf_831: تُوقف من مركز الأمان */ }
window.addEventListener('hashchange', function () { if (location.hash === '#cookies') open(true); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
