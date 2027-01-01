# van de houding van MakeHuman (armen schuin) naar onze rusthouding (armen recht omlaag), op onze 13 botten
import numpy as np
from mhlib import *
ORDER=['body','hl','kl','hr','kr','sl','el','sr','er','hd']
def nrm(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def frame(y,z):  # matrix whose columns are x,y,z; y as given, z as near as possible
    y=nrm(y); z=np.asarray(z,float); z=nrm(z-y*(z@y)); return np.stack([np.cross(y,z),y,z],1)
def rot(ax,a):
    ax=nrm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
WN=W/W.sum(1,keepdims=True)
BI={b:i for i,b in enumerate(BONES)}
def groep(b):  # MakeHuman bone -> our bone (ours: l = -x = their right side)
    s='l' if b.endswith('.R') else 'r' if b.endswith('.L') else ''
    if b.startswith('upperleg'): return 'h'+s
    if b.startswith(('lowerleg','foot','toe')): return 'k'+s
    if b.startswith('upperarm'): return 's'+s
    if b.startswith(('lowerarm','wrist','metacarpal','finger')): return 'e'+s
    if b.startswith(('root','spine','pelvis','breast','clavicle','shoulder')): return 'body'
    if b=='neck01': return 'body'
    return 'hd'
HY,KY,AY=.95,.52,.082   # hip, knee, ankle above the floor in our rig
def retarget(P,flat=None,smal=.955):
    """P in dm -> dict with matrices per MakeHuman bone (3x4, dm -> m) and our joints"""
    grond=P[:13380,1].min(); J=lambda n: joint(P,n); g={}
    hip=(J('upperleg01.L____head')+J('upperleg01.R____head'))/2
    s=HY/(hip[1]-grond)                                                # the whole body at one scale: hips at HY
    Tr=lambda p: np.array([p[0],p[1]-grond,p[2]-hip[2]])*s
    M={}
    def sim(R,src,dst,sc=s,len_=None,ax=None):                         # rotate about src, scale, put at dst; len_: extra stretch along ax (in the new frame)
        A=R*sc
        if len_ is not None: a=nrm(ax); A=(np.eye(3)+(len_-1)*np.outer(a,a))@A
        return np.concatenate([A,(np.asarray(dst)-A@src)[:,None]],1)
    romp=np.concatenate([np.eye(3)*s,Tr(np.zeros(3))[:,None]],1)
    out={'s':s}
    for b in BONES: M[b]=romp
    for S,sx in (('L',1),('R',-1)):
        k='r' if sx>0 else 'l'
        hp,kn,an=J(f'upperleg01.{S}____head'),J(f'lowerleg01.{S}____head'),J(f'foot.{S}____head'); toe=J(f'toe2-1.{S}____head')
        H=Tr(hp); H[1]=HY; H[2]=0; K=np.array([H[0],KY,0.]); E=np.array([H[0],AY,0.]); fwd=toe-an; fwd[1]=0
        T=frame((0,1,0),(0,0,1)); Ru=T@frame(hp-kn,fwd).T; Rl=T@frame(kn-an,fwd).T; Rf=T@frame((0,1,0),fwd).T
        lu=(HY-KY)/(np.linalg.norm(hp-kn)*s); ll=(KY-AY)/(np.linalg.norm(kn-an)*s)
        Mu,Ml=sim(Ru,hp,H,s,lu,(0,1,0)),sim(Rl,kn,K,s,ll,(0,1,0)); fh=(an[1]-grond)*s; Mf=sim(Rf,an,E,s,AY/fh,(0,1,0))
        for b in BONES:
            if not b.endswith('.'+S): continue
            if b.startswith('upperleg'): M[b]=Mu
            elif b.startswith('lowerleg'): M[b]=Ml
            elif b.startswith(('foot','toe')): M[b]=Mf
        out['h'+k]=H; out['k'+k]=K
        sh,el,wr=J(f'upperarm01.{S}____head'),J(f'lowerarm01.{S}____head'),J(f'wrist.{S}____head'); U,F=nrm(el-sh),nrm(wr-el)
        cl=J(f'clavicle.{S}____head'); dz=-.055*sx; Rc=rot((0,0,1),dz); Mc=sim(Rc,cl,Tr(cl)+np.array([-.004*sx,0,0]))   # the shoulder girdle drops a little with the arm
        for b in (f'clavicle.{S}',f'shoulder01.{S}'): M[b]=Mc
        SH=Mc[:,:3]@sh+Mc[:,3]; SH[2]=max(-.03,min(.012,SH[2])); SH[0]*=smal; SH[1]-=.004; ua,fa=np.linalg.norm(el-sh)*s,np.linalg.norm(wr-el)*s; EL=SH+[0,-ua,0]; WR=EL+[0,-fa,0]
        Rua=T@frame(-U,F-U*(F@U)).T                                     # upper arm down, the forearm bends forward
        fb=Rua@F; bend=np.arctan2(fb[2],-fb[1]); Rfa=rot((1,0,0),bend)@Rua   # forearm in line: turn back about the elbow's hinge
        assert np.allclose(Rfa@F,[0,-1,0],atol=1e-6), (Rfa@F)
        ix,pk=J(f'finger2-1.{S}____head'),J(f'finger5-1.{S}____head'); v=Rfa@(ix-pk); tw=np.arctan2(v[0],v[2]); tw=tw-.18*sx                          # index finger to the front, a touch inwards
        kn_=(J(f'finger3-1.{S}____head')); hd_=rot((0,1,0),-tw)@Rfa@nrm(kn_-wr); 
        Rh=rot((0,1,0),-tw)@Rfa; recht=frame(-np.array([hd_[0],hd_[1],hd_[2]]),(0,0,1)); Rhd=(T@recht.T); hoek=.55; # the hand a bit straighter
        # clavicle and shoulder go down a little with the arm
        Mu=sim(Rua,sh,SH); 
        for b in BONES:
            if not b.endswith('.'+S): continue
            if b.startswith('upperarm'): M[b]=Mu
            elif b=='lowerarm01.'+S: M[b]=sim(rot((0,1,0),-tw*.28)@Rfa,el,EL)
            elif b=='lowerarm02.'+S: M[b]=sim(rot((0,1,0),-tw*.72)@Rfa,el,EL)
            elif b.startswith(('wrist','metacarpal','finger')): M[b]=sim(Rh,wr,WR)
        out['s'+k]=SH; out['e'+k]=EL; out['w'+k]=WR; out['tw'+k]=tw; out['bend'+k]=bend
    hd=(J('neck02____head')+J('neck03____head'))/2; out['hd']=Tr(hd); out['hdz']=out['hd'][2]; out['oog']=(Tr(J('eye.L____head'))+Tr(J('eye.R____head')))/2; out['M']=M; out['grond']=grond
    return out
def zet(P,w,R):  # linear blend of the matrices
    A=np.stack([R['M'][b] for b in BONES]); B=np.tensordot(w,A,1); return np.einsum('nij,nj->ni',B[:,:,:3],P)+B[:,:,3]
def buren(nv,F):  # who is next to whom (quads or triangles)
    import scipy.sparse as sp
    a=F.ravel(); b=np.roll(F,-1,1).ravel(); k=a!=b; a,b=a[k],b[k]; M=sp.coo_matrix((np.ones(2*len(a)),(np.r_[a,b],np.r_[b,a])),shape=(nv,nv)).tocsr(); M.data[:]=1.; d=np.asarray(M.sum(1)).ravel(); return sp.diags(1/np.maximum(d,1))@M,d>0
def glad(p,F,w,n=14,grens=.0055):  # cloth in the armpit gets crumpled when the arm comes down: what sticks out there is laid flat (only where body and arm pull together)
    M,ok=buren(len(p),F); q=p.copy(); o=onze(w); m=np.minimum(o[:,ORDER.index('body')],o[:,ORDER.index('sl')]+o[:,ORDER.index('sr')]); z=np.clip((m-.03)/.12,0,1); 
    for _ in range(2): z=np.maximum(z,M@z*.9)
    z=z*ok*np.clip((1.45-p[:,1])/.03,0,1)*np.clip((p[:,1]-1.02)/.05,0,1)
    for i in range(n): d=M@q-q; l=np.linalg.norm(d,axis=1); k=np.clip((l-grens*(.35 if i>n-5 else 1))/grens,0,1)*z; k=np.maximum(k,(M@k)*.7*z); q+=d*(k*.75)[:,None]
    return q
NECK=[BI['neck01'],BI['neck02'],BI['neck03']]
def onze(w):  # weights on our ten bones
    o=np.zeros((len(w),len(ORDER)))
    for b,i in BI.items(): o[:,ORDER.index(groep(b))]+=w[:,i]
    k=ORDER.index('hd'); b=ORDER.index('body'); n2=w[:,BI['neck02']]*.5; o[:,k]-=n2; o[:,b]+=n2
    return o/o.sum(1,keepdims=True)

def houding(p,w,R,pose):
    """our pose: dict bone -> (rx,ry,rz); same hierarchy as in the office"""
    PAR={'hl':'body','kl':'hl','hr':'body','kr':'hr','sl':'body','el':'sl','sr':'body','er':'sr','hd':'body'}
    OFF={k:(np.zeros(3) if k=='body' else np.asarray(R[k],float)) for k in ORDER}; G={}
    for k in ORDER:
        r=pose.get(k,(0,0,0)); Q=rot((1,0,0),r[0])@rot((0,1,0),r[1])@rot((0,0,1),r[2])
        if k=='body': le=r[0]; t=np.array([0,pose.get('bob',0)+HY*(1-np.cos(le)),-HY*np.sin(le)]); G[k]=(Q,t); continue
        A,t=G[PAR[k]]; G[k]=(A@Q,A@(OFF[k]-OFF[PAR[k]])+t)
    o=np.zeros_like(p)
    for i,k in enumerate(ORDER): A,t=G[k]; o+=w[:,i:i+1]*((p-OFF[k])@A.T+t)
    return o
TYP=dict(body=(.07,0,0),hl=(-1.57,0,0),hr=(-1.57,0,0),kl=(1.5,0,0),kr=(1.5,0,0),sl=(-.52,0,-.06),sr=(-.52,0,.06),el=(-1.02,0,0),er=(-1.02,0,0),hd=(.1,0,0))
LOOP=dict(body=(.04,0,0),hl=(.46,0,0),hr=(-.54,0,0),kl=(.1,0,0),kr=(.5,0,0),sl=(-.4,0,-.06),sr=(.4,0,.06),el=(-.3,0,0),er=(-.3,0,0))
HOOG=dict(sl=(-2.6,0,-.2),sr=(-1.5,0,.1),el=(-.4,0,0),er=(-1.2,0,0))
