# per persoon een eigen gezicht: huid, hoofdhuid, stoppels, lippen, blos, sproeten
import sys; sys.path[:0]=['/tmp/mh/w']
import numpy as np, cv2, pickle
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from eenheden import *
TX=A+'textures/'; TW,TH=341,640
def lin(c): c=np.asarray(c,'f8'); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def hx(h): h=h.lstrip('#'); return lin(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255)
def st(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
class Kaart:  # where every pixel of a tile lies on the head, once per sex
    def __init__(s,g,BD):
        P,R,p=BD[g]; s.g=g; fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; romp=[i for i in range(9) if (fl==i).sum()>3500][0]
        uq,ix=np.unique(FU[fl==hf].ravel(),return_index=True); vq=FV[fl==hf].ravel()[ix]; n=normalen(p,tris(FV,FU)[:,:,0])
        y,x=np.mgrid[0:575,0:TW]; xy=np.stack([x.ravel()+.5,y.ravel()+.5],1); uv=hoofduv(xy); val=np.concatenate([p[vq],n[vq]],1)
        a=LinearNDInterpolator(UV[uq],val)(uv); b=NearestNDInterpolator(UV[uq],val)(uv); a=np.where(np.isnan(a),b,a)
        s.uv=np.zeros((TH,TW,2)); s.p=np.zeros((TH,TW,3)); s.n=np.zeros((TH,TW,3)); s.uv[:575]=uv.reshape(575,TW,2); s.p[:575]=a[:,:3].reshape(575,TW,3); s.n[:575]=a[:,3:].reshape(575,TW,3)
        c=p[FV].mean(1); cn=n[FV].mean(1); 
        for voor,x0 in ((True,0),(False,171)):
            q=(fl==romp)&(np.abs(c[:,0])<.19)&(c[:,1]>1.24)&((cn[:,2]>-.15) if voor else (cn[:,2]<.1)); uq,ix=np.unique(FU[q].ravel(),return_index=True); vq=FV[q].ravel()[ix]
            y,x=np.mgrid[575:TH,0:(171 if voor else 170)]; px=(x+.5-2)/164*.34-.17; py=1.53-(y+.5-578)/60*.27; t=np.stack([px.ravel(),py.ravel()],1)
            val=np.concatenate([UV[uq],p[vq],n[vq]],1); b=NearestNDInterpolator(p[vq][:,:2],val)(t); a=LinearNDInterpolator(p[vq][:,:2],val)(t); a=np.where(np.isnan(a),b,a).reshape(x.shape+(8,)); w=x.shape[1]; s.uv[575:,x0:x0+w]=a[...,:2]; s.p[575:,x0:x0+w]=a[...,2:5]; s.n[575:,x0:x0+w]=a[...,5:]
        T=R['M']['head']; q=lambda nm:(T[:,:3]@joint(P,nm)+T[:,3]); s.mond=q('oris05____tail'); s.oog=(q('eye.L____head')+q('eye.R____head'))/2; s.ox=q('eye.L____tail')[0]; s.oz=q('eye.L____tail')[2]; s.E=s.oog[1]-s.mond[1]
        s.a=(s.p[...,1]-s.mond[1])/s.E; s.x=np.abs(s.p[...,0])/s.E; s.z=(s.p[...,2]-s.mond[2])/s.E   # in units of eye to mouth: the eyes at a = 1, the chin near -.85
        s.kop=np.zeros((TH,TW),bool); s.kop[:575]=True
        def vm(namen,mx):
            a=np.zeros(NV)
            for nm in namen: i,d=target(nm); a[i]=np.maximum(a[i],np.linalg.norm(d,axis=1))
            a=np.clip(a/mx,0,1) if mx else np.clip((a/a.max()-.30)/.25,0,1); uq,ix=np.unique(FU[fl==hf].ravel(),return_index=True); vq=FV[fl==hf].ravel()[ix]; r=np.zeros((TH,TW)); y,x=np.mgrid[0:575,0:TW]; t=LinearNDInterpolator(UV[uq],a[vq])(hoofduv(np.stack([x.ravel()+.5,y.ravel()+.5],1))); r[:575]=np.nan_to_num(t).reshape(575,TW); return r
        s.oor=vm([f'ears/{q}-ear-{k}' for q in 'lr' for k in('scale-incr',)],None); s.lipv=vm(['mouth/mouth-lowerlip-volume-incr','mouth/mouth-upperlip-volume-incr'],.02)
def smp(f,K):
    a=cv2.imread(TX+f)[...,::-1].astype('f4')/255; a=cv2.GaussianBlur(a,(0,0),.55); S=a.shape[0]; return cv2.remap(a,(K.uv[...,0]*S-.5).astype('f4'),((1-K.uv[...,1])*S-.5).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def ruisje(seed,s,S=1): r=np.random.default_rng(seed).normal(size=(int(TH/s)+2,int(TW/s)+2)).astype('f4'); return cv2.resize(r,(TW*S,TH*S),interpolation=cv2.INTER_CUBIC)
def groter(K,S):  # the map of the face, S times as fine
    import copy; G=copy.copy(K)
    for k,v in vars(K).items():
        if isinstance(v,np.ndarray) and v.shape[:2]==(TH,TW): setattr(G,k,cv2.resize(v.astype('f4'),(TW*S,TH*S),interpolation=cv2.INTER_LINEAR).astype('f8' if v.dtype!=bool else 'f4')); 
    G.kop=np.zeros((TH*S,TW*S),bool); G.kop[:575*S]=True; return G
def gezicht(q,K,seed=1,S=1):
    def ruisje(sd,s_): return globals()['ruisje'](sd,s_ if s_>2 else s_/S if s_>=1 else s_,S)
    def gb(a_,sg): return cv2.GaussianBlur(a_,(0,0),sg*S)
    f=q['huidtex']; bare=lin(smp(f+'_bare.jpg',K)); oud=lin(smp(f+'.jpg',K)); a,x,z=K.a,K.x,K.z; kop=K.kop
    Lb,Lo=bare@[.2126,.7152,.0722],oud@[.2126,.7152,.0722]
    wang=kop&(a>.1)&(a<1.7)&(x<1.1)&(z>-1.)&(x>.35); mu=np.median(bare[wang],0); doel=hx(q['skin'])*q.get('licht',1.0)
    r=np.clip(bare/mu,.02,3.); kr=q.get('contrast',.82); c=doel*r**kr
    # the face is a little warmer and darker round the eyes in the scan than we like: soften that
    oogk=np.exp(-((x-K.ox/K.E)/.42)**2-((a-1.0)/.30)**2)*(z>-.9)*kop; zacht=doel*np.clip(gb(r.astype('f4'),7),.05,3)**.6; m=oogk[...,None]*.25; c=c*(1-m)+zacht*m
    n1,n2,n3=ruisje(seed,1.),ruisje(seed+1,2.3),ruisje(seed+2,18.); c*=(1+.018*n1+.014*n2+.03*n3)[...,None]
    # blush on cheeks, nose and ears
    bl=q.get('blos',.5); m=np.exp(-((x-.72)/.34)**2-((a-.42)/.26)**2)*(z>-1.3)*kop*.34+np.exp(-(x/.2)**2-((a-.5)/.18)**2)*(z>.1)*kop*.22; c*=1+(m*bl)[...,None]*np.array([.10,-.17,-.14])
    # lips: where the scan is redder than the cheek, close to the mouth
    rood=(bare[...,0]/np.maximum(bare[...,1],1e-3))/(mu[0]/mu[1]); m=st(1.10,1.42,rood)*np.exp(-np.maximum(0,(x-.30)/.16)**4)*st(-.32,-.2,a)*st(.27,.16,a)*(z>-.5)*kop; m=np.maximum(m*.8,np.clip(gb(K.lipv.astype('f4'),2.2)*1.35,0,1)*st(1.02,1.16,rood)); m=np.clip(gb(m.astype('f4'),.9)*1.25,0,1)
    if q.get('lip'): lc=hx(q['lip']); ll=(r@[.2126,.7152,.0722]); ll=ll/np.median(ll[m>.5]) if (m>.5).any() else ll; c=c*(1-m[...,None]*q.get('lipk',.75))+lc*(ll**.9)[...,None]*m[...,None]*q.get('lipk',.75)
    K.lip=m
    hc=hx(q['hair']); 
    # freckles
    if q.get('sproet'): sp=st(1.35,2.1,ruisje(seed+5,1.7)+.35*ruisje(seed+6,4.))*np.exp(-np.maximum(0,(x-.95)/.35)**2)*np.exp(-((a-.62)/.42)**2)*(z>-1.1)*kop*q['sproet']; c*=1-sp[...,None]*np.array([.22,.42,.52])
    # eye shadow for the women: a soft dark line along the lashes
    if q.get('ogen'): m=np.exp(-((x-K.ox/K.E)/.27)**2-((a-1.075)/.085)**2)*(z>-.8)*kop*q['ogen']; c=c*(1-m[...,None]*np.array([.42,.52,.5]))
    # stubble, or the shadow of a full beard: under the cheek line, round the mouth, down to the throat
    if q.get('baard'):
        wl=.10+.62*st(.30,1.35,x); snor=np.exp(-np.maximum(0,(x-.30)/.12)**2)*st(.10,.16,a)*st(.44,.33,a); m=st(wl+.10,wl-.12,a)*st(-1.6,-1.08,a)*st(-1.95,-1.5,z)*st(.0,.28,x+np.where(a<-.2,1,0)+np.where(a>.1,1,0))
        lipz=np.clip(K.lip*1.5,0,1)*(x<.48)*(np.abs(a)<.3); rond=np.exp(-((x)/.40)**4-((a+.0)/.20)**4); m=np.maximum(m*(1-rond*.9),snor*(z>-.4)); m*=1-lipz; m*=1-.45*np.exp(-((x-.62)/.2)**2-((a-.05)/.18)**2); bk=st(1.62,1.2,a)*st(1.28,1.42,x)*st(-2.1,-1.6,z)*(a>.0); m=np.maximum(m,bk*q.get('bakke',.8))*kop
        d=.80+.20*st(-.7,.9,ruisje(seed+9,.8)*.9+ruisje(seed+10,1.3)*.5); w=np.clip(m*q['baard']*d,0,.94)[...,None]; c=c*(1-w)+(hc*.55+doel*.10)*w; K.bm=m
    # the scalp takes the colour of the hair: thin for a shaved head, nearly closed under a head of hair
    hm=np.clip((Lb-Lo)/np.maximum(Lb,1e-3)*q.get('haarm',3.2),0,1); hm=gb(hm.astype('f4'),1.1); 
    oor=np.clip(gb(K.oor.astype('f4'),2.5)*1.6,0,1); hm=hm*kop*(a>.15)*(1-oor)
    if q.get('kaal'): hm=hm*q['kaal']*(1 if q['kaal']>1 else 1-.75*st(1.5,2.0,a)*(z>-4)); 
    dk=(.70+.30*np.clip(ruisje(seed+20,1.)*.7+.5,0,1))*hm*q.get('haardicht',.93); dk=np.clip(dk,0,.97)[...,None]; c=c*(1-dk)+hc*q.get('haarlicht',.62 if hc.mean()<.25 else .8)*dk
    bo=~kop; w=gb(c[575*S:].astype('f4'),9); c[575*S:]=w*(1+.018*n1[575*S:]+.02*n2[575*S:])[...,None]
    return srgb(c).astype('f4')
