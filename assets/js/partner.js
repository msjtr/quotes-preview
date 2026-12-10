/* v1769 — منصة الشريك (clients/partner/) — الخطوة 1 من docs/partners/PLAN.md
   صفحة مستقلة بتصميم المنصة الجديدة /staff/next/، لا تحمّل platform.js ولا تغيّر شيئًا في منصة الموظف أو العميل.
   • الجلسة نفسها (tera.admin.session) والإعدادات من /admin/api/config — لا مفاتيح ولا أسرار في هذا الملف.
   • تظهر لمن يملك دور الشريك (investor في user_roles) فقط، وتضبط دور الجلسة عليه بـ set_active_role.
   • الأقسام الأربعة قيد الإعداد: لا بيانات وهمية — تُبنى في الخطوات 5–8 بعد قاعدة الشركاء. */
(function () {
  'use strict';
  var KEY = 'tera.admin.session';
  var GL = {"house":"M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z","handshake":"M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l40-40,15.08-15.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41Zm-41.87,41.86L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm-25.72,34.8a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z","wallet":"M216,64H56a8,8,0,0,1,0-16H192a8,8,0,0,0,0-16H56A24,24,0,0,0,32,56V184a24,24,0,0,0,24,24H216a16,16,0,0,0,16-16V80A16,16,0,0,0,216,64Zm-36,80a12,12,0,1,1,12-12A12,12,0,0,1,180,144Z","chart-bar":"M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1,0-16h8V136a8,8,0,0,1,8-8H72a8,8,0,0,1,8,8v64H96V88a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8V200h16V40a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8V200h8A8,8,0,0,1,232,208Z","user-circle":"M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z","shield-check":"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-34.32,69.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z","envelope-simple":"M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z","sign-out":"M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40A8,8,0,0,0,176,88v32H112a8,8,0,0,0,0,16h64v32a8,8,0,0,0,13.66,5.66l40-40A8,8,0,0,0,229.66,122.34Z","info":"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z","arrows-clockwise":"M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1-5.66-13.66L180.65,72a79.48,79.48,0,0,0-54.72-22.09h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27,96,96,0,0,1,192,60.7l18.36-18.36A8,8,0,0,1,224,48ZM186.41,183.29A80,80,0,0,1,75.35,184l18.31-18.31A8,8,0,0,0,88,152H40a8,8,0,0,0-8,8v48a8,8,0,0,0,13.66,5.66L64,195.3a95.42,95.42,0,0,0,66,26.76h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z","briefcase":"M152,112a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,112Zm80-40V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56H80V48a24,24,0,0,1,24-24h48a24,24,0,0,1,24,24v8h40A16,16,0,0,1,232,72ZM96,56h64V48a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8Zm120,57.61V72H40v41.61A184,184,0,0,0,128,136,184,184,0,0,0,216,113.61Z","user":"M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z","storefront":"M231.69,93.81,217.35,43.6A16.07,16.07,0,0,0,202,32H54A16.07,16.07,0,0,0,38.65,43.6L24.31,93.81A7.94,7.94,0,0,0,24,96v16a40,40,0,0,0,16,32v72a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V144a40,40,0,0,0,16-32V96A7.94,7.94,0,0,0,231.69,93.81ZM88,112a24,24,0,0,1-35.12,21.26,7.88,7.88,0,0,0-1.82-1.06A24,24,0,0,1,40,112v-8H88Zm64,0a24,24,0,0,1-48,0v-8h48Zm64,0a24,24,0,0,1-11.07,20.2,8.08,8.08,0,0,0-1.8,1.05A24,24,0,0,1,168,112v-8h48Z","list":"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM192,184H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-48H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Zm0-48H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Z","file-text":"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z","coins":"M184,89.57V84c0-25.08-37.83-44-88-44S8,58.92,8,84v40c0,20.89,26.25,37.49,64,42.46V172c0,25.08,37.83,44,88,44s88-18.92,88-44V132C248,111.3,222.58,94.68,184,89.57ZM56,146.87C36.41,141.4,24,132.39,24,124V109.93c8.16,5.78,19.09,10.44,32,13.57Zm80-23.37c12.91-3.13,23.84-7.79,32-13.57V124c0,8.39-12.41,17.4-32,22.87Zm-16,71.37C100.41,189.4,88,180.39,88,172v-4.17c2.63.1,5.29.17,8,.17,3.88,0,7.67-.13,11.39-.35A121.92,121.92,0,0,0,120,171.41Zm0-44.62A163,163,0,0,1,96,152a163,163,0,0,1-24-1.75V126.46A183.74,183.74,0,0,0,96,128a183.74,183.74,0,0,0,24-1.54Zm64,48a165.45,165.45,0,0,1-48,0V174.4a179.48,179.48,0,0,0,24,1.6,183.74,183.74,0,0,0,24-1.54ZM232,172c0,8.39-12.41,17.4-32,22.87V171.5c12.91-3.13,23.84-7.79,32-13.57Z","bank":"M248,208a8,8,0,0,1-8,8H16a8,8,0,0,1,0-16H240A8,8,0,0,1,248,208ZM16.3,98.18a8,8,0,0,1,3.51-9l104-64a8,8,0,0,1,8.38,0l104,64A8,8,0,0,1,232,104H208v64h16a8,8,0,0,1,0,16H32a8,8,0,0,1,0-16H48V104H24A8,8,0,0,1,16.3,98.18ZM144,160a8,8,0,0,0,16,0V112a8,8,0,0,0-16,0Zm-48,0a8,8,0,0,0,16,0V112a8,8,0,0,0-16,0Z","receipt":"M216,40H40A16,16,0,0,0,24,56V208a8,8,0,0,0,11.58,7.15L64,200.94l28.42,14.21a8,8,0,0,0,7.16,0L128,200.94l28.42,14.21a8,8,0,0,0,7.16,0L192,200.94l28.42,14.21A8,8,0,0,0,232,208V56A16,16,0,0,0,216,40ZM176,144H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Zm0-32H80a8,8,0,0,1,0-16h96a8,8,0,0,1,0,16Z","hourglass-medium":"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM184,180.36V216H72V180l48-36v24a8,8,0,0,0,16,0V144.08Zm0-104.72L178.23,80H77.33L72,76V40H184Z","check-circle":"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z","x":"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM181.66,170.34a8,8,0,0,1-11.32,11.32L128,139.31,85.66,181.66a8,8,0,0,1-11.32-11.32L116.69,128,74.34,85.66A8,8,0,0,1,85.66,74.34L128,116.69l42.34-42.35a8,8,0,0,1,11.32,11.32L139.31,128Z"};
  /* ألوان البلاطات كما في المنصة الجديدة (staff-next.js · TQC) */
  var TQC = { teal: ['#06707A', '#3FD0D3', '#0FA3A8'], violet: ['#5B3FD1', '#A18BFF', '#7559F0'], saffron: ['#B86F0A', '#FFC861', '#F0A12B'],
    blue: ['#2457C5', '#6EA0FF', '#3B74E8'], red: ['#B93A2A', '#FF8A75', '#EB5A45'], navy: ['#14245E', '#6F8BDA', '#1E3A8A'] };
  var LINE = { teal: '#0FA3A8', violet: '#7559F0', saffron: '#F0A12B', blue: '#3B74E8' };
  /* الأقسام وصفحاتها بأسمائها في بوابة الشريك الأصلية (docs/partners/PLAN.md — القسم 3) */
  var SECS = [
    { k: 'home', t: 'الرئيسية', g: 'house', c: 'teal' },
    { k: 'inv', t: 'الاستثمار', g: 'handshake', c: 'violet', step: 6, pages: ['سوق الفرص والشراكات المطروحة', 'سجل فرص الشراكة', 'سجل الشراكة الممتدة', 'سجل العقود'] },
    { k: 'wal', t: 'المحفظة', g: 'wallet', c: 'saffron', step: 7, pages: ['نظرة عامة', 'مركز الإيداعات', 'المعاملات المالية', 'الأرباح الدورية', 'طلب سحب', 'سجل السحوبات', 'كشف الحساب الموثق'] },
    { k: 'rep', t: 'التقارير', g: 'chart-bar', c: 'blue', step: 8, pages: ['لوحة التقارير', 'تقرير المحفظة', 'تقرير الاستثمارات', 'تقرير الأرباح الصافية', 'تقرير السحوبات'] }
  ];
  /* مؤشرات اللوحة بأسمائها في لوحة البوابة الأصلية */
  var KPI = [['chart-bar', 'blue', 'آخر تقييم للمحفظة'], ['handshake', 'violet', 'عدد العقود الإجمالي'], ['wallet', 'saffron', 'الرصيد المتاح']];
  var ST = { sec: 'home', me: null, roles: [], cfg: null, menu: false };
  var ROOT = document.getElementById('tqp-root');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function defs() {
    if (document.getElementById('tqp-defs')) return;
    var h = '<svg id="tqp-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>';
    Object.keys(TQC).forEach(function (c) { h += '<linearGradient id="tqpg-' + c + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + TQC[c][1] + '"/><stop offset="1" stop-color="' + TQC[c][2] + '"/></linearGradient>'; });
    document.body.insertAdjacentHTML('afterbegin', h + '</defs></svg>');
  }
  /* البلاطة ثلاثية الأبعاد — وصفة tile3c في staff-next.js نفسها */
  function tile(g, c) {
    var d = GL[g] || GL.info, C = TQC[c] ? c : 'teal';
    return '<svg class="t2-tile" viewBox="0 0 100 112" aria-hidden="true"><ellipse cx="50" cy="101" rx="38" ry="8" fill="rgba(11,37,82,.18)"/>' +
      '<rect x="10" y="17" width="80" height="80" rx="25" fill="' + TQC[C][0] + '"/><rect x="10" y="7" width="80" height="80" rx="25" fill="url(#tqpg-' + C + ')"/>' +
      '<ellipse cx="34" cy="16" rx="40" ry="18" fill="#fff" opacity=".18"/>' +
      '<rect x="11.5" y="8.5" width="77" height="77" rx="23.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' +
      '<g transform="translate(29.5,28) scale(0.171875)" fill="' + TQC[C][0] + '" opacity=".55"><path d="' + d + '"/></g>' +
      '<g transform="translate(28,25) scale(0.171875)" fill="#fff"><path d="' + d + '"/></g></svg>';
  }
  function ic(g) { return '<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + (GL[g] || GL.info) + '"/></svg>'; }

  /* ===== الجلسة ===== */
  function sess() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (err) { return null; } }
  function sub(tok) { try { var p = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(p + '==='.slice((p.length + 3) % 4))))).sub || ''; } catch (err) { return ''; } }
  function toLogin() { location.replace('/portal/?login=1'); }
  function cfg() {
    if (ST.cfg) return Promise.resolve(ST.cfg);
    return fetch('/admin/api/config', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.supabaseUrl || !j.supabaseAnonKey) throw new Error('config'); ST.cfg = j; return j; });
  }
  var REF = null;
  function token() {
    var s0 = sess(); if (!s0 || !s0.access_token) { toLogin(); return Promise.reject(new Error('auth')); }
    if (!s0.expires_at || s0.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(s0.access_token);
    if (REF) return REF;
    REF = cfg().then(function (c) {
      var cur = sess(); if (cur && cur.access_token !== s0.access_token && cur.expires_at * 1000 > Date.now() + 60000) return cur.access_token;
      return fetch(c.supabaseUrl + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s0.refresh_token }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j || !j.access_token) throw new Error('auth'); try { localStorage.setItem(KEY, JSON.stringify(j)); } catch (err) { void err; } return j.access_token; }); });
    }).then(function (t) { REF = null; return t; }, function (err) { REF = null; toLogin(); throw err; });
    return REF;
  }
  function api(path, body) {
    return Promise.all([cfg(), token()]).then(function (x) {
      var c = x[0], t = x[1];
      return fetch(c.supabaseUrl + '/rest/v1/' + path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { apikey: c.supabaseAnonKey, Authorization: 'Bearer ' + t, Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
        .then(function (r) { if (r.status === 401) { toLogin(); throw new Error('auth'); } return r.ok ? r.json() : null; });
    });
  }
  /* التبديل إلى دور آخر يملكه الحساب: يُضبط دور الجلسة ثم تُفتح منصته (والمنصة نفسها تضبط دورها عند الفتح) */
  function switchTo(role, url) {
    api('rpc/set_active_role', { p_role: role, p_user_agent: navigator.userAgent }).catch(function () { return null; }).then(function () { location.assign(url); });
  }
  /* صفحات الحساب الموجودة في منصة العميل — تُفتح فيها مباشرة (بلا نسخة ثانية) */
  function openClient(page) {
    try { localStorage.setItem('tera-preview-nav-v1:clients', JSON.stringify({ tab: 'other', other: page })); } catch (err) { void err; }
    switchTo('client', '/clients/');
  }
  function logout() {
    var s0 = sess(), t = s0 && s0.access_token;
    var done = function () { try { localStorage.removeItem(KEY); localStorage.removeItem('tera.admin.absolute_until'); } catch (err) { void err; } toLogin(); };
    if (!t) { done(); return; }
    var jobs = [];
    try { if (window.TeraSession && window.TeraSession.closeForLogout) jobs.push(window.TeraSession.closeForLogout()); else jobs.push(fetch('/api/account/session/close', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify({ kind: 'logout' }) })); } catch (err) { void err; }
    jobs.push(cfg().then(function (c) { return fetch(c.supabaseUrl + '/auth/v1/logout?scope=local', { method: 'POST', keepalive: true, headers: { apikey: c.supabaseAnonKey, Authorization: 'Bearer ' + t } }); }));
    Promise.race([Promise.all(jobs.map(function (j) { return Promise.resolve(j).catch(function () { return null; }); })), new Promise(function (r) { setTimeout(r, 3000); })]).then(done, done);
  }

  /* ===== الرسم ===== */
  function has(r) { return ST.roles.indexOf(r) >= 0; }
  function first() { return ((ST.me && ST.me.full_name) || '؟').charAt(0); }
  function shortName() { var p = String((ST.me && ST.me.full_name) || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1] : (p[0] || ''); }
  function today() { try { return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (err) { return ''; } }
  function hello() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير' : 'مساء الخير'; }
  function sec(k) { return SECS.filter(function (s) { return s.k === k; })[0] || SECS[0]; }

  function side() {
    return '<aside class="tqp-side" aria-label="قائمة منصة الشريك"><div class="tqp-brand"><img src="/assets/brand/logo-white.png?v=1769" alt="تيرا"><small>منصة الشريك</small></div>' +
      SECS.map(function (s) { return '<button type="button" class="tqp-si' + (ST.sec === s.k ? ' is-on' : '') + '" data-sec="' + s.k + '"' + (ST.sec === s.k ? ' aria-current="page"' : '') + '>' + tile(s.g, s.c) + '<span>' + s.t + '</span></button>'; }).join('') +
      '</aside>';
  }
  function bar() {
    return '<header class="tqp-bar"><img class="tqp-bar-logo" src="/assets/brand/logo-hd.png?v=1769" alt="تيرا"><span class="tqp-bar-sp"></span>' +
      '<button type="button" class="tqp-who" data-menu="1" aria-haspopup="dialog"><span class="tqp-av">' + esc(first()) + '</span><span class="tqp-nm">' + esc((ST.me && ST.me.full_name) || '') + '</span><span class="tqp-role">الشريك</span></button>' +
      '<button type="button" class="tqp-out" data-out="1">' + ic('sign-out') + '<span>تسجيل الخروج</span></button></header>';
  }
  function home() {
    return '<section class="tqp-hero"><span class="tqp-hero-av" aria-hidden="true">' + esc(first()) + '</span><div class="tqp-hero-tx"><p class="tqp-hero-g">' + hello() + '</p><h1>' + esc(shortName()) + '</h1>' +
      '<p class="tqp-hero-m"><span class="tqp-badge">الشريك</span><span>' + esc(today()) + '</span></p><p class="tqp-hero-m">منصة الشريك قيد الإعداد — تُبنى الأقسام تباعًا</p></div></section>' +
      '<div class="tqp-hk-g">' + KPI.map(function (k) { return '<div class="tqp-hk" style="--c:' + LINE[k[1]] + '"><div class="tqp-hk-h">' + tile(k[0], k[1]) + '<span>' + k[2] + '</span></div><div class="tqp-hk-v">—</div><span class="tqp-soon">قيد الإعداد</span></div>'; }).join('') + '</div>';
  }
  function section(s) {
    return '<section class="tqp-hero">' + tile(s.g, s.c) + '<div class="tqp-hero-tx"><p class="tqp-hero-g">منصة الشريك</p><h1>' + s.t + '</h1><p class="tqp-hero-m">قيد الإعداد — يُبنى بعد قاعدة الشركاء</p></div></section>' +
      '<p class="tqp-sec-h">صفحات القسم</p><div class="tqp-hk-g">' + s.pages.map(function (p) { return '<div class="tqp-hk" style="--c:' + LINE[s.c] + '"><div class="tqp-hk-h">' + tile(s.g, s.c) + '<span>' + p + '</span></div><span class="tqp-soon">قيد الإعداد</span></div>'; }).join('') + '</div>';
  }
  function dock() {
    return '<nav class="tqp-dock" aria-label="أقسام منصة الشريك">' + SECS.map(function (s) { return '<button type="button" class="tqp-dock-i' + (ST.sec === s.k ? ' is-on' : '') + '" data-sec="' + s.k + '">' + tile(s.g, 'teal') + s.t + '</button>'; }).join('') +
      '<button type="button" class="tqp-dock-i" data-menu="1">' + tile('user-circle', 'teal') + 'حسابك</button></nav>';
  }
  function menu() {
    if (!ST.menu) return '';
    var me = ST.me || {}, ctx = [];
    if (has('staff')) ctx.push('<button type="button" class="tqp-ctx" data-switch="staff">' + tile('briefcase', 'navy') + '<span class="tqp-ctx-t"><b>منصة الموظف</b><small>المنصة الجديدة</small></span><span class="tqp-ctx-go">تبديل</span></button>');
    if (has('client')) ctx.push('<button type="button" class="tqp-ctx" data-switch="client">' + tile('user', 'teal') + '<span class="tqp-ctx-t"><b>منصة العميل</b><small>عقودك ومدفوعاتك وطلباتك</small></span><span class="tqp-ctx-go">تبديل</span></button>');
    var acc = has('client') ? '<p class="tqp-k">حسابك</p><div class="tqp-acc"><button type="button" data-acc="profile">' + tile('user-circle', 'teal') + 'ملفي الشخصي</button><button type="button" data-acc="shield">' + tile('shield-check', 'teal') + 'مركز الأمان</button><button type="button" data-acc="contact">' + tile('envelope-simple', 'red') + 'التواصل</button></div><p class="tqp-note">تُفتح من منصة العميل كما هي، بلا نسخة ثانية.</p>' : '';
    return '<div class="tqp-menu-bg" data-close="1"><div class="tqp-menu" role="dialog" aria-label="حسابي"><div class="tqp-menu-h"><span class="tqp-av">' + esc(first()) + '</span><div><b>' + esc(me.full_name || '') + '</b><small>' + esc(me.tera_id || me.email || '') + '</small></div></div>' +
      '<p class="tqp-k">الدورُ الحالي</p><div class="tqp-ctx is-on">' + tile('handshake', 'violet') + '<span class="tqp-ctx-t"><b>منصة الشريك</b><small>فرصك وعقودك ومحفظتك</small></span><span class="tqp-ok">نشط</span></div>' +
      (ctx.length ? '<p class="tqp-k">التبديلُ إلى</p>' + ctx.join('') + '<p class="tqp-note">معرّفٌ واحد وأكثر من دور. التبديلُ يغيِّرُ سياقَ العرضِ والبيانات، ولا يُنشئُ جلسةً جديدة.</p>' : '') + acc + '</div></div>';
  }
  function draw() {
    defs();
    var s = sec(ST.sec);
    ROOT.innerHTML = '<div class="tqp">' + side() + '<div class="tqp-main">' + bar() + '<main class="tqp-pg">' + (s.k === 'home' ? home() : section(s)) + '</main></div>' + dock() + menu() + '</div><span class="tqp-ver">الإصدار ' + ((window.TQ_VERSION && window.TQ_VERSION.v) || '') + '</span>';
  }
  function gate(title, text) {
    defs();
    ROOT.innerHTML = '<div class="tqp"><div class="tqp-gate">' + tile('info', 'navy') + '<b>' + esc(title) + '</b><p class="tqp-note">' + esc(text) + '</p><a class="tqp-btn" href="/portal/">العودة إلى المنصة</a></div></div>';
  }

  ROOT.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-sec],[data-menu],[data-close],[data-switch],[data-acc],[data-out]'); if (!t) return;
    if (t.dataset.close && ev.target !== t) return;
    if (t.dataset.sec) { ST.sec = t.dataset.sec; ST.menu = false; try { sessionStorage.setItem('tqp-sec', ST.sec); } catch (err) { void err; } draw(); window.scrollTo(0, 0); return; }
    if (t.dataset.menu) { ST.menu = true; draw(); return; }
    if (t.dataset.close) { ST.menu = false; draw(); return; }
    if (t.dataset.switch === 'staff') { switchTo('staff', '/staff/next/'); return; }
    if (t.dataset.switch === 'client') { switchTo('client', '/clients/'); return; }
    if (t.dataset.acc) { openClient(t.dataset.acc); return; }
    if (t.dataset.out) logout();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && ST.menu) { ST.menu = false; draw(); } });

  /* ===== التشغيل ===== */
  (function boot() {
    var s0 = sess(); if (!s0 || !s0.access_token) { toLogin(); return; }
    try { var k = sessionStorage.getItem('tqp-sec'); if (k && sec(k).k === k) ST.sec = k; } catch (err) { void err; }
    token().then(function (t) {
      var uid = (s0.user && s0.user.id) || sub(t);
      return Promise.all([api('users?select=id,full_name,email,tera_id,status&id=eq.' + encodeURIComponent(uid)), api('user_roles?select=role&user_id=eq.' + encodeURIComponent(uid))]);
    }).then(function (x) {
      ST.me = Array.isArray(x[0]) ? x[0][0] : null;
      ST.roles = (Array.isArray(x[1]) ? x[1] : []).map(function (r) { return r.role; });
      if (!ST.me) { gate('تعذّر تحميل حسابك', 'حدّث الصفحة أو ادخل من جديد.'); return; }
      if (!has('investor')) { gate('منصة الشريك غير متاحة لحسابك', 'هذه المنصة لمن يملك دور الشريك. يمنح الدورَ المشرفُ العام.'); return; }
      draw();
      /* دور الجلسة يتبع المنصة المفتوحة، ويُسجَّل التبديل في سجل الجلسة */
      api('rpc/active_role', {}).then(function (cur) { if (cur !== 'investor') return api('rpc/set_active_role', { p_role: 'investor', p_user_agent: navigator.userAgent }); }).catch(function () { return null; });
    }).catch(function (err) { if (err && err.message === 'auth') return; gate('تعذّر تحميل منصة الشريك', 'حدّث الصفحة بعد قليل.'); });
  })();
})();
