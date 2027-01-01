import sys; sys.path[:0]=['/tmp/mh/w']
from mensen import *
import trimesh, json
U,BD,KRAAG,ZOOM=pickle.load(open('/tmp/mh/w/eenheden.pkl','rb')); KM,KF=pickle.load(open('/tmp/mh/w/kaart.pkl','rb')); KA={'m':KM,'f':KF}
from eenheden import onderjas, SLOT, ORDER
import eenheden; eenheden.ZOOM.update(ZOOM)
PROX={}
def prox(n):
    if n not in PROX: x=Proxy(n); w=x.skin(); w/=w.sum(1,keepdims=True); PROX[n]=(x,w)
    return PROX[n]
def rasteruv(tile,tuv,tri,src,su,kl,sterk=1.):  # draw a textured mesh (alpha) into a tile: kl linear colour
    H,W=tile.shape[:2]; lay=np.zeros((H*2,W*2),'f4'); sh=src.shape
    for t in tri:
        a=(tuv[t]*2).astype('f4'); b=np.stack([su[t][:,0]*sh[1],(1-su[t][:,1])*sh[0]],1).astype('f4'); x0,y0=np.floor(a.min(0)).astype(int)-1; x1,y1=np.ceil(a.max(0)).astype(int)+2
        if x1-x0>480 or y1-y0>480: continue
        x0c,y0c=max(x0,0),max(y0,0); x1c,y1c=min(x1,W*2),min(y1,H*2); 
        if x1c<=x0c or y1c<=y0c: continue
        M=cv2.getAffineTransform(a-np.array([x0c,y0c],'f4'),b); im_=cv2.warpAffine(src,M,(x1c-x0c,y1c-y0c),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); ms=np.zeros((y1c-y0c,x1c-x0c),'u1'); cv2.fillConvexPoly(ms,np.round((a-[x0c,y0c])*16).astype('i4'),1,shift=4); r=lay[y0c:y1c,x0c:x1c]; np.maximum(r,im_*ms,out=r)
    lay=cv2.resize(lay,(W,H),interpolation=cv2.INTER_AREA); k=np.clip(lay*sterk,0,1)[...,None]; return tile*(1-k)+kl*k
def oogrand(g):  # the edge of the eye opening in tile coordinates: upper lid of both eyes
    fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; kas=[i for i in range(9) if (fl==i).sum()==293]; a=set(FV[fl==hf].ravel()); p=BD[g][2]; uvv={}
    for v,u in zip(FV[fl==hf].ravel(),FU[fl==hf].ravel()): uvv[v]=u
    r=[]
    for k in kas:
        v=np.array(sorted(a&set(FV[fl==k].ravel()))); c=p[v].mean(0); an=np.arctan2(p[v][:,1]-c[1],(p[v][:,0]-c[0])*np.sign(c[0])); o=np.argsort(an); v,an=v[o],an[o]; r.append((hoofdxy(UV[[uvv[i] for i in v]]),an,p[v]-c))
    return r
RAND={g:oogrand(g) for g in 'mf'}
OCT=lambda n:_oct(n)
def _oct(n):
    n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-9); x,y=n[:,0].copy(),n[:,1].copy(); q=n[:,2]<0; x[q],y[q]=((1-np.abs(n[q,1]))*np.where(n[q,0]>=0,1,-1),(1-np.abs(n[q,0]))*np.where(n[q,1]>=0,1,-1)); return np.stack([x,y],1)
def blad(hex_): return tuple(int(hex_.lstrip('#')[i:i+2],16) for i in(0,2,4))
CELLEN=[]; WIMPERCEL=None; WIMPERSLOT=16   # its colour stands behind the sixteen of SLOT (inpak.py)
EIGENG={}   # face pictures three times as large, each in a file of its own
def zonderlok(n,lok):  # leave out loose locks of a head of hair: pieces that hang on their own, counted from the widest
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    u=U[n]; q=u['pos']; _,inv=np.unique(np.round(q/.0002).astype('i8'),axis=0,return_inverse=True); inv=inv.ravel(); t=u['lod'][0]; w=inv[t]; e=np.concatenate([w[:,[0,1]],w[:,[1,2]]]); nc,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(inv.max()+1,)*2),directed=False); lp=lab[inv]
    br=[(-np.ptp(q[np.unique(t[lp[t[:,0]]==c])][:,0]) if (lp[t[:,0]]==c).any() else 9.) for c in range(nc)]; ord_=np.argsort(br); weg=[ord_[i] for i in lok]; u['lod']=[l[~np.isin(lp[l[:,0]],weg)] for l in u['lod']]; return [(int(c),round(-br[c],3)) for c in ord_]
zonderlok('haar_long01_f',(9,10,11,12))
def rechtaf(n,y0):  # cut a dress off at one height: everything above goes, the edge is straight
    u=U[n]; q=u['pos']; 
    for i,l in enumerate(u['lod']): u['lod'][i]=l[(q[l][:,:,1]<y0+.022).all(1)]
    u['rand']=(q[:,1]>y0-.012,y0)
JURKLIJN=1.352
def pomp(n='schoen_f'):  # a low pump: the shoe, cut open over the instep
    import copy; u=copy.deepcopy(U[n]); q=u['pos']; rim=np.full(len(q),.2); mm=np.zeros(len(q),bool)
    for s_ in(-1,1): k=q[:,0]*s_>0; z0,z1=q[k][:,2].min(),q[k][:,2].max(); f=(q[:,2]-z0)/(z1-z0); rim[k]=np.interp(f[k],[0,.10,.24,.42,.60,.68,.73],[.068,.066,.046,.033,.031,.040,.2])
    for i,l in enumerate(u['lod']): u['lod'][i]=l[((q[l][:,:,1]-rim[l])<.014).all(1)]
    u['rim']=rim; U['pump_f']=u
pomp()
def achterweg(n,slot):  # a jacket brings bits of a white shirt of its own: gone at the back, where they stick out of the collar
    u=U[n]; w=(u['slot']==SLOT[slot])&(u['pos'][:,2]<.02)
    for i,l in enumerate(u['lod']): u['lod'][i]=l[~w[l].any(1)]
achterweg('jasje_m','binnen'); achterweg('hemdv_m','binnen')
TAILLE=1.085
def rokenblouse():  # a blouse that goes into a high skirt: the skirt is the lower part of the dress, the blouse ends just under its edge
    import copy; U['rok_f']=copy.deepcopy(U['jurk_f']); rechtaf('rok_f',TAILLE); u=U['blousekort_f']=copy.deepcopy(U['blouse_f']); u['mouw']=np.isin(u['wi'][:,0],[ORDER.index(k) for k in('sl','el','sr','er')])
    for i,l in enumerate(u['lod']): u['lod'][i]=l[((u['pos'][l][:,:,1]>TAILLE-.045)|u['mouw'][l]).any(1)]
    STUK['rok'],STUK['blousekort']=STUK['jurk'],STUK['blouse']
rokenblouse()
rechtaf('jurk_f',JURKLIJN)
OORDICHT=('long01','elvs_french_braid_variation','elvs_reverse_french_braid_bun','toigo_curled_under_bob','toigo_blunt_bob_with_bangs')   # hair over the ears
LANG=('long01','elvs_french_braid_variation','toigo_curled_under_bob','toigo_blunt_bob_with_bangs','ponytail01')   # hair that reaches the neck
EIGEN=[('nose/nose-scale-horiz',.30),('nose/nose-scale-vert',.30),('nose/nose-hump',.28),('nose/nose-volume',.22),('mouth/mouth-scale-horiz',.30),('mouth/mouth-scale-vert',.22),('chin/chin-width',.30),('chin/chin-height',.30),('chin/chin-prominent',.25),('lr:eyes/eye-scale',.16),('lr:cheek/cheek-bones',.30),('lr:cheek/cheek-volume',.28),('forehead/forehead-scale-vert',.25),('head/head-scale-horiz',.22),('head/head-fat',.16),('lr:ears/ear-scale',.25),('neck/neck-scale-horiz',.18),('mouth/mouth-lowerlip-volume',.25),('mouth/mouth-upperlip-volume',.22)]
def draadweg(u,p,breed):  # loose single hairs of a hair model look like wire: pieces that are long and very thin go out of it (once)
    if u.get('schoon'): return
    u['schoon']=1; t=u['lod'][0]; _,inv=np.unique(np.round(p/.0001).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); par=np.arange(inv.max()+1)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for a,b_,c in inv[t]: par[f(a)]=f(b_); par[f(b_)]=f(c)
    c=np.array([f(a) for a in inv]); ar=.5*np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1); weg=set()
    for k in np.unique(c[t[:,0]]):
        m=c[t[:,0]]==k; q=p[np.unique(t[m])]; l=np.linalg.norm(q.max(0)-q.min(0))
        if ar[m].sum()/max(l,1e-4)<breed and l>.10: weg.add(k)
    n=len(t); u['lod']=[l[~np.isin(c[l[:,0]],list(weg))] if len(l) else l for l in u['lod']]; print('losse haren weg',len(weg),'driehoeken',n,'->',len(u['lod'][0]))
def maak(id_,q,nr,tegels):
    g=q['g']; b=dict(GEM[g]); ex=dict(b.pop('extra',{})); ex.update(q.get('ex',{})); lk=q.get('lach',1.45 if g=='f' else 1.); 
    for k,v in LACH.items(): ex[k]=v*(1. if lk is True else lk if lk!=1. else 1.)
    if g=='f':  # softer than the neutral face: a narrower jaw and nose, bigger eyes, fuller lips
        for k,v in {'chin/chin-width-decr':.30,'chin/chin-height-decr':.22,'chin/chin-prominent-decr':.15,'chin/chin-jaw-drop-decr':.25,'nose/nose-scale-horiz-decr':.30,'nose/nose-scale-vert-decr':.18,'nose/nose-volume-decr':.25,'nose/nose-hump-decr':.25,'lr:eyes/eye-scale-incr':.34,'mouth/mouth-lowerlip-volume-incr':.34,'mouth/mouth-upperlip-volume-incr':.30,'lr:cheek/cheek-bones-incr':.22,'neck/neck-scale-horiz-decr':.35,'eyebrows/eyebrows-trans-up':.22,'head/head-scale-horiz-decr':.10,'forehead/forehead-nubian-incr':.10}.items(): ex[k]=ex.get(k,0)+v
    if g=='f' and not q.get('eigenkop'):
        for k,v in {'head/head-oval':.20,'head/head-invertedtriangular':.22,'chin/chin-width-decr':.14,'chin/chin-bones-decr':.12,'lr:cheek/cheek-volume-decr':.26,'nose/nose-scale-vert-decr':.16,'nose/nose-scale-depth-decr':.14,'nose/nose-point-up':.14,'mouth/mouth-upperlip-volume-incr':.22,'mouth/mouth-upperlip-height-incr':.20,'mouth/mouth-lowerlip-volume-incr':.10,'mouth/mouth-scale-horiz-decr':.12,'lr:cheek/cheek-bones-incr':.14,'lr:eyes/eye-scale-incr':.10,'lr:eyes/eye-corner2-up':.14}.items(): ex[k]=ex.get(k,0)+v
    if id_ not in('andy','alex') and not q.get('eigenkop'):  # everybody a face of their own
        rg=np.random.default_rng(sum(ord(c)*(37**i) for i,c in enumerate(id_))%2**32)
        for nm,am in EIGEN:
            v=float(np.clip(rg.normal(),-1.6,1.6))*am; k=nm+('-incr' if v>0 else '-decr'); ex[k]=ex.get(k,0)+abs(v)
        for (p_,n_),am in ((('eyes/%s-eye-trans-out','eyes/%s-eye-trans-in'),.2),(('eyes/%s-eye-corner2-up','eyes/%s-eye-corner2-down'),.25)):
            v=float(np.clip(rg.normal(),-1.6,1.6))*am
            for s_ in 'lr': ex[(p_ if v>0 else n_)%s_]=abs(v)
        v=float(rg.normal())*.22; ex['eyebrows/eyebrows-trans-up' if v>0 else 'eyebrows/eyebrows-trans-down']=abs(v)
    b.update(q['bod'])
    if q.get('eigen'):  # shape and face picture made from the person's own photo (portret/): the difference with a plain body
        z_=np.load(f'/tmp/mh/w/{id_}-vorm.npz'); b0=json.loads(str(z_['basis'])); b0.update({k:b[k] for k in('prop',) if k in b}); BP=body(**b0,extra={**dict(GEM[g]).get('extra',{}),**ex})+z_['d'].astype('f8')*float(z_['stap'])
    else: BP=body(**b,extra=ex)
    R=retarget(BP,smal=SMAL[g]); rp=zet(BP,WN,R); grond=0.; K=KA[g]; 
    fn=normalen(rp,tris(FV,FU)[:,:,0]); delen_=[]; pal=[]; 
    def kleur(h): 
        h=h.lower(); 
        if h not in pal: pal.append(h)
        return pal.index(h)
    huid=q['skin']; slotk={'huid':huid,'gezicht':'#ffffff','top':q['top'],'binnen':q.get('binnen','#f4f1ea'),'broek':q.get('broek','#2b2f3a'),'riem':q.get('riem','#1d1e22'),'schoen':q.get('schoen','#2a2b30'),'zool':q.get('zool','#1d1c1a' if q.get('schoen','#2a2b30')!=SN else '#ffffff'),'haar':q['hair'],'oog':'#ffffff','wit':'#ffffff','zwem':q.get('zwem',q['top']),'knoop':q.get('knoop','#2a2622'),'mond':'#7a2f2c','accent':q.get('accent',q['top']),'extra':q.get('goudhaar','#888888')}
    hc=srgb(hx(q['hair'])*1.0); 
    E=['kop','mond','hand']+(['arm'] if q.get('armen') else [])+(['romp'] if q.get('romp') else [])+(['been','voet'] if q.get('benen') else [])+q['kl']
    if 'voet' in E and any(x in E for x in('schoen','sneaker')): E.remove('voet')
    def stuk(naam):
        u=U[naam+'_'+g]
        if 'bron' in u: x,w=prox(u['bron']); p=glad(zet(x.fit(BP),w,R),x.fv,w); p=eenheden.zoom(p,g) if naam=='zwembroek' else p
        else: p=rp
        return u,p
    # skin never shows through cloth: what lies just outside the cloth goes under it (not along the edge of a neckline or a sleeve)
    def onderhuid(wat,over):
        pp=np.concatenate([o['pos'] for o in over]); tt=[];n_=0
        for o in over: tt.append(o['u']['lod'][0]+n_); n_+=len(o['pos'])
        tt=np.concatenate(tt); _,inv=np.unique(np.round(pp/.00005).astype('i8'),axis=0,return_inverse=True); tw=inv.ravel()[tt]; e=np.sort(np.concatenate([tw[:,[0,1]],tw[:,[1,2]],tw[:,[2,0]]]),1); ue,ie,ct=np.unique(e,axis=0,return_inverse=True,return_counts=True); randv=np.zeros(tw.max()+1,bool); randv[ue[ct==1].ravel()]=1
        mm=trimesh.Trimesh(pp,tt,process=False)
        for o in wat:
            cp,ds,ti=trimesh.proximity.closest_point(mm,o['pos']); bc=trimesh.triangles.points_to_barycentric(mm.triangles[ti],cp); op=((bc>.02)*randv[tw[ti]]).sum(1)>=(bc>.02).sum(1); n=mm.face_normals[ti]; d=((o['pos']-cp)*n).sum(1); v=(ds<.03)&(d>-.006)&~op&(o['pos'][:,1]<R['hd'][1]-.112); o['pos'][v]-=n[v]*(d[v]+.0065)[:,None]
    # straps on bare shoulders and long hair in the neck lie on the skin: no point, and no middle of a triangle, goes under it
    def overhuid(pos,t,mm,d0,keus,keer=5,zacht=2):
        vn=mm.vertex_normals
        for _ in range(keer):
            k=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0); k=k[keus[k].any(1)]; pr=np.concatenate([pos,pos[k].mean(1)]); cp,ds,ti=trimesh.proximity.closest_point(mm,pr); bc=np.clip(trimesh.triangles.points_to_barycentric(mm.triangles[ti],cp),0,1); n=(vn[mm.faces[ti]]*bc[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
            d=((pr-cp)*n).sum(1); l=np.clip(d0-d,0,.02)*(ds<.03); lv=l[:len(pos)]*keus; lm=l[len(pos):]
            for i in(0,1): np.maximum.at(lv,k[:,i],lm*keus[k[:,i]])
            if lv.max()<.0004: break
            pos=pos+n[:len(pos)]*lv[:,None]
        return pos
    def stukken(lijst):  # the parts of an outfit; what lies under the cloth goes in a little
        weg=np.zeros(NV,bool); r=[]
        for s in lijst:
            if s in STUK: weg[prox(STUK[s][0])[0].dele]=1
        for s in lijst:
            u,p=stuk(s); pos=p[u['v']].copy()
            if 'rim' in u: pos[:,1]=np.minimum(pos[:,1],u['rim']+p[:,1].min())
            if 'rand' in u: k=u['rand'][0]&(pos[:,1]>u['rand'][1]-.016); pos[k,1]=u['rand'][1]+.004*np.cos(np.clip(pos[k,0]/.13,-1,1)*3.14)
            if s in('kop','arm','romp','been'): inn=weg[u['v']]; pos[inn]-=fn[u['v']][inn]*(.011 if s!='kop' else .009)
            if s=='kop' and q.get('haar') in OORDICHT:
                E0=R['oog']; a=np.abs(pos[:,0]); hg=np.abs(pos[:,1]-E0[1]+.005); oz_=pos[np.argmax(np.where(hg<.022,a,0)),2]; x0=a[(hg<.030)&(pos[:,2]>oz_+.018)&(pos[:,2]<oz_+.034)].max(); k=(pos[:,1]>E0[1]-.085)&(pos[:,1]<E0[1]+.045)&(np.abs(pos[:,2]-oz_+.006)<.036)&(a>x0-.004); pos[k,0]=np.sign(pos[k,0])*(x0-.004+.16*(a[k]-x0+.004))
            if s=='hemdkraag':
                _,w_=np.unique(np.round(pos/.0001).astype('i8'),axis=0,return_inverse=True); w_=w_.ravel(); t=w_[u['lod'][0]]; e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1); ue,ct=np.unique(e,axis=0,return_counts=True); rd=ue[ct==1]; m_=w_.max()+1; Q=np.zeros((m_,3)); Q[w_]=pos; n_=np.zeros(m_); np.add.at(n_,rd.ravel(),1); ok=n_==2
                for k_ in range(14): S_=np.zeros((m_,3)); np.add.at(S_,rd[:,0],Q[rd[:,1]]); np.add.at(S_,rd[:,1],Q[rd[:,0]]); Q[ok]+=(S_[ok]/2-Q[ok])*(.55 if k_%2==0 else -.40)
                pos=Q[w_]
            if s=='blousekort': k=(st(TAILLE+.030,TAILLE-.010,pos[:,1])*~u['mouw'])[:,None]; c_=np.array([0,0,pos[(np.abs(pos[:,1]-TAILLE)<.03)&~u['mouw']][:,2].mean()]); pos+=(c_-pos)*[1,0,1]*.15*k
            if s=='rok': k=st(TAILLE-.13,TAILLE,pos[:,1])[:,None]; c_=np.array([0,0,pos[np.abs(pos[:,1]-TAILLE)<.03][:,2].mean()]); pos+=(c_-pos)*[1,0,1]*.085*k
            if s=='been' and 'zwembroek' in lijst: k=st(.66,.74,pos[:,1])[:,None]; pos-=fn[u['v']]*.011*k   # hips stay inside the shorts, also when somebody runs
            r.append(dict(n=s+'_'+g,u=u,pos=pos,s=s))
        return r
    def sluit(r):
        for o in r:
            if o['s']=='jurk': h_=[x for x in r if x['s'] in('kop','arm','romp')]; o_=np.cumsum([0]+[len(x['pos']) for x in h_]); o['pos']=overhuid(o['pos'],o['u']['lod'][0],trimesh.Trimesh(np.concatenate([x['pos'] for x in h_]),np.concatenate([x['u']['lod'][0]+a for x,a in zip(h_,o_)]),process=False),.0048,st(R['hd'][1]-.20,R['hd'][1]-.165,o['pos'][:,1]))   # only the straps: the front stays as smooth as it is
        kl=[o for o in r if (o['s'] in STUK and o['s'] not in('schoen','sneaker','pump','hemdkraag')) or o['s']=='zwembroek']
        if kl: onderhuid([o for o in r if o['s'] in('kop','arm','romp','been')],kl)
        br=[o for o in r if o['s'] in('broek','broekv','zwembroek','rok')]; bo=[o for o in r if o['s'] in STUK and o['s'] not in('schoen','sneaker','pump','hemdkraag','broek','broekv','jurk','hemdv','rok')]
        if br and bo: (onderhuid(bo,br) if bo[0]['s'] in('hemd','blousekort') else onderhuid(br,bo))   # a shirt goes into the trousers, everything else falls over them
        return r
    uit=stukken(E)
    # everything that is worn must stay clear of what is under it: the shirt under a jacket goes in
    if 'jasje' in q['kl'] and 'hemdv' in q['kl']:
        for o in uit:
            if o['n'].startswith('hemdv'): hv=o
            if o['n'].startswith('jasje'): jj=o
        x,w=prox(hv['u']['bron']); ps=glad(zet(x.fit(BP),w,R),x.fv,w); hv['pos']=onderjas(ps,KRAAG[g],jj['pos'],jj['u']['lod'][0],rp,tris(FV,FU)[:,:,0],R['hd'])[hv['u']['v']]
        # its cut edges run smooth, not along the triangles
        pos=hv['pos']; _,w_=np.unique(np.round(pos/.0001).astype('i8'),axis=0,return_inverse=True); w_=w_.ravel(); t=w_[hv['u']['lod'][0]]; e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1); e=e[e[:,0]!=e[:,1]]; ue,ct=np.unique(e,axis=0,return_counts=True); rd=ue[ct==1]; m_=w_.max()+1; Q=np.zeros((m_,3)); Q[w_]=pos; n_=np.zeros(m_); np.add.at(n_,rd.ravel(),1); ok=n_==2
        for k_ in range(26): S_=np.zeros((m_,3)); np.add.at(S_,rd[:,0],Q[rd[:,1]]); np.add.at(S_,rd[:,1],Q[rd[:,0]]); Q[ok]+=(S_[ok]/2-Q[ok])*(.60 if k_%2==0 else -.42)
        hv['pos']=Q[w_]
    sluit(uit); ander={}
    if q.get('sport'):  # what they wear in the gym and on the court, and in the wellness
        ander['sport']=sluit(stukken(['kop','mond','hand','arm']+(['been','tee','zwembroek','sneaker'] if g=='m' else ['topv','broekv','sneaker']))); ander['zwem']=sluit(stukken(['kop','mond','hand','arm','been','voet','tee' if g=='m' else 'topv','zwembroek']))
    # hair
    HA=[]
    if q.get('haar'):
        u=U['haar_'+q['haar']+'_'+g]; x,w=prox(u['bron']); p=zet(x.fit(BP),w,R); pos=p[u['v']].copy(); draadweg(u,pos,.012 if q['haar'].startswith('elvs') else .0045); c=np.array([0,R['oog'][1]+.02,R['hd'][2]+.045])
        if q.get('afro'): r=pos-c; l=np.linalg.norm(r,axis=1,keepdims=True); k=st(-.02,.05,r[:,1:2]+.5*np.maximum(0,-r[:,2:3])); pos=c+r*(1+(q['afro']-1)*np.maximum(.35,k))
        if q.get('golf'): y=pos[:,1]; k=st(R['oog'][1]-.02,R['oog'][1]-.16,y); d=pos-c; an=np.arctan2(d[:,0],d[:,2]); pos[:,0]+=k*np.sin(y*46+an*2.)*.0045*np.sign(np.cos(an*.5)+1e-6); pos[:,2]+=k*np.cos(y*41+an*3)*.0045; rr=np.hypot(d[:,0],d[:,2]); pos[:,0]+=k*d[:,0]/np.maximum(rr,.03)*.008
        if q.get('kort'): y0=R['hd'][1]-.05; k=pos[:,1]<y0; pos[k,1]=y0-(y0-pos[k,1])*q['kort']
        HA.append(dict(n='haar_'+q['haar']+'_'+g,u=u,pos=pos))
    # points of the head for the things you wear
    oog=R['oog']; ex_=bone(BP,'eye.L'); T=R['M']['head']; h=lambda v:T[:,:3]@v+T[:,3]; EL=h(ex_[0]); kop=rp[np.unique(FV)]; kop=kop[kop[:,1]>R['hd'][1]]; voorz=kop[(np.abs(kop[:,0]-EL[0])<.012)&(np.abs(kop[:,1]-EL[1])<.012)][:,2].max(); orn=kop[(np.abs(kop[:,1]-(EL[1]-.005))<.022)]; ox=orn[:,0].max(); oz=orn[np.argmax(orn[:,0])][2]; oy=EL[1]-.006
    lp=np.concatenate([o['pos'] for o in uit if not o['n'].startswith(('mond',))]); lt=[];n=0
    for o in uit:
        if o['n'].startswith('mond'): continue
        lt.append(o['u']['lod'][0]+n); n+=len(o['pos'])
    V=SP.Vlak(lp,np.concatenate(lt)); L=SP.Los()
    if HA and q['haar'] in LANG: hp=HA[0]['pos']; HA[0]['pos']=overhuid(hp,HA[0]['u']['lod'][0],V.m,.0055,hp[:,1]<R['hd'][1]-.045)
    if q.get('lokken'):
        import sluier; lk=dict(q['lokken']); lk['top']=kop[:,1].max(); u_=U['kop_'+g]; kp_=next(o for o in uit if o['n'].startswith('kop')); xy_=np.stack([u_['uv'][:,0]*2048,(1-u_['uv'][:,1])*2048],1); a_=cv2.remap(K.a.astype('f4'),(xy_[:,0]-.5).astype('f4').reshape(1,-1),(xy_[:,1]-.5).astype('f4').reshape(1,-1),cv2.INTER_LINEAR)[0]; md_=(np.abs(kp_['pos'][:,0])<.012)&(xy_[:,1]<575)&(kp_['pos'][:,2]>R['hd'][2]+.03)&(kp_['pos'][:,1]>oog[1]); o_=np.argsort(a_[md_]); lk['rand']=[float(np.interp(lk.get('huid',{}).get('lijn',2.14)-.005,a_[md_][o_],kp_['pos'][md_][o_,i_])) for i_ in(1,2)]; print('haarrand y z',lk['rand'])
        lp_,lu,LT_,lg=sluier.sluier(R,V,lk); nm_='haar_lok_'+id_; gd=lg[:,0]; wh=st(R['hd'][1]-.115,R['hd'][1]-.035,lp_[:,1]); w8=np.round(wh*255).astype(int)
        U[nm_]=dict(v=np.arange(len(lp_)),uv=eenheden.hteg(lu,10),slot=np.where(gd<.20,SLOT['haar'],np.where(gd<.50,SLOT['accent'],SLOT['extra'])) if id_=='sophie' else np.where(gd<lk.get('licht',.45),SLOT['haar'],SLOT['extra']),so=np.full(len(lp_),2),pos=lp_,nor=normalen(lp_,LT_[0]),wi=np.stack([np.full(len(lp_),ORDER.index('hd')),np.full(len(lp_),ORDER.index('body')),np.zeros(len(lp_),int),np.zeros(len(lp_),int)],1).astype('u1'),ww=np.stack([w8,255-w8,0*w8,0*w8],1).astype('u1'),lod=LT_,g=g); HA.append(dict(n=nm_,u=U[nm_],pos=lp_)); print(id_,'haar: punten',len(lp_),'driehoeken',[len(t_) for t_ in LT_])
    if q.get('wimpers',g=='f'):  # lashes: the strips of MakeHuman along both lids, their picture in a cell of the hair sheet; only close by
        xw,ww_=prox('eyelashes_eyelashes02'); pw=zet(xw.fit(BP),ww_,R); ew=eilanden(xw.fu,len(xw.uv)); uw,iw=weld(tris(xw.fv,xw.fu)); uvw=xw.uv[uw[:,1]].copy(); hoog_=np.array([pw[np.unique(xw.fv[ew==i])][:,1].mean() for i in range(4)]); isl=np.full(len(xw.uv),-1); 
        for i in range(4): isl[np.unique(xw.fu[ew==i])]=i
        global WIMPERCEL
        if WIMPERCEL is None:
            a_=cv2.imread(TX+'eyelashes_eyelashes02.png',-1)[...,3].astype('f4')/255; WIMPERCEL=len(CELLEN); ce=np.zeros((204,204),'f4')
            for (u0,u1,v0,v1),(r0,r1) in (((.071,.730,.687,.961),(0,126)),((.394,.978,.031,.274),(126,204))): t_=a_[int((1-v1)*512):int((1-v0)*512),int(u0*512):int(u1*512)]; ce[r0+2:r1-2,2:202]=np.clip(cv2.resize(t_,(200,r1-r0-4),interpolation=cv2.INTER_AREA)*(1.30 if r0==0 else .48),0,1)
            CELLEN.append(ce)
        vak_={0:(.067,.726,.419,.693,0,126),1:(.071,.730,.687,.961,0,126),2:(.394,.978,.031,.274,126,204),3:(.357,.941,.238,.480,126,204)}; cu=np.zeros((len(uw),2))
        for i,(u0,u1,v0,v1,r0,r1) in vak_.items(): k=isl[uw[:,1]]==i; cu[k,0]=(WIMPERCEL*204+2+np.clip((uvw[k,0]-u0)/(u1-u0),0,1)*200)/2048; cu[k,1]=1-(1538+r0+2+np.clip((v1-uvw[k,1])/(v1-v0),0,1)*(r1-r0-4))/HS
        pos_=pw[uw[:,0]]; nm_='haar_wimper_'+id_; nw=len(pos_); bo_=np.isin(isl[uw[:,1]],(0,1)); af_=trimesh.proximity.closest_point(V.m,pos_)[1]; af_=np.clip(af_/af_[bo_].max(),0,1); knip_=np.where(bo_,np.round((.0075+.0085*af_)/.02*255),0).astype(int)   # how far a point goes down in a blink: the tips furthest (mens.js reads it from the fourth bone)
        nn_=np.tile([0,.35,.94],(nw,1)); U[nm_]=dict(v=np.arange(nw),uv=cu,slot=np.full(nw,WIMPERSLOT),so=np.full(nw,2),pos=pos_,nor=nn_,wi=np.stack([np.full(nw,ORDER.index('hd')),np.zeros(nw,int),np.zeros(nw,int),knip_],1).astype('u1'),ww=np.stack([np.full(nw,255),np.zeros(nw,int),np.zeros(nw,int),np.zeros(nw,int)],1).astype('u1'),lod=[iw,iw[:0],iw[:0]],g=g); HA.append(dict(n=nm_,u=U[nm_],pos=pos_))
    L.k=0; nek=R['hd'][1]-.075 if g=='m' else R['hd'][1]-.085
    L.k=1
    dicht=q.get('haar') in OORDICHT
    montuur=None
    if q.get('montuur'):  # its own glasses (montuur.js): the middle of a lens, and the way of the arm close over the head to the ear
        Sk=SP.Vlak(rp,tris(FV,FU)[:,:,0]); bx=lambda y,z:np.nanmax([abs(Sk.tref([[sg*.3,y,z]],[-sg,0,0])[0][0]) for sg in(-1,1)]); mm=q['montuur']; yb=EL[1]; xm=EL[0]+.0058; z0=voorz+.0125+2.1*xm**2
        hx_=xm+.0240+.0078; yh=yb-.0060+.0105; arm=[[hx_,yh,z0-2.1*hx_**2-.0032]]; oz_=oz+.006
        for zz in np.linspace(arm[0][2]-.014,oz_+.012,5): y=yh+(yb+.0120-yh)*(arm[0][2]-zz)/(arm[0][2]-oz_); arm.append([max(hx_-.0005,bx(y,zz)+.0026),y,zz])
        sk=bx(yb+.0155,oz_); arm+=[[sk+.0026,yb+.0125,oz_],[sk+.0030,yb+.0095,oz_-.010],[bx(yb+.004,oz_-.024)+.0022,yb-.0015,oz_-.0195],[bx(yb-.014,oz_-.030)+.0020,yb-.0150,oz_-.0255],[bx(yb-.026,oz_-.030)+.0020,yb-.0270,oz_-.0265]]
        montuur=dict(x=round(float(xm),5),y=round(float(yb-.0060),5),z=round(float(z0),5),arm=[[round(float(v),5) for v in r_] for r_ in arm],**mm)
    if q.get('bril'): SP.bril(L,(EL[0],EL[1],voorz,ox-.006,oy+.008,oz+.012),q['bril'],bool(q.get('zon')),dicht)
    L.k=0
    top=max(kop[:,1].max(),*(HA[0]['pos'][:,1].max(),) if HA else (0,))
    if q.get('koptel'): SP.koptelefoon(L,top,ox-.004,oy-.008,oz+.002,mic=bool(q.get('mic')))
    if q.get('pet'): SP.pet(L,np.concatenate([kop]+[x['pos'] for x in HA]),q['pet'][0],q['pet'][1],q['pet'][2],top)
    if q.get('koord'):
        VK=V; kr='hemdkraag' in q['kl']
        if kr: w_=[o for o in uit if not o['n'].startswith(('mond','hemdkraag','kop'))]; n=0; l2=[]; 
        if kr:
            for o in w_: l2.append(o['u']['lod'][0]+n); n+=len(o['pos'])
            VK=SP.Vlak(np.concatenate([o['pos'] for o in w_]),np.concatenate(l2))
        SP.keycord(L,VK,q['koord'],q['pas'],nek=nek+(.03 if not kr else .005),yb=nek-.27,kraag=kr)
    if q.get('das'): SP.lap(L,V,-.046,.046,nek-.085,nek+.030,q['top'],.0075,9,8,vorm=lambda Y:.45+.55*np.clip((Y-nek+.085)/.07,0,1)); V=SP.Vlak(np.concatenate([lp,L.uit()[0]]),np.concatenate(lt+[L.uit()[1]+len(lp)]))
    if q.get('das'): SP.stropdas(L,V,q['das'],nek=nek+.030,tot=1.075)
    if q.get('kap'): SP.capuchon(L,V,q['top'],nek+.055,q['top']); SP.lap(L,V,-.115,.115,1.045,1.155,q['top'],.006,vorm=lambda Y:1-.30*np.clip((Y-1.06)/.095,0,1))
    if q.get('sjaal'): SP.sjaal(L,V,q['sjaal'][0],nek+.05,q['sjaal'][1])
    for sx,yk in {'jasje':((.004,1.118),(.002,.995)),'vest':((-.006,1.135),(-.006,1.03)),'blazer':((.0,1.115),(.0,1.02))}.get(next((x for x in q['kl'] if x in('jasje','vest','blazer')),''),()):
        c=V.voor([sx],[yk],.0018)[0]
        if not np.isnan(c).any(): L.add(*SP.schijf(c,.0088,.0036,'z',12,.3),slotk['knoop'],'leer','body')
    if 'hemdv' in q['kl'] and 'jasje' in q['kl']: a_,b_,c_=[next(o for o in uit if o['s']==s_) for s_ in('kop','jasje','hemdv')]; SP.boordje(L,a_['pos'],a_['u']['lod'][0],b_['pos'],b_['u']['lod'][0],c_['pos'],c_['u']['lod'][0],slotk['binnen'])
    if q.get('pareltjes'):  # the small buttons of the shirt, as far down as the jacket leaves open
        hv_=next(o['pos'] for o in uit if o['s']=='hemdv'); jv_=SP.Vlak(next(o['pos'] for o in uit if o['s']=='jasje'),next(o['u']['lod'][0] for o in uit if o['s']=='jasje')); hh_=SP.Vlak(hv_,next(o['u']['lod'][0] for o in uit if o['s']=='hemdv'))
        for y_ in np.arange(1.400,1.10,-.066):
            c=hh_.voor([.0],[y_],.0012)[0]; j_=jv_.voor([.0],[y_],0)[0]
            if np.isnan(c).any() or (not np.isnan(j_).any() and j_[2]>c[2]-.002): print('knoopje',round(y_,3),'niet',c,j_); continue
            L.add(*SP.schijf(c,.0052,.0026,'z',14,.35),q['pareltjes'],'leer','body')
    if g=='m' and 'hemd' in q['kl']: SP.riem(L,[o for o in uit if o['s']=='broek'][0],q.get('riem','#1d1e22'))
    if q.get('pochet'): 
        c=V.voor([.085],[1.335],.003)[0]; L.add([[c[0]-.022,c[1]-.008,c[2]],[c[0]+.022,c[1]-.006,c[2]-.001],[c[0]+.019,c[1]+.012,c[2]-.001],[c[0]+.006,c[1]+.006,c[2]+.002],[c[0]-.004,c[1]+.019,c[2]],[c[0]-.014,c[1]+.007,c[2]+.002],[c[0]-.021,c[1]+.012,c[2]]],[[0,1,3],[1,2,3],[0,3,5],[3,4,5],[0,5,6]],q['pochet'],'stof','body')
    armp=np.concatenate([o['pos'][o['u']['mouw']] if 'mouw' in o['u'] else o['pos'] for o in uit if o['n'].split('_')[0] in('hand','arm','hemd','jasje','trui','blousekort','blouse','blazer','vest')])
    if q.get('horloge'):  # on the wrist, just under the cuff
        hp=next(o['pos'] for o in uit if o['s']=='hand'); mw=next(o['pos'] for o in uit if o['s'] in('jasje','hemd','trui','vest')); mw=mw[(np.abs(mw[:,0]-R['wl'][0])<.07)&(mw[:,1]<R['wl'][1]+.06)]; SP.horloge(L,hp,None,R['wl'],'el',min(R['wl'][1]+.004,mw[:,1].min()-.004),q['horloge'])
    if q.get('uniform'):
        for s in(-1,1):
            x0,x1=(.052,.118) if s>0 else (-.118,-.052); SP.lap(L,V,x0,x1,1.262,1.335,q['top'],.004,5,4); SP.lap(L,V,x0-.002,x1+.002,1.318,1.342,q['top'],.0065,5,3); SP.lapboven(L,V,.092 if s>0 else -.150,.150 if s>0 else -.092,-.032,.014,q['pet'][1],.0085)
        c=V.voor([-.085],[1.37],.004)[0]; W=[c+[0,0,.004]]+[c+[np.cos(np.pi/2+i*np.pi/5)*(.018 if i%2==0 else .010),np.sin(np.pi/2+i*np.pi/5)*(.018 if i%2==0 else .010),0] for i in range(10)]; L.add(W,[[0,1+i,1+(i+1)%10] for i in range(10)],q['pet'][2],'metaal','body'); c=V.voor([.085],[1.36],.005)[0]; L.add(*SP.doos(c,[.052,.013,.004]),'#f4f4f4','leer','body')
    L.k=2
    if 'jurk' in q['kl']:
        for sx in(-1,1):
            x0=.098*sx; an=np.radians(np.linspace(-28,208,40)); c_=np.array([x0,R['hd'][1]-.235,R['hd'][2]-.005]); dr=np.stack([np.zeros_like(an),np.sin(an),np.cos(an)],1); h_=V.tref(c_+dr*.42,-dr); ok=~np.isnan(h_).any(1); h_=h_[ok]; ok=h_[:,1]>JURKLIJN-.012; h_=h_[ok]; h_[:,0]+=sx*.012*st(JURKLIJN,R['hd'][1]-.11,h_[:,1])
            if len(h_)>4: SP.koord_(L,V,h_,q.get('goud','#d4af37'),.0021)
    if 'rok' in q['kl']:  # a thin gold belt on the edge of the skirt
        ro=next(o for o in uit if o['s']=='rok'); ub=np.unique(ro['u']['lod'][0]); rp_=ro['pos'][ub]; rp_=rp_[rp_[:,1]>TAILLE-.022]; c_=np.array([0,TAILLE-.007,(rp_[:,2].min()+rp_[:,2].max())/2]); hk=np.arctan2(rp_[:,2]-c_[2],rp_[:,0]); ra=np.hypot(rp_[:,2]-c_[2],rp_[:,0]); an=np.linspace(-np.pi,np.pi,65)[:-1]; af_=np.abs(np.angle(np.exp(1j*(hk[None]-an[:,None])))); rr=np.array([np.average(ra,weights=np.exp(-(a_/.22)**2)+1e-9) for a_ in af_])+.0016
        for _ in range(4): rr=rr*.5+(np.roll(rr,1)+np.roll(rr,-1))*.25
        h_=c_+np.stack([np.cos(an)*(rr+.0016),0*an,np.sin(an)*(rr+.0016)],1)
        for dy in(-.0038,0,.0038): L.add(*SP.buis(h_+[0,dy,.0],.0032,5,True),q.get('goud','#d4af37'),'metaal','body')
    if q.get('sieraad'):
        gk=q['goud']; 
        for dy in(.020,.031): SP.armband(L,armp,R['wr'][0],'er',R['wr'][1]+dy,gk,.0015)
        for dy in(.016,.026): SP.armband(L,armp,R['wl'][0],'el',R['wl'][1]+dy,gk if dy<.02 else '#eef2f7',.0016)
        yk=R['hd'][1]-.062; SP.ketting(L,V,gk,[(-.058,yk+.006),(-.045,yk-.022),(-.028,yk-.044),(-.012,yk-.058),(0,yk-.063),(.012,yk-.058),(.028,yk-.044),(.045,yk-.022),(.058,yk+.006)],steen=(0,yk-.070,'#fcfdff'))
        if not dicht: SP.oorbel(L,ox,oy+.004,oz,gk)
    if q.get('oorb') and not dicht: SP.oorbel(L,ox,oy+.004,oz,'#d4af37','#d4af37')
    # the face
    sd=sum(ord(c)*(i+7) for i,c in enumerate(id_)); qq=dict(q); 
    if g=='m' and q.get('snor'): qq['baard']=max(q.get('baard',0),.12)
    G=gezicht(qq,K,sd); GL=lin(G)
    if q.get('scherp'): K3=groter(K,3); GL=lin(gezicht(qq,K3,sd,3))
    S_=3 if q.get('eigen') or q.get('scherp') else 1
    if q.get('eigen'): GL=lin(cv2.imread(f'/tmp/mh/w/{id_}-tegel.jpg')[...,::-1]/255.)
    if (q.get('korthaar') or q.get('lokken')) and not q.get('haarfoto'):  # the skin under the hair takes its colour, less where it is clipped short
        m_=haarmasker(q if q.get('korthaar') else dict(korthaar=q['lokken'].get('huid',{})),K); w_=m_*((.62+.34*st(1.5,2.2,K.a)) if q.get('korthaar') else .97); w_=cv2.resize(w_.astype('f4'),(TW*S_,TH*S_),interpolation=cv2.INTER_LINEAR)[...,None]; ko=.75+.5*cv2.resize(np.random.default_rng(5).random((TH*S_,TW*S_)).astype('f4'),(TW*S_,TH*S_))[...,None]; hc_=hx(q['hair'])*(.95 if q.get('lokken') else 1.); huid_=hx(q['skin']); GL=GL*(1-w_)+(hc_*.8*ko*.85+huid_*.06)*w_
    # brows: the cards of MakeHuman drawn on the skin
    if not q.get('eigen'): x,w=prox(f"eyebrows_eyebrow{q.get('wenk',1):03d}"); fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; VU=np.zeros((NV,2)); VU[FV[fl==hf].ravel()]=UV[FU[fl==hf].ravel()]
    if not q.get('eigen'): tuv=S_*hoofdxy((VU[x.ref]*x.w[...,None]).sum(1)/x.w.sum(1,keepdims=True)); al=cv2.imread(TX+x.mat['diffuse'],-1)[...,3].astype('f4')/255; u,ix=weld(tris(x.fv,x.fu)); wv_=g=='f'; d_=np.abs(tuv[:,1]-287.5*S_)/S_; tuv=tuv-np.stack([(4.3*st(48,18,d_)-1.4*st(50,74,d_))*S_*wv_,0*d_],1); n_=max(3,int(al.shape[0]*.011)|1); al=np.clip(cv2.GaussianBlur(cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n_,n_))),(0,0),n_*.22)*1.65,0,1) if wv_ else al; GL=rasteruv(GL,tuv[u[:,0]],ix,al,x.uv[u[:,1]],hx(q.get('brow',q['hair']))*(.62 if wv_ else .55),q.get('wk',.90)*(1.05 if wv_ else 1.15))
    # the line of the lashes along the upper lid
    for xy,an,d in RAND[g]:
        o=(an>-.25)&(an<np.pi+.1); pt=xy[o]; q4=4 if S_==1 else 2; B=np.zeros((TH*S_*q4,TW*S_*q4),'f4'); pp=np.round(pt*S_*q4*16).astype('i4').reshape(-1,1,2); cv2.polylines(B,[pp],False,1.,int((5 if g=='f' else 3)*S_*q4/4),cv2.LINE_AA,4); pp=np.round(xy*S_*q4*16).astype('i4').reshape(-1,1,2); B2=np.zeros_like(B); cv2.polylines(B2,[pp],True,1.,int(2*S_*q4/4),cv2.LINE_AA,4); B=np.maximum(B*(.9 if g=='f' else .62),B2*.35); B=cv2.resize(cv2.GaussianBlur(B,(0,0),1.6*S_*q4/4),(TW*S_,TH*S_),interpolation=cv2.INTER_AREA)[...,None]*1.15; B=np.clip(B,0,.95); GL=GL*(1-B)+np.array([.012,.007,.005])*B
    if S_>1:  # the rims of the eyes: as light as they are, but no redder than the cheek
        ro=np.zeros((TH*S_,TW*S_),'u1')
        for xy,an,d in RAND[g]: cv2.fillPoly(ro,[np.round(xy*S_*16).astype('i4').reshape(-1,1,2)],1,cv2.LINE_8,4)
        af=cv2.distanceTransform(1-ro,cv2.DIST_L2,5)/S_; m_=(st(13,2.5,af)*q.get('ooglid',.62))[...,None]; lu=GL@[.2126,.7152,.0722]; hd=hx(q['skin']); kl_=hd/(hd@[.2126,.7152,.0722])*lu[...,None]; GL=GL*(1-m_)+kl_*m_
    if S_>1: EIGENG[id_]=(np.clip(srgb(GL),0,1)*255+.5).astype('u1'); GL=cv2.resize(GL.astype('f4'),(TW,TH),interpolation=cv2.INTER_AREA)
    G=srgb(GL); tegels[nr]=(np.clip(G,0,1)*255+.5).astype('u1')
    bc=np.median(np.concatenate([tegels[nr][584:632,8:158].reshape(-1,3),tegels[nr][584:632,180:332].reshape(-1,3)]),0); slotk['huid']='#%02x%02x%02x'%tuple(int(v) for v in bc)   # arms and hands take the colour of the chest
    # a full beard, a moustache or a shaved head: thin shells over the skin. Their holes come from a picture of their own (a cell in the hair sheet): strands of different length
    if q.get('vol') or q.get('snor') or q.get('buzz'):
        u=U['kop_'+g]; kp=next(o for o in uit if o['n'].startswith('kop')); xy=np.stack([u['uv'][:,0]*2048,(1-u['uv'][:,1])*2048],1); nn=fn[u['v']]; lod=u['lod'][0]; lipm=1-np.clip(cv2.GaussianBlur(K.lip.astype('f4'),(0,0),1.2)*2.2,0,1); DL=[]
        def schil(mk,dik,lagen,zak,vak):
            x0,x1,y0,y1=vak; c=len(CELLEN); S=204; gx,gy=np.meshgrid(x0+(np.arange(S)+.5)/S*(x1-x0),y0+(np.arange(S)+.5)/S*(y1-y0)); M=np.clip(cv2.remap(mk.astype('f4'),(gx-.5).astype('f4'),(gy-.5).astype('f4'),cv2.INTER_LINEAR),0,1); rg=np.random.default_rng(c*17+5); n=rg.random((S,S)).astype('f4'); n=np.clip((cv2.GaussianBlur(n,(0,0),.55)-.5)*2.1+.5,0,1); CELLEN.append(np.clip(M*1.3,0,1)**.8*(.30+.70*n)*(M>.02))
            mv=cv2.remap(mk.astype('f4'),(xy[:,0]-.5).astype('f4').reshape(1,-1),(xy[:,1]-.5).astype('f4').reshape(1,-1),cv2.INTER_LINEAR)[0]; ok=(xy[:,0]>=x0-.5)&(xy[:,0]<=x1+.5)&(xy[:,1]>=y0-.5)&(xy[:,1]<=y1+.5)&(xy[:,1]<575); t=lod[(mv[lod]>.03).any(1)&ok[lod].all(1)]; use=np.unique(t); mp=-np.ones(len(mv),int); mp[use]=np.arange(len(use)); t=mp[t]; P0,N0,M0=kp['pos'][use],nn[use],mv[use]; q0=xy[use]
            uvc=np.stack([(c*S+2+np.clip((q0[:,0]-x0)/(x1-x0),0,1)*(S-4))/2048,1-(1538+2+np.clip((q0[:,1]-y0)/(y1-y0),0,1)*(S-4))/HS],1); dr=N0+np.array([0,-zak,0]); dr/=np.linalg.norm(dr,axis=1,keepdims=True); sp=[];tt=[];al=[]
            for i in range(lagen): f=(i+.6)/lagen; sp.append(P0+dr*(dik*f*(.25+.75*np.clip(M0*1.2,0,1)))[:,None]); tt.append(t+i*len(use)); al.append(np.full(len(use),.10+.72*f))
            DL.append((np.concatenate(sp),np.concatenate(tt),np.concatenate(al),np.tile(uvc,(lagen,1)),len(t),lagen))
        if q.get('vol'): schil(K.bm*(K.a<.60)*lipm,q['vol'],7,.55,(168,341,86,489))
        if q.get('snor'): a,x,z=K.a,K.x,K.z; schil(np.exp(-np.maximum(0,(x-.40)/.11)**2)*st(.06-.55*np.maximum(0,x-.12)**1.5,.17-.45*np.maximum(0,x-.12)**1.5,a)*st(.47-.50*np.maximum(0,x-.05)**1.3,.33-.50*np.maximum(0,x-.05)**1.3,a)*(z>-.62)*K.kop*lipm,.0120,8,.95,(178,262,222,353))
        if q.get('buzz'): a,x=K.a,K.x; bb=cv2.GaussianBlur(np.clip((lin(smp(q['huidtex']+'_bare.jpg',K))@[.21,.72,.07]-lin(smp(q['huidtex']+'.jpg',K))@[.21,.72,.07])*6,0,1).astype('f4'),(0,0),2.5)*(a>.2)*K.kop*(1-np.clip(cv2.GaussianBlur(K.oor.astype('f4'),(0,0),2)*1.6,0,1)); schil(np.clip(bb*1.2,0,1),.0050,4,.1,(0,196,0,575))
        n=0; tr=[]; blok=[]; w=0
        for d_ in DL: tr.append(d_[1]+n); n+=len(d_[0]); blok.append([w,d_[4],d_[5]]); w+=d_[4]*d_[5]
        HA.append(dict(n='schil',u=None,pos=np.concatenate([d_[0] for d_ in DL]),tri=np.concatenate(tr),al=np.concatenate([d_[2] for d_ in DL]),uv=np.concatenate([d_[3] for d_ in DL]),blok=blok))
    kort=korthaar(id_,q,g,K,uit,fn,R,EIGENG.get(id_) if q.get('haarfoto') else None) if q.get('korthaar') else None
    return dict(id=id_,ander=ander,q=q,R=R,BP=BP,uit=uit,haar=HA,los=L.uit(),slot=slotk,fn=fn,rp=rp,oog=EL,kort=kort,montuur=montuur)
def haarmasker(q,K):  # where short hair grows on a tile: a round hairline over the forehead, the temples, a sideburn, round the ear, the nape. a: height (eyes 1, mouth 0), x: sideways, z: to the back
    if q.get('haarfoto'): m=np.zeros((TH,TW)); m[:575]=np.load('/tmp/mh/w/'+q['haarfoto'])['m']/255.; return m
    a,x,z=K.a,K.x,K.z; kh=q['korthaar']; aL=kh.get('lijn',2.30)-kh.get('boog',.28)*(x/.9)**2.5; zL=kh.get('slaap',-1.04)-.10*st(1.9,1.0,a); s1=st(aL-.05,aL+.05,a)*st(-.2,.0,-z+.9); s2=st(zL+.06,zL-.06,z)*st(1.10,1.22,a); s3=st(zL+.05,zL-.05,z)*st(-1.42,-1.30,z)*st(.52,.74,a); s4=st(-1.96,-2.12,z)*st(-.22,.04,a)
    return np.clip(cv2.GaussianBlur((np.maximum.reduce([s1,s2,s3*(a<1.25),s4])*K.kop).astype('f4'),(0,0),.8),0,1)
def fijner(t,*V):  # every triangle in four
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); es=np.sort(e,1); ue,inv=np.unique(es,axis=0,return_inverse=True); inv=inv.ravel(); n=len(V[0]); m=(inv+n).reshape(3,-1); a,b,c=t.T; ab,bc,ca=m; return np.concatenate([np.stack([a,ab,ca],1),np.stack([ab,b,bc],1),np.stack([ca,bc,c],1),np.stack([ab,bc,ca],1)]),*[np.concatenate([v,(v[ue[:,0]]+v[ue[:,1]])/2]) for v in V]
def korthaar(id_,q,g,K,uit,fn,R,plaat=None):  # hair of a few centimetres: shells over the scalp (vacht.js); how long it is and which way it lies, per point
    kh=q['korthaar']; u=U['kop_'+g]; kp=next(o for o in uit if o['n'].startswith('kop')); xy=np.stack([u['uv'][:,0]*2048,(1-u['uv'][:,1])*2048],1); mk=haarmasker(q,K); sm=lambda m,xy:cv2.remap(m.astype('f4'),(xy[:,0]-.5).astype('f4').reshape(1,-1),(xy[:,1]-.5).astype('f4').reshape(1,-1),cv2.INTER_LINEAR)[0]
    hl=xy[:,1]<575; M=sm(cv2.dilate(mk.astype('f4'),np.ones((7,7))),xy)*hl; t=u['lod'][0]; t=t[(M[t]>.05).any(1)&hl[t].all(1)]; use=np.unique(t); mp=-np.ones(len(M),int); mp[use]=np.arange(len(use)); t,P0,N0,xy=fijner(mp[t],kp['pos'][use],fn[u['v']][use],xy[use]); N0/=np.linalg.norm(N0,axis=1,keepdims=True)
    if q.get('haarfoto'):
        for rand2 in range(2): m0,a0,z0=sm(mk,xy),sm(K.a,xy),sm(K.z,xy); se=(m0[t].min(1)<.93)&(m0[t].max(1)>.02)&(a0[t].max(1)>1.45)&(z0[t].max(1)>-1.5); t2,P0,N0,xy=fijner(t[se],P0,N0,xy); t=np.concatenate([t[~se],t2])
        N0/=np.linalg.norm(N0,axis=1,keepdims=True)
    M2=None if plaat is None else sm(cv2.GaussianBlur(mk.astype('f4'),(0,0),5.5),xy); M=sm(mk,xy); M=M if plaat is None else st(.36,.96,M); a,x,z=sm(K.a,xy),sm(K.x,xy),sm(K.z,xy); top=st(*kh.get('hoog',(1.45,2.55)),a)**1.25; laag=.34+.66*st(1.05,1.7,a); laag=np.where(z<-2.,.34+.66*st(-.1,1.3,a),laag); lang=(kh['zij']*laag*(1-top)+kh['top']*top)*((.35+.65*st(.1,1.,M)) if plaat is None else (.10+.90*st(.42,.97,M2))); mx=max(kh['top'],kh['zij'])
    vol=None
    if q.get('haarfoto'):
        dz=np.load('/tmp/mh/w/'+q['haarfoto']); 
        if 'd' in dz: vm=np.zeros((TH,TW),'f4'); vm[:575]=dz['d']/255.; vol=np.clip((sm(vm,xy)-.20)/.80,0,1); Mr=sm(mk,xy); lang=(kh['zij']*(.22+.78*vol)*(1-top)+kh['top']*top)*(.12+.88*st(.10,.62,M2/np.maximum(.20+.80*vol,.3))); M=np.clip(st(.05,.60,Mr/np.maximum(.20+.80*vol,.3)),0,1)*(.16+.84*st(.0,.72,vol)); wf_=st(1.50,1.75,a)*st(-1.45,-1.15,z); mb=sm(cv2.GaussianBlur((mk/np.maximum(vm,.2)).clip(0,1).astype('f4'),(0,0),7.5),xy); Mv=st(.26,1.0,mb); M=M*(1-wf_)+np.minimum(M,.10+.90*Mv)*wf_; lang=lang*(1-wf_*(1-(.30+.70*st(.35,1.0,mb)))); rz=wf_*(1-st(.45,1.0,mb))
    voor=st(-1.1,.0,z)*top; C=np.zeros_like(P0); C[:,2]=kh.get('voor',.55)*top; C[:,1]+=kh.get('op',.25)*voor-.55*(1-top); C[:,0]+=kh.get('zijwaarts',.18)*top
    if vol is not None: C*=(1-.72*rz)[:,None]
    C-=N0*(C*N0).sum(1,keepdims=True); C*=(.45+.55*top)[:,None]; C=np.clip(C,-1,1)
    rg=np.random.default_rng(3); hc=srgb(hx(q['hair'])); kl=np.clip(hc[None]*(1+.10*(rg.random((len(M),1))-.5)),0,1)
    if kh.get('licht'): kl=kl*(1-top[:,None]*.5)+srgb(hx(kh['licht']))*top[:,None]*.5
    if plaat is not None: pk=cv2.GaussianBlur(plaat,(0,0),2.2); f=(xy*3).astype('f4'); kp_=np.stack([cv2.remap(pk[...,i],(f[:,0]-.5).reshape(1,-1),(f[:,1]-.5).reshape(1,-1),cv2.INTER_LINEAR)[0] for i in range(3)],1)/255.; w_=st(.55,.95,M)[:,None]; kl=kl*(1-w_)+np.minimum(kp_*kh.get('plaat',1.),hc*2.2)*w_
    if vol is not None: dn=(1-st(.0,.85,vol))[:,None]*.62; dn=np.clip(dn*1.6,0,1); kl=np.minimum(kl,hc*1.35)*(1-dn)+np.minimum(kp_*.80,hc*2.6)*dn
    t=t[(M[t]>.02).any(1)]; use=np.unique(t); mp=-np.ones(len(M),int); mp[use]=np.arange(len(use)); print(id_,'kort haar: driehoeken',len(t),'punten',len(use))
    return dict(pos=P0[use],nor=N0[use],kam=C[use],lang=np.clip(lang[use]/mx,0,1),kl=np.c_[kl[use],np.clip(M[use],0,1)],ix=mp[t],max=mx,haar=kh.get('haar',.0010),lagen=kh.get('lagen',16),pluk=kh.get('pluk',0))
