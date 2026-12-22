/* v2131: «التواصل» — شاشة واحدة لكل من يراسل تيرا: العميل (/clients/) والشريك (/clients/partner/) والزائر بلا حساب (/desk).
 * موضوع ← تفاصيل ومرفقات ← متابعة ورد وتقييم. المواضيع من الخادم (/api/desk/meta) بحسب الجهة، وآخرها «موضوع آخر».
 * الزائر: رمز على بريده ورمز على جواله عند الإرسال، ثم رمز واحد يفتح له كل مراسلاته. لا تبقى الشاشة على إعادة رسم المنصة: عنصر واحد ثابت. */
(function () {
'use strict';
if (window.TeraDesk) return;
var API = '/api/desk', MAXB = 2 * 1024 * 1024, MAXN = 8, GK = 'tera.desk.gate';
var IC = {
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4', doc: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  wallet: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11v3M16 13.5h.01', box: 'M12 3l8 4.500v9L12 21l-8-4.500v-9L12 3zM4 7.500l8 4.500 8-4.500M12 12v9', user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  flag: 'M5 21V4M5 4h12l-2.500 4L17 12H5', down: 'M12 4v12M7 11l5 5 5-5M4 20h16', bank: 'M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18', hand: 'M3 12l4-4 5 2 5-2 4 4-7 7-3-2-3 1zM12 10l-3 4', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  chat: 'M21 12a8 8 0 0 1-11.800 7L4 20l1.100-4.200A8 8 0 1 1 21 12z', check: 'M5 12.500l4.500 4.500L19 7.500', x: 'M6 6l12 12M18 6L6 18', clip: 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7', send: 'M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z',
  back: 'M9 6l6 6-6 6', next: 'M15 6l-6 6 6 6', plus: 'M12 5v14M5 12h14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', shield: 'M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6l8-3zM8.500 12l2.500 2.500 4.500-5', star: 'M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.8z',
  refresh: 'M20 11a8 8 0 1 0-2.300 5.700M20 4v7h-7', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', mob: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2', copy: 'M9 9h10v12H9zM15 9V4H4v12h5', alert: 'M12 3l9.500 17H2.500L12 3zM12 10v4M12 17.500v.01', dl: 'M12 4v12M7 11l5 5 5-5M4 20h16'
};
var TONE = { teal: ['#06707A', '#63E2E0', '#0AA5AD'], navy: ['#14295C', '#6C8FDC', '#1D3F86'], saffron: ['#B8650F', '#FFD27A', '#F0962A'], sky: ['#1C5F94', '#A4E0F8', '#2E8FD0'], green: ['#137148', '#5EE0A0', '#22A86B'], red: ['#A8321F', '#FF8A75', '#EB5A45'], violet: ['#4B35B0', '#A18BFF', '#7559F0'], slate: ['#5A6577', '#AAB4C3', '#7C8899'] };
var uid = 0;
function svg(h) { var t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }
function tile(g, tone, w) {
  var t = TONE[tone] || TONE.teal, d = IC[g] || IC.chat, k = 'dkm' + (++uid); w = w || 44;
  return svg('<svg class="dkm-tile" viewBox="0 0 100 112" width="' + w + '" height="' + Math.round(w * 1.12) + '" aria-hidden="true"><defs><linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[1] + '"/><stop offset="1" stop-color="' + t[2] + '"/></linearGradient><clipPath id="' + k + 'c"><rect x="10" y="7" width="80" height="80" rx="25"/></clipPath></defs>' +
    '<ellipse cx="50" cy="103" rx="34" ry="5" fill="#07152E" opacity=".16"/><rect x="10" y="17" width="80" height="80" rx="25" fill="' + t[0] + '"/><rect x="10" y="7" width="80" height="80" rx="25" fill="url(#' + k + ')"/><g clip-path="url(#' + k + 'c)"><ellipse cx="34" cy="14" rx="58" ry="30" fill="#fff" opacity=".22"/></g><rect x="11.500" y="8.500" width="77" height="77" rx="23.500" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' +
    '<g transform="translate(29,28.500) scale(1.75)" fill="none" stroke="' + t[0] + '" opacity=".55" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></g><g transform="translate(29,26) scale(1.75)" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></g></svg>');
}
/* v2154: كل رمز له معنى بلاطة ثلاثية الأبعاد؛ الأسهم والإغلاق والبحث علامات تنقل فتبقى رفيعة */
var GT = { send: 'saffron', clip: 'violet', refresh: 'sky', star: 'saffron', check: 'green', copy: 'sky', mail: 'sky', mob: 'green', shield: 'navy', alert: 'red', edit: 'violet', file: 'navy', chat: 'teal' };
function ic(g, s) { s = s || 18; if (s >= 15 && s <= 24 && !/^(back|next|x|plus|search|wa)$/.test(g)) return tile(g, GT[g] || 'teal', Math.round(s * 1.4)); return svg('<svg class="dkm-i" width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[g] || IC.chat) + '"/></svg>'); }
function el(tag, a, kids) {
  var n = document.createElement(tag); a = a || {};
  Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'class') n.className = v; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else n.setAttribute(k, v === true ? '' : v); });
  [].concat(kids === undefined ? [] : kids).forEach(function add(c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) { c.forEach(add); return; } n.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
  if (tag === 'button') { n.type = 'button'; n.setAttribute('data-live-ok', ''); }
  return n;
}
function btn(t, g, cls, on, off) { return el('button', { class: 'dkm-b' + (cls ? ' is-' + cls : ''), onclick: on, disabled: off ? true : null }, [g ? ic(g, 18) : null, el('span', {}, t)]); }
function ltr(t) { return el('bdi', { dir: 'ltr' }, t); }
function when(v, h) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', h ? { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' } : Object.assign({ day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }, new Date(v).getFullYear() === new Date().getFullYear() ? {} : { month: 'short', year: 'numeric' })).format(new Date(v)); } catch (e) { return ''; } }
function digits(v) { return String(v || '').replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/\D/g, ''); }
var reMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var ST = { new: ['جديدة', 'sky', 0], review: ['قيد المراجعة', 'sky', 1], processing: ['قيد المعالجة', 'sky', 1], waiting_other: ['بانتظار جهة أخرى', 'sky', 1], waiting_customer: ['بانتظارك', 'saffron', 2], replied: ['تم الرد', 'teal', 2], resolved: ['تم الحل', 'green', 3], closed: ['مغلقة', 'slate', 3] };
function gateGet() { try { var g = JSON.parse(sessionStorage.getItem(GK) || 'null'); return g && g.t && Date.now() - g.at < 11 * 3600000 ? g : null; } catch (e) { return null; } }
function gateSet(t, who) { try { if (t) sessionStorage.setItem(GK, JSON.stringify({ t: t, who: who || '', at: Date.now() })); else sessionStorage.removeItem(GK); } catch (e) { /* */ } }
/* v2154: الوجوه ثلاثية الأبعاد (Fluent 3D) — تُحفظ رمزًا في الرسالة وتُعرض صورة في المحادثة، فشكلها واحد على كل جهاز */
var FC = { on: [], m: {}, rx: null };
function setFaces(c) { if (!c || !Array.isArray(c.faceAll)) return; FC.on = c.faces || []; FC.m = {}; c.faceAll.forEach(function (x) { FC.m[x[0]] = x; }); FC.rx = new RegExp('(' + c.faceAll.map(function (x) { return x[0]; }).sort(function (a, b) { return b.length - a.length; }).join('|') + ')'); }
function face(x, w) { return el('img', { class: 'dkm-fc', src: '/assets/brand/faces/' + x[1] + '.webp', alt: x[0], title: x[2], width: String(w), height: String(w), draggable: 'false', decoding: 'async' }); }
function facing(t) { t = String(t == null ? '' : t); if (!FC.rx || !FC.rx.test(t)) return [t]; var P = t.split(FC.rx), big = P.length <= 7 && !P.some(function (s, i) { return i % 2 === 0 && s.trim(); }); return P.map(function (s, i) { return i % 2 ? face(FC.m[s], big ? 46 : 24) : s; }).filter(function (s) { return s !== ''; }); }
function faceIn(ta, txt, ch) { var a = txt.length, b = a; if (ta && ta.value === txt && ta.selectionStart != null) { a = ta.selectionStart; b = ta.selectionEnd; } return [txt.slice(0, a) + ch + txt.slice(b), a + ch.length]; }
var META = null;
/* v2154: دليل التواصل في صفحة الزائر نص ثابت — تُحدَّث فيه المدة وحجم الملف وأسماء الحالات من الإعدادات */
var GN = { new: 'جديدة', review: 'قيد المراجعة', processing: 'قيد المعالجة', waiting_customer: 'بانتظار معلومات من العميل', replied: 'تم الرد', waiting_other: 'بانتظار جهة أخرى', resolved: 'تم الحل', closed: 'مغلقة' };
function guide(L) {
  if (!document.querySelector('[data-dkm]')) return;
  document.querySelectorAll('.ts-p').forEach(function (n) { var t = n.textContent, z = t.replace('من يوم عمل إلى 7 أيام عمل', META.replyWindow || '$&').replace('بحد 2 ميجابايت للملف', 'بحد ' + Math.round(MAXB / 1048576) + ' ميجابايت للملف'); if (z !== t && !n.children.length) n.textContent = z; });
  document.querySelectorAll('li b').forEach(function (n) { Object.keys(GN).forEach(function (k) { if (L[k] && n.textContent === GN[k] + ':') n.textContent = L[k] + ':'; }); });
}
function meta() { return META ? Promise.resolve(META) : fetch(API + '/meta', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.catalog || !j.catalog.topics) throw new Error('تعذّر التحميل.'); META = j.catalog; MAXB = META.maxFileBytes || MAXB; MAXN = META.maxFiles || MAXN; var L = (META.labels || {}).st || {}; guide(L); setFaces(META); Object.keys(ST).forEach(function (k) { if (L[k] && k !== 'waiting_customer') ST[k][0] = L[k]; }); return META; }); }

/* «#/desk/follow» من الرسائل يفتح «متابعة مراسلة» */
/* o: { aud: client|partner|guest, token: () => Promise<string>, mode: home|new|follow, ref, onNew } */
function mount(o) {
  o = o || {};
  var root = el('div', { class: 'dkm' }), S = { v: o.mode === 'follow' ? 'list' : 'load', aud: o.aud || 'guest', L: null, err: '', q: '', f: 'all', pg: 0, F: null, T: null, ref: '', R: null, prof: null, busy: '', tab: 'new' }, dead = false, timer = 0, seq = 0;
  var guest = function () { return S.aud === 'guest'; };
  function headers(h) { h = h || {}; if (!guest()) return Promise.resolve(o.token ? o.token() : '').then(function (t) { if (t) h.Authorization = 'Bearer ' + t; return h; }); var g = gateGet(); if (g) h['x-desk-gate'] = g.t; return Promise.resolve(h); }
  function call(p, body) {
    return headers(body ? { 'Content-Type': 'application/json' } : {}).then(function (h) { return fetch(API + p, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (r.ok && j && j.ok !== false) return j; var er = new Error((j && ((j.errors && j.errors.length && j.errors.join(' ')) || j.message)) || 'تعذّر الاتصال. أعد المحاولة.'); er.s = r.status; throw er; }); }, function () { throw new Error('تعذّر الاتصال. تحقّق من الإنترنت.'); });
  }
  function toast(t, bad) { var n = el('div', { class: 'dkm-toast' + (bad ? ' is-bad' : ''), role: 'status' }, [ic(bad ? 'alert' : 'check', 18), el('span', {}, t)]); root.appendChild(n); setTimeout(function () { n.remove(); }, 4200); }
  function up() { try { var y = root.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .7) root.scrollIntoView({ block: 'start' }); } catch (e) { /* */ } }
  function go(v) { S.v = v; clearInterval(timer); timer = 0; paint(); up(); }
  function paint() {
    if (dead) return; var a = document.activeElement, k = a && root.contains(a) && a.getAttribute('data-k'), p = k && 'selectionStart' in a ? a.selectionStart : null;
    var body = S.v === 'load' ? loading() : S.v === 'new' ? vNew() : S.v === 'form' ? vForm() : S.v === 'code' ? vCode() : S.v === 'gate' ? vGate() : S.v === 'one' ? vOne() : vList();
    root.replaceChildren.apply(root, [].concat(body).filter(Boolean));
    if (k) { var n = root.querySelector('[data-k="' + k + '"]'); if (n) { n.focus({ preventScroll: true }); try { if (p !== null) n.setSelectionRange(p, p); } catch (e) { /* */ } } }
  }
  function loading() { return [el('div', { class: 'dkm-sk', 'aria-label': 'جارٍ التحميل' }, [el('i'), el('i'), el('i')])]; }
  function fail(t, again) { return el('div', { class: 'dkm-empty' }, [tile('alert', 'red', 64), el('b', {}, t), btn('إعادة المحاولة', 'refresh', '', again)]); }
  function topics() { return (META && META.topics[S.aud]) || []; }
  function topicOf(name) { return topics().filter(function (t) { return t.t === name || t.k === name; })[0] || null; }

  /* ─── التبويبان: راسلنا · مراسلاتي (الصفحة الخارجية لها تبويباتها) ─── */
  function tabs(on) {
    if (o.mode) return null; var need = (S.L || []).filter(function (t) { return t.asks || t.status === 'waiting_customer'; }).length;
    var B = function (k, t, g, c, n) { return el('button', { class: 'dkm-tab' + (on === k ? ' is-on' : ''), role: 'tab', 'aria-selected': String(on === k), onclick: function () { if (k === 'list') { S.L = null; go('list'); } else go('new'); } }, [tile(g, c, 34), el('span', {}, t), n ? el('em', {}, n) : null]); };
    return el('div', { class: 'dkm-tabs', role: 'tablist' }, [B('new', 'راسلنا', 'send', 'teal', 0), B('list', 'مراسلاتي', 'chat', 'navy', need)]);
  }
  function vNew() {
    if (!META) { meta().then(paint, function () { S.err = 'x'; paint(); }); if (S.err) { S.err = ''; return [tabs('new'), fail('تعذّر التحميل', paint)]; } return [tabs('new')].concat(loading()); }
    return [tabs('new'), S.member && o.mode ? memberBar() : null, el('h2', { class: 'dkm-h' }, 'بماذا نساعدك؟'),
      el('div', { class: 'dkm-tp' }, topics().map(function (t) { return el('button', { class: 'dkm-t' + (t.k === 'other' ? ' is-open' : ''), onclick: function () { S.F = { t: t, ref: '', subject: '', details: '', files: [], tok: '', name: '', email: '', phone: '', er: {} }; go('form'); } }, [tile(t.g, t.c, 52), el('span', {}, [el('b', {}, t.t), el('small', {}, t.d)])]); }))];
  }
  function memberBar() {
    return el('div', { class: 'dkm-me' }, [tile('user', 'teal', 38), el('span', {}, [el('b', {}, guest() ? 'تراسلنا كزائر' : (S.member.name || 'حسابك')), el('small', {}, guest() ? 'بلا حساب' : 'دخلت بحسابك')]),
      btn(guest() ? 'استخدم حسابي' : 'راسل كزائر', '', 'ghost', function () { S.aud = guest() ? 'client' : 'guest'; S.L = null; go(o.mode === 'follow' ? 'list' : 'new'); })]);
  }

  /* ─── النموذج ─── */
  function field(F, k, label, a, area) {
    var i = el(area ? 'textarea' : 'input', Object.assign({ class: 'dkm-in', 'data-k': k, value: F[k], oninput: function (ev) { F[k] = ev.target.value; if (F.er[k]) { F.er[k] = ''; w.classList.remove('is-bad'); } } }, a || {}));
    var w = el('label', { class: 'dkm-fl' + (F.er[k] ? ' is-bad' : '') + (area ? ' is-w' : '') }, [el('span', {}, label), i, F.er[k] ? el('small', {}, F.er[k]) : null]); return w;
  }
  function filesBox(D, key, small) {
    return el('div', { class: 'dkm-fs' }, D.files.map(function (f) { return el('span', { class: 'dkm-f' + (f.st === 'up' ? ' is-up' : '') }, [ic('clip', 16), el('span', {}, f.name), f.st === 'up' ? el('i', { class: 'dkm-sp' }) : el('button', { 'aria-label': 'إزالة ' + f.name, onclick: function () { D.files = D.files.filter(function (x) { return x !== f; }); paint(); } }, ic('x', 14))]); })
      .concat([D.files.length < MAXN ? btn(D.files.length ? 'ملف آخر' : small ? 'إرفاق' : 'إرفاق ملف أو صورة', 'clip', 'soft', function () { pick(D, key); }) : null]));
  }
  function pick(D, box) {
    var i = el('input', { type: 'file', multiple: true, accept: 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt', style: 'display:none' });
    i.addEventListener('change', function () { var L = [].slice.call(i.files || []); i.remove(); add(D, box, L); }); document.body.appendChild(i); i.click();
  }
  function shrink(f) {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type || '') || f.size < 1800000 || typeof createImageBitmap !== 'function') return Promise.resolve(f);
    return createImageBitmap(f).then(function (b) { var k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      return new Promise(function (ok) { c.toBlob(function (q) { ok(q ? new File([q], String(f.name || 'صورة').replace(/\.[a-z0-9]+$/i, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', .85); }); }).catch(function () { return f; });
  }
  /* box: صاحب رمز جلسة الإرفاق — واحد للنموذج كله */
  function add(D, box, L) {
    L.slice(0, MAXN - D.files.length).reduce(function (p, file) {
      var f = { name: file.name || 'ملف', st: 'up', id: '' }; D.files.push(f);
      return p.then(function () { return shrink(file); }).then(function (z) {
        if (z.size > MAXB) throw new Error('«' + f.name + '» أكبر من ' + Math.round(MAXB / 1048576) + ' ميجابايت.');
        return Promise.resolve(box.tok || fetch(API + '/uploads', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (u) { if (!u || !u.upload_token) throw new Error('تعذّر الإرفاق.'); return (box.tok = u.upload_token); })).then(function (tok) {
          var b = ''; new TextEncoder().encode(z.name || f.name).forEach(function (c) { b += String.fromCharCode(c); });
          return fetch(API + '/files', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-desk-upload': tok, 'x-desk-type': z.type || '', 'x-desk-name': btoa(b) }, body: z }).then(function (r) { return r.json().catch(function () { return null; }); });
        });
      }).then(function (j) { if (!j || !j.ok || !j.file) throw new Error((j && j.message) || 'تعذّر الإرفاق.'); f.st = ''; f.id = j.file.id; }).catch(function (e) { D.files = D.files.filter(function (x) { return x !== f; }); toast(e.message || 'تعذّر الإرفاق.', 1); }).then(paint);
    }, Promise.resolve()); paint();
  }
  function uploading(D) { return D.files.some(function (f) { return f.st; }); }
  function phoneBox(F) {
    var w = field(F, 'phone', 'رقم الجوال (واتساب)', { inputmode: 'numeric', dir: 'ltr', placeholder: '5XXXXXXXX', maxlength: '14', autocomplete: 'tel' }); var i = w.querySelector('input');
    var b = el('span', { class: 'dkm-tel', dir: 'ltr' }, [el('em', {}, '+966')]); i.replaceWith(b); b.appendChild(i); i.addEventListener('input', function () { var v = digits(i.value).replace(/^(00)?966/, '').replace(/^0+/, '').slice(0, 9); if (v !== i.value) i.value = v; F.phone = v; }); return w;
  }
  function vForm() {
    var F = S.F, t = F.t;
    if (!guest() && !S.prof) { call('/session').then(function (j) { if (!j.signed_in || !j.profile) throw new Error('أعد تسجيل الدخول.'); S.prof = j.profile; paint(); }).catch(function (e) { toast(e.message, 1); }); }
    var noPh = !guest() && S.prof && !S.prof.phone;
    return [bar(function () { go('new'); }, 'المواضيع'),
      el('section', { class: 'dkm-card' }, [el('header', { class: 'dkm-ch' }, [tile(t.g, t.c, 52), el('span', {}, [el('b', {}, t.t), el('small', {}, t.d)])]),
        el('div', { class: 'dkm-g' }, [
          guest() ? field(F, 'name', 'الاسم', { maxlength: '120', autocomplete: 'name' }) : null, guest() ? phoneBox(F) : null,
          guest() ? field(F, 'email', 'البريد الإلكتروني', { dir: 'ltr', inputmode: 'email', autocomplete: 'email', placeholder: 'name@example.com', maxlength: '160' }) : null,
          t.k === 'other' ? field(F, 'subject', 'الموضوع', { maxlength: '160', placeholder: 'عنوان مختصر' }) : null,
          t.ref ? field(F, 'ref', t.ref + ' (إن وجد)', { dir: 'ltr', maxlength: '40', placeholder: 'TRA-…' }) : null,
          field(F, 'details', 'التفاصيل', { rows: '5', maxlength: '4000', placeholder: 'اشرح لنا باختصار…' }, 1)]),
        filesBox(F, F),
        noPh ? el('p', { class: 'dkm-warn' }, [ic('alert', 18), 'أضف رقم جوالك في ملفك الشخصي أولًا.']) : null,
        el('div', { class: 'dkm-act' }, [btn(S.busy ? 'جارٍ الإرسال…' : guest() ? 'متابعة' : 'إرسال', S.busy ? '' : 'send', 'pri', sendForm, S.busy || uploading(F) || noPh)])])];
  }
  function sendForm() {
    var F = S.F, E = {}; F.er = E;
    if (guest()) { if (F.name.trim().length < 2) E.name = 'اكتب اسمك'; if (!/^5\d{8}$/.test(F.phone)) E.phone = 'اكتب جوالًا يبدأ بـ 5 من 9 أرقام'; if (!reMail.test(F.email.trim())) E.email = 'اكتب بريدًا صحيحًا'; }
    if (F.t.k === 'other' && F.subject.trim().length < 3) E.subject = 'اكتب عنوانًا مختصرًا';
    if (F.details.trim().length < 10) E.details = 'اكتب التفاصيل (10 أحرف على الأقل)';
    if (Object.keys(E).length) { paint(); var b = root.querySelector('.is-bad .dkm-in'); if (b) b.focus(); return; }
    if (!guest()) return submit();
    S.busy = 1; paint();
    var one = function (ch, d) { return call('/verify/start', { channel: ch, dest: d }).then(function (r) { return r.masked || d; }, function (e) { if (e.s === 429 && S.C && S.C[ch]) return S.C[ch]; throw e; }); };
    F.email = F.email.trim().toLowerCase();
    Promise.all([F.pe && F.pe.d === F.email ? F.email : one('email', F.email), F.pp && F.pp.d === F.phone ? F.phone : one('phone', F.phone)]).then(function (m) { S.busy = ''; S.C = { email: m[0], phone: m[1], ce: '', cp: '', er: {}, at: Date.now() }; go('code'); }).catch(function (e) { S.busy = ''; paint(); toast(e.message, 1); });
  }
  function codeIn(C, k, g, label, to) {
    return el('label', { class: 'dkm-code' + (C.er[k] ? ' is-bad' : '') }, [tile(g, g === 'mail' ? 'navy' : 'green', 40), el('span', {}, [el('b', {}, label), el('small', {}, ltr(to))]),
      el('input', { class: 'dkm-in', 'data-k': k, inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', dir: 'ltr', placeholder: '••••••', value: C[k], 'aria-label': label, oninput: function (ev) { ev.target.value = C[k] = digits(ev.target.value).slice(0, 6); } }), C.er[k] ? el('small', { class: 'dkm-er' }, C.er[k]) : null]);
  }
  /* رمزان قبل تسجيل مراسلة الزائر: البريد ثم الجوال */
  function vCode() {
    var F = S.F, C = S.C, e1 = F.pe && F.pe.d === F.email, p1 = F.pp && F.pp.d === F.phone;
    return [bar(function () { go('form'); }, 'تعديل البيانات'), el('section', { class: 'dkm-card' }, [el('header', { class: 'dkm-ch' }, [tile('shield', 'teal', 52), el('span', {}, [el('b', {}, 'أدخل الرمزين'), el('small', {}, 'للتأكد أن الرد يصلك أنت')])]),
      e1 ? null : codeIn(C, 'ce', 'mail', 'رمز البريد', C.email), p1 ? null : codeIn(C, 'cp', 'mob', 'رمز واتساب', C.phone),
      el('div', { class: 'dkm-act' }, [btn(S.busy ? 'جارٍ الإرسال…' : 'تأكيد وإرسال', S.busy ? '' : 'send', 'pri', function () {
        C.er = {}; if (!e1 && C.ce.length !== 6) C.er.ce = 'ستة أرقام'; if (!p1 && C.cp.length !== 6) C.er.cp = 'ستة أرقام'; if (Object.keys(C.er).length) return paint();
        S.busy = 1; paint();
        var ck = function (ch, d, c, k, sv) { return call('/verify/check', { channel: ch, dest: d, code: c }).then(function (r) { F[sv] = { d: d, p: r.proof }; }, function (e) { C.er[k] = e.message; }); };
        Promise.all([e1 ? 0 : ck('email', F.email, C.ce, 'ce', 'pe'), p1 ? 0 : ck('phone', F.phone, C.cp, 'cp', 'pp')]).then(function () { if (Object.keys(C.er).length) { S.busy = ''; return paint(); } submit(); });
      }, S.busy), btn('إعادة إرسال الرمز', 'refresh', 'ghost', function () { if (Date.now() - C.at < 60000) return toast('انتظر دقيقة ثم أعد الطلب.', 1); S.C = null; sendForm(); }, S.busy)])])];
  }
  function submit() {
    var F = S.F, b = { audience: S.aud, topic: F.t.k, subject: F.subject.trim(), details: F.details.trim(), order_ref: F.ref.trim(), file_ids: F.files.map(function (f) { return f.id; }), upload_token: F.tok || undefined };
    if (guest()) { b.name = F.name.trim(); b.email = F.email; b.phone = F.phone; b.email_proof = F.pe && F.pe.p; b.phone_proof = F.pp && F.pp.p; }
    S.busy = 1; paint();
    call('/threads', b).then(function (j) { S.busy = ''; if (j.gate) gateSet(j.gate, F.email); S.F = null; S.C = null; S.L = null; S.sent = j.ref; open(j.ref); }).catch(function (e) { S.busy = ''; paint(); toast(e.message, 1); });
  }

  /* ─── المراسلات ─── */
  function vList() {
    if (guest() && !gateGet()) { S.v = 'gate'; return vGate(); }
    if (S.err) { var m = S.err; return [tabs('list'), fail(m, function () { S.err = ''; S.L = null; paint(); })]; }
    if (!S.L) {
      var n = ++seq; Promise.all([meta(), call('/threads' + (guest() ? '' : '?audience=' + S.aud))]).then(function (r) { if (n !== seq) return; S.L = r[1].threads || []; if (S.v === 'list') paint(); })
        .catch(function (e) { if (n !== seq) return; if (guest() && e.s === 401) { gateSet(''); S.v = 'gate'; return paint(); } S.err = e.message; paint(); }); return [tabs('list')].concat(loading());
    }
    var need = function (t) { return t.asks || t.status === 'waiting_customer'; }, done = function (t) { return t.status === 'resolved' || t.status === 'closed'; };
    var FL = [['all', 'الكل', function () { return true; }], ['need', 'بانتظارك', need], ['open', 'مفتوحة', function (t) { return !done(t); }], ['done', 'منتهية', done]];
    var q = S.q.trim().toLowerCase(), L = S.L.filter(FL.filter(function (x) { return x[0] === S.f; })[0][2]).filter(function (t) { return !q || (t.ref + ' ' + t.subject + ' ' + t.topic + ' ' + t.order_ref).toLowerCase().indexOf(q) >= 0; });
    var P = Math.max(1, Math.ceil(L.length / 10)); S.pg = Math.min(S.pg, P - 1); var g = gateGet();
    return [tabs('list'), S.member && o.mode ? memberBar() : null, guest() && g ? el('div', { class: 'dkm-me' }, [tile('shield', 'teal', 38), el('span', {}, [el('b', {}, 'مراسلاتك'), el('small', {}, ltr(g.who || ''))]), btn('خروج', '', 'ghost', function () { gateSet(''); S.L = null; go('gate'); })]) : null,
      !S.L.length ? el('div', { class: 'dkm-empty' }, [tile('chat', 'teal', 72), el('b', {}, 'لا مراسلات بعد'), o.mode === 'follow' ? null : btn('راسلنا', 'plus', 'pri', function () { go('new'); })]) : el('div', { class: 'dkm-ls' }, [
        el('div', { class: 'dkm-chips' }, FL.map(function (x) { var c = S.L.filter(x[2]).length; return el('button', { class: 'dkm-chip' + (S.f === x[0] ? ' is-on' : ''), 'aria-pressed': String(S.f === x[0]), onclick: function () { S.f = x[0]; S.pg = 0; paint(); } }, [x[1], el('em', {}, c)]); })),
        S.L.length > 5 ? el('label', { class: 'dkm-q' }, [ic('search', 18), el('input', { 'data-k': 'q', placeholder: 'بحث بالرقم أو الموضوع', 'aria-label': 'بحث', value: S.q, oninput: function (ev) { S.q = ev.target.value; S.pg = 0; paint(); } })]) : null,
        L.length ? el('div', { class: 'dkm-rows' }, L.slice(S.pg * 10, S.pg * 10 + 10).map(row)) : el('p', { class: 'dkm-none' }, 'لا نتائج'),
        P > 1 ? el('div', { class: 'dkm-pg' }, [btn('السابق', '', '', function () { S.pg--; paint(); }, !S.pg), el('span', {}, (S.pg + 1) + ' من ' + P), btn('التالي', '', '', function () { S.pg++; paint(); }, S.pg >= P - 1)]) : null])];
  }
  function row(t) {
    var s = ST[t.status] || ST.review, p = topicOf(t.topic), nd = t.asks || t.status === 'waiting_customer';
    return el('button', { class: 'dkm-row' + (nd ? ' is-need' : ''), onclick: function () { open(t.ref); } }, [tile(p ? p.g : 'chat', p ? p.c : 'navy', 44), el('span', { class: 'dkm-rt' }, [el('b', {}, t.subject || '—'), el('small', {}, [ltr(t.ref), ' · ', when(t.updated_at || t.created_at)])]), el('span', { class: 'dkm-st is-' + (nd ? 'saffron' : s[1]) }, nd ? 'بانتظارك' : s[0]), ic('next', 18)]);
  }
  /* دخول من ليس له حساب إلى مراسلاته: بريد أو جوال ← رمز */
  function vGate() {
    var G = S.G || (S.G = { ch: 'phone', phone: '', email: '', c: '', step: 0, er: {}, to: '' });
    var start = function () {
      G.er = {}; var d = G.ch === 'phone' ? G.phone : G.email.trim().toLowerCase(); if (G.ch === 'phone' ? !/^5\d{8}$/.test(d) : !reMail.test(d)) { G.er[G.ch] = G.ch === 'phone' ? 'جوال يبدأ بـ 5 من 9 أرقام' : 'اكتب بريدًا صحيحًا'; return paint(); }
      S.busy = 1; paint(); call('/verify/start', { channel: G.ch, dest: d }).then(function (r) { S.busy = ''; G.to = r.masked || d; G.d = d; G.c = ''; G.at = Date.now(); G.step = 1; paint(); var i = root.querySelector('[data-k=c]'); if (i) i.focus(); }).catch(function (e) { S.busy = ''; if (e.s === 429 && G.d === d) G.step = 1; paint(); toast(e.message, 1); });
    };
    var ok = function () {
      if (G.c.length !== 6) { G.er = { c: 'ستة أرقام' }; return paint(); } S.busy = 1; paint();
      call('/verify/check', { channel: G.ch, dest: G.d, code: G.c, purpose: 'follow' }).then(function (r) { S.busy = ''; if (!r.gate) throw new Error('تعذّر الدخول.'); gateSet(r.gate, G.to); S.G = null; S.L = null; S.err = ''; if (S.want) { var w = S.want; S.want = ''; return open(w); } go('list'); }).catch(function (e) { S.busy = ''; G.er = { c: e.message }; paint(); });
    };
    return [S.member && o.mode ? memberBar() : null, el('section', { class: 'dkm-card is-gate' }, [el('header', { class: 'dkm-ch' }, [tile('shield', 'teal', 56), el('span', {}, [el('b', {}, G.step ? 'أدخل الرمز' : 'افتح مراسلاتك'), el('small', {}, G.step ? ['أُرسل إلى ', ltr(G.to)] : 'بالجوال أو البريد الذي راسلتنا به')])]),
      G.step ? codeIn(G, 'c', G.ch === 'phone' ? 'mob' : 'mail', G.ch === 'phone' ? 'رمز واتساب' : 'رمز البريد', G.to) : [el('div', { class: 'dkm-seg' }, [['phone', 'الجوال', 'mob'], ['email', 'البريد', 'mail']].map(function (x) { return el('button', { class: G.ch === x[0] ? 'is-on' : '', 'aria-pressed': String(G.ch === x[0]), onclick: function () { G.ch = x[0]; G.er = {}; paint(); } }, [ic(x[2], 18), x[1]]); })), G.ch === 'phone' ? phoneBox(G) : field(G, 'email', 'البريد الإلكتروني', { dir: 'ltr', inputmode: 'email', placeholder: 'name@example.com', autocomplete: 'email' })],
      el('div', { class: 'dkm-act' }, [btn(S.busy ? 'لحظة…' : G.step ? 'فتح' : 'إرسال الرمز', '', 'pri', G.step ? ok : start, S.busy), G.step ? btn('تغيير', '', 'ghost', function () { G.step = 0; G.er = {}; paint(); }, S.busy) : null])])];
  }
  function bar(on, t) { return el('div', { class: 'dkm-bar' }, [el('button', { class: 'dkm-bk', onclick: on }, [ic('back', 20), t])]); }

  /* ─── المراسلة ─── */
  function open(ref) {
    S.ref = ref; S.T = null; S.err1 = ''; S.R = { text: '', files: [], tok: '', a: {}, star: 0, note: '', re: null }; if (guest() && !gateGet()) { S.want = ref; return go('gate'); } go('one'); load(1);
    timer = setInterval(function () { if (!root.isConnected || document.hidden || S.v !== 'one' || S.busy) return; load(0); }, 30000);
  }
  function load(first) {
    var ref = S.ref; Promise.all([meta(), call('/threads/' + encodeURIComponent(ref))]).then(function (r) { if (S.ref !== ref || S.v !== 'one') return; var t = r[1].thread, was = S.T; if (was && was.updated_at === t.updated_at && was.status === t.status) return; S.T = t; paint(); if (was && !first && t.messages.length > was.messages.length) toast('وصلك رد جديد.'); })
      .catch(function (e) { if (!first || S.ref !== ref) return; S.err1 = e.message; paint(); });
  }
  function act(p, body, done) { S.busy = 1; paint(); call('/threads/' + encodeURIComponent(S.ref) + p, body).then(function (j) { S.busy = ''; S.T = j.thread; S.L = null; S.sent = ''; S.R = { text: '', files: [], tok: '', a: {}, star: 0, note: '', re: null }; paint(); toast(done); }).catch(function (e) { S.busy = ''; paint(); toast(e.message, 1); }); }
  function atts(L) {
    return (L || []).length ? el('div', { class: 'dkm-fs' }, L.map(function (a) { return el('button', { class: 'dkm-f', onclick: function () { view(a); } }, [ic('clip', 16), el('span', {}, a.name || 'مرفق')]); })) : null;
  }
  function blob(a) { return headers({}).then(function (h) { return fetch(API + '/threads/' + encodeURIComponent(S.ref) + '/files/' + encodeURIComponent(a.id), { headers: h, cache: 'no-store' }); }).then(function (r) { if (!r.ok) throw new Error('تعذّر فتح المرفق.'); return r.arrayBuffer().then(function (b) { return new Blob([b], { type: a.type || r.headers.get('content-type') || 'application/octet-stream' }); }); }); }
  function view(a) {
    if (typeof window.tqView === 'function') { window.tqView(function () { return blob(a); }, a.name || 'مرفق'); return; }
    blob(a).then(function (b) {
      var u = URL.createObjectURL(b); if (!/^image\//.test(b.type)) { var l = el('a', { href: u, download: a.name || 'مرفق' }); document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); return; }
      var w = el('div', { class: 'dkm-vw', role: 'dialog', 'aria-label': a.name || 'مرفق', onclick: function () { w.remove(); URL.revokeObjectURL(u); } }, [el('button', { 'aria-label': 'إغلاق' }, ic('x', 24)), el('img', { src: u, alt: a.name || '' })]); root.appendChild(w);
    }).catch(function (e) { toast(e.message, 1); });
  }
  function vOne() {
    var back = bar(function () { S.sent = ''; S.L = null; go(o.mode === 'new' ? 'new' : 'list'); }, o.mode === 'new' ? 'مراسلة جديدة' : 'مراسلاتي');
    if (S.err1) return [back, fail(S.err1, function () { S.err1 = ''; paint(); load(1); })]; if (!S.T) return [back].concat(loading());
    var t = S.T, R = S.R, s = ST[t.status] || ST.review, p = topicOf(t.topic), end = t.status === 'resolved' || t.status === 'closed', closed = t.status === 'closed';
    var K = (t.asks || []).filter(function (a) { return !a.off; }), left = K.filter(function (a) { return !a.done_at; }), nd = left.length || t.status === 'waiting_customer';
    var step = nd ? 2 : s[2], nm = ['وصلتنا', 'المراجعة', nd ? 'بانتظارك' : 'الرد', 'تم الحل'];
    return [back,
      S.sent === t.ref ? el('div', { class: 'dkm-ok' }, [tile('check', 'green', 56), el('span', {}, [el('b', {}, 'وصلتنا مراسلتك'), el('small', {}, guest() ? 'يصلك الرد على بريدك وواتساب' : 'يصلك الرد هنا وعلى بريدك وواتساب')])]) : null,
      el('section', { class: 'dkm-card' }, [el('header', { class: 'dkm-ch' }, [tile(p ? p.g : 'chat', p ? p.c : 'navy', 52), el('span', {}, [el('b', {}, t.subject || '—'), el('small', {}, [el('button', { class: 'dkm-ref', 'aria-label': 'نسخ الرقم', onclick: function () { try { navigator.clipboard.writeText(t.ref).then(function () { toast('نُسخ الرقم.'); }, function () {}); } catch (e) { /* */ } } }, [ltr(t.ref), ic('copy', 14)])])]), el('span', { class: 'dkm-st is-' + (nd && !end ? 'saffron' : s[1]) }, nd && !end ? 'بانتظارك' : s[0])]),
        el('ol', { class: 'dkm-stp' }, nm.map(function (x, i) { return el('li', { class: i < step || (end && i === 3) ? 'is-done' : i === step ? 'is-now' : '' }, [el('i', {}, i < step || (end && i === 3) ? ic('check', 14) : i + 1), x]); })),
        t.order_ref ? el('p', { class: 'dkm-or' }, ['الرقم المرتبط: ', ltr(t.order_ref)]) : null]),
      K.length && !closed ? asksBox(t, K, left, R) : null,
      el('section', { class: 'dkm-card is-talk' }, [el('ol', { class: 'dkm-ms' }, (t.messages || []).map(function (m) { var me = m.role === 'customer'; return el('li', { class: me ? 'is-me' : 'is-us' }, [el('div', {}, [el('span', {}, [el('b', {}, me ? 'أنت' : 'فريق تيرا'), el('time', {}, when(m.at, 1))]), el('p', {}, facing(m.body)), atts(m.attachments)])]); })),
        end ? null : el('div', { class: 'dkm-rp' }, [el('textarea', { class: 'dkm-in', rows: '3', 'data-k': 'rp', maxlength: '4000', value: R.text, placeholder: left.length ? 'أضف توضيحًا إن أردت…' : 'اكتب ردك…', 'aria-label': 'ردك', oninput: function (ev) { R.text = ev.target.value; } }), faceBar(R), el('div', { class: 'dkm-ra' }, [el('div', { class: 'dkm-tls' }, [FC.on.length ? el('button', { class: 'dkm-b is-fc' + (R.fo ? ' is-on' : ''), 'aria-expanded': R.fo ? 'true' : 'false', onclick: function () { R.fo = !R.fo; paint(); } }, [face(FC.on[0], 26), el('span', {}, 'وجوه')]) : null, filesBox(R, R, 1)]), btn(S.busy ? 'جارٍ الإرسال…' : left.length ? 'إرسال المطلوب' : 'إرسال', S.busy ? '' : 'send', 'pri', function () { reply(left); }, S.busy || uploading(R) || left.some(function (a) { return R.a[a.id] && uploading(R.a[a.id]); }))])])]),
      end ? endBox(t, R) : null];
  }
  function faceBar(R) {
    return !R.fo || !FC.on.length ? null : el('div', { class: 'dkm-fcs', role: 'group', 'aria-label': 'الوجوه' }, FC.on.map(function (x) { return el('button', { 'aria-label': x[2], title: x[2], onclick: function () {
      var ta = root.querySelector('[data-k="rp"]'), n = faceIn(ta, R.text, x[0]); if (n[0].length > 4000) return; R.text = n[0]; if (ta) { ta.value = R.text; try { ta.setSelectionRange(n[1], n[1]); } catch (e) { /* */ } } } }, face(x, 34)); }));
  }
  function reply(left) {
    var R = S.R, v = R.text.trim(), A = left.map(function (a) { var D = R.a[a.id] || { text: '', files: [] }; return { id: a.id, text: String(D.text || '').trim(), file_ids: D.files.map(function (f) { return f.id; }) }; }).filter(function (x) { return x.text || x.file_ids.length; });
    if (v.length < 2 && !A.length && !R.files.length) return toast(left.length ? 'أرفق المطلوب أو اكتب ردك.' : 'اكتب ردك أولًا.', 1);
    act('/reply', { text: v, upload_token: R.tok || undefined, file_ids: R.files.map(function (f) { return f.id; }), answers: A }, 'وصل ردك.');
  }
  function asksBox(t, K, left, R) {
    return el('section', { class: 'dkm-card is-ask' }, [el('header', { class: 'dkm-ch' }, [tile(left.length ? 'clip' : 'check', left.length ? 'saffron' : 'green', 46), el('span', {}, [el('b', {}, left.length ? 'المطلوب منك' : 'أرسلت كل المطلوب'), el('small', {}, (K.length - left.length) + ' من ' + K.length)])]),
      el('ul', {}, K.map(function (a) { var D = R.a[a.id] || (R.a[a.id] = { text: '', files: [] }); return el('li', { class: a.done_at ? 'is-done' : '' }, [el('b', {}, [a.done_at ? ic('check', 18) : null, a.label]), a.done_at ? (a.t === 'file' ? atts(a.files) : el('span', {}, a.answer)) : a.t === 'text' ? el('input', { class: 'dkm-in', 'data-k': 'a' + a.id, maxlength: '1000', value: D.text, placeholder: 'اكتب هنا', 'aria-label': a.label, oninput: function (ev) { D.text = ev.target.value; } }) : filesBox(D, R, 1)]); }))]);
  }
  /* بعد الحل: تقييم، أو إعادة فتح بسبب */
  function endBox(t, R) {
    var done = t.rating && t.rating.score, n = done || R.star, rt = done || !META || META.rate !== false; /* v2154: التقييم يُوقف من الإعدادات */
    return el('section', { class: 'dkm-card is-end' }, [rt ? el('b', {}, done ? 'شكرًا لتقييمك' : 'كيف كانت خدمتنا؟') : null,
      !rt ? null : el('div', { class: 'dkm-stars', role: 'radiogroup', 'aria-label': 'التقييم' }, [1, 2, 3, 4, 5].map(function (i) { return el('button', { class: i <= n ? 'is-on' : '', role: 'radio', 'aria-checked': String(i === n), 'aria-label': i + ' من 5', disabled: done ? true : null, onclick: function () { R.star = i; paint(); } }, ic('star', 34)); })),
      !done && R.star ? [el('input', { class: 'dkm-in', 'data-k': 'nt', maxlength: '500', value: R.note, placeholder: 'ملاحظة (اختياري)', 'aria-label': 'ملاحظة', oninput: function (ev) { R.note = ev.target.value; } }), btn('إرسال التقييم', 'star', 'pri', function () { act('/rating', { score: R.star, note: R.note.trim() }, 'وصل تقييمك.'); }, S.busy)] : null,
      R.re === null ? btn('لم تُحل؟ أعد فتحها', 'refresh', 'ghost', function () { R.re = ''; paint(); }) : el('div', { class: 'dkm-re' }, [el('textarea', { class: 'dkm-in', rows: '2', 'data-k': 're', maxlength: '1000', value: R.re, placeholder: 'ما الذي لم يُحل؟', 'aria-label': 'سبب إعادة الفتح', oninput: function (ev) { R.re = ev.target.value; } }), el('div', { class: 'dkm-act' }, [btn('إعادة الفتح', 'refresh', 'pri', function () { if (R.re.trim().length < 5) return toast('اكتب ما الذي لم يُحل.', 1); act('/reopen', { reason: R.re.trim() }, 'أُعيد فتح المراسلة.'); }, S.busy), btn('تراجع', '', 'ghost', function () { R.re = null; paint(); })])])]);
  }

  /* ─── البداية ─── */
  function begin() {
    if (o.ref) return open(o.ref);
    if (guest() && o.token) { /* الصفحة الخارجية ومتصفحه داخل بحسابه */
      return Promise.resolve(o.token()).then(function (tk) { if (!tk) return null; return fetch(API + '/session', { headers: { Authorization: 'Bearer ' + tk } }).then(function (r) { return r.json(); }); }).catch(function () { return null; }).then(function (j) { if (j && j.signed_in && j.profile && j.profile.email) { S.member = j.profile; S.prof = j.profile; S.aud = 'client'; } go(o.mode === 'follow' ? 'list' : 'new'); });
    }
    if (o.mode) return go(o.mode === 'follow' ? 'list' : 'new');
    paint(); Promise.all([meta(), call('/threads?audience=' + S.aud)]).then(function (r) { S.L = r[1].threads || []; if (S.v === 'load') go(S.L.length ? 'list' : 'new'); }, function (e) { S.err = e.message; if (S.v === 'load') go('list'); });
  }
  begin();
  return { el: root, open: open, topic: function (k, ref) { meta().then(function () { var t = topicOf(k); if (!t) return go('new'); S.F = { t: t, ref: ref || '', subject: '', details: '', files: [], tok: '', name: '', email: '', phone: '', er: {} }; go('form'); }, function () { go('new'); }); }, fresh: function () { /* عاد إلى الصفحة: تُحدَّث القائمة والمراسلة، ويبقى ما كتبه */ if (S.v === 'list') { S.L = null; S.err = ''; paint(); } else if (S.v === 'one' && S.T) load(0); }, off: function () { dead = true; clearInterval(timer); } };
}
window.TeraDesk = { mount: mount };
})();
