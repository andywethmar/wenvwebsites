# de bouwstenen: kledingstukken, haar, schoenen en lichaamsdelen, één keer per geslacht, met drie niveaus van detail
import sys; sys.path[:0]=['/tmp/mh/w']
import json, subprocess, pickle, os, numpy as np
from rig import *; from eil import eilanden
GEM={'m':dict(female=0,muscle=.5,weight=.5,height=.5,prop=.7,extra={'torso/torso-scale-horiz-decr':.18,'torso/torso-vshape-decr':.15}),'f':dict(female=1,muscle=.48,weight=.45,height=.5,prop=.75,cup=.45)}
SMAL={'m':.955,'f':.935}
# slots: which colour of the person a point gets
SLOT={n:i for i,n in enumerate(['huid','gezicht','top','binnen','broek','riem','schoen','zool','haar','oog','wit','zwem','knoop','mond','accent','extra'])}
# finish: 0 cloth, 1 skin, 2 hair, 3 leather and plastic, 4 eye, 5 metal
SO={'stof':0,'huid':1,'haar':2,'leer':3,'oog':4,'metaal':5}
# tiles in the cloth atlas (2048 x 2048, light + folds): name -> x, y, size in pixels (from the top left)
TEG={'hemd':(0,0,1024),'jasje':(1024,0,512),'topv':(1536,0,512),'blouse':(1024,512,512),'trui':(1536,512,512),'vest':(0,1024,512),'blazer':(512,1024,512),'jas5':(1024,1024,512),'huid':(1536,1024,512),'schoen':(0,1536,256),'sneaker':(256,1536,256),'effen':(0,1792,256),'brei':(256,1792,256),'tee':(512,1536,512),'jurk':(1024,1536,512),'over':(1536,1536,512)}
def teg(uv,n,S=2048): x,y,s=TEG[n]; q=np.clip(uv,0.,1.); return np.stack([(x+q[:,0]*s)/S,1-(y+(1-q[:,1])*s)/S],1)
# hair atlas: twelve tiles of 512 in a sheet of 2048 x 1536 (light); the same sheet below it holds the holes
HT=['short04','culturalibre_hair_02','short02','elvs_french_braid_variation','ponytail01','long01','rehmanpolanski_hair_bun_brown','elvs_reverse_french_braid_bun','afro01','toigo_blunt_bob_with_bangs','toigo_curled_under_bob','short01']
HS=1744; CEL=204 # height of a sheet; below the twelve tiles a row of ten cells for beards and shaved heads
def hteg(uv,i): x,y=(i%4)*512,(i//4)*512; q=np.clip(uv,0,1); return np.stack([(x+1+q[:,0]*510)/2048,1-(y+1+(1-q[:,1])*510)/HS],1)
# head: the island of the head in the skin texture, with the scalp and the back squeezed; (x, y) in a tile of 341 x 640, head on 0..575, chest below it
def krom(t,ks):  # piecewise linear: ks = [(t, out)]
    return np.interp(t,[k[0] for k in ks],[k[1] for k in ks])
UA,UB,UC=.636,.78,.998; VM,VD,VE=.4835,.15,.345; kU=341/((UB-UA)*.45+(UC-UB)); kV=575/((VD+(VE-VD)*.45)*2)
def hoofdxy(uv): u=krom(uv[:,0],[(UA,0),(UB,(UB-UA)*.45*kU),(UC,341)]); d=uv[:,1]-VM; v=np.sign(d)*krom(np.abs(d),[(0,0),(VD,VD*kV),(VE,287.5)]); return np.stack([u,287.5-v],1)
def hoofduv(xy): u=krom(xy[:,0],[(0,UA),((UB-UA)*.45*kU,UB),(341,UC)]); d=287.5-xy[:,1]; v=np.sign(d)*krom(np.abs(d),[(0,0),(VD*kV,VD),(287.5,VE)]); return np.stack([u,VM+v],1)
def borstxy(p,voor): x=np.clip((p[:,0]+.17)/.34,0,1); y=np.clip((1.53-p[:,1])/.27,0,1); return np.stack([2+x*164+(0 if voor else 171),578+y*60],1)

def delen(x,keuze,tegel,so=0):  # proxy -> list of (v, uv, slot) triangles; keuze: {slot: [islands]}
    fl=eilanden(x.fu,len(x.uv)); T=[]
    for s,isl in keuze.items(): q=np.isin(fl,isl); t=tris(x.fv[q],x.fu[q]); T.append(np.concatenate([t,np.full(t.shape[:2]+(1,),SLOT[s])],2))
    t=np.concatenate(T)
    return t
KRAAG={}; ZOOM={}
def zoom(p,g): q=p.copy(); v,h=ZOOM[g]; q[v,1]=h; return q  # the lower edge of the shorts at one height
STUK={ # name -> (proxy, {slot: islands}, tile, genders, triangles per level)
 'hemd':('outfit_male_casualsuit01',{'top':[1,3,4,5]},'hemd','m',(3000,1000,380)), 'broek':('outfit_male_casualsuit01',{'broek':[0,2]},'hemd','m',(2300,760,280)),
 'jasje':('outfit_male_elegantsuit01',{'top':[0,1,2,5,7,8,9,10],'binnen':[11,12,13,14]},'jasje','m',(3000,1000,380)), 'hemdv':('outfit_male_casualsuit05',{'binnen':[9,10,11,14]},'jas5','m',(330,160,60)),
 'hemdkraag':('outfit_male_casualsuit05',{'binnen':[11,14]},'jas5','mf',(160,90,50)),
 'trui':('outfit_male_casualsuit02',{'top':[2,3,4,5]},'trui','mf',(1700,760,300)), 'tee':('outfit_male_casualsuit06',{'top':[0,1,4,5]},'tee','m',(1700,650,260)),
 'vest':('outfit_toigo_suit_with_dinner_jacket',{'top':[3,4,5,6,8,9],'accent':[12,13,38],'binnen':[2,16,58]},'vest','mf',(2500,950,360)),
 'topv':('outfit_female_casualsuit01',{'top':[0,1,4,5]},'topv','f',(1700,680,270)), 'broekv':('outfit_female_casualsuit01',{'broek':[2,3]},'topv','f',(1600,620,240)),
 'blouse':('outfit_female_elegantsuit01',{'top':[0,2,3,4,5,6,7,8,9]},'blouse','f',(1900,760,290)), 'blazer':('outfit_toigo_female_suit',{'top':[1,2,3,4,5,8,9,12],'binnen':[13]},'blazer','f',(2900,1000,370)),
 'jurk':('outfit_toigo_halter_dress_midi',{'top':[0,1,2]},'jurk','f',(2200,800,300)),
 'schoen':('shoes_shoes01',{'schoen':[0,1],'zool':[4,5]},'schoen','mf',(1100,380,130)), 'sneaker':('shoes_shoes05',{'schoen':[0,1,6,7],'zool':[4,5]},'sneaker','mf',(1000,360,130)) }
HK={'short04':(1500,800,420),'culturalibre_hair_02':(2600,1200,520),'short02':(2200,1100,500),'elvs_french_braid_variation':(3200,1400,600),'ponytail01':(2800,1200,520),'long01':(2600,1100,500),'rehmanpolanski_hair_bun_brown':(2200,1000,480),'elvs_reverse_french_braid_bun':(3600,1500,620),'afro01':(1900,900,420),'toigo_blunt_bob_with_bangs':(2400,1100,500),'toigo_curled_under_bob':(1900,900,420),'short01':(2800,1300,560)}

def straal(p,t):
    import trimesh; m=trimesh.Trimesh(p,t,process=False); return m,trimesh.ray.ray_pyembree.RayMeshIntersector(m)
def bedekt(pi,ti,po,to,ver=.14):  # which triangles of an inner garment nobody sees: looked at from the front, from the side and from above there is always cloth of the outer one before it
    m,r=straal(po,to); a,b,c=pi[ti[:,0]],pi[ti[:,1]],pi[ti[:,2]]; n=np.cross(b-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); D=[n]+[n+np.array(v) for v in((.7,0,0),(-.7,0,0),(0,.7,0),(0,-.5,0),(0,0,.9))]; al=np.ones(len(ti),bool)
    for w in((1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8)):
        o=a*w[0]+b*w[1]+c*w[2]
        for d in D:
            d=d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9); l,ir,_=r.intersects_location(o+n*.0008,d,multiple_hits=False); h=np.zeros(len(o),bool); h[ir]=np.linalg.norm(l-(o+n*.0008)[ir],axis=1)<ver; al&=h
    return al
def onderjas(ps,tk,pj,tj,pb,tb,hd):  # a shirt under a jacket: close to the skin, the collar inside the collar of the jacket, nothing in front of the cloth of the jacket. tk: points of the collar
    import trimesh; q=ps.copy(); mb=trimesh.Trimesh(pb,tb,process=False); rom=~tk; cp,ds,ti=trimesh.proximity.closest_point(mb,q[rom]); n=mb.face_normals[ti]; q[rom]=cp+n*.0045
    mj,rj=straal(pj,tj); c=np.array([0,0,hd[2]-.012])
    # round the neck: the collar stays within the inside of the collar of the jacket; in front within the opening between the lapels
    jk=pj[(pj[:,1]>hd[1]-.115)&(np.abs(pj[:,0])<.12)]; aj=np.arctan2(jk[:,0],jk[:,2]-c[2]); rj_=np.hypot(jk[:,0],jk[:,2]-c[2]); k=np.where(tk)[0]; a=np.arctan2(q[k,0],q[k,2]-c[2]); r=np.hypot(q[k,0],q[k,2]-c[2])
    ys=np.linspace(hd[1]-.20,hd[1]+.02,45); xs=np.linspace(0,.16,161); rand={}
    for s in(-1,1):
        o=np.array([[s*x,y,1.] for y in ys for x in xs]); l,ir,_=rj.intersects_location(o,np.tile([0,0,-1.],(len(o),1)),multiple_hits=False); h=np.zeros(len(o),bool); h[ir]=l[:,2]>c[2]+.015; h=h.reshape(len(ys),-1); e=np.where(h.any(1),xs[h.argmax(1)],.16); rand[s]=np.minimum.reduce([np.roll(e,1),e,np.roll(e,-1)])
    for i,(ai,ri) in enumerate(zip(a,r)):
        d=np.abs(np.angle(np.exp(1j*(aj-ai)))); m=(d<.22)&(jk[:,1]>q[k[i],1]-.02)
        if m.any() and abs(ai)>1.1: f=min(1.,max(.045,rj_[m].min()-.0075)/ri); q[k[i],0]*=f; q[k[i],2]=c[2]+(q[k[i],2]-c[2])*f
        elif abs(ai)<=1.1: s=1 if q[k[i],0]>0 else -1; g=max(.02,np.interp(q[k[i],1],ys,rand[s])-.005); q[k[i],0]=s*min(abs(q[k[i],0]),g)
    for _ in range(2):  # seen from the front: behind the cloth
        l,ir,_t=rj.intersects_location(q+np.array([0,0,1.]),np.tile([0,0,-1.],(len(q),1)),multiple_hits=False); z=np.full(len(q),-9.); z[ir]=l[:,2]; v=(z>-5)&(q[:,2]>z-.007)&(q[:,2]-z<.06)&(q[:,2]>hd[2]-.01); q[v,2]=z[v]-.007
    return q
def gewichten(w,n=4):  # four bones per point, sum 255
    i=np.argsort(-w,1)[:,:n]; v=np.take_along_axis(w,i,1); v/=v.sum(1,keepdims=True); q=np.floor(v*255+.5).astype(int); q[:,0]+=255-q.sum(1); i=np.where(q>0,i,0); return i.astype('u1'),q.astype('u1')
def normalen(p,tv):  # per welded point, area weighted
    a,b,c=p[tv[:,0]],p[tv[:,1]],p[tv[:,2]]; n=np.cross(b-a,c-a); o=np.zeros_like(p); 
    for k in range(3): np.add.at(o,tv[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def minder(jobs,tmp='/tmp/mh/m/werk'):
    B=b''; J=[]
    for j in jobs:
        d={'naam':j['naam'],'nv':len(j['pos']),'na':j['att'].shape[1],'ni':j['idx'].size,'targets':[int(t) for t in j['targets']],'w':j['w'],'err':j.get('err',1.),'flags':j.get('flags',['LockBorder']),'chain':True}
        for k,a in (('pos',j['pos'].astype('<f4')),('att',j['att'].astype('<f4')),('lock',j['lock'].astype('<u4')),('idx',j['idx'].astype('<u4'))): d[k]=len(B); B+=a.tobytes()
        J.append(d)
    json.dump(J,open(tmp+'.json','w')); open(tmp+'.bin','wb').write(B); subprocess.run(['node','simpel.mjs',tmp],cwd='/tmp/mh/m',check=True); return {o['n']:[np.array(l).reshape(-1,3) for l in o['lods']] for o in json.load(open(tmp+'.out.json'))}

def bouw():
    U={}; jobs=[]; BD={}; 
    for g,pr in GEM.items(): P=body(**pr); R=retarget(P,smal=SMAL[g]); BD[g]=(P,R,zet(P,WN,R))
    def unit(naam,g,tri,pos,uvA,wgt,so,tg,nrmW=.45,uvW=.6,**k):  # tri: (T,3,3) v, uv, slot
        key=tri.reshape(-1,3); u,inv=np.unique(key,axis=0,return_inverse=True); ix=inv.reshape(-1,3); n=normalen(pos,tri[:,:,0]); 
        U[naam+'_'+g]=dict(v=u[:,0],uv=uvA(u),slot=u[:,2],so=np.full(len(u),so) if np.isscalar(so) else so(u),pos=pos[u[:,0]],nor=n[u[:,0]],w=wgt[u[:,0]],g=g,**{q:k[q] for q in k if q in('bron','haar')})
        jobs.append(dict(naam=naam+'_'+g,pos=pos[u[:,0]],att=np.concatenate([n[u[:,0]],U[naam+'_'+g]['uv']*k.get('uvs',4.)],1),w=[nrmW]*3+[uvW]*2,lock=np.zeros(len(u)),idx=ix,targets=tg,flags=k.get('flags',['LockBorder']),err=k.get('err',1.)))
    for nm,(f,ke,tl,gs,tg) in STUK.items():
        x=Proxy(f); w=x.skin(); w/=w.sum(1,keepdims=True); t=delen(x,ke,tl)
        for g in gs:
            P,R,_=BD[g]; p=glad(zet(x.fit(P),w,R),x.fv,w); t=delen(x,ke,tl)
            if nm in('hemdv','hemdkraag'):  # only what is seen stays: under Andy's jacket, under a sweater
                from mensen import P as WIE; q_=dict(GEM[g]); e_=dict(q_.pop('extra',{}))
                if nm=='hemdv': e_.update(WIE['andy']['ex']); q_.update(WIE['andy']['bod']); P2=body(**q_,extra=e_)
                if nm=='hemdv' and WIE['andy'].get('eigen') and g=='m': z_=np.load('/tmp/mh/w/andy-vorm.npz'); P2=body(**{**json.loads(str(z_['basis'])),'prop':q_.get('prop',.7)},extra=dict(GEM[g]).get('extra',{}))+z_['d'].astype('f8')*float(z_['stap'])
                if nm=='hemdv': R2=retarget(P2,smal=SMAL[g]); bu='jasje'
                else: P2,R2,bu=P,R,'trui'
                xo=Proxy(STUK[bu][0]); wo=xo.skin(); wo/=wo.sum(1,keepdims=True); po=glad(zet(xo.fit(P2),wo,R2),xo.fv,wo); to=delen(xo,STUK[bu][1],STUK[bu][2])[:,:,0]; pi=glad(zet(x.fit(P2),w,R2),x.fv,w); ti=t[:,:,0]
                if nm=='hemdv': fl_=eilanden(x.fu,len(x.uv)); tk=np.zeros(len(pi),bool); tk[np.unique(x.fv[np.isin(fl_,[11,14])])]=1; KRAAG[g]=tk; pi=onderjas(pi,tk,po,to,zet(P2,WN,R2),tris(FV,FU)[:,:,0],R2['hd'])
                h=bedekt(pi,ti,po,to)
                if nm=='hemdv': h|=(~tk[ti].any(1))&(np.abs(pi[ti].mean(1)[:,0])>.088)
                if nm=='hemdv': h|=tk[ti].all(1)&(pi[ti].mean(1)[:,2]<R2['hd'][2]-.004)
                if nm=='hemdkraag': fl_=eilanden(x.fu,len(x.uv)); bd=np.zeros(len(pi),bool); bd[np.unique(x.fv[fl_==14])]=1; cz=pi[ti].mean(1); h|=bd[ti].all(1)&(cz[:,2]>R2['hd'][2]+.035)
                nb=np.zeros(len(pi),bool); nb[ti[~h].ravel()]=1; h&=(~nb[ti].any(1))|(nm=='hemdkraag')|(tk[ti].all(1)&(pi[ti].mean(1)[:,2]<R2['hd'][2]-.004) |((~tk[ti].any(1))&(np.abs(pi[ti].mean(1)[:,0])>.088)) if nm=='hemdv' else False); print(nm,g,'van',len(t),'blijft',int((~h).sum())); t=t[~h]
            ow_=onze(w)
            if nm=='jurk': a_=[ORDER.index(k) for k in('sl','el','sr','er')]; ow_[:,ORDER.index('body')]+=ow_[:,a_].sum(1); ow_[:,a_]=0   # a dress without sleeves does not follow the arms
            unit(nm,g,t,p,lambda u,x=x,tl=tl:teg(x.uv[u[:,1]],tl),ow_,(lambda u:np.where(np.isin(u[:,2],[SLOT['schoen'],SLOT['zool'],SLOT['knoop']]),3,0)),tg,bron=f)
    for i,h in enumerate(HT):
        x=Proxy('hair_'+h); w=x.skin(); w/=w.sum(1,keepdims=True); t=tris(x.fv,x.fu); t=np.concatenate([t,np.full(t.shape[:2]+(1,),SLOT['haar'])],2); o=np.zeros((len(w),10)); 
        for g in 'mf': P,R,_=BD[g]; p=zet(x.fit(P),w,R); ow=onze(w); unit('haar_'+h,g,t,p,lambda u,x=x,i=(9 if i==10 else i):hteg(x.uv[u[:,1]],i),ow,2,HK[h],bron='hair_'+h,haar=1,flags=[],nrmW=.25,uvW=1.)
    # the body
    fl=eilanden(FU,len(UV)) ; isl={}
    for i in range(9): q=fl==i; isl[i]=(UV[FU[q]].reshape(-1,2).min(0),q.sum())
    hoofd=[i for i in isl if isl[i][0][0]>.63 and isl[i][1]>3000][0]; romp=[i for i in isl if isl[i][1]>3500][0]; hand=[i for i in isl if isl[i][1]==1598]; voet=[i for i in isl if isl[i][1]==1072]; mond=[i for i in isl if isl[i][1]==398][0]; kas=[i for i in isl if isl[i][1]==293]
    for g in 'mf':
        P,R,p=BD[g]; c=p[FV].mean(1); ow=onze(WN); n=normalen(p,tris(FV,FU)[:,:,0]); cn=n[FV].mean(1)
        bv=fl==romp; kraag=bv&(np.abs(c[:,0])<.155)&(c[:,1]>1.30)&((c[:,1]>1.415)|((np.abs(c[:,0])<.10)&(c[:,2]>.05)))
        arm=bv&~kraag&((ow[FV][:,:,[ORDER.index(k) for k in('sl','el','sr','er')]].sum(2)).mean(1)>.5)
        been=bv&~kraag&(c[:,1]<.90)&~arm; buik=bv&~kraag&~arm&~been
        def tr(q,s): t=tris(FV[q],FU[q]); return np.concatenate([t,np.full(t.shape[:2]+(1,),SLOT[s])],2)
        voor=cn[:,2]>-.05
        tk=tr(fl==hoofd,'gezicht'); tb=tr(kraag&voor,'gezicht'); tb2=tr(kraag&~voor,'gezicht'); tb[:,:,2]=100; tb2[:,:,2]=101
        t=np.concatenate([tk,tb,tb2]); 
        def kopuv(u,p=p):
            r=np.zeros((len(u),2)); a=u[:,2]==SLOT['gezicht']; r[a]=hoofdxy(UV[u[a,1]]); b=u[:,2]==100; r[b]=borstxy(p[u[b,0]],True); b=u[:,2]==101; r[b]=borstxy(p[u[b,0]],False); return np.stack([r[:,0]/2048,1-r[:,1]/2048],1)
        unit('kop',g,t,p,kopuv,ow,1,(3700,1400,480),uvs=6.,nrmW=.6); U['kop_'+g]['slot'][:]=SLOT['gezicht']
        huiduv=lambda u:teg(UV[u[:,1]],'huid')
        unit('mond',g,tr(fl==mond,'mond'),p,huiduv,ow,1,(150,40,1)); unit('hand',g,tr(np.isin(fl,hand),'huid'),p,huiduv,ow,1,(1800,560,170)); unit('arm',g,tr(arm,'huid'),p,huiduv,ow,1,(1000,380,140)); unit('voet',g,tr(np.isin(fl,voet),'huid'),p,huiduv,ow,1,(1000,300,90))
        tz=tr(buik,'huid'); tp=tr(been,'huid')
        unit('romp',g,tz,p,huiduv,ow,1,(1500,560,210)); unit('been',g,tp,p,huiduv,ow,1,(1100,420,160))
    # shorts: the trousers, cut off above the knee, with a straight edge
    for g,f,isl,tl,hg in (('m','outfit_male_casualsuit01',[0,2],'hemd',.615),('f','outfit_female_casualsuit01',[2,3],'topv',.68)):
        x=Proxy(f); w=x.skin(); w/=w.sum(1,keepdims=True); P,R,_=BD[g]; p=glad(zet(x.fit(P),w,R),x.fv,w); t=delen(x,{'zwem':isl},tl); t=t[p[t[:,:,0]][:,:,1].min(1)>hg-.012]; tv=t[:,:,0]; e=np.sort(np.concatenate([tv[:,[0,1]],tv[:,[1,2]],tv[:,[2,0]]]),1); ue,ct=np.unique(e,axis=0,return_counts=True); rv=np.unique(ue[ct==1]); ZOOM[g]=(rv[p[rv,1]<hg+.075],hg); p=zoom(p,g); unit('zwembroek',g,t,p,lambda u,x=x,tl=tl:teg(x.uv[u[:,1]],tl),onze(w),0,(1300,480,180),bron=f)
    L=minder(jobs)
    for k,u in U.items():  # keep only the points that the finest level uses
        l=L[k]; use=np.unique(l[0]); m=-np.ones(len(u['v']),int); m[use]=np.arange(len(use)); 
        for q in ('v','uv','slot','so','pos','nor','w'): u[q]=u[q][use]
        u['lod']=[m[x] for x in l]; assert all((x>=0).all() for x in u['lod']); u['wi'],u['ww']=gewichten(u['w'])
    pickle.dump((U,{g:BD[g] for g in BD},KRAAG,ZOOM),open('/tmp/mh/w/eenheden.pkl','wb')); return U
if __name__=='__main__':
    U=bouw(); tot=0
    for k,u in U.items(): print('%-40s punten %5d  driehoeken %s'%(k,len(u['v']),[len(l) for l in u['lod']])); tot+=len(u['v'])
    print(len(U),tot)
