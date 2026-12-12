import math, random
from statistics import NormalDist
N=NormalDist()
def upd(th,s2,b,X,c=0.2,tau2=0.0002):
    s2=s2+tau2
    p=1/(1+math.exp(-(th-b))); P=c+(1-c)*p; Pd=(1-c)*p*(1-p)
    I=Pd**2/(P*(1-P)); s2n=1/(1/s2+I)
    th=th+s2n*(X-P)*Pd/(P*(1-P)); return th,s2n,P
# 1. contoh ronde
bs=[0.1+0.0889*i for i in range(10)]
import itertools
th,s2=0.5,0.09
Ps=[]
# 7 benar: urutan berpengaruh; coba benar pada 7 pertama vs terakhir
for pattern in ([1]*7+[0]*3,[0]*3+[1]*7):
    t,s=0.5,0.09
    for b,X in zip(bs,pattern): t,s,P=upd(t,s,b,X)
    print("ronde",pattern[:3],round(t,3),round(math.sqrt(s),3))
t,s=0.5,0.09;E=0
for b in bs:
    p=1/(1+math.exp(-(0.5-b)));E+=0.2+0.8*p
print("ekspektasi benar",round(E,2))
# 2. lantai sigma
t,s=0,1.0
for i in range(3000): t,s,_=upd(t,s,t+0.3,1 if random.random()<0.66 else 0)
print("lantai sigma ~",round(math.sqrt(s),3))
# 3. R untuk pemain persis di ambang & di atas ambang
def R(th,sig,tha=0): return 1000+300*(th-2*sig-tha)
for d in (0,0.2,0.4):
  print("theta-ambang",d,[round(R(d,sg)) for sg in (1.0,0.4,0.3,0.25,0.19)])
# 4. pergerakan per ronde pemain mapan (sigma lantai), performa +1 dan +2 di atas harapan
def ronde_delta(th,s2,nbenar,target=0.66,n=10):
    # soal adaptif: b sehingga P=target
    p=(target-0.2)/0.8; b=th-math.log(p/(1-p))
    t,s=th,s2; seq=[1]*nbenar+[0]*(n-nbenar)
    for X in seq: t,s,_=upd(t,s,b,X)
    return (t-th)*300
for k in (6,7,8,9,10,4,3):
    print("benar",k,"dari 10 -> dR",round(ronde_delta(0,0.19**2,k),1))
# 5. TKP: rata-rata ambang 166/225 -> per butir
print("TKP ambang per butir",166/45,"X=",(166/45-1)/4)
# 6. Peluang lolos untuk theta di ambang (ekspektasi pas ambang) tiap subtes: kira-kira 0.5
# 7. kalibrasi pretest throughput
players=1500; rounds=1.5; per=10
print("respons/hari",players*rounds*per,"pretest/hari",players*rounds*1, "hari utk 1500 butir x100 via slot pretest", 1500*100/(players*rounds))
# 8. bank habis: 1500 butir, pita +-0.5 logit di sekitar pemain
# sebaran b merata 7 pita (200/pita) -> butir di jendela target ~ 200-300
for rpd in (1,3,5):
    print("ronde/hari",rpd,"hari sampai 250 butir pita habis",250/(rpd*10))
print("simulasi 110 butir/hari habiskan 1500 dalam",1500/110,"hari")
# 9. info anak P=0.75
for tgt in (0.66,0.75,0.8):
    p=(tgt-0.2)/0.8; Pd=0.8*p*(1-p); I=Pd**2/(tgt*(1-tgt)); print("target",tgt,"I",round(I,3),"butir ke sigma .3",round((1/0.09-1)/I))
# 10. Peluang lolos SKD saat theta tepat di ambang per subtes, sigma .19, 3 subtes 'independen' vs korelasi penuh
print("produk 3 x 0.5 =",0.125)
