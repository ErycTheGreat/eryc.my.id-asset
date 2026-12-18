/* seo-earn-trust.js: Earn / Trust With Evidence network graph (co-occurrence, corroboration, verifiable signals, topical authority). */
const CELL=true;
const TXT=true;
const PULSE_MS=2600;
const TEXT={
 C:'YOU',
 A:'',a1:'SEO',a2:'GEO',a3:'CDN',a4:'schema',a5:'speed',a7:'your site',a8:'entity',h:'off-site',h1:'social',h2:'forums',h3:'talks',r1:'reviews',r2:'media',l1:'backlinks',
 B:'proof',b1:'numbers',b2:'dated',b3:'results',b4:'code',b5:'original',
 m:'profiles',n:'directory',D:'reference',E:'cited',e1:'guides',H:'depth',s1:'tutorials',s2:'FAQ',s3:'cases',s4:'docs',s5:'notes'
};
const SIDE={a1:'U',a2:'U',a8:'U',h1:'U',b1:'U',b2:'U',D:'U',a3:'L',B:'UL',b5:'L',n:'L',s1:'L',h:'L',s2:'L',r1:'L',r2:'L',a7:'R',E:'R',e1:'R',H:'R',s4:'R',s5:'R'};
const P={A:[250,92],a1:[195,35],a2:[232,46],a3:[194,70],a4:[187,112],a5:[179,187],a7:[269,170],a8:[288,70],h:[315,139],h1:[357,65],h2:[366,114],B:[508,91],b1:[518,47],b2:[570,34],b3:[569,92],b4:[551,129],b5:[505,136],C:[283,237],m:[345,258],n:[386,307],D:[410,244],E:[488,216],e1:[493,254],H:[470,294],s1:[406,355],s2:[445,377],s3:[478,365],s4:[508,340],s5:[530,313],h3:[385,160],r1:[228,218],r2:[225,262],l1:[290,320]};
const X0=144,VW=476,VH0=388;
let VH=VH0; /* current viewBox height, changed by FIT below */
document.getElementById('svg').setAttribute('viewBox',`${X0} 6 ${VW} ${VH}`);
const L=s=>s.split(' ').map(x=>x.split('-'));
const U=L('A-a1 A-a2 A-a3 A-a4 A-a5 A-a7 A-a8 A-h h-h1 h-h2 h-h3 a7-C C-r1 C-r2 C-l1 C-b5 b5-B B-b1 b1-b2 b1-b3 B-b4');
const R=L('m-C C-m n-m n-D D-E E-D e1-D H-D H-e1 e1-H H-n s1-D s1-H s2-D s2-H s3-H s4-H s5-H');
const ALL=['#4386c3','#00bba9','#eab308','#e73c5d'],KEY=['A','C','B','D'];
const M=[
 ['OVERVIEW','#1bc7fb','EARN // TRUST WITH EVIDENCE','<i>Earn</i> is building trust with evidence: <b>real numbers</b>, <b>working code</b>, and what others say about <i>you</i>, the entity in the middle.',[]],
 ['CO-OCCURRENCE','#4386c3','STEP 1 // CO-OCCURRENCE','Your name keeps appearing next to the <i>right topics</i>, on your site and, <b>more importantly, beyond it</b>.',L('a1-A a2-A a3-A a4-A a5-A A-a7 a7-C a8-A h-A'),'A'],
 ['CORROBORATION','#00bba9','STEP 2 // CORROBORATION','<i>Independent sources</i> (reviews, media, backlinks) <b>confirm</b> what you say about yourself. Self-made profiles count for less.',L('a7-C b5-C m-C n-m r1-C r2-C l1-C'),'C'],
 ['VERIFIABLE SIGNALS','#eab308','STEP 3 // VERIFIABLE SIGNALS','<b>First-hand</b> work with <b>real, dated numbers</b> that anyone can <i>check</i>. Verifiable, so costly to fake, unlike self-claims.',L('b1-B b4-B B-b5 b5-C b2-b1 b3-b1'),'B'],
 ['TOPICAL AUTHORITY','#e73c5d','STEP 4 // TOPICAL AUTHORITY','Sustained <i>depth</i> on your subject, built on steps 1 to 3, until you become <b>the reference</b>.',R.filter(e=>e[0]!='D').concat([['D','E']]),'D']
];
const $=id=>document.getElementById(id),svg=$('svg');if(TXT)svg.classList.add('tx');
const DESK=matchMedia('(hover:hover) and (pointer:fine)').matches&&screen.width>=1024;
document.documentElement.classList.toggle('desk',DESK);
const el=(t,a,p=svg)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const rad=n=>n=='C'?17:n=='D'?18:n=='E'?15:n=='H'?12:'ABC'.includes(n)?12:7;
const defs=el('defs',{});
const marker=(id,fill)=>el('path',{d:'M0 1L8 4L0 7L2 4z',fill},el('marker',{id,viewBox:'0 0 8 8',refX:8,refY:4,markerWidth:6,markerHeight:6,markerUnits:'userSpaceOnUse',orient:'auto-start-reverse'},defs));
marker('ar','#41527a');const tip=marker('fl','#fff');
const line=(a,b,at,p)=>{const[x,y]=P[a],[u,v]=P[b],d=Math.hypot(u-x,v-y),s=(rad(a)+.8)/d,t=(rad(b)+.8)/d;return el('line',{x1:x+(u-x)*s,y1:y+(v-y)*s,x2:u-(u-x)*t,y2:v-(v-y)*t,...at},p)};
U.forEach(([a,b])=>line(a,b,{stroke:'#41527a'}));
const flow=el('g',{}),N={},T={};
function decrypt(n){if(!TXT||still)return;const t=T[n],f=TEXT[n]||'';if(!f)return;clearInterval(t._id);let k=0;t._id=setInterval(()=>{k++;t.textContent=k>=9?f:[...f].map((ch,i)=>ch==' '||i<k*f.length/9?ch:rnd()).join('');if(k>=9)clearInterval(t._id)},40)}
const C={},NG=[];let curKey=null;
function decor(n,x,y){const r=rad(n),key=KEY.includes(n),g=el('g',{'pointer-events':'none'});g.style.transformBox='fill-box';g.style.transformOrigin='center';
 const cy=el('circle',{cx:x,cy:y,r:r-1.2,fill:'#41527a','fill-opacity':.05},g),nr=key?r*.42:Math.max(1.8,r*.3);
 const nuc=n=='C'?null:el('circle',{cx:x,cy:y,r:nr,fill:'#41527a',class:'nuc'},g),rings=[];
 const ring=(rr,da,cls,w)=>rings.push(el('circle',{cx:x,cy:y,r:rr,fill:'none','stroke-width':w,'stroke-dasharray':da,class:'rot '+cls},g));
 const arc=rr=>{const c=2*Math.PI*rr;return (c/10).toFixed(1)+' '+(c/3-c/10).toFixed(1)};
 if(key){ring(r+2.5,'1.5 3.4','',.8);ring(r+5,arc(r+5),'ccw',1.1)}
 C[n]={g,cy,nuc,nr,rings,key,st:null,k:null}}
function ripple(n,c){const[x,y]=P[n],e=el('circle',{cx:x,cy:y,r:rad(n),fill:'none',stroke:c,'stroke-width':1.2},fx);e.style.transformBox='fill-box';e.style.transformOrigin='center';e.animate([{transform:'scale(1)',opacity:.9},{transform:'scale(2.8)',opacity:0}],{duration:650,easing:'ease-out'}).onfinish=()=>e.remove()}
function flash(n){const o=C[n];if(o&&o.nuc)o.nuc.animate([{transform:`scale(${o.key?1.5:2.6})`},{transform:'scale(1)'}],{duration:420,easing:'ease-out'})}
function popDecor(n){const o=C[n];if(o)o.g.animate([{transform:'scale(.4)'},{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'})}
function packet(a,b,c,dur){const[x1,y1]=P[a],[x2,y2]=P[b],d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/d,uy=(y2-y1)/d,ra=rad(a)+1,len=d-ra-rad(b)-1,deg=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
 const g=el('g',{transform:`translate(${x1+ux*ra} ${y1+uy*ra}) rotate(${deg})`},fx),e=el('ellipse',{rx:3,ry:3,fill:c,style:`filter:drop-shadow(0 0 4px ${c})`},g);
 e.animate([{transform:'translateX(0px) scale(1.7,.6)',opacity:.3},{transform:`translateX(${len*.5}px) scale(1.5,.7)`,opacity:1,offset:.5},{transform:`translateX(${len}px) scale(.6,.6)`,opacity:.9}],{duration:dur,easing:'ease-in-out'}).onfinish=()=>g.remove()}
const DIR=new Set(['m-C','D-E','e1-H']),SL={};
function links(list,at,p,one){const out=[],has=(a,b)=>list.some(e=>e[0]==a&&e[1]==b),done=new Set();list.forEach(([a,b])=>{if(done.has(b+'-'+a))return;done.add(a+'-'+b);const bi=has(b,a);if(bi&&one){if(!DIR.has(a+'-'+b)&&DIR.has(b+'-'+a)){[a,b]=[b,a]}out.push({ln:line(a,b,at,p),a,b});return}const ln=line(a,b,bi?{...at,'marker-start':at['marker-end']}:at,p);if(p===svg){ln._k=a+'-'+b;ln._ms=ln.getAttribute('marker-start');ln._me=ln.getAttribute('marker-end');SL[a+'-'+b]=ln;SL[b+'-'+a]=ln}else out.push({ln,a,b})});return out}
links(R,{stroke:'#41527a','marker-end':'url(#ar)'},svg);svg.appendChild(flow);
const GAP=n=>KEY.includes(n)?7.5:3,HALF=4;
const lp=(n,x,y)=>{const s=SIDE[n],o=rad(n)+GAP(n),d=o*.71;return s=='L'?{x:x-o,y}:s=='R'?{x:x+o,y}:s=='U'?{x,y:y-o-HALF}:s=='UL'?{x:x-d,y:y-d-HALF*.6}:{x,y:y+o+HALF}};
for(const n in P){const[x,y]=P[n];N[n]=el('circle',{cx:x,cy:y,r:rad(n),fill:'#060522','stroke-width':1.6});if(CELL)decor(n,x,y);
 const t=el('text',n=='C'?{x,y,class:'nt'}:{...lp(n,x,y),class:'nn',style:'text-anchor:'+(SIDE[n]=='L'||SIDE[n]=='UL'?'end':SIDE[n]=='R'?'start':'middle')});t.textContent=TEXT[n]||'';t.style.transition='opacity .3s';T[n]=t}
const NZ=[['stuffing',270,26,'R','A'],['fake reviews',203,330,'D','C'],['self-claims',470,25,'L','B'],['buzzwords',540,170,'R','B'],['thin pages',440,195,'TR','D']];
const nz=el('g',{opacity:.35,style:'filter:none'});
NZ.forEach(([txt,x,y,sd,to])=>{const ng=el('g',{},nz);NG.push(ng);const[tx,ty]=P[to],d=Math.hypot(tx-x,ty-y),s=6/d,q=(rad(to)+1)/d;el('line',{x1:x+(tx-x)*s,y1:y+(ty-y)*s,x2:tx-(tx-x)*q,y2:ty-(ty-y)*q,stroke:'#454a55','stroke-dasharray':'2 3'},ng);
 el('circle',{cx:x,cy:y,r:5.5,fill:'#060522',stroke:'#5a606d','stroke-width':1.4,'stroke-dasharray':'4 2.5 1.5 3'},ng);
 const t=el('text',{x:sd=='R'?x+9:sd=='L'?x-9:sd=='TR'?x+6:sd=='TL'?x-6:x,y:sd=='U'?y-13:sd=='D'?y+13:sd=='TL'||sd=='TR'?y-11:y,class:'nn'},ng);t.textContent=txt;t.style.cssText='filter:none;fill:#7c8290;font-weight:500;letter-spacing:.06em;font-size:max(9px,min(calc(var(--u)*9px),11px));text-anchor:'+(sd=='R'||sd=='TR'?'start':sd=='L'||sd=='TL'?'end':'middle')});
const fx=el('g',{'pointer-events':'none'});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(CELL){(function sync(){for(const n in C){const o=C[n],st=N[n].getAttribute('stroke')||'#41527a',k=n==curKey;if(st===o.st&&k===o.k)continue;o.st=st;o.k=k;const act=st!=='#41527a';o.cy.setAttribute('fill',st);o.cy.setAttribute('fill-opacity',act?.16:.05);if(o.nuc){o.nuc.setAttribute('fill',st);o.nuc.setAttribute('opacity',act?1:.35);o.nuc.setAttribute('r',o.nr*(k?1.3:1));o.nuc.style.filter=act&&o.key?`drop-shadow(0 0 5px ${st})`:''}o.rings.forEach(e=>{e.setAttribute('stroke',st);e.setAttribute('opacity',act?.85:.2)})}requestAnimationFrame(sync)})();
 if(!still)setInterval(()=>NG[Math.random()*NG.length|0].animate([{opacity:1},{opacity:.15},{opacity:1},{opacity:.5},{opacity:1}],{duration:320,easing:'steps(5)'}),3200)}
const SC=[.22,.40,.60,.80,.96];
let tvNow=.22,tvK=0;
function setScore(v){const from=tvNow,k=++tvK,t0=performance.now(),col=v<.35?'#e73c5d':v<.6?'#eab308':v<.85?'#1bc7fb':'#00bba9';$('tb').style.width=(v*100)+'%';$('tb').style.background=col;$('tv').style.color=col;(function s(t){if(k!==tvK)return;const p=still?1:Math.min(Math.max((t-t0)/700,0),1);tvNow=from+(v-from)*(1-Math.pow(1-p,3));$('tv').textContent=tvNow.toFixed(3);if(p<1)requestAnimationFrame(s)})(t0)}
const dd=list=>{const has=(a,b)=>list.some(e=>e[0]==a&&e[1]==b),done=new Set(),o=[];list.forEach(([a,b])=>{if(done.has(b+'-'+a))return;done.add(a+'-'+b);if(has(b,a)&&!DIR.has(a+'-'+b)&&DIR.has(b+'-'+a)){[a,b]=[b,a]}o.push([a,b])});return o};
const levels=list=>{const d=dd(list),bs=new Set(d.map(e=>e[1])),Lv={};d.forEach(([a])=>{if(!bs.has(a))Lv[a]=0});if(!Object.keys(Lv).length&&d[0])Lv[d[0][0]]=0;for(let k=0;k<30;k++)d.forEach(([a,b])=>{if(Lv[a]!==undefined&&Lv[a]+1<30&&(Lv[b]===undefined||Lv[b]<Lv[a]+1))Lv[b]=Lv[a]+1});return Lv};
let gt=[],gk=0;
let cur=0,timer,job;
function show(i,hold){
 cur=i;const[name,c,title,body,edges,key]=M[i];curKey=key||null;
 document.documentElement.style.setProperty('--acc',c);$('pw').style.setProperty('--acc',c);
 $('bl').textContent=name;setScore(SC[i]);
 const on=new Set(edges.flat());
 for(const n in N){const k=KEY.indexOf(n),col=!i?(k<0?'#1bc7fb':ALL[k]):on.has(n)?c:'#41527a';N[n].setAttribute('stroke',col);N[n].style.fill='#060522';N[n].style.filter=n==key?`drop-shadow(0 0 8px ${c})`:''}
 N.C.setAttribute('stroke','#fff');N.C.style.filter='drop-shadow(0 0 9px '+c+')';
 for(const n in T)if(n!='C')T[n].style.opacity=!i?0:on.has(n)||(i==1&&(n=='h1'||n=='h2'||n=='h3'))?1:0;
 flow.textContent='';tip.setAttribute('fill',c);
 Object.values(SL).forEach(l=>{if(l._ms)l.setAttribute('marker-start',l._ms);if(l._me)l.setAttribute('marker-end',l._me)});
 edges.forEach(([a,b])=>{const l=SL[a+'-'+b];if(l&&l._ms)l.removeAttribute(l._k==a+'-'+b?'marker-start':'marker-end')});
 const fl=links(edges,{class:'flow',stroke:c,'marker-end':'url(#fl)'},flow,true);
 gt.forEach(clearTimeout);gt=[];const gk0=++gk;
 if(!still&&i>0){
  const lv=levels(edges),STEP=380,ED=300,D0=150,tm=n=>D0+(lv[n]||0)*STEP;
  for(const n in lv){if(n=='C')continue;
   N[n].setAttribute('stroke','#41527a');N[n].style.fill='#060522';N[n].style.filter='';T[n].style.opacity=0;
   gt.push(setTimeout(()=>{if(gk0!==gk)return;N[n].setAttribute('stroke',c);N[n].style.filter=n==key?`drop-shadow(0 0 8px ${c})`:'';T[n].style.opacity=1;decrypt(n);N[n].style.transformBox='fill-box';N[n].style.transformOrigin='center';N[n].animate([{transform:'scale(.4)'},{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'});if(CELL){ripple(n,c);flash(n);popDecor(n)}},tm(n)))}
  if(i==1){['h1','h2','h3'].forEach(n=>T[n].style.opacity=0);gt.push(setTimeout(()=>{if(gk0!==gk)return;['h1','h2','h3'].forEach(n=>{T[n].style.opacity=1;decrypt(n)})},tm('h')+STEP/2))}
  fl.forEach(({ln,a,b})=>{const x1=+ln.getAttribute('x1'),y1=+ln.getAttribute('y1'),x2=+ln.getAttribute('x2'),y2=+ln.getAttribute('y2');ln.style.visibility='hidden';ln.setAttribute('x2',x1);ln.setAttribute('y2',y1);
   gt.push(setTimeout(()=>{if(gk0!==gk)return;ln.style.visibility='visible';const s=performance.now();(function f(now){if(gk0!==gk)return;const p=Math.min(1,(now-s)/ED),e=.04+.96*(1-Math.pow(1-p,2));ln.setAttribute('x2',x1+(x2-x1)*e);ln.setAttribute('y2',y1+(y2-y1)*e);if(p<1)requestAnimationFrame(f)})(s)},Math.max(0,tm(b)-ED)))});
  if(CELL){fl.forEach(({a,b})=>{gt.push(setTimeout(()=>{if(gk0!==gk)return;packet(a,b,c,ED)},Math.max(0,tm(b)-ED)));if(b=='C')gt.push(setTimeout(()=>{if(gk0!==gk)return;ripple('C',c)},tm(b)))});
   const mx=Math.max(0,...Object.values(lv)),run=()=>{if(gk0!==gk)return;fl.forEach(({a,b})=>gt.push(setTimeout(()=>{if(gk0!==gk)return;packet(a,b,c,ED+80);gt.push(setTimeout(()=>{if(gk0!==gk)return;flash(b);if(b=='C')ripple('C',c)},ED+80))},(lv[a]||0)*STEP*.85)));gt.push(setTimeout(run,PULSE_MS))};
   gt.push(setTimeout(run,D0+(mx+1)*STEP+ED+400))}
 }
 type(title,body);
 clearTimeout(timer);if(!still)timer=setTimeout(()=>show((cur+1)%M.length),hold||6000);
}
const pick=i=>show(i,12000);
M.forEach(m=>{const g=document.createElement('div');g.className='ghost';g.setAttribute('aria-hidden','true');g.innerHTML=`<div class="pt">${m[2]}</div><div class="pb">${m[3]}</div>`;$('pbox').appendChild(g)});
const cursor=document.createElement('span');cursor.className='cur';
const rnd=()=>'#$%&@<>+=*~^_'[Math.random()*13|0];
const GS='#$%&@<>+=*~^_',GE='0123456789ABCDEF',pk=s=>s[Math.random()*s.length|0];
function type(title,body){
 const spans=[];
 const walk=(src,dst,fast)=>src.childNodes.forEach(n=>{
  if(n.nodeType==3)for(const ch of n.textContent){const s=document.createElement('span');s.textContent=ch;s.className=fast||still?'c v':'c';s._ch=ch;s._gk=/[A-Za-z0-9]/.test(ch)&&!dst.closest('b')&&Math.random()<.6?6:0;dst.appendChild(s);if(!fast)spans.push(s)}
  else{const e=document.createElement(n.tagName);dst.appendChild(e);walk(n,e,fast)}});
 [['pt',title],['pb',body]].forEach(([id,h])=>{const t=document.createElement('template');t.innerHTML=h;$(id).textContent='';walk(t.content,$(id),id=='pt')});
 const p=$('pnl');p.classList.remove('gin');void p.offsetWidth;cursor.remove();
 if(still){job=null;return}
 p.classList.add('gin');job={spans,t0:performance.now()+100,n:0,live:[]};if(spans[0])spans[0].before(cursor);
}
(function frame(now){
 if(job){
  const el=now-job.t0,S=job.spans,len=S.length,CPS=90,GI=45,n=Math.min(len,Math.floor(Math.max(0,el)/1000*CPS));
  for(let i=job.n;i<n;i++){const s=S[i];if(s._gk){s.className='c g';s.textContent=pk(GS);s._st=0;job.live.push(i)}else s.className='c v'}
  if(n!==job.n){job.n=n;if(S[n])S[n].before(cursor);else $('pb').appendChild(cursor)}
  for(let j=job.live.length-1;j>=0;j--){const i=job.live[j],s=S[i],k=s._gk,age=el-i*1000/CPS;
   if(age>=k*GI){s.textContent=s._ch;s.className='c v r';job.live.splice(j,1)}
   else{const q=Math.floor(age/GI);if(q!==s._st){s._st=q;s.textContent=pk(Math.random()<q/k?GE:GS)}}}
  if(n>=len&&!job.live.length)job=null;
 }
 requestAnimationFrame(frame);
})(0);
const HIT=KEY.map((k,i)=>{const[x,y]=P[k],h=el('circle',{cx:x,cy:y,r:rad(k)+6,class:'hit'});h.onclick=()=>pick(i+1);return[k,h]});
/* text and tap sizes follow the real on-screen scale, using the current viewBox height */
function relayout(){
 const r=svg.getBoundingClientRect();
 const s=Math.min(r.width/VW,r.height/VH);
 if(s>0){svg.style.setProperty('--u',1/s);$('pw').style.maxWidth=VW*s+'px';HIT.forEach(([n,h])=>h.setAttribute('r',Math.max(15/s,rad(n)+6)))}
}
new ResizeObserver(relayout).observe(svg);
addEventListener('resize',relayout);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
show(0);

/* ===== FIT: spread the nodes vertically to fill the embed box (now also squeezes them on short phone boxes, so the diagram keeps its full width) ===== */
(()=>{
const base={};for(const n in P)base[n]=P[n][1];
const near=(x,y)=>Object.keys(P).reduce((a,b)=>Math.hypot(P[a][0]-x,P[a][1]-y)<=Math.hypot(P[b][0]-x,P[b][1]-y)?a:b);
const fixed=[...svg.querySelectorAll('line')]
 .filter(l=>!flow.contains(l)&&!nz.contains(l))
 .map(l=>[l,near(+l.getAttribute('x1'),+l.getAttribute('y1')),near(+l.getAttribute('x2'),+l.getAttribute('y2'))]);
const set=(l,x,y,u,v,s,t)=>{
 const d=Math.hypot(u-x,v-y);
 l.setAttribute('x1',x+(u-x)*s/d);l.setAttribute('y1',y+(v-y)*s/d);
 l.setAttribute('x2',u-(u-x)*t/d);l.setAttribute('y2',v-(v-y)*t/d);
};
const KMIN=.6,KMAX=1.7; /* raise KMIN to .75 if labels crowd on a very short box */
let k=1;
function stretch(){
 const r=svg.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const next=Math.min(KMAX,Math.max(KMIN,r.height/r.width*VW/VH0));
 if(Math.abs(next-k)<.02){relayout();return}
 k=next;VH=VH0*k;
 const Y=y=>6+(y-6)*k;
 svg.setAttribute('viewBox',`${X0} 6 ${VW} ${VH}`);
 for(const n in P){
  const y=P[n][1]=Y(base[n]);
  N[n].setAttribute('cy',y);
  T[n].setAttribute('y',n=='C'?y:y+lp(n,0,0).y);
  if(C[n])C[n].g.querySelectorAll('circle').forEach(c=>c.setAttribute('cy',y));
 }
 HIT.forEach(([n,h])=>h.setAttribute('cy',P[n][1]));
 fixed.forEach(([l,a,b])=>set(l,...P[a],...P[b],rad(a)+.8,rad(b)+.8));
 NZ.forEach(([,x,y,sd,to],i)=>{
  const g=NG[i],ny=Y(y),dy=sd=='U'?-13:sd=='D'?13:sd=='TL'||sd=='TR'?-11:0;
  g.querySelector('circle').setAttribute('cy',ny);
  g.querySelector('text').setAttribute('y',ny+dy);
  set(g.querySelector('line'),x,ny,...P[to],6,rad(to)+1);
 });
 relayout();
 show(cur);
}
new ResizeObserver(stretch).observe(svg);
stretch();
})();
