import numpy as np, wave, sys
sr=44100; T=31.0; N=int(sr*T); L=np.zeros(N); Rr=np.zeros(N)
rng=np.random.default_rng(1)
def add(sig,t0,gain=1.0,pan=0.0):
    i=int(t0*sr); s=sig[:max(0,N-i)]*gain
    L[i:i+len(s)]+=s*(1-pan)/1; Rr[i:i+len(s)]+=s*(1+pan)/1
def env(n,a,r):
    e=np.ones(n); a=int(a*sr); r=int(r*sr)
    if a: e[:a]=np.linspace(0,1,a)
    if r: e[-r:]*=np.linspace(1,0,r)
    return e
def lp(x,k): return np.convolve(x,np.ones(k)/k,mode='same')
mid=lambda m:440*2**((m-69)/12)
BPM=120; beat=60/BPM
# chords: Am F C G (midi)
prog=[[57,60,64],[53,57,60],[48,55,60,64],[55,59,62]]
bass=[45,41,48,43]
# pad over whole track
for bar in range(0,16):
    t0=bar*2.0; ch=prog[bar%4]; n=int(2.05*sr); tt=np.arange(n)/sr
    s=sum(np.sin(2*np.pi*mid(m)*tt*(1+d))*1 for m in ch for d in (-0.003,0.003))
    s+=0.3*sum(np.sin(2*np.pi*2*mid(m)*tt) for m in ch)
    add(s*env(n,0.4,0.5)*0.035,t0)
# drop plip
tt=np.arange(int(.35*sr))/sr; f=1400*np.exp(-tt*9)+500
add(np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*10)*0.5,1.02)
# kick
def kick(g=1):
    tt=np.arange(int(.45*sr))/sr; f=45+120*np.exp(-tt*30)
    return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*7)*g
def hat():
    n=int(.06*sr); x=rng.standard_normal(n); x=x-lp(x,4); return x*np.exp(-np.arange(n)/sr*60)*0.12
def snare():
    n=int(.25*sr); x=rng.standard_normal(n); tt=np.arange(n)/sr
    return (x*0.5+np.sin(2*np.pi*190*tt))*np.exp(-tt*18)*0.25
def pluck(m,dur=.4):
    n=int(dur*sr); tt=np.arange(n)/sr; s=np.sin(2*np.pi*mid(m)*tt)+.4*np.sin(2*np.pi*2*mid(m)*tt)+.15*np.sin(2*np.pi*3*mid(m)*tt)
    return s*np.exp(-tt*7)*0.09
def beatsec(a,b,full=True):
    t=a
    while t<b-1e-6:
        k=round((t-3.0)/beat)
        add(kick(0.75),t)
        add(hat(),t+beat/2,pan=0.3)
        if full and k%2==1: add(snare(),t)
        # bassline
        bar=int(t//2)%4; n=int(beat*sr*.9); tt=np.arange(n)/sr
        add(np.sin(2*np.pi*mid(bass[bar])*tt)*env(n,.005,.1)*0.22,t)
        # arp
        ch=prog[bar]; 
        for j in range(2): add(pluck(ch[(k*2+j)%len(ch)]+12),t+j*beat/2,pan=-0.4+0.8*j)
        t+=beat
beatsec(3.0,19.5); beatsec(22.0,25.5)
# riser 19.5-21.6
n=int(2.15*sr); x=rng.standard_normal(n); tt=np.arange(n)/sr
r=np.concatenate([lp(x[i:i+2205],max(1,int(40-38*i/n))) for i in range(0,n,2205)])[:n]
add(r*(tt/tt[-1])**2*0.25,19.5)
tt=np.arange(int(2.1*sr))/sr; add(np.sin(2*np.pi*np.cumsum(200+600*(tt/2.1)**2)/sr)*(tt/2.1)**2*0.08,19.5)
# impact
n=int(2.5*sr); tt=np.arange(n)/sr; f=30+150*np.exp(-tt*12)
boom=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-tt*2.2)*0.95+lp(rng.standard_normal(n),3)*np.exp(-tt*6)*0.35
add(boom,21.65)
# whooshes
def whoosh(d=.5,g=.12):
    n=int(d*sr); x=lp(rng.standard_normal(n),6); tt=np.arange(n)/sr; e=np.sin(np.pi*tt/d)**2
    return x*e*g
for t in [2.9,7.15,15.2,25.25]+[7.5+i*1.55-0.1 for i in range(1,5)]: add(whoosh(.6 if t in(2.9,7.15,15.2,25.25) else .4),t)
for i in range(4): add(pluck(76+[0,3,7,12][i],0.6)*2,16.35+i*.75)
# end chime
for j,m in enumerate([69,72,76,81]): add(pluck(m,1.6)*2.2,25.9+j*0.12,pan=-.3+.2*j)
n=int(5*sr);tt=np.arange(n)/sr
add(sum(np.sin(2*np.pi*mid(m)*tt) for m in [57,64,69,72])*env(n,.6,2.5)*0.05,26.0)
# master
L[-int(1.5*sr):]*=np.linspace(1,0,int(1.5*sr)); Rr[-int(1.5*sr):]*=np.linspace(1,0,int(1.5*sr))
st=np.stack([L,Rr],1); st=np.tanh(st*1.4)/np.tanh(1.4); st/=np.abs(st).max()*1.12
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((st*32767).astype('<i2').tobytes())
