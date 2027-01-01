# one head from several photos at once: the same shape in every photo, each with its own camera and its own expression
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from fit import *
from scipy.optimize import lsq_linear
C_=np.load(__import__('os').environ.get('CORR','/tmp/gz/corr.npz')); OK=C_['ok']&(C_['sp']<.02); IX,WT=C_['ix'],C_['wt']; II=np.where(OK)[0]; II=II[II<468]
GR=dict(ov=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],oog=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466],lip=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185,78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191],wb=[70,63,105,66,107,55,65,52,53,46,300,293,334,296,336,285,295,282,283,276],nz=[1,2,4,5,6,19,94,98,97,326,327,168,195,197,48,278,64,294,129,358,49,279,115,344,220,440])
class Beeld:
    def __init__(s,lm,W_,H_,f,gew,extra=(),rand=(),sterk=1.,yaw=0.,F=None,P0=None,kopv=None):
        s.lx=np.array(lm)[II,:2]; s.W,s.H,s.f=W_,H_,f; g=np.ones(len(II))*gew.get('rest',1.); pos={v:k for k,v in enumerate(II)}
        for k,l in GR.items():
            for v in l:
                if v in pos: g[pos[v]]=gew.get(k,1.)
        s.g=g*sterk; s.ex=list(extra); s.rand=list(rand); s.eye=np.linalg.norm(np.array(lm)[33][:2]-np.array(lm)[263][:2])/max(.45,np.cos(yaw)); s.sterk=sterk; z0=f*.95/s.eye; m=s.lx.mean(0); s.cam=np.array([.05,-yaw,.0,(m[0]-W_/2)/f*z0,(m[1]-H_/2)/f*z0,z0]); s.w=np.ones(len(II))
def proj(X,cam,c0,f,W_,H_): Y=(X-c0)@rotv(cam[:3]).T; Y=Y*[1,-1,-1]+cam[3:6]; return np.stack([f*Y[:,0]/Y[:,2]+W_/2,f*Y[:,1]/Y[:,2]+H_/2],1)
def veelpas(B,basis,kopv,lam=2.2,lame=.6,keer=9,mx=1.,maxi={},verb=1,start=None):
    P0=body(**basis); F=[veld(n) for n in NAMEN+ENAMEN]; nid=len(NAMEN); K=len(F); nex=K-nid; nb=len(B); pt=lambda D:(D[IX[II]]*WT[II][...,None]).sum(1); A0=pt(P0); A=np.stack([pt(d) for d in F]); c0=A0.mean(0); FK=np.stack(F)[:,kopv]; P0k=P0[kopv]; S3=np.array([1,-1,-1.]); N=nid+nb*(6+nex)
    for b in B:
        b.E0=np.array([P0[v].mean(0) for v,*_ in b.ex]).reshape(-1,3); b.EA=np.stack([np.stack([d[v].mean(0) for d in F]) for v,*_ in b.ex]) if b.ex else np.zeros((0,K,3)); b.e=np.full(nex,.08)
    cid=np.full(nid,.06); lo=np.zeros(nid); hi=np.full(nid,mx); hie=np.ones(nex)
    for nm,v in maxi.items():
        if nm in NAMEN: j=NAMEN.index(nm); hi[j]=max(v,1e-6); cid[j]=min(cid[j],v*.9)
    AL=NAMEN; par={}
    for i,n in enumerate(AL):
        for a_,b_ in (('-incr','-decr'),('-up','-down'),('-in','-out'),('-forward','-backward'),('-concave','-convex')):
            if n.endswith(a_) and n[:-len(a_)]+b_ in AL: par[i]=AL.index(n[:-len(a_)]+b_)
    def rijen(b):
        n=len(II); B0=[A0,A0]; BA=[A,A]; D=[np.tile([1.,0],(n,1)),np.tile([0,1.],(n,1))]; G=[b.lx,b.lx]; WW=[b.g*b.w]*2
        for k_,(v,x,y,we,wat) in enumerate(b.ex):
            for o,d_ in (('x',[1.,0]),('y',[0,1.])):
                if o in wat: B0.append(b.E0[k_][None]); BA.append(b.EA[k_][:,None]); D.append(np.array([d_])); G.append(np.array([[x,y]],float)); WW.append(np.array([we*b.sterk]))
        if b.rand:
            c=np.r_[cid,b.e]; p=proj(P0k+np.tensordot(c,FK,1),b.cam,c0,b.f,b.W,b.H); RA=[]
            for x,y,nx,ny,we in b.rand:
                n_=np.array([nx,ny],float); n_/=np.linalg.norm(n_); t_=np.array([-n_[1],n_[0]]); e=p-[x,y]; ok_=np.abs(e@t_)<b.eye*.055
                if ok_.any(): j=np.where(ok_)[0][np.argmax((e@n_)[ok_])]; RA.append((j,[x,y],n_,we*b.sterk))
            b.RA=RA
            if RA: ids=np.array([a[0] for a in RA]); B0.append(P0k[ids]); BA.append(FK[:,ids]); D.append(np.array([a[2] for a in RA])); G.append(np.array([a[1] for a in RA])); WW.append(np.array([a[3] for a in RA]))
        return np.concatenate(B0),np.concatenate(BA,1),np.concatenate(D),np.concatenate(G),np.concatenate(WW)/b.eye*100
    def reken(b,cam,c,ST,jac=True):
        B0,BA,D,G,WW=ST; R_=rotv(cam[:3]); X=B0+np.tensordot(c,BA,1)-c0; Y=(X@R_.T)*S3+cam[3:6]; f=b.f; pr=np.stack([f*Y[:,0]/Y[:,2]+b.W/2,f*Y[:,1]/Y[:,2]+b.H/2],1); r=((pr-G)*D).sum(1)*WW
        if not jac: return r
        g=np.stack([f*D[:,0]/Y[:,2],f*D[:,1]/Y[:,2],-f*(D[:,0]*Y[:,0]+D[:,1]*Y[:,1])/Y[:,2]**2],1)*WW[:,None]; Jc=np.zeros((len(r),6)); Jc[:,3:6]=g
        for a_ in range(3): h=np.zeros(3); h[a_]=1e-5; Jc[:,a_]=(((X@rotv(cam[:3]+h).T)*S3-(X@R_.T)*S3)/1e-5*g).sum(1)
        return r,Jc,np.einsum('nk,jnk->nj',(g*S3)@R_,BA)
    for it in range(keer):
        STS=[rijen(b) for b in B]
        for _ in range(4):
            J=[];Rr=[]
            for k,b in enumerate(B):
                r,Jc,Ja=reken(b,b.cam,np.r_[cid,b.e],STS[k]); z=np.zeros((len(r),N)); z[:,:nid]=Ja[:,:nid]; o=nid+k*(6+nex); z[:,o:o+6]=Jc; z[:,o+6:o+6+nex]=Ja[:,nid:]; J.append(z); Rr.append(r)
            q=np.concatenate([cid]+[np.r_[b.cam,b.e] for b in B]); reg=np.concatenate([np.full(nid,lam)]+[np.r_[np.zeros(6),np.full(nex,lame)] for _ in B]); J.append(np.diag(reg)[reg>0]); Rr.append((q*reg)[reg>0]); J=np.concatenate(J); Rr=np.concatenate(Rr)
            L=np.concatenate([lo]+[np.r_[np.full(6,-1e3),np.zeros(nex)] for _ in B]); H=np.concatenate([hi]+[np.r_[np.full(6,1e3),hie] for _ in B]); d=lsq_linear(J,-Rr,(np.minimum(L-q,-1e-9),np.maximum(H-q,1e-9)),max_iter=60).x; st_=1.; e0=(Rr**2).sum()
            def kost(q2): s=((q2*reg)**2).sum(); 
            while st_>.05:
                q2=np.clip(q+st_*d,L,H); s=((q2*reg)**2).sum()
                for k,b in enumerate(B): o=nid+k*(6+nex); s+=(reken(b,q2[o:o+6],np.r_[q2[:nid],q2[o+6:o+6+nex]],STS[k],False)**2).sum()
                if s<=e0: break
                st_*=.5
            q=np.clip(q+st_*d,L,H); cid=q[:nid].copy()
            for k,b in enumerate(B): o=nid+k*(6+nex); b.cam=q[o:o+6].copy(); b.e=q[o+6:o+6+nex].copy()
        t=[]
        for b in B: r=np.linalg.norm(proj(A0+np.tensordot(np.r_[cid,b.e],A,1),b.cam,c0,b.f,b.W,b.H)-b.lx,axis=1)/b.eye*100; b.w=1/np.sqrt(1+(r/3.)**2); t.append('%.2f/%.2f'%(np.median(r),np.percentile(r,90)))
        if verb: print('ronde',it,*t,'draai',[np.degrees(b.cam[:3]).round(0).tolist() for b in B] if it==keer-1 else '',flush=True)
        if it==keer-3:
            for i,j in par.items():
                k_=i if cid[i]<cid[j] else j; o_=j if k_==i else i; cid[o_]-=cid[k_]; hi[k_]=1e-9; cid[k_]=0
    Pi=P0+np.tensordot(cid,np.stack(F[:nid]),1); uit=[]
    for b in B: Pe=Pi+np.tensordot(b.e,np.stack(F[nid:]),1); uit.append(dict(id={n:round(float(v),3) for n,v in zip(NAMEN,cid) if v>.015},ex={n:round(float(v),3) for n,v in zip(ENAMEN,b.e) if v>.015},cam=b.cam,P=Pi,Pe=Pe,f=b.f,P0=P0,W=b.W,H=b.H,proj=(lambda X,cam,b=b:proj(X,cam,c0,b.f,b.W,b.H)),c0=c0))
    return uit
