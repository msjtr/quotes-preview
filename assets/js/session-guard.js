/* session-guard.js — حارس الجلسة في واجهات المنصة الجديدة (الموظفين والعملاء) على النطاقات الحية فقط.
 * يشغّل مُجمِّع الجلسة وتحديد الموقع (assets/js/session-location.js — v483، منقول من الأرشيف): النبضات، الخمول، إعلان المغادرة، الموقع.
 * ويعرض قرارات سياسة الجلسة في الخادم (sessionpolicy.js) بوضوح:
 *   • الموقع متوقف ← طبقة تحجب الصفحة مع زر التشغيل والتحديد اليدوي، وعدّاد قبل الإنهاء.
 *   • إنهاء الجلسة (خمول · انقطاع · دخول من جهاز آخر · VPN/بروكسي/Tor · Private Relay · الموقع) ← رسالة بالسبب ثم شاشة الدخول.
 * في العيّنة (GitHub Pages) لا يعمل إطلاقًا. لا يقرأ ولا يرسل أي سر سوى رمز الجلسة الذي تستعمله الواجهة نفسها. */
(function () {
  'use strict';
  var HOSTS = ['staging.tera-services.com.sa', 'quotes.tera-services.com.sa'];
  if (HOSTS.indexOf(location.hostname) < 0 || (window.top !== window.self && /[?&]ckpv=1/.test(location.search))) return; /* stf_832: محاكاة مركز الأمان لا تحرّك الجلسة */
  var SESSION_KEY = 'tera.admin.session';
  /* v584: الصفحة الرئيسية عامة — انتهاء الجلسة فيها يمسحها بهدوء دون حجب ولا تحويل إلى بوابة الدخول، ولا يُطلب فيها تحديد الموقع */
  var PUBLIC = !!(window.__TERA && window.__TERA.section === 'home');
  function token() { try { var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); return s && s.access_token ? s.access_token : ''; } catch (e) { return ''; } }
  var TOK0 = (function () { try { return token(); } catch (e) { return ''; } })();

  var PICK_UNTIL = 0; /* v800 */ var ended = false, locEl = null, endEl = null, lastCode = null, lastMsg = null;
  var CSS = 'position:fixed;inset:0;z-index:2148482000;background:rgba(7,18,38,.72);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.8 "IBM Plex Sans Arabic",sans-serif';
  var CARD = 'background:#fff;color:#0b1f3a;border-radius:16px;max-width:420px;width:100%;padding:20px;box-shadow:0 18px 48px rgba(0,0,0,.35);text-align:right';
  var BTN = 'display:block;width:100%;margin-top:10px;padding:10px 12px;border-radius:10px;border:0;font:700 14px "IBM Plex Sans Arabic",sans-serif;cursor:pointer';
  var TITLES = { idle: 'انتهت الجلسة لعدم النشاط', silent: 'انقطع الاتصال', superseded: 'تم الدخول من جهاز آخر', vpn: 'اتصال غير مسموح', hosting: 'اتصال غير مسموح', relay: 'أوقف iCloud Private Relay', location: 'تحديد الموقع متوقف', stolen: 'أُنهيت الجلسة لحمايتك' };

  function card(title, text, buttons) {
    var w = document.createElement('div'); w.setAttribute('dir', 'rtl'); w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-modal', 'true'); w.style.cssText = CSS;
    var c = document.createElement('div'); c.style.cssText = CARD;
    var h = document.createElement('b'); h.textContent = title; h.style.cssText = 'display:block;font-size:17px;margin-bottom:6px';
    var p = document.createElement('div'); p.className = 'sg-text'; p.textContent = text;
    c.appendChild(h); c.appendChild(p);
    buttons.forEach(function (b) { var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.style.cssText = BTN + (b[2] ? ';background:#0f766e;color:#fff' : ';background:#eef2f7;color:#0b1f3a'); x.addEventListener('click', b[1]); c.appendChild(x); });
    w.appendChild(c); return w;
  }
  function obBack() { try { var m = JSON.parse(localStorage.getItem('tera.ob') || 'null'); if (!m || !/^[0-9a-f]{64}$/.test(String(m.t || ''))) return false; var sid = ''; try { sid = JSON.parse(atob(String(token() || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).session_id || ''; } catch (e2) { sid = ''; } if (m.sid && sid && m.sid !== sid) { localStorage.removeItem('tera.ob'); return false; } localStorage.removeItem('tera.ob'); if (m.prev) localStorage.setItem(SESSION_KEY, m.prev); else localStorage.removeItem(SESSION_KEY); if (m.role) localStorage.setItem('tera-preview-role', m.role); location.replace('/crq/?k=elig&t=' + m.t); return true; } catch (e) { return false; } } /* stf_439: جلسة رابط «استكمال الطلب» تعود إلى صفحة الرابط لا إلى الدخول */
  function goLogin() { if (obBack()) return; try { localStorage.removeItem(SESSION_KEY); } catch (e) { void e; } location.replace('/portal/'); }
  function showEnded(code, msg) { if (!ended && !PUBLIC && obBack()) { ended = true; return; } if (!ended && !PUBLIC && (code === 'silent' || code === 'idle' || code === 'location')) { ended = true; var tk = token(); if (tk && tk !== TOK0) { location.reload(); return; } try { localStorage.removeItem(SESSION_KEY); } catch (e) { void e; } location.replace('/portal/?ended=' + code); return; } /* v800: الجلسة المنتهية تُغلق تلقائيًا بلا حجب */
    if (ended) return; ended = true;
    if (PUBLIC) { if (locEl && locEl.parentNode) locEl.parentNode.removeChild(locEl); locEl = null; try { if (token() === TOK0) localStorage.removeItem(SESSION_KEY); } catch (e) { void e; } return; } /* لا يُمسح رمز أحدث من دخول جديد في تبويب آخر */
    if (locEl && locEl.parentNode) locEl.parentNode.removeChild(locEl);
    endEl = card(TITLES[code] || 'انتهت الجلسة', msg || 'انتهت جلستك. سجّل الدخول من جديد.', [['تسجيل الدخول', goLogin, true]]);
    (document.body || document.documentElement).appendChild(endEl);
  }
  function showLocation(left) { if (Date.now() < PICK_UNTIL && document.querySelector('.rvm-mask, .tn-wrap')) return; /* v800: لا تُغطّى نافذة تحديد الموقع */
    if (ended || PUBLIC) return;
    var t = 'تحديد الموقع شرط لاستمرار الجلسة. شغّل الموقع للمتصفح (أيقونة القفل بجانب العنوان ← الموقع ← سماح)، أو إن تعذّر جلب موقعك فحدّده بنفسك.'
      + (left > 0 ? ' ستنتهي الجلسة بعد ' + left + ' ثانية إن بقي متوقفًا.' : '');
    if (!locEl) {
      locEl = card(TITLES.location, t, [
        ['إعادة المحاولة', function () { location.reload(); }, true],
        ['حدّد موقعي بنفسي', function () { PICK_UNTIL = Date.now() + 170000; hideLocation(); try { if (window.TeraSession && window.TeraSession.locate) window.TeraSession.locate(); } catch (e) { void e; } }, false]]); /* v800: الطبقة كانت تغطي الخريطة (z 2148482000 فوق 130) فلا يستطيع العميل تحديد موقعه */
      (document.body || document.documentElement).appendChild(locEl);
    } else { var p = locEl.querySelector('.sg-text'); if (p) p.textContent = t; }
  }
  function hideLocation() { if (locEl && locEl.parentNode) locEl.parentNode.removeChild(locEl); locEl = null; }

  /* قراءة قرارات الخادم من الردود (بلا تعديل للطلبات):
   *  • مسارات الجلسة: الموقع والإنهاء.
   *  • أي طلب للمنصة (/api · /sb · /admin/api) يُرفض لأن الجلسة أُنهيت (دخول من جهاز آخر…) أو لأن الشبكة محظورة. */
  var F = window.fetch;
  function sameApi(url) { var u = String(url || ''); if (/^https?:/i.test(u) && u.indexOf(location.origin) !== 0) return false; return /\/(api|sb|admin\/api)\//.test(u); }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var p = F.apply(this, arguments);
    var sess = url.indexOf('/api/account/session/') >= 0 || url.indexOf('/api/security/session-state') >= 0;
    if (!sess && !sameApi(url)) return p;
    return p.then(function (r) {
      if (!sess && r.status !== 401 && r.status !== 403) return r;
      try {
        r.clone().json().then(function (j) {
          if (!j) return;
          if (j.error === 'network_blocked') { if (window.TeraNet) window.TeraNet.show(j.reason_code, j.message); return; }
          if (j.reason_code) { lastCode = j.reason_code; lastMsg = j.message || null; }
          if (j.error === 'session_revoked' || (sess && j.closed)) { showEnded(j.reason_code || lastCode, j.message || lastMsg); return; }
          if (!sess) return;
          if (Number(j.prev_closed) > 0) prevNote(); /* v800 */ if (j.idle_off) IDLE_MIN = Infinity; else if (Number(j.idle_minutes) > 0) IDLE_MIN = Number(j.idle_minutes);
          if (j.location_ok === false) showLocation(Number(j.location_grace_s) || 0);
          else if (j.location_ok === true) hideLocation();
        }).catch(function () {});
      } catch (e) { void e; }
      return r;
    });
  };

  /* حالة الجلسة كل 20 ثانية (وعند ظهور الصفحة أو عودة الاتصال): يعرف الجهاز القديم فورًا أن دخولًا جديدًا أنهى جلسته */
  function stateCheck() {
    if (ended || document.visibilityState !== 'visible') return;
    var t = token(); if (!t) return;
    window.fetch('/api/security/session-state', { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store' }).catch(function () {});
  }
  setInterval(stateCheck, 20000);
  document.addEventListener('visibilitychange', stateCheck);
  window.addEventListener('focus', stateCheck);
  window.addEventListener('online', stateCheck);

  /* v403: تنبيه قبل انتهاء الجلسة بالخمول بدقيقتين — عدّاد تنازلي و«تمديد الجلسة» (يُسجَّل في عمليات الحساب) أو «تسجيل الخروج».
   * المدة من الخادم (idle_minutes في نبضات الجلسة): العميل 30 دقيقة، والفريق 60 دقيقة. */
  var IDLE_MIN = 30, WARN_S = 120, lastAct = Date.now(), warnEl = null, warnT = null;
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach(function (ev) { window.addEventListener(ev, function () { if (!warnEl) lastAct = Date.now(); }, { passive: true, capture: true }); });
  function fmtS(n) { n = Math.max(0, Math.ceil(n)); return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2); }
  function hideWarn() { clearInterval(warnT); warnT = null; if (warnEl && warnEl.parentNode) warnEl.parentNode.removeChild(warnEl); warnEl = null; }
  function extend() {
    var left = IDLE_MIN * 60 - (Date.now() - lastAct) / 1000;
    lastAct = Date.now(); hideWarn();
    var t = token(); if (t) F('/api/account/session/extend', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ left_s: Math.round(left) }), cache: 'no-store' }).catch(function () {});
    try { if (window.TeraNotify && window.TeraNotify.show) window.TeraNotify.show({ force: true, kind: 'ok', icon: 'clock-countdown:teal', title: 'مُدّدت جلستك', text: 'تستمر الجلسة ' + IDLE_MIN + ' دقيقة أخرى من آخر نشاط.' }); } catch (e) { void e; }
  }
  function logout() { hideWarn(); try { if (window.TQ_APP && window.TQ_APP.logout) return window.TQ_APP.logout(function () { location.replace('/portal/'); }); } catch (e) { void e; } goLogin(); }
  function idleTick() {
    if (ended || PUBLIC || !token()) { hideWarn(); return; }
    var left = IDLE_MIN * 60 - (Date.now() - lastAct) / 1000;
    if (left > WARN_S) { if (warnEl) hideWarn(); return; }
    if (warnEl) return;
    warnEl = card('جلستك على وشك الانتهاء', '', [['تمديد الجلسة', extend, true], ['تسجيل الخروج', logout, false]]);
    var p = warnEl.querySelector('.sg-text');
    var paint = function () { var l = IDLE_MIN * 60 - (Date.now() - lastAct) / 1000; if (p) p.textContent = 'لم نرصد نشاطًا منذ مدة. ستنتهي جلستك تلقائيًا لحمايتك خلال ' + fmtS(l) + ' دقيقة. اختر «تمديد الجلسة» للمتابعة.'; if (l <= 0) hideWarn(); };
    paint(); warnT = setInterval(paint, 1000);
    (document.body || document.documentElement).appendChild(warnEl);
  }
  setInterval(idleTick, 5000);

  /* المُجمِّع القائم يستدعي هذا عند انتهاء الجلسة */
  window.TeraAuth = window.TeraAuth || {};
  if (typeof window.TeraAuth.expired !== 'function') window.TeraAuth.expired = function () { showEnded(lastCode, lastMsg); };

  /* v483: تحميل مُجمِّع الجلسة وتحديد الموقع من المستودع الجديد مرة واحدة بعد وجود جلسة (بدل /admin/session-geo.js) */
  /* v800: رسائل الجلسة الهادئة — إشعار موحّد بدل الحجب: «أُنهيت جلستك السابقة» عند فتح جلسة جديدة،
 * و«انتهت جلستك السابقة تلقائيًا» في صفحة الدخول بعد إغلاق جلسة عالقة (انقطاع · خمول · موقع). */
var NOTE_DONE = false;
function tnShow(o, tries) { try { if (window.TeraNotify && window.TeraNotify.show) { window.TeraNotify.show(o); return; } } catch (e) { void e; } if ((tries || 0) < 40) setTimeout(function () { tnShow(o, (tries || 0) + 1); }, 500); }
function prevNote() { if (NOTE_DONE) return; NOTE_DONE = true; tnShow({ force: true, kind: 'info', icon: 'devices:teal', title: 'أُنهيت جلستك السابقة', text: 'كانت لك جلسة مفتوحة سابقًا فأُغلقت تلقائيًا، وفُتحت لك جلسة جديدة على هذا الجهاز.' }); }
(function () { try { var m = /[?&]ended=(silent|idle|location)\b/.exec(location.search); if (!m) return;
  var why = { silent: 'لانقطاع الاتصال', idle: 'لعدم النشاط', location: 'لتوقف تحديد الموقع' }[m[1]];
  tnShow({ force: true, kind: 'info', icon: 'clock-countdown:teal', title: 'انتهت جلستك السابقة', text: 'أُغلقت تلقائيًا ' + why + '. سجّل الدخول لتبدأ جلسة جديدة.' });
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])ended=[a-z]+&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) { void e; } } catch (e) { void e; } })();
var tries = 0;
  var boot = setInterval(function () {
    tries += 1;
    if (window.TeraSession) { clearInterval(boot); return; }
    if (PUBLIC) { clearInterval(boot); return; } /* v585: الصفحة الرئيسية عامة — لا يُحمَّل مُجمِّع الجلسة وتحديد الموقع فيها (كانت تفتح «حدّد موقعك على الخريطة» بجلسة قديمة فلا تعمل الخريطة) */
    if (!token()) { if (tries > 400) clearInterval(boot); return; }
    clearInterval(boot);
    var s = document.createElement('script'); s.src = '/assets/js/session-location.js?v=' + ((window.TQ_VERSION && window.TQ_VERSION.v) || '2314'); s.async = true;
    (document.head || document.documentElement).appendChild(s);
  }, 1500);
})();
