// The phoenix: bones, feathers and body, all turned into short glowing lines.
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mad:(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
let seed=4711;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rg=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const RAMP=[[0,1,.80,.46],[.2,1,.58,.19],[.45,1,.34,.065],[.72,.92,.13,.03],[1,.52,.030,.035]];
const heat=u=>{u=sat(u);for(let i=1;i<RAMP.length;i++)if(u<=RAMP[i][0]){const a=RAMP[i-1],b=RAMP[i],k=(u-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k)]}return RAMP[4].slice(1)};
const N=12; // points per feather curve
// ---- pose: joints in the bird's own axes (a forward, s side, n back/up)
function wing(ph,o){ // ph: wingbeat phase, 0 = top of the stroke
 const up=ss(-.25,.75,-Math.sin(ph)),A=o.amp??1,g=o.glide??0; // up: 1 while the wing is lifted, then it folds
 const w=(1-g)*A,p1=mix(.12,.62*Math.cos(ph)+.12,w)+(o.lift||0),p2=p1+mix(.05,.34*Math.cos(ph-.75)-.10,w),p3=p2+mix(.12,.62*Math.cos(ph-1.35)-.04,w);
 const f1=mix(.34,.20,g)+.16*up*w+(o.fwd||0),f2=mix(.20,.12,g)-.34*up*w+(o.fwd||0)*.8,f3=mix(-.22,-.12,g)-.62*up*w+(o.fwd||0)*.5,op=o.open??1;
 const dir=(p,f)=>[Math.sin(f),Math.cos(f)*Math.cos(p),Math.cos(f)*Math.sin(p)],L=[.34,.40,.30].map(v=>v*mix(.35,1,op));
 const j=[[.10,.055,.035]];[[p1,f1],[p2,f2],[p3,f3]].forEach(([p,f],i)=>j.push(V.mad(j[i],dir(p,f),L[i])));
 return{j,fold:up*w*.55+(1-op)*.8,p:[p1,p2,p3]}}
const JT=[0,.33,.70,1];
function onArm(w,t){let i=t<JT[1]?0:t<JT[2]?1:2;const k=(t-JT[i])/(JT[i+1]-JT[i]),b=V.norm(V.sub(w.j[i+1],w.j[i]));const sm=.28,e=i<2&&k>1-sm?.5*(k-1+sm)/sm:i>0&&k<sm?-.5*(sm-k)/sm:0;let b2=b;if(e>0)b2=V.norm(V.mix(b,V.norm(V.sub(w.j[i+2],w.j[i+1])),e));if(e<0)b2=V.norm(V.mix(b,V.norm(V.sub(w.j[i],w.j[i-1])),-e));return[V.mix(w.j[i],w.j[i+1],k),b2]}
// ---- feathers
const F=[];const feather=o=>{const f=Object.assign({lag:.07,bend:0,cup:0,wid:.03,h0:.2,h1:1,a:.4,lines:16,barbs:26,lift:0},o);f.s=[];
 for(let k=0;k<f.lines;k++){const q=((k+.5)/f.lines*2-1)*.92+rg()*.1;f.s.push({q,u0:0,u1:(1-Math.abs(q)**2*.38)*(.86+.16*rnd()),b:.4+.6*rnd(),n:5,g:rnd()})}
 for(let k=0;k<f.barbs*2;k++){const u=.05+.9*(k/f.barbs/2),sd=k&1?1:-1;f.s.push({q:0,q1:sd*(.85+.3*rnd()),u0:u,u1:Math.min(1.04,u+.09+.07*rnd()),b:.35+.65*rnd(),n:2,g:rnd()*1.2,barb:1})}
 f.s.push({q:0,u0:0,u1:.95,b:1.5,n:8,g:0,shaft:1});F.push(f)};
for(const sd of[-1,1]){
 for(let i=0;i<11;i++){const t=i/10;feather({w:sd,t:mix(.715,1,t**.85),fan:mix(.16,1.62,t**.95),lines:22,len:mix(.66,.84,Math.sin(t*2.4)),wid:mix(.040,.030,t),bend:mix(-.22,.05,t),cup:.16,lag:.075,h0:.24,h1:1.02,a:.42,tip:1})}
 for(let i=0;i<14;i++){const t=i/13;feather({w:sd,t:mix(.10,.70,t),fan:mix(-.10,.13,t),lines:20,len:mix(.42,.63,t**.8),wid:.040,bend:mix(.1,-.16,t),cup:.12,lag:.06,h0:.24,h1:.98,a:.38,tip:1})}
 for(let r=0;r<4;r++)for(let i=0;i<20-r;i++){const t=(i+.5*(r&1))/(20-r);feather({w:sd,t:mix(.04,.985,t),fan:mix(-.06,1.25,t**2.6),len:mix(.24,.30,Math.sin(t*2.6))*(1-r*.2),wid:.026-.0025*r,bend:0,cup:.05,lag:.035,lift:.012+.011*r,h0:.12+.02*r,h1:.74-.09*r,a:.34,lines:6,barbs:10})}}
for(let i=0;i<13;i++){const t=i/12*2-1;feather({tail:1,curl:(i%2?1:-1)*(.7+.7*rnd()),fan:t*.62,len:mix(1.95,1.05,Math.abs(t)**1.15),wid:.05,bend:t*(.10+.5*(i%2)-.25),lag:.62,h0:.22,h1:1,a:.36,lines:34,barbs:60,wv:rnd()*6.28,tip:1})}
for(let i=0;i<16;i++){const t=i/15*2-1;feather({tail:1,fan:t*.62,len:.5-.14*t*t,wid:.034,bend:-t*.2,lag:.14,h0:.14,h1:.8,a:.34,lines:8,barbs:14,wv:rnd()*6.28,lift:.02})}
for(let i=0;i<9;i++)feather({crest:1,fan:i/8,len:.40-.022*i,wid:.015,bend:.7,lag:.1,h0:.1,h1:.85,a:.42,lines:5,barbs:10,tip:1});
// body rings along the spine: forward, height, radius
const SP=[[-.33,-.012,.016],[-.20,-.012,.052],[-.03,-.008,.079],[.11,.006,.076],[.215,.026,.060],[.315,.058,.046],[.405,.092,.039],[.470,.110,.047],[.530,.102,.033]];
const spine=t=>{const f=sat(t)*(SP.length-1),i=Math.min(SP.length-2,f|0),k=f-i,q=[Math.max(0,i-1),i,i+1,Math.min(SP.length-1,i+2)].map(j=>SP[j]);return[0,1,2].map(j=>.5*(2*q[1][j]+(q[2][j]-q[0][j])*k+(2*q[0][j]-5*q[1][j]+4*q[2][j]-q[3][j])*k*k+(3*q[1][j]-q[0][j]-3*q[2][j]+q[3][j])*k*k*k))};
const BODY=[];for(let i=0;i<4200;i++){const t=Math.pow(rnd(),.9);BODY.push({t,phi:rnd()*6.2832,l:mix(.085,.028,ss(.35,.8,t))*(.6+.7*rnd()),b:.3+.7*rnd(),c:.18+.5*rnd()})}
const BEAK=[];for(let i=0;i<46;i++){const p=i/46*6.2832;BEAK.push({p,b:.7+.3*rnd()})}
// neck: a -> s, so the head is seen from the side while the body stands upright
const neck=(f,nk)=>{if(!nk||f<=.18)return{c:[f,0,0],u:[0,0,1],s:[0,1,0]};const x=f-.18,L=.25,R=L/nk,ph=nk*Math.min(x/L,1),e=Math.max(0,x-L),m=ss(0,.8,x/L);const F=[Math.cos(ph),Math.sin(ph),0],c=[.18+R*Math.sin(ph)+F[0]*e,R*(1-Math.cos(ph))+F[1]*e,0];const u=V.norm(V.mix([0,0,1],[Math.sin(ph),-Math.cos(ph),0],m));return{c,u,s:V.norm(V.cross(u,F)),F}};
export function birdLines(out,at,t,k){ // at(time) gives {p,a,s,n,S,wing}
 const P=[];for(let i=0;i<=N;i++)P.push(i/N);const cache=new Map(),pose=x=>{const key=Math.round(x*2000);let v=cache.get(key);if(!v){v=at(x);cache.set(key,v)}return v};
 const W=(q,l)=>[q.p[0]+q.S*(q.a[0]*l[0]+q.s[0]*l[1]+q.n[0]*l[2]),q.p[1]+q.S*(q.a[1]*l[0]+q.s[1]*l[1]+q.n[1]*l[2]),q.p[2]+q.S*(q.a[2]*l[0]+q.s[2]*l[1]+q.n[2]*l[2])];
 const C=[],D=[],lk=pose(t).lagk??1;
 for(const f of F){
  for(let i=0;i<=N;i++){const u=i/N,q=pose(t-f.lag*u*(f.tail?(u*.5+.5)*lk:1));let b,dir,sd;
   if(f.w){const w=q.wing,[p,bn]=onArm(w,f.t),fan=f.fan*(1-w.fold)+f.fan*.35*w.fold;const back=V.norm(V.mad([-1,0,0],bn,V.dot(bn,[1,0,0])));const cf=Math.cos(fan+f.bend*u),sf=Math.sin(fan+f.bend*u);dir=V.add(V.mul(back,cf),V.mul(bn,sf));const nn=V.norm(V.cross(back,bn));const nz=nn[2]<0?V.mul(nn,-1):nn;b=V.mad(p,nz,f.lift);sd=V.add(V.mul(bn,cf),V.mul(back,-sf));dir=V.mad(dir,nz,-f.cup*u);b=[b[0],b[1]*f.w,b[2]];dir=[dir[0],dir[1]*f.w,dir[2]];sd=[sd[0],sd[1]*f.w,sd[2]]}
   else if(f.tail){const fan=f.fan*(q.tail??1),wv=Math.sin(f.wv+t*2.6-u*4.2)*(.10+.26*u)*u;const an=fan+f.bend*(q.tail??1)*u+wv+(f.curl||0)*u*u*u*u*Math.min(1,(q.tail??1))**2;b=[-.20-.05*Math.cos(f.fan*3+f.wv),f.fan*.085,f.lift];dir=[-Math.cos(an),Math.sin(an),-.05-.10*u+.06*Math.sin(f.wv*2+t*2.3-u*3)];sd=[Math.sin(an),Math.cos(an),.12*Math.sin(f.wv)]}
   else{const an=2.30+f.fan*.62-f.bend*u*.6;b=[.475-.055*f.fan,(f.fan-.5)*.03,.150-.012*f.fan];dir=[Math.cos(an)*.95-.2*u,(f.fan-.5)*.34,Math.sin(an)*.9];sd=[-Math.sin(an),.5,Math.cos(an)]}
   const L=f.len*u;if(f.crest){const m=neck(.47,q.neck||0),F=m.F||[1,0,0],J=v=>[0,1,2].map(j=>F[j]*v[0]+m.s[j]*v[1]+m.u[j]*v[2]);b=V.add(m.c,J([b[0]-.47,b[1],b[2]]));dir=J(dir);sd=J(sd)}C[i]=W(q,V.mad(b,dir,L));const z=f.wid*Math.pow(Math.sin(Math.PI*Math.min(1,.05+.9*u**.9)),.7)*q.S;D[i]=[0,1,2].map(j=>(q.a[j]*sd[0]+q.s[j]*sd[1]+q.n[j]*sd[2])*z)}
  const ev=(u,q)=>{u=Math.min(u,1.02)*N;const i=Math.min(N-1,u|0),k=u-i,a=C[i],b=C[i+1],c=D[i],d=D[i+1];return[a[0]+(b[0]-a[0])*k+(c[0]+(d[0]-c[0])*k)*q,a[1]+(b[1]-a[1])*k+(c[1]+(d[1]-c[1])*k)*q,a[2]+(b[2]-a[2])*k+(c[2]+(d[2]-c[2])*k)*q]};
  const S=pose(t).S;
  for(const s of f.s){let l=ev(s.u0,s.q);const tw=.72+.28*Math.sin(s.g*40+t*(7+9*s.g));for(let i=1;i<=s.n;i++){const v=i/s.n,u=mix(s.u0,s.u1,v),p=ev(u,s.barb?s.q1*v:s.q),c=heat(mix(f.h0,f.h1,u)+(s.barb?.05:0)+.08*Math.abs(s.q)-(s.shaft?.14:0));const fade=s.shaft?1-.8*u:s.barb?.9-.35*v:.55+.65*u-.75*u*u;out.line(l,p,S*(s.shaft?.0036*(1.2-u):.0021),c,f.a*.8*s.b*tw*fade*k);l=p}
   if(f.tip&&!s.barb&&!s.shaft&&s.g>.35){const e=.5+.5*Math.sin(s.g*90+t*13);out.dot(l,S*(.0028+.004*s.b*s.b),[1,.66,.3],k*(.5+2.2*e*e*s.b))}}}
 const q=pose(t),S=q.S,nk=q.neck||0,HP=(f,y,h)=>{const m=neck(f,nk);return W(q,[0,1,2].map(j=>m.c[j]+m.u[j]*h+m.s[j]*y))},ax=(p,phi,r)=>HP(p[0],Math.cos(phi)*r,p[1]+Math.sin(phi)*r);
 for(const b of BODY){const p=spine(b.t),e=spine(b.t-b.l*1.05),a=ax(p,b.phi,p[2]),c=ax(e,b.phi+.05,e[2]*1.07+.004);out.line(a,c,S*.0019,heat(b.c+.22+.16*Math.sin(b.phi)),.30*b.b*k*(.12+1.05*(.5+.5*Math.sin(b.t*88+Math.cos(b.phi*7)*1.7))**1.6))}
 for(const b of BEAK){let l=null;for(let i=0;i<=9;i++){const v=i/9,r=.032*(1-v)**.62,y=.104+.012*v-.088*v*v*v;const p=HP(.528+.088*Math.sin(v*1.75)/Math.sin(1.57),Math.cos(b.p)*r*.62,y+Math.sin(b.p)*r);if(l)out.line(l,p,S*.0017,heat(.10+.34*Math.abs(Math.sin(b.p*3+v*9))+.14*v),.34*b.b*k*(.25+1.1*(.5+.5*Math.sin(v*31+b.p*13+t*19))));l=p}}
 for(const s of[-1,1])for(let i=0;i<7;i++){const o=(i-3)*.0016;out.line(HP(.545,s*.024,.121+o),HP(.470,s*.043,.143+o),S*.0017,heat(.22),k*.42)}
 for(const s of[-1,1])out.dot(HP(.508,s*.036,.120),S*.0040,[1,.90,.62],k*3.4)}
export const onWing=(q,sd,t)=>{const p=onArm(q.wing,t)[0],l=[p[0],p[1]*sd,p[2]];return[0,1,2].map(j=>q.p[j]+q.S*(q.a[j]*l[0]+q.s[j]*l[1]+q.n[j]*l[2]))};
export{V,mix,sat,ss,rnd,rg,heat,wing};
