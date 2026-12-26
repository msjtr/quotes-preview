/* «الطلب الموحّد» داخل حساب العميل (docs/unified/REPORT.md): الطلب الذي يفتحه الرابط هو نفسه هنا، بحالته وما هو مطلوب منه.
 * يظهر في «طلبات خدماتي» و«تحقق من أهليتك مع شركائنا». أثناء التجربة: لحساب التجربة وحده (الخادم يرد on:false لغيره فلا يُرسم شيء).
 * حين يُفتح للعملاء: يحل محل نموذج الأهلية السابق في صفحته، إلا لمن عليه طلب سابق لم ينتهِ. وبعد التوقيع يظهر الطلب مع بقية طلباته وعقوده. */
(function () {
'use strict';
var AT = ['reqs', 'cl-partners'], LV = false, BS = false, D = null, on = null, at = 0, bz = '', er = '';
var ST = { msg: ['أكمل بياناتك', 'c', 'إكمال الطلب'], sent: ['وصلنا طلبك، ونستلمه قريبًا', 's'], got: ['نجهّز عرض السعر', 's'], offer: ['عرضك المبدئي جاهز', 'c', 'عرض السعر والرد عليه'], ok: ['أكمل التحقق من الأهلية', 'c', 'إكمال المستندات'], chk: ['مستنداتك قيد المراجعة', 's'], fix: ['مطلوب منك مستندات', 'c', 'إرفاق المستندات'], prep: ['أنت مؤهَّل، ونجهّز عرضك النهائي', 's'], fin: ['عرضك النهائي جاهز', 'c', 'عرض السعر والرد عليه'], inv: ['العقد بانتظار توقيعك', 'c', 'مراجعة العقد وتوقيعه'], exec: ['استلمنا توقيعك، ويجري التنفيذ', 's'], done: ['اكتمل طلبك', 'd'], no: ['نعتذر، لم تتحقق الأهلية', 'x'], dcl: ['اعتذرت عن العرض', 'x'] };
var STAGE = { msg: 0, sent: 0, got: 0, offer: 0, dcl: 0, ok: 1, chk: 1, fix: 1, no: 1, prep: 2, fin: 2, inv: 3, exec: 3, done: 5 }, NM = ['العرض المبدئي', 'التحقق', 'العرض النهائي', 'العقد', 'مكتمل'], END = ['exec', 'done', 'no', 'dcl'];
function el(t, c, kids, a) { var n = document.createElement(t); if (c) n.className = c; Object.keys(a || {}).forEach(function (k) { if (k === 'on') n.addEventListener('click', a[k]); else if (a[k] != null && a[k] !== false) n.setAttribute(k, a[k] === true ? '' : a[k]); }); (kids || []).forEach(function (x) { if (x != null) n.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); return n; }
function A() { return window.__teraApp; }
function page() { try { var a = A(); return a && !window.__cpvUid ? a.at() : ''; } catch (e) { return ''; } }
function call(u, b) { return Promise.resolve(A().token()).then(function (t) { if (!t) throw new Error('no'); return fetch('/api/ur/' + u, { method: b ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); }).then(function (r) { return r.json(); }); }
function load() { if (at && Date.now() - at < 15000) return; at = Date.now(); call('mine').then(function (j) { on = !!(j && j.ok && j.on); D = on ? j.rows : null; LV = !!(j && j.live); BS = !!(j && j.busy); put(true); }, function () { on = on || false; }); }
function open(id) { if (bz) return; bz = id || 'new'; er = ''; put(true); call('mine/open', id ? { id: id } : {}).then(function (j) { if (!j || !j.ok || !j.t) throw new Error((j && j.message) || ''); try { localStorage.setItem('ur.g.' + j.t.slice(0, 16), JSON.stringify({ g: j.grant, at: Date.now() })); } catch (e) { void e; } location.href = '/ur/?t=' + j.t + (id ? '&go=1' : ''); }).catch(function (e) { bz = ''; er = e.message || 'تعذّر فتح طلبك. حاول مرة أخرى.'; put(true); }); }
function n2(x) { return Number(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function day(d) { return new Date(d).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric' }); }
function card(r) {
  var s = ST[r.state], g = STAGE[r.state], amt = r.total || r.want, t = r.over ? 'انتهت مدة العرض. اطلب من الفريق تجديده' : s[0];
  return el('article', 'uc-c is-' + s[1], [el('div', 'uc-h', [el('div', '', [el('small', '', ['طلب رقم ', el('bdi', '', [r.no], { dir: 'ltr' })]), el('b', '', [t]), r.need.length ? el('span', '', [r.need.join('، ')]) : null]), amt ? el('div', 'uc-m', [el('small', '', [r.total ? 'الإجمالي' : 'قيمة الطلب']), el('strong', '', [n2(amt)]), el('small', '', ['ريال'])]) : null]),
    el('ol', 'uc-p', NM.map(function (n, i) { return el('li', i < g ? 'd' : i === g ? 'n' : '', [el('i'), el('span', '', [n])]); }), { 'aria-label': 'مراحل الطلب' }),
    el('div', 'uc-f', [el('small', '', [day(r.at)]), el('button', 'uc-b' + (s[2] ? ' is-p' : ''), [bz === r.id ? 'جارٍ الفتح…' : s[2] && !r.over ? s[2] : 'عرض الطلب'], { type: 'button', 'data-live-ok': true, disabled: !!bz, on: function () { open(r.id); } })])]);
}
function box(p) {
  var act = D.filter(function (r) { return END.indexOf(r.state) < 0; }), old = D.filter(function (r) { return END.indexOf(r.state) >= 0; }), L = p === 'reqs' ? act.concat(old) : act;
  if (p === 'reqs' && !L.length) return null; if (LV && BS && !act.length) return null; /* عليه طلب سابق لم ينتهِ: يكمله من صفحته كما هي */
  return el('section', 'uc', [el('header', 'uc-t', [el('h2', '', [p === 'reqs' ? 'طلباتك' : act.length ? 'لديك طلب قائم، أكمله من هنا' : 'قدّم طلبك في خطوات سهلة']), LV ? '' : el('span', '', ['تجربة'])]), act.length || p === 'reqs' ? null : el('p', '', ['بياناتك جاهزة من ملفك، تراجعها وترسلها.'])].concat(L.map(card), act.length || p === 'reqs' ? [] : [el('button', 'uc-b is-p', [bz ? 'جارٍ الفتح…' : 'بدء الطلب'], { type: 'button', 'data-live-ok': true, disabled: !!bz, on: function () { open(''); } })], er ? [el('p', 'uc-e', [er], { role: 'alert' })] : []));
}
function put(f) {
  var p = page(), h = document.getElementById('uc-h'), R = document.getElementById('pv-root'); if (R) R.classList.toggle('uc-only', !!(LV && !BS && on && p === 'cl-partners')); /* التقديم من الطلب الموحّد وحده */ if (!R || AT.indexOf(p) < 0 || !on) { if (h) h.remove(); return; }
  if (h && h.parentNode === R && h.dataset.p === p && R.firstChild === h && !f) return; if (h) h.remove(); var b = box(p); if (!b) return; h = el('div', '', [b], { id: 'uc-h', dir: 'rtl' }); h.dataset.p = p; R.insertBefore(h, R.firstChild);
}
/* لا نداء للخادم إلا عند فتح إحدى الصفحتين، ومن لا يخصه لا يُسأل عنه ثانية */
setInterval(function () { if (document.hidden) return; if (AT.indexOf(page()) < 0) return put(); if (on !== false && Date.now() - at > 30000) load(); put(); }, 400);
window.addEventListener('pageshow', function (e) { if (e.persisted) { bz = ''; at = 0; } });
})();
