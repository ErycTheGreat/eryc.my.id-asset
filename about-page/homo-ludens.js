/* homo-ludens.js: glitch bursts (slices, pink/cyan ghosts, letter corruption, skull flash) and a slow float for the Homo Ludens emblem; off for reduced motion. */
(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce)return;
var $=function(id){return document.getElementById(id)};
var rnd=function(a,b){return a+Math.random()*(b-a)};
var main=$('main'),gT=$('gT'),gB=$('gB');
var slices=Array.prototype.slice.call(document.querySelectorAll('.sl'));
var clipRects=slices.map(function(_,k){return document.querySelector('#slc'+k+' rect')});
var sliceStyles=['--a:#1bc7fb;--b:#1bc7fb;--c:#1bc7fb;--ao:.9;--bo:.9;--co:.9;--do:1','--a:#e0287d;--b:#e0287d;--c:#1bc7fb;--ao:.9;--bo:.9;--co:.9;--do:1','--a:#00fcf4;--b:#00fcf4;--c:#1bc7fb;--ao:.85;--bo:.85;--co:.9;--do:1'];
slices.forEach(function(sl,k){sl.firstElementChild.setAttribute('style',sliceStyles[k%3])});
setInterval(function(){
if(document.hidden)return;
main.style.setProperty('--co',Math.random()<.12?rnd(.25,.4).toFixed(2):rnd(.55,.78).toFixed(2));
},110);
var mainClipP=$('mainClipP');
/* text corruption: swap a few letters for halfwidth katakana and symbols during a burst */
var wmT=$('wmT'),WORD='HOMO LUDENS',JUNK='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ01#%&$@/<>';
function corrupt(){var a=WORD.split(''),k=1+((Math.random()*3)|0);while(k--){var p=(Math.random()*a.length)|0;if(a[p]!==' ')a[p]=JUNK[(Math.random()*JUNK.length)|0];}wmT.textContent=a.join('');}
function glitchOn(){
var n=3+((Math.random()*3)|0),holes='';
slices.forEach(function(sl,k){
if(k<n){var y=rnd(10,297),h=rnd(4,18),dx=rnd(8,22)*(Math.random()<.5?-1:1);
clipRects[k].setAttribute('y',y.toFixed(1));clipRects[k].setAttribute('height',h.toFixed(1));
sl.firstElementChild.setAttribute('transform','translate('+dx.toFixed(1)+' 0)');
sl.setAttribute('visibility','visible');
holes+='M-200 '+y.toFixed(1)+'H900V'+(y+h).toFixed(1)+'H-200Z';}
else sl.setAttribute('visibility','hidden');});
mainClipP.setAttribute('d','M-200 -200H900V800H-200Z'+holes);
main.setAttribute('clip-path','url(#mainClip)');
var g=rnd(4,8);
gT.setAttribute('transform','translate('+(-g).toFixed(1)+' 0)');gB.setAttribute('transform','translate('+g.toFixed(1)+' 0)');
gT.setAttribute('opacity',rnd(.75,1).toFixed(2));gB.setAttribute('opacity',rnd(.7,1).toFixed(2));
corrupt();
}
function glitchOff(){wmT.textContent=WORD;main.removeAttribute('clip-path');gT.setAttribute('opacity',0);gB.setAttribute('opacity',0);slices.forEach(function(sl){sl.setAttribute('visibility','hidden')});}
/* skull flash: every burst swaps the monkey face for a skull */
var skullG=$('skull'),faceEls=[document.querySelector('#emb .h'),$('eyeL'),$('eyeR'),$('nose')];
function skullOn(on){skullG.setAttribute('display',on?'inline':'none');faceEls.forEach(function(e){if(on)e.setAttribute('display','none');else e.removeAttribute('display');});}
function burst(){var dur=rnd(140,300),t0=performance.now(),sk=true;if(sk){dur=rnd(260,420);skullOn(true);}(function tick(){if(performance.now()-t0>dur){glitchOff();skullOn(false);return;}glitchOn();setTimeout(tick,rnd(45,90));})();}
(function loop(){setTimeout(function(){if(!document.hidden)burst();loop();},rnd(3500,7000));})();
window.__logoBurst=burst;
/* emblem float (eye + nose animation removed) */
var emb=$('emb'),mLast=0,pb='';
function monkey(now){
requestAnimationFrame(monkey);
if(document.hidden||now-mLast<33)return;mLast=now;
var eb='translate(180 '+(124+Math.sin(now/900)*1.8).toFixed(2)+') scale(1.5) translate(-180 -124)';
if(eb!==pb){emb.setAttribute('transform',eb);pb=eb;}
}
requestAnimationFrame(monkey);
})();
