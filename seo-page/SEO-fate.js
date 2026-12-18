/* seo-fate.js: "Fate" canvas animation. Frame data (gzipped JSON: glyph rects, colors, frames) lives in seo-fate.bin on R2. */
(function(){
var DATA_URL="https://www.eryc.my.id/assets/seo-page/seo-fate.bin";
fetch(DATA_URL).then(function(r){if(!r.ok)throw new Error("fate data "+r.status);return r.arrayBuffer()})
.then(function(buf){return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text()})
.then(function(t){var P=JSON.parse(t);run(P[0],P[1],P[2])})
.catch(function(e){console.error(e)});
function run(G,C,D){
var A="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſƀƁƂƃƄƅƆƇƈƉƊƋƌƍƎƏƐƑƒƓƔƕƖƗƘƙƚƛƜƝƞƟƠơƢƣƤƥƦƧƨƩƪƫƬƭƮƯưƱƲƳƴƵƶƷƸƹƺƻƼƽƾƿǀǁǂǃǄǅǆǇǈǉǊǋǌǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǝǞǟǠǡǢǣǤǥǦǧǨǩǪǫǬǭǮǯǰǱǲǳǴǵǶǷǸǹǺǻǼǽǾǿȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȜȝȞȟȠȡȢȣȤȥȦȧȨȩȪȫȬȭȮȯȰȱȲȳȴȵȶȷȸȹȺȻȼȽȾȿɀɁɂɃɄɅɆɇɈɉɊɋɌɍɎ",W=33,X0=0,DUR=12000,N=D.length;
var F=D.map(function(s){var g=[],i=0;while(i<s.length){var c=s[i];if(c=="~"){var j=i+1,n="";while(j<s.length&&s[j]>="0"&&s[j]<="9")n+=s[j++];var k=n?+n:1;while(k--)g.push(null);i=j}else{g.push([A.indexOf(c),A.indexOf(s[i+1])]);i+=2}}return g});
var OX=0,OY=0,BW=264,BH=376;var cv=document.getElementById("c"),cx=cv.getContext("2d"),k=1,last=-1;
function fit(){
  var d=window.devicePixelRatio||1,r=Math.min(innerWidth*d/BW,innerHeight*d/BH);
  k=r;
  cv.width=Math.round(BW*k);cv.height=Math.round(BH*k);
  var w=cv.width/d,h=cv.height/d;
  cv.style.width=w+"px";cv.style.height=h+"px";
  cv.style.left=Math.round((innerWidth-w)/2*d)/d+"px";cv.style.top=Math.round((innerHeight-h)/2*d)/d+"px";
  last=-1;
}
function draw(f){
  cx.clearRect(0,0,cv.width,cv.height);var g=F[f];
  for(var i=0;i<g.length;i++){var t=g[i];if(!t)continue;var R=G[t[0]],c=C[t[1]],x=X0+(i%W)*8-OX,y=Math.floor(i/W)*8-OY;
    cx.fillStyle=c[0];cx.globalAlpha=c[1];
    for(var j=0;j<R.length;j++){var r=R[j];var X1=Math.round((x+r[0])*k),Y1=Math.round((y+r[1])*k);cx.fillRect(X1,Y1,Math.round((x+r[0]+r[2])*k)-X1,Math.round((y+r[1]+r[3])*k)-Y1)}}
  cx.globalAlpha=1;
}
function tick(t){var f=Math.floor((t%DUR)/DUR*N);if(f!==last){last=f;draw(f)}requestAnimationFrame(tick)}
addEventListener("resize",fit);fit();requestAnimationFrame(tick);
}
})();
