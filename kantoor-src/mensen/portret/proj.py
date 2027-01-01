# the fitted head with the photo shot straight onto it, seen from other sides: shows how good the shape is
import sys,pickle; sys.path[:0]=['/tmp/gz','/tmp/mh/w','/tmp/mh/v']
from fit import *; from kijk import *; import cv2
from scipy.spatial import cKDTree
def kijkop(img,q):  # colour of a photo at places (x, y)
    n=len(q); k=int(np.ceil(n/8000)); z=np.zeros((k*8000,2),'f4'); z[:n]=q-.5; z=z.reshape(k,8000,2); return cv2.remap(img,z[...,0],z[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:n]
def toon(r,P,out,foto='/tmp/gz/andyA.png',extra=None,views=((13.6,2.8),(0,0),(-35,5),(50,5),(85,0),(13.6,-25))):
    C=np.load(__import__('os').environ.get('CORR','/tmp/gz/corr.npz')); ok=C['ok']&(C['sp']<.02); ii=np.where(ok)[0]; ii=ii[ii<468]; c0=(r['P0'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1).mean(0); R_=rotv(r['cam'][:3]); f=r['f']
    img=cv2.cvtColor(cv2.resize(cv2.imread(foto),(1600,1600),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype('f4')/255; T=tris(FV,FU)[:,:,0]; top=P[np.unique(T)][:,1].max(); hk=P[T][:,:,1].min(1)>top-3.6; T=T[hk]
    def px(X): Y=((X-c0)@R_.T)*[1,-1,-1]+r['cam'][3:6]; return np.stack([f*Y[:,0]/Y[:,2]+800,f*Y[:,1]/Y[:,2]+800],1)
    # finer, so the picture is sharp per point
    V=P.copy(); F=T
    for _ in range(3):
        e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(e,axis=0,return_inverse=True); i=i.ravel(); n=len(V); V=np.concatenate([V,(V[u[:,0]]+V[u[:,1]])/2]); m=i.reshape(3,-1)+n; F=np.concatenate([np.stack([F[:,0],m[0],m[2]],1),np.stack([m[0],F[:,1],m[1]],1),np.stack([m[2],m[1],F[:,2]],1),np.stack([m[0],m[1],m[2]],1)])
    q=px(V); col=kijkop(img,q); col=np.where(col<=.04045,col/12.92,((col+.055)/1.055)**2.4); parts=[deel(V/10,F,colr=col,basic=1)]
    if extra is not None: parts+=extra
    hc=np.array([0,top-1.15,.35])/10; VV=[]
    for y,p_ in views: y,p_=np.radians([y,p_]); VV.append(dict(cam=(hc+4.*np.array([np.sin(y)*np.cos(p_),np.sin(p_),np.cos(y)*np.cos(p_)])).tolist(),tgt=hc.tolist(),fov=5.4))
    return kijk(parts,VV,out,W=520,H=600,cols=3)
if __name__=='__main__':
    r=pickle.load(open('/tmp/gz/andy_fit.pkl','rb')); P=r['Pe']; print(toon(r,P,sys.argv[1]))
