# the head for the office: the shape the three photos have in common, her laugh (a little smaller than in the photo), both sides alike, and a row of teeth behind the lips
import sys,os; sys.path[:0]=['/tmp/gz','/tmp/mh/w']; os.environ['CORR']='/tmp/gz/corrf.npz'
import daph_ruw as DR
from daph_ruw import *
from daph_basis import b
from scipy.spatial import cKDTree
from lus import lippenrand
LACH_=float(os.environ.get('LACH','.80')); DICHT=float(os.environ.get('DICHT','.30')); TPS=float(os.environ.get('TPS','.85'))
U=[zij(r) for r in pickle.load(open('/tmp/gz/daph4_fit.pkl','rb'))]; Pid=U[0]['P']; E='expression/units/caucasian/'
# left and right: which vertex is the mirror of which
B0=BASE; kd=cKDTree(B0); _,sp=kd.query(B0*[-1,1,1]); spiegel=lambda d:(d+d[sp]*[-1,1,1])/2
ex={k:v for k,v in U[1]['ex'].items()}; zacht={'mouth-open':.45,'mouth-parling':.62,'mouth-depression':.45,'mouth-retraction':.72,'mouth-upward-retraction':.72,'mouth-corner-puller':1.12,'nose-left-dilatation':.2,'nose-right-dilatation':.2,'eye-left-closure':0,'eye-right-closure':0,'eyebrows-right-down':0,'eyebrows-left-down':0}
MODE=os.environ.get('MODE','lach'); d=np.zeros((NV,3))
if MODE=='dicht': ex={'mouth-corner-puller':.46/LACH_,'mouth-upward-retraction':.10/LACH_,'mouth-part-later':.05/LACH_}
for k,v in ex.items():
    n=k.split('/')[-1]; w=zacht.get(n,1.)*LACH_*v; i,t=target(k if '/' in k else E+k); d[i]+=t*w
for s_ in('left','right'): i,t=target(E+f'eye-{s_}-closure'); d[i]+=t*DICHT
for s_ in('left','right'):
    for n_,w in (('eyebrows-%s-up',.30),('eyebrows-%s-extern-up',.20)): i,t=target(E+n_%s_); d[i]+=t*w
d=spiegel(d)
# the folds of the laugh softer: the step is smoothed over the mesh, less at the lips and round the eyes
import scipy.sparse as ss
_e=np.concatenate([FV[:,[0,1]],FV[:,[1,2]],FV[:,[2,3]],FV[:,[3,0]]]); _e=_e[_e[:,0]!=_e[:,1]]; _A=ss.coo_matrix((np.ones(len(_e)),(_e[:,0],_e[:,1])),shape=(NV,NV)).tocsr(); _A=((_A+_A.T)>0).astype(float); _A=ss.diags(1/np.maximum(np.asarray(_A.sum(1)).ravel(),1))@_A
_l=Pid[lippenrand()[0]]; _dl,_=cKDTree(_l).query(Pid); _m=(gl(.06,.22,_dl)*np.any(np.abs(d)>1e-5,axis=1))[:,None]*.5
def strijk(d,n=14):
    for _ in range(n): d=d*(1-_m)+(_A@d)*_m
    return d
d=strijk(d,int(os.environ.get('GLAD','14')))
# what the landmarks still ask for: eyes, nose and jaw from the photo straight on; mouth and cheeks from the laugh
dd=[bij(r,lm,None)-r['Pe'] for r,lm in zip(U,(D4.LA,D4.LB,D4.LC))]; P=Pid; my=P[lippenrand()[0]].mean(0); mond=np.exp(-((P[:,0])/.42)**4-((P[:,1]-my[1]+.05)/.36)**4)[:,None]; wenk=gl(joint(P,'eye.L____head')[1]+.10,joint(P,'eye.L____head')[1]+.22,P[:,1])[:,None]
dA=dd[0]*(1-.55*wenk)+(dd[1]*.35+dd[2]*.2)*wenk; dL=dd[1]*.65+dd[2]*.35; D=dA*.65+dL*.35; D=D*(1-mond)+(dL*LACH_*mond if MODE!='dicht' else 0); D=spiegel(D); D[:,2]*=.5; print('bijgewerkt: grootste mm',round(np.linalg.norm(D,axis=1).max()*100,1))
# what the detector still sees too small or too large in the render, next to the photos (meet_d.py)
BIJ={'mouth/mouth-scale-horiz-incr':.16,'nose/nose-scale-horiz-incr':.16,'lr:eyes/eye-trans-in':.14,'lr:eyes/eye-scale-decr':.10}
if MODE=='dicht': BIJ={'mouth/mouth-upperlip-height-incr':.62,'mouth/mouth-upperlip-volume-incr':.55,'mouth/mouth-lowerlip-volume-incr':.35,'mouth/mouth-lowerlip-height-incr':.15,'mouth/mouth-scale-horiz-incr':.16,'nose/nose-scale-horiz-incr':.10,'lr:eyes/eye-trans-in':.14,'lr:eyes/eye-scale-decr':.10}
BIJ.update(json.loads(os.environ.get('BIJ','{}'))); e=np.zeros((NV,3))
for k,w in BIJ.items(): e+=veld(k)*w
Pn=Pid+d+D*TPS+spiegel(e)
# the upper lip fuller: its edge moves up and a little forward, the line between the lips stays
def lip(P,mm_=float(os.environ.get('LIP','1.3')),vol=float(os.environ.get('LIPV','.6')),onder=float(os.environ.get('LIPO','0.'))):
    l=lippenrand()[0]; L=P[l]; i0,i1=int(np.argmin(L[:,0])),int(np.argmax(L[:,0])); ring=np.roll(np.arange(len(l)),-i0); m=(i1-i0)%len(l); A_,B_=L[ring[:m+1]],L[np.r_[ring[m:],ring[:1]]]; A_,B_=(A_,B_) if A_[:,1].mean()>B_[:,1].mean() else (B_,A_); hw=(L[i1,0]-L[i0,0])/2; f=lambda K,x:np.interp(x,K[np.argsort(K[:,0]),0],K[np.argsort(K[:,0]),1]); x=P[:,0]; yi,yo=f(A_,x),f(B_,x); voor_=(P[:,2]>L[:,2].min()-.06)&(np.abs(x)<hw*1.02); rnd=np.clip(1-(np.abs(x)/hw)**2.6,0,1); Q=P.copy()
    h=.075*(.35+.65*rnd); u=(P[:,1]-yi)/h; phi=np.where(u<1,np.clip(u,0,1),np.clip(1-(u-1)/1.5,0,1)**1.5)*voor_*(u>0); Q[:,1]+=phi*rnd*mm_*.01; bol=np.exp(-((u-.55)/.42)**2)*voor_*(u>-.3); Q[:,2]+=bol*rnd*vol*.01
    h2=.085*(.35+.65*rnd); u2=(yo-P[:,1])/h2; phi=np.where(u2<1,np.clip(u2,0,1),np.clip(1-(u2-1)/1.5,0,1)**1.5)*voor_*(u2>0); Q[:,1]-=phi*rnd*onder*.01; return Q
if MODE!='dicht': Pn=lip(Pn)
# both lids: smooth again round the eye
pickle.dump(dict(Pn=Pn,Pid=Pid),open('/tmp/gz/daph_hoofd.pkl','wb'))
# ---- teeth: a sheet between the lips, a little behind them; the picture from the photo where she laughs
import cv2, json
from gezicht import lin,srgb,hx
lus,_=lippenrand()
def blad(L,nu=17,nv=6):
    i0=int(np.argmin(L[:,0])); i1=int(np.argmax(L[:,0])); ring=np.roll(np.arange(len(L)),-i0); m=(i1-i0)%len(L); A_,B_=L[ring[:m+1]],L[np.r_[ring[m:],ring[:1]]][::-1]
    if A_[:,1].mean()<B_[:,1].mean(): A_,B_=B_,A_
    def her(X,t): u=(X[:,0]-X[0,0])/(X[-1,0]-X[0,0]); o=np.argsort(u); return np.stack([np.interp(t,u[o],X[o,i]) for i in range(3)],1)
    t=np.linspace(0,1,nu); T,Bo=her(A_,t),her(B_,t); v=np.linspace(-.22,1.22,nv); PT=T[:,None]*(1-v[None,:,None])+Bo[:,None]*v[None,:,None]; zb=np.minimum(T[:,2],Bo[:,2]); zt=np.polyval(np.polyfit(T[:,0],zb,4),T[:,0]); PT[...,2]=(zt-float(os.environ.get('TAND','.034')))[:,None]-.012*(np.abs(v-.5)*2)[None]**2; return PT.reshape(-1,3),nu,nv
rB=U[1]; PB=bij(rB,D4.LB,None); XB,nu,nv=blad(PB[lus]); px=rB['proj'](XB,rB['cam']); img=cv2.imread('/tmp/gz/dB.jpg')[...,::-1]
# the picture follows the sheet itself (her head is tilted in the photo): the grid of points, stretched over the crop
CW,CH=252,124; gu,gv=np.meshgrid((np.arange(CW)+.5)/CW*(nu-1),(np.arange(CH)+.5)/CH*(nv-1)); q=px.reshape(nu,nv,2).astype('f4'); mx_=cv2.remap(q[...,0],gv.astype('f4'),gu.astype('f4'),cv2.INTER_LINEAR); my_=cv2.remap(q[...,1],gv.astype('f4'),gu.astype('f4'),cv2.INTER_LINEAR)
g=lin(img.astype('f8')/255)@[.2126,.7152,.0722]; cr=cv2.remap(cv2.GaussianBlur(g.astype('f4'),(0,0),1.2),mx_,my_,cv2.INTER_CUBIC); RW=pickle.load(open('/tmp/gz/daph_ruw.pkl','rb')); huidB=np.median((RW['B']['kl']@[.2126,.7152,.0722])[(RW['B']['vw']>.8)&(RW['B']['vis']>.9)]); print('tanden: licht tegen de huid',np.percentile(cr/huidB,[5,50,95]).round(2),'plaatje',round(float(np.ptp(px[:,0]))),round(float(np.ptp(px[:,1]))))
# the photo of the laugh is black and white and the teeth are sixty pixels wide in it: their number, widths and line are taken from it, drawn clean
def tanden(CW,CH,F=4):
    W4,H4=CW*F,CH*F; yy,xx=np.mgrid[0:H4,0:W4]; t=(xx+.5)/W4; v=(yy+.5)/H4*1.44-.22; mm=(t-.5)*48.; o=np.zeros((H4,W4,3)); o[:]=lin(np.array([70,30,26])/255.)*(.55+.45*np.exp(-((t-.5)/.42)**4))[...,None]; gr=[0,8.3,14.9,21.0,25.2]; rg=np.random.default_rng(3); K_=lin(np.array([241,234,222])/255.)
    for z in(-1,1):
        for i in range(4):
            m0,m1=gr[i],gr[i+1]; c=(m0+m1)/2; h=(m1-m0)/2-.14; u=(z*mm-c)/h; ond=[.90,.84,.90,.84][i]-.02*rg.random(); lb=np.abs(u); rond=np.clip((lb-.55)/.45,0,1)**2.4*[.10,.14,.20,.18][i]; punt=-.05*(1-lb)*(i==2); rand=ond-rond-punt; d=(rand-v)*10.; m=np.clip(d/.5+.5,0,1)*np.clip((1-lb)*h/.22+.3,0,1)
            li=(1-.20*np.clip(lb,0,1)**2.6)*(1-.10*np.exp(-((v+.02)/.10)**2))*(1-.10*np.exp(-((rand-v)/.06)**2))*[1.,.95,.84,.62][i]*(1+.02*np.sin(u*5+i)); kl=K_*li[...,None]*np.array([1.,1-.012*i,1-.035*i]); o=o*(1-m[...,None])+kl*m[...,None]
    hoek=np.clip((24.2-np.abs(mm))/3.2,0,1)**.8; o=o*(.25+.75*hoek)[...,None]; return cv2.resize(cv2.GaussianBlur(o.astype('f4'),(0,0),F*.55),(CW,CH),interpolation=cv2.INTER_AREA)
cr=tanden(CW,CH); cr8=(np.clip(srgb(cr*.86),0,1)*255+.5).astype('u1'); cv2.imwrite('/tmp/gz/d/tand.jpg',cv2.resize(cr8[...,::-1],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC))
XT,_,_=blad(Pn[lus]); uvT=np.stack([np.repeat(np.linspace(0,1,nu),nv),np.tile(np.linspace(0,1,nv),nu)],1); ix=[]
for i in range(nu-1):
    for j in range(nv-1): a_=i*nv+j; b_=a_+nv; ix+=[[a_,a_+1,b_],[b_,a_+1,b_+1]]
ix=np.array(ix); nn=np.cross(XT[ix[:,1]]-XT[ix[:,0]],XT[ix[:,2]]-XT[ix[:,0]])[:,2].mean(); ix=ix if nn>0 else ix[:,::-1]
bz={k:v for k,v in b.items() if k!='extra'}; DV=Pn-body(**b); print('verschil met de basis, grootste mm',round(np.abs(DV).max()*100,1)); np.savez_compressed('/tmp/mh/w/sophie-vorm.npz',d=np.round(DV/.0005).astype('<i2'),stap=.0005,basis=json.dumps(bz),**({} if MODE=='dicht' else dict(tp=XT.astype('f4'),tuv=uvT.astype('f4'),tix=ix.astype('i2'),tb=cr8)))
if __name__=='__main__':
    from grijs import grijs; t=tris(FV,FU)[:,:,0]; grijs([Pid,Pn],'/tmp/gz/d/g2.jpg',FV,t,H=520)
    print('mond open mm',round(np.ptp(Pn[lus][:,1])*100,1),'breed',round(np.ptp(Pn[lus][:,0])*100,1))
