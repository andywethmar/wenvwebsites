# Andy: shape (difference with a plain body) and face picture, from his own photo
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
import subprocess, json
from fit_andy import *
F_=float(sys.argv[1]) if len(sys.argv)>1 else 3.6; LA=float(sys.argv[2]) if len(sys.argv)>2 else 2.5
r=pas(lm,b,1600,1600,f=F_*1600,extra=ex,rand=R,kopv=kopv,verb=0,lam=LA,lame=.7,keer=9,maxi={'head/head-scale-vert-incr':.02,'head/head-scale-vert-decr':.02,'mouth/mouth-scale-horiz-incr':.34,'mouth/mouth-lowerlip-volume-incr':.10,'mouth/mouth-upperlip-volume-incr':.04,'mouth/mouth-upperlip-height-incr':.06,'mouth/mouth-lowerlip-height-incr':.04,'lr:cheek/cheek-volume-incr':.06,'head/head-fat-incr':.01,'forehead/forehead-temple-decr':.2,'neck/neck-scale-horiz-incr':.35,'head/head-round':.05,'lr:ears/ear-scale-decr':.5,'eyebrows/eyebrows-trans-up':.4}); print({k:v for k,v in r['id'].items() if v>.3}); r['W'],r['H']=1600,1600
# the picture belongs to the smiling shape of the photo, corrected to the landmarks; the shape of the office is the same face at rest
dP=bijwerk(r,lm,1600,1600,rand=R,kopv=kopv,straal=.9); 
hoofd_=np.zeros(NV); nk=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm','lowerarm','hand','finger','metacarpal','wrist','pelvis','upperleg','lowerleg','foot','toe','root'))]; hoofd_=1-np.clip(W[:,nk].sum(1)/np.maximum(W.sum(1),1e-9),0,1); dP*=(hoofd_**.5)[:,None]
mo=joint(r['P'],'oris05____tail'); dm=(r['P']-mo)/np.array([.42,.24,.5]); wm=np.exp(-(dm**2).sum(1)**2)[:,None]; r['Pe']=r['Pe']+dP; r['Pn']=r['P']+dP*(1-.95*wm);   # the corrections round the mouth belong to the laugh
pickle.dump({k_:v for k_,v in r.items() if k_!='proj'},open('/tmp/gz/andy_fit.pkl','wb'))

# the depth of the nose cannot be seen from the front: a little shorter than the fit says
for n_,v_ in {'nose/nose-scale-depth-decr':.22,'nose/nose-point-width-incr':.12,'mouth/mouth-upperlip-volume-decr':.30,'mouth/mouth-lowerlip-volume-decr':.22,**{f'expression/units/caucasian/eye-{s_}-{k_}':w_ for s_ in('left','right') for k_,w_ in(('closure',.05),('slit',.10))}}.items(): i_,d_=target(n_); r['Pn'][i_]+=d_*v_
# size against the body: as broad as the others, a touch slimmer
hp=P0[np.unique(FV)]; dr=np.array([0,7.0,-.1]); sc=np.array([.955*.965,.955,.955]); wh=np.clip((r['Pn'][:,1]-6.75)/.55,0,1); wh=(wh*wh*(3-2*wh)*(hoofd_>.02))[:,None]; r['Pn']=r['Pn']*(1-wh)+(dr+(r['Pn']-dr)*sc)*wh
D=r['Pn']-body(**b); print('verschil grootste (mm)',np.abs(D).max()*100); np.savez_compressed('/tmp/mh/w/andy-vorm.npz',d=np.round(D/.0005).astype('<i2'),stap=.0005,basis=json.dumps(b))
from foto import foto
import cv2
img=cv2.imread('/tmp/gz/andyA.png')[...,::-1]; kl,vw,vis,p,n,px,uv=foto(r,img); np.savez('/tmp/gz/andy_ruw.npz',kl=kl.astype('f4'),vw=vw.astype('f4'),vis=vis.astype('f4'),p=p.astype('f4'),n=n.astype('f4'))
