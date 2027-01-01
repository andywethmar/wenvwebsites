# long wavy hair, made lock by lock: strips that start at the parting, fall along the head, over the shoulders and down the chest and the back
import numpy as np, trimesh
from scipy.interpolate import CubicSpline
from eenheden import SLOT, HS, ORDER
def st(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def lokcel(n=512,seed=4):  # the picture of the locks: four strips side by side; light and holes
    import cv2
    g=np.random.default_rng(seed); L=np.full((n,n),128.,'f4'); A=np.zeros((n,n),'f4'); w=n//4
    yy=np.arange(n)/n
    for k in range(4):
        l=np.full((n,w),0.,'f4'); a=np.zeros((n,w),'f4'); m=230
        for i in range(m):  # hair by hair
            u=np.clip(g.normal(.5,.20),.03,.97); end=1-.34*g.random()**1.6*(.35+1.3*abs(u-.5)*2); be=-.1; dr=(g.random()-.5)*.10; fr=1.5+2*g.random(); am=.010*g.random(); x=(u+dr*(yy-.5)+am*np.sin(yy*fr*6.28+g.random()*6.28))*w; br=.6+1.5*g.random(); li=g.normal(0,1); t=np.clip((end-yy)/.10,0,1); d=np.abs(np.arange(w)[None]-x[:,None]); q=np.clip(br*t[:,None]+.5-d,0,1)*(t[:,None]>0); l=l*(1-q)+li*q; a=np.maximum(a,q)
        vol=np.clip(1-np.abs((np.arange(w)+.5)/w-.5)*2/.62,0,1)[None]**.5*np.clip((.80-yy)/.25,0,1)[:,None]; a=np.maximum(a,np.clip(vol*1.6,0,1)); a[:,:2]=0; a[:,-2:]=0
        L[:,k*w:(k+1)*w]=128+l*15; A[:,k*w:(k+1)*w]=a*255
    L=L*.8+cv2.GaussianBlur(L,(0,0),1.)*.2; return np.clip(L,40,235),A
def lijnen(R,V,q):
    """the middle line of every lock: list of (points, width, layer, side, angle)"""
    c=np.array([0,R['oog'][1],R['hd'][2]+.030]); top=q['top']; rg=np.random.default_rng(q.get('zaad',7)); uit=[]; eind=q.get('eind',1.27); enda=q.get('einda',1.24); deel=q.get('scheiding',.010)
    Y=R['hd'][1]; oy=R['oog'][1]; ax,az=.0715,.0980
    for s in(-1,1):
        for laag,(nl,ruim,bw) in enumerate(((13,.005,.044),(14,.012,.042),(13,.020,.040))):
            for i in range(nl):
                g0=np.interp((i+.5*(laag%2)+.5)/nl,[0,.5,1],[14,84,186])+rg.normal(0,1.5); th=np.radians(g0); tl=np.radians(np.interp(g0,[14,60,95,186],[67,80,102,186])); voor=1. if g0<(100 if laag!=1 else 92) else 0.   # down from the temples the locks hang beside the face, not in front of it
                def rond(y,rx,rz,t): return np.array([np.sin(t)*s*rx,y,c[2]+np.cos(t)*rz])
                z0=c[2]+np.interp(g0,[14,60,120,186],[.086,.036,-.030,-.074]); h0=top-.0035-.55*(z0-c[2]+.012)**2/.10-.9*max(0,z0-c[2]-.055)**2/.05; m=lambda f:th+(tl-th)*f; sl=np.sin(tl)
                P=[np.array([deel-s*(.004+.004*laag),h0+.0035+.001*laag,z0]), rond(top-.022-.016*max(0,np.cos(th)),.040+ruim*.7,.074+ruim*.5,m(.25))+[0,.004*abs(np.sin(th)),0], rond(top-.058,ax*.98+ruim,az*.96+ruim,m(.62)), rond(oy+.008,ax+.005+ruim,az*.97+ruim,m(.92)), rond(oy-.058,ax+.006+ruim,az*.90+ruim,tl)]
                yk=Y-.02; yS=Y-.125; cz=np.cos(tl)
                if voor:
                    k=np.interp(g0,[14,100],[0,1]); P+=[np.array([s*(.078+.010*k+ruim*.5),yk,c[2]+.030-.022*k]),np.array([s*(.082+.034*k),yS,c[2]+.050-.018*k]),np.array([s*(.080+.046*k),yS-.085,c[2]+.082-.012*k]),np.array([s*(.074+.050*k),eind+rg.normal(0,.014)+.022*(2-laag),c[2]+.098-.010*k])]
                else: P+=[np.array([s*(.088*sl+.002),yk,c[2]-.070+.030*max(0,sl)]),np.array([s*(.108*sl+.002),yS,c[2]-.096+.030*max(0,sl)]),np.array([s*(.112*sl+.002),yS-.10,c[2]-.124]),np.array([s*(.100*sl+.002),enda+rg.normal(0,.014)+.022*(2-laag),c[2]-.130])]
                uit.append((np.array(P),bw*(1+.12*rg.normal()),laag,s,th,rg.random(4)))
    return uit
def kapsel(R,V,q,mk=None):
    """V: surface of the clothed body (trimesh in V.m). Gives points, uv in the cell (0..1), triangles, how golden (0 root, 1 end), layer"""
    m=V.m; vn=m.vertex_normals; L=lijnen(R,V,q); n=q.get('stuk',25); PP=[];UU=[];TT=[];GG=[];NN=0; K=[]
    for P,bw,laag,s,th,r in L:
        u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; ln=u[-1]; X=CubicSpline(u/ln,P,bc_type='natural')(np.linspace(0,1,n)); tt=np.linspace(0,1,n)
        K.append([X,bw,laag,s,th,r,ln])
    X=np.concatenate([k[0] for k in K]); lg=np.repeat([k[2] for k in K],n); tt=np.tile(np.linspace(0,1,n),len(K)); mar=np.array([.0045,.0095,.0150])[lg]*np.where(tt<.02,.12,.62+.38*st(.02,.12,tt))
    for _ in range(9):  # clear of head, shoulders and dress
        cp,ds,ti=trimesh.proximity.closest_point(m,X); bc=np.clip(trimesh.triangles.points_to_barycentric(m.triangles[ti],cp),0,1); nn=(vn[m.faces[ti]]*bc[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; d=((X-cp)*nn).sum(1); l=np.where(tt<.02,np.clip(mar-d,-.012,.03),np.clip(mar-d,0,.03))*((ds<.05)|(d<0)); X=X+nn*l[:,None]; Q=X.reshape(-1,n,3); Q[:,1:-1]=Q[:,1:-1]*.6+(Q[:,:-2]+Q[:,2:])*.2; X=Q.reshape(-1,3)
    Q=X.reshape(-1,n,3)
    for k,(X0,bw,laag,s,th,r,ln) in enumerate(K):
        X=Q[k]; T=np.gradient(X,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); 
        cx=np.array([0,0,R['hd'][2]+.030]); rad=X-cx; rad[:,1]=0; rad/=np.linalg.norm(rad,axis=1,keepdims=True)+1e-9; up=np.array([0,1.,0]); b=st(.0,.22,np.linspace(0,1,n))[:,None]; N=up*(1-b)+rad*b; N-=T*(N*T).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; S=np.cross(T,N)
        t=np.linspace(0,1,n); amp=q.get('golf',.010)*st(.25,.70,t); lam=q.get('lengte',.135); fa=6.283*(t*ln/lam)+r[0]*1.1+np.cos(th)*.9*s+laag*.5; X=X+S*(amp*np.sin(fa))[:,None]+N*(amp*.55*np.cos(fa)+.0035*r[1]*st(.04,.2,t))[:,None]; T=np.gradient(X,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); S=np.cross(T,N); S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-9
        w=bw*(.78+.22*st(0,.16,t))*(1-.42*st(.72,1,t)); kant=(int(r[2]*4)%4); u0,u1=(kant+.02)/4,(kant+.98)/4; 
        if r[3]>.5: u0,u1=u1,u0
        for j,f in enumerate((-1,0,1)): PP.append(X+S*(f*w/2)[:,None]-N*(abs(f)**2*w*.16)[:,None]); UU.append(np.stack([np.full(n,u0+(u1-u0)*(f+1)/2),1-np.clip(t*(.93+.07*r[1]),0,1)],1)); GG.append(np.stack([t,np.full(n,r[1]),np.full(n,laag)],1))
        for a in range(2):
            for i in range(n-1): p=NN+a*n+i; z=NN+(a+1)*n+i; TT+= [[p,p+1,z],[z,p+1,z+1]]
        NN+=3*n
    return np.concatenate(PP),np.concatenate(UU),np.array(TT),np.concatenate(GG),len(K)
