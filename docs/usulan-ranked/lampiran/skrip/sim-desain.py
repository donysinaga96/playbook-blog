import math, random
from statistics import NormalDist
N=NormalDist()
C=0.2
def Pf(th,b,c=C):
    p=1/(1+math.exp(-(th-b))); return c+(1-c)*p, (1-c)*p*(1-p)
def upd(th,s2,b,X,c=C,tau2=0.0002):
    s2=s2+tau2; P,Pd=Pf(th,b,c)
    I=Pd**2/(P*(1-P)); s2n=1/(1/s2+I)
    return th+s2n*(X-P)*Pd/(P*(1-P)), s2n, P
# bentuk acuan: b ~ N(0,1) (kuadratur 41 titik)
nodes=[-4+0.2*i for i in range(41)]; w=[N.pdf(x) for x in nodes]; W=sum(w)
def expfrac(th): return sum(wi*Pf(th,b)[0] for wi,b in zip(w,nodes))/W
def solve(target):
    lo,hi=-6,6
    for _ in range(60):
        m=(lo+hi)/2
        if expfrac(m)<target: lo=m
        else: hi=m
    return m
thr={'TWK':65/150,'TIU':80/175}
amb={k:solve(v) for k,v in thr.items()}
print("1) theta_ambang bank (bentuk acuan b~N(0,1), c=0.2):",{k:(round(v,3),round(thr[k],4)) for k,v in amb.items()})
def R(th,sg,ta,z=1): return 1000+300*(th-z*sg-ta)
# 2) pemain tepat di ambang, z=1 vs z=2
print("2) R pemain tepat di ambang, sigma 1/.4/.3/.25/.19:")
for z in (1,2): print("   z=",z,[round(R(0,s,0,z)) for s in (1.0,0.4,0.3,0.25,0.19)])
# 3) contoh SKD min-rule
ex={'TWK':(0.10,0.24),'TIU':(-0.35,0.30)}
Rk={k:round(R(th,s,amb[k])) for k,(th,s) in ex.items()}
print("3) contoh R per subtes",Rk,"R_SKD=min",min(Rk.values()))
# 4) informasi & butir ke sigma per target P
def bfor(th,tgt):
    p=(tgt-C)/(1-C); return th-math.log(p/(1-p))
for tgt in (0.66,0.75,0.80):
    s2=1.0; n=0; out=[]
    b=bfor(0,tgt)
    for t in (0.4,0.3,0.25,0.2):
        while math.sqrt(s2)>t: _,s2,_=upd(0,s2,b,tgt,tau2=0); n+=1
        out.append((t,n))
    P,Pd=Pf(0,b); print("4) target",tgt,"I=",round(Pd**2/(P*(1-P)),3),out)
# lantai sigma pada target .75
s2=1.0
for i in range(5000): _,s2,_=upd(0,s2,bfor(0,.75),.75)
floor=math.sqrt(s2); print("   lantai sigma (P .75):",round(floor,3))
# 5) delta R per ronde 10 butir (satu subtes) di lantai sigma, target .75, rata-rata atas urutan acak
def ronde(k,n=10,tgt=.75,sig=floor,reps=400):
    tot=0
    for _ in range(reps):
        seq=[1]*k+[0]*(n-k); random.shuffle(seq)
        th,s2=0,sig**2
        for X in seq: th,s2,_=upd(th,s2,bfor(0,tgt),X)
        tot+=(th)*300 - 300*(math.sqrt(s2)-sig)
    return tot/reps
random.seed(1)
print("5) dR per ronde (lantai, P .75, z=1):",{k:round(ronde(k),1) for k in (5,6,7,8,9,10)})
# 6) nilai ronde: theta-hat ronde saja (ML sederhana via grid) untuk 8/10 pada b=bfor(0,.75)
b=bfor(0,.75)
def ll(th,k,n=10):
    P,_=Pf(th,b); return k*math.log(P)+(n-k)*math.log(1-P)
for k in (6,8,10):
    g=max([(-4+0.01*i) for i in range(801)],key=lambda t:ll(t,k)); print("6) nilai ronde",k,"/10 -> theta ronde",round(g,2),"(b=",round(b,2),")")
# 7) peluang lolos subtes: TIU 35 butir w=5, T=80, bentuk acuan; theta = ambang + d
def peluang(th,sg,ta_n,T,w=5,n=35):
    E=0;V=0;dE=0
    for wi,bb in zip([x/W for x in w_],nodes):
        pass
w_=w
def pel(th,sg,n,T,wt=5):
    E=V=dE=0
    for wi,bb in zip(w_,nodes):
        q=wi/W; P,Pd=Pf(th,bb)
        E+=n*q*wt*P; V+=n*q*wt*wt*P*(1-P); dE+=n*q*wt*Pd
    return N.cdf((E-T)/math.sqrt(V+dE*dE*sg*sg)), E
for d in (0,0.2,0.4,0.6):
    p,E=pel(amb['TIU']+d,0.25,35,80); print("7) TIU theta=ambang+",d,"sigma .25 -> E skor",round(E,1),"peluang",round(p,2))
# 8) habisnya bank beta: TWK 180 / TIU 240 butir dinilai, jendela P 0.6-0.88 di sekitar pemain
def window(nitems,th=0,lo=.6,hi=.88):
    # b bank ~ N(0,1.1)
    cnt=0
    for i in range(nitems):
        bb=N.inv_cdf((i+0.5)/nitems)*1.1
        P,_=Pf(th,bb)
        if lo<=P<=hi: cnt+=1
    return cnt
for k,n in (('TWK',180),('TIU',240),('TIU-resmi',700)):
    wnd=window(n); print("8)",k,n,"butir; dalam jendela",wnd,"; hari habis @2 ronde/hari (20 butir, 1 subtes/ronde -> 10/hari/subtes):",round(wnd/10,1))
# 9) koreksi kunci: perkiraan dampak 1 butir salah kunci pada pemain mapan
P,Pd=Pf(0,bfor(0,.75)); s2=floor**2
print("9) dampak 1 butir salah kunci (mapan): |dtheta| ~",round(s2*1*Pd/(P*(1-P)),3),"logit =",round(300*s2*Pd/(P*(1-P)),1),"R")
# 10) reset musim
for s in (floor,):
    s_new=math.sqrt(s*s+0.2**2); print("10) reset sigma",round(s,3),"->",round(s_new,3),"dR (z=1)",round(-300*(s_new-s),1))
# 11) kalibrasi via vektor anonim: SE b untuk N respons (I rata-rata ~0.15-0.2)
for n in (50,100,200,400): print("11) N",n,"SE b ~",round(1/math.sqrt(n*0.18),3))
# 12) throughput slot uji coba
for dau in (300,1000,1500):
    per=dau*1.5*2  # 2 slot uji coba per ronde di Beta
    print("12) DAU",dau,"respons uji coba/hari",per,"butir baru mencapai N=100 per hari",round(per/100,1))
print("---- tambahan")
for lo,hi in ((.6,.88),(.5,.95)):
    for k,n in (('TWK',180),('TIU',240),('TWK',450),('TIU',600)):
        wnd=window(n,lo=lo,hi=hi)
        print("13) jendela",lo,hi,k,n,"->",wnd,"butir; hari habis @5 butir/hari/subtes",round(wnd/5),"@10",round(wnd/10))
