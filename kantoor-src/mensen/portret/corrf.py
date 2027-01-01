# which point of the MakeHuman head belongs to which face landmark: render known heads from the front, look up the landmarks, shoot them back at the mesh
import sys, json, subprocess; sys.path[:0]=['/tmp/mh/v','/tmp/mh/w']
import numpy as np, trimesh
from zaal import zaal
BW=BH=900; VW=dict(kop=1,p=[0,.0,1.02],t=[0,.0,.0],fov=20); wie=[('mens','sophie'),('mens','lotte'),('mens','sanne'),('mens','noor'),('mens','iris'),('mens','eva'),('mens','fenna'),('mens','mila')]
if '--beeld' in sys.argv:
    for n,k in wie: zaal([dict(wie=k,**VW)],f'/tmp/gz/cf_{k}.jpg',W=BW,H=BH,cols=1,naam=n)
    subprocess.run(['python3','/tmp/gz/lm.py','/tmp/gz/clmf.json']+[f'cf_{k}.jpg' for _,k in wie],check=True)
from persoon import *
import persoon
L=json.load(open('/tmp/gz/clmf.json')); fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; Fh=tris(FV[fl==hf],FU[fl==hf]); uvs=[]
for n,k in wie:
    T={}; r=maak(k,(P if n=='mens' else SPAR)[k],0,T); rp=r['rp']; R=r['R']; hd=np.array(R['hd']); 
    for nm in('sluit',): pass
    lm=np.array(L[f'cf_{k}.jpg']['lm']); 
    if len(lm)==0: print(k,'geen gezicht'); continue
    sc=1.0; eye=np.array([0,hd[1]+.07,hd[2]])+np.array(VW['p']); tg=np.array([0,hd[1]+.07,hd[2]])+np.array(VW['t']); f=tg-eye; f/=np.linalg.norm(f); rt=np.cross(f,[0,1,0]); rt/=np.linalg.norm(rt); up=np.cross(rt,f); th=np.tan(np.radians(VW['fov'])/2)
    d=f[None]+((lm[:,0]/BW*2-1)*th)[:,None]*rt+((1-lm[:,1]/BH*2)*th)[:,None]*up; d/=np.linalg.norm(d,axis=1,keepdims=True)
    m=trimesh.Trimesh(rp,Fh[:,:,0],process=False); loc,ir,it=m.ray.intersects_location(np.repeat(eye[None],len(d),0),d,multiple_hits=False); uv=np.full((len(d),2),np.nan); bc=trimesh.triangles.points_to_barycentric(m.triangles[it],loc); uv[ir]=(UV[Fh[it][:,:,1]]*bc[...,None]).sum(1); uvs.append(uv); print(k,'geraakt',len(ir))
U_=np.array(uvs); md=np.nanmedian(U_,0); sp=np.nanmax(np.linalg.norm(U_-md,axis=2),0); print('spreiding',np.nanpercentile(sp,[10,50,90,99]))
# back to a place on the mesh: triangle and barycentric weights in the unwrapped head
T2=np.concatenate([UV[Fh[:,:,1]],np.zeros((len(Fh),3,1))],2); mt=trimesh.Trimesh(T2.reshape(-1,3),np.arange(len(T2)*3).reshape(-1,3),process=False); ok=~np.isnan(md[:,0]); cp,ds,ti=trimesh.proximity.closest_point(mt,np.c_[md[ok],np.zeros(ok.sum())]); bc=trimesh.triangles.points_to_barycentric(mt.triangles[ti],cp)
ix=np.zeros((len(md),3),int); wt=np.zeros((len(md),3)); ix[ok]=Fh[ti][:,:,0]; wt[ok]=bc; np.savez('/tmp/gz/corrf.npz',ix=ix,wt=wt,ok=ok,sp=sp,uv=md); print('ok',ok.sum())
