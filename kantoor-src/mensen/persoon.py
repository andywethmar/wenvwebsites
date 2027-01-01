import sys; sys.path[:0]=['/tmp/mh/w']
from mensen import *
import trimesh
U,BD,KRAAG,ZOOM=pickle.load(open('/tmp/mh/w/eenheden.pkl','rb')); KM,KF=pickle.load(open('/tmp/mh/w/kaart.pkl','rb')); KA={'m':KM,'f':KF}
from eenheden import onderjas
import eenheden; eenheden.ZOOM.update(ZOOM)
PROX={}
def prox(n):
    if n not in PROX: x=Proxy(n); w=x.skin(); w/=w.sum(1,keepdims=True); PROX[n]=(x,w)
    return PROX[n]
def rasteruv(tile,tuv,tri,src,su,kl,sterk=1.):  # draw a textured mesh (alpha) into a tile: kl linear colour
    H,W=tile.shape[:2]; lay=np.zeros((H*2,W*2),'f4'); sh=src.shape
    for t in tri:
        a=(tuv[t]*2).astype('f4'); b=np.stack([su[t][:,0]*sh[1],(1-su[t][:,1])*sh[0]],1).astype('f4'); x0,y0=np.floor(a.min(0)).astype(int)-1; x1,y1=np.ceil(a.max(0)).astype(int)+2
        if x1-x0>160 or y1-y0>160: continue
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
CELLEN=[]
def zonderlok(n,lok):  # leave out loose locks of a head of hair: pieces that hang on their own, counted from the widest
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    u=U[n]; q=u['pos']; _,inv=np.unique(np.round(q/.0002).astype('i8'),axis=0,return_inverse=True); inv=inv.ravel(); t=u['lod'][0]; w=inv[t]; e=np.concatenate([w[:,[0,1]],w[:,[1,2]]]); nc,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(inv.max()+1,)*2),directed=False); lp=lab[inv]
    br=[(-np.ptp(q[np.unique(t[lp[t[:,0]]==c])][:,0]) if (lp[t[:,0]]==c).any() else 9.) for c in range(nc)]; ord_=np.argsort(br); weg=[ord_[i] for i in lok]; u['lod']=[l[~np.isin(lp[l[:,0]],weg)] for l in u['lod']]; return [(int(c),round(-br[c],3)) for c in ord_]
zonderlok('haar_long01_f',(9,10,11,12))
OORDICHT=('long01','elvs_french_braid_variation','elvs_reverse_french_braid_bun','toigo_curled_under_bob','toigo_blunt_bob_with_bangs')   # hair over the ears
LANG=('long01','elvs_french_braid_variation','toigo_curled_under_bob','toigo_blunt_bob_with_bangs','ponytail01')   # hair that reaches the neck
EIGEN=[('nose/nose-scale-horiz',.30),('nose/nose-scale-vert',.30),('nose/nose-hump',.28),('nose/nose-volume',.22),('mouth/mouth-scale-horiz',.30),('mouth/mouth-scale-vert',.22),('chin/chin-width',.30),('chin/chin-height',.30),('chin/chin-prominent',.25),('lr:eyes/eye-scale',.16),('lr:cheek/cheek-bones',.30),('lr:cheek/cheek-volume',.28),('forehead/forehead-scale-vert',.25),('head/head-scale-horiz',.22),('head/head-fat',.16),('lr:ears/ear-scale',.25),('neck/neck-scale-horiz',.18),('mouth/mouth-lowerlip-volume',.25),('mouth/mouth-upperlip-volume',.22)]
def maak(id_,q,nr,tegels):
    g=q['g']; b=dict(GEM[g]); ex=dict(b.pop('extra',{})); ex.update(q.get('ex',{})); lk=q.get('lach',1.); 
    for k,v in LACH.items(): ex[k]=v*(1. if lk is True else lk if lk!=1. else 1.)
    if g=='f':  # softer than the neutral face: a narrower jaw and nose, bigger eyes, fuller lips
        for k,v in {'chin/chin-width-decr':.30,'chin/chin-height-decr':.22,'chin/chin-prominent-decr':.15,'chin/chin-jaw-drop-decr':.25,'nose/nose-scale-horiz-decr':.30,'nose/nose-scale-vert-decr':.18,'nose/nose-volume-decr':.25,'nose/nose-hump-decr':.25,'lr:eyes/eye-scale-incr':.34,'mouth/mouth-lowerlip-volume-incr':.34,'mouth/mouth-upperlip-volume-incr':.30,'lr:cheek/cheek-bones-incr':.22,'neck/neck-scale-horiz-decr':.35,'eyebrows/eyebrows-trans-up':.22,'head/head-scale-horiz-decr':.10,'forehead/forehead-nubian-incr':.10}.items(): ex[k]=ex.get(k,0)+v
    if id_ not in('andy','alex'):  # everybody a face of their own
        rg=np.random.default_rng(sum(ord(c)*(37**i) for i,c in enumerate(id_))%2**32)
        for nm,am in EIGEN:
            v=float(np.clip(rg.normal(),-1.6,1.6))*am; k=nm+('-incr' if v>0 else '-decr'); ex[k]=ex.get(k,0)+abs(v)
        for (p_,n_),am in ((('eyes/%s-eye-trans-out','eyes/%s-eye-trans-in'),.2),(('eyes/%s-eye-corner2-up','eyes/%s-eye-corner2-down'),.25)):
            v=float(np.clip(rg.normal(),-1.6,1.6))*am
            for s_ in 'lr': ex[(p_ if v>0 else n_)%s_]=abs(v)
        v=float(rg.normal())*.22; ex['eyebrows/eyebrows-trans-up' if v>0 else 'eyebrows/eyebrows-trans-down']=abs(v)
    b.update(q['bod']); BP=body(**b,extra=ex); R=retarget(BP,smal=SMAL[g]); rp=zet(BP,WN,R); grond=0.; K=KA[g]; 
    fn=normalen(rp,tris(FV,FU)[:,:,0]); delen_=[]; pal=[]; 
    def kleur(h): 
        h=h.lower(); 
        if h not in pal: pal.append(h)
        return pal.index(h)
    huid=q['skin']; slotk={'huid':huid,'gezicht':'#ffffff','top':q['top'],'binnen':q.get('binnen','#f4f1ea'),'broek':q.get('broek','#2b2f3a'),'riem':q.get('riem','#1d1e22'),'schoen':q.get('schoen','#2a2b30'),'zool':q.get('zool','#1d1c1a' if q.get('schoen','#2a2b30')!=SN else '#ffffff'),'haar':q['hair'],'oog':'#ffffff','wit':'#ffffff','zwem':q.get('zwem',q['top']),'knoop':q.get('knoop','#2a2622'),'mond':'#7a2f2c','accent':q.get('accent',q['top']),'extra':'#888888'}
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
            if s in('kop','arm','romp','been'): inn=weg[u['v']]; pos[inn]-=fn[u['v']][inn]*(.011 if s!='kop' else .009)
            if s=='kop' and q.get('haar') in OORDICHT:
                E0=R['oog']; a=np.abs(pos[:,0]); hg=np.abs(pos[:,1]-E0[1]+.005); oz_=pos[np.argmax(np.where(hg<.022,a,0)),2]; x0=a[(hg<.030)&(pos[:,2]>oz_+.018)&(pos[:,2]<oz_+.034)].max(); k=(pos[:,1]>E0[1]-.085)&(pos[:,1]<E0[1]+.045)&(np.abs(pos[:,2]-oz_+.006)<.036)&(a>x0-.004); pos[k,0]=np.sign(pos[k,0])*(x0-.004+.16*(a[k]-x0+.004))
            if s=='hemdkraag':
                _,w_=np.unique(np.round(pos/.0001).astype('i8'),axis=0,return_inverse=True); w_=w_.ravel(); t=w_[u['lod'][0]]; e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1); ue,ct=np.unique(e,axis=0,return_counts=True); rd=ue[ct==1]; m_=w_.max()+1; Q=np.zeros((m_,3)); Q[w_]=pos; n_=np.zeros(m_); np.add.at(n_,rd.ravel(),1); ok=n_==2
                for k_ in range(14): S_=np.zeros((m_,3)); np.add.at(S_,rd[:,0],Q[rd[:,1]]); np.add.at(S_,rd[:,1],Q[rd[:,0]]); Q[ok]+=(S_[ok]/2-Q[ok])*(.55 if k_%2==0 else -.40)
                pos=Q[w_]
            r.append(dict(n=s+'_'+g,u=u,pos=pos,s=s))
        return r
    def sluit(r):
        for o in r:
            if o['s']=='jurk': h_=[x for x in r if x['s'] in('kop','arm','romp')]; o_=np.cumsum([0]+[len(x['pos']) for x in h_]); o['pos']=overhuid(o['pos'],o['u']['lod'][0],trimesh.Trimesh(np.concatenate([x['pos'] for x in h_]),np.concatenate([x['u']['lod'][0]+a for x,a in zip(h_,o_)]),process=False),.0048,st(R['hd'][1]-.20,R['hd'][1]-.165,o['pos'][:,1]))   # only the straps: the front stays as smooth as it is
        kl=[o for o in r if (o['s'] in STUK and o['s'] not in('schoen','sneaker','hemdkraag')) or o['s']=='zwembroek']
        if kl: onderhuid([o for o in r if o['s'] in('kop','arm','romp','been')],kl)
        br=[o for o in r if o['s'] in('broek','broekv','zwembroek')]; bo=[o for o in r if o['s'] in STUK and o['s'] not in('schoen','sneaker','hemdkraag','broek','broekv','jurk','hemdv')]
        if br and bo: (onderhuid(bo,br) if bo[0]['s']=='hemd' else onderhuid(br,bo))   # a shirt goes into the trousers, everything else falls over them
        return r
    uit=stukken(E)
    # everything that is worn must stay clear of what is under it: the shirt under a jacket goes in
    if 'jasje' in q['kl'] and 'hemdv' in q['kl']:
        for o in uit:
            if o['n'].startswith('hemdv'): hv=o
            if o['n'].startswith('jasje'): jj=o
        x,w=prox(hv['u']['bron']); ps=glad(zet(x.fit(BP),w,R),x.fv,w); hv['pos']=onderjas(ps,KRAAG[g],jj['pos'],jj['u']['lod'][0],rp,tris(FV,FU)[:,:,0],R['hd'])[hv['u']['v']]
    sluit(uit); ander={}
    if q.get('sport'):  # what they wear in the gym and on the court, and in the wellness
        ander['sport']=sluit(stukken(['kop','mond','hand','arm']+(['been','tee','zwembroek','sneaker'] if g=='m' else ['topv','broekv','sneaker']))); ander['zwem']=sluit(stukken(['kop','mond','hand','arm','been','voet','tee' if g=='m' else 'topv','zwembroek']))
    # hair
    HA=[]
    if q.get('haar'):
        u=U['haar_'+q['haar']+'_'+g]; x,w=prox(u['bron']); p=zet(x.fit(BP),w,R); pos=p[u['v']].copy(); c=np.array([0,R['oog'][1]+.02,R['hd'][2]+.045])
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
    L.k=0; nek=R['hd'][1]-.075 if g=='m' else R['hd'][1]-.085
    L.k=1
    dicht=q.get('haar') in OORDICHT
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
    if g=='m' and 'hemd' in q['kl']: SP.riem(L,[o for o in uit if o['s']=='broek'][0],q.get('riem','#1d1e22'))
    if q.get('pochet'): 
        c=V.voor([.085],[1.335],.003)[0]; L.add([[c[0]-.022,c[1]-.008,c[2]],[c[0]+.022,c[1]-.006,c[2]-.001],[c[0]+.019,c[1]+.012,c[2]-.001],[c[0]+.006,c[1]+.006,c[2]+.002],[c[0]-.004,c[1]+.019,c[2]],[c[0]-.014,c[1]+.007,c[2]+.002],[c[0]-.021,c[1]+.012,c[2]]],[[0,1,3],[1,2,3],[0,3,5],[3,4,5],[0,5,6]],q['pochet'],'stof','body')
    armp=np.concatenate([o['pos'] for o in uit if o['n'].split('_')[0] in('hand','arm','hemd','jasje','trui','blouse','blazer','vest')])
    if q.get('horloge'):  # on the wrist, just under the cuff
        hp=next(o['pos'] for o in uit if o['s']=='hand'); mw=next(o['pos'] for o in uit if o['s'] in('jasje','hemd','trui','vest')); mw=mw[(np.abs(mw[:,0]-R['wl'][0])<.07)&(mw[:,1]<R['wl'][1]+.06)]; SP.horloge(L,hp,None,R['wl'],'el',min(R['wl'][1]+.004,mw[:,1].min()-.004),q['horloge'])
    if q.get('uniform'):
        for s in(-1,1):
            x0,x1=(.052,.118) if s>0 else (-.118,-.052); SP.lap(L,V,x0,x1,1.262,1.335,q['top'],.004,5,4); SP.lap(L,V,x0-.002,x1+.002,1.318,1.342,q['top'],.0065,5,3); SP.lapboven(L,V,.092 if s>0 else -.150,.150 if s>0 else -.092,-.032,.014,q['pet'][1],.0085)
        c=V.voor([-.085],[1.37],.004)[0]; W=[c+[0,0,.004]]+[c+[np.cos(np.pi/2+i*np.pi/5)*(.018 if i%2==0 else .010),np.sin(np.pi/2+i*np.pi/5)*(.018 if i%2==0 else .010),0] for i in range(10)]; L.add(W,[[0,1+i,1+(i+1)%10] for i in range(10)],q['pet'][2],'metaal','body'); c=V.voor([.085],[1.36],.005)[0]; L.add(*SP.doos(c,[.052,.013,.004]),'#f4f4f4','leer','body')
    L.k=2
    if q.get('sieraad'):
        gk=q['goud']; 
        for dy in(.018,.027,.036): SP.armband(L,armp,R['wr'][0],'er',R['wr'][1]+dy,gk,.0015)
        for dy in(.016,.026): SP.armband(L,armp,R['wl'][0],'el',R['wl'][1]+dy,gk if dy<.02 else '#eef2f7',.0016)
        yk=R['hd'][1]-.062; SP.ketting(L,V,gk,[(-.058,yk+.006),(-.045,yk-.022),(-.028,yk-.044),(-.012,yk-.058),(0,yk-.063),(.012,yk-.058),(.028,yk-.044),(.045,yk-.022),(.058,yk+.006)],steen=(0,yk-.070,'#fcfdff'))
        if not dicht: SP.oorbel(L,ox,oy+.004,oz,gk)
    if q.get('oorb') and not dicht: SP.oorbel(L,ox,oy+.004,oz,'#d4af37','#d4af37')
    # the face
    sd=sum(ord(c)*(i+7) for i,c in enumerate(id_)); qq=dict(q); 
    if g=='m' and q.get('snor'): qq['baard']=max(q.get('baard',0),.12)
    G=gezicht(qq,K,sd); GL=lin(G)
    # brows: the cards of MakeHuman drawn on the skin
    x,w=prox(f"eyebrows_eyebrow{q.get('wenk',1):03d}"); fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; VU=np.zeros((NV,2)); VU[FV[fl==hf].ravel()]=UV[FU[fl==hf].ravel()]
    tuv=hoofdxy((VU[x.ref]*x.w[...,None]).sum(1)/x.w.sum(1,keepdims=True)); al=cv2.imread(TX+x.mat['diffuse'],-1)[...,3].astype('f4')/255; u,ix=weld(tris(x.fv,x.fu)); GL=rasteruv(GL,tuv[u[:,0]],ix,al,x.uv[u[:,1]],hx(q.get('brow',q['hair']))*.55,q.get('wk',.9)*1.15)
    # the line of the lashes along the upper lid
    for xy,an,d in RAND[g]:
        o=(an>-.25)&(an<np.pi+.1); pt=xy[o]; B=np.zeros((TH*4,TW*4),'f4'); pp=np.round(pt*4*16).astype('i4').reshape(-1,1,2); cv2.polylines(B,[pp],False,1.,int(5 if g=='f' else 3),cv2.LINE_AA,4); pp=np.round(xy*4*16).astype('i4').reshape(-1,1,2); B2=np.zeros_like(B); cv2.polylines(B2,[pp],True,1.,2,cv2.LINE_AA,4); B=np.maximum(B*(.9 if g=='f' else .62),B2*.35); B=cv2.resize(cv2.GaussianBlur(B,(0,0),1.6),(TW,TH),interpolation=cv2.INTER_AREA)[...,None]*1.15; B=np.clip(B,0,.95); GL=GL*(1-B)+np.array([.012,.007,.005])*B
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
    return dict(id=id_,ander=ander,q=q,R=R,BP=BP,uit=uit,haar=HA,los=L.uit(),slot=slotk,fn=fn,rp=rp,oog=EL)
