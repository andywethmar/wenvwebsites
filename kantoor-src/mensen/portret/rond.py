# the top of the skull: pulled towards the egg that fits it best, so it has no corners
import numpy as np
from scipy.optimize import least_squares
def gl(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def ei_(P,kopv,N,sterk=.8,ybrow=None,verb=1):
    top=P[kopv][:,1].max(); yb=ybrow; k=kopv[(P[kopv][:,1]>yb+.25)]; X=P[k]
    f=lambda q:np.sqrt((X[:,0]/q[0])**2+((X[:,1]-q[1])/q[2])**2+((X[:,2]-q[3])/q[4])**2)-1
    q=least_squares(f,[.8,yb,1.,0,1.],loss='soft_l1',f_scale=.03).x; a,yc,b,zc,c=np.abs(q); zc=q[3]; yc=q[1]
    d=np.stack([P[:,0]/a,(P[:,1]-yc)/b,(P[:,2]-zc)/c],1); r=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; T=np.stack([d[:,0]/r[:,0]*a,yc+d[:,1]/r[:,0]*b,zc+d[:,2]/r[:,0]*c],1)
    w=gl(yb+.15,yb+.85,P[:,1])*np.maximum(gl(.25,.62,N[:,1]),gl(.55,.15,P[:,2])); w=w*np.isin(np.arange(len(P)),kopv)
    if verb: print('schedel: halve breedte %.2f hoogte %.2f diepte %.2f midden y %.2f z %.2f'%(a,b,c,yc,zc),'grootste stap mm',(np.linalg.norm(T-P,axis=1)*w).max()*100*sterk)
    return P+(T-P)*(w*sterk)[:,None]
