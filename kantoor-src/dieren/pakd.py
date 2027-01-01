# the animals into one file (dieren.bin) and a picture each: body, nails, collar, tongue, teeth, whiskers and eyes, with the bones they follow
from inpakd import *
import pickle, trimesh, gzip, json, struct
from persoon import _oct
BOT=['bekken','rug1','rug2','nek','kop','kaak','tong','oorL','oorR','st1','st2','st3','st4','vbL','voL','vpL','vbR','voR','vpR','abL','aoL','amL','atL','abR','aoR','amR','atR','ogL','ogR','tnL','tnR']
OUDER={'rug1':'bekken','rug2':'rug1','nek':'rug2','kop':'nek','kaak':'kop','tong':'kaak','oorL':'kop','oorR':'kop','st1':'bekken','st2':'st1','st3':'st2','st4':'st3','vbL':'rug2','voL':'vbL','vpL':'voL','vbR':'rug2','voR':'vbR','vpR':'voR','abL':'bekken','aoL':'abL','amL':'aoL','atL':'amL','abR':'bekken','aoR':'abR','amR':'aoR','atR':'amR','ogL':'kop','ogR':'kop','tnL':'vpL','tnR':'vpR'}
BI={k:i for i,k in enumerate(BOT)}
TEEN={'golden':[(.084,0,.168,.0142,.038,'vp',.0228),(.079,0,-.293,.0134,.034,'at',.0212)],'teckel':[(.0495,0,.1160,.0108,.0260,'vp',.0170),(.0455,0,-.1535,.0098,.0230,'at',.0154)]}
class Extra:
    def __init__(s): s.p=[];s.n=[];s.uv=[];s.t=[];s.w=[];s.g=[];s.k=[];s.l=[];s.c=0
    def add(s,p,t,uv,w,ruw,soort=0,lod=0,n=None):  # w: bone name, or (index, weight) rows; lod: the last level it is still drawn
        p=np.asarray(p,'f8'); t=np.asarray(t,int); m=trimesh.Trimesh(p,t,process=False); n=m.vertex_normals.copy() if n is None else n; s.p.append(p); s.n.append(n); s.uv.append(np.broadcast_to(np.asarray(uv,'f8'),(len(p),2))); s.t.append((t+s.c,lod)); s.c+=len(p)
        if isinstance(w,str): a=np.zeros((len(p),4),int); b=np.zeros((len(p),4)); a[:,0]=BI[w]; b[:,0]=1; w=(a,b)
        s.w.append(w); s.g.append(np.full(len(p),ruw)); s.k.append(np.full(len(p),soort))
def strook(i,e=112,S=1024): return ((2*e+(i+.5)*e/2)/S,(e*.5)/S)   # a colour of the strip: 0 leather, 1 brass, 2 tongue, 3 nail, 4 whisker, 5 tooth
def oogvak(i,e=112,S=1024): return lambda u,v:np.stack([(i*e+e*(.5+.48*u))/S,(e*(.5+.48*v))/S],1)
def kegel(pts,r,n=6):  # a tapering tube along points
    import spullen as SP
    return SP.buis(pts,r,n)
def top4(W):
    X=np.stack([W[k] if k in W else 0*W['kop'] for k in BOT],1); ix=np.argsort(-X,1)[:,:4]; w=np.take_along_axis(X,ix,1); w/=w.sum(1,keepdims=True); q=np.round(w*255).astype(int); q[:,0]+=255-q.sum(1); return ix.astype('u1'),q.astype('u1')
def veren(naam,m,ix4,w4,s):  # locks that hang from the long places of a coat: ribbons of five pieces; the hairs on them come from a picture of strands
    p,n,W,q=m['p'],m['n'],m['W'],m['q']; g=np.random.default_rng(21); r=regio(W); y,z=p[:,1],p[:,2]; R=[]; zij_=np.sign(p[:,0])
    if naam=='golden': R=[('staart',r['staart']*st(.30,-.15,n[:,1]),92,(.085,.135),(.0,-1.,-.42),.022),('dij',(W['abL']+W['abR']+r['bekken'] if 'bekken' in r else W['abL']+W['abR'])*st(-.15,-.6,n[:,2])*st(.20,.25,y),66,(.060,.095),(0,-1.,-.55),.022),('aol',(W['aoL']+W['aoR'])*st(-.2,-.6,n[:,2])*st(.17,.20,y),30,(.040,.060),(0,-1.,-.5),.016),('arm',(W['voL']+W['voR'])*st(-.2,-.6,n[:,2])*st(.115,.15,y),54,(.040,.068),(0,-1.,-.62),.016),('elle',(W['vbL']+W['vbR'])*st(-.1,-.5,n[:,2])*st(.34,.30,y),24,(.05,.07),(0,-1.,-.5),.020),('buik',(W['rug1']+W['rug2']+W['bekken'])*st(-.45,-.8,n[:,1]),84,(.045,.070),(0,-.9,-.75),.024),('bef',(W['rug2']+W['nek'])*st(.25,.7,n[:,2])*st(.30,.34,y)*st(.60,.54,y),80,(.055,.085),(0,-1.,.12),.024),('kraag',W['nek']*st(.3,.7,np.abs(n[:,0]))*st(.46,.50,y),60,(.050,.070),(0,-.9,-.6),.024),('oor',(W['oorL']+W['oorR'])*st(.690,.655,y)*st(-.2,.3,zij_*n[:,0]+.2),44,(.022,.036),(0,-1.,-.1),.014)]
    if naam=='teckel': R=[('oor',(W['oorL']+W['oorR'])*st(.178,.155,y),46,(.014,.024),(0,-1.,-.05),.0085),('bef',(W['rug2']+W['nek'])*st(.3,.7,n[:,2])*st(.080,.095,y)*st(.175,.160,y),34,(.014,.022),(0,-1.,.15),.0080),('staart',r['staart']*st(.3,-.2,n[:,1]),30,(.014,.022),(0,-1.,-.6),.0075),('buik',(W['rug1']+W['rug2'])*st(-.5,-.85,n[:,1]),30,(.010,.016),(0,-.8,-.8),.0080)]
    if naam.startswith('kat'): R=[('wang',W['kop']*st(.45,.8,np.abs(n[:,0]))*st(.290,.283,y)*st(.150,.160,z)*st(.182,.172,z),22,(.010,.015),(0,-.9,-.6),.0060),('bef',(W['rug2']+W['nek'])*st(.45,.8,n[:,2])*st(.165,.180,y)*st(.255,.24,y),30,(.012,.018),(0,-1.,.1),.0070)]
    P,N_,U1,U2,I,I4,W4=[],[],[],[],[],[],[]; k=6
    for nm,w,aant,(l0,l1),rich,br in R:
        w=np.clip(w,0,None)**1.5; 
        if w.sum()<=0: print('geen plek',nm); continue
        # spread: take the point that lies furthest from the ones already chosen, among a random handful
        kand=g.choice(len(p),size=min(len(p),aant*14),p=w/w.sum()); gek=[kand[0]]; dm=np.linalg.norm(p[kand]-p[kand[0]],axis=1)
        for _ in range(aant-1): i=int(np.argmax(dm)); gek.append(kand[i]); dm=np.minimum(dm,np.linalg.norm(p[kand]-p[kand[i]],axis=1))
        for j in gek:
            no=n[j]/np.linalg.norm(n[j]); G_=np.array(rich,'f8'); G_[0]+=.18*np.sign(p[j,0])*abs(no[0]); G_=nrm(G_+g.normal(0,.13,3)); L_=l0+(l1-l0)*g.random(); d=nrm(no*.75+G_*.8); c=p[j]-no*.002*s**.5; zijd=nrm(np.cross(d,np.array([1.,0,0]))) if g.random()<.62 else nrm(np.cross(d,nrm(no+g.normal(0,.35,3)+1e-3))); b0=br*(.75+.5*g.random()); u0=g.integers(0,4)/4.; base=len(P); golf=g.normal(0,.10); uvj=m['uv'][j]
            for i in range(k):
                t=i/(k-1); hb=b0*(.55+.45*min(1,t*3))*(1-.55*t**2.2)*.5; o=nrm(no*.45+np.array([0,.25,0])+d*.15)
                for sgn in(-1,1): P.append(c+zijd*hb*sgn); N_.append(nrm(o+zijd*sgn*.35)); U1.append(uvj); U2.append((u0+(.25 if sgn>0 else 0),t)); I4.append(ix4[j]); W4.append(w4[j])
                d=nrm(d+G_*(.55 if i<2 else .30)+zijd*golf*np.sin(t*6.)); c=c+d*L_/(k-1)
            for i in range(k-1): a=base+i*2; I+=[[a,a+1,a+2],[a+1,a+3,a+2]]
    return [np.array(x) for x in(P,N_,U1,U2,I,I4,W4)]
def maakdier(naam):
    m=pickle.load(open(M_+naam+'.pkl','rb')); B,J,s=m['B'],{k:np.array(v,'f8') for k,v in m['J'].items()},m['s']; hond=not naam.startswith('kat'); kop=plek(B['kop_o'],B['kop_h'],B['kop_s']); Rk=draai(-B['kop_h']); E=Extra(); o=OOG[naam]; W=m['W']
    if 'kaak' not in J: J['kaak']=kop([0,-.012,.028])
    J['tong']=kop([0,-.024*(s if hond else .36),.10*(1 if naam=='golden' else .5)]); 
    for sd,sg in(('L',1),('R',-1)): c=np.array(o['c'])*[sg,1,1]; J['og'+sd]=kop(c)
    tv={'golden':(.084,.030,.172),'teckel':(.0495,.022,.1180),'kat':(.0425,.017,.0985)}[m['nm']]
    for sd,sg in(('L',1),('R',-1)): J['tn'+sd]=np.array(tv)*[sg,1,1]; u=st(-.011*s**.6,.013*s**.6,(m['p']-J['tn'+sd])@nrm(np.array([0,-.42,.9])))*W['vp'+sd]; W['tn'+sd]=u; W['vp'+sd]=W['vp'+sd]-u
    ix4,w4=top4(W); L=m['L'].copy(); dek=m['dek'].copy()
    mesh=trimesh.Trimesh(m['p'],m['lod'][0],process=False); from scipy.spatial import cKDTree; boom=cKDTree(m['p'])
    def huidgew(p): d,i=boom.query(p); return ix4[i].astype(int),w4[i]/255.
    # eyes: a ball; in front the iris, behind the lid. It turns to look and to blink
    for sd,sg in(('L',1),('R',-1)):
        r=o['r']*B['kop_s']; nu,nv=20,14; P=[];UV=[];F=[]; Ry=draai(0,sg*o['uit'],0)
        for i in range(nv+1):
            th=np.pi*i/nv   # from the front (+z) to the back
            for j in range(nu): ph=2*np.pi*j/nu; v=np.array([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)]); P.append(v); UV.append(v[:2])
        P=np.array(P); UV=np.array(UV); voor=P[:,2]>=-1e-6
        for i in range(nv):
            for j in range(nu): a,b,c_,d=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+j,(i+1)*nu+(j+1)%nu; F+=[[a,c_,b],[b,c_,d]]
        F=np.array(F); # the row on the edge twice: once for the front picture, once for the lid
        rand=nv//2; ach=F[(F>=rand*nu).all(1)]; vo=F[(F<=(rand+1)*nu-1).all(1)]; p0=P@Ry.T@Rk.T*r+J['og'+sd]; n0=P@Ry.T@Rk.T
        for deel,vak,rw in((vo,0,.045),(ach,1,.62)): u=np.unique(deel); mp=-np.ones(len(P),int); mp[u]=np.arange(len(u)); E.add(p0[u],mp[deel],oogvak(vak)(UV[u,0],UV[u,1]),'og'+sd,rw,3 if vak==0 else 0,1,n0[u])
    if hond:
        for (x,y,z,r,l,bt,br) in TEEN[naam]:
            for sg in(1,-1):
                for dx,dz,f in((-1.,-.55,.90),(-.36,.45,1.),(.36,.45,1.),(1.,-.55,.90)):
                    q=r*f; b=np.array([(x+dx*br*1.04)*sg,y+r*.62,z+l+dz*r+q*.55]); ln=r*(.95 if naam=='golden' else 1.1); E.add(*kegel([b+[0,0,-q*.3],b+[0,-.02*ln,ln*.45],b+[0,-.28*ln,ln*.86],b+[0,-.52*ln,ln*1.08]],[q*.34,q*.30,q*.19,q*.05],6),strook(3),{'vp':'tn'}.get(bt,bt)+('L' if sg>0 else 'R'),.32,0,0)
    # the collar: pressed a little into the coat
    a0,a1={'golden':((0,.540,.222),(0,.604,.262)),'teckel':((0,.166,.130),(0,.186,.150)),'kat':((0,.262,.124),(0,.286,.142)),'katrond':((0,.262,.124),(0,.286,.142))}[naam]; a0,a1=np.array(a0),np.array(a1); ax=nrm(a1-a0); c0=(a0+a1)/2; zij=np.array([1.,0,0]); op=np.cross(ax,zij)
    if hond:
        zonder=trimesh.Trimesh(m['p'],m['lod'][0][(W['oorL']+W['oorR'])[m['lod'][0]].max(1)<.2],process=False); k=44; an=np.linspace(0,2*np.pi,k,endpoint=False); rr=[]
        for a in an:
            d=zij*np.cos(a)+op*np.sin(a); h,_,_=zonder.ray.intersects_location([c0],[d],multiple_hits=True); rr.append(np.linalg.norm(h-c0,axis=1).min() if len(h) else np.nan)
        rr=np.array(rr); rr=np.where(np.isnan(rr),np.nanmedian(rr),rr); rr=np.minimum(rr,np.median(rr)*1.16)
        for _ in range(6): rr=(np.roll(rr,1)+rr*2+np.roll(rr,-1))/4
        uitst=(.0135 if naam=='golden' else .0045)*s**.6; br=.0125*s**.45; dk=.0032*s**.4; prof=[(-br,0),(-br,dk*.75),(-br*.8,dk),(br*.8,dk),(br,dk*.75),(br,0)]; P=[]; F=[]
        for a,r_ in zip(an,rr):
            d=zij*np.cos(a)+op*np.sin(a)
            for u,v in prof: P.append(c0+ax*u+d*(r_+uitst+v))
        P=np.array(P); n_=len(prof)
        for i in range(k):
            for j in range(n_-1): a,b,c_,d=i*n_+j,i*n_+j+1,((i+1)%k)*n_+j,((i+1)%k)*n_+j+1; F+=[[a,c_,b],[b,c_,d]]
        mm=trimesh.Trimesh(P,F,process=False); F=np.array(F); 
        if ((mm.triangles_center-c0)*mm.face_normals).sum()<0: F=F[:,[0,2,1]]
        gwi,gww=huidgew(P); som_=np.zeros(len(BOT)); np.add.at(som_,gwi.ravel(),gww.ravel()); be=np.argsort(-som_)[:4]; gg=som_[be]/som_[be].sum(); ring=lambda n_:(np.tile(be,(n_,1)),np.tile(gg,(n_,1))); E.add(P,F,strook(0),ring(len(P)),.52,1,1)
        # a brass tag below it
        i=int(np.argmin([(zij*np.cos(a)+op*np.sin(a))[1] for a in an])); d=zij*np.cos(an[i])+op*np.sin(an[i]); t0=c0+d*(rr[i]+uitst+dk*.5); rt=.0135*s**.55; import spullen as SP; v,f=SP.schijf([0,0,0],rt,.0022*s**.4,'z',20,.3); hk=nrm(d*.6+np.array([0,-.35,.0])); nrmv=nrm(np.cross(zij,hk)); nrmv=nrmv if nrmv[2]>0 else -nrmv; Q=np.stack([zij,np.cross(nrmv,zij),nrmv],1); E.add(v@Q.T+t0+hk*rt*1.15+nrmv*.004*s**.5,f,strook(1),ring(len(v)),.40,2,1)
        af=np.abs((m['p']-c0)@ax); nk=W['nek']+W['kop']+W['rug2']; druk=st(br*2.6,br*.9,af)*(np.linalg.norm(m['p']-c0,axis=1)<.2*(s+.2))*st(.3,.7,nk); L=L*(1-.72*druk)
    if naam=='golden':  # tongue and teeth
        n=12; T=np.linspace(0,1,n); mid=np.stack([0*T,-.0245-.0015*np.sin(T*np.pi)+.004*T,.095+.118*T],1); hw=.0165*np.sqrt(np.clip(1-((T-.42)/.60)**4,.02,1)); P=[];F=[]; ks=12
        for i in range(n):
            for j in range(ks): a=2*np.pi*j/ks; c,z_=np.cos(a),np.sin(a); P.append(mid[i]+[hw[i]*np.sign(c)*abs(c)**.8,.0042*np.sign(z_)*abs(z_)**.8*(1-.25*(z_>0)*(abs(c)<.3)),0])
        for i in range(n-1):
            for j in range(ks): a,b,c_,d=i*ks+j,i*ks+(j+1)%ks,(i+1)*ks+j,(i+1)*ks+(j+1)%ks; F+=[[a,b,c_],[b,d,c_]]
        P.append(mid[-1]+[0,0,.004]); q=len(P)-1
        for j in range(ks): F.append([(n-1)*ks+j,(n-1)*ks+(j+1)%ks,q])
        P=kop(np.array(P)); F=np.array(F); mm=trimesh.Trimesh(P,F,process=False); F=F if mm.volume>0 else F[:,[0,2,1]]; E.add(P,F,strook(2),'tong',.30,0,0)
        for sg in(1,-1):
            for b,e,r_,bn in(((.0150*sg,-.0115,.2010),(.0155*sg,-.0270,.2030),.0030,'kop'),((.0112*sg,-.0320,.1880),(.0116*sg,-.0200,.1925),.0026,'kaak')): b,e=np.array(b),np.array(e); mi=(b+e)/2+[0,0,-.0012]; E.add(*kegel(kop(np.array([b,mi,e])),[r_,r_*.72,r_*.12],7),strook(5),bn,.28,0,0)
            for i in range(3): x=(.0028+.0050*i)*sg; E.add(*kegel(kop(np.array([[x,-.0115,.2125-.0028*i],[x,-.0185,.2140-.0028*i]])),[.0021,.0014],5),strook(5),'kop',.28,0,0); E.add(*kegel(kop(np.array([[x*.72,-.0290,.1935-.0022*i],[x*.72,-.0235,.1950-.0022*i]])),[.0017,.0011],5),strook(5),'kaak',.28,0,0)
    if not hond:  # whiskers
        g=np.random.default_rng(8)
        for sg in(1,-1):
            for i in range(9): h=(i%3-1); b=np.array([(.0125+.0016*(i//3))*sg,-.0050+.0030*h,.0785-.0038*(i//3)]); L_=.050+.012*g.random()-.004*(i//3); rt=nrm(np.array([sg*1.,.10*h+.06*g.random(),-.10-.30*g.random()])); T=np.linspace(0,1,5); pts=b+rt*(T[:,None]*L_)+np.stack([0*T,-.010*T**2,-.008*T**2],1); E.add(*kegel(kop(pts),np.interp(T,[0,1],[.00034,.00007]),3),strook(4),'kop',.35,0,0)
            for i in range(3): b=np.array([(.0150+.004*i)*sg,.0262,.0600-.002*i]); rt=nrm(np.array([sg*.5,1.,.25])); T=np.linspace(0,1,4); pts=b+rt*(T[:,None]*.026)+np.stack([sg*.006*T**2,0*T,-.008*T**2],1); E.add(*kegel(kop(pts),np.interp(T,[0,1],[.00028,.00006]),3),strook(4),'kop',.35,0,0)
    # together
    kl=m['kaal']; ruw=.86-.60*kl['neus']-.40*np.clip(kl['mond'],0,1)-.25*kl['zool']*.5; n0=len(m['p']); P=np.concatenate([m['p']]+E.p); N=np.concatenate([m['n']]+E.n); UV_=np.concatenate([m['uv']]+E.uv); I4=np.concatenate([ix4]+[np.asarray(w[0]) for w in E.w]); W4=np.concatenate([w4]+[np.round(np.asarray(w[1])*255).astype(int) for w in E.w]); R_=np.concatenate([ruw]+E.g); SO_=np.concatenate([np.zeros(n0)]+E.k); ao=np.concatenate([m['ao'],np.ones(len(P)-n0)])
    lods=[np.concatenate([m['lod'][l]]+[t+n0 for t,mx in E.t if l<=mx]) for l in range(3)]
    d=dict(naam=naam,botten=BOT,ouder=[BOT.index(OUDER[k]) if k in OUDER else -1 for k in BOT],J=[[round(float(v),5) for v in J[k]] for k in BOT],n=len(P),nv=n0,Lm=round(m['Lm'],5),s=s,kop=[*map(float,B['kop_o'])],lod=[int(l.size) for l in lods],uit=o['uit'])
    K=m['K']; X=UIT; d['pos']=X.zet(dlt(np.round(P/STAPD)).T.astype('<i2'),'<i2'); d['nor']=X.zet(np.round(_oct(N)*127).T.astype('i1'),'i1'); d['uv']=X.zet(dlt(np.round(UV_*65535)).T.astype('<i2'),'<i2'); d['wi']=X.zet(I4.T.astype('u1'),'u1'); d['ww']=X.zet(W4.T.astype('u1'),'u1'); d['kam']=X.zet(np.round(np.clip(K,-1,1)*127).T.astype('i1'),'i1'); d['lang']=X.zet(np.round(np.clip(L,0,1)*255).astype('u1'),'u1'); d['dek']=X.zet(np.round(np.clip(dek,0,1)*255).astype('u1'),'u1'); d['ao']=X.zet(np.round(np.clip(ao,0,1)*255).astype('u1'),'u1'); d['ruw']=X.zet(np.round(np.clip(R_,0,1)*255).astype('u1'),'u1'); d['soort']=X.zet(SO_.astype('u1'),'u1'); ix=np.concatenate([l.ravel() for l in lods]); d['ix']=X.zet(dlt(ix).astype('<i2'),'<i2')
    vp,vn,v1,v2,vi,v4,vw=veren(naam,dict(m,L=L),ix4,w4,s); d['veer']=dict(n=len(vp),pos=X.zet(dlt(np.round(vp/STAPD)).T.astype('<i2'),'<i2'),nor=X.zet(np.round(_oct(vn)*127).T.astype('i1'),'i1'),uv=X.zet(dlt(np.round(v1*65535)).T.astype('<i2'),'<i2'),lok=X.zet(np.round(v2*255).T.astype('u1'),'u1'),wi=X.zet(v4.T.astype('u1'),'u1'),ww=X.zet(vw.T.astype('u1'),'u1'),ix=X.zet(dlt(vi.ravel()).astype('<i2'),'<i2')); print(naam,'lokken',len(vp)//12)
    im=np.clip(m['im'],0,1); cv2.imwrite(f'{DOEL}/dier-{naam}.jpg',(im[...,::-1]*255+.5).astype('u1'),[1,82]); cv2.imwrite(f'{DOEL}/dier-{naam}-k.jpg',(cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA)[...,::-1]*255+.5).astype('u1'),[1,80]); print(naam,'punten',len(P),'driehoeken',[len(l) for l in lods]); return d
DOEL='/tmp/di/uit'
if __name__=='__main__':
    UIT=Uit(); H={'dieren':[maakdier(k) for k in('golden','teckel','kat','katrond')]}; h=json.dumps(H,separators=(',',':')).encode(); ruwb=b'DIER'+struct.pack('<I',len(h))+h+b''.join(UIT.b); z=gzip.compress(ruwb,9,mtime=0); open(f'{DOEL}/dieren.bin','wb').write(z); print('dieren.bin',len(ruwb)//1024,'kB, gepakt',len(z)//1024,'kB'); import os; print({f:os.path.getsize(f'{DOEL}/{f}')//1024 for f in sorted(os.listdir(DOEL)) if f.startswith('dier')})
