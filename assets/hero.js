(function(){"use strict";
var cv=document.getElementById("hx-cv"),r=document.getElementById("cr-r");if(!cv||!r){return;}
var g=cv.getContext("2d"),W=0,H=0,calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* t along the route, feet, sign text, link, link text */
var P=[[-.12,5150],[0,5280,"Denver","/cities/","City guides"],[.09,7200],[.15,7526,"Idaho Springs","/mountain-move-planner/","Plan the climb"],[.21,8530],[.28,11158,"Eisenhower Tunnel","/i-70-chain-law/","Chain law"],[.35,9097,"Frisco","/cities/breckenridge/","Summit County moves"],[.425,10666,"Vail Pass","/i-70-chain-law/","Chain law"],[.5,8150,"Vail","/cities/vail-and-eagle-county/","Vail Valley moves"],[.6,6600],[.7,5761,"Glenwood Springs","/mountain-town-moves/","Mountain towns"],[.82,5350],[1,4583,"Grand Junction","/cities/grand-junction/","Grand Junction moves"],[1.12,4700]];
function alt(t){if(t<=P[0][0]){return P[0][1];}for(var i=1;i<P.length;i++){if(t<=P[i][0]){var a=P[i-1],b=P[i],k=(t-a[0])/(b[0]-a[0]);k=(1-Math.cos(k*Math.PI))/2;return a[1]+(b[1]-a[1])*k;}}return P[P.length-1][1];}
function rug(t){return Math.sin(t*170)*50+Math.sin(t*391+1)*26;}
var t=0,tx=0,SPAN=.3,TX=.6,amp=0,base=0,raf=0,auto=!calm,dir=1,last=0,vis=true,hold=0;
function X(u){return (u-t)/SPAN*W+W*TX;}
function Y(u){return base-(alt(u)-4500)/6700*amp;}
function ridge(seed,par,top,h,c,snow){var pts=[],i,x,s=W/46;g.beginPath();g.moveTo(-5,H);for(i=-1;i<=47;i++){x=i*s;var u=(x/W+t*par)*seed,n=Math.abs(Math.sin(u*3.1+seed))*.55+Math.abs(Math.sin(u*7.3+seed*2))*.3+Math.abs(Math.sin(u*15.7))*.15,y=top+h*(1-n);pts.push([x,y,n]);g.lineTo(x,y);}g.lineTo(W+5,H);g.fillStyle=c;g.fill();
 if(snow){g.fillStyle="#fff";pts.forEach(function(p,i){var a=pts[i-1],b=pts[i+1];if(!a||!b||p[1]>a[1]||p[1]>b[1]||p[2]<.55){return;}var d=h*.16,xa=p[0]-(p[0]-a[0])*Math.min(1,d/Math.max(1,a[1]-p[1])),ya=p[1]+Math.min(d,a[1]-p[1]),xb=p[0]+(b[0]-p[0])*Math.min(1,d/Math.max(1,b[1]-p[1])),yb=p[1]+Math.min(d,b[1]-p[1]);g.beginPath();g.moveTo(p[0],p[1]-1);g.lineTo(xb,yb);g.lineTo(p[0]+(xb-p[0])*.35,p[1]+d*.55);g.lineTo(p[0],p[1]+d*.95);g.lineTo(p[0]-(p[0]-xa)*.4,p[1]+d*.5);g.lineTo(xa,ya);g.fill();});}}
function pine(x,y,h,s){g.fillStyle="#5a3a1e";g.fillRect(x-h*.04,y-h*.14,h*.08,h*.16);for(var i=0;i<3;i++){g.fillStyle=["#17603a","#1f7a4a","#28945b"][i];g.beginPath();g.moveTo(x-h*(.25-i*.055),y-h*(.1+i*.25));g.lineTo(x,y-h*(.55+i*.225));g.lineTo(x+h*(.25-i*.055),y-h*(.1+i*.25));g.fill();if(s){g.fillStyle="#fff";g.beginPath();g.moveTo(x-h*.07,y-h*(.41+i*.225));g.lineTo(x,y-h*(.56+i*.225));g.lineTo(x+h*.07,y-h*(.41+i*.225));g.fill();}}}
function aspen(x,y,h){g.fillStyle="#fff";g.fillRect(x-h*.03,y-h*.6,h*.06,h*.62);g.fillStyle="#ffb21a";g.beginPath();g.ellipse(x,y-h*.68,h*.17,h*.3,0,0,7);g.fill();g.fillStyle="#ffd152";g.beginPath();g.ellipse(x-h*.04,y-h*.75,h*.09,h*.16,0,0,7);g.fill();}
function truck(){var s=Math.max(46,Math.min(84,W*.06)),x=X(t),e=.004,y=Y(t),sl=Math.atan2(Y(t+e)-Y(t-e),X(t+e)-X(t-e));g.save();g.translate(x,y);g.rotate(sl);g.scale(s/60,s/60);
 g.fillStyle="#fff";g.fillRect(-52,-56,70,46);g.fillStyle="#2f6b3a";g.fillRect(-52,-40,70,12);g.fillStyle="#4cc9f0";g.fillRect(-52,-28,70,5);
 g.fillStyle="#e4572e";g.beginPath();g.moveTo(20,-10);g.lineTo(20,-46);g.lineTo(38,-46);g.lineTo(48,-28);g.lineTo(56,-26);g.lineTo(56,-10);g.fill();g.fillStyle="#cdf3ff";g.beginPath();g.moveTo(26,-41);g.lineTo(36,-41);g.lineTo(43,-28);g.lineTo(26,-28);g.fill();
 g.fillStyle="#18241a";g.fillRect(-52,-12,108,5);[-36,-20,40].forEach(function(q){g.fillStyle="#18241a";g.beginPath();g.arc(q,-6,8.5,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(q,-6,3.2,0,7);g.fill();});g.restore();}
function draw(){var a=alt(t),k=Math.max(0,Math.min(1,(a-7500)/3600)),sk=g.createLinearGradient(0,0,0,base);
 sk.addColorStop(0,k>.5?"#8ed8ff":"#8fdcf5");sk.addColorStop(.6,"#ffe9bd");sk.addColorStop(1,"#ffc98a");g.fillStyle=sk;g.fillRect(0,0,W,H);
 g.fillStyle="#fff6cf";g.beginPath();g.arc(W*(.47-t*.12),H*.40,Math.min(W,H)*.06,0,7);g.fill();
 var top=W<981?H-330:H*.40;ridge(1.7,.18,top,H*.24,"#b9a5dd",true);ridge(2.6,.42,top+H*.09,H*.24,"#8f86cc",true);ridge(4.1,.8,top+H*.2,H*.2,"#5f8fa8",false);
 var i,u,n=Math.ceil(W/9);
 g.beginPath();g.moveTo(-5,H);for(i=-1;i<=n+1;i++){u=t+((i*9)/W-TX)*SPAN;g.lineTo(i*9,Y(u));}g.lineTo(W+5,H);var gd=g.createLinearGradient(0,base-amp,0,H);gd.addColorStop(0,"#f4fbff");gd.addColorStop(.16,"#e4f3ee");gd.addColorStop(.3,"#7dbf77");gd.addColorStop(.62,"#5aa35c");gd.addColorStop(.86,"#d58e52");gd.addColorStop(1,"#b96b3b");g.fillStyle=gd;g.fill();
 /* trees behind the road, then the road, then trees in front */
 function trees(front){for(var j=Math.floor((t-TX*SPAN-.02)/.0062);j<(t+(1-TX)*SPAN+.02)/.0062;j++){var h1=Math.abs(Math.sin(j*12.9898)*43758.5)%1,h2=Math.abs(Math.sin(j*78.233)*9631.7)%1;if((h1>.5)!==front){continue;}var uu=(j+h2*.8)*.0062,A=alt(uu);if(A<5900||A>11400||h2>.86){continue;}var x=X(uu),y=Y(uu)+(front?26+h2*amp*.32:-3),h=(front?58:40)*(W<700?.72:1)*(.75+h1*.5);if(A>7600&&A<9900&&h2<.36){aspen(x,y,h);}else{pine(x,y,h,A>9500);}}}
 trees(false);
 g.lineWidth=W<700?13:17;g.strokeStyle="#3f4a55";g.beginPath();for(i=-1;i<=n+1;i++){u=t+((i*9)/W-TX)*SPAN;g.lineTo(i*9,Y(u)+5);}g.stroke();g.lineWidth=2.4;g.strokeStyle="#ffd23f";g.setLineDash([16,13]);g.lineDashOffset=t/SPAN*W;g.stroke();g.setLineDash([]);
 g.textAlign="center";g.textBaseline="middle";P.forEach(function(p){if(!p[2]){return;}var x=X(p[0]+.012);if(x>W+160||x<(W<981?-90:W*.44)){return;}var y=Y(p[0]+.012),f=W<700?13:16;g.font="800 "+f+"px system-ui,sans-serif";var w=g.measureText(p[2]).width+22,yy=y-(W<981?74:88);g.fillStyle="#18241a";g.fillRect(x-2.5,yy,5,y-yy);g.fillStyle="#0a7a43";g.fillRect(x-w/2,yy-f,w,f*2);g.strokeStyle="#fff";g.lineWidth=2;g.strokeRect(x-w/2+3,yy-f+3,w-6,f*2-6);g.fillStyle="#fff";g.fillText(p[2],x,yy+1);});
 truck();trees(true);
 if(k>.35){g.fillStyle="#fff";for(i=0;i<70*k;i++){var sx=((i*97.3+last*.03*(1+i%3*.4))%(W+40))-20,sy=((i*53.7+last*.05*(1+i%4*.3))%H);if(sy<H*.3&&sx<W*.5){continue;}g.beginPath();g.arc(sx,sy,1.4+i%3*.7,0,7);g.fill();}}}
var nE=document.getElementById("cr-n"),pE=document.getElementById("cr-p"),aE=document.getElementById("cr-a"),near="";
function hud(){nE.textContent=(Math.round(alt(t)/10)*10).toLocaleString("en-US");var b=null;P.forEach(function(p){if(p[2]&&(!b||Math.abs(p[0]-t)<Math.abs(b[0]-t))){b=p;}});if(b[2]!==near){near=b[2];pE.textContent=(Math.abs(b[0]-t)<.02?"":"Near ")+b[2];aE.href=b[3];aE.textContent=b[4];}if(Math.abs(b[0]-t)<.012){nE.textContent=b[1].toLocaleString("en-US");pE.textContent=b[2];}}
function size(){var b=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);var m=W<981;SPAN=m?.17:.3;TX=m?.5:.6;base=H-(m?62:H*.15);amp=m?165:H*.33;draw();}
function loop(n){raf=0;var dt=Math.min(.05,(n-last)/1000);last=n;if(auto){if(hold>0){hold-=dt;}else{tx+=dt*.03;if(tx>=1){tx=1;auto=false;}}r.value=Math.round(tx*1000);}t+=(tx-t)*Math.min(1,dt*6);draw();hud();play();}
function play(){if(!raf&&vis&&!calm&&!document.hidden){raf=requestAnimationFrame(loop);}}
r.addEventListener("input",function(){auto=false;tx=+r.value/1000;if(calm){t=tx;draw();hud();}});
window.addEventListener("resize",size);document.addEventListener("visibilitychange",function(){last=performance.now();play();});
if("IntersectionObserver" in window){new IntersectionObserver(function(e){vis=e[0].isIntersecting;last=performance.now();play();}).observe(cv);}
if(calm){t=tx=.28;r.value=280;}else{tx=t=.1;}
size();hud();last=performance.now();play();
})();
