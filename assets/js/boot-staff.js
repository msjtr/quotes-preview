window.__TERA={"start": "app", "links": {"home": "../home/", "portal": "../portal/"}, "section": "staff"};
try{localStorage.setItem('tera-preview-role','admin')}catch(e){}
if(/(^|\.)tera-services\.com\.sa$/.test(location.hostname)){document.documentElement.classList.add('tq-live');}
if(/[?&]embed=1/.test(location.search))document.documentElement.classList.add('pv-embed');
/* v1791: المنصة الجديدة أولًا للموظفين — /staff/ يفتح /staff/next/ مباشرة، و«المنصة الحالية» (?classic=1) تفتح القديمة لهذه الجلسة حتى يعود الموظف للجديدة */
(function(){try{var P=location.pathname,q=new URLSearchParams(location.search);
if(/^\/staff\/next(\/|$)/.test(P)){sessionStorage.removeItem('tq.classic');}
else if(/^\/staff\/?(index\.html)?$/.test(P)&&!/[?&]embed=1/.test(location.search)){
if(q.get('classic')==='1'){sessionStorage.setItem('tq.classic','1');}
else if(sessionStorage.getItem('tq.classic')!=='1'){location.replace('/staff/next/'+location.search+location.hash);}}}catch(e){}})();
