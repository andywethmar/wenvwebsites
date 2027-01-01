import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
import pickle, cv2, numpy as np
from foto import foto
r=pickle.load(open('/tmp/gz/andy3_fit.pkl','rb')); img=cv2.imread('/tmp/gz/andyA.png')[...,::-1]; kl,vw,vis,p,n,px,uv=foto(r,img); np.savez('/tmp/gz/andy3_ruw.npz',kl=kl.astype('f4'),vw=vw.astype('f4'),vis=vis.astype('f4'),p=p.astype('f4'),n=n.astype('f4'),px=px.astype('f4'))
from persoon import *
K=KA['m']; o=srgb(kl).astype('f4'); H,W=o.shape[:2]; print(o.shape); w=np.clip(vw,0,1)*vis; o=o*(.35+.65*(w>.2))[...,None]
for nm,step,col in (('a',.25,(0,255,0)),('z',.25,(0,160,255)),('x',.25,(255,0,255))):
    m=cv2.resize(getattr(K,nm)[:575].astype('f4'),(W,H)); g=np.abs(((m/step+.5)%1)-.5)*step; gx=np.hypot(*np.gradient(m))+1e-6; l=(g/gx<1.0); o[l]=o[l]*.4+np.array(col)/255*.6
o=cv2.rotate((np.clip(o,0,1)*255).astype('u1'),cv2.ROTATE_90_CLOCKWISE); cv2.imwrite('/tmp/gz/b4.jpg',o[...,::-1],[1,90]); print(o.shape)
