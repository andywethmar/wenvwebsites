# Andy, third time: the shape of the photo itself, laugh and all. The hair stands off the head, so the outline of the skull lies inside the outline of the hair
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from fit_andy import *
from lus import lippenrand
import cv2
eye=np.linalg.norm(np.array(lm)[33][:2]-np.array(lm)[263][:2]); mm=eye/(95*np.cos(np.radians(13.6))); print('beeldpunten per mm',round(mm,2))
DIK={(84,330):3,(86,400):3,(668,300):6,(672,390):4,(640,205):7,(560,140):7,(370,104):7,(250,118):7,(160,190):6,(105,270):5}   # mm of hair
R2=[]; R3=[]
for (x,y,nx,ny,w) in R:
    k=[(a,b) for a,b in DIK if abs(K(a,b)[0]-x)<.01 and abs(K(a,b)[1]-y)<.01]; d=DIK[k[0]] if k else 0; l=np.hypot(nx,ny); R2.append((x-nx/l*d*mm,y-ny/l*d*mm,nx,ny,w)); R3+=[] if k else [R2[-1]]
if __name__=='__main__':
    F_=float(sys.argv[1]) if len(sys.argv)>1 else 3.6
    r=pas(lm,b,1600,1600,f=F_*1600,extra=ex,rand=R2,kopv=kopv,verb=0,lam=2.2,lame=.5,keer=9,maxi={'head/head-scale-vert-incr':.05,'head/head-scale-vert-decr':.03,'mouth/mouth-scale-horiz-incr':.34,'mouth/mouth-lowerlip-volume-incr':.15,'mouth/mouth-upperlip-volume-incr':.08,'mouth/mouth-upperlip-height-incr':.10,'mouth/mouth-lowerlip-height-incr':.10,'lr:cheek/cheek-volume-incr':.12,'head/head-fat-incr':.02,'forehead/forehead-temple-decr':.2,'neck/neck-scale-horiz-incr':.45,'head/head-round':.05,'lr:ears/ear-scale-decr':.5,'eyebrows/eyebrows-trans-up':.4})
    print({k:v for k,v in r['id'].items() if v>.3}); print({k:v for k,v in r['ex'].items() if v>.1}); print('draai',np.degrees(r['cam'][:3]).round(1)); r['W'],r['H']=1600,1600
    dP=bijwerk(r,lm,1600,1600,rand=R3,kopv=kopv,straal=.9)
    nk=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm','lowerarm','hand','finger','metacarpal','wrist','pelvis','upperleg','lowerleg','foot','toe','root'))]; hoofd_=1-np.clip(W[:,nk].sum(1)/np.maximum(W.sum(1),1e-9),0,1); dP*=(hoofd_**.5)[:,None]; gl=lambda a,b_,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b_-a),0,1)); tp=r['Pe'][np.unique(FV)][:,1].max(); dP*=(gl(-.65,-.05,r['Pe'][:,2])*gl(tp-.45,tp-.95,r['Pe'][:,1]))[:,None]; print('na masker grootste mm',np.linalg.norm(dP,axis=1).max()*100); r['Pe']=r['Pe']+dP; r['hoofd']=hoofd_; from rond import ei_; from persoon import normalen; tq=tris(FV,FU)[:,:,0]; yb=joint(r['P'],'eye.L____head')[1]+.25; bruin=np.unique(FV); dS=ei_(r['Pe'],kopv,normalen(r['Pe'],tq),.85,yb)-r['Pe']; r['Pe']=r['Pe']+dS; r['Pn']=r['P']; pickle.dump({k_:v for k_,v in r.items() if k_!='proj'},open('/tmp/gz/andy3_fit.pkl','wb'))
    from proj import toon; toon(r,r['Pe'],'/tmp/gz/b2.jpg')
    from grijs import grijs; t=tris(FV,FU)[:,:,0]; grijs([r['Pe']],'/tmp/gz/b2g.jpg',FV,t,views=None,H=520)
