# losse spullen: bril, koptelefoon, keycord, horloge, sieraden, das, pet, sjaal, capuchon
import numpy as np, trimesh
from eenheden import SO, ORDER
B={k:i for i,k in enumerate(ORDER)}
class Los:
    def __init__(s): s.p=[];s.t=[];s.c=[];s.f=[];s.b=[];s.n=0;s.al=[];s.k=0;s.s=[]
    def add(s,p,t,c,so='leer',b='body',al=0):
        p=np.asarray(p,'f8'); t=np.asarray(t,int); s.p.append(p); s.t.append(t+s.n); s.c+= [c]*len(p); s.f+=[SO[so]]*len(p); s.b+=[B[b] if isinstance(b,str) else b]*len(p); s.s+=[s.k]*len(p); s.n+=len(p); return s
    def uit(s):
        if not s.n: return None
        return np.concatenate(s.p),np.concatenate(s.t),s.c,np.array(s.f),np.array(s.b),np.array(s.s)
def buis(pts,r,n=8,dicht=False,plat=None,kap=True):  # tube along points; r: radius or list; plat: (up vector, flatten)
    P=np.asarray(pts,float); m=len(P); r=np.broadcast_to(np.asarray(r,float),(m,)); T=np.zeros_like(P)
    for i in range(m):
        a=P[(i-1)%m] if dicht or i>0 else P[i]; b=P[(i+1)%m] if dicht or i<m-1 else P[i]; T[i]=(b-a)/max(np.linalg.norm(b-a),1e-9)
    up=np.array(plat[0],float) if plat else np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([0,1.,0]); V=[];F=[]; U=up
    for i in range(m):
        U=U-T[i]*(U@T[i]); U/=max(np.linalg.norm(U),1e-9); 
        if plat: U=up-T[i]*(up@T[i]); U/=max(np.linalg.norm(U),1e-9)
        W=np.cross(T[i],U)
        for k in range(n): a=2*np.pi*k/n; V.append(P[i]+r[i]*(np.cos(a)*U*(plat[1] if plat else 1)+np.sin(a)*W))
    for i in range(m if dicht else m-1):
        j=(i+1)%m
        for k in range(n): q=(k+1)%n; F+= [[i*n+k,i*n+q,j*n+k],[i*n+q,j*n+q,j*n+k]]
    if kap and not dicht:
        V.append(P[0]); V.append(P[-1]); a=len(V)-2
        for k in range(n): q=(k+1)%n; F+= [[a,q,k],[a+1,(m-1)*n+k,(m-1)*n+q]]
    return np.array(V),np.array(F)
def doos(c,s,r=None,Q=None,af=.0):
    m=trimesh.creation.box(extents=s); 
    if af: m=trimesh.creation.box(extents=np.array(s)); 
    v=m.vertices if Q is None else m.vertices@np.asarray(Q).T; return v+np.asarray(c),m.faces
def bol(c,r,n=1): m=trimesh.creation.icosphere(n,1.); return m.vertices*np.asarray(r)+np.asarray(c),m.faces
def schijf(c,r,h,as_='x',n=18,af=.25):  # a cylinder with a rounded edge
    z=np.array([[0,-h/2],[r*(1-af*.6),-h/2],[r,-h/2+h*af],[r,h/2-h*af],[r*(1-af*.6),h/2],[0,h/2]]); V=[];F=[]
    for a in range(n): t=2*np.pi*a/n; V+= [[q[0]*np.cos(t),q[1],q[0]*np.sin(t)] for q in z]
    k=len(z)
    for a in range(n):
        b=(a+1)%n
        for i in range(k-1): F+= [[a*k+i,a*k+i+1,b*k+i],[a*k+i+1,b*k+i+1,b*k+i]]
    V=np.array(V); 
    if as_=='x': V=V[:,[1,0,2]]*[1,1,-1]
    if as_=='z': V=V[:,[0,2,1]]*[1,-1,1]
    return V+np.asarray(c),np.array(F)
class Vlak:  # the surface of the clothed body: where is the front of the chest at (x, y)?
    def __init__(s,p,t): s.m=trimesh.Trimesh(p,t,process=False); s.r=trimesh.ray.ray_pyembree.RayMeshIntersector(s.m) if hasattr(trimesh.ray,'ray_pyembree') else s.m.ray
    def tref(s,o,d):
        o=np.atleast_2d(np.asarray(o,float)); d=np.broadcast_to(np.asarray(d,float),o.shape); q=s.r.intersects_location(o,d,multiple_hits=False); r=np.full(o.shape,np.nan); r[q[1]]=q[0]; return r
    def voor(s,x,y,uit=.004): r=s.tref([[a,b,.6] for a,b in zip(np.atleast_1d(x),np.atleast_1d(y))],[0,0,-1.]); return r+[0,0,uit]
def bril(L,K,kl,zon=False,dicht=False):  # K: eye centre, half distance, front of the eye, ear x, y, z
    (ex,ey,ez,ox,oy,oz)=K; z=ez+.0125; w,h=.0245,.0185 if not zon else .0205
    for s in(-1,1):
        t=np.linspace(0,2*np.pi,29)[:-1]; n=3.2; cx=np.sign(np.cos(t))*np.abs(np.cos(t))**(2/n); cy=np.sign(np.sin(t))*np.abs(np.sin(t))**(2/n); q=np.stack([s*(ex+.001)+cx*w,ey-.003+cy*h*(1-.10*cx*s*0),z-.006*((cx*s+.3)**2)],1); L.add(*buis(q,.00185 if not zon else .0021,6,True),kl,'leer','hd')
        if zon: m=len(q); c=q.mean(0)+[0,0,.002]; V=np.concatenate([q-[0,0,.0005],[c]]); L.add(V,[[i,(i+1)%m,m] if s>0 or True else [(i+1)%m,i,m] for i in range(m)],'#0b0c0f','oog','hd')
        a=np.array([s*(ex+w+.001),ey+.004,z-.008]); b=np.array([s*(ox+.004),oy+.010,oz+.004]); ar=[a,a+[s*.006,.001,-.006],(a*.45+b*.55)+[s*.004,0,0],b,b+[0,-.006,-.016],b+[-s*.002,-.022,-.026]]
        if dicht: ar=[a,a+[s*.005,.001,-.006],(a*.6+b*.4)+[s*.001,0,0],(a*.25+b*.75)+[-s*.010,0,0]]   # into the hair
        L.add(*buis(ar,[.002,.0021,.002,.002,.002,.0016][:len(ar)],6,plat=([1,0,0],.7)),kl,'leer','hd')
    L.add(*buis([[-(ex-w+.001),ey+.001,z-.002],[-.005,ey+.0045,z+.001],[.005,ey+.0045,z+.001],[ex-w+.001,ey+.001,z-.002]],.0018,6),kl,'leer','hd')
def boordje(L,kp,kt,jp,jt,hp,ht,kl,zc=.034,uit=.0042):  # the fold of an open shirt collar, all the way round the neck, over the cut edge of the shirt; at the back and the sides it goes on under the jacket
    N=Vlak(kp,kt); J=Vlak(jp,jt); S_=Vlak(hp,ht); th=np.radians(np.concatenate([np.linspace(17,64,17)[:-1],np.linspace(64,296,45),np.linspace(296,343,17)[1:]])); n=len(th); d=np.stack([np.sin(th),0*th,np.cos(th)],1); af=np.abs((np.degrees(th)+180)%360-180)
    top=np.interp(af,[17,25,35,45,55,65,80,120,180],[1.468,1.491,1.503,1.515,1.5235,1.5305,1.5385,1.5490,1.5620]); diep=np.interp(af,[17,24,34,52,70,84],[.009,.020,.027,.036,.085,.110]); ry=np.linspace(0,1,15); m=len(ry); R_=np.zeros((m,n)); H_=np.zeros((m,n)); JJ=np.zeros((m,n))
    def straal(V,y): o=d*.45+np.stack([0*th,y,np.full(n,zc)],1); q=V.tref(o,-d); return np.hypot(q[:,0],q[:,2]-zc)
    for i,u in enumerate(ry):
        y=top-u*diep; r=straal(N,y); bad=np.isnan(r); r[bad]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),r[~bad]) if (~bad).sum()>2 else .06
        h=np.nanmax([np.nan_to_num(straal(S_,y+e),nan=0) for e in(-.004,0,.004)],0); h[h>r+.040]=0; R_[i]=np.maximum(r+uit,h+.0016); H_[i]=r; rj=np.nanmin([np.nan_to_num(straal(J,y+e),nan=9) for e in(-.006,0,.006)],0); JJ[i]=rj
    R_[0]=np.maximum(R_[0]-.0012,R_[1]-.004); R_[1:]=np.maximum.accumulate(R_[1:]-np.arange(m-1)[:,None]*.0006,0)+np.arange(m-1)[:,None]*.0006
    g=np.array([.25,.5,.25]); 
    for _ in range(4): R_=np.maximum(np.apply_along_axis(lambda a:np.convolve(np.pad(a,1,'edge'),g,'valid'),1,R_),R_-.0016)
    R_=np.where(JJ<1,np.minimum(R_,np.maximum(JJ-.0035,H_+.0015)),R_)   # never through the jacket
    P=np.zeros((m+3,n,3)); pl=lambda r,y:d*r[:,None]+np.stack([0*th,y,np.full(n,zc)],1)
    for i,u in enumerate(ry): P[i+3]=pl(R_[i],top-u*diep)
    P[2]=pl(R_[0]-.0010,top+.0012); P[1]=pl(R_[0]-.0030,top+.0006); P[0]=pl(R_[0]-.0042,top-.0075)   # the fold, and a little way down on the inside
    dek=np.array([np.nan_to_num(straal(J,top-u*diep),nan=0)>R_[i]+.003 for i,u in enumerate(ry)]); weg=np.zeros((m,n),bool)
    for i in range(3,m): weg[i]=(dek[i-2]&dek[i-1]&dek[i]&(af>70))|(weg[i-1]&(af>70))
    F=[]
    for i in range(m+2):
        r_=max(i-3,0)
        for j in range(n-1):
            if weg[r_,j] and weg[r_,j+1]: continue
            a,b,c,e=i*n+j,i*n+j+1,(i+1)*n+j,(i+1)*n+j+1; F+=[[a,c,b],[b,c,e]]
    L.add(P.reshape(-1,3),F,kl,'stof','body'); return P
def koptelefoon(L,top,ox,oy,oz,kl='#1d1e22',kl2='#3a3d44',mic=False,grijs='#b9bec6'):
    r=ox+.014; t=np.linspace(-.08,np.pi+.08,23); cy=oy+.02; h=top+.012-cy; q=np.stack([np.cos(t)*r,cy+np.sin(t)*h,np.full_like(t,oz-.004)],1); L.add(*buis(q,[.0075]*len(t),8,plat=([0,0,1.],1.5)),kl,'leer','hd')
    for s in(-1,1): L.add(*schijf([s*(ox+.006),oy,oz],.036,.022,'x',20,.35),kl2,'stof','hd'); L.add(*schijf([s*(ox+.020),oy,oz],.033,.016,'x',20,.3),kl,'leer','hd'); L.add(*schijf([s*(ox+.0285),oy,oz],.020,.003,'x',18,.3),grijs,'metaal','hd')
    if mic: s=-1; L.add(*buis([[s*(ox+.018),oy-.022,oz+.012],[s*(ox+.012),oy-.048,oz+.05],[s*(ox-.022),oy-.066,oz+.088]],[.0022,.0022,.002],6),kl,'leer','hd'); L.add(*bol([s*(ox-.026),oy-.067,oz+.092],[.0085,.0065,.0065]),'#111214','stof','hd')
def keycord(L,V,kl,pas,nek=1.49,yb=1.17,kraag=False):  # a band round the neck with a pass
    t=np.linspace(0,1,11); R_=[]
    for s in(-1,1):
        x=s*(.066*(1-t)**.85+.003*t); y=nek-.012-(nek-yb-.045)*t; q=V.voor(x,y,.0028); q[:,2]+=.0045*(1-t)**3; q=q[~np.isnan(q).any(1)]; top=q[0]; h=np.array([[0,nek+.016,-.070],[s*.040,nek+.016,-.056],[s*.063,nek+.012,-.018],[s*.069,nek+.004,.018]]); h=h[h[:,2]<top[2]-.012]; h=h[:0] if kraag else h; L.add(*buis(np.concatenate([h,q]),.0052,4,plat=([0,.25,1.],.2)),kl,'stof','body')
    z=max(V.voor([0],[yb+d])[0][2] for d in(-.03,0,.03))+.004; L.add(*doos([0,yb,z],[.055,.082,.003]),'#f7f7f5','leer','body'); L.add(*doos([0,yb+.030,z+.0005],[.055,.020,.0032]),pas,'leer','body'); L.add(*doos([-.012,yb-.005,z+.0005],[.020,.026,.0032]),'#c9ced4','leer','body'); L.add(*doos([.013,yb+.002,z+.0005],[.018,.004,.0032]),'#8a9098','leer','body'); L.add(*doos([.013,yb-.008,z+.0005],[.018,.003,.0032]),'#b9bec4','leer','body')
def horloge(L,p,t,w,bone,wy,kl):  # round the wrist: section of the arm at wy
    q=np.asarray(p); m=(np.abs(q[:,1]-wy)<.02)&(np.sign(q[:,0])==np.sign(w[0]))&(np.abs(q[:,0]-w[0])<.05); q=q[m]; c=q[:,[0,2]].mean(0); rx,rz=np.ptp(q[:,0])/2+.0025,np.ptp(q[:,2])/2+.0025; a=np.linspace(0,2*np.pi,25)[:-1]; 
    for dy in(-.0055,.0055): L.add(*buis(np.stack([c[0]+np.cos(a)*rx,np.full_like(a,wy+dy),c[1]+np.sin(a)*rz],1),.0046,6,True,plat=([0,1.,0],1.15)),kl['band'],'metaal',bone)
    s=np.sign(w[0]); x=c[0]+s*(rx+.002); L.add(*schijf([x,wy,c[1]],.0205,.010,'x',22,.25),kl['case'],'metaal',bone); L.add(*schijf([x+s*.0042,wy,c[1]],.0185,.0035,'x',22,.3),kl['bezel'],'metaal',bone); L.add(*schijf([x+s*.0055,wy,c[1]],.0148,.002,'x',22,.1),kl['face'],'oog',bone)
def armband(L,p,wx,bone,wy,kl,r=.0016,uit=.003):
    q=np.asarray(p); m=(np.abs(q[:,1]-wy)<.016)&(np.sign(q[:,0])==np.sign(wx))&(np.abs(q[:,0]-wx)<.05); q=q[m]; c=q[:,[0,2]].mean(0); rx,rz=np.ptp(q[:,0])/2+uit,np.ptp(q[:,2])/2+uit; a=np.linspace(0,2*np.pi,23)[:-1]; L.add(*buis(np.stack([c[0]+np.cos(a)*rx,np.full_like(a,wy)+np.sin(a)*.002,c[1]+np.sin(a)*rz],1),r,6,True),kl,'metaal',bone)
def stropdas(L,V,kl,nek=1.485,tot=1.06):
    k=V.voor([0],[nek-.022],.004)[0]; L.add([[-.016,nek-.008,k[2]+.002],[.016,nek-.008,k[2]+.002],[.0095,nek-.036,k[2]+.006],[-.0095,nek-.036,k[2]+.006],[0,nek-.010,k[2]+.011],[0,nek-.035,k[2]+.012]],[[0,4,1],[0,3,5],[0,5,4],[4,5,2],[4,2,1],[3,2,5]],kl,'stof','body'); y=np.linspace(nek-.036,tot,12); q=V.voor(np.zeros(12),y,.0065); z=np.maximum.accumulate(q[:,2][::1]) if False else q[:,2]; Vx=[];F=[]
    for i,(yy,zz) in enumerate(zip(y,z)):
        u=i/11; w=.012+.030*min(1,u*1.15) if i<11 else .002; yy=yy if i<11 else tot-.035
        for s,dz in((-1,-.003),(-.5,.0015),(0,.003),(.5,.0015),(1,-.003)): Vx.append([s*w,yy,zz+dz])
    for i in range(11):
        for j in range(4): a=i*5+j; F+= [[a,a+5,a+1],[a+1,a+5,a+6]]
    L.add(Vx,F,kl,'stof','body')
def pet(L,kop,kl,rand,ster=None,top=None):  # kop: points of head and hair
    q=kop[kop[:,1]>top-.14]; y0=top-.060; c=np.array([0,(q[:,2].max()+q[:,2].min())/2]); m=np.abs(q[:,1]-y0)<.02; rx=np.abs(q[m][:,0]).max()+.006; rz=np.ptp(q[m][:,2])/2+.007; cz=(q[m][:,2].max()+q[m][:,2].min())/2; N=28; V=[];F=[]
    prof=[(y0-.004,1.0),(y0+.022,1.015),(y0+.040,1.13),(y0+.056,1.17),(y0+.068,1.10),(y0+.074,.8),(y0+.076,.35),(y0+.076,.0)]
    for y,k in prof:
        for a in range(N): t=2*np.pi*a/N; V.append([np.sin(t)*rx*k,y+(.016 if k>1.05 else 0)*np.cos(t)*(y>y0+.03),cz+np.cos(t)*rz*k])
    for i in range(len(prof)-1):
        for a in range(N): b=(a+1)%N; F+= [[i*N+a,i*N+b,(i+1)*N+a],[i*N+b,(i+1)*N+b,(i+1)*N+a]]
    L.add(V,F,kl,'stof','hd'); t=np.linspace(0,2*np.pi,N+1)[:-1]; L.add(*buis(np.stack([np.sin(t)*(rx+.002),np.full(N,y0+.010),cz+np.cos(t)*(rz+.002)],1),.010,6,True,plat=([0,1.,0],1.)),rand,'leer','hd')
    Vk=[];Fk=[]; n=15  # the peak
    for i in range(n):
        t=-1.05+2.1*i/(n-1); ix,iz=np.sin(t)*(rx+.004),cz+np.cos(t)*(rz+.004)
        for u,dy in((0,0),(.5,-.006),(1,-.018)): e=.062*np.cos(t/1.05*np.pi/2)**.7; Vk.append([ix*(1+u*.05),y0-.002+dy,iz+e*u]); 
    m3=len(Vk); Vk+= [[v[0],v[1]-.004,v[2]] for v in Vk]
    for i in range(n-1):
        for j in range(2): a=i*3+j; Fk+= [[a,a+1,a+3],[a+1,a+4,a+3],[m3+a,m3+a+3,m3+a+1],[m3+a+1,m3+a+3,m3+a+4]]
        a=i*3+2; Fk+= [[a,m3+a,a+3],[a+3,m3+a,m3+a+3]]
    L.add(Vk,Fk,rand,'leer','hd')
    if ster:
        z=cz+rz*1.13; c=np.array([0,y0+.042,z+.004]); W=[c+[0,0,.003]]; 
        for i in range(10): a=np.pi/2+i*np.pi/5; r=.017 if i%2==0 else .0075; W.append(c+[np.cos(a)*r,np.sin(a)*r,0])
        L.add(W,[[0,1+i,1+(i+1)%10] for i in range(10)],ster,'metaal','hd')
def capuchon(L,V,kl,nek,donker,koord='#f2f2f2'):  # a hood that lies folded on the back, with its edges crossing under the chin, and cords
    t=np.linspace(-np.pi*.985,np.pi*.985,41); b=(1+np.cos(t))/2; f=1-b   # b = 1 at the back of the neck, f = 1 under the chin
    c=V.voor([0],[nek-.040],0)[0][2]; rx=.060+.020*np.sin(np.abs(t))**1.2; z=np.where(f>.5,.010+(c-.004-.010)*((f-.5)*2)**1.15,.010-.088*((b-.5)*2)**.85); x=np.sin(t)*rx; y=nek-.006+.022*b-.050*np.clip((f-.55)/.45,0,1)**1.3
    r=.0115+.0115*b**.8; L.add(*buis(np.stack([x,y,z],1),r,10,plat=([0,1.,0],1.75)),kl,'stof','body')
    a=np.linspace(-1.25,1.25,15); w=np.cos(a/1.25*np.pi/2)**.8; L.add(*buis(np.stack([np.sin(a)*.094,nek-.012-.070*w,-.066-.046*w],1),.010+.024*w,12,plat=([0,1.,.35],1.45)),kl,'stof','body')
    a=np.linspace(-.9,.9,11); w=np.cos(a/.9*np.pi/2)**.8; L.add(*buis(np.stack([np.sin(a)*.075,nek-.082-.060*w,-.088-.030*w],1),.006+.019*w,10,plat=([0,1.,.3],1.7)),kl,'stof','body')
    for s in(-1,1): y=np.linspace(nek-.052,nek-.205,6); q=V.voor(np.full(6,s*.026)+np.linspace(0,s*.008,6),y,.003); q=q[~np.isnan(q).any(1)]; L.add(*buis(q,.0022,5),koord,'stof','body'); L.add(*buis([q[-1],q[-1]-[0,.014,0]],.003,5),'#c9c9c9','metaal','body')
def lap(L,V,x0,x1,y0,y1,kl,d=.004,nx=9,ny=5,vorm=None,so='stof'):  # a patch that lies on the cloth: a pocket
    P=[];F=[]
    for j in range(ny):
        for i in range(nx): u,v=i/(nx-1),j/(ny-1); x=x0+(x1-x0)*u; y=y0+(y1-y0)*v; 
        # filled below
    X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny)); 
    if vorm: X=X*vorm(Y)
    rnd=(np.abs(np.linspace(-1,1,nx))[None,:]==1)|(np.abs(np.linspace(-1,1,ny))[:,None]==1); q=V.voor(X.ravel(),Y.ravel(),0); q[:,2]+=np.where(rnd.ravel(),-.002,d)
    for j in range(ny-1):
        for i in range(nx-1): a=j*nx+i; F+= [[a,a+1,a+nx],[a+1,a+nx+1,a+nx]]
    if not np.isnan(q).any(): L.add(q,F,kl,so,'body')
def lapboven(L,V,x0,x1,z0,z1,kl,d=.004,so='stof',nx=6,nz=4):  # a patch that lies on the shoulder
    X,Z=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(z0,z1,nz)); q=V.tref(np.stack([X.ravel(),np.full(X.size,2.2),Z.ravel()],1),[0,-1.,0]); rnd=(np.abs(np.linspace(-1,1,nx))[None,:]==1)|(np.abs(np.linspace(-1,1,nz))[:,None]==1); q[:,1]+=np.where(rnd.ravel(),.0005,d); F=[]
    for j in range(nz-1):
        for i in range(nx-1): a=j*nx+i; F+= [[a,a+nx,a+1],[a+1,a+nx,a+nx+1]]
    if not np.isnan(q).any(): L.add(q,F,kl,so,'body')
def sjaal(L,V,kl,nek,donker):
    t=np.linspace(0,2*np.pi,25)[:-1]; 
    for k,(r,y) in enumerate(((.070,.008),(.076,-.010),(.072,-.026))): L.add(*buis(np.stack([np.sin(t)*r,nek+y+.010*-np.cos(t)+.003*np.sin(t*3+k),.004+np.cos(t)*(r*.92)],1),.0125,8,True,plat=([0,1.,0],1.1)),kl if k!=1 else donker,'stof','body')
    k=V.voor([.024],[nek-.050],.006)[0]; 
    if not np.isnan(k).any():
        L.add(*bol([.022,nek-.030,k[2]+.012],[.019,.017,.014],2),kl,'stof','body')
        for dx,l in((.012,.12),(.040,.095)): y=np.linspace(nek-.040,nek-.040-l,6); q=V.voor(np.linspace(.022,.022+dx,6),y,.007); L.add(*buis(q,np.linspace(.010,.021,6),6,plat=([0,0,1.],.18)),kl if dx<.02 else donker,'stof','body')
def ketting(L,V,kl,pts,r=.0013,steen=None):  # a chain that follows the skin
    from scipy.interpolate import CubicSpline
    P=np.asarray(pts,float); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; u/=u[-1]; XY=CubicSpline(u,P)(np.linspace(0,1,49)); q=V.voor(XY[:,0],XY[:,1],0); q=q[~np.isnan(q).any(1)]
    for _ in range(2): q[1:-1]=q[1:-1]*.5+(q[:-2]+q[2:])*.25
    vn=V.m.vertex_normals
    for _ in range(3): cp,ds,ti=trimesh.proximity.closest_point(V.m,q); bc=np.clip(trimesh.triangles.points_to_barycentric(V.m.triangles[ti],cp),0,1); n=(vn[V.m.faces[ti]]*bc[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; d=((q-cp)*n).sum(1); q=q+n*np.clip(.0024-d,0,.02)[:,None]
    L.add(*buis(q,r,5),kl,'metaal','body')
    if steen is not None: k=V.voor([steen[0]],[steen[1]],.005)[0]; L.add(*bol(k,[.0055,.0055,.004],1),steen[2],'oog','body')
def oorbel(L,ox,oy,oz,kl,steen='#fcfdff'):
    for s in(-1,1): L.add(*bol([s*(ox+.0015),oy-.027,oz+.006],.0042,1),steen,'oog','hd'); t=np.linspace(0,2*np.pi,15)[:-1]; L.add(*buis(np.stack([np.full(14,s*(ox+.001)),oy-.038+np.cos(t)*.0095,oz+.006+np.sin(t)*.0095],1),.0012,5,True),kl,'metaal','hd')

def riem(L,broek,kl):  # a belt over the trousers, with a buckle
    p=broek['pos']; top=p[:,1].max(); y=top-.030; V=Vlak(p,broek['u']['lod'][0]); a=np.linspace(0,2*np.pi,45)[:-1]; c=p[np.abs(p[:,1]-y)<.03][:,[0,2]].mean(0); d=np.stack([np.sin(a),np.zeros_like(a),np.cos(a)],1); r=[]
    for dy in(-.012,0,.012): q=V.tref(np.stack([c[0]+d[:,0]*.6,np.full_like(a,y+dy),c[1]+d[:,2]*.6],1),-d); r.append(np.hypot(q[:,0]-c[0],q[:,2]-c[1]))
    r=np.nanmax(np.array(r),0); r=np.where(np.isnan(r),np.nanmedian(r),r); 
    for _ in range(3): r=np.maximum(r,(np.roll(r,1)+np.roll(r,-1))/2)
    P=np.stack([c[0]+np.sin(a)*(r+.0015),np.full_like(a,y),c[1]+np.cos(a)*(r+.0015)],1); L.add(*buis(P,.0032,6,True,plat=([0,1.,0],5.2)),kl,'leer','body'); z=P[0]; L.add(*doos(z+[0,0,.0042],[.044,.040,.0035]),'#b9bdc2','metaal','body'); L.add(*doos(z+[0,0,.0052],[.030,.026,.0035]),kl,'leer','body')

def koord_(L,V,q,kl,r):  # a thin strap along points on the body
    from scipy.interpolate import CubicSpline
    for _ in range(3): q[1:-1]=q[1:-1]*.5+(q[:-2]+q[2:])*.25
    vn=V.m.vertex_normals
    for _ in range(3): cp,ds,ti=trimesh.proximity.closest_point(V.m,q); bc=np.clip(trimesh.triangles.points_to_barycentric(V.m.triangles[ti],cp),0,1); n=(vn[V.m.faces[ti]]*bc[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; d=((q-cp)*n).sum(1); q=q+n*np.clip(r+.0008-d,0,.02)[:,None]
    L.add(*buis(q,r,5),kl,'metaal','body')
