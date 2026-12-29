"""The film's soundtrack, made from scratch: music on a 0.4 s beat and every effect at the time it happens on screen."""
import sys, numpy as np, wave
SR=48000; D=18.5; N=int(SR*(D+3)); R=np.random.default_rng(7); B=.4; TB=11.3
mix={k:np.zeros((2,N)) for k in('music','drums','fx','wet')}
def put(bus,t,x,g=1,pan=0,wet=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
    for b,k in((bus,1),('wet',wet)):
        if k: mix[b][0,i:i+len(x)]+=x*g*l*k*1.41; mix[b][1,i:i+len(x)]+=x*g*r*k*1.41
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=24000,s=.25):
    X=np.fft.rfft(x); f=np.maximum(np.fft.rfftfreq(len(x),1/SR),1); g=1/(1+(f/hi)**(1/s)) if hi<24000 else 1
    if lo: g=g/(1+(lo/f)**(1/s))
    return np.fft.irfft(X*g,len(x))
noise=lambda d:R.standard_normal(int(d*SR))
env=lambda n,a,r:np.minimum(1,np.minimum(np.arange(n)/max(1,a*SR),(n-np.arange(n))/max(1,r*SR)))
hz=lambda m:440*2**((m-69)/12)
def saw(m,d,det=.10,v=7,cut=1800,vib=0):
    t=tt(d); x=np.zeros(len(t))
    for i in range(v):
        f=hz(m+det*(i-(v-1)/2)/(v/2)); ph=f*t+R.random()+vib*np.sin(2*np.pi*5.2*t+i)*f*.0006; x+=2*(ph%1)-1
    return filt(x/v,40,cut,.3)
def brass(t,notes,d,g,cut=1500):
    for m in notes:
        n=int(d*SR); x=saw(m,d,.14,6,cut); b=saw(m,d,.1,4,cut*3.2); e=env(n,.05,min(.5,d*.4)); sw=np.exp(-tt(d)*2.6)
        x=np.tanh((x*1.6+b*sw*1.1)*1.7)*e*(.55+.45*np.exp(-tt(d)*1.4)); put('music',t,x,g*(1.15 if m<48 else .7),R.uniform(-.45,.45),.35)
def stab(t,m,g,pan,acc):
    x=saw(m,.17,.07,5,2600+2400*acc); x*=np.exp(-tt(.17)*13)*env(len(x),.004,.03); put('music',t,x,g*(.7+.5*acc),pan,.22)
def choir(t,notes,d,g):
    for m in notes:
        x=saw(m,d,.16,6,5000,1); x=filt(x,350,900,.2)+.55*filt(x,950,1350,.2)+.22*filt(x,2400,3200,.2); put('music',t,x*env(len(x),.25,1.1),g,R.uniform(-.7,.7),.7)
def boom(t,g=1,f0=95,f1=33,d=1.8,bus='drums'):
    x=tt(d); f=f1+(f0-f1)*np.exp(-x*16); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*3/d*1.3); c=filt(noise(d),60,900,.3)*np.exp(-x*22)*1.1; put(bus,t,np.tanh((s*1.5+c)*1.4),g,0,.22)
def taiko(t,g=1,p=0,hi=0):
    x=tt(.6); f=(62+46*hi)+(70+40*hi)*np.exp(-x*38); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*(8+3*hi)); c=filt(noise(.6),180,2600,.3)*np.exp(-x*48)*.9; put('drums',t,np.tanh((s*1.4+c)*1.5),g,p,.3)
def crash(t,g=1,d=3.):
    x=tt(d); put('drums',t,filt(noise(d),3200,15000,.3)*np.exp(-x*2.1)*env(len(x),.002,.3),g,R.uniform(-.3,.3),.4)
def whoosh(t,d,g,lo=200,hi=2600,p0=-.7,p1=.7,peak=.55):
    x=tt(d)/d; n=noise(d); e=np.where(x<peak,(x/peak)**2.4,((1-x)/(1-peak))**1.7); a,b=filt(n,lo,hi*.45,.3),filt(n,lo*2,hi,.3); y=(a*(1-e)+b*e)*e; pan=p0+(p1-p0)*x; i=int(t*SR)
    for c,k in((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))):
        z=(y*k*1.41*g)[max(0,-i):]; j=max(0,i); z=z[:max(0,N-j)]; mix['fx'][c,j:j+len(z)]+=z; mix['wet'][c,j:j+len(z)]+=z*.25
def crackle(t0,t1,rate,g,amp=lambda u:1):
    for t in t0+(t1-t0)*R.random(int(rate*(t1-t0))):
        d=.004+.012*R.random(); x=filt(noise(d+.01),900,9000,.3)*np.exp(-tt(d+.01)*420); put('fx',t,x,g*amp((t-t0)/(t1-t0))*R.random()**3*2.2,R.uniform(-.8,.8),.1)
def firework(t,g,p):
    x=tt(1.1); s=np.sin(2*np.pi*np.cumsum(46+75*np.exp(-x*22))/SR)*np.exp(-x*5.5); c=filt(noise(1.1),90,1700,.3)*np.exp(-x*13); put('fx',t,np.tanh((s+c*1.2)*1.3),g,p,.5); crackle(t+.35,t+1.5,70,g*.55,lambda u:1-u)
# ---- 0 to 3.7: the old year burns
x=tt(3.9); fire=filt(noise(3.9),70,520,.3)*(1+.5*filt(noise(3.9),0,5,.3)*60); fire*=np.clip(1-(x-1.2)/1.9,0,1)*env(len(x),.02,.2); put('fx',0,fire,.34,0,.1); crackle(0,3.1,95,.55,lambda u:1-u*.75)
for m,g in((26,.55),(38,.30),(45,.14)):
    y=saw(m,3.5,.12,6,420); put('music',0,y*env(len(y),.25,.5),g,0,.3)
boom(0,.75,80,36,1.6); crash(0,.16,2)
for t in(.7,1.1,1.9,2.3): taiko(t,.42 if t in(.7,1.9) else .62)
whoosh(13.1,2.2,.35,150,1500,-.6,.7,.6)
whoosh(1.2,1.9,.5,150,1900,-.2,.4,.6)
x=tt(.95); put('fx',2.72,np.sin(2*np.pi*np.cumsum(1500*np.exp(-x*1.25))/SR)*env(len(x),.12,.12)*.10,1,0,.7)
y=(filt(noise(1.3),300,7000,.3)*np.exp(-tt(1.3)*4.2))[::-1]; put('fx',2.4,y,.55,0,.2)
# ---- 3.7: it breaks out of the water
boom(3.7,1.25,130,30,2.6); crash(3.7,.55,3.4); x=tt(2.2); put('fx',3.7,filt(noise(2.2),350,7500,.3)*np.exp(-x*2.2)*env(len(x),.01,.4),.55,0,.35); brass(3.7,(26,38,45,50),1.25,.34,1900); whoosh(3.72,1.1,.6,120,1800,0,0,.35)
x=tt(1.25); cry=np.zeros(len(x))
for h,a in((1,1),(2,.55),(3,.34),(4,.15)):
    f=h*(1050+900*np.sin(np.pi*np.clip(x/.95,0,1))**.7+18*np.sin(2*np.pi*31*x)); cry+=a*np.sin(2*np.pi*np.cumsum(f)/SR)
cry=np.tanh((cry+.5*filt(noise(1.25),1500,5000,.3))*.9)*env(len(x),.05,.5); put('fx',4.15,cry,.085,.1,1.0)
# ---- 4.9 to 11.3: flight. D minor, B flat, F, C
CH=[(4.9,(38,45,50,53,57),(62,65,69,74)),(6.5,(34,41,46,53,58),(62,65,70,74)),(8.1,(29,41,45,53,60),(60,65,69,77)),(9.7,(36,43,48,55,60),(64,67,72,76))]
for i,(t,ch,ar) in enumerate(CH):
    brass(t,ch,1.55,.20+.025*i,1500+350*i); choir(t,[c+12 for c in ch[2:]],1.7,.30+.09*i); boom(t,.95,120,36,1.0); crash(t,.42); taiko(t,.6,-.3); taiko(t,.6,.3)
    whoosh(t-.5,.62,.42+.06*i,300,5200,-.6 if i%2 else .6,.6 if i%2 else -.6,.8)
    for j in range(16):
        s=t+j*.1; a=1 if j%4==0 else .6 if j%4==2 else .25; stab(s,ar[(j*3)%4]-(12 if j%2 else 0),.26,-.35,a); stab(s,ar[(j*3+2)%4]-12,.22,.35,a)
    for b,g in((0,1.),(.6,.6),(.8,.85),(1.2,.75),(1.4,.55)): taiko(t+b,.78*g,R.uniform(-.25,.25))
    for b in np.arange(0,1.6,.2): taiko(t+b,.17+.1*(b in(.4,1.2)),R.uniform(-.6,.6),1)
for k in range(16): taiko(10.5+k*.05,.18+.036*k,(-1)**k*.4,k%2)
y=(filt(noise(2.1),500,11000,.3)*np.exp(-tt(2.1)*2.3))[::-1]; put('fx',9.15,y,.40,0,.2)
x=tt(1.6); ri=2*((np.cumsum(hz(50)*2**(x/1.6*1.0))/SR)%1)-1; put('music',9.65,filt(ri,150,3200,.3)*(x/1.6)**2*env(len(x),.1,.04),.16,0,.4)
whoosh(5.75,1.3,.70,110,2600,.6,-.4,.6); whoosh(8.25,.75,.75,120,3000,-.8,.8,.5); whoosh(9.15,.55,.8,100,3600,.5,-.5,.93)
# wingbeats: one whoosh per downstroke
def turned(a,b,t): x=np.clip((t-a)/(b-a),0,1); return (b-a)*(x**3-x**4/2)+np.maximum(0,t-b)
at=np.arange(4.1,10.8,.001); beats=.92*(at-4.3)+.36*turned(5.5,6.7,at)-.13*turned(9.3,10.1,at) # the same beat as in film.js
for n in range(int(np.ceil(beats[0])),int(beats[-1])+1): whoosh(at[np.searchsorted(beats,n)]-.02,.52,.50,70,900,0,0,.4)
# ---- 11.3: it bursts. D major
boom(11.3,1.45,150,28,3.4); crash(11.3,.75,4.5); crash(11.32,.4,3); brass(11.3,(26,38,45,50,54,57),2.3,.27,2500); choir(11.3,(62,66,69,74,78),2.6,.62)
crackle(11.35,13.4,230,.6,lambda u:(1-u)); whoosh(11.75,.95,.45,400,6500,.4,-.4,.75); boom(12.5,.7); crash(12.5,.3)
for t,ch in((13.7,(31,43,47,50,59,62)),(14.9,(26,38,45,50,57,62)),(16.1,(26,38,45,50,54,62))): brass(t,ch,1.9 if t<14 else 1.6 if t<16 else 2.6,.20,2000); choir(t,[c+12 for c in ch[2:]],2.2,.5); boom(t,.7); crash(t,.26)
for j in range(46):
    s=11.5+j*.1; k=(0,4,7,12,7,4)[j%6]; stab(s,74+k,.115*(1-max(0,j-34)/14),(-1)**j*.5,.5); 
for b,g in((12.1,.6),(12.9,.6),(13.3,.75),(14.1,.55),(14.5,.7)): taiko(b,g)
# fireworks, at the times the film launches them (sound arrives a moment later)
for i in range(9): firework(6.62+i*.34+.10,.26,(-.6,.6)[(i+1)%2])
for t,p in((9.9,-.5),(10.2,.5),(10.5,-.5),(10.85,.5),(12.05,-.5),(12.3,.5),(12.65,0),(12.95,-.6),(13.2,.6),(13.5,-.3),(13.75,.3),(14.05,-.6),(14.3,.6),(14.6,0),(14.9,-.5),(15.15,.5),(15.4,0),(12.5,-.2),(13.0,.2),(13.6,-.7),(13.9,.7),(14.45,-.1),(14.75,.7),(15.0,-.7),(15.3,.1),(15.75,.4),(16.1,-.5),(16.35,.5),(16.6,-.4),(16.85,0),(17.1,-.6),(17.3,.6),(17.6,-.2)): firework(t+.12,.34 if t>11 else .26,p)
# ---- room and master
# the explosion is the loudest moment of the film
boom(11.3,2.6,130,30,2.6); boom(11.32,1.6,210,55,1.1); crash(11.3,1.3,4.); taiko(11.3,2.,-.4); taiko(11.3,2.,.4)
L=int(2.6*SR); q=np.arange(L)/SR; wet=np.zeros((2,N))
for c in(0,1):
    ir=filt(R.standard_normal(L)*np.exp(-q*2.7)*np.minimum(1,q/.012),180,6500,.3); n=N+L; wet[c]=np.fft.irfft(np.fft.rfft(mix['wet'][c],n)*np.fft.rfft(ir,n),n)[:N]*.040
out=mix['music']*1.75+mix['drums']*.62+mix['fx']*1.7+wet; out=np.stack([.62*filt(o,28)+1.25*filt(o,260,9000,.5)+.5*filt(o,5000) for o in out]); t=np.arange(N)/SR
out*=np.clip((D-t)/.55,0,1)**1.2; dip=1-.75*np.exp(-((t-3.56)/.10)**4); out*=dip
for c,g in((6.5,.25),(9.7,.25),(11.3,.72)): out*=1-g*np.exp(-((t-(c-.055))/.05)**4)
e=np.abs(out).max(0); w=int(.004*SR); e=np.convolve(e,np.ones(w)/w,'same'); out=np.tanh(out/np.percentile(np.abs(out),99.6)*.95)*.89
o=(out[:,:int(D*SR)].T*32767).astype('<i2'); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(o.tobytes()); w.close()
r=lambda a,b:20*np.log10(np.sqrt((out[:,int(a*SR):int(b*SR)]**2).mean())+1e-9)
print('dB rms:',' '.join(f'{a}-{b}:{r(a,b):.1f}' for a,b in((0,3.4),(3.45,3.68),(3.7,4.9),(4.9,6.5),(6.5,8.1),(8.1,9.7),(9.7,11.3),(11.3,12.5),(12.5,14.9),(14.9,16.2))))
for k in('music','drums','fx'): print(k,20*np.log10(np.sqrt((mix[k][:,int(5*SR):int(11*SR)]**2).mean())))
