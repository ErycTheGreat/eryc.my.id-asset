/* seo-entity-matrix.js: SEO + GEO entity matrix (signals > entity > graph > cited answer). */
document.addEventListener("DOMContentLoaded",()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
/* desktop = mouse + big screen */
const DESK=matchMedia('(hover:hover) and (pointer:fine)').matches&&screen.width>=1024;
document.documentElement.classList.toggle('desk',DESK);
const svg=$('svg'),NS='http://www.w3.org/2000/svg';
let mode=innerWidth<=768?'narrow':'wide';
let stage=0,focus=null,tmr=null,play=true,VW=1000,VH=360,U=1,WVH=360,NVH=490;

function fit(){
  const r=svg.getBoundingClientRect();
  const s=Math.min(r.width/VW,r.height/VH);
  if(s>0){U=1/s;svg.style.setProperty('--u',U.toFixed(3));$('pw').style.maxWidth=(VW*s)+'px';sizeNodes();layTitles()}
}
function layTitles(){
  TLG.forEach(({t,ul,hit})=>{
    const b=t.getBBox();if(!b.width)return;
    const y=b.y+b.height+4*U;
    ul.setAttribute('x1',b.x);ul.setAttribute('x2',b.x+b.width);ul.setAttribute('y1',y);ul.setAttribute('y2',y);
    hit.setAttribute('x',b.x-6*U);hit.setAttribute('y',b.y-4*U);hit.setAttribute('width',b.width+12*U);hit.setAttribute('height',b.height+12*U);
  });
}
function sizeNodes(){
  const nw=mode==='narrow'?6.5:6,fs=mode==='narrow'?10.5:11;
  NODES.forEach((row,l)=>row.forEach((n,k)=>{
    const r=nw*U;
    n.nc.setAttribute('r',r);n.nr.setAttribute('r',r*1.9);n.hit.setAttribute('r',Math.max(15*U,r*2));
    n.t.setAttribute('y',n.p.y+r+(fs+3)*U);
  }));
}

/* DATA: each node is [label, definition] */
const LY=[
 {id:'SIGNALS',c:'var(--r)',t:'b',n:[
  ['PAGES','Every URL the crawler can fetch. Raw material only: text with no identity attached yet.'],
  ['MENTIONS','Places your name appears, linked or not. An <i>unlinked mention</i> is still a signal.'],
  ['BACKLINKS','Links from other sites. They vouch for a page, and the anchor text hints at what it is about.'],
  ['SAMEAS','<code>sameAs</code> ties your site to profiles that are also you: socials, Maps, Wikidata. One identity, many addresses.']]},
 {id:'ENTITY',c:'var(--o)',t:'y',n:[
  ['ENTITY NODE','A <i>thing</i>, not a string: your brand as one object the engine can store, ID and reason about.'],
  ['DISAMBIG.','<i>Disambiguation</i> separates you from namesakes. Name, place, category and IDs tell the engine <b>which</b> one you are.'],
  ['ATTRIBUTES','Facts attached to the node: founded, services, area, contact. Each one is a small claim waiting to be verified.']]},
 {id:'GRAPH',c:'var(--c)',t:'',n:[
  ['KNOWLEDGE GRAPH','A database of entities and the relations between them. Search and AI answers read from it, not from raw pages.'],
  ['JSON-LD @GRAPH','You write the nodes and edges yourself in <code>@graph</code>, so the engine reads them instead of guessing.'],
  ['RELATIONS','Edges like <code>offers</code>, <code>founder</code>, <code>areaServed</code>. A node with no edges cannot be reasoned about.']]},
 {id:'CONTEXT',c:'var(--c)',t:'',n:[
  ['CO-OCCURRENCE','Terms that keep appearing near your entity. The engine learns what you are <i>about</i> from the company you keep.'],
  ['EMBEDDINGS','Text turned into vectors. Close in vector space means close in meaning, even with different words.'],
  ['AUTHORITY','<i>Topical authority</i>: depth and coverage on one subject. A linked cluster beats one lonely page.'],
  ['SALIENCE','How central an entity is to a passage. High salience means the page is <b>about</b> you, not just naming you.']]},
 {id:'TRUST',c:'var(--g)',t:'h',n:[
  ['CORROBORATION','Independent sources confirming the same fact. One claim is noise, <b>three</b> agreeing sources are evidence.'],
  ['E-E-A-T','Experience, expertise, authority, trust: the bar that decides whether a claim is safe to repeat.'],
  ['CONSISTENCY','Same name, address, offer and description everywhere. Contradictions cut confidence faster than gaps.']]},
 {id:'ANSWER',c:'var(--aqua)',t:'h',n:[
  ['SERP','Classic ranked results. Entity clarity feeds rich results, knowledge panels and sitelinks.'],
  ['AI OVERVIEW','The generated answer on top of search. It cites sources it is confident about and skips the rest.'],
  ['CITATION','The link or brand name an AI answer credits. This is the <b>GEO</b> win: being named in the answer.'],
  ['RAG','Retrieval-augmented generation: fetch passages first, then write. Clear, corroborated chunks get fetched.']]}
];

const CV=[.22,.31,.48,.61,.74,.91,.98];
const BEATS=[
 {t:'',label:'OVERVIEW /// entity matrix',pt:'ENTITY MATRIX // SIGNAL → GRAPH → ANSWER',pb:'Engines do not read pages, they build a <i>graph</i> of things. <b>6</b> stages turn scattered signals into a trusted <i>entity</i>. Tap any node.'},
 {t:'b',label:'STAGE 1 /// raw signals',pt:'STAGE 1 // RAW SIGNALS → NOISE',pb:'Pages, <code>mentions</code>, backlinks and <code>sameAs</code> links float around unconnected. Confidence is <b>low</b> because nothing says they are one thing.'},
 {t:'y',label:'STAGE 2 /// entity node',pt:'STAGE 2 // SIGNALS → ENTITY NODE',pb:'Scattered signals collapse into one <i>entity node</i>. <i>Disambiguation</i> separates you from namesakes and attributes become checkable claims.'},
 {t:'',label:'STAGE 3 /// knowledge graph',pt:'STAGE 3 // ENTITY → KNOWLEDGE GRAPH',pb:'Your entity gets edges. A <code>@graph</code> in <i>JSON-LD</i> declares what you offer, where you are and who runs it: <b>explicit</b> relations, no guessing.'},
 {t:'',label:'STAGE 4 /// co-occurrence',pt:'STAGE 4 // CO-OCCURRENCE + CONTEXT',pb:'<i>Co-occurrence</i> teaches the engine your topics. <i>Embeddings</i> map meaning, while <i>salience</i> and <i>topical authority</i> decide how central you are.'},
 {t:'h',label:'STAGE 5 /// corroboration',pt:'STAGE 5 // CONTEXT → CORROBORATION',pb:'Independent sources must <i>agree</i>. <i>Corroboration</i> plus consistent <code>E-E-A-T</code> signals lift confidence. <b>Conflicts</b> pull it back down.'},
 {t:'h',label:'STAGE 6 /// cited answer',pt:'STAGE 6 // TRUST → CITED ANSWER',pb:'Confident nodes win the <i>SERP</i> and the <i>AI overview</i>. In <i>RAG</i> they get retrieved and <b>cited</b>. That is <i>GEO</i>: the answer names you.'}
];
const nodeBeat=(l,k)=>({t:LY[l].t,pt:'NODE // '+LY[l].n[k][0],pb:LY[l].n[k][1]});

/* GRAPH */
let NODES=[],EDGES=[],TITLES=[],TLG=[];
const pos=(l,k)=>{
  const n=LY[l].n.length,o=k-(n-1)/2;
  return mode==='narrow'?{x:52+l*99.2,y:30+(NVH-30)/2+2+o*((NVH-90)/3.57)}:{x:90+l*164,y:45+(WVH-45)/2+2+o*((WVH-90)/3.46)};
};
function mk(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent&&parent.appendChild(e);return e}
function drawGraph(){
  VW=mode==='narrow'?600:1000;VH=mode==='narrow'?NVH:WVH;
  svg.setAttribute('viewBox',`0 0 ${VW} ${VH}`);
  ['eg','tg','ng'].forEach(id=>$(id).textContent='');
  fxClear();
  NODES=[];EDGES=[];TITLES=[];TLG=[];
  for(let l=0;l<LY.length-1;l++)LY[l].n.forEach((_,a)=>LY[l+1].n.forEach((__,b)=>{
    const p=pos(l,a),q=pos(l+1,b),mx=(p.x+q.x)/2;
    const d=`M${p.x} ${p.y}C${mx} ${p.y} ${mx} ${q.y} ${q.x} ${q.y}`;
    const c=LY[l+1].c,e=mk('path',{class:'ed',d,stroke:c},$('eg'));
    const gr=mk('path',{class:'gr',d,stroke:c,pathLength:100},$('eg'));
    const ep=mk('path',{class:'ep',d,stroke:c,pathLength:100},$('eg'));
    ep.style.animationDelay='-'+(Math.random()*2.6).toFixed(2)+'s';
    const len=gr.getTotalLength()||Math.hypot(q.x-p.x,q.y-p.y)*1.05;
    EDGES.push({l,a,b,e,gr,ep,len});
  }));
  LY.forEach((L,l)=>{
    const p=pos(l,0),num=String(l+1).padStart(2,'0'),g=mk('g',{class:'tg'},$('tg'));
    g.style.setProperty('--lc',L.c);
    const t=mk('text',{class:'lt',fill:L.c,x:p.x,y:DESK?(mode==='narrow'?22:20):(mode==='narrow'?28:24),'text-anchor':'middle'},g);
    if(DESK){mk('tspan',{x:p.x},t).textContent=num;mk('tspan',{x:p.x,dy:'1.25em'},t).textContent=L.id}
    else t.textContent=num+' '+L.id;
    const ul=mk('line',{class:'tu'},g),hit=mk('rect',{class:'th'},g);
    g.addEventListener('click',()=>pickLayer(l));
    TITLES.push(t);TLG.push({g,t,ul,hit});
  });
  LY.forEach((L,l)=>{NODES[l]=[];L.n.forEach((nn,k)=>{
    const p=pos(l,k),g=mk('g',{class:'nd'},$('ng'));
    g.style.setProperty('--lc',L.c);
    const hit=mk('circle',{class:'hit',cx:p.x,cy:p.y,r:16},g);
    const nr=mk('circle',{class:'nr',cx:p.x,cy:p.y,r:11},g);
    const nc=mk('circle',{class:'nc',cx:p.x,cy:p.y,r:5.5},g);
    const t=mk('text',{class:'nl',x:p.x,y:p.y+18},g);t.textContent=nn[0];
    g.addEventListener('click',()=>pickNode(l,k));
    NODES[l][k]={g,t,nc,nr,hit,p};
  })});
  fit();
}

/* ALIVE FX (set ALIVE=false to turn it all off) */
const ALIVE=true;
let FX=[],pulseT=null,fxReadyAt=0;
function fxClear(){FX=[];$('fx').textContent=''}
function fxHead(e,dur,pulse){
  if(!ALIVE||reduce)return;
  const el=mk('circle',{class:'hd',r:(pulse?2.2:3.2)*U,fill:'#fff',cx:-99,cy:-99},$('fx'));
  el.style.setProperty('--hc',LY[e.l+1].c);
  if(pulse)el.style.opacity=.9;
  FX.push({el,e,dur,pulse,t0:performance.now(),tl:e.gr.getTotalLength()||e.len});
}
function fxRipple(l,k){
  if(!ALIVE||reduce)return;
  const n=NODES[l][k],r=parseFloat(n.nc.getAttribute('r'))||5;
  const el=mk('circle',{class:'rp',cx:n.p.x,cy:n.p.y,r},$('fx'));
  el.style.setProperty('--hc',LY[l].c);
  setTimeout(()=>el.remove(),760);
}
function fxFrame(now){
  for(let i=FX.length-1;i>=0;i--){
    const h=FX[i],p=Math.min(1,Math.max(0,(now-h.t0)/h.dur));
    const pt=h.e.gr.getPointAtLength(h.tl*p);
    h.el.setAttribute('cx',pt.x);h.el.setAttribute('cy',pt.y);
    if(p>=1){h.el.remove();FX.splice(i,1);if(h.pulse)fxRipple(h.e.l+1,h.e.b)}
  }
  requestAnimationFrame(fxFrame);
}
requestAnimationFrame(fxFrame);
function pulseLoop(){
  clearTimeout(pulseT);
  pulseT=setTimeout(()=>{
    if(ALIVE&&!reduce&&!document.hidden&&performance.now()>fxReadyAt){
      const act=stage-1;
      const pool=focus
        ?EDGES.filter(e=>(e.l===focus.l&&e.a===focus.k)||(e.l+1===focus.l&&e.b===focus.k))
        :EDGES.filter(e=>stage===0||e.l+1<=act);
      const n=Math.min(pool.length,Math.random()<.4?2:1);
      for(let i=0;i<n;i++){const e=pool[Math.floor(Math.random()*pool.length)];fxHead(e,e.len/(SPEED*1.5),true)}
    }
    pulseLoop();
  },900+Math.random()*1400);
}

let timers=[];
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
const LINE_ACTIVE=.45;
const SPEED=.13;
function applyStage(s,anim){
  const act=s-1,go=anim&&!reduce;
  timers.forEach(clearTimeout);timers=[];
  fxClear();fxReadyAt=0;
  LY.forEach((L,l)=>{
    const reached=s===0||l<=act,isAct=s>0&&l===act;
    TITLES[l].style.opacity=isAct?1:reached?.7:.3;TLG[l].g.classList.toggle('on',isAct);
    NODES[l].forEach((n,k)=>{
      const wait=isAct&&go;
      const arr=Math.max(0,...EDGES.filter(e=>e.l+1===l&&e.b===k).map(e=>e.len/SPEED));
      n.g.style.opacity=wait?.22:reached?1:.22;
      n.g.classList.remove('act','sel','pp');
      n.t.style.opacity=wait?0:s===0?(mode==='narrow'?0:.6):isAct?1:reached?(mode==='narrow'?0:.5):0;
      if(isAct){
        if(wait)later(()=>{n.g.style.opacity=1;n.t.style.opacity=1;n.g.classList.add('act','pp');fxRipple(l,k)},arr+120);
        else n.g.classList.add('act');
      }
    });
  });
  EDGES.forEach(e=>{
    const tgt=e.l+1,g=e.gr;
    e.e.style.opacity=s===0?.3:.05;
    e.e.style.strokeWidth='calc(var(--u)*.9px)';
    g.style.strokeWidth=`calc(var(--u)*${tgt===act?1.7:1}px)`;
    if(s===0||tgt>act){
      g.style.transition='none';g.style.strokeDashoffset=100;g.style.opacity=0;
      e.ep.classList.toggle('on',s===0);
    }else if(tgt<act){
      g.style.transition='opacity .3s';g.style.strokeDashoffset=0;g.style.opacity=.38;
      e.ep.classList.remove('on');
    }else if(go){
      g.style.transition='none';g.style.strokeDashoffset=100;g.style.opacity=LINE_ACTIVE;
      void g.getBoundingClientRect();
      const dur=e.len/SPEED;
      g.style.transition=`stroke-dashoffset ${dur}ms linear`;
      g.style.strokeDashoffset=0;
      fxHead(e,dur);fxReadyAt=Math.max(fxReadyAt,performance.now()+dur+300);
      e.ep.classList.remove('on');
      later(()=>e.ep.classList.add('on'),dur);
    }else{
      g.style.transition='none';g.style.strokeDashoffset=0;g.style.opacity=LINE_ACTIVE;
      e.ep.classList.add('on');
    }
  });
}
function applyFocus(f){
  const{l,k}=f;
  timers.forEach(clearTimeout);timers=[];
  fxClear();fxReadyAt=0;
  LY.forEach((L,ly)=>{
    TITLES[ly].style.opacity=.3;TLG[ly].g.classList.toggle('on',ly===l);
    NODES[ly].forEach((n,kk)=>{
      const me=ly===l&&kk===k;
      const nb=EDGES.some(e=>(e.l===l&&e.a===k&&e.l+1===ly&&e.b===kk)||(e.l+1===l&&e.b===k&&e.l===ly&&e.a===kk));
      n.g.style.opacity=me||nb?1:.14;
      n.g.classList.remove('act','pp');n.g.classList.toggle('sel',me);
      n.t.style.opacity=me?1:nb?.7:0;
    });
  });
  TITLES[l].style.opacity=1;
  EDGES.forEach(e=>{
    const hit=(e.l===l&&e.a===k)||(e.l+1===l&&e.b===k);
    e.e.style.opacity=hit?LINE_ACTIVE:.03;e.e.style.strokeWidth=`calc(var(--u)*${hit?1.7:.9}px)`;
    e.gr.style.transition='none';e.gr.style.opacity=0;
    e.ep.classList.toggle('on',hit);
  });
}

let cvNow=.22,cvK=0;
function setConf(v){
  const from=cvNow,k=++cvK,t0=performance.now(),col=v<.35?'var(--r)':v<.6?'var(--o)':v<.85?'var(--c)':'var(--g)';
  $('cb').style.width=(v*100)+'%';$('cb').style.background=col;$('cv').style.color=col;
  (function s(t){
    if(k!==cvK)return;
    const p=reduce?1:Math.min(Math.max((t-t0)/700,0),1);
    cvNow=from+(v-from)*(1-Math.pow(1-p,3));$('cv').textContent=cvNow.toFixed(3);
    if(p<1)requestAnimationFrame(s);
  })(t0);
}

/* PANEL */
const pwEl=$('pw'),pnlEl=$('pnl'),ptEl=$('pt'),pbEl=$('pb'),pboxEl=$('pbox');
[...BEATS,...LY.flatMap((L,l)=>L.n.map((_,k)=>nodeBeat(l,k)))].forEach(b=>{
  const g=document.createElement('div');g.className='ghost';g.setAttribute('aria-hidden','true');
  g.innerHTML=`<div class="pt">${b.pt.replace(/&/g,'&amp;')}</div><div class="pb">${b.pb}</div>`;
  pboxEl.appendChild(g);
});

const CPS=90,G_CHANCE=.6,G_CYC=6,G_INT=45,DELAY=100;
const G_START='#$%&@<>+=*~^_',G_END='0123456789ABCDEF';
const pick=s=>s.charAt(Math.floor(Math.random()*s.length));
const cursor=document.createElement('span');cursor.className='cur';
let job=null;
function buildSpans(el,html,out,instant){
  el.textContent='';
  const tpl=document.createElement('template');tpl.innerHTML=html;
  (function walk(src,dst,inb){
    src.childNodes.forEach(n=>{
      if(n.nodeType===3){
        Array.from(n.textContent).forEach(ch=>{const s=document.createElement('span');s.className=instant?'c v':'c';s.textContent=ch;s._ch=ch;s._fast=inb;dst.appendChild(s);if(!instant)out.push(s)});
      }else if(n.nodeType===1){
        const tag=n.tagName.toLowerCase();
        const e=document.createElement(tag);dst.appendChild(e);walk(n,e,inb||tag==='b');
      }
    });
  })(tpl.content,el,false);
}
function startType(pt,pb){
  const spans=[];
  buildSpans(ptEl,pt.replace(/&/g,'&amp;'),spans,true);buildSpans(pbEl,pb,spans,false);
  pnlEl.classList.remove('done');
  if(reduce){spans.forEach(s=>s.className='c v');pnlEl.classList.add('done');job=null;return 0}
  job={spans,len:spans.length,n:0,live:[],st:[],t0:performance.now()+DELAY,
    gk:spans.map(s=>!s._fast&&/[A-Za-z0-9]/.test(s._ch)&&Math.random()<G_CHANCE?G_CYC:0)};
  if(spans[0])spans[0].parentNode.insertBefore(cursor,spans[0]);
  return job.len/CPS*1000+G_CYC*G_INT+DELAY;
}
function frame(now){
  const j=job;
  if(j){
    const el=now-j.t0,n=Math.min(j.len,Math.max(0,Math.floor(el/1000*CPS)));
    for(let i=j.n;i<n;i++){
      const s=j.spans[i];
      if(j.gk[i]){s.className='c g';s.textContent=pick(G_START);j.live.push(i);j.st[i]=0}
      else s.className='c v';
    }
    if(n!==j.n){j.n=n;const t=j.spans[n];if(t)t.parentNode.insertBefore(cursor,t);else pbEl.appendChild(cursor)}
    for(let q=j.live.length-1;q>=0;q--){
      const i=j.live[q],k=j.gk[i],age=el-i*1000/CPS,s=j.spans[i];
      if(age>=k*G_INT){s.textContent=s._ch;s.className='c v r';j.live.splice(q,1)}
      else{const st=Math.floor(age/G_INT);if(st!==j.st[i]){j.st[i]=st;s.textContent=pick(Math.random()<st/k?G_END:G_START)}}
    }
    if(j.n>=j.len&&!j.live.length){pnlEl.classList.add('done');job=null}
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const READ_BASE=1500,READ_PER_WORD=240,READ_MIN=4500;
function setPanel(b){
  pwEl.className='pw'+(b.t?' '+b.t:'');
  pnlEl.classList.remove('gin');void pnlEl.offsetWidth;if(!reduce)pnlEl.classList.add('gin');
  const dur=startType(b.pt,b.pb);
  const words=b.pb.replace(/<[^>]+>/g,'').split(/\s+/).length;
  return dur+Math.max(READ_MIN,READ_BASE+words*READ_PER_WORD);
}

/* CONTROLS */
function next(){goTo((stage+1)%BEATS.length)}
function fpause(){play=false;clearTimeout(tmr)}
/* the viewBox height follows the embed box */
function relayout(){
  const m=innerWidth<=768?'narrow':'wide';
  let redraw=m!==mode;mode=m;
  svg.style.minHeight='';
  const r=svg.getBoundingClientRect();
  if(r.width>0&&r.height>0){
    if(mode==='wide'){
      const v=Math.max(360,Math.min(900,Math.round(1000*r.height/r.width)));
      if(Math.abs(v-WVH)>6){WVH=v;redraw=true}
    }else{
      const v=Math.max(360,Math.min(1100,Math.round(600*r.height/r.width)));
      if(Math.abs(v-NVH)>6){NVH=v;redraw=true}
    }
  }
  if(redraw){drawGraph();if(focus)applyFocus(focus);else applyStage(stage,false)}
  else fit();
}
addEventListener('resize',relayout);
if(window.ResizeObserver)new ResizeObserver(relayout).observe(svg);

function pickNode(l,k){
  fpause();focus={l,k};
  const d=setPanel(nodeBeat(l,k));applyFocus(focus);setConf(CV[l+1]);
  tmr=setTimeout(()=>{play=true;next()},Math.max(12000,d+4000));
}
function pickLayer(l){
  fpause();
  const d=goTo(l+1);
  tmr=setTimeout(()=>{play=true;next()},Math.max(12000,d+4000));
}
function goTo(i){
  stage=i;focus=null;const b=BEATS[i];
  const dwell=setPanel(b);
  applyStage(i,true);setConf(CV[i]);
  if(play)tmr=setTimeout(next,Math.max(dwell,2600));
  return dwell;
}

drawGraph();relayout();
pulseLoop();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
$('cb').style.width='22%';
setTimeout(()=>goTo(0),500);
});
