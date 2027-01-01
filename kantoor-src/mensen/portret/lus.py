# the edge of the lips (where skin and the inside of the mouth meet), and a row of teeth spanned behind it
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from fit import *
from eenheden import *
def lippenrand():
    fl=eilanden(FU,len(UV)); n=np.bincount(fl); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and n[i]>3000][0]; md=[i for i in range(len(n)) if n[i]==398][0]
    def rand(q):
        e=np.sort(np.concatenate([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]),1); e=e[e[:,0]!=e[:,1]]; u,c=np.unique(e,axis=0,return_counts=True); return u
    a=rand(FV[fl==hf]); b=rand(FV[fl==md]); A={tuple(x) for x in a}; L=[x for x in map(tuple,b) if x in A]; nb={}
    for x,y in L: nb.setdefault(x,[]).append(y); nb.setdefault(y,[]).append(x)
    s=L[0][0]; lus=[s]; vor=None; cur=s
    while True:
        nx=[k for k in nb[cur] if k!=vor]; 
        if not nx: break
        vor,cur=cur,nx[0]
        if cur==s: break
        lus.append(cur)
    return np.array(lus),len(L)
if __name__=='__main__':
    l,n=lippenrand(); print(len(l),n); P0=body(**dict(female=0,muscle=.58,weight=.48,height=.5,prop=.7,age=.56)); print(np.round(P0[l],2)); import pickle; r=pickle.load(open('/tmp/gz/andy_fit.pkl','rb')); print(np.round(r['Pe'][l],2))
