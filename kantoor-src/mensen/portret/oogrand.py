# the edge of the eyelids on the mesh: where the skin of the head stops round the eye. Corners and the middle of both lids
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from mhlib import *
from eenheden import *
def lussen():
    fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; q=FV[fl==hf]
    e=np.sort(np.concatenate([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]),1); e=e[e[:,0]!=e[:,1]]; u,c=np.unique(e,axis=0,return_counts=True); L=[tuple(x) for x in u[c==1]]; nb={}
    for x,y in L: nb.setdefault(x,[]).append(y); nb.setdefault(y,[]).append(x)
    uit=[]; gezien=set()
    for s in nb:
        if s in gezien: continue
        st_=[s]; comp=[]
        while st_:
            k=st_.pop()
            if k in gezien: continue
            gezien.add(k); comp.append(k); st_+=nb[k]
        uit.append(np.array(comp))
    return uit
def ogen(P):
    uit={}
    for l in lussen():
        p=P[l]; c=p.mean(0)
        if 20<len(l)<200 and np.ptp(p[:,0])<.6 and np.ptp(p[:,1])<.35 and p[:,2].mean()>.3: uit['l' if c[0]>0 else 'r']=l
    return uit
if __name__=='__main__':
    from daph_basis import b; P=body(**b)
    for l in lussen(): p=P[l]; print(len(l),p.min(0).round(2),p.max(0).round(2))
    O=ogen(P); print({k:len(v) for k,v in O.items()})
