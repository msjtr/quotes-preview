/* rate-gate.js (stf_827) — رابط التقييم: التحقق البشري يكتمل وحده ثم يُرسل التقييم الذي اختاره العميل */
(function () {
'use strict';
var f = document.querySelector('form.pick'); if (!f || !window.TeraGate) return; var busy = false;
function hid(n, v) { var i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.appendChild(i); }
function run(n) { if (busy) return; busy = true; TeraGate.ask('rate').then(function (g) { if (!g) { busy = false; return; } hid('n', n); hid('_g', g); f.submit(); }); }
f.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[name=n]'); if (!b) return; e.preventDefault(); run(b.value); });
var a = Number(f.getAttribute('data-rg')); if (a >= 1 && a <= 5) run(a);
})();
