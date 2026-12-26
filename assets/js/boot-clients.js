window.__TERA={"start": "app", "links": {"home": "../home/", "portal": "../portal/"}, "section": "clients"};
try{localStorage.setItem('tera-preview-role','client')}catch(e){}
if(/(^|\.)tera-services\.com\.sa$/.test(location.hostname)){document.documentElement.classList.add('tq-live');}
if(/[?&]embed=1/.test(location.search))document.documentElement.classList.add('pv-embed');
/* v2371: زائر بلا جلسة يذهب إلى بوابة الدخول فورًا — كانت المنصة كاملة (نحو 7 م.ب) تُحمّل ثم يُنقل. الروابط ذات المعاملات كما هي */
try{if(document.documentElement.classList.contains('tq-live')&&!location.search&&!location.hash&&!localStorage.getItem('tera.admin.session')&&!localStorage.getItem('tera.ob'))location.replace('/portal/?login=1');}catch(e){}
