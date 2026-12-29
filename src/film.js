// The film: five shots, everything is a function of time, so any frame can be drawn on its own.
import*as E from'./engine.js';import{onWing}from'./bird.js';
const{V,wing,birdLines,mix,ss,sat,heat,rnd,rg,L:_}=E,TAU=6.28318;
const CUT=[0,3.7,4.9,6.5,8.1,9.7,11.3,17],TB=11.3,END=17;let NAME='';
const eo=x=>1-(1-sat(x))**3,eio=x=>{x=sat(x);return x<.5?4*x*x*x:1-(2-2*x)**3/2};
const noise=(t,s)=>Math.sin(t*7.3+s*1.7)*.5+Math.sin(t*13.1+s*4.1)*.3+Math.sin(t*23.7+s*2.3)*.2;
const cam=(eye,at,fov,roll=0)=>({eye,M:E.look(eye,at,roll),fov});
const ff=new FontFace('SG','url('+window.FILES['SpaceGrotesk-Bold.ttf']+')');document.fonts.add(await ff.load());
// ---- glowing letters as points
const letters=(s,n,w)=>{const c=document.createElement('canvas');c.width=1000;c.height=360;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.font='bold 330px Futura,"SG",serif';g.textAlign='center';g.textBaseline='middle';const m=g.measureText(s).width;g.setTransform(960/m,0,0,1,500,190);g.fillText(s,0,0);g.strokeStyle='#fff';g.lineWidth=7;g.lineJoin='round';g.strokeText(s,0,0);const d=g.getImageData(0,0,1000,360).data,on=(x,y)=>x>=0&&y>=0&&x<1000&&y<360&&d[((y|0)*1000+(x|0))*4+3]>128,P=[];while(P.length<n){const x=rnd()*1000,y=rnd()*360;if(!on(x,y))continue;let e=0;for(const[a,b]of[[9,0],[-9,0],[0,9],[0,-9]])if(!on(x+a,y+b))e=1;if(!e&&rnd()>.42)continue;P.push({x:(x-500)/1000*w,y:-(y-190)/1000*w,e,r:rnd(),q:rnd(),z:rg()*w*.018,v:[rg(),rg(),rg()]})}return P};
const OLD=letters('2026',10000,235),NEW=letters('2027',13000,232);
// ---- ballistics with air drag
const drag=(p,v,k,g,a)=>{const e=(1-Math.exp(-k*a))/k;return[p[0]+v[0]*e,p[1]+v[1]*e-g/k*(a-e),p[2]+v[2]*e]};
const C={gold:[1,.60,.22],red:[1,.10,.05],blue:[.16,.36,1],pink:[1,.13,.42],white:[1,.86,.66],violet:[.52,.18,1],teal:[.08,.75,.8]};
const DIR=[];for(let i=0;i<420;i++){const y=1-2*(i+.5)/420,q=Math.sqrt(1-y*y),a=i*2.39996;DIR.push([q*Math.cos(a),y,q*Math.sin(a),rnd(),rnd()])}
function shell(L,f,t,k){const a=t-f.t;if(a<-1||a>3.1)return;const K=2.1,sp=f.R*K*1.12;
 if(a<0){const u=1+a,y=mix(8,f.p[1],eo(u)),y2=mix(8,f.p[1],eo(u-.07));L.line([f.p[0]-4*(1-u),y2,f.p[2]],[f.p[0]-4*(1-u),y,f.p[2]],.55,C.gold,k*2.2*(1-u*.7));return}
 const n=f.n||260,life=f.willow?2.9:1.75;if(a>life)return;
 for(let i=0;i<n;i++){const d=DIR[(i*Math.floor(420/n)+(f.o|0))%420],core=!f.willow&&i%4===0,sc=sp*(core?.46:1)*(.9+.2*d[3]),v=[d[0]*sc,d[1]*sc,d[2]*sc],fc=core?(f.c===C.gold||f.c===C.white?C.red:C.gold):f.c;const tl=f.willow?.42:.17,m=f.willow?7:4;let l=drag(f.p,v,K,14,Math.max(0,a-tl));const fd=(1-ss(life*.45,life*(.75+.25*d[4]),a));if(fd<=0)continue;const tw=a>life*.5?(.35+1.3*Math.max(0,Math.sin(t*(30+22*d[3])+d[4]*50))):1;
  for(let j=1;j<=m;j++){const q=j/m,p=drag(f.p,v,K,14,Math.max(0,a-tl*(1-q)));const h=a<.12?C.white:fc;L.line(l,p,.34+.26*q,h,k*fd*tw*q*q*1.5);l=p}L.dot(l,.62,V.mix(fc,C.white,.5),k*fd*tw*1.9)}
 if(a<.12)L.dot(f.p,f.R*.05,C.white,k*1.6*(1-a/.12))}
const flash=(f,t)=>{const a=t-f.t;return a<0||a>1.6?0:(ss(0,.05,a)*Math.exp(-a*2.6))*f.R*.09};
// ---- fireworks, timed to the music (0.4 s beats from the rise on)
const FW=[],add=(t,x,y,z,R,c,o={})=>FW.push({t,p:[x,y,z],R,c:C[c],n:o.n,willow:o.w,o:(FW.length*37)%7});
const cz=t=>620+(t-6.4)*205; // where the bird is during the chase
for(let i=0;i<9;i++){const t=6.62+i*.34,s=i&1?1:-1;add(t,s*(122+18*(i%3)),165+26*((i*2)%3),cz(t)+250+30*(i%2),56+8*(i%3),['blue','pink','gold','teal','violet','red','white','blue','pink'][i],{n:200})}
const EZ=2060; // camera of the last two shots
[[9.9,-120,190,760,60,'violet'],[10.2,128,215,790,64,'teal'],[10.5,-132,175,690,58,'pink'],[10.85,130,185,700,58,'blue'],
 [12.05,-118,286,420,60,'blue'],[12.3,112,296,430,62,'pink'],[12.65,-20,345,470,66,'gold',{w:1}],[12.95,-132,196,400,44,'violet'],[13.2,130,205,410,48,'teal'],[13.5,-70,322,450,58,'red'],[13.75,84,318,440,60,'white',{w:1}],[14.05,-128,268,430,60,'gold',{w:1}],[14.3,128,262,420,58,'violet'],[14.6,150,330,640,84,'pink'],[14.9,-108,306,430,58,'teal'],[15.15,112,300,430,60,'blue'],[15.4,-178,205,600,64,'teal'],[15.75,120,335,680,90,'gold',{w:1}],[16.1,-150,320,660,84,'red'],[12.5,-60,280,640,80,'violet'],[13.0,150,330,660,84,'gold',{w:1}],[13.6,-150,170,520,46,'gold'],[13.9,150,150,520,48,'pink'],[14.45,-165,330,680,90,'blue'],[14.75,150,220,520,56,'gold',{w:1}],[15.0,-150,190,520,54,'red'],[15.3,170,330,680,92,'violet']].forEach(([t,x,y,z,R,c,o])=>add(t,x,y,EZ-z,R,c,o));
// ---- the bird in each shot
const frameOf=(a,ref)=>{a=V.norm(a);const s=V.norm(V.cross(a,ref));return[a,s,V.cross(s,a)]},rotY=(v,k)=>[v[0]*Math.cos(k)+v[2]*Math.sin(k),v[1],-v[0]*Math.sin(k)+v[2]*Math.cos(k)];
const rise=t=>{const u=t-3.75,w=(u-.55)*TAU*.92,o=ss(.30,.95,u);const y=-150+395*(1-Math.exp(-Math.max(0,u+.12)*1.75))+7*Math.sin(w+.9)*o;let[a,s,n]=frameOf([.05,.95,-.30],[0,.3,1]);const k=2.6*(1-eo(u/1.15));[a,s,n]=[a,s,n].map(v=>rotY(v,k));return{p:[0,y,330],a,s,n,S:112,wing:wing(w,{fwd:.40,amp:.98,open:mix(.12,1,o)}),tail:mix(.25,1,ss(.5,1.3,u)),neck:1.25*ss(.2,1.2,u)}};
const chase=t=>{const w=t*TAU*1.28,x=13*Math.sin((t-6.4)*2.1),b=-.36*Math.cos((t-6.4)*2.1);const y=78+16*Math.sin((t-6.2)*1.5)+3.5*Math.sin(w+.9);let[a,s,n]=frameOf([.16*Math.cos((t-6.4)*2.1),.05*Math.cos((t-6.2)*1.5),1],[0,1,0]);[s,n]=[V.add(V.mul(s,Math.cos(b)),V.mul(n,Math.sin(b))),V.add(V.mul(n,Math.cos(b)),V.mul(s,-Math.sin(b)))];return{p:[x,y,cz(t)],a,s,n,S:66,wing:wing(w,{amp:.92}),tail:.5,lagk:.34}};
const front=t=>{const u=Math.max(0,(t-9.7)/1.6),w=t*TAU*1.15,g=ss(.62,.86,u);const d=mix(760,205,u**1.25),y=mix(62,205,u**1.7)+4*Math.sin(w+.9)*(1-g);const up=ss(.55,1,u);const[a,s,n]=frameOf([0,mix(.10,.93,up),mix(1,.36,up)],[0,mix(1,-.3,up),mix(0,-1,up)]);return{p:[5*Math.sin(u*5)*(1-g),y,EZ-d],a,s,n:n,S:112,wing:wing(w,{amp:1,glide:g,lift:.34*g,fwd:.42*up}),tail:mix(.5,1.15,up),neck:1.25*ss(.4,.95,u)}};
const back=t=>{const u=Math.min(1,Math.max(0,t-12.7)/4.3),P=u=>[mix(-372,104,1-(1-u)**1.5),mix(196,352,u)+16*Math.sin(u*5),EZ-590],p=P(u),p2=P(u+.02),w=t*TAU*.82,g=.35+.35*Math.sin(t*1.9);p[1]+=3*Math.sin(w+.9);let[a,s,n]=frameOf(V.sub(p2,p),[0,.80,.60]);return{p:p.map((v,i)=>i?v:-v),a:[-a[0],a[1],a[2]],s:[-s[0],s[1],s[2]],n:[-n[0],n[1],n[2]],S:70,wing:wing(w,{amp:1,glide:g*.5,fwd:.15}),tail:.6,lagk:.5}};
const at=[null,rise,rise,chase,chase,front,front];
// ---- cameras
const cams=[
 t=>{const u=Math.max(0,t)/3.7,d=ss(2.75,3.5,t);return cam([noise(t,1)*.5,20+noise(t,2)*.3,mix(-40,96,u**1.3)],[0,mix(84,24,d),430],mix(74,60,eo(u)),mix(-.045,.02,u))},
 // from the water, looking up at it
 t=>{const u=t-3.7,sh=Math.exp(-u*2.4)*(u>.05?1:0)*5,y=rise(t-.05).p[1];return cam([mix(30,16,eo(u))+sh*noise(t*2.4,3),6+sh*.5*Math.abs(noise(t*2.4,5)),mix(196,168,eo(u))],[0,Math.max(26,y*.86+6),330],86,-.05+.03*noise(t,4)+sh*.006)},
 // circling it above the roofs
 t=>{const u=(t-4.9)/1.6,q=rise(t),th=mix(-1.02,.10,eo(u*.95)),R=mix(330,285,u);return cam([Math.sin(th)*R,q.p[1]+mix(84,26,u)+noise(t,3),330-Math.cos(th)*R],[0,q.p[1]-26,330],72,mix(.09,-.02,u)+.008*noise(t,2))},
 // racing ahead of it, looking back into its face
 t=>{const u=(t-6.5)/1.6,q=chase(t-.05);return cam([q.p[0]*.3+mix(-52,34,eio(u)),q.p[1]+mix(-30,54,eio(u))+noise(t*1.7,1)*.8,q.p[2]+mix(150,212,eo(u))],[q.p[0]*.9,q.p[1]+mix(10,2,u),q.p[2]],mix(82,68,eo(u)),mix(.16,-.10,eio(u))+.01*noise(t*2,3))},
 // diving in behind it
 t=>{const u=(t-8.1)/1.6,q=chase(t-.12);return cam([q.p[0]*.45+mix(26,-10,eio(u)),q.p[1]+mix(128,30,eio(u))+noise(t*1.6,2),q.p[2]-mix(205,232,u)],[q.p[0]*.7,q.p[1]+mix(-22,24,eio(u)),q.p[2]+60],mix(66,84,u),-.13*Math.cos((t-6.4)*2.1-.4))},
 // it comes for us
 t=>{const q=front(t),u=(t-9.7)/1.6;return cam([noise(t*1.4,1)*.8,mix(13,26,u)+noise(t*1.4,2)*.6,EZ],[q.p[0]*.6,mix(66,176,ss(.05,1,u)),EZ-430],mix(48,68,ss(0,1,u)),.03*noise(t,2))},
 t=>{const u=t-TB,sh=Math.exp(-u*2.6)*6;return cam([sh*noise(t*2.6,1)+noise(t,1)*.4,mix(26,40,eio(u/5.1))+sh*noise(t*2.6,2),EZ+mix(0,-46,eio((u-1)/4.1))],[0,mix(176,110,eio(u/1.5)),EZ-430],mix(68,67,eo(u/3)),sh*.004*noise(t*2,7))}];
const shotOf=t=>{let i=0;while(i<6&&t>=CUT[i+1])i++;return i};
// ---- sparks that fall off the wings
const SH=[];for(let i=0;i<1900;i++)SH.push({s:i&1?1:-1,u:.12+.88*rnd()**.7,l:.5+1.1*rnd(),o:rnd(),v:[rg(),rg(),rg()],b:rnd()**2});
function shed(L,f,t,t0,k,amt=1){for(const q of SH){if(q.o>amt)continue;const a=((t/q.l+q.o*17.3)%1)*q.l,te=t-a;if(te<t0)continue;const B=f(te),p0=onWing(B,q.s,q.u),v=V.mul(q.v,16);v[1]-=5;const p=drag(p0,v,1.4,20,a),p1=drag(p0,v,1.4,20,Math.max(0,a-.05)),c=a/q.l;L.line(p1,p,.22+.3*q.b,heat(.12+.85*c),k*(1-c)*(.35+2.1*q.b)*(.6+.4*Math.sin(q.o*99+t*31)))}}
const FL=[];for(let i=0;i<2600;i++)FL.push({k:i%5,s:i&1?1:-1,u:.05+.95*rnd(),o:rnd(),l:.28+.42*rnd(),v:[rg(),rg(),rg()],b:.4+.6*rnd()});
function flames(L,f,t,t0,k){for(const q of FL){const a=((t/q.l+q.o*31.7)%1)*q.l,te=t-a;if(te<t0)continue;const B=f(te),S=B.S/110,c=a/q.l;let p0;if(q.k===0)p0=[0,1,2].map(j=>B.p[j]+B.a[j]*B.S*(.35-.6*q.u)+B.s[j]*B.S*.06*q.v[0]);else p0=onWing(B,q.s,q.u);const v=[0,1,2].map(j=>-B.a[j]*(46+30*q.b)*S+q.v[j]*16*S);v[1]+=16*S;let l=null;for(let j=0;j<4;j++){const x=a+j*.035,p=drag(p0,v,1.6,-26*S,x),w=Math.sin(x*17+q.o*50)*3.2*S*x*2.4;p[0]+=w*B.s[0];p[1]+=w*.5;p[2]+=w*B.s[2];if(l)L.line(l,p,(1.5-1.1*c)*(1-j*.2)*S*q.b,heat(.10+.8*c+.08*j),k*.55*(1-c)*q.b);l=p}}}
// ---- smoke of glowing embers for 2026
function old(L,t,k){for(const q of OLD){const x=q.x,y=128+q.y,tr=.62+(.5-q.x/235)*1.05+(.5-q.y/85)*.25+(Math.sin(Math.floor(q.x/9)*7.1+Math.floor(q.y/9)*3.7)*.5+.5)*.42+q.r*.10,a=t-tr,z=430+q.z;const fl=.55+.45*Math.sin(t*(11+9*q.q)+q.r*60);
  if(a<0){const hot=ss(-.5,0,a),h=(q.e?1.7:1.1)*(1+3.6*q.q*q.q)*(.6+.7*fl);const sway=Math.sin(t*5+x*.09+q.r*2)*.9;L.line([x,y,z],[x+sway,y+h,z],.42,heat(mix(.42,.12,q.e*.6+hot*.4)+.2*q.q),k*(q.e?.85:.42)*(.6+.6*fl)*(1+hot));
   if(q.r<.13){const b=((t*.7+q.q*9)%1),yy=y+b*46,xx=x+Math.sin(b*6+q.q*40)*5+b*12;L.line([xx-.3,yy-1.4,z],[xx,yy,z],.28,heat(.2+.7*b),k*1.3*(1-b))}}
  else{const life=1.1+1.5*q.q;if(a>life)continue;const hv=q.q<.55,v=hv?[6+q.v[0]*13,2+q.v[1]*9,q.v[2]*12]:[46+q.v[0]*34,20+q.v[1]*26,q.v[2]*26],kd=hv?.5:1.5,gg=hv?95:16,p=drag([x,y,z],v,kd,gg,a),p1=drag([x,y,z],v,kd,gg,Math.max(0,a-.045)),c=a/life,w=Math.sin(a*6+q.r*40)*2.2*c;p[0]+=w;p1[0]+=w;if(p[1]<0)continue;L.line(p1,p,.40*(1-.4*c),heat(.08+.92*c),k*(1-c)*(.5+1.3*q.r)*(.6+.5*fl))}}}
const EM0=2.62,emb=t=>{const a=Math.max(0,t-EM0),y=Math.max(-1,100-6*a-88*a*a);return[Math.sin(a*5)*5*(1-a),y,330]};
function ember(L,t,k){if(t<EM0-.4)return;let l=emb(t);const g=ss(EM0-.4,EM0+.1,t);for(let i=1;i<14;i++){const p=emb(t-i*.02);L.line(l,p,.8*(1-i/15),heat(.1+i/16),k*g*2.4*(1-i/14));l=p}L.dot(emb(t),1.5,[1,.75,.42],k*g*7);for(let i=0;i<60;i++){const q=SH[i],a=((t/q.l+q.o*17)%1)*q.l*.6;if(t-a<EM0)continue;const p=drag(emb(t-a),V.mul(q.v,9),2,8,a);L.dot(p,.28,heat(a*1.6),k*2*(1-a/q.l))}}
const SPL=[];for(let i=0;i<4200;i++){const r=rnd(),a=rnd()*TAU;SPL.push({a,r,h:rnd()**1.6,q:rnd(),w:rnd()})}
function splash(L,t,k){const a0=t-3.72;if(a0<0||a0>3)return;for(const q of SPL){const d=q.r*.22,a=a0-d;if(a<0)continue;const o=8+58*(1-q.h)*q.w+6,v=[Math.cos(q.a)*o,60+175*q.h,Math.sin(q.a)*o],s=[Math.cos(q.a)*9,0,330+Math.sin(q.a)*9],p=drag(s,v,.55,82,a),p1=drag(s,v,.55,82,Math.max(0,a-.035));if(p[1]<0)continue;const gl=1-ss(.7,2.1,a);const fire=q.q<.38;L.line(p1,p,fire?.42:.30,fire?heat(.1+a*.45):[1,.70,.46],k*gl*mix(.10,1,ss(.15,1.0,a0))*(fire?.95:.15)*(.5+q.w))}
 for(let i=0;i<260;i++){const an=i/260*TAU,R=8+120*(1-Math.exp(-a0*1.5)),f=Math.exp(-a0*2.4);const p=[Math.cos(an)*R,.5,330+Math.sin(an)*R],e=[Math.cos(an+.03)*R,.5+2*f,330+Math.sin(an+.03)*R];L.line(p,e,.35,[1,.5,.18],k*f*.5)}}
// ---- the bridge's cables and the boats
const BZ=1010,CAB=[];for(const x of[-88,88])for(const dx of[-5.6,5.6])for(let y=34;y<214;y+=6)CAB.push([[x+dx,y,BZ-7.2],[x+dx,y+3.4,BZ-7.2],.22]);for(const y of[166.6,177.4,201.6,210.4])for(let x=-82;x<82;x+=6)CAB.push([[x,y,BZ-5.4],[x+3.4,y,BZ-5.4],.2]);for(const z of[-7,7]){let l=null;for(let i=0;i<=200;i++){const x=(i/200*2-1)*400,ax=Math.abs(x),y=ax<88?34+168*(x/88)**2*.9+10:216*Math.max(0,1-(ax-88)/312)**1.35+30,p=[x,Math.min(y,214),BZ+z];if(l){CAB.push([l,p,.31,i%4===0]);}if(i%5===0)CAB.push([[x,31,BZ+z],p,.16]);l=p}}
const BOAT=[];for(let i=0;i<120;i++)BOAT.push({x:(i&1?1:-1)*(24+46*rnd()),z:90+rnd()*2900,q:rnd(),s:.8+.9*rnd()});
function world(L,t,k,ez){if(Math.abs(ez-BZ)<1500)for(const[a,b,w,d]of CAB){L.line(a,b,w,[.9,.62,.40],k*(w>.3?.13:.10));if(d)L.dot(b,.42,[1,.78,.5],k*.9)}
 for(const b of BOAT){if(Math.abs(b.z-ez)>1300)continue;const y=1.4+.35*Math.sin(t*1.6+b.q*9),x=b.x+Math.sin(t*.3+b.q*20)*1.5,g=.8+.2*Math.sin(t*9+b.q*70),s=b.s;L.line([x-2.6*s,y-.6,b.z],[x+2.6*s,y-.6,b.z],.35,[.5,.26,.12],k*.45);L.dot([x,y+1.5*s,b.z],.75*s,[1,.55,.2],k*2.1*g);L.dot([x-1.7*s,y+.6,b.z],.4,[1,.62,.3],k*1.2*g)}}
// ---- the last burst: every spark finds its place in 2027
const LIME=[.275,.87,.045],NP=q=>[-q.x,146+q.y,EZ-430+q.z];const BU=[];for(let i=0;i<5200;i++){const y=1-2*rnd(),z=Math.sqrt(1-y*y),a=rnd()*TAU;BU.push([z*Math.cos(a),y,z*Math.sin(a),rnd(),rnd()])}
function next(L,t,k,n){if(t-TB<.24){const z=(t-TB)/.24,g=x=>{const f=front(x);return{...f,S:f.S*(1+.45*z)}};birdLines(L,g,TB,k*(1-z)**2);flames(L,g,TB,9,k*(1-z)**2);shed(L,front,TB,9,k*(1-z)**2)}const a=t-TB,still=a>1.75,KK=k;if(still&&n)k=0;else if(still)k=1;if(a<0)return;const c0=front(TB).p;
 const mv=(q,i,a)=>{const d=BU[i%5200],v=V.mul(d,(150+170*q.q)*1.5),b=drag(c0,v,2.6,10,a),u=eio((a-.42-.45*q.r)/.85);const g=NP(q);const sw=(1-u)*u*46;return[mix(b[0],g[0],u)+sw*Math.sin(q.q*6.3),mix(b[1],g[1],u)+sw*Math.cos(q.q*6.3),mix(b[2],g[2],u),u]};
 if(k)NEW.forEach((q,i)=>{const p=mv(q,i,a),p1=mv(q,i,Math.max(0,a-.05)),u=p[3],fl=.62+.38*Math.sin(t*(9+13*q.q)+q.r*70);const c=V.mix(heat(.05+.5*q.q),LIME,ss(.55,1,u));if(u<.995)L.line(p1,p,.40,c,k*(.09+.22*u*u));else{const h=.25+.7*q.q;L.line([p[0],p[1]-h,p[2]],p,.42,V.mix(c,[.75,1,.55],q.q>.93?.7*fl:0),k*(q.e?.9:.8)*fl*(q.q>.93?2.2:1))}
  if(u>=.995&&q.r<.10){const l=.9+q.q,b=((t/l+q.q*9)%1);L.dot([p[0]+q.v[0]*7*b,p[1]-b*b*34,p[2]],.30,V.mix(LIME,[.06,.22,.02],b),k*2.4*(1-b))}});
 if(still)k=KK;if(a<3)for(const d of BU){const v=V.mul(d,(190+330*d[3])*1.5),life=.9+1.9*d[4];if(a>life)continue;const p=drag(c0,v,1.55,26,a);let l=drag(c0,v,1.55,26,Math.max(0,a-.10));const c=a/life;L.line(l,p,.36,heat(.12+c*.9),k*(1-c)*.25*(1.5+.9*Math.sin(t*37+d[3]*80)))}
 if(a<.3)L.dot(c0,30+60*a,[1,.70,.38],k*.75*(1-a/.3)**2)}
// ---- words made of fire, held in front of the camera
const type=(str,n,font,ls=0,fat=0)=>{const S=3000,c=document.createElement('canvas');c.width=S;c.height=700;const g=c.getContext('2d',{willReadFrequently:true});g.font=font.replace('PX','200px');g.letterSpacing=ls+'px';g.textBaseline='middle';const m=g.measureText(str),w=m.width-ls+30,k=Math.min(2.6,2900/w);g.setTransform(k,0,0,k,50,350);g.fillStyle=g.strokeStyle='#fff';g.lineJoin='round';g.lineWidth=fat;g.fillText(str,12,0);if(fat)g.strokeText(str,12,0);const d=g.getImageData(0,0,S,700).data,on=(x,y)=>x>=0&&y>=0&&x<S&&y<700&&d[((y|0)*S+(x|0))*4+3]>120,W=w*k,B=[];
 for(let y=1;y<699;y+=2)for(let x=1;x<S-1;x+=2)if(on(x,y))B.push(x,y);const P=[];P.w=w;for(let i=0;i<n;i++){const o=(rnd()*B.length/2|0)*2,x=B[o]+rg()*(fat?1.5:.5),y=B[o+1]+rg()*(fat?1.5:.5),e=!on(x+8,y)||!on(x-8,y)||!on(x,y+8)||!on(x,y-8);P.push({x:(x-50)/W-.5,y:(350-y)/W,e,top:!on(x,y-12),q:rnd(),r:rnd(),v:[rg(),rg(),rg()]})}return P};
const CAP='bold PX Futura,"SG",serif',
 // for names with accents: Savoye's dots on ü melt into a bar
 PEN2='bold PX "Snell Roundhand","Segoe Script","Brush Script MT",cursive,"SG"',PEN='bold PX "Savoye LET","Snell Roundhand","Segoe Script","Brush Script MT",cursive,"SG"';
const WORDS=[{s:type('WHATEVER',8000,CAP,26,3),w:560,y:452,a:-.9,b:1.95,i:.5},{s:type('BURNED DOWN',11000,CAP,18,3),w:760,y:1075,a:-1.2,b:2.1,i:.6},
 {s:type('RISES',9000,CAP,50,4),w:520,y:330,a:4.25,b:5.5,i:.4},{s:type('BRIGHTER',11000,CAP,24,4),w:760,y:1310,a:4.9,b:5.52,i:.35},
 {s:type('HAPPY NEW YEAR',17000,CAP,14,4),w:880,y:1120,a:12.6,b:99,i:.75}];
function words(L,t,c,k){const D=46,H=Math.tan(c.fov*Math.PI/360)*D/960,m=c.M,at=(px,py)=>{const X=(px-540)*H,Y=(960-py)*H;return[0,1,2].map(j=>c.eye[j]+m[j]*X+m[3+j]*Y+m[6+j]*D)};L.near=true;
 for(const w of WORDS){if(t<w.a||t>w.b+1)continue;for(const q of w.s){const lit=w.a+(q.x+.5)*w.i+q.r*.05,a=t-lit;if(a<0)continue;const out=w.b+q.r*.32+(q.x+.5)*.12,o=t-out,fl=.75+.25*Math.sin(t*(12+10*q.q)+q.r*50),x=540+q.x*w.w,y=w.y-q.y*w.w;
   if(o>0){const g=o/.6;if(g>1)continue;const f=g=>at(x+(40+80*q.v[0])*g,y-(90*q.q-150*g)*g+40*q.v[1]*g);L.line(f(Math.max(0,g-.06)),f(g),.05,heat(.15+.85*g),k*(1-g)*1.2);continue}
   const hot=Math.exp(-a*5),hy=sat(.5+q.y*w.w/90),col=w.pen?V.mix(heat(.10),C.white,.5):V.mix(heat(mix(.02,.46,hy)),[1,.86,.62],q.e?.30:.04);
   L.line(at(x-1.1,y+.6),at(x+1.1,y-.6),w.pen?.032:.044,col,k*(w.dim||1)*(q.e?.40:.23)*fl*(1+5*hot));
   if(!w.dim&&q.top&&q.r<.75){const h=(w.pen?7:9+26*q.q*q.q)*(.5+.7*fl),sw=Math.sin(t*7+x*.03+q.r*3)*4;let l=at(x,y);for(let j=1;j<4;j++){const u=j/3,p=at(x+sw*u*u,y-h*u);L.line(l,p,.05*(1.15-u),heat(.16+.75*u),k*.5*(1-u*.75)*fl);l=p}}
   if(q.r<(w.dim?0:.07)&&a<1){const v=[(w.pen?90:60)*q.v[0]+30,-50-90*q.q],z=a*1.1,f=z=>at(x+v[0]*z,y+v[1]*z+190*z*z);L.line(f(Math.max(0,z-.035)),f(z),.05,heat(a),k*2.4*(1-a)*(q.q+.3))}
   if(!w.dim&&q.r>.988){const l=.8+q.q,z=((t/l+q.q*7)%1);L.line(at(x+q.v[0]*24*z,y-70*z),at(x+q.v[0]*24*z,y-70*z-3),.045,heat(.2+z*.8),k*1.5*(1-z))}}
  if(w.i>.3&&!w.dim&&t<w.a+w.i){const u=(t-w.a)/w.i,p0=[540+(u-.5)*w.w,w.y];for(let i=0;i<30;i++){const an=i*2.4+t*61,r=8+34*((i*.618+t*7.7)%1);L.line(at(...p0),at(p0[0]+Math.cos(an)*r,p0[1]+Math.sin(an)*r),.035,[1,.8,.45],k*.9)}}}
 L.near=false}
let mark=null;const drawMark=t=>{if(!mark)return;const g=E.T2,w=236,h=w*mark.naturalHeight/mark.naturalWidth,al=.82*Math.max(1-ss(3.35,3.65,t),ss(9.7,10,t));g.clearRect(0,0,1080,1920);g.globalAlpha=al;g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=12;g.drawImage(mark,540-w/2,1392-h/2,w,h)};
export const seconds=END,setName=n=>{NAME=n.replace(/\u200d(?=\p{Extended_Pictographic})|[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u{E0020}-\u{E007F}\ufe0f\u20e3]/gu,'').replace(/\s+/g,' ').trim();WORDS.length=5;if(NAME){const s=type('from '+NAME,14000,/^[ -~]*$/.test(NAME)?PEN:PEN2,2);WORDS.push({s,w:Math.min(800,s.w*.78),y:1262,a:13.3,b:99,i:1.1,pen:1})}return NAME};
export let samples=8;
export const frame=t=>{drawMark(t);const i=shotOf(t),cf=cams[i],c=cf(t),B=at[i],alive=B&&t<TB;const up=i===1||i===2,fly=i===3||i===4;
 const fires=FW.map(f=>({p:f.p,c:f.c,k:flash(f,t)})).filter(f=>f.k>.02&&(i<5?f.p[2]<1800:true)).sort((a,b)=>b.k-a.k).slice(0,8);
 let light,lc=[1,.38,.10],bz=300;const fk=1+.10*Math.sin(t*19)+.06*Math.sin(t*31);
 if(i===0){const o=1-ss(1.5,2.9,t);light=[0,mix(128,emb(t)[1],ss(2.5,2.9,t)),mix(430,330,ss(2.5,2.9,t))-14,(8.5*(1-ss(.9,2.5,t))+.55)*fk]}
 else if(t<TB){const q=B(t),f=up?7*Math.exp(-(t-3.72)*3)*(t>3.72):0;light=[q.p[0],Math.max(12,q.p[1]),q.p[2],(fly?6.5:10)*fk+f+(i===5?6*ss(10.85,11.3,t):0)]}
 else{const a=t-TB,u=ss(.8,1.5,a),c0=front(TB).p;light=[mix(c0[0],0,u),mix(c0[1],146,u),mix(c0[2],EZ-430+16,u),mix(62*Math.exp(-a*2.7)+3,4.2,u)*fk];lc=V.mix([1,.42,.13],[.30,.85,.07],u)}
 bz=V.len(V.sub(light,c.eye))*.8;
 E.render({time:t,t0:CUT[i],shutter:1/60,sub:samples,...c,cam:cf,light,lightC:lc,moon:i===5?mix(1,.02,ss(.35,.85,(t-9.7)/1.6)):i===6?mix(.02,.40,ss(1,2.6,t-TB)):up?.55:1,fires,birdZ:bz,expo:1.55,ca:.0011+.004*(t>TB?Math.exp(-(t-TB)*5):0),fade:(1-ss(16.65,17,t)),
  lines:(L,x,k,n)=>{world(L,x,k,c.eye[2]);if(i===0){old(L,x,k);ember(L,x,k)}if(up)splash(L,x,k);if(alive&&(i!==1||x>3.72)){birdLines(L,B,x,k*(up?mix(.24,1,ss(3.95,4.85,x)):1));shed(L,B,x,up?4:CUT[i]-1,k,up?.7:1);flames(L,B,x,up?3.72:CUT[i]-1,k)}if(t>=TB)next(L,x,k,n);if(t>12.7){const kk=k;birdLines(L,back,x,kk);shed(L,back,x,12.7,kk);flames(L,back,x,12.7,kk)}for(const f of FW)if(i<5?(f.t<9.7&&fly):f.t>9.7)shell(L,f,x,k);if(n===0)words(L,x,cf(x),1)}});return E.L.n};
// ---- our mark, small and steady
{const im=new Image();im.src=window.FILES['mark.svg'];await im.decode();mark=im}

