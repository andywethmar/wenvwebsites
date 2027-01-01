import sys; sys.path[:0]=['/tmp/mh/w']
from persoon import *
import persoon; _oct=persoon._oct
import embreex, time
from embreex import rtcore_scene as rtcs; from embreex.mesh_construction import TriangleMesh
def halfbol(n):
    i=np.arange(n)+.5; r=np.sqrt(i/n); t=np.pi*(1+5**.5)*i; return np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-i/n)],1)
HB=halfbol(56)
def schaduw(p,n,tp,tt,ver=.16):  # how open a point lies (1 = open)
    sc=rtcs.EmbreeScene(); TriangleMesh(sc,np.ascontiguousarray(tp[tt],dtype='f4')); a=np.where(np.abs(n[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]); u=np.cross(n,a); u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9; w=np.cross(n,u)
    d=(HB[None,:,0:1]*u[:,None]+HB[None,:,1:2]*w[:,None]+HB[None,:,2:3]*n[:,None]).reshape(-1,3).astype('f4'); o=np.repeat(p+n*.0025,len(HB),0).astype('f4'); h=sc.run(o,d,query='DISTANCE'); h=np.minimum(h,ver)/ver; return h.reshape(len(p),-1).mean(1)
OOGT={k:i for i,k in enumerate(OOGN)}
EYE,EYEW=prox('eyes_low-poly'); TAND={}
def ogen(r):
    BP,R=r['BP'],r['R']; p=zet(EYE.fit(BP),EYEW,R); u,ix=weld(tris(EYE.fv,EYE.fu)); uv=EYE.uv[u[:,1]]; x=p[u[:,0]]; lk=uv[:,0]>uv[:,1].mean()+(uv[:,0].mean()-uv[:,1].mean()) if False else None
    k=(uv[:,0]+uv[:,1])>1.0; c=np.where(k[:,None],[[.706,.704]],[[.294,.298]]); q=(uv-c)/(2*.285)+.5; n=normalen(p,tris(EYE.fv,EYE.fu)[:,:,0])[u[:,0]]; t=OOGT[r['q']['oog']]; q=np.clip(q,.01,.99); uvA=np.stack([(t*128+q[:,0]*128)/2048,1-(1920+(1-q[:,1])*128)/2048],1); k=k.astype('u1')
    if r['q'].get('eigen'):  # a row of teeth of his own behind the lips: kant 2, it goes with the head
        z_=np.load(f"/tmp/mh/w/{r['id']}-vorm.npz")
        if 'tp' in z_: X=z_['tp'].astype('f8'); wt=np.zeros((len(X),len(BONES))); wt[:,BI['head']]=1; tp=zet(X,wt,R); ti=z_['tix'].astype(int); tu=z_['tuv']; tn=normalen(tp,ti); tn=tn*.5+np.array([0,0,.5]); tn/=np.linalg.norm(tn,axis=1,keepdims=True); TAND[r['id']]=z_['tb']; ix=np.concatenate([ix,ti+len(x)]); x=np.concatenate([x,tp]); n=np.concatenate([n,tn]); uvA=np.concatenate([uvA,np.stack([(258+tu[:,0]*252)/2048,1-(1922+tu[:,1]*124)/2048],1)]); k=np.concatenate([k,np.full(len(tp),2,'u1')])
    return x,n,uvA,ix,k
def oogtegels(S=2048):
    a=np.zeros((128,S,3),'u1')
    for k,i in OOGT.items():
        e=cv2.imread(TX+'eyes_grey.png',cv2.IMREAD_UNCHANGED)[...,:3][...,::-1].astype('f4')/255; s=e.shape[0]; cx,cy,r=.706*s,(1-.704)*s,.285*s; c=e[int(cy-r):int(cy+r),int(cx-r):int(cx+r)]; c=cv2.resize(c,(128,128),interpolation=cv2.INTER_AREA); g=c.mean(2,keepdims=True); yy,xx=np.mgrid[0:128,0:128]; d=np.hypot(xx-63.5,yy-63.5)/64; iris=(d<.42)[...,None]; pup=(d<.125)[...,None]; mid=np.median(g[(d<.38)&(d>.15)]); kl=srgb(hx(OOG[k])*1.0)
        c=np.where(iris&~pup,np.clip(kl*(g/mid)**.8,0,1),np.where(pup,.015,np.clip((g+(c-g)*.35)*1.06,0,1)*np.array([1,.985,.965]))); warm=np.exp(-((d-.19)/.06)**2)[...,None]*iris*.35; c=c*(1-warm)+np.array([.55,.42,.20])*warm*(.4+g); ring=np.exp(-((d-.40)/.035)**2)[...,None]; c=c*(1-.45*ring); a[:,i*128:(i+1)*128]=(np.clip(c,0,1)*255).astype('u1')
    return a
def oogbeeld(iris='#8b9a86',hart='#a59a6c',schaduw=.5,F=6):  # an eye of her own: fibres, a dark ring, a warm heart, and the shadow of the upper lid and its lashes over the top of it
    n=128*F; yy,xx=np.mgrid[0:n,0:n]; X=(xx+.5)/n*2-1; Y=(yy+.5)/n*2-1; d=np.hypot(X,Y); an=np.arctan2(Y,X); rg=np.random.default_rng(12); K=lambda h:np.array([int(h[j:j+2],16) for j in(1,3,5)])/255.
    v=np.zeros(d.shape)
    for k in range(5,46): v+=np.cos(an*k+rg.random()*6.28+d*rg.normal(0,7))*rg.normal()/k**.35
    v=v/v.std(); c=np.ones((n,n,3))*K('#dfd6cc')*(1-.30*st_(.45,1.,d))[...,None]*(1-np.array([0,.05,.05])*st_(.45,.95,d)[...,None]); r=d/.42; ir=K(iris)*(1+.085*v*st_(.25,.5,r))[...,None]; ir=ir*(1-.35*np.exp(-((r-.42)/.20)**2))[...,None]+K(hart)*(.35*np.exp(-((r-.42)/.20)**2)*(1+.25*v))[...,None]; ir=ir*(1-.62*st_(.74,1.0,r))[...,None]*(1+.16*st_(-.1,.9,Y/.42))[...,None]; m=st_(1.03,.95,r)[...,None]; c=c*(1-m)+ir*m; p=st_(.38,.32,r)[...,None]; c=c*(1-p)+.02*p
    c=c*(1-schaduw*st_(-.06,-.40,Y))[...,None]*(1-.10*st_(.1,.45,Y))[...,None]; return (np.clip(cv2.resize(c.astype('f4'),(128,128),interpolation=cv2.INTER_AREA),0,1)*255+.5).astype('u1')
def st_(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
# a hand round a glass or a mug: bent per finger, the thumb on the other side
GLASHOEK=((1,(.80,.34,.30)),(2,(.22,.70,.48)),(3,(.24,.74,.50)),(4,(.22,.76,.52)),(5,(-.04,.76,.60)))
def glasgreep(g,HK=GLASHOEK):
    b=dict(GEM[g]); ex=b.pop('extra',{}); P0=body(**b,extra=ex); R0=retarget(P0,smal=SMAL[g]); p0=zet(P0,WN,R0); d_=np.zeros((NV,3))
    for S,sx in (('L',1),('R',-1)):
        nr_=np.array([-sx,0,0.])
        for fi,hk in HK:
            T_=R0['M'][f'wrist.{S}']; J=[T_[:,:3]@joint(P0,f'finger{fi}-{k}.{S}____head')+T_[:,3] for k in(1,2,3)]+[T_[:,:3]@joint(P0,f'finger{fi}-3.{S}____tail')+T_[:,3]]; A4=np.eye(4); dr=(J[1]-J[0])/np.linalg.norm(J[1]-J[0]); as_=np.cross(dr,nr_); as_/=np.linalg.norm(as_)
            if fi==1: as_=np.array([0,-sx*1.,-sx*.25]); as_/=np.linalg.norm(as_)
            for k in(0,1,2):
                Q=rot(as_,hk[k]); B4=np.eye(4); B4[:3,:3]=Q; B4[:3,3]=J[k]-Q@J[k]; A4=A4@B4 if k else B4; wi=WN[:,BI[f'finger{fi}-{k+1}.{S}']][:,None]; d_+=wi*((p0@A4[:3,:3].T+A4[:3,3])-p0)
    return p0,d_,R0
class Uit:
    def __init__(s): s.b=[];s.n=0;s.r=[]
    def zet(s,a,t,vlak=True):  # delta over the points and byte planes: packs a lot better
        a=np.ascontiguousarray(a,dtype=t); it=a.itemsize; raw=a.tobytes(); 
        if it>1 and vlak: q=np.frombuffer(raw,'u1').reshape(-1,it); raw=q.T.tobytes()
        o=s.n; s.b.append(raw); s.n+=len(raw); return [o,int(a.size),t]
def dlt(a): a=np.asarray(a).astype('i4'); return np.concatenate([a[:1],np.diff(a,axis=0)],0)
def pak(namen,BRON,uitnaam,groot=2048):
    t0=time.time(); T={}; M=[maak(k,BRON[k],i,T) for i,k in enumerate(namen)]; X=Uit(); H={'eenheden':[],'mensen':[],'botten':ORDER}; gebr={}
    def eenheid(n):
        if n in gebr: return gebr[n]
        u=U[n]; d={'n':n,'nv':len(u['v'])}; d['uv']=X.zet(dlt(np.round(u['uv']*65535)).T.astype('<i2'),'<i2'); d['slot']=X.zet(u['slot'],'u1'); d['so']=X.zet(u['so'],'u1'); d['wi']=X.zet(u['wi'].T,'u1'); d['ww']=X.zet(u['ww'].T,'u1'); d['pos']=X.zet(dlt(np.round(u['pos']/.0002)).T.astype('<i2'),'<i2'); d['nor']=X.zet(np.round(_oct(u['nor'])*127).T.astype('i1'),'i1')
        ix=np.concatenate([l.ravel() for l in u['lod']]); d['ix']=X.zet(dlt(ix).astype('<i2'),'<i2'); d['lod']=[int(l.size) for l in u['lod']]; gebr[n]=len(H['eenheden']); H['eenheden'].append(d); return gebr[n]
    LL=minder([dict(naam=r['id'],pos=r['los'][0],att=np.concatenate([normalen(r['los'][0],r['los'][1]),np.array([[ord(c[1]),ord(c[3]),ord(c[5])] for c in r['los'][2]])/20.],1),w=[.4]*3+[1.]*3,lock=np.zeros(len(r['los'][0])),idx=r['los'][1],targets=(int(len(r['los'][1])*.96),max(200,int(len(r['los'][1])*.36)),max(90,int(len(r['los'][1])*.13))),flags=['Prune'],err=1.) for r in M if r['los'] is not None],'/tmp/mh/m/los')
    for g in 'mf':  # how the face moves: per sex, for the head and the inside of the mouth
        b=dict(GEM[g]); ex=b.pop('extra',{}); P0=body(**b,extra=ex); R0=retarget(P0,smal=SMAL[g]); A_=np.stack([R0['M'][x] for x in BONES]); Bm=np.tensordot(WN,A_,1)[:,:,:3]; 
        for nm,tg in (('knip',{'eye-left-closure':1.,'eye-right-closure':1.}),('lach',{'mouth-corner-puller':.75,'mouth-upward-retraction':.15}),('praat',{'mouth-open':.55,'mouth-parling':.3})):
            dP=np.zeros((NV,3)); 
            for t,w in tg.items(): add(dP,'expression/units/caucasian/'+t,w)
            dr=np.einsum('nij,nj->ni',Bm,dP); 
            for k in('kop','mond'): u=U[k+'_'+g]; H.setdefault('vorm',{})[f'{k}_{g}_{nm}']=X.zet(np.round(dr[u['v']]/.0001).T.astype('<i2'),'<i2')
    for g in 'mf':
        b=dict(GEM[g]); ex=b.pop('extra',{}); P0=body(**b,extra=ex); R0=retarget(P0,smal=SMAL[g]); p0=zet(P0,WN,R0); d_=np.zeros((NV,3))
        for S,sx in (('L',1),('R',-1)):
            nr_=np.array([-sx,0,0.])   # the palm looks at the body
            for fi,hk in ((1,(.35,.45,.55)),(2,(1.12,1.25,.75)),(3,(1.18,1.3,.8)),(4,(1.2,1.3,.8)),(5,(1.2,1.25,.75))):
                T_=R0['M'][f'wrist.{S}']; J=[T_[:,:3]@joint(P0,f'finger{fi}-{k}.{S}____head')+T_[:,3] for k in(1,2,3)]+[T_[:,:3]@joint(P0,f'finger{fi}-3.{S}____tail')+T_[:,3]]; A4=np.eye(4); 
                dr=(J[1]-J[0])/np.linalg.norm(J[1]-J[0]); as_=np.cross(dr,nr_); as_/=np.linalg.norm(as_)
                if fi==1: as_=np.cross(dr,np.array([-sx*.75,-.1,-.66])); as_/=np.linalg.norm(as_)
                for k in(0,1,2):
                    Q=rot(as_,hk[k]); B4=np.eye(4); B4[:3,:3]=Q; B4[:3,3]=J[k]-Q@J[k]; A4=A4@B4 if k else B4; wi=WN[:,BI[f'finger{fi}-{k+1}.{S}']][:,None]; d_+=wi*((p0@A4[:3,:3].T+A4[:3,3])-p0)
        u=U['hand_'+g]; H['vorm'][f'hand_{g}_greep']=X.zet(np.round(d_[u['v']]/.0001).T.astype('<i2'),'<i2'); H['vorm'][f'hand_{g}_greepn']=X.zet(np.round(_oct(normalen(p0+d_,tris(FV,FU)[:,:,0])[u['v']])*127).T.astype('i1'),'i1')
    for g in 'mf': u=U['hand_'+g]; H['vorm'][f'hand_{g}_glas']=X.zet(np.round(glasgreep(g)[1][u['v']]/.0001).T.astype('<i2'),'<i2')
    tot=0
    for i,r in enumerate(M):
        q,R=r['q'],r['R']; pal=[r['slot'][k] for k in SLOT]; s2=dict(SLOT); los=r['los']; 
        if los is not None:
            kl=[]; 
            for c in los[2]:
                c=c.lower()
                if c not in pal: pal.append(c)
                kl.append(pal.index(c))
        ep,en,euv,eix,ek=ogen(r)
        # everything together, to work out how open each point lies: trunk and head on their own, each arm on its own
        PT=[o['pos'] for o in r['uit'] ]+[o['pos'] for o in r['haar'] if o['n']!='schil']+([los[0]] if los is not None else []); TT=[];n=0
        for o in [o for o in r['uit'] ]+[h for h in r['haar'] if h['n']!='schil']: TT.append(o['u']['lod'][0]+n); n+=len(o['pos'])
        if los is not None: TT.append(los[1]+n); n+=len(los[0])
        PA=np.concatenate(PT); TA=np.concatenate(TT); NN=[]
        for o in r['uit']:
            u=o['u']; NN.append(r['fn'][u['v']] if 'bron' not in u else u['nor'])
        for h in r['haar']:
            if h['n']!='schil': d=h['pos']-np.array([0,R['oog'][1]-.01,R['hd'][2]+.04]); NN.append(d/np.linalg.norm(d,axis=1,keepdims=True))
        if los is not None: lnor=normalen(los[0],los[1]); NN.append(lnor)
        NA=np.concatenate(NN); bw=[]
        for o in [o for o in r['uit'] ]+[h for h in r['haar'] if h['n']!='schil']: bw.append(o['u']['wi'][:,0])
        if los is not None: bw.append(los[4])
        bw=np.concatenate(bw); arm=np.isin(bw,[ORDER.index('el'),ORDER.index('er')]); ao=np.ones(len(PA)); tb=arm[TA].all(1)
        for sel,ts in ((~arm,~tb),(arm,tb)):
            if sel.any(): ao[sel]=schaduw(PA[sel],NA[sel],PA,TA[ts])
        ao=np.clip(.22+1.02*ao,0,1); o0=0
        for o in r['uit']:
            if o['s'] in('hemdv','hemdkraag'): ao[o0:o0+len(o['pos'])]=np.maximum(ao[o0:o0+len(o['pos'])],.66)   # a white collar has no black folds
            o0+=len(o['pos'])
        for h in r['haar']:
            if h['n']=='schil': continue
            if 'afro' in h['n']: hh=h['pos']; rr=np.linalg.norm(hh-np.array([0,R['oog'][1]+.02,R['hd'][2]+.03]),axis=1); ao[o0:o0+len(hh)]=np.clip(.45+.5*(rr-np.percentile(rr,8))/(np.percentile(rr,92)-np.percentile(rr,8)),.35,.95)   # layers over each other: no dark squares
            o0+=len(h['pos'])
        ao8=np.round(ao*255).astype('u1')
        d={'id':r['id'],'g':q['g'],'tegel':i,'pal':pal,'h':q['h'],'top':float(r['rp'][np.unique(FV)][:,1].max()),'ruit':int(q.get('ruit',0)),**({'eigen':1} if r['id'] in persoon.EIGENG else {}),**({'haarecht':1} if q.get('lokken') else {}),**({'mimiek':q['mimiek']} if q.get('mimiek') else {}),**({'montuur':r['montuur']} if r.get('montuur') else {}),'ao':X.zet(ao8,'u1')}
        d['bot']={k:[round(float(v),4) for v in R[k]] for k in('hl','kl','hr','kr','sl','el','sr','er','hd','wl','wr')}; d['oog']=[round(float(v),4) for v in r['oog']]; d['lijf']=[];d['haar']=[]
        KEN={}
        def stuk(o):
            sl=(o['n'],o['pos'].tobytes())
            if sl in KEN: return KEN[sl]
            e=eenheid(o['n']); u=o['u']; dp=np.round(o['pos']/.0002)-np.round(u['pos']/.0002); z=[e,X.zet(dlt(dp).T.astype('<i2'),'<i2')]
            if o['n'].startswith('kop'): z.append(KEN.setdefault('kopn',None) or X.zet(np.round(_oct(r['fn'][u['v']])*127).T.astype('i1'),'i1')); KEN['kopn']=z[2]
            elif q.get('romp') and o.get('s') in('arm','romp'): z.append(X.zet(np.round(_oct(r['fn'][u['v']])*127).T.astype('i1'),'i1'))   # bare shoulders: the same light on both sides of the seam
            KEN[sl]=z; return z
        AL={id(o):0 for o in ()}; sets=[r['uit']]+list(r['ander'].values()); nm=[]
        for st in sets:
            for o in st:
                if o['n'] not in nm: nm.append(o['n'])
        for n_ in nm:  # the same part of every outfit behind each other: that packs well
            for st in sets:
                for o in st:
                    if o['n']==n_: stuk(o)
        d['lijf']=[stuk(o) for o in r['uit']]
        if r['ander']: d['ander']={k:[stuk(o) for o in v] for k,v in r['ander'].items()}
        d['haar']=[stuk(o) for o in r['haar'] if o['n']!='schil']
        d['ogen']={'n':len(ep),'pos':X.zet(dlt(np.round(ep/.0001)).T.astype('<i2'),'<i2'),'nor':X.zet(np.round(_oct(en)*127).T.astype('i1'),'i1'),'uv':X.zet(np.round(euv*65535).T.astype('<u2'),'<u2'),'kant':X.zet(np.where(ek==2,2,ep[:,0]>0).astype('u1'),'u1'),'ix':X.zet(dlt(eix.ravel()).astype('<i2'),'<i2'),'ni':int(eix.size)}
        if los is not None: d['los']={'n':len(los[0]),'pos':X.zet(dlt(np.round(los[0]/.0002)).T.astype('<i2'),'<i2'),'nor':X.zet(np.round(_oct(lnor)*127).T.astype('i1'),'i1'),'kl':X.zet(np.array(kl),'u1'),'so':X.zet(los[3],'u1'),'bot':X.zet(los[4],'u1'),'s':X.zet(los[5],'u1'),'ix':X.zet(dlt(np.concatenate([l.ravel() for l in LL[r['id']]])).astype('<i2'),'<i2'),'lod':[int(l.size) for l in LL[r['id']]]}
        sc=next((h for h in r['haar'] if h['n']=='schil'),None)
        if sc is not None: d['schil']={'n':len(sc['pos']),'pos':X.zet(dlt(np.round(sc['pos']/.0002)).T.astype('<i2'),'<i2'),'uv':X.zet(np.round(sc['uv']*65535).T.astype('<u2'),'<u2'),'al':X.zet(np.round(sc['al']*255),'u1'),'ix':X.zet(dlt(sc['tri'].ravel()).astype('<i2'),'<i2'),'ni':int(sc['tri'].size),'blok':sc['blok']}
        kh=r.get('kort')
        if kh is not None: d['kort']={'n':len(kh['pos']),'pos':X.zet(dlt(np.round(kh['pos']/.0002)).T.astype('<i2'),'<i2'),'nor':X.zet(np.round(_oct(kh['nor'])*127).T.astype('i1'),'i1'),'kam':X.zet(np.round(kh['kam']*127).T.astype('i1'),'i1'),'lang':X.zet(np.round(kh['lang']*255),'u1'),'kl':X.zet(np.round(kh['kl']*255).T,'u1'),'ix':X.zet(dlt(kh['ix'].ravel()).astype('<i2'),'<i2'),'max':kh['max'],'haar':kh['haar'],'lagen':kh['lagen'],**({'pluk':kh['pluk']} if kh.get('pluk') else {})}
        H['mensen'].append(d); tot+=sum(len(o['pos']) for o in r['uit']+r['haar'])+len(ep)+(len(los[0]) if los is not None else 0)
    A8=np.zeros((groot,groot,3),'u1'); 
    for i in T: x,y=(i%6)*341,(i//6)*640; A8[y:y+640,x:x+341]=T[i]
    A8[1920:]=oogtegels(groot); cv2.imwrite(f'/tmp/mh/uit/{uitnaam}-gezicht.jpg',A8[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,86,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    for id_,G_ in persoon.EIGENG.items():
        if id_ not in namen: continue
        E8=np.zeros((2048,1024,3),'u1'); E8[:1920,:1023]=G_; E8[:1920,1023]=G_[:,-1]; E8[1920:]=oogtegels(groot)[:,:1024]
        if id_ in TAND: E8[1922:2046,258:510]=TAND[id_]
        q_=next(r_['q'] for r_ in M if r_['id']==id_)
        if q_.get('oogbeeld'): x_=OOGT[q_['oog']]*128; E8[1920:2048,x_:x_+128]=oogbeeld(**q_['oogbeeld'])
        f_=f'/tmp/mh/uit/mens-{id_}.jpg'; cv2.imwrite(f_,E8[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,84,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]); print('eigen gezicht',id_,os.path.getsize(f_)//1024,'kB')
    gr={}
    for e_ in H['eenheden']:
        for k_,v_ in e_.items():
            if isinstance(v_,list) and len(v_)==3 and isinstance(v_[2],str): gr['e.'+k_]=gr.get('e.'+k_,b'')+b''.join(X.b)[v_[0]:v_[0]+v_[1]*(2 if v_[2]!='u1' and v_[2]!='i1' else 1)]
    RB=b''.join(X.b)
    for m_ in H['mensen']:
        for k_ in('lijf','haar'):
            for z_ in m_[k_]:
                gr['p.pos']=gr.get('p.pos',b'')+RB[z_[1][0]:z_[1][0]+z_[1][1]*2]
                if len(z_)>2: gr['p.nor']=gr.get('p.nor',b'')+RB[z_[2][0]:z_[2][0]+z_[2][1]]
        gr['p.ao']=gr.get('p.ao',b'')+RB[m_['ao'][0]:m_['ao'][0]+m_['ao'][1]]
    print({k_:(len(v_)//1024,len(gzip.compress(v_,9))//1024) for k_,v_ in gr.items()})
    kop=json.dumps(H,separators=(',',':')).encode(); raw=b'MENS'+struct.pack('<I',len(kop))+kop+b''.join(X.b); z=gzip.compress(raw,9); open(f'/tmp/mh/uit/{uitnaam}.bin','wb').write(z); print(uitnaam,'punten',tot,'eenheden',len(H['eenheden']),'rauw',len(raw)//1024,'kB, ingepakt',len(z)//1024,'kB; gezichten',os.path.getsize(f'/tmp/mh/uit/{uitnaam}-gezicht.jpg')//1024,'kB in',round(time.time()-t0,1),'s'); return M
if __name__=='__main__':
    wie=sys.argv[1] if len(sys.argv)>1 else 'team'
    if wie in('team','alles'): pak(list(P),P,'mens')
    if wie in('spaar','alles'): pak(list(SPAR),SPAR,'mens2')
    import atlas; atlas.haar(persoon.CELLEN)
    for n_ in['mens-gezicht','mens2-gezicht','mens-stof','mens-haar']+['mens-'+k_ for k_ in persoon.EIGENG]:  # half size, for phones
        i_=cv2.imread(f'/tmp/mh/uit/{n_}.jpg',cv2.IMREAD_UNCHANGED); cv2.imwrite(f'/tmp/mh/uit/{n_}-k.jpg',cv2.resize(i_,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,86,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    print('haar',os.path.getsize('/tmp/mh/uit/mens-haar.jpg')//1024,'kB, cellen',len(persoon.CELLEN))
