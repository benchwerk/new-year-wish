// The film: one unbroken camera move. Everything is a function of time, so any frame can be drawn on its own.
import*as E from'./engine.js';import{onWing}from'./bird.js';
const{V,wing,birdLines,mix,ss,sat,heat,rnd,rg,L:_}=E,TAU=6.28318;
const TB=11.3,END=18.5;
const eo=x=>1-(1-sat(x))**3,eio=x=>{x=sat(x);return x<.5?4*x*x*x:1-(2-2*x)**3/2};
const noise=(t,s)=>Math.sin(t*7.3+s*1.7)*.5+Math.sin(t*13.1+s*4.1)*.3+Math.sin(t*23.7+s*2.3)*.2;
const cam=(eye,at,fov,roll=0)=>({eye,M:E.look(eye,at,roll),fov});
const FACE='Optima,"Palatino Linotype",Palatino,serif';
// ---- glowing letters as points
const letters=(s,n,w)=>{const c=document.createElement('canvas');c.width=1000;c.height=360;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.font='bold 330px '+FACE;g.textAlign='center';g.textBaseline='middle';const m=g.measureText(s).width;g.setTransform(960/m,0,0,1,500,190);g.fillText(s,0,0);g.strokeStyle='#fff';g.lineWidth=7;g.lineJoin='round';g.strokeText(s,0,0);const d=g.getImageData(0,0,1000,360).data,on=(x,y)=>x>=0&&y>=0&&x<1000&&y<360&&d[((y|0)*1000+(x|0))*4+3]>128,P=[];while(P.length<n){const x=rnd()*1000,y=rnd()*360;if(!on(x,y))continue;let e=0;for(const[a,b]of[[9,0],[-9,0],[0,9],[0,-9]])if(!on(x+a,y+b))e=1;if(!e&&rnd()>.42)continue;P.push({x:(x-500)/1000*w,y:-(y-190)/1000*w,e,r:rnd(),q:rnd(),z:rg()*w*.018,v:[rg(),rg(),rg()]})}return P};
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
// ---- fireworks; src/score.py has the same times
const FW=[],add=(t,x,y,z,R,c,o={})=>FW.push({t,p:[x,y,z],R,c:C[c],n:o.n,willow:o.w,o:(FW.length*37)%7});
const cz=t=>620+(t-6.4)*205; // where the bird is during the chase
for(let i=0;i<9;i++){const t=6.62+i*.34,s=i&1?1:-1;add(t,s*(122+18*(i%3)),165+26*((i*2)%3),cz(t)+250+30*(i%2),56+8*(i%3),['blue','pink','gold','teal','violet','red','white','blue','pink'][i],{n:200})}
const EZ=2060; // where the camera ends up
[[9.9,-120,190,760,60,'violet'],[10.2,205,240,790,64,'teal'],[10.5,-215,225,690,58,'pink'],[10.85,215,250,700,58,'blue'],
 [12.05,-118,286,420,60,'blue'],[12.3,112,296,430,62,'pink'],[12.65,-20,345,470,66,'gold',{w:1}],[12.95,-132,196,400,44,'violet'],[13.2,130,205,410,48,'teal'],[13.5,-70,322,450,58,'red'],[13.75,84,318,440,60,'white',{w:1}],[14.05,-128,268,430,60,'gold',{w:1}],[14.3,128,262,420,58,'violet'],[14.6,150,330,640,84,'pink'],[14.9,-108,306,430,58,'teal'],[15.15,112,300,430,60,'blue'],[15.4,-178,205,600,64,'teal'],[15.75,120,335,680,90,'gold',{w:1}],[16.1,-150,320,660,84,'red'],[12.5,-60,280,640,80,'violet'],[13.0,150,330,660,84,'gold',{w:1}],[13.6,-150,170,520,46,'gold'],[13.9,150,150,520,48,'pink'],[14.45,-165,330,680,90,'blue'],[14.75,150,220,520,56,'gold',{w:1}],[15.0,-150,190,520,54,'red'],[15.3,170,330,680,92,'violet'],[16.35,130,300,470,64,'pink'],[16.6,-110,300,450,62,'teal'],[16.85,125,365,620,80,'gold',{w:1}],[17.1,-150,235,500,54,'violet'],[17.3,140,240,480,56,'blue'],[17.6,-135,345,560,74,'white']].forEach(([t,x,y,z,R,c,o])=>add(t,x,y,EZ-z,R,c,o));
// ---- the bird's path
const frameOf=(a,ref)=>{a=V.norm(a);const s=V.norm(V.cross(a,ref));return[a,s,V.cross(s,a)]},rotY=(v,k)=>[v[0]*Math.cos(k)+v[2]*Math.sin(k),v[1],-v[0]*Math.sin(k)+v[2]*Math.cos(k)];
const rise=t=>{const u=t-3.75,w=(u-.55)*TAU*.92,o=ss(.30,.95,u);const y=-150+395*(1-Math.exp(-Math.max(0,u+.12)*1.75))+7*Math.sin(w+.9)*o;let[a,s,n]=frameOf([.05,.95,-.30],[0,.3,1]);const k=1.1*(1-eo(u/1.15));[a,s,n]=[a,s,n].map(v=>rotY(v,k));return{p:[0,y,330],a,n}};
const back=t=>{const u=Math.min(1,Math.max(0,t-12.7)/5.9),P=u=>[mix(-372,104,1-Math.max(0,1-u)**1.5),mix(196,352,u)+16*Math.sin(u*5),EZ-590],p=P(u),p2=P(u+.02),w=t*TAU*.82,g=.35+.35*Math.sin(t*1.9);p[1]+=3*Math.sin(w+.9);let[a,s,n]=frameOf(V.sub(p2,p),[0,.80,.60]);return{p:p.map((v,i)=>i?v:-v),a:[-a[0],a[1],a[2]],s:[-s[0],s[1],s[2]],n:[-n[0],n[1],n[2]],S:70,wing:wing(w,{amp:1,glide:g*.5,fwd:.15}),tail:.6,lagk:.5}};
// one flight: it climbs, tips over backwards into a dive, rolls upright above the river and pulls up into the burst
const iss=(a,b,t)=>{const x=sat((t-a)/(b-a));return (b-a)*(x*x*x-x**4/2)+Math.max(0,t-b)}; // integral of ss
const beat=t=>TAU*(.92*(t-4.3)+.36*iss(5.5,6.7,t)-.13*iss(9.3,10.1,t));
const ROLL=[6.15,7.35],DIVE=[5.5,6.85],PULL=[9.3,10.2];
const bird=t=>{const R=rise(t),h=ss(...DIVE,t),e=ss(...PULL,t),w=beat(t),u=t-3.75;
 const ra=R.a,rn=R.n,roll=Math.PI*(1-ss(...ROLL,t)),soar=ss(5.35,5.8,t)*(1-ss(7.3,7.9,t));
 const x1=15*Math.sin((t-6.4)*2.1),y1=80+14*Math.sin((t-6.2)*1.5)+3.5*Math.sin(w+.9),b=-.40*Math.cos((t-6.4)*2.1)*ss(6.9,7.5,t)+roll,ca=[.16*Math.cos((t-6.4)*2.1),.05*Math.cos((t-6.2)*1.5),1],cn=[Math.sin(b),Math.cos(b),0];
 const f=sat((t-9.7)/1.6),g=ss(.62,.86,f),up=ss(.5,1,f),fz=EZ-mix(760,205,f**1.25),fy=mix(66,194,f**1.7)+4*Math.sin(w+.9)*(1-g),fa=[0,mix(.10,.93,up),mix(1,.36,up)],fn=[0,mix(1,-.3,up),mix(0,-1,up)];
 let p=V.mix(R.p,[x1,y1,cz(t)],h);p=V.mix(p,[5*Math.sin(f*5)*(1-g),fy,t<9.7?cz(t):fz],e);
 const a=V.mix(V.mix(ra,ca,h),fa,e),n=V.mix(V.mix(rn,cn,h),fn,e),[A1,S1,N1]=frameOf(a,n);
 const o=ss(.30,.95,u),pa=(r,c,f)=>mix(mix(r,c,h),f,e);
 return{p,a:A1,s:S1,n:N1,S:pa(112,74,mix(74,112,ss(.1,.9,f))),wing:wing(w,{fwd:pa(.40,0,.42*up),amp:pa(.98,.94,1),open:mix(.12,1,o),glide:Math.max(mix(.72,.94,ss(6.0,6.4,t))*soar,pa(0,0,g)),lift:pa(0,0,.34*g)}),tail:pa(mix(.25,1,ss(.5,1.3,u)),.5,mix(.5,1.15,up)),neck:pa(1.25*ss(.2,1.2,u),0,1.25*ss(.4,.95,f)),lagk:pa(1,.40,mix(.4,1,up))}};
// ---- one camera. Each key: time, how much it follows the bird (x,y,z), offset, the same for the point it looks at, fov, roll
const KEY=[
 [0,   [0,0,0],[0,20,-44],    [0,0,0],[0,84,430],   74,-.045],
 [1.7, [0,0,0],[0,20,4],      [0,0,0],[0,86,430],   65,-.015],
 [2.9, [0,0,0],[4,15,74],     [0,0,0],[0,52,400],   64,.01],
 [3.75,[0,0,0],[22,7,158],    [0,.45,0],[0,52,330], 80,-.03],
 [4.5, [0,.35,0],[2,4,128],   [0,.9,0],[0,6,330],   86,-.05],
 [5.3, [0,.95,0],[-70,-8,44], [0,1,0],[0,-16,330],  78,.05],
 [6.1, [0,.9,.9],[-44,34,-250],[.4,1,1],[0,-6,20], 76,.08],
 [6.9, [.3,1,1],[-10,54,-236],[.7,1,1],[0,-12,50],  76,.03],
 [7.7, [.4,1,1],[24,26,-196], [.7,1,1],[0,2,60],    84,-.09],
 [8.5, [.4,1,1],[-26,12,-192],[.7,1,1],[0,12,60],   88,.10],
 [9.1, [.5,1,1],[30,84,-150], [.8,1,1],[0,-4,30],   84,.02],
 [9.6, [.6,1,1],[62,142,4],   [1,1,1],[0,-4,8],     82,-.10],
 [10.05,[.3,.6,1],[34,58,206],[.9,1,1],[0,2,0],     78,-.06],
 [10.6,[0,.1,.3],[6,16,1408],  [.6,1,.6],[0,-10,640],72,.02],
 [11.3,[0,0,0],[0,26,EZ],     [0,0,0],[0,176,EZ-430],68,0]];
const flat=k=>[k[1],k[2],k[3],k[4],k[5],k[6]].flat(),KV=KEY.map(flat),KN=KV[0].length;
const keyAt=t=>{let i=0;while(i<KEY.length-2&&t>=KEY[i+1][0])i++;const T=j=>KEY[j][0],h=T(i+1)-T(i),u=sat((t-T(i))/h),n=KEY.length-1,o=[];
 const tan=(j,q)=>{if(j===0||j===n)return 0;const a=(KV[j][q]-KV[j-1][q])/(T(j)-T(j-1)),b=(KV[j+1][q]-KV[j][q])/(T(j+1)-T(j)),x=T(j)-T(j-1),y=T(j+1)-T(j);return(a*y+b*x)/(x+y)};
 const u2=u*u,u3=u2*u;for(let q=0;q<KN;q++)o.push((2*u3-3*u2+1)*KV[i][q]+(u3-2*u2+u)*h*tan(i,q)+(-2*u3+3*u2)*KV[i+1][q]+(u3-u2)*h*tan(i+1,q));return o};
const cams=[t=>{const k=keyAt(Math.max(0,t)),p=bird(t-.05).p,E0=[0,1,2].map(j=>k[j]*p[j]+k[3+j]),A0=[0,1,2].map(j=>k[6+j]*p[j]+k[9+j]);
  const hit=Math.max(0,t-3.72),sh=t>3.72?Math.exp(-hit*2.4)*5*ss(0,.04,hit):0,go=.45+1.1*ss(5.6,6.6,t)*(1-ss(10.2,11,t));
  E0[0]+=noise(t*1.4,1)*go+sh*noise(t*2.4,3);E0[1]=Math.max(5,E0[1]+noise(t*1.4,2)*go*.8+sh*.5*Math.abs(noise(t*2.4,5)));return cam(E0,A0,k[12],k[13]+.008*noise(t*1.5,4)+sh*.006)},
 t=>{const u=t-TB,sh=Math.exp(-u*2.6)*6*ss(0,.04,u);return cam([sh*noise(t*2.6,1)+noise(t*1.4,1)*.45,mix(26,40,eio(u/6.6))+sh*noise(t*2.6,2)+noise(t*1.4,2)*.36,EZ+mix(0,-46,eio((u-1)/5.6))],[0,mix(176,112,eio(u/1.5)),EZ-430],mix(68,67,eo(u/3)),sh*.004*noise(t*2,7)+.008*noise(t*1.5,4))}];
// ---- sparks that fall off the wings
const SH=[];for(let i=0;i<1900;i++)SH.push({s:i&1?1:-1,u:.12+.88*rnd()**.7,l:.5+1.1*rnd(),o:rnd(),v:[rg(),rg(),rg()],b:rnd()**2});
function shed(L,f,t,t0,k,amt=1){for(const q of SH){if(q.o>amt)continue;const a=((t/q.l+q.o*17.3)%1)*q.l,te=t-a;if(te<t0)continue;const B=f(te),p0=onWing(B,q.s,q.u),v=V.mul(q.v,16);v[1]-=5;const p=drag(p0,v,1.4,20,a),p1=drag(p0,v,1.4,20,Math.max(0,a-.05)),c=a/q.l;L.line(p1,p,.22+.3*q.b,heat(.12+.85*c),k*(1-c)*(.35+2.1*q.b)*(.6+.4*Math.sin(q.o*99+t*31)))}}
const FL=[];for(let i=0;i<2600;i++)FL.push({k:i%5,s:i&1?1:-1,u:.05+.95*rnd(),o:rnd(),l:.28+.42*rnd(),v:[rg(),rg(),rg()],b:.4+.6*rnd()});
function flames(L,f,t,t0,k){for(const q of FL){const a=((t/q.l+q.o*31.7)%1)*q.l,te=t-a;if(te<t0)continue;const B=f(te),S=B.S/110,c=a/q.l;let p0;if(q.k===0)p0=[0,1,2].map(j=>B.p[j]+B.a[j]*B.S*(.35-.6*q.u)+B.s[j]*B.S*.06*q.v[0]);else p0=onWing(B,q.s,q.u);const v=[0,1,2].map(j=>-B.a[j]*(46+30*q.b)*S+q.v[j]*16*S);v[1]+=16*S;let l=null;for(let j=0;j<4;j++){const x=a+j*.035,p=drag(p0,v,1.6,-26*S,x),w=Math.sin(x*17+q.o*50)*3.2*S*x*2.4;p[0]+=w*B.s[0];p[1]+=w*.5;p[2]+=w*B.s[2];if(l)L.line(l,p,(1.5-1.1*c)*(1-j*.2)*S*q.b,heat(.10+.8*c+.08*j),k*.55*(1-c)*q.b);l=p}}}
// ---- smoke of glowing embers for 2026
function old(L,t,k){for(const q of OLD){const x=q.x,y=128+q.y,tr=.62+(.5-q.x/235)*1.05+(.5-q.y/85)*.25+(Math.sin(Math.floor(q.x/9)*7.1+Math.floor(q.y/9)*3.7)*.5+.5)*.42+q.r*.10,a=t-tr,z=430+q.z;const fl=.55+.45*Math.sin(t*(11+9*q.q)+q.r*60);
  if(a<0){if(q.r>.10)continue;const hot=ss(-.5,0,a),h=(q.e?1.7:1.1)*(1+3.6*q.q*q.q)*(.6+.7*fl);const sway=Math.sin(t*5+x*.09+q.r*2)*.9;L.line([x,y,z],[x+sway,y+h,z],.42,heat(mix(.42,.12,q.e*.6+hot*.4)+.2*q.q),k*(q.e?.85:.42)*(.6+.6*fl)*(1+hot));
   {const b=((t*.7+q.q*9)%1),yy=y+b*46,xx=x+Math.sin(b*6+q.q*40)*5+b*12;L.line([xx-.3,yy-1.4,z],[xx,yy,z],.28,heat(.2+.7*b),k*1.3*(1-b))}}
  else{const life=1.1+1.5*q.q;if(a>life)continue;const hv=q.q<.55,v=hv?[6+q.v[0]*13,2+q.v[1]*9,q.v[2]*12]:[46+q.v[0]*34,20+q.v[1]*26,q.v[2]*26],kd=hv?.5:1.5,gg=hv?95:16,p=drag([x,y,z],v,kd,gg,a),p1=drag([x,y,z],v,kd,gg,Math.max(0,a-.045)),c=a/life,w=Math.sin(a*6+q.r*40)*2.2*c;p[0]+=w;p1[0]+=w;if(p[1]<0)continue;L.line(p1,p,.40*(1-.4*c),heat(.08+.92*c),k*(1-c)*(.5+1.3*q.r)*(.6+.5*fl))}}}
const EM0=2.62,emb=t=>{const a=Math.max(0,t-EM0),y=Math.max(-1,100-6*a-88*a*a);return[Math.sin(a*5)*5*(1-a),y,330]};
function ember(L,t,k){if(t<EM0-.4)return;let l=emb(t);const g=ss(EM0-.4,EM0+.1,t);for(let i=1;i<14;i++){const p=emb(t-i*.02);L.line(l,p,.8*(1-i/15),heat(.1+i/16),k*g*2.4*(1-i/14));l=p}L.dot(emb(t),1.5,[1,.75,.42],k*g*7);for(let i=0;i<60;i++){const q=SH[i],a=((t/q.l+q.o*17)%1)*q.l*.6;if(t-a<EM0)continue;const p=drag(emb(t-a),V.mul(q.v,9),2,8,a);L.dot(p,.28,heat(a*1.6),k*2*(1-a/q.l))}}
const SPL=[];for(let i=0;i<4200;i++){const r=rnd(),a=rnd()*TAU;SPL.push({a,r,h:rnd()**1.6,q:rnd(),w:rnd()})}
function splash(L,t,k){const a0=t-3.72;if(a0<0||a0>3)return;for(const q of SPL){const d=q.r*.22,a=a0-d;if(a<0)continue;const o=8+58*(1-q.h)*q.w+6,v=[Math.cos(q.a)*o,60+175*q.h,Math.sin(q.a)*o],r0=3+15*q.q*q.w+2*Math.sin(q.a*5),s=[Math.cos(q.a)*r0,0,330+Math.sin(q.a)*r0],p=drag(s,v,.55,82,a),p1=drag(s,v,.55,82,Math.max(0,a-.035));if(p[1]<0)continue;const gl=1-ss(.7,2.1,a);const fire=q.q<.38;L.line(p1,p,fire?.42:.30,fire?heat(.1+a*.45):[1,.70,.46],k*gl*mix(.04,1,ss(.08,.6,a0))*(fire?.95:.15)*(.5+q.w))}
 for(let i=0;i<260;i++){const an=i/260*TAU,R=8+120*(1-Math.exp(-a0*1.5)),f=Math.exp(-a0*2.4);const p=[Math.cos(an)*R,.5,330+Math.sin(an)*R],e=[Math.cos(an+.03)*R,.5+2*f,330+Math.sin(an+.03)*R];L.line(p,e,.22,[1,.5,.18],k*f*.16*ss(.02,.25,a0)*(.4+.6*Math.sin(an*7+a0*9)*Math.sin(an*17)))}}
// ---- the bridge's cables and the boats
const BZ=1010,CAB=[];for(const x of[-88,88])for(const dx of[-5.6,5.6])for(let y=34;y<214;y+=6)CAB.push([[x+dx,y,BZ-7.2],[x+dx,y+3.4,BZ-7.2],.22]);for(const y of[166.6,177.4,201.6,210.4])for(let x=-82;x<82;x+=6)CAB.push([[x,y,BZ-5.4],[x+3.4,y,BZ-5.4],.2]);for(const z of[-7,7]){let l=null;for(let i=0;i<=200;i++){const x=(i/200*2-1)*400,ax=Math.abs(x),y=ax<88?34+168*(x/88)**2*.9+10:216*Math.max(0,1-(ax-88)/312)**1.35+30,p=[x,Math.min(y,214),BZ+z];if(l){CAB.push([l,p,.31,i%4===0]);}if(i%5===0)CAB.push([[x,31,BZ+z],p,.16]);l=p}}
const BOAT=[];for(let i=0;i<120;i++)BOAT.push({x:(i&1?1:-1)*(24+46*rnd()),z:90+rnd()*2900,q:rnd(),s:.8+.9*rnd()});
function world(L,t,k,ez){if(Math.abs(ez-BZ)<1500)for(const[a,b,w,d]of CAB){L.line(a,b,w,[.9,.62,.40],k*(w>.3?.13:.10));if(d)L.dot(b,.42,[1,.78,.5],k*.9)}
 for(const b of BOAT){if(Math.abs(b.z-ez)>1300)continue;const y=1.4+.35*Math.sin(t*1.6+b.q*9),x=b.x+Math.sin(t*.3+b.q*20)*1.5,g=(.8+.2*Math.sin(t*9+b.q*70))*(t>TB?.45:1),s=b.s;L.line([x-2.6*s,y-.6,b.z],[x+2.6*s,y-.6,b.z],.35,[.5,.26,.12],k*.45);L.dot([x,y+1.5*s,b.z],.75*s,[1,.55,.2],k*2.1*g);L.dot([x-1.7*s,y+.6,b.z],.4,[1,.62,.3],k*1.2*g)}}
// ---- the last burst: every spark finds its place in 2027
const LIME=[.275,.87,.045],NP=q=>[-q.x,146+q.y,EZ-430+q.z];const BU=[];for(let i=0;i<5200;i++){const y=1-2*rnd(),z=Math.sqrt(1-y*y),a=rnd()*TAU;BU.push([z*Math.cos(a),y,z*Math.sin(a),rnd(),rnd()])}
function next(L,t,k,n){if(t-TB<.24){const z=(t-TB)/.24,g=x=>{const f=bird(x);return{...f,S:f.S*(1+.45*z)}};birdLines(L,g,TB,k*(1-z)**2);flames(L,g,TB,9,k*(1-z)**2);shed(L,bird,TB,9,k*(1-z)**2)}const a=t-TB,still=a>1.75,KK=k;if(still&&n)k=0;else if(still)k=1;if(a<0)return;const c0=bird(TB).p;
 const mv=(q,i,a)=>{const d=BU[i%5200],v=V.mul(d,(150+170*q.q)*1.5),b=drag(c0,v,2.6,10,a),u=eio((a-.42-.45*q.r)/.85);const g=NP(q);const sw=(1-u)*u*46;return[mix(b[0],g[0],u)+sw*Math.sin(q.q*6.3),mix(b[1],g[1],u)+sw*Math.cos(q.q*6.3),mix(b[2],g[2],u),u]};
 if(k)NEW.forEach((q,i)=>{const p=mv(q,i,a),p1=mv(q,i,Math.max(0,a-.05)),u=p[3],fl=.62+.38*Math.sin(t*(9+13*q.q)+q.r*70);const c=V.mix(heat(.05+.5*q.q),LIME,ss(.55,1,u));if(u<.995)L.line(p1,p,.40,c,k*(.09+.22*u*u));else{const h=.25+.7*q.q;L.line([p[0],p[1]-h,p[2]],p,.42,V.mix(c,[.75,1,.55],q.q>.93?.7*fl:0),k*(q.e?.9:.8)*fl*(q.q>.975?.8:.8*(1-ss(1.35,1.75,a))))}
  if(u>=.995&&q.r<.10){const l=.9+q.q,b=((t/l+q.q*9)%1);L.dot([p[0]+q.v[0]*7*b,p[1]-b*b*34,p[2]],.30,V.mix(LIME,[.06,.22,.02],b),k*2.4*(1-b))}});
 if(still)k=KK;if(a<3)for(const d of BU){const v=V.mul(d,(190+330*d[3])*1.5),life=.9+1.9*d[4];if(a>life)continue;const p=drag(c0,v,1.55,26,a);let l=drag(c0,v,1.55,26,Math.max(0,a-.10));const c=a/life;L.line(l,p,.36,heat(.12+c*.9),k*(1-c)*.25*(1.5+.9*Math.sin(t*37+d[3]*80)))}
 if(a<.3)L.dot(c0,30+60*a,[1,.70,.38],k*.75*(1-a/.3)**2)}
// ---- titles: carved metal, lit by the fire below. They burn in and burn away.
const ti=(s,ls,o)=>({c:E.carve(s,`bold 190px ${FACE}`,ls),...o});
const YEAR=s=>E.carve(s,`bold 300px ${FACE}`,6,420);
const Y26=YEAR('2026'),Y27=YEAR('2027');
const WORDS=[ti('TRIED TO',58,{w:330,y:1010,i:[-1,.3,.2,1],o:[1.75,.35,.35,-1],k:1.5}),ti('BURN YOU DOWN',34,{w:600,y:1096,i:[-1,.3,.2,1],o:[1.9,.35,.35,-1],k:1.5}),
 ti('YOU RISE',74,{w:440,y:292,i:[3.92,.2,.12,0],o:[5.55,.2,.2,1],k:1.4}),ti('BRIGHTER',60,{w:600,y:388,i:[4.08,.2,.12,0],o:[5.65,.2,.2,1],k:1.4}),
 ti('HAPPY NEW YEAR',30,{w:600,y:1068,i:[12.6,.5,.25,0],k:1.6})];
function titles(t,c){const D=46,H=Math.tan(c.fov*Math.PI/360)*D/960,m=c.M,at=(px,py)=>{const X=(px-540)*H,Y=(960-py)*H;return[0,1,2].map(j=>c.eye[j]+m[j]*X+m[3+j]*Y+m[6+j]*D)},o=[],fl=1+.16*Math.sin(t*13)+.10*Math.sin(t*23.7);
 const wq=(C,w,p,dx)=>{const s=w/C.ink,W=C.w*s/2,h=C.h*s/2;return[[p[0]-W*dx,p[1]-h,p[2]],[p[0]+W*dx,p[1]-h,p[2]],[p[0]-W*dx,p[1]+h,p[2]],[p[0]+W*dx,p[1]+h,p[2]]]};
 if(t<3.4)o.push({c:Y26,world:1,P:wq(Y26,232,[0,128,430],1),i:[-1,.3,.2,1],o:[.70,1.05,.55,-1],flick:fl*1.25});
 if(t>TB+.9)o.push({c:Y27,world:1,P:wq(Y27,232,[0,146,EZ-430],-1),i:[TB+1.05,.25,.45,0],lime:1,flick:1});
 for(const w of WORDS){if(t<w.i[0]-.1||(w.o&&t>w.o[0]+w.o[1]+w.o[2]+.3))continue;const s=w.w?w.w/w.c.ink:Math.min(w.h,600/w.c.ink),W=w.c.w*s/2,h=w.c.h*s/2,gr=1+.012*Math.max(0,t-Math.max(0,w.i[0])),X=W*gr,Y=h*gr;o.push({...w,flick:fl,P:[at(540-X,w.y+Y),at(540+X,w.y+Y),at(540-X,w.y-Y),at(540+X,w.y-Y)]})}return o}
let mark=null;const drawMark=t=>{if(!mark)return;const g=E.T2,w=236,h=w*mark.naturalHeight/mark.naturalWidth,al=.82*Math.max(1-ss(3.35,3.65,t),ss(5.9,6.3,t));g.clearRect(0,0,1080,1920);g.globalAlpha=al;g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=22;g.drawImage(mark,540-w/2,1392-h/2,w,h);g.drawImage(mark,540-w/2,1392-h/2,w,h)};
const LINES=WORDS.length;let NAME='';
export const seconds=END,setName=n=>{NAME=n.replace(/\u200d(?=\p{Extended_Pictographic})|[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u{E0020}-\u{E007F}\ufe0f\u20e3]/gu,'').replace(/\s+/g,' ').trim();for(const w of WORDS.splice(LINES))E.forget(w.c);if(NAME)WORDS.push(ti('FROM '+NAME.toUpperCase(),40,{h:.188,y:1146,i:[12.95,.4,.2,0],k:2.3}));return NAME};
export const frame=t=>{drawMark(t);const end=t>=TB,cf=cams[end?1:0],c=cf(t),B=bird,alive=t<TB,fly=ss(...DIVE,t)*(1-ss(9.7,10.8,t));
 const fires=FW.map(f=>({p:f.p,c:f.c,k:flash(f,t)})).filter(f=>f.k>.02).sort((a,b)=>b.k-a.k).slice(0,8);
 let light,lc=[1,.38,.10];const fk=1+.10*Math.sin(t*19)+.06*Math.sin(t*31);
 const early=()=>{const o=ss(2.5,2.9,t);return[0,mix(128,emb(t)[1],o),mix(430,330,o)-14,(8.5*(1-ss(.9,2.5,t))+.55)*fk]};
 if(t<3.72)light=early();
 else if(!end){const q=B(t),f=5*Math.exp(-(t-3.72)*2.2),g=ss(3.70,4.02,t);light=[q.p[0],Math.max(12,q.p[1]),q.p[2],mix(.55,mix(10,6.5,fly)*fk+f+6*ss(10.85,11.3,t),g)]}
 else{const a=t-TB,u=ss(.8,1.5,a),c0=bird(TB).p;light=[mix(c0[0],0,u),mix(c0[1],146,u),mix(c0[2],EZ-430+16,u),mix(62*Math.exp(-a*2.7)+3,2.7,u)*fk];lc=V.mix([1,.42,.13],[.30,.85,.07],u)}
 const bz=V.len(V.sub(light,c.eye))*.8,moon=end?mix(.16,.36,ss(.8,2,t-TB)):mix(mix(1,.42,ss(3.6,4.2,t)),.16,ss(10.3,11.2,t));
 E.render({time:t,t0:end?TB:-1,shutter:1/60,sub:8,...c,cam:cf,light,lightC:lc,moon,fires,birdZ:bz,expo:1.55,ca:.0011+.004*(end?Math.exp(-(t-TB)*5):0),fade:1,titles:titles(t,c),
  lines:(L,x,k,n)=>{world(L,x,k,c.eye[2]);if(t<4.6){old(L,x,k);if(t<3.8)ember(L,x,k)}splash(L,x,k);if(alive&&x>3.72){birdLines(L,B,x,k*mix(.24,1,ss(3.95,4.85,x)));shed(L,B,x,4,k,mix(.7,1,fly));flames(L,B,x,3.72,k)}if(end)next(L,x,k,n);if(t>12.7){birdLines(L,back,x,k);shed(L,back,x,12.7,k);flames(L,back,x,12.7,k)}for(const f of FW)shell(L,f,x,k)}});return E.L.n};
// ---- our mark, small and steady
{const im=new Image();im.src=window.FILES['mark.svg'];await im.decode();mark=im}
