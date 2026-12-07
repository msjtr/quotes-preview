// Timeline v3 — 60 s, vertical 1080x1920 (rendered at 2x = 2160x3840)
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eb=x=>{const c1=1.45,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const lerp=(a,b,x)=>a+(b-a)*x;
const chars=s=>Array.from(s);
const SVG=(p,c='#fff',w=1.8,s=96)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

/* ---------------- schedule ---------------- */
const OPEN={t0:0,t1:4.3};
const HOOK=[[4.3,6.3],[6.3,8.6],[8.6,10.8]];
const FAM={t0:10.8,t1:21.0,title:11.0,tiles:[12.6,14.3,15.1,16.0],cap:17.8};
const SEARCH={in:20.8,out:53.4};
const Q1={q:'وش ناقصك؟',t0:21.2,dur:0.8,del:42.7};
const DEV={t0:22.4,t1:32.4};
const FURN={t0:32.4,t1:35.6};
const WEB={t0:35.6,t1:39.0};
const ANY={t0:39.0,t1:43.2};
const Q2={q:'ما لقيت طلبك؟',t0:43.2,dur:1.0,del:53.0};
const TAILOR={t0:44.6,out:[47.2,48.0]};
const NET={t0:47.6,t1:53.6};
const EASE={t0:53.6,t1:61.2,second:55.9};
const END={t0:61.2,lift:64.0,cta:64.4,qr:65.0,typeWa:[65.6,67.0],typeUrl:[66.3,68.1]};
const TOTAL=71.0;
const WA_TXT='+966 55 569 8774', URL_TXT='staging.tera-services.com.sa';
/* device phases (images in Apple's official finishes; names & specs as listed in the Tera store) */
const PH=[
 {img:'ip18-black',g:0,t:22.9},{img:'ip18-silver',g:0,t:24.6},{img:'ip18-glacier',g:0,t:25.8},{img:'ip18-burgundy',g:0,t:27.0},
 {img:'ipadpro-full',g:1,t:28.3},{img:'watch-s12',g:2,t:30.3}];
const GRP=[
 {name:'آيفون 18 برو ماكس',chips:['6.9 إنش','A20 Pro','48MP']},
 {name:'آيباد برو 13 إنش (M5)',chips:['13 إنش','M5','Wi‑Fi 7']},
 {name:'Apple Watch Series 12',chips:['42 / 46 مم','البطارية 24 ساعة']}];
const IPC=[['أسود','#1D1D1F'],['فضي','#D6D7D9'],['جليدي','#CFE3EE'],['عنّابي','#6B1F2E']];
window.TIMELINE={OPEN,TOTAL,HOOK,FAM,SEARCH,Q1,Q2,DEV,FURN,WEB,ANY,TAILOR,NET,EASE,END,WA_TXT,URL_TXT};

/* ---------------- build ---------------- */
const stage=$('stage');
// family tiles
const FAMT=[['ربة منزل','<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>'],
 ['موظف','<rect x="5" y="7" width="14" height="14" rx="2.5"/><path d="M9.5 7V3.5h5V7"/><circle cx="12" cy="12" r="2.2"/><path d="M8.5 18c.6-1.8 1.9-2.7 3.5-2.7s2.9.9 3.5 2.7"/>'],
 ['متقاعد','<path d="M8 2.5h8l-2.2 6.2h-3.6z"/><circle cx="12" cy="15" r="5.8"/><path d="M12 11.6l1.05 2.12 2.34.34-1.7 1.65.4 2.33L12 16.9l-2.09 1.1.4-2.33-1.7-1.65 2.34-.34z"/>'],
 ['طالب جامعة','<path d="M2 9 12 4l10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>']];
FAMT.forEach(([n,ic],i)=>{const d=document.createElement('div');d.className='abs tile';d.id='fam'+i;
 Object.assign(d.style,{left:(i%2==0?560:90)+'px',top:(700+Math.floor(i/2)*390)+'px',width:'430px',height:'350px',borderRadius:'52px'});
 d.innerHTML=`<div class="ibox" style="left:135px;top:44px;background:linear-gradient(150deg,${i%2?'#FFC861,#E0A63A':'#0AA5AD,#067A82'})">${SVG(ic,'#fff',1.7,96)}</div>
  <div class="pname" style="top:236px;font-size:54px">${n}</div><div class="glint"></div>`; $('famWrap').appendChild(d);});

// devices tile (dark)
{const d=document.createElement('div');d.className='abs tile dark';d.id='dev';
 Object.assign(d.style,{left:'100px',top:'665px',width:'880px',height:'960px'});
 d.innerHTML=`<div class="gpill">أجهزة وجوالات</div>
 <div class="ipwrap" style="top:138px;height:450px">${PH.map(p=>`<img class="ph" data-g="${p.g}" src="img/${p.img}.png">`).join('')}</div>
 ${GRP.map((g,i)=>`<div class="ginfo" data-g="${i}"><div class="pname" style="top:612px;font-size:${g.name.length>18?52:62}px;color:#fff">${g.name}</div>
   <div class="chips" style="top:${i==0?850:720}px">${g.chips.map((c,j)=>`<span class="chip dk${j==0?' g':''}">${c}</span>`).join('')}</div></div>`).join('')}
 <div class="sw" id="ipsw" style="top:705px">${IPC.map((c,j)=>`<div class="swi"><i style="background:${c[1]}"></i><span>${c[0]}</span></div>`).join('')}</div>
 <div class="glint"></div>`; $('tiles').appendChild(d);}
// fit device images
document.querySelectorAll('#dev .ph').forEach(im=>{const n=im.getAttribute('src');
  if(n.includes('ip18')) im.style.cssText='left:55px;top:-30px;width:650px';
  else if(n.includes('ipadpro')) im.style.cssText='left:0;top:0;width:760px;height:450px;object-fit:contain;background:#F5F5F7';
  else im.style.cssText='left:0;top:0;width:760px;height:450px;object-fit:cover;background:#fafafa';});

// furniture tile
{const d=document.createElement('div');d.className='abs tile';d.id='furn';
 Object.assign(d.style,{left:'100px',top:'700px',width:'880px',height:'820px'});
 d.innerHTML=`
 <svg class="illu" style="left:140px;top:90px" width="600" height="420" viewBox="0 0 600 420">
  <defs><linearGradient id="sf1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16C2C9"/><stop offset="1" stop-color="#067A82"/></linearGradient>
  <linearGradient id="sf2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0FA9B0"/><stop offset="1" stop-color="#05656c"/></linearGradient>
  <linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE09A"/><stop offset="1" stop-color="#E0A63A"/></linearGradient></defs>
  <ellipse cx="300" cy="392" rx="270" ry="22" fill="rgba(10,31,68,.16)"/>
  <rect x="90" y="60" width="420" height="190" rx="46" fill="url(#sf2)"/>
  <rect x="40" y="150" width="110" height="200" rx="40" fill="url(#sf1)"/><rect x="450" y="150" width="110" height="200" rx="40" fill="url(#sf1)"/>
  <rect x="120" y="215" width="360" height="110" rx="32" fill="url(#sf1)"/>
  <rect x="135" y="225" width="160" height="70" rx="22" fill="#1fd0d6" opacity=".55"/><rect x="305" y="225" width="160" height="70" rx="22" fill="#1fd0d6" opacity=".55"/>
  <rect x="200" y="100" width="90" height="90" rx="22" fill="url(#gd)" transform="rotate(-8 245 145)"/><rect x="310" y="100" width="90" height="90" rx="22" fill="#fff" opacity=".9" transform="rotate(7 355 145)"/>
  <rect x="80" y="340" width="20" height="44" rx="8" fill="#0A1F44"/><rect x="500" y="340" width="20" height="44" rx="8" fill="#0A1F44"/>
 </svg>
 <div class="pname" style="top:570px;font-size:80px">أثاث البيت</div><div class="glint"></div>`; $('tiles').appendChild(d);}
// web & apps tile
{const d=document.createElement('div');d.className='abs tile';d.id='web';
 Object.assign(d.style,{left:'100px',top:'700px',width:'880px',height:'820px'});
 d.innerHTML=`
 <svg class="illu" style="left:110px;top:70px" width="660" height="440" viewBox="0 0 660 440">
  <defs><linearGradient id="wb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#123A72"/><stop offset="1" stop-color="#0A1F44"/></linearGradient></defs>
  <ellipse cx="330" cy="420" rx="300" ry="18" fill="rgba(10,31,68,.15)"/>
  <rect x="20" y="20" width="500" height="360" rx="30" fill="url(#wb)"/><rect x="20" y="20" width="500" height="56" rx="30" fill="#1b4a8a"/>
  <circle cx="60" cy="48" r="9" fill="#FF6B6B"/><circle cx="88" cy="48" r="9" fill="#FFC861"/><circle cx="116" cy="48" r="9" fill="#3FD6DD"/>
  <rect x="60" y="110" width="250" height="26" rx="13" fill="#3FD6DD"/><rect x="60" y="152" width="190" height="18" rx="9" fill="rgba(255,255,255,.5)"/>
  <rect x="60" y="200" width="130" height="130" rx="22" fill="rgba(255,255,255,.12)"/><rect x="205" y="200" width="130" height="130" rx="22" fill="rgba(255,255,255,.12)"/><rect x="350" y="200" width="130" height="130" rx="22" fill="rgba(255,200,97,.35)"/>
  <rect x="455" y="110" width="190" height="310" rx="36" fill="#0A1F44" stroke="#FFC861" stroke-width="6"/>
  <rect x="478" y="150" width="144" height="60" rx="14" fill="#3FD6DD"/><rect x="478" y="225" width="144" height="40" rx="12" fill="rgba(255,255,255,.25)"/><rect x="478" y="278" width="144" height="40" rx="12" fill="rgba(255,255,255,.25)"/><rect x="478" y="331" width="144" height="40" rx="12" fill="rgba(255,200,97,.6)"/>
 </svg>
 <div class="pname" style="top:545px;font-size:76px">موقعك وتطبيقك</div>
 <div class="chips" style="top:670px"><span class="chip g">بناء المواقع الإلكترونية</span><span class="chip">بناء التطبيقات</span></div><div class="glint"></div>`; $('tiles').appendChild(d);}
// tailor tile
{const d=document.createElement('div');d.className='abs tile';d.id='tailor';
 Object.assign(d.style,{left:'140px',top:'760px',width:'800px',height:'600px'});
 d.innerHTML=`<div class="ibox" style="left:300px;top:60px;width:200px;height:200px;border-radius:56px;background:linear-gradient(150deg,#0AA5AD,#067A82)">${SVG('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>','#fff',1.8,120)}</div>
  <div class="pname" style="top:305px;font-size:84px">فصّل احتياجك</div>
  <div class="chips" style="top:440px"><span class="chip g" style="font-size:44px;padding:12px 44px">على كيفك</span></div><div class="glint"></div>`; $('tiles').appendChild(d);}
// ease tiles
[['دفعات مرنة','تناسبك',['#0AA5AD','#067A82'],'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h3M13 15h3"/>'],
 ['وحتى لو عليك التزامات','شركاؤنا يسهّلونها عليك',['#FFC861','#E0A63A'],'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>']].forEach((s,i)=>{
  const d=document.createElement('div');d.className='abs tile';d.id='ease'+i;
  Object.assign(d.style,{left:'100px',top:(i==0?680:1080)+'px',width:'880px',height:'370px',borderRadius:'56px'});
  d.innerHTML=`<div class="ibox" style="right:52px;left:auto;top:95px;width:180px;height:180px;border-radius:50px;background:linear-gradient(150deg,${s[2][0]},${s[2][1]})">${SVG(s[3],'#fff',2.2,100)}</div>
   <div style="position:absolute;right:275px;left:40px;top:70px;text-align:right;font-size:${i==0?96:58}px;line-height:1.25;font-weight:700;color:#0A1F44;white-space:nowrap">${s[0]}</div>
   <div class="esub" id="esub${i}" style="position:absolute;right:275px;left:40px;top:${i==0?205:190}px;text-align:right;font-size:${i==0?66:54}px;font-weight:700;color:#067A82;white-space:nowrap">${s[1]}</div><div class="glint"></div>`;
  $('tiles').appendChild(d);});

// hook icon tiles
const ICONS=[['<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',160,660,-8],
 ['<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',920,700,10],
 ['<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',150,1330,8],
 ['<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',930,1300,-10],
 ['<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',330,1520,4],
 ['<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M2 20h20"/>',760,1530,-6]];
const icEls=ICONS.map(([p,x,y,r],i)=>{const d=document.createElement('div');d.className='abs ictile';d.style.left=(x-70)+'px';d.style.top=(y-70)+'px';d.innerHTML=SVG(p,i%2?'#FFC861':'#3FD6DD',1.7,80);$('hook').appendChild(d);return {d,x,y,r};});

// partners network
const NS='http://www.w3.org/2000/svg', net=$('net'); const C0={x:540,y:1240};
const ST=['الموردون','مقدمو الخدمات','مزودو الدفع','معاينة العميل للمنتج','استلام المنتج'];
const NODES=ST.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/ST.length; return {x:C0.x+Math.cos(a)*350,y:C0.y+Math.sin(a)*330};});
const lines=[],pulses=[],nodes=[],arcs=[];
const ring=document.createElementNS(NS,'circle'); ring.setAttribute('cx',C0.x);ring.setAttribute('cy',C0.y);ring.setAttribute('fill','none');ring.setAttribute('stroke','rgba(63,214,221,.30)');ring.setAttribute('stroke-width','3');net.appendChild(ring);
const mkLine=(a,b,col,w,dash)=>{const l=document.createElementNS(NS,'line');l.setAttribute('x1',a.x);l.setAttribute('y1',a.y);l.setAttribute('x2',b.x);l.setAttribute('y2',b.y);l.setAttribute('stroke',col);l.setAttribute('stroke-width',w);l.setAttribute('stroke-linecap','round');const len=Math.hypot(a.x-b.x,a.y-b.y);l.dataset.len=len;l.setAttribute('stroke-dasharray',len);net.appendChild(l);lines.push(l);return l;};
NODES.forEach(n=>mkLine(n,C0,'rgba(63,214,221,.55)',4));
NODES.forEach((n,i)=>{const m=NODES[(i+1)%NODES.length]; arcs.push(mkLine(n,m,'rgba(255,200,97,.85)',6));});
NODES.forEach((n,i)=>{const g=document.createElementNS(NS,'circle');g.setAttribute('cx',n.x);g.setAttribute('cy',n.y);g.setAttribute('r',26);g.setAttribute('fill',i%2?'#3FD6DD':'#FFC861');g.setAttribute('stroke','#fff');g.setAttribute('stroke-width','6');net.appendChild(g);nodes.push(g);});
for(let i=0;i<NODES.length;i++){const p=document.createElementNS(NS,'circle');p.setAttribute('r','12');p.setAttribute('fill','#fff');net.appendChild(p);pulses.push(p);}
const hub=document.createElementNS(NS,'circle');hub.setAttribute('cx',C0.x);hub.setAttribute('cy',C0.y);hub.setAttribute('r','118');hub.setAttribute('fill','#0A1F44');hub.setAttribute('stroke','#3FD6DD');hub.setAttribute('stroke-width','6');net.appendChild(hub);
const hubImg=document.createElementNS(NS,'image');hubImg.setAttributeNS('http://www.w3.org/1999/xlink','href','img/mark-white.webp');hubImg.setAttribute('x',C0.x-80);hubImg.setAttribute('y',C0.y-68);hubImg.setAttribute('width','160');hubImg.setAttribute('height','137');net.appendChild(hubImg);
const labEls=ST.map((t,i)=>{const d=document.createElement('div');d.className='abs nlab';d.innerHTML=`<b style="color:#FFC861;margin-left:10px">${i+1}</b>${t}`;stage.insertBefore(d,$('endLayer'));return {d,n:NODES[i],i};});

// particles
const DOTS=[];
for(let i=0;i<26;i++){const d=document.createElement('div');d.className='dot';$('dots').appendChild(d);
 const s=Math.sin(i*12.9898)*43758.5453; const r=s-Math.floor(s); const s2=Math.sin(i*78.233)*12345.678; const r2=s2-Math.floor(s2);
 DOTS.push({d,x:r*1080,y:r2*1920,sp:20+r*40,ph:i*0.7,sz:0.5+r2});}

/* ---------------- helpers ---------------- */
function typedN(t,q,a,dur,delA,delDur){const n0=chars(q).length; if(t<a) return 0; if(t<a+dur) return Math.ceil(n0*P(t,a,a+dur)); if(t<delA) return n0; return Math.round(n0*(1-P(t,delA,delA+delDur)));}
// key-click times for the sound track
window.KEYS=[];
const addKeys=(s,a,dur)=>{const c=chars(s);c.forEach((ch,k)=>{if(ch!==' ') window.KEYS.push(+(a+dur*k/c.length).toFixed(3));});};
addKeys(Q1.q,Q1.t0+0.05,Q1.dur); addKeys(Q2.q,Q2.t0+0.05,Q2.dur);
addKeys(WA_TXT,END.typeWa[0],END.typeWa[1]-END.typeWa[0]); addKeys(URL_TXT,END.typeUrl[0],END.typeUrl[1]-END.typeUrl[0]);
window.WHOOSH=[...FAM.tiles,DEV.t0,FURN.t0,WEB.t0,TAILOR.t0,EASE.t0+0.2,EASE.second,END.qr];
window.CHIMES=PH.map(p=>p.t);

function tileT(el,t,a,b,dir){
  const inP=eo(P(t,a,a+0.8)), outP=eio(P(t,b-0.6,b));
  if(!(t>=a&&t<b)){el.style.opacity=0;el.style.visibility='hidden';return 0;}
  el.style.visibility='visible';
  const ry=lerp(-38*dir,-6*dir,inP)+outP*55*dir+Math.sin((t-a)*0.9)*2.5;
  const rx=lerp(18,6,inP)+Math.sin((t-a)*1.6)*1.5;
  const tz=lerp(-700,0,inP)-outP*500, tx=lerp(260*dir,0,inP)-outP*700*dir, ty=lerp(140,0,inP)+Math.sin((t-a)*1.4)*8+outP*60;
  el.style.transform=`translate3d(${tx}px,${ty}px,${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  el.style.opacity=Math.min(inP*1.4,1)*(1-outP);
  const g=el.querySelector('.glint'); if(g){const gp=P(t,a+0.7,a+1.7); g.style.left=lerp(-260,(parseFloat(el.style.width)||880)+80,eio(gp))+'px'; g.style.opacity=gp>0&&gp<1?1:0;}
  el.querySelectorAll(':scope > .chips .chip').forEach((c,j)=>{const cp=eb(P(t,a+0.75+j*0.18,a+1.25+j*0.18)); c.style.transform=`translateY(${(1-cp)*40}px) scale(${0.7+0.3*cp})`; c.style.opacity=cl(cp*1.3);});
  return 1;
}
function textIn(el,t,a,b,{rise=60,blur=true}={}){const i=eo(P(t,a,a+0.6)),o=eio(P(t,b-0.4,b)),vis=t>=a&&t<b;
  el.style.visibility=vis?'visible':'hidden'; el.style.opacity=vis?cl(i*1.3)*(1-o):0; if(blur) el.style.filter=`blur(${(1-cl(i*1.5))*14+o*10}px)`;
  el.style.transform=`translateY(${(1-i)*rise-o*50}px)`;}

/* splash (the platform's own opening screen) */
const tw=document.querySelector('.tw'); tw.classList.add('run'); let twAnims=null;
function splashAt(ms){ if(!twAnims){twAnims=document.getAnimations().filter(a=>a.effect&&a.effect.target&&tw.contains(a.effect.target)); twAnims.forEach(a=>a.pause());}
  twAnims.forEach(a=>{a.currentTime=Math.max(0,ms);}); }

/* top logo: the layered logo from the opening screen, revealed then swaying left/right */
const TL=$('topLogo'); const TLL=[...TL.querySelectorAll('.lyr')];
const KF=[[0,0,0,1],[0.40,0,0,1],[0.50,-28,11,.96],[0.61,24,-8,.96],[0.69,-7,3,.98],[0.76,0,0,1],[1,0,0,1]];
function rotAt(p){for(let i=0;i<KF.length-1;i++){const a=KF[i],b=KF[i+1]; if(p>=a[0]&&p<=b[0]){const f=eio((p-a[0])/(b[0]-a[0]||1)); return [lerp(a[1],b[1],f),lerp(a[2],b[2],f),lerp(a[3],b[3],f)];}} return [0,0,1];}
const TL_IN=OPEN.t1-0.2, TL_OUT=END.t0-0.4, TL_PERIOD=5.0, DEPTH=[82,46,46,14,28,21];
function topLogoAt(t){
  const vis=t>=TL_IN&&t<TL_OUT+0.6; TL.style.visibility=vis?'visible':'hidden'; if(!vis) return;
  const inP=eo(P(t,TL_IN,TL_IN+0.8)), out=eio(P(t,TL_OUT,TL_OUT+0.6));
  TL.style.opacity=inP*(1-out);
  const cyc=((t-TL_IN-1.0)%TL_PERIOD+TL_PERIOD)%TL_PERIOD/TL_PERIOD; const on=t>TL_IN+1.0;
  const [ry,rx,sc]=on?rotAt(cyc):[0,0,1];
  TL.querySelector('.st').style.transform=`rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc*(0.92+0.08*inP)})`;
  const pop=on?Math.sin(Math.PI*cl((cyc-0.42)/0.34)):0;
  TLL.forEach((l,i)=>{const rev=eo(P(t,TL_IN+0.05+i*0.09,TL_IN+0.45+i*0.09)); l.style.clipPath=`inset(0 ${(1-rev)*100}% 0 0)`; l.style.transform=`translateZ(${DEPTH[i]*pop}px)`;});
  const sh=on?P(cyc,0.78,0.94):0; const sEl=TL.querySelector('.sheen'); sEl.style.backgroundPosition=`${lerp(160,-60,sh)}% 0`; sEl.style.opacity=(sh>0&&sh<1)?1:0;
}

/* ---------------- render ---------------- */
window.render=function(t){
  // background
  $('glowA').style.left=(90+Math.sin(t*0.25)*160)+'px'; $('glowA').style.top=(260+Math.cos(t*0.2)*140)+'px';
  $('glowB').style.left=(330+Math.cos(t*0.18)*200)+'px'; $('glowB').style.top=(1000+Math.sin(t*0.22)*160)+'px';
  $('grid').style.transform=`rotateX(64deg) translateY(${-(t*40)%120}px)`;
  DOTS.forEach(o=>{const y=((o.y-t*o.sp)%1920+1920)%1920; o.d.style.transform=`translate(${o.x+Math.sin(t*0.6+o.ph)*20}px,${y}px) scale(${o.sz})`; o.d.style.opacity=0.35+0.35*Math.sin(t*1.3+o.ph);});
  $('fadeIn').style.opacity=1-eo(P(t,0,0.4));

  // hook
  ['h1','h2','h3'].forEach((id,k)=>{const [a,b]=HOOK[k]; const e=$(id); const vis=t>=a&&t<b;
    const i=k==2?eb(P(t,a,a+0.55)):eo(P(t,a,a+0.6)), o=eio(P(t,b-0.4,b));
    e.style.visibility=vis?'visible':'hidden'; e.style.opacity=vis?cl(i*1.3)*(1-o):0; e.style.filter=`blur(${(1-cl(i*1.5))*14+o*10}px)`;
    e.style.transform=k==2?`scale(${0.6+0.4*i+0.03*Math.sin((t-a)*6)*(1-o)}) translateY(${-o*40}px)`:`translateY(${(1-i)*70-o*60}px) scale(${1+0.04*(t-a)})`;});
  icEls.forEach((o,i)=>{const a=HOOK[0][0]+0.15+i*0.22, inP=eb(P(t,a,a+0.6)), out=eio(P(t,HOOK[2][0]-0.05,HOOK[2][0]+0.6)), vis=t>=a&&t<HOOK[2][0]+0.7;
    o.d.style.visibility=vis?'visible':'hidden';
    o.d.style.transform=`translate(${(o.x-540)*out*1.6}px,${(o.y-960)*out*1.6+Math.sin(t*1.5+i)*12}px) rotate(${o.r+Math.sin(t+i)*4+out*40*(i%2?1:-1)}deg) scale(${0.5+0.5*inP})`;
    o.d.style.opacity=cl(inP*1.2)*(1-out);});

  // animated top logo
  topLogoAt(t);

  // family
  textIn($('famTitle'),t,FAM.title,FAM.t1); $('famTitle').style.transform+=` scale(${1+0.02*Math.sin(t*2)})`;
  FAM.tiles.forEach((a,i)=>tileT($('fam'+i),t,a,FAM.t1,i%2?-1:1));
  textIn($('famCap'),t,FAM.cap,FAM.t1);

  // search bar
  const sIn=eb(P(t,SEARCH.in,SEARCH.in+0.9)), sOut=eio(P(t,SEARCH.out,SEARCH.out+0.6)), sv=t>=SEARCH.in&&t<SEARCH.out+0.6;
  $('search').style.visibility=sv?'visible':'hidden'; $('search').style.opacity=cl(sIn*1.2)*(1-sOut);
  $('search').style.transform=`translateY(${(1-sIn)*90-sOut*120}px) scale(${0.94+0.06*sIn})`;
  let q=''; if(t<Q2.t0){const n=typedN(t,Q1.q,Q1.t0+0.05,Q1.dur,Q1.del,0.4); q=chars(Q1.q).slice(0,n).join('');}
  else {const n=typedN(t,Q2.q,Q2.t0+0.05,Q2.dur,Q2.del,0.35); q=chars(Q2.q).slice(0,n).join('');}
  $('q').textContent=q; $('ph').style.opacity=q?0:1;
  const typing=(t>=Q1.t0&&t<Q1.t0+Q1.dur+0.1)||(t>=Q2.t0&&t<Q2.t0+Q2.dur+0.1);
  $('caret').style.opacity=typing?1:(Math.floor(t*2)%2?0.15:1);

  // devices
  tileT($('dev'),t,DEV.t0,DEV.t1,1);
  const phs=[...document.querySelectorAll('#dev .ph')];
  phs.forEach((im,j)=>{const st=j==0?-1:PH[j].t, nx=j<PH.length-1?PH[j+1].t:99;
    const fin=j==0?1:eio(P(t,st,st+0.45)); im.style.opacity=(t<nx+0.45)?fin:0; im.style.zIndex=j;
    const base=st<0?DEV.t0:st, zz=1+0.06*P(t,base,base+2); im.style.transform=`scale(${zz})`;});
  let g=0; PH.forEach(p=>{if(t>=p.t-0.2) g=p.g;});
  document.querySelectorAll('#dev .ginfo').forEach((e,i)=>{const on=i===g; e.style.opacity=on?1:0;
    e.querySelectorAll('.chip').forEach((c,j)=>{const st=i==0?DEV.t0+0.75:PH.find(p=>p.g===i).t; const cp=eb(P(t,st+j*0.12,st+0.45+j*0.12)); c.style.transform=`translateY(${(1-cp)*30}px) scale(${0.8+0.2*cp})`; c.style.opacity=cl(cp*1.3);});});
  let ci=-1; PH.forEach((p,j)=>{if(p.g===0&&t>=p.t) ci=j;});
  const swv=g===0; $('ipsw').style.opacity=swv?cl(P(t,DEV.t0+0.8,DEV.t0+1.3)):0;
  document.querySelectorAll('#ipsw .swi').forEach((s,j)=>{const act=j===ci; s.classList.toggle('on',act); s.style.transform=`scale(${act?1.12:1})`;});

  tileT($('furn'),t,FURN.t0,FURN.t1,-1);
  tileT($('web'),t,WEB.t0,WEB.t1,1);
  textIn($('anyA'),t,ANY.t0,ANY.t1); textIn($('anyB'),t,ANY.t0+0.5,ANY.t1);

  // tailor -> partners
  const tl=$('tailor');
  if(t>=TAILOR.t0&&t<TAILOR.out[1]){ tileT(tl,t,TAILOR.t0,99,1); const sh=eio(P(t,TAILOR.out[0],TAILOR.out[1]));
    tl.style.transform+=` translate(0,${sh*250}px) scale(${1-0.8*sh})`; tl.style.opacity=parseFloat(tl.style.opacity)*(1-sh); } else tl.style.visibility='hidden';
  const n0=NET.t0,n1=NET.t1, nIn=P(t,n0,n0+1.0), nOut=eio(P(t,n1-0.6,n1));
  net.style.opacity=(t>=n0&&t<n1)?cl(nIn*2)*(1-nOut):0; net.style.transform=`scale(${0.92+0.08*eo(nIn)})`; net.style.transformOrigin='540px 1240px';
  const hubP=eb(P(t,n0,n0+0.7)); hub.setAttribute('r',118*hubP); hubImg.style.opacity=hubP; hubImg.setAttribute('transform',`translate(${C0.x*(1-hubP)} ${C0.y*(1-hubP)}) scale(${hubP})`);
  ring.setAttribute('r',130+((t*120)%260)); ring.style.opacity=t>n0+0.6?cl(1-((t*120)%260)/260)*0.8:0;
  lines.forEach((l,i)=>{const a=n0+0.3+(i<5?i*0.08:1.4+(i-5)*0.45), pr=eo(P(t,a,a+0.6)); l.setAttribute('stroke-dashoffset',(+l.dataset.len)*(1-pr));});
  nodes.forEach((gg,i)=>{const a=n0+0.4+i*0.1, pr=eb(P(t,a,a+0.5)); gg.setAttribute('transform',`translate(${NODES[i].x*(1-pr)} ${NODES[i].y*(1-pr)}) scale(${pr})`);});
  pulses.forEach((p,i)=>{const on=t>n0+3.6; const ph=((((t-n0-3.6)*0.35+i/NODES.length)%1)+1)%1; const seg=ph*NODES.length, k=Math.floor(seg)%NODES.length, f=seg-Math.floor(seg);
    const a=NODES[k], b=NODES[(k+1)%NODES.length]; p.setAttribute('cx',lerp(a.x,b.x,f)); p.setAttribute('cy',lerp(a.y,b.y,f)); p.style.opacity=on?0.95:0;});
  labEls.forEach(({d,n,i})=>{const a=n0+1.4+i*0.45, pr=eb(P(t,a,a+0.5)), w=d.offsetWidth, h=d.offsetHeight;
    const below=n.y>C0.y-50; let y=below?n.y+40:n.y-h-40; let x=n.x-w/2; if(Math.abs(n.x-C0.x)>150) x=n.x<C0.x?Math.max(24,n.x-w+60):Math.min(1056-w,n.x-60);
    if(i===0){y=n.y-h-36;}
    d.style.left=x+'px'; d.style.top=y+'px';
    d.style.opacity=(t<n1?cl(pr*1.3):0)*(1-nOut); d.style.transform=`translateY(${(1-pr)*30}px) scale(${0.8+0.2*pr})`;});
  textIn($('netCap'),t,n0+0.5,n1);

  // ease
  tileT($('ease0'),t,EASE.t0+0.2,EASE.t1,1); tileT($('ease1'),t,EASE.second,EASE.t1,-1);
  [['esub0',EASE.t0+1.0],['esub1',57.8]].forEach(([id,a])=>{const p=eb(P(t,a,a+0.5)); const e=$(id); e.style.opacity=cl(p*1.3); e.style.transform=`translateY(${(1-p)*24}px)`;});

  // the platform's opening screen: at the start and again at the end
  const inOpen=t<OPEN.t1, inEnd=t>=END.t0-0.5;
  tw.style.visibility=(inOpen||inEnd)?'visible':'hidden';
  tw.style.opacity=inOpen?1-eio(P(t,OPEN.t1-0.6,OPEN.t1)):eio(P(t,END.t0-0.5,END.t0+0.1));
  splashAt(inOpen?t*1000:(t-END.t0)*1000);
  const lift=inOpen?0:eio(P(t,END.lift,END.lift+0.8));
  document.querySelector('.tw-stage').style.transform=`translateY(${-430*lift}px) scale(${1-0.28*lift})`;
  const tt=document.querySelector('.tw-t'); tt.style.translate=`0 ${-560*lift}px`; tt.style.scale=`${1-0.1*lift}`;
  document.querySelector('.tw-rings').style.opacity=1-lift*0.75;
  textIn($('cta'),t,END.cta,99,{blur:false});
  ['qrWa','qrSite'].forEach((id,k)=>{const a=END.qr+k*0.25, p=eb(P(t,a,a+0.7)), e=$(id), vis=t>=a;
    e.style.visibility=vis?'visible':'hidden'; e.style.opacity=cl(p*1.3);
    e.style.transform=`perspective(1600px) rotateX(${(1-p)*30+4}deg) rotateY(${(k?-1:1)*(1-p)*20}deg) translateY(${(1-p)*80+Math.sin((t-a)*1.4)*4}px)`;});
  const tw1=chars(WA_TXT), tw2=chars(URL_TXT);
  const n1c=Math.ceil(tw1.length*P(t,END.typeWa[0],END.typeWa[1])), n2c=Math.ceil(tw2.length*P(t,END.typeUrl[0],END.typeUrl[1]));
  $('waTxt').textContent=tw1.slice(0,n1c).join(''); $('urlTxt').textContent=tw2.slice(0,n2c).join('');
  $('waCaret').style.opacity=(t>=END.typeWa[0]-0.3&&t<END.typeWa[1]+0.4)?(t<END.typeWa[1]?1:(Math.floor(t*3)%2)):0;
  $('urlCaret').style.opacity=(t>=END.typeUrl[0]-0.3)?(t<END.typeUrl[1]?1:(Math.floor(t*2)%2?0.2:1)):0;
};
window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))]).then(()=>{render(0);return true;});
