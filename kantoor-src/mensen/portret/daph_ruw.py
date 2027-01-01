# the three photos on the tile of the face: every pixel of the tile looked up in each photo
import sys,os; sys.path[:0]=['/tmp/gz','/tmp/mh/w']; os.environ['CORR']='/tmp/gz/corrf.npz'
import pickle, cv2, numpy as np
import daph4 as D4
from fit import *
from veel import proj
from foto import foto
U=pickle.load(open('/tmp/gz/daph4_fit.pkl','rb')); kopv=D4.kopv; uit={}
nk=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm','lowerarm','hand','finger','metacarpal','wrist','pelvis','upperleg','lowerleg','foot','toe','root'))]; hoofd_=1-np.clip(W[:,nk].sum(1)/np.maximum(W.sum(1),1e-9),0,1); gl=lambda a,b_,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b_-a),0,1))
def zij(r): r['proj']=lambda X,cam,r=r:proj(X,cam,r['c0'],r['f'],r['W'],r['H']); return r
def bij(r,lm,rand,sterk=1.):  # the landmarks of the photo exactly on those of the head; only the front of the face moves
    from scipy.interpolate import RBFInterpolator
    from scipy.spatial import cKDTree
    C=np.load(os.environ['CORR']); ii=np.where(C['ok']&(C['sp']<.02))[0]; ii=ii[ii<468]; X=(r['Pe'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1); R_=rotv(r['cam'][:3]); Y=((X-r['c0'])@R_.T)*[1,-1,-1]+r['cam'][3:6]; d2=(np.array(lm)[ii,:2]-r['proj'](X,r['cam']))*Y[:,2:3]/r['f']; d3=(np.c_[d2,np.zeros(len(d2))]*[1,-1,-1])@R_
    XX=[X]; DD=[d3]; 
    for v,x,y,we,wat in D4.oogex(np.array(lm)): p=r['Pe'][v].mean(0); y3=((p-r['c0'])@R_.T)*[1,-1,-1]+r['cam'][3:6]; e=(np.array([x,y])-r['proj'](p[None],r['cam'])[0])*y3[2]/r['f']; XX.append(p[None]); DD.append(((np.r_[e,0]*[1,-1,-1])@R_)[None])
    XX=np.concatenate(XX); DD=np.concatenate(DD); _,u=np.unique(np.round(XX,2),axis=0,return_index=True); f=RBFInterpolator(XX[u],DD[u],neighbors=60,smoothing=.02,kernel='thin_plate_spline',degree=1)
    P=r['Pe'].copy(); d,_=cKDTree(XX).query(P); w=np.clip(1-(d-.25)/.9,0,1); w=w*w*(3-2*w)*hoofd_**.5*gl(-.5,.15,P[:,2]); k=np.where(w>0)[0]; v=np.clip(f(P[k]),-.3,.3); P[k]+=v*w[k][:,None]*sterk; print('grootste stap mm',np.linalg.norm(v*w[k][:,None],axis=1).max().round(3)*100,'midden',np.median(np.linalg.norm(DD,axis=1)).round(3)*100); return P
if __name__=='__main__':
    for n,r,lm,rd in zip('ABC',U,(D4.LA,D4.LB,D4.LC),(D4.RA,D4.RB,[])):
        r=zij(r); r['Pe']=bij(r,lm,rd); img=cv2.imread(f'/tmp/gz/d{n}.jpg')[...,::-1]; kl,vw,vis,p,nn,px,uv=foto(r,img); uit[n]=dict(kl=kl.astype('f4'),vw=vw.astype('f4'),vis=vis.astype('f4')); uit[n]['Pe']=r['Pe']
        if n=='A': uit['p'],uit['n']=p.astype('f4'),nn.astype('f4')
    pickle.dump(uit,open('/tmp/gz/daph_ruw.pkl','wb'))
    from gezicht import srgb
    o=[]
    for n in 'ABC': w=np.clip(uit[n]['vw'],0,1)*uit[n]['vis']; i=srgb(uit[n]['kl'])*(.3+.7*(w>.2))[...,None]; o.append(cv2.rotate((np.clip(i,0,1)*255).astype('u1'),cv2.ROTATE_90_CLOCKWISE)[...,::-1])
    o=np.concatenate(o,0); cv2.imwrite('/tmp/gz/d/ruw.jpg',cv2.resize(o,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)); print(o.shape)
