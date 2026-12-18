/* seo-empathize-4c.js: Empathize (3E) diagram: four Cs, nine elements, three links, signature. */
(function(){
"use strict";
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&screen.width>=1024)document.documentElement.classList.add('desk');
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id),svg=$('svg');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let A=1.3;const A0=.9;let U=1;
const FR0=[[0,30,1000],[40,186,560],[440,186,560],[240,466,520],[40,86,920],[40,86,920]];
let FR=[];
function mkFR(){FR=FR0.map(f=>{const y=f[1]-f[2]*(A-A0)/2;return[f[0],1000-y-f[2]*A,f[2]]})}
mkFR();
const STEPS=[
 {n:'READ',a:'--c',e:'#0f567d',h:'READ ',r:'the four forces around you',d:'Before deciding anything, read four things: what is changing, who competes, who buys, and what you truly are.'},
 {n:'STRATEGY',a:'--red',e:'#8a1b50',h:'STRATEGY: ',r:'who you serve. Win the mind',d:'Who exactly are they? Which of them do you serve? What do you stand for in their mind? Positioning is the core.'},
 {n:'TACTICS',a:'--blue',e:'#8a6d06',h:'TACTICS: ',r:'prove it. Win the market',d:'How do you sell it, and what proves you are different? Differentiation is the core. A difference you cannot prove is just a claim.'},
 {n:'VALUE',a:'--g',e:'#028480',h:'VALUE: ',r:'earn trust. Win the heart',d:'How is it delivered, and why do they trust it? Brand is the core: what people feel and believe about you.'},
 {n:'ALIGN',a:'--sig',e:'#8a3a06',h:'ALIGN: ',r:'tap a link. Do they agree?',d:'Test each link. Promise = proof? Proof = perception? Perception = identity? Tap a link to switch it.'},
 {n:'SIGNATURE',a:'--sig',e:'#128a4a',h:'SIGNATURE: ',r:'a judgment, tested next',d:'When all three agree you have a signature: a judgment, backed by evidence, tested by what comes next.'}
];
function mk(tag,a,p){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
const TX=(t,x,y,an,cls,p)=>{const e=mk('text',{x,y,'text-anchor':an||'start',class:cls||''},p);e.textContent=t;return e};
svg.innerHTML='<defs></defs>';
const CTR=[500,500],NT=[500,130],NR=[950,500],NB=[500,870],NL=[50,500];
const SC=[340,592.4],TC=[660,592.4],VC=[500,315.2],RAD=[118,88,58],CORE=28;
mk('path',{class:'dia',d:'M500 140L940 500L500 860L60 500Z'});
mk('line',{class:'gd',x1:500,y1:130,x2:500,y2:870});mk('line',{class:'gd',x1:50,y1:500,x2:950,y2:500});
[NT,NR,NB,NL].forEach(p=>mk('line',{class:'fd',x1:p[0],y1:p[1],x2:CTR[0],y2:CTR[1]}));
const CR=[
 {k:'chg',p:NB,l:'CHANGE',v:'VOLATILE',col:'#E56DCC',lx:500,ly:842,an:'middle'},
 {k:'comp',p:NL,l:'COMPETITOR',v:'UNCERTAIN',col:'#ff6a00',lx:8,ly:580,an:'start'},
 {k:'cust',p:NR,l:'CUSTOMER',v:'COMPLEX',col:'#00fcf4',lx:992,ly:580,an:'end'},
 {k:'co',p:NT,l:'COMPANY',v:'AMBIGUOUS',col:'#1bc7fb',lx:500,ly:158,an:'middle'}];
const cr={};
CR.forEach(c=>{const g=mk('g',{class:'cr'});g.style.setProperty('--cc',c.col);mk('circle',{class:'nr',cx:c.p[0],cy:c.p[1],r:19},g);mk('circle',{class:'cn',cx:c.p[0],cy:c.p[1],r:10},g);if(c.k==='comp'||c.k==='cust'){g.classList.add('side');mk('line',{class:'ld',x1:c.p[0],y1:514,x2:c.p[0],y2:568},g)}else if(c.k==='co')mk('line',{class:'ld',x1:500,y1:150,x2:500,y2:156},g);else mk('line',{class:'ld',x1:500,y1:850,x2:500,y2:844},g);const t1=TX(c.l,c.lx,c.ly,c.an,'lb',g),t2=TX(c.v,c.lx,c.ly,c.an,'vu',g);if(c.k==='chg'){t2.setAttribute('y',898);t2.setAttribute('dominant-baseline','hanging')}else{t2.setAttribute('dy','1.5em');t1.setAttribute('dominant-baseline','hanging');t2.setAttribute('dominant-baseline','hanging')}cr[c.k]=g});
const CL=[
 {k:'S',c:SC,col:'#e73c5d',t:'STRATEGY',s:'mind-share',b:'integrity',side:-1,lab:['SEGMENTATION','TARGETING','POSITIONING'],stage:1},
 {k:'T',c:TC,col:'#4386c3',t:'TACTICS',s:'market-share',b:'image',side:1,lab:['SELLING + MIX','DIFFERENTIATION','CORE TACTIC'],stage:2},
 {k:'V',c:VC,col:'#00bba9',t:'VALUE',s:'heart-share',b:'identity',side:1,lab:['PROCESS','SERVICE','BRAND'],stage:3}];
const cg={};
CL.forEach(o=>{const g=mk('g',{class:'cg'});g.style.setProperty('--cc',o.col);const [cx,cy]=o.c;
 RAD.forEach(r=>mk('circle',{class:'rg',cx,cy,r},g));
 mk('circle',{class:'od',cx,cy,r:RAD[0]+11},g);
 RAD.forEach((r,i)=>{const e=mk('circle',{class:'rd',cx,cy,r},g);e.style.setProperty('--C',(2*Math.PI*r).toFixed(1));e.style.setProperty('--d',(i*1+.9)+'s');
  const dy=(i-1)*24;e.style.transform='rotate('+(Math.atan2(dy,o.side*Math.sqrt(r*r-dy*dy))*180/Math.PI).toFixed(2)+'deg)'});
 mk('circle',{class:'cf',cx,cy,r:CORE},g);
 const isV=o.k==='V',tx=isV?cx-RAD[0]-16:cx,ty=isV?cy-2:cy+RAD[0]+44,an=isV?'end':'middle';
 TX(o.t,tx,ty,an,'ct',g);TX(o.s,tx,ty,an,'cs',g).setAttribute('dy','1.6em');TX('BRAND',tx,ty,an,'bt',g);TX(o.b,tx,ty,an,'bn',g).setAttribute('dy','1.6em');
 o.lab.forEach((s,i)=>{const dy=(i-1)*24,ri=RAD[i],dx=Math.sqrt(Math.max(ri*ri-dy*dy,1))*o.side;
  const lx=cx+o.side*(RAD[0]+40),ly=cy+dy,ld=(i*1+.5)+'s',lineAt=(i*1+.7)+'s',x1=cx+dx;
  const ln=mk('line',{class:'ll',x1:lx-o.side*4,y1:ly,x2:x1,y2:ly},g);ln.style.setProperty('--ld',lineAt);ln.style.setProperty('--to',o.side>0?'100%':'0%');
  mk('circle',{class:'pt',cx:x1,cy:ly,r:3},g).style.setProperty('--ld',lineAt);
  TX(s,lx,ly+3,o.side>0?'start':'end','rl',g).style.setProperty('--ld',ld)});
 mk('circle',{class:'hit',cx,cy,r:RAD[0]},g).addEventListener('click',()=>{show(o.stage);hold()});
 cg[o.k]=g});
const LKS=[
 {k:'i',rot:1,l:'BRAND INTEGRITY',c1:'#4386c3',c2:'#e73c5d'},
 {k:'m',rot:0,l:'BRAND IMAGE',c1:'#00bba9',c2:'#4386c3'},
 {k:'d',rot:2,l:'BRAND IDENTITY',c1:'#e73c5d',c2:'#00bba9'}];
const lk={},ST={i:'u',m:'u',d:'u'};
const rot=(p,a)=>{const c=Math.cos(a),s=Math.sin(a),x=p[0]-500,y=p[1]-500;return[500+x*c-y*s,500+x*s+y*c]};
LKS.forEach(o=>{const g=mk('g',{class:'lk'});const Z=[[382,315.2],[474.5,430.4],[685.5,477.2],[778,592.4]].map(z=>rot(z,o.rot*2*Math.PI/3)),q=Z[3],D='M'+Z[0]+'A118,118 0 0 0 '+Z[1]+'L'+Z[2]+'A118,118 0 0 1 '+Z[3];
 const gr=mk('linearGradient',{id:'gl'+o.k,gradientUnits:'userSpaceOnUse',x1:Z[1][0],y1:Z[1][1],x2:Z[2][0],y2:Z[2][1]},svg.querySelector('defs'));mk('stop',{offset:0,'stop-color':o.c1},gr);mk('stop',{offset:1,'stop-color':o.c2},gr);g.style.setProperty('--gs','url(#gl'+o.k+')');
 mk('path',{class:'ln',d:D},g);
 const bx=mk('path',{class:'bx',d:D,pathLength:100},g);
 mk('path',{class:'lh',d:D},g).addEventListener('click',()=>{if(st<4)return;if(st===4){tms.forEach(clearTimeout);tms=[]}ST[o.k]=ST[o.k]==='ok'?'x':'ok';hold();paintLinks(true);if(ST[o.k]==='ok')fire(o.k)});
 lk[o.k]={g,q,bx}});
const AC={i:{c:'S',p:SC,col:'#e73c5d'},m:{c:'T',p:TC,col:'#4386c3'},d:{c:'V',p:VC,col:'#00bba9'}};
const sg=mk('g',{class:'sg'});Object.values(lk).forEach(l=>svg.insertBefore(l.g,cg.S));
[[-Math.PI/2,'#00bba9'],[Math.PI/6,'#4386c3'],[5*Math.PI/6,'#e73c5d']].forEach(([a0,col],n)=>{let d='';for(let j=40;j>=0;j--){const t=j/40,r=157*t,an=a0-1.6*(1-t)*(1-t);d+=(j<40?'L':'M')+(500+r*Math.cos(an)).toFixed(1)+' '+(500+r*Math.sin(an)).toFixed(1)}
 const gr=mk('linearGradient',{id:'ga'+n,gradientUnits:'userSpaceOnUse',x1:500+157*Math.cos(a0),y1:500+157*Math.sin(a0),x2:500,y2:500},svg.querySelector('defs'));
 mk('stop',{offset:.6,'stop-color':col},gr);mk('stop',{offset:.95,'stop-color':'#f1f5f9'},gr);
 ['sn halo','sn'].forEach(c=>mk('path',{class:c,d,pathLength:1},sg).style.stroke='url(#ga'+n+')')});
mk('circle',{class:'pls',cx:500,cy:500,r:10},sg);mk('circle',{class:'hub',cx:500,cy:500,r:9},sg);const stg=mk('g',{class:'st'},sg);['er','ec','ew'].forEach(c=>TX('Signature',500,720,'middle',c,stg));
const fx=mk('g',{id:'fx'});
function ripple(x,y,col,r0,s){if(RM)return;const e=mk('circle',{class:'rp',cx:x,cy:y,r:r0},fx);e.style.setProperty('--hc',col);e.style.setProperty('--rs',s||3.6);setTimeout(()=>e.remove(),760)}
function fire(k){const l=lk[k];if(!l||RM)return;l.bx.classList.remove('go');void l.bx.getBoundingClientRect();l.bx.classList.add('go');setTimeout(()=>l.bx.classList.remove('go'),550);setTimeout(()=>ripple(l.q[0],l.q[1],'var(--sig)',7*U,3.4),500)}
function oc(){if(RM)return;sg.classList.remove('oc');void sg.getBoundingClientRect();sg.classList.add('oc');ripple(500,500,'var(--sig)',40,4.5);setTimeout(()=>ripple(500,500,'#fff',40,3.2),260);glitch()}
const mw=$('mw');let cam=FR[0].slice(),tgt=FR[0].slice(),raf=0;
let PX=430;
function measure(){PX=svg.getBoundingClientRect().width||PX}
function setU(w){U=w/PX;svg.style.setProperty('--u',U.toFixed(3));svg.style.setProperty('--ut',U.toFixed(3))}
function setT(w){svg.style.setProperty('--ut',(w/PX).toFixed(3))}
function applyCam(full){const w=cam[2],h=w*A;svg.setAttribute('viewBox',cam[0].toFixed(1)+' '+cam[1].toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1));if(full!==false)setU(w);else setT(w)}
function fly(){cancelAnimationFrame(raf);measure();const from=cam.slice(),t0=performance.now(),D=950;
 if(from.every((v,i)=>Math.abs(v-tgt[i])<.5)){mw.classList.remove('fly');applyCam(true);if(st===0)svg.classList.remove('zm');return}
 let sw=0;mw.classList.add('fly');
 (function s(t){const p=Math.max(0,Math.min(1,(t-t0)/D)),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;cam=from.map((v,i)=>v+(tgt[i]-v)*e);if(p>=.5&&!sw){sw=1;setU(tgt[2])}applyCam(false);if(p<1)raf=requestAnimationFrame(s);else{mw.classList.remove('fly');applyCam(true);if(st===0)svg.classList.remove('zm')}})(t0)}
if(window.ResizeObserver)new ResizeObserver(()=>{measure();applyCam(true)}).observe(svg);
const fr=$('fr'),sh=$('sh'),say=$('say'),bar=document.querySelector('.bar');
$('sr').innerHTML=STEPS.map((s,i)=>'<p>Stage '+(i+1)+', '+s.n+': '+s.d+'</p>').join('');
function glitch(){if(RM)return;bar.classList.remove('gin');void bar.offsetWidth;bar.classList.add('gin')}
const GS='#$%&@<>+=*~^_',GE='0123456789ABCDEF',pk=s=>s[(Math.random()*s.length)|0];
let ty=0;
function typ(h,r,acc,edge){clearInterval(ty);fr.style.setProperty('--acc',acc);fr.style.setProperty('--edge',edge);sh.textContent=h;
 if(RM){say.textContent=r;return}
 let n=0;const gk=[...r].map(c=>/[A-Za-z0-9]/.test(c)&&Math.random()<.3?3:0);
 ty=setInterval(()=>{n+=3;let o='';
  for(let i=0;i<Math.min(n,r.length);i++){const a=n-i;o+=gk[i]&&a<gk[i]*3?pk(a<2?GS:GE):r[i]}
  say.textContent=o+(n<r.length?pk(GS):'');
  if(n>=r.length+12){clearInterval(ty);say.textContent=r}},18)}
function scr(g){if(RM)return;g.querySelectorAll('.bt,.bn').forEach(e=>{const f=e.dataset.f||(e.dataset.f=e.textContent);let n=0;const iv=setInterval(()=>{e.textContent=[...f].map((c,i)=>i<n?c:pk(GS+GE)).join('');if(++n>f.length+4){clearInterval(iv);e.textContent=f}},45)})}
function scrSig(){if(RM)return;const ts=[...stg.querySelectorAll('text')],f='Signature';let n=0;ts.forEach(e=>e.textContent=f.replace(/./g,()=>pk(GS+GE)));setTimeout(()=>{const iv=setInterval(()=>{const s=[...f].map((c,i)=>i<n?c:pk(GS+GE)).join('');ts.forEach(e=>e.textContent=s);if(++n>f.length+2){clearInterval(iv);ts.forEach(e=>e.textContent=f)}},70)},500)}
let st=0,tms=[],tm=null,play=true,wasAll=false,tOc=0,tFocus=0,tSay=0,tSig=0;
const later=(f,ms)=>tms.push(setTimeout(f,ms));
function paintLinks(user){let n=0;for(const k in lk){const s=ST[k];lk[k].g.setAttribute('class','lk '+s);if(s==='ok')n++}
 [...$('pips').children].forEach((e,j)=>e.classList.toggle('on',j<n));
 const evt=$('evt');evt.textContent=n+'/3';evt.className=n===3?'hy':'';
 for(const k in AC){const a=AC[k],g=cg[a.c],on=st>=4&&ST[k]==='ok';if(on===g.classList.contains('br'))continue;
  g.classList.toggle('br',on);clearTimeout(a.t);if(on){a.t=setTimeout(()=>ripple(a.p[0],a.p[1],a.col,CORE,3.8),450);setTimeout(()=>scr(g),800)}}
 const all=n===3&&st>=4;svg.classList.toggle('locked',all);
 if(!all||!wasAll){[tOc,tFocus,tSay,tSig].forEach(clearTimeout);svg.classList.remove('focus')}
 if(all&&!wasAll){tOc=setTimeout(oc,2600);tFocus=setTimeout(()=>{svg.classList.add('focus');scrSig()},3300);
  tSay=setTimeout(()=>typ('ALIGN: ','one pattern forms','var(--sig)','#8a3a06'),1500);
  tSig=setTimeout(()=>{typ('SIGNATURE: ',STEPS[5].r,'var(--sig)','#128a4a')},3800)}
 wasAll=all;
 if(user){const bad=LKS.filter(o=>ST[o.k]!=='ok').map(o=>o.l.replace('BRAND ','').toLowerCase());
  if(all)typ('ALIGN: ','all three agree','var(--sig)','#8a3a06');
  else typ('CHECK: ',bad.length===3?'nothing agrees yet':bad.join(' + ')+(bad.length>1?' disagree':' disagrees'),'var(--dim)','#4f6690')}}
function show(i){st=i;tms.forEach(clearTimeout);tms=[];const s=STEPS[i];
 svg.setAttribute('class','s'+i+' zm'+(i>0&&i<4?' zz':'')+(svg.classList.contains('locked')?' locked':'')+(svg.classList.contains('focus')?' focus':''));
 tgt=FR[i].slice();fly();glitch();
 for(const k in cr)cr[k].classList.remove('on','seen');
 if(i===0){const K=['chg','comp','cust','co'];K.forEach((k,j)=>{later(()=>{for(const q in cr)cr[q].classList.remove('on');cr[k].classList.add('on');ripple(CR[j].p[0],CR[j].p[1],CR[j].col,10*U,3.2);K.slice(0,j).forEach(z=>cr[z].classList.add('seen'))},600+j*1800)});later(()=>{for(const q in cr){cr[q].classList.remove('on');cr[q].classList.add('seen')}},600+4*1800)}
 else for(const k in cr)cr[k].classList.add('seen');
 CL.forEach(o=>{cg[o.k].classList.toggle('lit',i>=o.stage||i>=4);cg[o.k].classList.toggle('cur',i===o.stage)});
 if(i<4){for(const k in ST)ST[k]='u'}
 else if(i===4){for(const k in ST)ST[k]='x';const LN={i:['INTEGRITY: ','promise = proof'],m:['IMAGE: ','proof = perception'],d:['IDENTITY: ','perception = identity']};
  ['i','m','d'].forEach((k,j)=>later(()=>{ST[k]='ok';paintLinks(false);fire(k);typ(LN[k][0],LN[k][1],'var(--sig)','#8a3a06')},1500+j*1300));}
 else{for(const k in ST)ST[k]='ok'}
 paintLinks(false);
 if(i!==5)typ(s.h,s.r,'var('+s.a+')',s.e);else if(!svg.classList.contains('focus'))typ('ALIGN: ','all three agree','var(--sig)','#8a3a06');
 $('cn').textContent='0'+(i+1)+'/06';fr.classList.toggle('l',i>=4);
 loop([9000,6000,6000,6000,11000,8500][i]);
}
function loop(ms){clearTimeout(tm);tm=setTimeout(()=>{if(play&&vis&&!document.hidden)show((st+1)%6);else loop(1500)},ms)}
let hd=0;
function hold(){play=false;clearTimeout(tm);clearTimeout(hd);hd=setTimeout(()=>{if(!userPaused){play=true;loop(1500)}},12000)}
let userPaused=false;
const PAUSE_I='<svg viewBox="0 0 12 12"><rect x="2.5" y="1.5" width="2.6" height="9"/><rect x="6.9" y="1.5" width="2.6" height="9"/></svg>',PLAY_I='<svg viewBox="0 0 12 12"><polygon points="3,1.5 10.5,6 3,10.5"/></svg>';
function setPP(){const b=$('bpp');b.innerHTML=userPaused?PLAY_I:PAUSE_I;b.setAttribute('aria-label',userPaused?'Play':'Pause')}
$('bp').onclick=()=>show((st+5)%6);
$('bn').onclick=()=>show((st+1)%6);
$('bpp').onclick=()=>{userPaused=!userPaused;clearTimeout(hd);play=!userPaused;if(play)loop(1200);setPP()};
setPP();
let vis=!window.IntersectionObserver,started=false;
const pz=()=>document.documentElement.classList.toggle('pz',!vis||document.hidden);
function start(){if(started)return;started=true;show(0)}
/* auto-fit: stretch the illustration to whatever height the embed frame has */
function refit(){const w=innerWidth,h=innerHeight;if(!w||h<250)return;const d=$('dc');let m=0;[...d.children].forEach(c=>{m=Math.max(m,c.offsetTop+c.offsetHeight)});
 const other=m+10-svg.getBoundingClientRect().height,nA=Math.max(1,Math.min(2,(h-other)/w));
 if(Math.abs(nA-A)<.005)return;A=nA;mkFR();tgt=FR[st].slice();cam=tgt.slice();applyCam(true)}
addEventListener('resize',refit);
refit();applyCam();
if(window.IntersectionObserver)new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;pz();if(vis)start()},{threshold:.1}).observe($('dc'));else start();
document.addEventListener('visibilitychange',pz);
Object.defineProperty(window,'__H',{get(){const d=$('dc');let m=0;[...d.children].forEach(c=>{m=Math.max(m,c.offsetTop+c.offsetHeight)});return m+10}});
window.__show=i=>{show(i)};window.__setLinks=a=>{a.forEach((s,j)=>ST['imd'[j]]=s);paintLinks(true)};
})();
