from fit import *
import pickle
from PIL import Image, ImageDraw
lm=json.load(open('/tmp/gz/lm.json'))['andyA.jpg']['lm']; b=dict(female=0,muscle=.58,weight=.48,height=.5,prop=.7,age=.56)
P0=body(**b); i,v=target('ears/l-ear-scale-incr'); nl=np.linalg.norm(v,axis=1); oor=i[nl>.52*nl.max()]; alo=i[nl>.1*nl.max()]; i2,v2=target('ears/r-ear-scale-incr'); nr=np.linalg.norm(v2,axis=1); oorR=i2[nr>.52*nr.max()]; alr=i2[nr>.1*nr.max()]
K=lambda X,Y: (230+X/1.143,30+Y/1.111)   # read off the enlarged crop
top=oor[np.argsort(-P0[oor][:,1])[:3]]; ond=oor[np.argsort(P0[oor][:,1])[:3]]; uit=oor[np.argsort(-P0[oor][:,0])[:3]]; uitR=oorR[np.argsort(P0[oorR][:,0])[:3]]
body_=np.unique(FV); hk=P0[body_][:,1]; kopv=np.setdiff1d(body_[(hk>P0[oor][:,1].min()-1.0)],np.concatenate([alo,alr])); n_=P0[kopv]; nk=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm'))]; kopv=kopv[W[kopv][:,nk].sum(1)/W[kopv].sum(1)<.30]; print('hoofdpunten',len(kopv),'laagste',P0[kopv][:,1].min())
ex=[(top,*K(690,408),1.2,'y'),(ond,*K(652,650),1.2,'y'),(uit,*K(722,520),1.4,'x'),(uitR,*K(68,500),1.6,'x')]
# outline: point and outward direction
R=[(*K(84,330),-1,0,.8),(*K(86,400),-1,0,.8),(*K(99,500),-1,0,1.2),(*K(101,560),-1,0,1.2),(*K(108,620),-1,0,1.2),(*K(119,680),-1,.1,1.2),(*K(139,740),-1,.3,1.2),(*K(174,800),-1,.6,1.2),(*K(219,849),-.8,.8,1.2),(*K(268,886),-.5,1,1.2),(*K(325,908),-.15,1,1.2),(*K(395,908),.15,1,1.2),(*K(476,876),.5,1,1.0),(*K(668,300),1,-.1,1.),(*K(672,390),1,0,1.),(*K(640,205),1,-.6,.9),(*K(560,140),.6,-1,.9),(*K(370,104),0,-1,1.),(*K(250,118),-.3,-1,.8),(*K(160,190),-.9,-1,.8),(*K(105,270),-1,-.3,.8)]
if __name__=='__main__':
    best=None
    for fk in (2.4,3.6,5.0):
        r=pas(lm,b,1600,1600,f=fk*1600,extra=ex,rand=R,kopv=kopv,verb=0,lam=1.3,lame=.8,keer=9); pr=r['proj']; C=np.load('/tmp/gz/corr.npz'); ok=C['ok']&(C['sp']<.02); ii=np.where(ok)[0]; ii=ii[ii<468]; q=pr((r['Pe'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1),r['cam']); e=np.linalg.norm(q-np.array(lm)[ii,:2],axis=1)/np.linalg.norm(np.array(lm)[33][:2]-np.array(lm)[263][:2])*100; print('f',fk,'midden %.2f 90%% %.2f'%(np.median(e),np.percentile(e,90)),'draai',np.round(np.degrees(r['cam'][:3]),1),flush=True)
        if best is None or np.median(e)+.3*np.percentile(e,90)<best[0]: best=(np.median(e)+.3*np.percentile(e,90),r,fk)
    _,r,fk=best; print('gekozen',fk); print('identiteit',json.dumps(r['id'])); print('uitdrukking',json.dumps(r['ex']))
    pickle.dump({k_:v for k_,v in r.items() if k_!='proj'},open('/tmp/gz/andy_fit.pkl','wb'))
    im=Image.open('/tmp/gz/andyA.jpg').convert('RGB'); pr=r['proj'](r['Pe'],r['cam']); o=im.copy(); dr=ImageDraw.Draw(o); hd=P0[oor][:,1].min()-1.2; R_=rotv(r['cam'][:3])
    for q in FV:
        p=r['Pe'][q]
        if p[:,1].min()<hd: continue
        n=np.cross(p[2]-p[0],p[3]-p[1]); 
        if (R_@n)[2]<=0: continue
        dr.polygon([tuple(x) for x in pr[q]],outline=(0,255,160))
    for x,y,nx,ny,w in R: dr.ellipse([x-4,y-4,x+4,y+4],fill=(255,0,0))
    S=Image.new('RGB',(1600,1000)); c=(230,30,930,930); S.paste(im.crop(c).resize((800,1000)),(0,0)); S.paste(o.crop(c).resize((800,1000)),(800,0)); S.save('/tmp/gz/fit_andy.jpg',quality=90)
