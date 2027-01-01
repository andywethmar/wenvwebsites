# sculpting with distance fields: round shapes that melt into each other. Everything in metres; x sideways, y up, z to the nose
import numpy as np
def nrm(v): v=np.asarray(v,'f8'); return v/max(np.linalg.norm(v),1e-12)
def smin(a,b,k):  # smooth union: k is how far the shapes reach into each other
    if k<=0: return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*h*k/6
def smax(a,b,k): return -smin(-a,-b,k)
class Vorm:
    """one shape: f(p) gives the distance, lo/hi its box; bot: the bone it hangs on, k: blend, op: '+' add, '-' cut out"""
    def __init__(s,f,lo,hi,bot,k=.02,op='+',tag=''): s.f,s.lo,s.hi,s.bot,s.k,s.op,s.tag=f,np.asarray(lo,'f8'),np.asarray(hi,'f8'),bot,k,op,tag
def ei(c,r,bot,k=.02,R=None,op='+',tag=''):  # ellipsoid, R: 3x3 with its own axes in the columns
    c=np.asarray(c,'f8'); r=np.asarray(r,'f8'); R=np.eye(3) if R is None else np.asarray(R,'f8'); m=np.abs(R)@r
    def f(p): q=(p-c)@R; k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
    return Vorm(f,c-m,c+m,bot,k,op,tag)
def draai(x=0,y=0,z=0):  # degrees; about x, then y, then z
    x,y,z=np.radians([x,y,z]); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z); return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def slang(P,bot,k=.02,zij=(1,0,0),op='+',tag='',n=8,scherp=0):
    """a body along a line. P: rows of (x, y, z, half width, half height up, half height down): the sections stand square on the line, 'zij' is the side they measure their width along"""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,'f8'); u=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1),1e-6))]; L=u[-1]; m=max(2,(len(P)-1)*n+1); t=np.linspace(0,L,m)
    Q=CubicSpline(u,P,bc_type='natural')(t) if len(P)>2 else np.stack([np.interp(t,u,P[:,i]) for i in range(6)],1); Q[:,3:]=np.maximum(Q[:,3:],1e-4); T=np.gradient(Q[:,:3],axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); S=np.asarray(zij,'f8')-T*(T@np.asarray(zij,'f8'))[:,None]; S/=np.linalg.norm(S,axis=1,keepdims=True); N=np.cross(T,S)
    flip=np.sign(N[:,1].sum()) or 1; N=N*flip if abs(N[:,1]).mean()>.3 else N*(np.sign(N[:,2].sum()) or 1); mx=Q[:,3:].max(); lo,hi=Q[:,:3].min(0)-mx,Q[:,:3].max(0)+mx
    from scipy.spatial import cKDTree
    tr=cKDTree(Q[:,:3]); dl=L/(m-1)
    def f(p):
        sh=p.shape[:-1]; q=p.reshape(-1,3); d,i=tr.query(q); best=None
        # exact place along the line: project on the piece before and after the nearest point
        i0=np.clip(i,1,m-2); v=q-Q[i0,:3]; s=np.clip((v*T[i0]).sum(1)/dl,-1,1); j=np.where(s<0,i0-1,i0); w=np.where(s<0,1+s,s)[:,None]; C=Q[j]*(1-w)+Q[j+1]*w; t_=T[j]*(1-w)+T[j+1]*w; s_=S[j]*(1-w)+S[j+1]*w; n_=N[j]*(1-w)+N[j+1]*w
        v=q-C[:,:3]; a=(v*s_).sum(1); b=(v*n_).sum(1); c=(v*t_).sum(1); rb=np.where(b>0,C[:,4],C[:,5]); ra=C[:,3]; rc=np.minimum(ra,np.minimum(C[:,4],C[:,5])); e=np.sqrt((a/ra)**2+(b/rb)**2+(c/rc)**2)+1e-9; g=np.sqrt((a/ra**2)**2+(b/rb**2)**2+(c/rc**2)**2)/e+1e-9; r=(e-1)/g; return np.where(e<.05,-rc,np.clip(r,-1,1e3)).reshape(sh)
    return Vorm(f,lo,hi,bot,k,op,tag)
def spiegelvorm(V):  # the same on the other side; bones that end in L become R
    def f(p,g=V.f): return g(p*np.array([-1,1,1.]))
    bot=V.bot[:-1]+'R' if isinstance(V.bot,str) and V.bot.endswith('L') else V.bot; return Vorm(f,[-V.hi[0],V.lo[1],V.lo[2]],[-V.lo[0],V.hi[1],V.hi[2]],bot,V.k,V.op,V.tag)
def veld(Vs,p,marge=.06):  # all shapes at any points
    d=np.full(p.shape[:-1],marge*1.5)
    for v in Vs:
        k=((p>v.lo-marge)&(p<v.hi+marge)).all(-1)
        if not k.any(): continue
        e=v.f(p[k]); d[k]=smin(d[k],e,v.k) if v.op=='+' else smax(d[k],-e,v.k)
    return d
def rooster(Vs,h,marge=.03):  # on a grid, shape by shape in its own box
    plus=[v for v in Vs if v.op=='+']; lo=np.min([v.lo for v in plus],0)-marge; hi=np.max([v.hi for v in plus],0)+marge; n=np.ceil((hi-lo)/h).astype(int)+1; D=np.full(n,.05,'f4'); ax=[lo[i]+np.arange(n[i])*h for i in range(3)]
    for v in Vs:
        m=max(.02,v.k*1.2); a=np.maximum(((v.lo-m-lo)/h).astype(int),0); b=np.minimum(((v.hi+m-lo)/h).astype(int)+2,n); s=tuple(slice(a[i],b[i]) for i in range(3)); G=np.stack(np.meshgrid(*[ax[i][s[i]] for i in range(3)],indexing='ij'),-1); e=v.f(G).astype('f4'); D[s]=smin(D[s],e,v.k) if v.op=='+' else smax(D[s],-e,v.k)
    return D,lo
def gaas(Vs,h):
    from skimage.measure import marching_cubes
    D,lo=rooster(Vs,h); v,f,_,_=marching_cubes(D,0.,spacing=(h,h,h)); v=v+lo; return v,f.astype(int)
def helling(Vs,p,e=4e-4): return np.stack([veld(Vs,p+np.eye(3)[i]*e)-veld(Vs,p-np.eye(3)[i]*e) for i in range(3)],-1)/(2*e)
def opvlak(Vs,p,n=3):  # put points exactly on the surface
    for _ in range(n): g=helling(Vs,p); d=veld(Vs,p); p=p-g*(d/np.maximum((g*g).sum(-1),1e-4))[...,None]*.9
    return p
