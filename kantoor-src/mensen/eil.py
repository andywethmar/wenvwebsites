import sys; sys.path[:0]=['/tmp/mh/w']
from rig import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def eilanden(fu,n):
    e=np.concatenate([fu[:,[0,1]],fu[:,[1,2]],fu[:,[2,3]]]); k,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False); fl=l[fu[:,0]]; od=np.argsort(-np.bincount(fl,minlength=k)); r=np.zeros(k,int); r[od]=np.arange(k); return r[fl]
if __name__=='__main__':
    M=body(female=0,muscle=.5,weight=.5,height=.5,prop=.7); F=body(female=1,muscle=.5,weight=.45,height=.5,prop=.75,cup=.45); RM,RF=retarget(M),retarget(F)
    for f in sys.argv[1:]:
        P,R=(F,RF) if 'female' in f or 'dress' in f else (M,RM); x=Proxy(f); w=x.skin(); w/=w.sum(1,keepdims=True); p=zet(x.fit(P),w,R); fl=eilanden(x.fu,len(x.uv)); c=p[x.fv].mean(1); print('==',f,len(x.fv))
        for i in range(min(fl.max()+1,26)):
            q=fl==i; u=x.uv[x.fu[q]].reshape(-1,2); print('  ',i,q.sum(),'uv',u.min(0).round(2),u.max(0).round(2),'pos',c[q].min(0).round(2),c[q].max(0).round(2))
