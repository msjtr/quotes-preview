/* البحث العام في المنصة الجديدة للموظفين (Ctrl K وحقل البحث في الرأس): صفحات القائمة المتاحة لصاحبها، وكل إعداد في مكانه الوحيد.
 * كان البحث يعرض صفحات العميل ومنتجات المتجر داخل منصة الموظف. المصدر: __tqnIndex (staff-next.js) و__sysIndex (sys-staff.js) — لا قائمة ثانية هنا. */
(function () {
'use strict';
if (!/^\/staff\/next(\/|$)/.test(location.pathname)) return;
var BOX = null, FROM = null;
function mk(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
function norm(s) { return String(s || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().trim(); }
function all() { var L = []; try { L = window.__tqnIndex ? window.__tqnIndex() : []; } catch (e) { L = []; } var has = {}; L.forEach(function (x) { has[x.k] = 1; });
  try { (window.__sysIndex ? window.__sysIndex(function (k) { return !!has[k]; }) : []).forEach(function (x) { L.push(x); }); } catch (e) { void e; } return L; }
function hit(L, q) { var W = norm(q).split(/\s+/).filter(Boolean); if (!W.length) return L.filter(function (x) { return !x.set; });
  return L.map(function (x) { var t = norm(x.t), a = norm(x.t + ' ' + x.at + ' ' + (x.w || '')); if (!W.every(function (w) { return a.indexOf(w) >= 0; })) return null; return [t.indexOf(W[0]) === 0 ? 0 : W.every(function (w) { return t.indexOf(w) >= 0; }) ? 1 : 2, x]; }).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; }).map(function (r) { return r[1]; }); }
function close(back) { if (!BOX) return; BOX.remove(); BOX = null; document.documentElement.classList.remove('fnd-on'); if (back && FROM && FROM.focus) FROM.focus(); }
function open() {
  if (BOX) return; FROM = document.activeElement; var L = all(), at = 0, R = [];
  BOX = mk('div', 'fnd'); BOX.dir = 'rtl'; var p = mk('div', 'fnd-p'), h = mk('div', 'fnd-h'), i = mk('input', 'fnd-i'), x = mk('button', 'fnd-x', 'إغلاق'), l = mk('div', 'fnd-l');
  p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'البحث'); i.type = 'search'; i.placeholder = 'ابحث عن قسم أو إعداد'; i.setAttribute('aria-label', 'ابحث عن قسم أو إعداد'); i.setAttribute('autocomplete', 'off'); x.type = 'button'; x.setAttribute('data-live-ok', '');
  h.appendChild(i); h.appendChild(x); p.appendChild(h); p.appendChild(l); BOX.appendChild(p); (document.querySelector('#pv-host .t2') || document.body).appendChild(BOX); document.documentElement.classList.add('fnd-on');
  var mark = function () { R.forEach(function (b, n) { b.classList.toggle('is-on', n === at); }); if (R[at] && R[at].scrollIntoView) R[at].scrollIntoView({ block: 'nearest' }); };
  var fill = function () { l.replaceChildren(); at = 0; R = hit(L, i.value).slice(0, 60).map(function (r) { var b = mk('button', 'fnd-r'); b.type = 'button'; b.setAttribute('data-live-ok', ''); var g = mk('span', 'fnd-g'); g.innerHTML = r.ic || ''; /* بلاطة من المنصة نفسها */ var s = mk('span', 'fnd-t'); s.appendChild(mk('b', '', r.t)); if (r.at) s.appendChild(mk('small', '', r.at)); b.appendChild(g); b.appendChild(s); b.addEventListener('click', function () { close(false); r.go(); }); l.appendChild(b); return b; });
    if (!R.length) l.appendChild(mk('p', 'fnd-n', 'لا نتيجة بهذا الاسم')); if (i.value.trim()) mark(); };
  i.addEventListener('input', fill); x.addEventListener('click', function () { close(true); }); BOX.addEventListener('click', function (e) { if (e.target === BOX) close(true); });
  BOX.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!R.length) return; e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + R.length) % R.length; mark(); } else if (e.key === 'Enter' && e.target === i && R[at]) { e.preventDefault(); R[at].click(); }
    else if (e.key === 'Tab') { var F = [i, x].concat(R), n = F.indexOf(document.activeElement); if (e.shiftKey && n <= 0) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && n === F.length - 1) { e.preventDefault(); i.focus(); } } });
  fill(); i.focus();
}
document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK')) { e.preventDefault(); e.stopImmediatePropagation(); if (BOX) close(true); else open(); } }, true);
document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('.t2-hcmd'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); open(); }, true);
})();
