/* page-view.js — «الوصول للصفحات»: فتح صفحة الشريك أو الموظف أو المسوّق كما يراها صاحبها، للاطلاع فقط (مركز الأمان).
 * الدخول من «مركز الأمان ← الأشخاص» بسبب يُوثَّق (sec_page_log). هنا: لا يخرج من الصفحة أي طلب يكتب، والشريط العلوي يبيّن صاحب الصفحة وزر الخروج.
 * صفحتا الشريك والمسوّق تُقرآن ببيانات صاحبهما من القاعدة (sec_page_read — قائمة دوال قراءة)، وصفحة الموظف تظهر بصلاحياته الفعلية.
 * لا يعمل إلا على /staff/next/ و/clients/partner/ و/clients/marketer/ وبجلسة اطلاع مفتوحة لصاحبها نفسه. */
(function () {
'use strict';
var K = 'tera-view-v1', BACK = 'tera-view-back', P = location.pathname, SEC = /^\/clients\/partner(\/|$)/.test(P) ? 'partner' : /^\/clients\/marketer(\/|$)/.test(P) ? 'marketer' : /^\/staff\/next(\/|$)/.test(P) ? 'staff' : ''; if (!SEC) return;
function rd() { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }
function tok() { try { return (JSON.parse(localStorage.getItem('tera.admin.session') || 'null') || {}).access_token || ''; } catch (e) { return ''; } }
function sub() { try { return JSON.parse(atob(tok().split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || ''; } catch (e) { return ''; } }
var F = window.fetch.bind(window), V = rd();
function rpc(fn, body, keep) { return F(V.url + '/rest/v1/rpc/' + fn, { method: 'POST', cache: 'no-store', keepalive: !!keep, headers: { apikey: V.anon, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
function log(ev, page, detail, keep) { return rpc('sec_page_log', { p_user: V.uid, p_role: V.role, p_session: V.sess, p_event: ev, p_page: page || null, p_detail: detail || null }, keep).then(function (r) { if (r && r.ok === false && r.error === 'no_session' && ev !== 'exit') renew(); return r; }).catch(function () { return null; }); }
/* v2151: ما دمت في الصفحة تبقى فيها — إن طال السكون تُفتح زيارة جديدة بالسبب نفسه بلا إخراجك (حتى 12 ساعة) */
var rn = null; function renew() { if (rn) return rn; var a = new Uint8Array(9), s; crypto.getRandomValues(a); s = 'CP-' + [].map.call(a, function (n) { return n.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  return rn = rpc('sec_page_log', { p_user: V.uid, p_role: V.role, p_session: s, p_event: 'enter', p_reason: (V.why || 'متابعة الاطلاع').replace(/ — استئناف.*$/, '') + ' — استئناف بعد تحديث الصفحة' }).then(function (r) { rn = null; if (r && r.ok) { V.sess = s; V.t = Date.now(); try { sessionStorage.setItem(K, JSON.stringify(V)); } catch (e) { void e; } return true; } out('تعذّر متابعة الاطلاع. ادخل الصفحة من جديد من مركز الأمان.'); return false; }, function () { rn = null; return false; }); }
function clear() { try { sessionStorage.removeItem(K); } catch (e) { void e; } }
var want = V && (V.role === 'investor' ? 'partner' : V.role === 'marketer' && Array.isArray(V.reads) && V.reads.indexOf('sec_mkt_page') >= 0 ? 'marketer' : 'staff');
/* جلسة قديمة أو لموظف آخر، أو فُتحت منصة أخرى أثناءها: تُغلق ولا يبقى أثرها */
if (V && (V.by !== sub() || !(Date.now() - (V.t0 || V.t) < 432e5) || want !== SEC || !Array.isArray(V.reads))) { if (V.by === sub()) log('exit', '', 'أُغلقت صفحة الاطلاع', true); clear(); V = null; }
function goBack() { var n = 0, t = setInterval(function () { var a = window.__teraApp; if (++n > 160) return clearInterval(t); if (!a || !a.secReady || !a.secReady()) return; clearInterval(t); try { sessionStorage.removeItem(BACK); } catch (e) { void e; } a.go('other', 'cpg-access'); }, 250); }
if (!V) { try { if (SEC === 'staff' && sessionStorage.getItem(BACK)) { sessionStorage.setItem('tera-preview-nav-v1:staff', JSON.stringify({ tab: 'other', other: 'cpg-access' })); /* المنصة تستعيد آخر موضع محفوظ بعد اكتمال التحميل */ goBack(); } } catch (e) { void e; } return; }

var MSG = 'هذه صفحة ' + V.name + ' للاطلاع فقط، ولا يُنفَّذ منها أي إجراء.', busy = false, told = 0, seen = {};
var PAR = ['par_market', 'par_my_bank', 'par_my_contract', 'par_my_contracts', 'par_my_deposits', 'par_my_home', 'par_my_ledger', 'par_my_restrictions', 'par_my_schedule', 'par_my_withdrawals', 'par_wd_info', 'par_holidays', 'par_upload_mb', 'par_bank_accounts', 'par_inv_view', 'par_contract_terms', 'par_contract_sign', 'par_sign_state', 'par_ct_cancel_preview'];
var READS = {}; V.reads.forEach(function (x) { READS[x] = 1; });
function js(o, st) { return Promise.resolve(new Response(JSON.stringify(o), { status: st || 200, headers: { 'Content-Type': 'application/json' } })); }
/* ما تطلبه الصفحة وحدها يُمنع بصمت، وما يضغطه الموظف يُسجَّل ويُنبَّه عليه */
var hit = 0; ['pointerdown', 'keydown'].forEach(function (k) { document.addEventListener(k, function () { hit = Date.now(); }, true); });
function block(what) { var mine = Date.now() - hit < 4000; if (mine && !seen[what]) { seen[what] = 1; log('blocked', page(), what); } if (mine && Date.now() - told > 2500) { told = Date.now(); say(MSG); } return js({ ok: false, error: 'view_only', message: MSG }, 403); }
function say(t) { var n = document.getElementById('pgv-say'); if (!n) { n = document.createElement('div'); n.id = 'pgv-say'; n.setAttribute('role', 'status'); document.body.appendChild(n); } n.textContent = t; n.className = 'is-on'; clearTimeout(say.t); say.t = setTimeout(function () { n.className = ''; }, 4500); }
function page() { var n = document.querySelector('.tqn-nav .tqn-i.is-on'); return n ? (n.getAttribute('title') || n.textContent || '').trim().slice(0, 80) : 'الرئيسية'; }

window.fetch = function (input, init) {
  var raw = typeof input === 'string' ? input : (input && input.url) || String(input), m = String((init && init.method) || (typeof input === 'object' && input && input.method) || 'GET').toUpperCase(), u; try { u = new URL(raw, location.href); } catch (e) { return F(input, init); }
  var p = u.pathname, get = m === 'GET' || m === 'HEAD', own = u.origin === location.origin || raw.indexOf(V.url) === 0; if (!own) return get ? F(input, init) : block('إرسال إلى خدمة خارجية');
  var r = /\/rest\/v1\/rpc\/([a-z0-9_]+)$/.exec(p);
  if (r) { var fn = r[1];
    if (fn === 'set_active_role') return js({ ok: true }); if (fn === 'active_role') return js({ partner: 'investor', marketer: 'marketer' }[SEC] || 'staff'); if (fn === 'my_permissions') return js((V.keys || []).map(function (k) { return { permission_key: k }; }));
    if (/^sec_page_/.test(fn)) return F(input, init);
    if (SEC === 'partner' && /^par_/.test(fn)) { if (fn === 'par_draft_get') return js({ ok: true, draft: null }); if (PAR.indexOf(fn) < 0) return block('إجراء باسم الشريك: ' + fn); var a = {}; try { a = JSON.parse((init && init.body) || '{}'); } catch (e) { a = {}; }
      var ask = function () { return F(V.url + '/rest/v1/rpc/sec_page_read', Object.assign({}, init, { method: 'POST', body: JSON.stringify({ p_user: V.uid, p_sess: V.sess, p_fn: fn, p_args: a }) })); };
      return ask().then(function (x) { return x.clone().json().then(function (j) { return j && j.ok === false && j.error === 'no_session' ? renew().then(function (y) { return y ? ask() : x; }) : x; }, function () { return x; }); }); }
    /* المسوّق: بياناته هو من القاعدة بجلسة الاطلاع، ونص اتفاقيته بصلاحية الموظف نفسه */
    if (SEC === 'marketer' && (fn === 'my_team' || fn === 'my_mkt_notes')) return F(V.url + '/rest/v1/rpc/sec_mkt_page', Object.assign({}, init, { method: 'POST', body: JSON.stringify({ p_user: V.uid, p_sess: V.sess, p_fn: fn }) }));
    if (SEC === 'marketer' && fn === 'team_doc_text') return F(input, init);
    if (SEC !== 'staff' && !/^(test_account_ids)$/.test(fn)) return block('قراءة خارج الصفحة: ' + fn);
    return READS[fn] || get ? F(input, init) : block('حفظ: ' + fn); }
  if (/\/auth\/v1\//.test(p) || /^\/api\/account\/session\//.test(p)) return F(input, init); /* جلسة الموظف نفسه */
  if (/\/rest\/v1\/notifications$/.test(p)) return get ? js([]) : block('إشعارات');
  if (SEC !== 'staff') {
    if (get && /^\/api\/partner\/file\//.test(p)) return F('/admin' + p + u.search, init); if (p === '/api/partner/pay/cfg') return js({ ok: true, wal: false, opp: false });
    if (/^\/api\/desk/.test(p)) return js({ ok: false, message: 'مراسلاته في «مركز التواصل».' }, 403); if (/^\/(api|admin\/api)\//.test(p) && p !== '/admin/api/config' && !/^\/api\/(geo|version)/.test(p)) return get ? js({ ok: false, message: MSG }, 403) : block('طلب: ' + p); if (/\/rest\/v1\//.test(p) && !get) return block('حفظ في القاعدة'); }
  if (get || /^\/api\/geo\//.test(p)) return F(input, init);
  return block('حفظ: ' + p.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '…'));
};
/* الاستدعاءات التي لا تمر بـ fetch */
var XO = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, url) { if (!/^(GET|HEAD)$/i.test(m)) { block('رفع ملف'); throw new Error(MSG); } return XO.apply(this, arguments); };

function touch() { V.t = Date.now(); try { sessionStorage.setItem(K, JSON.stringify(V)); } catch (e) { void e; } }
function out(why) { if (busy) return; busy = true; var b = document.getElementById('pgv-bar'); if (b) b.classList.add('is-busy'); if (why) say(why);
  var end = function () { clear(); try { sessionStorage.setItem(BACK, '1'); sessionStorage.removeItem('tera-preview-nav-v1:staff'); } catch (e) { void e; } location.assign('/staff/next/'); };
  Promise.race([why ? Promise.resolve() : log('exit', page(), 'خروج من الصفحة'), new Promise(function (r) { setTimeout(r, 3000); })]).then(function () { setTimeout(end, why ? 2200 : 0); }); }
function bar() {
  if (!document.body || document.getElementById('pgv-bar')) return; var T = { investor: 'صفحة الشريك', staff: 'صفحة الموظف', marketer: 'صفحة المسوّق' }, b = document.createElement('div'); b.id = 'pgv-bar'; b.className = 'cpv-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'جلسة اطلاع'); b.setAttribute('data-live-ok', '');
  b.innerHTML = '<span class="cpv-av"></span><span class="cpv-t"><b></b><small>للاطلاع فقط</small></span><button type="button" class="cpv-btn is-exit" data-live-ok=""><span>خروج</span></button>';
  if (SEC === 'staff') b.querySelector('small').textContent = 'للاطلاع فقط · الأرقام بصلاحيتك أنت'; b.children[0].textContent = String(V.name || '؟').charAt(0); b.querySelector('b').textContent = T[V.role] + ': ' + V.name; b.lastChild.addEventListener('click', function () { out(''); }); document.body.appendChild(b); document.documentElement.classList.add('pgv-on');
}
if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar);
var last = ''; setInterval(function () { bar(); if (busy) return; var n = page(); if (n && n !== last && document.querySelector('.tqn-nav')) { last = n; log('view', n, n); touch(); } }, 1500);
/* ما تأخذه المنصة عند الإقلاع: صاحب الصفحة وأدواره وصلاحياته */
window.__pgView = { role: V.role, keys: V.keys || [], label: V.label || '', load: function (x) { x.me = Object.assign({}, V.me, { user_type: SEC !== 'staff' ? 'client' : 'staff', status: 'active' }); x.roles = [{ partner: 'investor', marketer: 'marketer' }[SEC] || 'staff']; x.rolesOk = true; return x; } };
})();
