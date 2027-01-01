import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from fit_andy import *; from veel import *; from andy3 import R2,R3
L2=json.load(open('/tmp/gz/lm2.json')); E,F_=L2['eE.jpg'],L2['eF.jpg']
kE=1290/914; kF=1380/938; xF=914   # read off the picture of both crops next to each other
pE=lambda x,y:(x*kE,y*kE); pF=lambda x,y:((x-xF)*kF,y*kF); mmE=np.linalg.norm(np.array(E['lm'])[33][:2]-np.array(E['lm'])[263][:2])/95.; mmF=mmE*(1470/1000)/(1410/1000)*.98
def rnd(L,p,mm): return [(p(x,y)[0]-nx/np.hypot(nx,ny)*d*mm,p(x,y)[1]-ny/np.hypot(nx,ny)*d*mm,nx,ny,w) for x,y,nx,ny,d,w in L]
RE=rnd([(420,107,0,-1,6,1.),(330,130,-.45,-1,6,.9),(265,180,-.8,-.9,5,.9),(215,250,-1,-.5,4,.9),(190,330,-1,-.15,3,1.),(186,395,-1,0,2.5,.9),(236,650,-1,.25,1,1.),(262,715,-1,.55,2,1.),(290,762,-.9,.7,3,1.),(330,812,-.7,.9,3.5,1.),(378,845,-.4,1,4,1.),(430,858,0,1,4,1.1),(490,850,.4,1,4,1.),(543,815,.7,.9,3.5,1.),(590,768,.9,.7,3,1.),(624,718,1,.5,2,1.),(645,655,1,.25,1,1.),(685,395,1,0,2.5,.9),(680,330,1,-.15,3,1.),(655,250,1,-.5,4,.9),(610,190,.8,-.9,5,.9),(550,137,.45,-1,6,.9)],pE,mmE)
RF=rnd([(1052,370,-1,.05,3.5,1.),(1060,290,-1,-.25,4,1.),(1090,220,-1,-.6,5,1.),(1140,165,-.8,-1,6,.9),(1200,130,-.5,-1,7,.9),(1280,108,-.1,-1,8,.9),(1370,118,.3,-1,9,.8),(1440,150,.6,-1,9,.8),(1530,262,1,-.4,0,1.),(1562,325,1,-.2,0,1.),(1548,800,1,.5,3,1.),(1502,845,.5,1,4,1.),(1450,857,0,1,4,1.),(1380,840,-.4,1,4,1.),(1310,797,-.6,1,3,.9),(1250,742,-.8,.9,2.5,.9)],pF,mmF)
exE=[(top,*pE(700,440),.5,'y'),(ond,*pE(655,612),.9,'y'),(uit,*pE(719,480),1.1,'x'),(uitR,*pE(160,480),1.1,'x')]; exF=[(oorR[np.argsort(-P0[oorR][:,1])[:3]],*pF(1090,467),.8,'y'),(oorR[np.argsort(P0[oorR][:,1])[:3]],*pF(1160,650),.8,'y')]
if __name__=='__main__':
    gA=dict(ov=1.,oog=2.,lip=1.3,wb=1.6,nz=1.8); gE=dict(ov=1.,oog=.8,lip=1.3,wb=.5,nz=1.8,rest=.9); gF=dict(ov=.5,oog=.35,lip=1.0,wb=.25,nz=1.3,rest=.6)
    B=[Beeld(lm,1600,1600,3.6*1600,gA,ex,R2,1.,np.radians(13)),Beeld(E['lm'],1290,1410,5.*1290,gE,exE,RE,.9,0.),Beeld(F_['lm'],1380,1470,5.*1380,gF,exF,RF,.7,np.radians(-38))]
    U_=veelpas(B,b,kopv,lam=1.5,lame=.5,keer=10,maxi={'head/head-scale-vert-decr':.12,'mouth/mouth-scale-horiz-incr':.34,'mouth/mouth-lowerlip-volume-incr':.15,'mouth/mouth-upperlip-volume-incr':.08,'mouth/mouth-upperlip-height-incr':.10,'mouth/mouth-lowerlip-height-incr':.10,'lr:cheek/cheek-volume-incr':.12,'head/head-fat-incr':.02,'neck/neck-scale-horiz-incr':.45,'neck/neck-scale-horiz-decr':.05,'eyebrows/eyebrows-trans-up':.4})
    print({k:v for k,v in U_[0]['id'].items() if v>.25}); 
    # the first photo gives the picture of the face: its own landmarks exactly, so lips and eyes fall where they belong; then a skull without corners
    r=dict(U_[0]); dP=bijwerk(r,lm,1600,1600,rand=R3,kopv=kopv,straal=.9)
    nk=[i for i,b_ in enumerate(BONES) if b_.startswith(('neck','spine','clavicle','shoulder','breast','upperarm','lowerarm','hand','finger','metacarpal','wrist','pelvis','upperleg','lowerleg','foot','toe','root'))]; hoofd_=1-np.clip(W[:,nk].sum(1)/np.maximum(W.sum(1),1e-9),0,1); gl=lambda a,b_,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b_-a),0,1)); tp=r['Pe'][np.unique(FV)][:,1].max(); dP*=(hoofd_**.5*gl(-.55,.10,r['Pe'][:,2])*gl(tp-.55,tp-1.05,r['Pe'][:,1]))[:,None]; print('bijgewerkt na masker, grootste mm',round(np.linalg.norm(dP,axis=1).max()*100,1))
    from rond import ei_; from persoon import normalen; tq=tris(FV,FU)[:,:,0]; yb=joint(r['P'],'eye.L____head')[1]+.25; r['Pe']=r['Pe']+dP; r['Pe']=ei_(r['Pe'],kopv,normalen(r['Pe'],tq),.5,yb); r['hoofd']=hoofd_; r['Pn']=r['P']; r['W'],r['H']=1600,1600; pickle.dump({k_:v for k_,v in r.items() if k_!='proj'},open('/tmp/gz/andy3_fit.pkl','wb'))
    from proj import toon; toon(r,r['Pe'],'/tmp/gz/b2.jpg')

    for u_ in U_: print({k.split('/')[-1]:v for k,v in u_['ex'].items() if v>.2})
    pickle.dump([{k_:v for k_,v in u_.items() if k_!='proj'} for u_ in U_],open('/tmp/gz/andy4_fit.pkl','wb'))
    from grijs import grijs; t=tris(FV,FU)[:,:,0]; grijs([U_[0]['Pe'],U_[1]['Pe']],'/tmp/gz/b8.jpg',FV,t,views=None,H=500)
    # the outline of the fitted head over the three photos
    S=[]
    for n,(f,u_) in enumerate(zip(('andyA.jpg','eE.jpg','eF.jpg'),U_)):
        im=Image.open('/tmp/gz/'+f).convert('RGB'); pr=u_['proj'](u_['Pe'],u_['cam']); d=ImageDraw.Draw(im); R_=rotv(u_['cam'][:3]); hd=P0[oor][:,1].min()-1.2
        for q in FV:
            p=u_['Pe'][q]
            if p[:,1].min()<hd or (R_@np.cross(p[2]-p[0],p[3]-p[1]))[2]<=0: continue
            d.polygon([tuple(x) for x in pr[q]],outline=(0,255,160))
        if n==0: im=im.crop((230,30,930,930))
        S.append(im.resize((int(im.width*820/im.height),820)))
    o=Image.new('RGB',(sum(i.width for i in S),820)); x=0
    for i in S: o.paste(i,(x,0)); x+=i.width
    o.save('/tmp/gz/b9.jpg',quality=88); print(o.size)
