/* consent.js — نافذة ملفات الارتباط: موافقة أو رفض فقط (stf_832). النص والأزرار والمكان واللون والتوقيت من «مركز الأمان ← الإعدادات ← ملفات الارتباط».
 * الرفض يعمل فعلًا: يمنع تحميل خدمة الإشعارات (tera-push.js) وحفظ شكل العرض. لا تظهر لموظف داخل لوحته ولا داخل إطار.
 * إعادة الفتح: TeraConsent.open() أو الرابط #cookies. المحاكاة: ?ckpv=1 داخل مركز الأمان وحده، وتستقبل الإعدادات برسالة ولا تحفظ شيئًا. */
(function () {
'use strict';
var K = 'tera.consent.v1', PREF = ['tera-preview-dark', 'tera-es-coach', 'tera.eqs.view', 'tera.egh.view'], box = null, tm = null;
var PV = window.top !== window.self && /[?&]ckpv=1/.test(location.search);
var C = { on: true, client: true, title: 'ملفات الارتباط', text: 'نستخدمها لحماية حسابك وتشغيل المنصة وتحسين تجربتك.', yes: 'موافق', no: 'رفض', link: true, icon: true, pos: 'corner', theme: 'light', anim: 'up', dim: false, delay_s: 3, days: 365, ver: 1 };
function get() { try { var v = JSON.parse(localStorage.getItem(K) || 'null'); return v && typeof v === 'object' && v.at && Date.now() - v.at < Math.max(1, Number(C.days) || 365) * 864e5 && (v.ver || 1) >= (C.ver || 1) ? v : null; } catch (e) { return null; } }
function wipe() { PREF.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { void e; } }); }
function put(p, n) { var v = { pref: !!p, push: !!n, ver: C.ver || 1, at: Date.now() }; try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { void e; } if (!v.pref) wipe(); close(); window.dispatchEvent(new CustomEvent('tera:consent', { detail: v })); }
if (!PV) try { var S0 = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.localStorage && PREF.indexOf(k) >= 0) { var c = get(); if (c && c.pref === false) return; } return S0.call(this, k, v); }; } catch (e) { void e; }
function el(t, a, k) { var n = document.createElement(t); Object.keys(a || {}).forEach(function (x) { if (x.slice(0, 2) === 'on') n.addEventListener(x.slice(2), a[x]); else if (a[x] != null) n.setAttribute(x, a[x]); }); (k || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return n; }
function close() { if (box) { box.remove(); box = null; } }
function answer(yes) { if (PV) { close(); return say({ ckpv: 'answer', yes: yes }); } put(yes, yes); }
function open() {
  close(); var cl = function (v, L) { return L.indexOf(v) >= 0 ? v : L[0]; };
  var card = el('section', { class: 'tck is-' + cl(C.pos, ['corner', 'center', 'bar', 'top']) + ' th-' + cl(C.theme, ['light', 'navy', 'teal']) + ' an-' + cl(C.anim, ['up', 'fade', 'none']), dir: 'rtl', role: 'region', 'aria-label': C.title }, [
    el('div', { class: 'tck-m' }, [C.icon !== false ? el('span', { class: 'tck-g', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]) : null, el('div', {}, [el('b', {}, [C.title]), el('p', {}, [C.text, C.link !== false ? ' ' : null, C.link !== false ? el('a', { href: '/policies/privacy', onclick: PV ? function (e) { e.preventDefault(); } : null }, ['سياسة الخصوصية']) : null])])]),
    el('div', { class: 'tck-b' }, [el('button', { type: 'button', class: 'is-p', onclick: function () { answer(true); } }, [C.yes]), el('button', { type: 'button', onclick: function () { answer(false); } }, [C.no])])]);
  box = el('div', { class: 'tck-w' + (C.dim ? ' is-dim' : '') }, [card]); document.body.appendChild(box);
}
window.TeraConsent = { get: get, grant: function (k) { var c = get(); if (c && c[k] === false) { c[k] = true; put(c.pref, c.push); } }, open: open, allows: function (k) { var c = get(); return !c || c[k] !== false; } };
function say(o) { try { window.parent.postMessage(o, location.origin); } catch (e) { void e; } }
function sim() { window.addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== window.parent || !e.data || !e.data.ck) return; C = Object.assign({}, C, e.data.ck); clearTimeout(tm); if (C.on === false) return close(); if (e.data.play) { close(); tm = setTimeout(open, (Number(C.delay_s) || 0) * 1000); } else open(); }); say({ ckpv: 'ready' }); }
function start() {
  if (PV) return sim(); if (window.top !== window.self) return;
  var staff = /^\/(portal|staff)(\/|$)/.test(location.pathname); /* صفحة الدخول ولوحة الموظفين لا يغطيهما شيء */
  if (location.hash === '#cookies') open(); if (staff) return;
  fetch('/api/public-config', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.ck) C = Object.assign({}, C, j.ck); var c = get(); if (c && !c.pref) wipe(); if (box) return open();
    if (c || C.on === false || (C.client === false && /^\/clients(\/|$)/.test(location.pathname))) return;
    setTimeout(function () { if (!box && !get()) open(); }, Math.max(0, Number(C.delay_s) || 0) * 1000);
  }).catch(function () { /* تعذّر القراءة: لا تظهر الآن وتظهر في الزيارة التالية */ });
}
window.addEventListener('hashchange', function () { if (location.hash === '#cookies') open(); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
