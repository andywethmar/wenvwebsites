# long loose hair as one flowing whole: from the parting a sheet over each side of the head, in front of the shoulder and behind it, with waves in it; loose locks over that, thin at the edges and the ends
import numpy as np, trimesh, cv2
from scipy.interpolate import CubicSpline
def st(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
RAND=.75   # the picture: left of this closed hair, right of it an edge that gets thinner and thinner
def cel(n=512,seed=4,F=3):
    """light and holes: every hair a line from root (top) to end"""
    g=np.random.default_rng(seed); N=n*F; L=np.zeros((n,N),'f4'); A=np.zeros((n,N),'f4'); x0=int(RAND*N); yy=(np.arange(n)+.5)/n; col=np.arange(N)+.5
    def ruis(k,s): v=g.normal(size=k+3); return np.interp(np.linspace(0,k,N),np.arange(k+3),v)*s
    groep=ruis(13,1.)+ruis(34,.8); groep/=groep.std(); punt=ruis(26,1.)+ruis(60,.6); punt/=punt.std()
    m=5200
    for i in range(m):
        x=g.random()*N; rnd_=x>=x0; u=(x-x0)/(N-x0) if rnd_ else 0.
        if rnd_ and g.random()>.36*max(0.,1-u/.74)**1.35: continue
        k=min(N-1,int(x)); eind=np.clip(.925+.045*punt[k]-.13*g.random()**2.2,.70,1.02); begin=-.05; eind=min(eind,1.02-(.35*g.random() if rnd_ and u>.45 else 0)); br=(1.1+1.5*g.random())*F*(.95 if rnd_ else .62); li=g.normal(0,1.)+.55*groep[k]; gol=(.0035+.006*g.random())*N*np.sin(yy*(3+4*g.random())+g.random()*6.28)+(g.random()-.5)*.022*N*(yy-.4); X=x+gol
        t=np.clip((eind-yy)/.07,0,1)*np.clip((yy-begin)/.03,0,1); lo=np.maximum(0,np.floor(X-br-1)).astype(int); w_=int(2*br+4)
        for d in range(w_): c=lo+d; ok=(c<N)&(t>0); q=np.clip(br*t/2+.5-np.abs(c+.5-X),0,1)*ok; c2=np.minimum(c,N-1); r_=np.arange(n); L[r_,c2]=L[r_,c2]*(1-q)+li*q; A[r_,c2]=np.maximum(A[r_,c2],q)
    dicht=st(.90,.80,yy[:,None]-.030*punt[None])*(col[None]<x0); A=np.maximum(A,dicht)
    L=cv2.resize(L,(n,n),interpolation=cv2.INTER_AREA); A=cv2.resize(A,(n,n),interpolation=cv2.INTER_AREA); gr=cv2.resize(np.tile(groep[None].astype('f4'),(4,1)),(n,4),interpolation=cv2.INTER_AREA)[0]; A[:,int(RAND*n)-1:int(RAND*n)+1]=np.maximum(A[:,int(RAND*n)-1:int(RAND*n)+1],.9*(yy[:,None]<.85))
    licht=124+L*17+gr[None]*(5+15*st(.10,.45,yy))[:,None]; licht*=(.70+.30*st(.0,.10,yy))[:,None]*(.95+.10*st(.2,.7,yy))[:,None]; licht=licht*.85+cv2.GaussianBlur(licht.astype('f4'),(0,0),.8)*.15
    A=A*255; A[:,-2:]=0; return np.clip(licht,34,246),A
def lijn(R,q,s,g0,ruim,voor,z_=0.):
    """the way of the hair that starts at angle g0 (0 = forehead, 180 = back of the head)"""
    c=np.array([0,R['oog'][1],R['hd'][2]+.030]); top=q['top']; Y=R['hd'][1]; oy=R['oog'][1]; ax,az=.0715,.0980; deel=q.get('scheiding',.0); eind=q.get('eind',1.27); enda=q.get('einda',1.24); th=np.radians(g0); tl=np.radians(np.interp(g0,[8,14,30,60,95,186],[56.5,61,69,80,102,186])); rk=1-st(9,42,g0)
    def rond(y,rx,rz,t): return np.array([np.sin(t)*s*rx,y,c[2]+np.cos(t)*rz])
    z0=c[2]+np.interp(g0,[9,60,120,186],[q['rand'][1]-c[2],.030,-.030,-.074]); h0=float(np.interp(z0,q['profiel'][0],q['profiel'][1])); m=lambda f:th+(tl-th)*f; sl=np.sin(tl)
    P=[np.array([deel+s*.0007,h0+.0006+ruim*.2,z0]),np.array([deel+s*.014,h0+.0035+ruim*.6-.0012,z0-.0015]),rond(top-.022-.016*max(0,np.cos(th))-.007*rk,.042+ruim*.7,.074+ruim*.5+.004*rk,m(.25))+[0,.004*abs(np.sin(th)),0],rond(top-.058-.012*rk,ax*.98+ruim,az*.96+ruim,m(.62)),rond(oy+.008,ax+.005+ruim,az*.97+ruim,m(.92)),rond(oy-.058,ax+.006+ruim,az*.90+ruim,tl)]; yk=Y-.02; yS=Y-.125; cz=np.cos(tl)
    if voor:
        k=np.interp(g0,[9,104],[0,1]); P+=[np.array([s*(.074+.026*k+ruim*.5),yk,c[2]+.042-.050*k]),np.array([s*(.068+.060*k),yS,c[2]+.060-.040*k]),np.array([s*(.060+.074*k),yS-.085,c[2]+.088-.026*k]),np.array([s*(.054+.076*k),eind+.034*k,c[2]+.102-.020*k])]
    else: P+=[np.array([s*(.088*sl+.002),yk,c[2]-.070+.030*max(0,sl)]),np.array([s*(.108*sl+.002),yS,c[2]-.096+.030*max(0,sl)]),np.array([s*(.112*sl+.002),yS-.10,c[2]-.124]),np.array([s*(.100*sl+.002),enda,c[2]-.130])]
    return np.array(P)
def sluier(R,V,q):
    """points, uv in the cell, triangles, how golden (0 root, 1 end), and the same for two coarser levels"""
    m=V.m; vn=m.vertex_normals; rg=np.random.default_rng(q.get('zaad',7)); n=q.get('stuk',46); tt=np.linspace(0,1,n)**1.25; PP=[];UU=[];GG=[];T0=[];T1=[];T2=[];NN=0; golf=q.get('golf',.0115); lengte=q.get('lengte',.15)
    zz=np.linspace(R['hd'][2]-.10,q['rand'][1]+.004,60); loc,ir,_=m.ray.intersects_location(np.stack([zz*0+.0004,zz*0+q['top']+.1,zz],1),np.tile([0,-1.,0],(60,1)),multiple_hits=False); o=np.argsort(loc[:,2]); q=dict(q); q['profiel']=(loc[o,2],loc[o,1])   # the line over the top of the head, where the parting lies
    def blad(s,hoeken,ruim,voor,us,mar,zweef=0.,sch=0.,lokhoogte=1.,kortr=None,goud=0.):
        nonlocal NN
        K=[]; LN=[]
        for g0 in hoeken: P=lijn(R,q,s,g0,ruim,voor); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; K.append(CubicSpline(u/u[-1],P,bc_type='natural')(tt)); LN.append(u[-1])
        X=np.array(K); k=len(hoeken); ma=mar*np.where(tt<.015,.25,.55+.45*st(.015,.12,tt))   # columns x rows x 3
        for it in range(14):  # clear of head, shoulders and dress, and smooth again
            F=X.reshape(-1,3); cp,ds,ti=trimesh.proximity.closest_point(m,F); bc=np.clip(trimesh.triangles.points_to_barycentric(m.triangles[ti],cp),0,1); nn=(vn[m.faces[ti]]*bc[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; d=((F-cp)*nn).sum(1); M_=np.tile(ma,k); l=np.clip(M_-d,0,.03)*((ds<.05)|(d<0)); wt_=np.tile(tt<.02,k); l=np.where(wt_,np.clip(M_-d,-.012,.03),l); l2=np.maximum(l,0).reshape(k,n).astype('f4'); l2=cv2.GaussianBlur(cv2.dilate(l2,np.ones((3,7),'u1')),(0,0),sigmaX=3.2,sigmaY=1.1)*.7; l=np.where(wt_,l,np.maximum(l,l2.ravel())); X=(F+nn*l[:,None]).reshape(k,n,3)   # an ear lifts the hair round it as well: no corner
            if it<13: Y_=X.copy(); Y_[:,1:-1]=X[:,1:-1]*.6+(X[:,:-2]+X[:,2:])*.2; Z=Y_.copy(); Z[1:-1]=Y_[1:-1]*.6+(Y_[:-2]+Y_[2:])*.2; Z[:,0]=X[:,0]; X=Z
        # waves: the whole sheet sways, the locks in it lie as ridges beside each other
        dU=np.gradient(X,axis=0); dV=np.gradient(X,axis=1); N=np.cross(dU,dV); N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9; c0=np.array([0,0,R['hd'][2]+.030]); uitw=X-c0; uitw[...,1]=0; sgn=np.sign((N*uitw)[:,n//3:n//2].sum()); N*=sgn if sgn else 1; S=dU/(np.linalg.norm(dU,axis=-1,keepdims=True)+1e-9); ln=np.mean(LN); br=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[:,n//2],axis=0),axis=1))]; a=tt*ln/lengte*6.283; am=golf*st(.28,.72,tt); f1=a[None]+br[:,None]*26+s*.7+(0 if voor else 1.9)+sch
        X=X+S*(am*np.sin(f1))[...,None]+N*(am*.50*(1+np.cos(f1)))[...,None]; ri=np.cos(br[:,None]*6.283/.021+1.9*np.sin(f1*.5+.6)+sch*3); X=X+N*((.0016+.0052*st(.16,.55,tt))[None]*lokhoogte*(ri*.5+.5)+zweef*st(.02,.15,tt)[None])[...,None]
        if kortr is not None: pass
        u_=np.array(us); 
        for j in range(k): PP.append(X[j]); UU.append(np.stack([np.full(n,u_[j]),1-np.clip(.012+tt*.985,0,1)],1)); GG.append(np.stack([tt+.10*np.sin(br[j]*90+s)+.05*np.cos(br[j]*210)+goud,np.zeros(n),np.zeros(n)],1))
        v0=np.cross(X[1:,n//2]-X[:-1,n//2],X[:-1,n//2+1]-X[:-1,n//2]); om=(v0*N[:-1,n//2]).sum()>0   # which way round the triangles go: the outside is the front
        def drie(sj,si):
            J=list(range(0,k,sj)); J=J if J[-1]==k-1 else J+[k-1]; I=list(range(0,n,si)); I=I if I[-1]==n-1 else I+[n-1]; o=[]
            for a_,b_ in zip(J[:-1],J[1:]):
                for i,i2 in zip(I[:-1],I[1:]): p,p1,z,z1=NN+a_*n+i,NN+a_*n+i2,NN+b_*n+i,NN+b_*n+i2; o+=[[p,z,p1],[z,z1,p1]] if om else [[p,p1,z],[z,p1,z1]]
            return o
        T0.extend(drie(1,1)); T1.extend(drie(2,3) if zweef==0 else []); T2.extend(drie(3,6) if zweef==0 else []); NN+=k*n
    R1,R2=RAND+.195,RAND+.075
    for s in(-1,1):
        fl=(lambda u:u) if s>0 else (lambda u:RAND-u if u<=RAND else u)
        # behind the shoulder first, then the front sheet a little over it
        h=[84,87.5]+list(np.linspace(91,184,15)); blad(s,h,.004,False,[R1,R2]+[fl(v) for v in np.linspace(RAND-.004,.01,15)],.0060)
        h=[9.5,13]+list(np.linspace(17,97,14))+[101,105]; blad(s,h,.008,True,[R1,R2]+[fl(v) for v in np.linspace(RAND-.004,.01,14)]+[R2,R1],.0085)
        # loose locks over them
        for g0,w,vo,sc in ((24,7,True,.5),(41,7,True,1.7),(58,8,True,3.1),(77,8,True,4.4),(112,8,False,.9),(138,8,False,2.6),(163,8,False,4.1)):
            w_=w*(1+.15*rg.normal()); u0=.06+.5*rg.random(); blad(s,[g0-w_,g0-w_*.5,g0,g0+w_*.5,g0+w_],.0098 if vo else .0060,vo,[R1,R2,RAND-.02,R2,R1],.0092 if vo else .0070,zweef=.0010+.0010*rg.random(),sch=sc,lokhoogte=.55,goud=.10*rg.normal()+.05)
    return np.concatenate(PP),np.concatenate(UU),[np.array(t) for t in(T0,T1,T2)],np.concatenate(GG)
if __name__=='__main__':
    import time; t=time.time(); l,a=cel(); cv2.imwrite('/tmp/gz/d/cel.jpg',np.concatenate([l,a],1).astype('u1')); print(round(time.time()-t,1),'s')
