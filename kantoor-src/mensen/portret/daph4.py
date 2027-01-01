# Daphne: one head from three photos (straight on with pursed lips; laughing, black and white; laughing, seen a little from below)
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
import fit, veel, json, pickle
from fit import *
from veel import *
from PIL import Image, ImageDraw
veel.ENAMEN=['expression/units/caucasian/'+e for e in('mouth-corner-puller','mouth-open','mouth-upward-retraction','mouth-parling','mouth-retraction','mouth-part-later','mouth-elevation','mouth-depression','mouth-pursing','mouth-protusion','eye-left-closure','eye-right-closure','eyebrows-left-down','eyebrows-right-down','eyebrows-left-up','eyebrows-right-up','eyebrows-left-extern-up','eyebrows-right-extern-up','eyebrows-left-inner-up','eyebrows-right-inner-up','nose-left-dilatation','nose-right-dilatation')]
NIET=('nose-scale-depth','nose-hump','nose-volume','nose-curve','nose-flaring','nose-base','nose-septum','head-square','head-rectangular','head-round','head-triangular','head-fat','head-age','eye-bag','ear-','cheek-inner','forehead-temple','forehead-nubian','philtrum','nose-nostrils-angle','chin-prominent','chin-prognathism','neck')
veel.NAMEN=[n for n in fit.NAMEN if not any(u in n for u in NIET)]
from daph_basis import b
P0=body(**b); BONES_=BONES
def ear(s):
    i,v=target(f'ears/{s}-ear-scale-incr'); nl=np.linalg.norm(v,axis=1); return i[nl>.52*nl.max()],i[nl>.1*nl.max()]
oor,alo=ear('l'); oorR,alr=ear('r'); hoog=lambda o:o[np.argsort(-P0[o][:,1])[:3]]; laag=lambda o:o[np.argsort(P0[o][:,1])[:3]]
body_=np.unique(FV); hk=P0[body_][:,1]; kopv=np.setdiff1d(body_[(hk>P0[oor][:,1].min()-1.0)],np.concatenate([alo,alr])); nk_=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm'))]; kopv=kopv[W[kopv][:,nk_].sum(1)/W[kopv].sum(1)<.30]
L=json.load(open('/tmp/gz/lmD.json')); LA,LB,LC=[np.array(L[f'd{n}.jpg']['lm']) for n in 'ABC']
pA=lambda x,y:(x*1632/820,y*1632/820); pB=lambda x,y:((x-739)*1750/820,y*1750/820); pC=lambda x,y:((x-1488)*1536/820,y*1536/820)
mm=lambda lm,yaw:np.linalg.norm(lm[33][:2]-lm[263][:2])/(95*np.cos(np.radians(yaw)))
def rnd(Q,p,m,sl=1.):  # points along an outline (in order, the head on the right-hand side of the walk when sl=1): x, y, mm of hair, weight
    X=np.array([q[:2] for q in Q],float); T=np.gradient(X,axis=0); N=np.stack([T[:,1],-T[:,0]],1)*sl; N/=np.linalg.norm(N,axis=1,keepdims=True); return [(p(x,y)[0]-nx*d*m,p(x,y)[1]-ny*d*m,nx,ny,w) for (x,y,d,w),(nx,ny) in zip(Q,N)]
# clockwise round the head, starting below the ear on the left of the picture
KA_=[(205,572,0,.8),(213,604,0,1.),(232,642,0,1.),(262,676,0,1.),(300,702,0,1.),(345,724,0,1.1),(395,738,0,1.1),(440,742,0,1.1),(482,734,0,1.1),(516,712,0,1.),(546,680,0,1.),(572,640,0,1.),(590,600,0,1.)]
SA_=[(168,385,3,.7),(174,312,5,.9),(190,240,6,1.),(228,166,7,1.),(300,112,7,1.),(350,92,7,1.),(405,84,7,1.),(480,93,7,1.),(540,134,6,1.),(580,190,5,1.),(600,250,4,1.),(611,305,3,.9)]
KB_=[(875,470,0,.9),(877,530,0,1.),(892,590,0,1.),(920,642,0,1.),(956,686,0,1.),(996,711,0,1.),(1040,719,0,1.)]
RA=rnd(KA_,pA,mm(LA,12),-1.)+rnd(SA_,pA,mm(LA,12),1.); RB=rnd(KB_,pB,mm(LB,5),-1.)
exA=[(hoog(oorR),*pA(150,404),.9,'y'),(laag(oorR),*pA(186,566),.9,'y'),(oorR[np.argsort(P0[oorR][:,0])[:3]],*pA(122,470),.9,'x')]; exB=[(hoog(oorR),*pB(886,255),.5,'y'),(oorR[np.argsort(P0[oorR][:,0])[:3]],*pB(836,330),.5,'x')]
from oogrand import ogen
_O=ogen(P0)
def oogex(lm,w=1.2):  # corners and the middle of both lids. In the picture the right eye is on the left
    uit=[]
    for s_,(u,i,bo,on) in (('r',(33,133,159,145)),('l',(263,362,386,374))):
        l=_O[s_]; p=P0[l]; o=np.argsort(-np.abs(p[:,0])); m=(np.abs(p[:,0]).max()+np.abs(p[:,0]).min())/2; nb=np.argsort(np.abs(np.abs(p[:,0])-m))[:6]; up=nb[np.argsort(-p[nb][:,1])[:2]]; dn=nb[np.argsort(p[nb][:,1])[:2]]
        for v,k,w_ in ((l[o[:1]],u,1.),(l[o[-1:]],i,1.),(l[up],bo,1.),(l[dn],on,1.)): uit.append((v,lm[k][0],lm[k][1],w*w_,'xy'))
    return uit
exA=exA+oogex(LA,2.); exB=exB+oogex(LB,1.6); exC=oogex(LC,1.)
if __name__=='__main__':
    LAM=float(sys.argv[1]) if len(sys.argv)>1 else 4.
    gA=dict(ov=1.,oog=1.8,lip=.7,wb=1.6,nz=1.8); gB=dict(ov=1.,oog=1.6,lip=1.3,wb=1.2,nz=1.8); gC=dict(ov=.6,oog=1.0,lip=1.0,wb=.9,nz=1.1,rest=.7)
    B=[Beeld(LA,1472,1632,5*1472,gA,exA,RA,1.,np.radians(-12)),Beeld(LB,1600,1750,5*1600,gB,exB,RB,.9,0.),Beeld(LC,1408,1536,4.5*1408,gC,exC,(),.6,0.)]
    B[1].cam[2]=np.radians(-20); B[2].cam[2]=np.radians(20)
    U_=veelpas(B,b,kopv,lam=LAM,lame=.6,keer=11,maxi={})
    print({k:v for k,v in U_[0]['id'].items() if v>.25})
    for u_ in U_: print({k.split('/')[-1]:v for k,v in u_['ex'].items() if v>.15})
    pickle.dump([{k_:v for k_,v in u_.items() if k_!='proj'} for u_ in U_],open('/tmp/gz/daph4_fit.pkl','wb'))
    S=[]
    for n,(f,u_) in enumerate(zip('ABC',U_)):
        im=Image.open(f'/tmp/gz/d{f}.jpg').convert('RGB'); pr=u_['proj'](u_['Pe'],u_['cam']); d=ImageDraw.Draw(im); R_=rotv(u_['cam'][:3]); hd=P0[oor][:,1].min()-1.2
        for q in FV:
            p=u_['Pe'][q]
            if p[:,1].min()<hd or (R_@np.cross(p[2]-p[0],p[3]-p[1]))[2]<=0: continue
            d.polygon([tuple(x) for x in pr[q]],outline=(0,255,160))
        for x,y,nx,ny,w in (RA if n==0 else RB if n==1 else []): d.ellipse([x-5,y-5,x+5,y+5],fill=(255,0,0)); d.line([x,y,x+nx*24,y+ny*24],fill=(255,0,0),width=3)
        S.append(im.resize((int(im.width*820/im.height),820)))
    o=Image.new('RGB',(sum(i.width for i in S),820)); x=0
    for i in S: o.paste(i,(x,0)); x+=i.width
    o.save('/tmp/gz/d/fit.jpg',quality=88); print(o.size)
    from grijs import grijs; t=tris(FV,FU)[:,:,0]; grijs([P0,U_[0]['P'],U_[0]['Pe'],U_[1]['Pe']],'/tmp/gz/d/g1.jpg',FV,t,H=460)
