# shape of a head from a photo: face landmarks -> strength of the MakeHuman targets (identity and expression apart)
import sys, json; sys.path[:0]=['/tmp/mh/w']
import numpy as np
from scipy.optimize import least_squares
from mhlib import *
def rotv(r):
    a=np.linalg.norm(r); 
    if a<1e-9: return np.eye(3)
    k=r/a; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
ID=['head/head-fat','head/head-scale-horiz','head/head-scale-vert','head/head-scale-depth','head/head-age','forehead/forehead-scale-vert','forehead/forehead-temple','forehead/forehead-nubian','lr:eyes/eye-scale','lr:eyes/eye-height1','lr:eyes/eye-height2','lr:eyes/eye-height3','lr:eyes/eye-bag','lr:eyes/eye-push1','lr:eyes/eye-push2','nose/nose-scale-horiz','nose/nose-scale-vert','nose/nose-scale-depth','nose/nose-volume','nose/nose-hump','nose/nose-width1','nose/nose-width2','nose/nose-width3','nose/nose-point-width','nose/nose-nostrils-width','nose/nose-flaring','nose/nose-greek','nose/nose-septumangle','mouth/mouth-scale-horiz','mouth/mouth-scale-vert','mouth/mouth-scale-depth','mouth/mouth-upperlip-volume','mouth/mouth-lowerlip-volume','mouth/mouth-upperlip-height','mouth/mouth-lowerlip-height','mouth/mouth-cupidsbow','mouth/mouth-philtrum-volume','chin/chin-bones','chin/chin-height','chin/chin-jaw-drop','chin/chin-prominent','chin/chin-prognathism','chin/chin-width','lr:cheek/cheek-bones','lr:cheek/cheek-inner','lr:cheek/cheek-volume','neck/neck-scale-horiz','lr:ears/ear-scale','lr:ears/ear-wing','lr:ears/ear-scale-vert','lr:ears/ear-scale-depth']
PAAR=[('lr:eyes/eye-trans-in','lr:eyes/eye-trans-out'),('lr:eyes/eye-corner1-up','lr:eyes/eye-corner1-down'),('lr:eyes/eye-corner2-up','lr:eyes/eye-corner2-down'),('nose/nose-trans-up','nose/nose-trans-down'),('nose/nose-trans-forward','nose/nose-trans-backward'),('nose/nose-point-up','nose/nose-point-down'),('nose/nose-base-up','nose/nose-base-down'),('nose/nose-nostrils-angle-up','nose/nose-nostrils-angle-down'),('nose/nose-curve-concave','nose/nose-curve-convex'),('mouth/mouth-trans-up','mouth/mouth-trans-down'),('mouth/mouth-trans-forward','mouth/mouth-trans-backward'),('lr:cheek/cheek-trans-up','lr:cheek/cheek-trans-down'),('eyebrows/eyebrows-trans-up','eyebrows/eyebrows-trans-down'),('eyebrows/eyebrows-angle-up','eyebrows/eyebrows-angle-down'),('eyebrows/eyebrows-trans-forward','eyebrows/eyebrows-trans-backward'),('head/head-trans-forward','head/head-trans-backward'),('lr:ears/ear-trans-forward','lr:ears/ear-trans-backward'),('forehead/forehead-trans-forward','forehead/forehead-trans-backward'),('lr:ears/ear-rot-forward','lr:ears/ear-rot-backward')]
VORM=['head/head-oval','head/head-rectangular','head/head-round','head/head-square','head/head-diamond','head/head-triangular','head/head-invertedtriangular']
EXP=['mouth-corner-puller','mouth-open','mouth-upward-retraction','mouth-parling','mouth-retraction','mouth-part-later','mouth-elevation','mouth-depression','eye-left-closure','eye-right-closure','eye-left-slit','eye-right-slit','eyebrows-left-down','eyebrows-right-down','eyebrows-left-up','eyebrows-right-up','eyebrows-left-extern-up','eyebrows-right-extern-up','eyebrows-left-inner-up','eyebrows-right-inner-up','nose-left-elevation','nose-right-elevation','nose-left-dilatation','nose-right-dilatation','nose-compression']
def veld(n):  # one target (or both sides of a pair) as a full field
    d=np.zeros((NV,3)); 
    if n.startswith('lr:'):
        g,k=n[3:].split('/'); 
        for s in 'lr': i,v=target(f'{g}/{s}-{k}'); d[i]+=v
    else: i,v=target(n); d[i]+=v
    return d
NAMEN=[n+e for n in ID for e in('-incr','-decr')]+[x for p in PAAR for x in p]+VORM; NAMEN=[n for n in NAMEN if (n if not n.startswith('lr:') else n[3:].replace('/','/l-')) in TM['targets']]
UIT=('forehead-nubian','eyebrows-trans-forward','eyebrows-trans-backward','mouth-trans-forward','mouth-trans-backward','nose-trans-forward','nose-trans-backward','chin-prognathism','forehead-trans','head-trans','head-scale-depth','head-age','mouth-scale-depth','nose-greek','nose-septum','head-fat-decr','eye-push','nose-scale-depth-decr','head-triangular','head-invertedtriangular','head-diamond'); NAMEN=[n for n in NAMEN if not any(u in n for u in UIT)]
ENAMEN=['expression/units/caucasian/'+e for e in EXP]
def pas(lm,basis,W_,H_,f=None,lam=2.2,lame=1.0,extra=None,keer=5,verb=1,vast={},rand=(),kopv=None,mx=1.0,maxi={}):
    C=np.load(__import__('os').environ.get('CORR','/tmp/gz/corr.npz')); ok=C['ok']&(C['sp']<.02); ix,wt=C['ix'],C['wt']; ii=np.where(ok)[0]; ii=ii[ii<468]
    P0=body(**basis); F=[veld(n) for n in NAMEN+ENAMEN]; nid=len(NAMEN); K=len(F)
    pt=lambda D: (D[ix[ii]]*wt[ii][...,None]).sum(1); A0=pt(P0); A=np.stack([pt(d) for d in F]); c0=A0.mean(0)
    lx=np.array(lm)[ii,:2]; gew=np.ones(len(ii)); ov=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]; oog=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]; lip=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185,78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191]; wb=[70,63,105,66,107,55,65,52,53,46,300,293,334,296,336,285,295,282,283,276]; nz=[1,2,4,5,6,19,94,98,97,326,327,168,195,197,48,278,64,294,129,358,49,279,115,344,220,440]
    pos={v:k for k,v in enumerate(ii)}
    for L_,w in ((ov,1.0),(oog,2.0),(lip,1.3),(wb,1.6),(nz,1.8)):
        for v in L_:
            if v in pos: gew[pos[v]]=w
    f=f or 2.4*W_; eye=np.linalg.norm(np.array(lm)[33][:2]-np.array(lm)[263][:2]); z0=f*.95/eye   # the eyes are about .95 dm apart (outer corners)
    grootte=np.array([np.sqrt((a**2).sum(1).mean()) for a in A])+1e-4; sc=np.array([np.sqrt((d**2).sum(1)[(d**2).sum(1)>1e-8].mean()) for d in F])
    ex=[] if extra is None else extra   # (vertex numbers, x, y, weight, 'x'|'y'|'xy')
    EP=[P0[v].mean(0) for v,*_ in ex]; EA=[np.stack([d[v].mean(0) for d in F]) for v,*_ in ex]
    def proj(X,cam): Y=(X-c0)@rotv(cam[:3]).T; Y=Y*[1,-1,-1]+[0,0,0]; Y=Y+cam[3:6]; return np.stack([f*Y[:,0]/Y[:,2]+W_/2,f*Y[:,1]/Y[:,2]+H_/2],1)
    reg=np.concatenate([np.full(nid,lam),np.full(K-nid,lame)])
    def res(q,w):
        cam,c=q[:6],q[6:]; X=A0+np.tensordot(c,A,1); r=(proj(X,cam)-lx)*(gew*w)[:,None]/eye*100; R=[r.ravel(),c*reg]
        for (v,x,y,we,wat),e0,ea in zip(ex,EP,EA):
            p=proj((e0+c@ea)[None],cam)[0]; R.append(np.array([(p[0]-x) if 'x' in wat else 0,(p[1]-y) if 'y' in wat else 0])*we/eye*100)
        return np.concatenate(R)
    m=lx.mean(0); q=np.zeros(6+K); q[6:]=.08; q[3]=(m[0]-W_/2)/f*z0; q[4]=(m[1]-H_/2)/f*z0; q[5]=z0; q[:3]=[.05,-.25,.05]; w=np.ones(len(ii)); lo=np.concatenate([[-1.2]*3+[-1e3]*3,np.zeros(K)]); hi=np.concatenate([[1.2]*3+[1e3]*3,np.full(nid,mx),np.full(K-nid,1.0)])
    for nm,v in vast.items(): j=6+(NAMEN+ENAMEN).index(nm); lo[j]=v; hi[j]=v+1e-6; q[j]=v
    for nm,v in maxi.items():
        if nm in NAMEN+ENAMEN: j=6+(NAMEN+ENAMEN).index(nm); hi[j]=max(v,1e-6); q[j]=min(q[j],v*.9)
    FS=np.stack(F)[:,kopv] if kopv is not None else None; P0k=P0[kopv] if kopv is not None else None; RA=[]; S3=np.array([1,-1,-1.])
    AE=np.stack(EA) if ex else np.zeros((0,K,3)); E0=np.array(EP) if ex else np.zeros((0,3))
    def stel(q,w):  # every row: a point X0 + c A, a direction in the picture, a goal and a weight
        B0=[A0,A0]; BA=[A,A]; n=len(ii); D=[np.tile([1.,0],(n,1)),np.tile([0,1.],(n,1))]; G=[lx,lx]; WW=[gew*w,gew*w]
        for k_,(v,x,y,we,wat) in enumerate(ex):
            for o,d_ in (('x',[1.,0]),('y',[0,1.])):
                if o in wat: B0.append(E0[k_][None]); BA.append(AE[k_][:,None]); D.append(np.array([d_])); G.append(np.array([[x,y]],float)); WW.append(np.array([we]))
        if RA: ids=np.array([a[0] for a in RA]); B0.append(P0k[ids]); BA.append(FS[:,ids]); D.append(np.array([a[2] for a in RA])); G.append(np.array([a[1] for a in RA])); WW.append(np.array([a[3] for a in RA]))
        return np.concatenate(B0),np.concatenate(BA,1),np.concatenate(D),np.concatenate(G),np.concatenate(WW)/eye*100
    def reken(q,ST,jac=True):
        B0,BA,D,G,WW=ST; R_=rotv(q[:3]); X=B0+np.tensordot(q[6:],BA,1)-c0; Y=(X@R_.T)*S3+q[3:6]; pr=np.stack([f*Y[:,0]/Y[:,2]+W_/2,f*Y[:,1]/Y[:,2]+H_/2],1); r=((pr-G)*D).sum(1)*WW
        if not jac: return np.concatenate([r,q[6:]*reg])
        g=np.stack([f*D[:,0]/Y[:,2],f*D[:,1]/Y[:,2],-f*(D[:,0]*Y[:,0]+D[:,1]*Y[:,1])/Y[:,2]**2],1)*WW[:,None]; J=np.zeros((len(r)+K,6+K)); J[:len(r),3:6]=g
        for a_ in range(3): h=np.zeros(3); h[a_]=1e-5; J[:len(r),a_]=(((X@rotv(q[:3]+h).T)*S3-(X@R_.T)*S3)/1e-5*g).sum(1)
        gx=(g*S3)@R_; J[:len(r),6:]=np.einsum('nk,jnk->nj',gx,BA); J[len(r):,6:]=np.diag(reg); return np.concatenate([r,q[6:]*reg]),J
    AL=NAMEN; par={}
    for i,n in enumerate(AL):
        for a_,b_ in (('-incr','-decr'),('-up','-down'),('-in','-out'),('-forward','-backward'),('-concave','-convex')):
            if n.endswith(a_) and n[:-len(a_)]+b_ in AL: par[i]=AL.index(n[:-len(a_)]+b_)
    from scipy.optimize import lsq_linear
    for it in range(keer):
        if kopv is not None and len(rand):
            X=P0k+np.tensordot(q[6:],FS,1); p=proj(X,q[:6]); RA=[]
            for x,y,nx,ny,we in rand:
                n_=np.array([nx,ny],float); n_/=np.linalg.norm(n_); t_=np.array([-n_[1],n_[0]]); e=p-[x,y]; ok_=np.abs(e@t_)<eye*.055
                if ok_.any(): j=np.where(ok_)[0][np.argmax((e@n_)[ok_])]; RA.append((j,np.array([x,y]),n_,we))
        ST=stel(q,w)
        for _ in range(4):
            r,J=reken(q,ST); d=lsq_linear(J,-r,(np.minimum(lo-q,-1e-9),np.maximum(hi-q,1e-9)),max_iter=60).x; st_=1.; e0=(r**2).sum()
            while st_>.05 and (reken(np.clip(q+st_*d,lo,hi),ST,False)**2).sum()>e0: st_*=.5
            q=np.clip(q+st_*d,lo,hi)
        r=np.linalg.norm(proj(A0+np.tensordot(q[6:],A,1),q[:6])-lx,axis=1)/eye*100; w=1/np.sqrt(1+(r/3.)**2)
        if verb: print('ronde',it,'fout midden %.2f, 90%% %.2f'%(np.median(r),np.percentile(r,90)),'rand %.2f'%(np.mean([abs((proj((P0k[a[0]]+q[6:]@FS[:,a[0]])[None],q[:6])[0]-a[1])@a[2]) for a in RA])/eye*100 if RA else 0),flush=True)
        if it==keer-3:
            for i,j in par.items():
                k_=i if q[6+i]<q[6+j] else j; o_=j if k_==i else i; q[6+o_]-=q[6+k_]; hi[6+k_]=1e-9; q[6+k_]=0
    c=q[6:]; idc={n:round(float(v),3) for n,v in zip(NAMEN,c[:nid]) if v>.015}; exc={n:round(float(v),3) for n,v in zip(ENAMEN,c[nid:]) if v>.015}
    Pi=P0+np.tensordot(c[:nid],np.stack(F[:nid]),1); Pe=Pi+np.tensordot(c[nid:],np.stack(F[nid:]),1); return dict(id=idc,ex=exc,cam=q[:6],P=Pi,Pe=Pe,proj=proj,f=f,P0=P0)

def spiegel(P0):  # which point lies opposite which
    from scipy.spatial import cKDTree
    d,i=cKDTree(P0).query(P0*[-1,1,1]); return i
def bijwerk(r,lm,W_,H_,sterk=1.,glad=.35,straal=1.1,punten=None,rand=(),kopv=None):
    from scipy.interpolate import RBFInterpolator
    C=np.load(__import__('os').environ.get('CORR','/tmp/gz/corr.npz')); ok=C['ok']&(C['sp']<.02); ii=np.where(ok)[0]; ii=ii[ii<468]; X=(r['Pe'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1); R_=rotv(r['cam'][:3]); pr=r['proj']
    lx=np.array(lm)[ii,:2]; P0=r['P0']; c0=(P0[C['ix'][ii]]*C['wt'][ii][...,None]).sum(1).mean(0); Y=((X-c0)@R_.T)*[1,-1,-1]+r['cam'][3:6]; d2=(lx-pr(X,r['cam']))*Y[:,2:3]/r['f']; D=(np.c_[d2,np.zeros(len(d2))]*[1,-1,-1])@R_
    Xn=(r['P'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1); XX=[Xn]; DD=[D]; 
    if len(rand):
        p=pr(r['Pe'][kopv],r['cam']); eye=np.linalg.norm(np.array(lm)[33][:2]-np.array(lm)[263][:2])
        for x,y,nx,ny,we in rand:
            n_=np.array([nx,ny],float); n_/=np.linalg.norm(n_); t_=np.array([-n_[1],n_[0]]); e=p-[x,y]; ok_=np.abs(e@t_)<eye*.055
            if ok_.any(): j=np.where(ok_)[0][np.argmax((e@n_)[ok_])]; dd=-(e[j]@n_)*n_; y3=((r['Pe'][kopv[j]]-c0)@R_.T)*[1,-1,-1]+r['cam'][3:6]; XX.append(r['P'][kopv[j]][None]); DD.append(((np.r_[dd*y3[2]/r['f'],0]*[1,-1,-1])@R_)[None])
    XX=np.concatenate(XX); DD=np.concatenate(DD); XX=np.concatenate([XX,XX*[-1,1,1]]); DD=np.concatenate([DD,DD*[-1,1,1]]); _,u=np.unique(np.round(XX,2),axis=0,return_index=True)
    f=RBFInterpolator(XX[u],DD[u],neighbors=60,smoothing=glad,kernel='thin_plate_spline',degree=1); P=r['P'].copy(); from scipy.spatial import cKDTree
    d,_=cKDTree(XX).query(P); w=np.clip(1-(d-.25)/straal,0,1); w=w*w*(3-2*w); k=np.where(w>0)[0]; v=f(P[k]); v=np.clip(v,-.35,.35); P[k]+=v*w[k][:,None]*sterk; print('bijgewerkt: gemiddeld %.1f mm, grootste %.1f mm'%(np.linalg.norm(v*w[k][:,None],axis=1).mean()*100,np.linalg.norm(v*w[k][:,None],axis=1).max()*100)); return P-r['P']
