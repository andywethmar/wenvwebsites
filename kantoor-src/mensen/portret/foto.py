# the face picture of a person from a photo: every pixel of the face tile looked up in the photo through the fitted head, light taken out, far side filled from the near side
import sys, pickle; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from gezicht import *
from fit import rotv
import trimesh
def tegelkaart(val,S,g='m'):  # values per vertex -> per pixel of the head part of the tile, S times as large
    fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; uq,ix=np.unique(FU[fl==hf].ravel(),return_index=True); vq=FV[fl==hf].ravel()[ix]
    y,x=np.mgrid[0:575*S,0:TW*S]; uv=hoofduv(np.stack([(x.ravel()+.5)/S,(y.ravel()+.5)/S],1)); a=LinearNDInterpolator(UV[uq],val[vq])(uv); n=np.isnan(a[:,0]); 
    if n.any(): a[n]=NearestNDInterpolator(UV[uq],val[vq])(uv[n])
    return a.reshape(575*S,TW*S,-1),uv.reshape(575*S,TW*S,2)
def foto(fit,img,S=3,sigma=.7):
    r=fit; H_,W_=img.shape[:2]; k=W_/r['W']; P=r['Pe']; C=np.load(__import__('os').environ.get('CORR','/tmp/gz/corr.npz')); ok=C['ok']&(C['sp']<.02); ii=np.where(ok)[0]; ii=ii[ii<468]; c0=(r['P0'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1).mean(0); R_=rotv(r['cam'][:3]); f=r['f']
    N=normalen(P,tris(FV,FU)[:,:,0]); M,uv=tegelkaart(np.concatenate([P,N],1),S); p,n=M[...,:3],M[...,3:]; n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    Y=((p-c0)@R_.T)*[1,-1,-1]+r['cam'][3:6]; px=np.stack([(f*Y[...,0]/Y[...,2]+r['W']/2)*k,(f*Y[...,1]/Y[...,2]+r['H']/2)*k],-1); ny=(n@R_.T)*[1,-1,-1]; vw=-(ny*Y).sum(-1)/np.linalg.norm(Y,axis=-1)   # how far it looks at the camera
    im=cv2.GaussianBlur(lin(img.astype('f8')/255).astype('f4'),(0,0),sigma); kl=cv2.remap(im,(px[...,0]-.5).astype('f4'),(px[...,1]-.5).astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); kl=np.clip(kl,1e-4,1)
    # hidden behind the nose or an ear?
    cam=c0+((-r['cam'][3:6])*[1,-1,-1])@R_; t=tris(FV,FU)[:,:,0]; hk=P[t][:,:,1].min(1)>P[:,1].max()-4.2; m=trimesh.Trimesh(P,t[hk],process=False); q=p[::4,::4].reshape(-1,3)+n[::4,::4].reshape(-1,3)*.04; d=cam-q; L=np.linalg.norm(d,axis=1,keepdims=True); hit=m.ray.intersects_any(q,d/L); vis=1-cv2.resize(cv2.dilate(hit.reshape(p[::4,::4].shape[:2]).astype('f4'),np.ones((3,3))),(kl.shape[1],kl.shape[0]),interpolation=cv2.INTER_LINEAR)
    return kl,vw,vis,p,n,px,uv
