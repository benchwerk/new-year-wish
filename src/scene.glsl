#version 300 es
precision highp float;
layout(location=0) out vec4 o;
uniform vec2 res;uniform vec3 ro;uniform mat3 M;uniform float tanV,time,smoke,lift;uniform vec4 L0;uniform vec4 FP[8];uniform vec3 FC[8];uniform sampler2D mir;uniform float birdZ;uniform vec3 LC;uniform float moonK;
const float C=52.;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float cra(vec2 p,float s){vec2 c=floor(p*s);float v=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=c+vec2(i,j);float h=h2(g+3.7),r=.10+.36*h*h*h;vec2 e=(p*s-g-.25-.5*vec2(h2(g+.3),h2(g+7.1)))/r;float l=length(e),sd=dot(e,vec2(.7,.55));v+=smoothstep(1.35,1.,l)*smoothstep(.72,1.,l)*(.30-.55*sd)-smoothstep(1.,.5,l)*(.20-.28*sd);}return v;}
const mat2 T=mat2(.8,.6,-.6,.8);float fb(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=T*p*2.03+7.1;a*=.5;}return s;}
const float BZ=1010.;
float river(float z){return 84.+12.*sin(z*.0035+1.);}
struct B{vec3 e;vec2 c;float k;};
B bld(vec2 id){B b;b.k=h2(id+.37);float x=abs((id.x+.5)*C),z=(id.y+.5)*C;b.c=(id+.5)*C;b.e=vec3(0);if(x<river(z)+C*.66)return b;float r=h2(id+7.7),q=h2(id+3.3);float row=(x-river(z))/C;
 float H=30.+58.*b.k+150.*pow(r,2.6)*smoothstep(.6,2.6,row)+60.*pow(q,4.);float kz=fract(z/1300.);H+=130.*exp(-pow((kz-.62)*7.,2.))*r;if(row<1.7)H=min(H,46.+52.*b.k);
 b.e=vec3(C*(.30+.12*h2(id+1.3)),H,C*(.30+.12*h2(id+2.9)));return b;}
bool bx(vec3 p,vec3 im,vec3 sg,vec3 c,vec3 e,inout float T0,inout vec3 n){vec3 k=im*(p-c),w=abs(im)*e,a=-k-w,z=-k+w;float A=max(max(a.x,a.y),a.z),Z=min(min(z.x,z.y),z.z);if(A<Z&&A>0.&&A<T0){T0=A;n=-sg*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return true;}return false;}
// tiers: base, tower, crown, mast
float hit(vec3 p,vec3 d,out vec3 n,out vec2 id,out float tier,float far){vec3 sg=sign(d+1e-9),im=1./(d+sg*1e-6);vec2 c=floor(p.xz/C),s=sg.xz,iv=abs(im.xz),nx=((c+max(s,0.))*C-p.xz)*im.xz;float best=1e9;float tb=1e9;vec3 bn;if(p.z>BZ-1500.&&p.z<BZ+1500.){float zt=(BZ-p.z)*im.z;for(int k=0;k<2;k++){float x=k==0?-88.:88.;bx(p,im,sg,vec3(x,108.,BZ),vec3(5.5,108.,7.),tb,bn);}
  bx(p,im,sg,vec3(0,29.,BZ),vec3(420.,1.7,9.),tb,bn);bx(p,im,sg,vec3(0,172.,BZ),vec3(84.,5.,5.),tb,bn);bx(p,im,sg,vec3(0,206.,BZ),vec3(84.,4.,5.),tb,bn);}
 for(int i=0;i<76;i++){B b=bld(c);if(b.e.y>0.){vec3 q=vec3(b.c.x,0,b.c.y);float H=b.e.y,s1=H*(.52+.25*h2(c+8.)),tw=.62+.2*h2(c+9.);bool two=H>80.;float t=best;vec3 m;
   if(bx(p,im,sg,q+vec3(0,(two?s1:H)*.5,0),vec3(b.e.x,(two?s1:H)*.5,b.e.z),t,m)){tier=0.;n=m;id=c;}
   if(two&&bx(p,im,sg,q+vec3(0,H*.5,0),vec3(b.e.x*tw,H*.5,b.e.z*tw),t,m)){tier=1.;n=m;id=c;}
   if(H>120.&&bx(p,im,sg,q+vec3(0,H+H*.045,0),vec3(b.e.x*tw*.55,H*.05,b.e.z*tw*.55),t,m)){tier=2.;n=m;id=c;}
   if(H>135.&&bx(p,im,sg,q+vec3(0,H*1.2,0),vec3(.7,H*.13,.7),t,m)){tier=3.;n=m;id=c;}
   if(!two&&bx(p,im,sg,q+vec3(b.e.x*.3,H+2.2,-b.e.z*.2),vec3(5.,2.4,4.),t,m)){tier=4.;n=m;id=c;}
   best=t;if(best<1e8){if(tb<best){n=bn;tier=9.;id=c;return tb;}return best;}}
  float g=min(nx.x,nx.y);if(g>far)break;if(nx.x<nx.y){nx.x+=C*iv.x;c.x+=s.x;}else{nx.y+=C*iv.y;c.y+=s.y;}}
 if(tb<far){n=bn;tier=9.;id=c;return tb;}return -1.;}
float shadow(vec3 p,vec3 n){vec3 L=L0.xyz-p;float D=length(L);if(D>900.||L0.w<.05)return 1.;L/=D;if(dot(L,n)<=0.)return 1.;vec3 m;vec2 i;float k;float s=0.;for(int j=0;j<2;j++){float a=h2(gl_FragCoord.xy+float(j)*37.+fract(time)*71.)*6.283,r=26.*sqrt(h2(gl_FragCoord.yx+float(j)*17.+fract(time)*53.));vec3 q=L0.xyz+vec3(cos(a)*r,sin(a)*r,0.)-p;float e=length(q);float t=hit(p+n*.12,q/e,m,i,k,e);s+=(t>0.&&t<e)?0.:.5;}return s;}
vec3 lights(vec3 p,vec3 n,float wrap){float sw=shadow(p,n);vec3 L=L0.xyz-p;float D2=dot(L,L);vec3 c=LC*L0.w*sw*max(0.,(dot(n,L/sqrt(D2))+wrap)/(1.+wrap))/(1.+D2/9000.);for(int i=0;i<8;i++){if(FP[i].w<=0.)continue;L=FP[i].xyz-p;D2=dot(L,L);c+=FC[i]*FP[i].w*max(0.,(dot(n,L/sqrt(D2))+wrap)/(1.+wrap))/(1.+D2/16000.);}return c;}
vec3 spec(vec3 p,vec3 R,float k){vec3 L=L0.xyz-p;float D2=dot(L,L);vec3 c=LC*L0.w*pow(max(0.,dot(R,L/sqrt(D2))),k)/(1.+D2/26000.);for(int i=0;i<8;i++){if(FP[i].w<=0.)continue;L=FP[i].xyz-p;D2=dot(L,L);c+=FC[i]*FP[i].w*pow(max(0.,dot(R,L/sqrt(D2))),k)/(1.+D2/40000.);}return c;}
vec3 fog(vec3 p,vec3 d,float t){vec3 c=vec3(0);float b=clamp(dot(L0.xyz-p,d),0.,t),D=length(p+d*b-L0.xyz);vec3 q=p+d*b;float sm=.45+1.1*fb(q.xy*.012+vec2(time*.12,-time*.2)+q.z*.004,4);c+=LC*L0.w*sm*(.012/(1.+D*D/900.)+.0016/(1.+D*D/14000.));
 for(int i=0;i<8;i++){if(FP[i].w<=0.)continue;b=clamp(dot(FP[i].xyz-p,d),0.,t);D=length(p+d*b-FP[i].xyz);vec3 z=p+d*b-FP[i].xyz;float sk=fb(z.xy*.021+vec2(float(i)*3.+time*.05,-time*.10)+FP[i].xy*.01,5);sk=smoothstep(.34,.78,sk);c+=FC[i]*FP[i].w*(.004/(1.+D*D/1600.)+sk*.017/(1.+D*D/5200.)+.0008/(1.+D*D/20000.));}
 return c*smoothstep(10.,140.,t);}
float u0(vec3 d){return atan(d.x,abs(d.z))+3.;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.011,.013,.026),vec3(.0008,.0014,.0055),smoothstep(0.,.45,y))+vec3(.05,.021,.008)*exp(-y*11.);
 vec2 u=d.xz/(d.y+.22);float s=fb(u*1.5+vec2(time*.01,fb(u*2.,3)),6);float cl=smoothstep(.45,.8,s)*smoothstep(.02,.25,y);
 vec3 lit=vec3(.006,.007,.014);vec3 v=normalize(L0.xyz-ro);lit+=LC*L0.w*.010*pow(max(0.,dot(d,v)*.5+.5),22.);for(int i=0;i<8;i++)if(FP[i].w>0.)lit+=FC[i]*FP[i].w*.008*pow(max(0.,dot(d,normalize(FP[i].xyz-ro))*.5+.5),40.);
 for(int k=0;k<2;k++){vec2 q=vec2(atan(d.x,d.z),d.y)*(230.+170.*float(k)),i=floor(q);float r=h2(i+float(k)*9.);if(r>.982){vec2 f=fract(q)-.5;c+=mix(vec3(.75,.85,1.),vec3(1.,.85,.7),h2(i+4.))*pow((r-.982)/.018,4.)*exp(-dot(f,f)*34.)*1.1*smoothstep(.06,.4,y);}}
 c=mix(c,lit*(.2+1.9*s*s),cl*.8);
 {vec3 m=normalize(d.z<0.?vec3(0.,.56,-1.):vec3(.21,.735,1.));vec3 mx=normalize(cross(vec3(0,1,0),m)),my=cross(m,mx);vec3 dc=d*M,mm=m*M;vec2 q=(dc.z>.05&&mm.z>.05)?(dc.xy/dc.z-mm.xy/mm.z)/.088:vec2(dot(d,mx),dot(d,my))/.082;float rr=length(q);if(dot(d,m)>0.){float disc=smoothstep(1.,.975,rr);float lz=sqrt(max(0.,1.-min(1.,rr*rr)));vec2 qs=q/(.55+.45*lz);float mr=smoothstep(.40,.60,fb(qs*1.25+vec2(5.3,1.7),6)),cr=fb(qs*9.+9.,5),k3=cra(qs+4.,3.2)+.75*cra(qs+9.,7.)+.5*cra(qs+2.,15.);vec2 ty=qs-vec2(-.18,-.72);float ray=pow(.5+.5*sin(atan(ty.y,ty.x)*17.+3.*fb(qs*4.,3)),6.)*exp(-length(ty)*1.9);vec3 mc=mix(vec3(.60,.575,.53),vec3(.27,.265,.265),mr)*(.80+.42*cr)*(1.+k3*(.75-.35*mr)+.32*ray)*(.62+.38*lz);c=mix(c,mc*(1.-.72*cl)*1.15*moonK,disc);c+=vec3(.12,.12,.14)*exp(-max(0.,rr-1.)*2.1)*(1.-disc)*(.35+.65*cl)*.55*moonK;}}
 for(int k=0;k<2;k++){float az=u0(d)*(3.2+1.3*float(k))+float(k)*9.;float rg=0.,a=.5,fq=1.;for(int i=0;i<7;i++){float v=1.-abs(2.*n2(vec2(az*fq,float(k)*5.+.5))-1.);rg+=a*v*v;a*=.47;fq*=2.07;}float hh=k==0?.055+.30*rg:.02+.185*rg;float y=d.y;if(y<hh){float dl=.02;float dp=(hh-y);float tx=fb(vec2(az*9.+dp*22.,dp*60.-az*5.),5);float sn=smoothstep(.36,.60,tx+.9*(y-.10)/.3*.35+.12);float sl=smoothstep(.35,.7,fb(vec2(az*5.-dp*18.,dp*26.),4));vec3 rk=vec3(.0035,.0045,.009),sw=vec3(.040,.049,.078)*(.25+1.1*sl);vec3 v=normalize(L0.xyz-ro);sw+=LC*L0.w*.004*pow(max(0.,dot(d,v)*.5+.5),8.);c=mix(rk,sw,sn);c=mix(c,vec3(.020,.017,.024),(k==0?.45:.18)+.35*exp(-y*16.));}}
 for(int k=0;k<3;k++){float q=u0(d)*(70.+34.*float(2-k)),i=floor(q);float hh=.012+.018*float(2-k)*.5+.075*pow(h1(i+float(k)*31.),3.)*(1.-.22*float(k));if(d.y<hh){vec2 f=vec2(fract(q)*5.,d.y*700.);float on=step(.80,h2(floor(f)+i*3.+float(k)*7.));c=mix(vec3(.010,.009,.014),vec3(.004,.0045,.008),float(k)*.5)+vec3(1.,.6,.28)*on*(.05+.05*float(k));}}return c;}
vec3 wall(vec3 p,vec3 n,vec2 id,float tier,vec3 d,float t){float k=h2(id+21.),st=h2(id+5.);float H=bld(id).e.y;vec3 al=k<.4?vec3(.045,.05,.062):k<.75?vec3(.13,.115,.10):vec3(.085,.06,.05);
 if(tier>8.5){float dk=step(p.y,31.),q=p.y<31.?p.x:p.y;float pn=step(.06,fract(p.y/6.))*step(.08,fract((p.x+p.z)/3.6));vec3 a=vec3(.085,.095,.115)*(.55+.45*pn)*(.75+.4*fb(vec2(p.x+p.z,p.y*.4)*.35,4));vec3 ll=lights(p,n,.12);ll=mix(ll,vec3(dot(ll,vec3(.3,.5,.2))),.6);ll=ll/(1.+.35*dot(ll,vec3(.33)));vec2 rv=fract(vec2(p.x+p.z,p.y)/1.2)-.5;float edge=min(abs(fract(p.y/6.)-.03),.5);a*=1.+.5*smoothstep(.16,.08,length(rv))*step(edge,.12);a*=.7+.6*fb(vec2((p.x+p.z)*1.7,p.y*.25),4);vec3 b=a*(ll*1.1+vec3(.006,.008,.016));float up=p.y-31.;if(p.y>31.)b+=a*vec3(1.,.60,.30)*3.4*exp(-up*.020)+spec(p,reflect(d,n),18.)*.12;else{float f=abs(fract(p.x/11.)-.5)*11.;b+=vec3(1.,.58,.24)*exp(-f*f*3.)*step(.5,abs(n.z))*1.4;}if(n.y>.5&&p.y<32.)b*=.16;return b*(1.-.22*smoothstep(.46,.5,abs(fract(q/12.)-.5)));}
 vec3 c=vec3(0);vec3 N=n;float gloss=k<.4?1.:.35;
 if(tier>2.5){if(tier<3.5){float bl=.5+.5*sin(time*2.2+st*6.);c=al*lights(p,n,.3)+vec3(1.,.03,.02)*smoothstep(H*1.31,H*1.33,p.y)*(.4+2.*bl*bl);return c;}return al*(lights(p,n,.2)*1.2+vec3(.004,.006,.012));}
 if(n.y>.5){vec2 rc=floor(p.xz/3.1),rf=fract(p.xz/3.1);float un=step(.66,h2(rc+id*5.)),ed=step(.12,rf.x)*step(.12,rf.y);vec3 rf3=mix(al,vec3(.07,.075,.085),.7)*.55*(lights(p,n,.1)+vec3(.004,.006,.013))*(.55+.5*fb(p.xz*.6,4))*mix(1.,.45+.9*ed,un);return rf3+vec3(1.,.7,.4)*step(.965,h2(rc+id*9.))*exp(-dot(rf-.5,rf-.5)*26.)*.5;}
 float ux=n.x!=0.?p.z:p.x;float bw=st<.35?1.7:st<.7?2.6:3.6,fh=3.5;vec2 g=vec2(ux/bw,p.y/fh),i=floor(g),f=fract(g);float fw=t*.0011;
 float ax=clamp(fw/bw*3.,0.,1.),ay=clamp(fw/fh*3.,0.,1.);vec2 mu=st<.35?vec2(.07,.2):st<.7?vec2(.2,.24):vec2(.12,.3);
 float win=mix(smoothstep(mu.x-ax*.5,mu.x+.03+ax*.5,f.x)*smoothstep(mu.x-ax*.5,mu.x+.03+ax*.5,1.-f.x),1.-2.*mu.x,ax)*mix(smoothstep(mu.y-ay*.4,mu.y+.05+ay*.4,f.y)*smoothstep(.06-ay*.3,.1+ay*.3,1.-f.y),.9-mu.y,ay);
 if(st>.86){win*=step(.3,fract(ux/(bw*4.)+.1));}
 // relief of the frame
 float rib=(1.-win);vec3 frame=al*(lights(p,n,.12)*1.15+vec3(.005,.007,.015))*(.75+.35*n2(vec2(ux*.7,p.y*.06)));
 // rooms: floors share habits, single rooms differ
 float dn=.09+.46*pow(h2(id+31.),1.6);float fl=h2(vec2(i.y,id.x*7.+id.y));dn*=.35+1.5*fl*fl;if(p.y<9.)dn=.85;
 vec2 rm=vec2(floor(i.x/(1.+floor(3.*h2(vec2(i.y,id.x+3.))))),i.y);float on=step(1.-dn,h2(rm+id*17.+n.xz*5.));on=mix(on,dn,smoothstep(700.,1500.,t));
 float br=.25+1.1*pow(h2(rm+id*3.),2.);float tmp=h2(rm*1.7+id);vec3 wc=tmp<.62?vec3(1.,.56,.22):tmp<.86?vec3(1.,.74,.45):vec3(.62,.80,1.);
 float cur=.55+.45*smoothstep(.0,.7,f.y+.3*h2(i+9.));float furn=.65+.35*step(.35,fract(f.x*1.7+h2(i)*3.));vec3 room=wc*br*cur*mix(furn,1.,ax)*.62;
 vec3 wob=n;float w1=h2(i+id*2.)-.5,w2=h2(i+id*2.+7.)-.5;if(n.x!=0.){wob.z+=w1*.035;}else wob.x+=w1*.035;wob.y+=w2*.03;vec3 R=reflect(d,normalize(wob));float F=.06+.94*pow(1.-abs(dot(d,n)),5.);
 vec3 gl=spec(p,R,60.)*2.6*gloss+spec(p,R,7.)*.16*gloss+vec3(.02,.013,.012)*smoothstep(.35,-.1,R.y)*F*2.;gl+=vec3(.003,.005,.011)*(1.+3.*F);
 c=frame*rib+win*(room*on*(1.-.6*F)+gl);
 float top=tier<.5&&H>80.?H*(.52+.25*h2(id+8.)):H;if(h2(id+13.)>.7&&H>95.){float e=smoothstep(3.2,.0,abs(p.y-top+1.4));vec3 ec=h2(id+14.)>.5?vec3(1.,.62,.28):vec3(.45,.65,1.);c+=ec*e*.55;}
 float gnd=exp(-p.y*.11);c+=al*vec3(1.,.55,.22)*gnd*3.2*(.5+.5*n2(vec2(ux*.09,3.)));
 float seam=smoothstep(.6,.0,abs(fract(ux/14.)-.5)*14.-6.6);return c*(1.-.25*(1.-seam)*0.);}
vec3 ground(vec3 w,float t){float rv=river(w.z),x=abs(w.x)-rv;vec3 c=vec3(.03,.027,.026)*(lights(w,vec3(0,1,0),.0)*1.1+vec3(.01,.012,.02));
 if(x<30.){float z=w.z/19.,k=abs(fract(z)-.5)*19.;float D=length(vec2(k,x-3.));c+=vec3(1.,.52,.18)*(.16/(1.+D*D*.09));c*=.7+.6*n2(w.xz*1.3);float rl=smoothstep(.5,.1,abs(x-.6));c+=vec3(.05,.035,.025)*rl;
  float ln=(x-15.)/3.6;if(abs(ln)<2.){float dir=ln>0.?1.:-1.,li=floor(ln);float v=(w.z*dir+time*(17.+3.*li))/17.,q=floor(v),f=fract(v);if(h2(vec2(q,li*3.+sign(w.x)))>.5){float e=exp(-pow((f-.5)*15.,2.)*1.4-pow((fract(ln)-.5)*3.4,2.));c+=(dir*sign(w.z-ro.z)>0.?vec3(1.,.05,.02):vec3(1.,.9,.72))*e*1.5;}}}
 return c;}
vec3 shade(vec3 p,vec3 d,out float t,float far){vec3 n;vec2 id;float ti;t=hit(p,d,n,id,ti,far);vec3 c;if(t>0.){vec3 q=p+d*t;c=wall(q,n,id,ti,d,t);float h=1.-exp(-t*.00062-.00025*t*exp(-q.y*.018));c=mix(c,vec3(.006,.0065,.011)+vec3(.022,.011,.005)*exp(-q.y*.025),h);}else{t=9e3;c=sky(d);}return c+fog(p,d,min(t,2500.));}
float wave(vec2 p){float s=0.;vec2 q=p*.055;float a=1.;for(int i=0;i<6;i++){float an=float(i)*1.9+.4;vec2 k=vec2(cos(an),sin(an));s+=a*(n2(q+k*time*(.55+.2*float(i)))-.5);q=T*q*1.93+3.7;a*=.56;}return s;}
void main(){vec3 s=vec3(0);float dep=9e3;for(int a=0;a<2;a++){vec2 j=a==0?vec2(-.25,.25):vec2(.25,-.25);vec2 uv=((gl_FragCoord.xy+j)*2.-res)/res.y;vec3 d=normalize(M*vec3(uv*tanV,1.));float tw=d.y<-1e-4?-ro.y/d.y:1e9;vec3 n;vec2 id;float ti,t;vec3 c;float tb=hit(ro,d,n,id,ti,min(tw,3000.));
  if(tw<1e8&&(tb<0.||tb>tw)){vec3 w=ro+d*tw;t=tw;float rv=river(w.z);
   if(abs(w.x)<rv){float e=.35+tw*.0016,f=1./(1.+tw*.0016);float w0=wave(w.xz),wx=wave(w.xz+vec2(e,0)),wz=wave(w.xz+vec2(0,e));vec3 N=normalize(vec3((w0-wx)/e*.62*f,1.,(w0-wz)/e*1.05*f));
    vec3 R=reflect(d,N);R.y=abs(R.y)+.004;R=normalize(R);float F=.022+.978*pow(1.-max(0.,dot(-d,N)),5.);float tr;vec3 r=shade(w+vec3(0,.05,0),R,tr,1700.);
    vec3 fl=reflect(d,vec3(0,1,0)),dv=R-fl;vec2 su=gl_FragCoord.xy/res+vec2(dv.x,-dv.y*1.0)*.62/tanV*vec2(res.y/res.x,1.)*.5;if(birdZ<tr)r+=textureLod(mir,clamp(su,.001,.999),1.2).rgb*1.2;
    c=vec3(.0012,.0022,.0042)+r*min(1.,F*1.25+.05)+spec(w,R,300.)*.35*F;}
   else c=ground(w,tw);
   float h=1.-exp(-tw*.00075);c=mix(c,vec3(.012,.009,.010),h)+fog(ro,d,tw)*.7;}
  else c=shade(ro,d,t,3000.);
  s+=min(c,vec3(30.));dep=min(dep,t);}
 o=vec4(s*.5*lift,dep);}
