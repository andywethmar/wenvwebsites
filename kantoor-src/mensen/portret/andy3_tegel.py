# the face picture straight from the photo: the laugh, the folds, the lips and the stubble stay as they are; only the light of the studio goes out for a part.
# Also: where his hair grows (read from the photo), and a row of teeth to go behind the lips
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from persoon import *
import persoon, pickle, stoppel
from tegel import sh
from lus import lippenrand
from fit import rotv
S=3; q=dict(P['andy']); q['skin']=SKIN='#dba684'; q['baard']=.5; q['bakke']=.25; K=KA['m']; d=np.load('/tmp/gz/andy3_ruw.npz'); r=pickle.load(open('/tmp/gz/andy3_fit.pkl','rb')); LICHT=.35
kl,vw,vis,n=[d[k].astype('f8') for k in('kl','vw','vis','n')]; H,W_=kl.shape[:2]; up=lambda a:cv2.resize(a[:575].astype('f4'),(W_,H),interpolation=cv2.INTER_LINEAR); G=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*S)
basis=gezicht(q,K,77); a,x,z=up(K.a),up(K.x),up(K.z); ny=up(K.n[...,1]); oor=up(K.oor.astype('f4')); kin=st(-.25,-.62,ny)*(a<-.2)
ver=np.zeros(vw.shape,bool); ver[H//2:]=True; w=np.where(ver,st(.50,.80,vw),st(.16,.44,vw))*vis*(1-kin); w=np.where((oor>.3)&~ver,np.maximum(w,st(.0,.25,vw)*vis),w); w=np.where(ver,w*st(-1.05,-.70,z)*(oor<.25)*st(.50,.27,x),w)
lum=kl@[.2126,.7152,.0722]; wang=(w>.5)&(a>.25)&(a<2.0)&(oor<.1)&(z>-1.5)&~((np.abs(x-K.ox/K.E)<.42)&(np.abs(a-1.08)<.34)); md=np.median(lum[wang]); wang&=(lum>md*.55)&(lum<md*2.0)
yy,xx=np.where(wang); k=np.random.default_rng(1).choice(len(yy),min(40000,len(yy)),False); yy,xx=yy[k],xx[k]; B=sh(n[yy,xx]); sd=np.zeros(kl.shape)
for c in range(3):
    t=np.log(kl[yy,xx,c]); u=np.ones(len(yy))
    for _ in range(12): A=B*u[:,None]; co=np.linalg.solve(A.T@B+np.diag([0]+[len(yy)*.004]*8),A.T@t); e=t-B@co; u=1/(1+(e/.12)**2)
    sd[...,c]=sh(n)@co-(B@co).mean()
sd=np.clip(sd.mean(-1),-.45,.40)*st(-2.4,-1.2,z); pl=kl/np.exp(sd*LICHT)[...,None]; mu=np.array([np.median(pl[...,c][wang]) for c in range(3)]); doel=hx(SKIN); R_=np.clip(pl/mu,.01,3.)
def af0():
    e=np.zeros((H,W_),'u1')
    for xy,an,dd in RAND[K.g]: cv2.fillPoly(e,[np.round(xy*S*16).astype('i4').reshape(-1,1,2)],1,cv2.LINE_8,4)
    return cv2.distanceTransform(1-e,cv2.DIST_L2,5)
# both sides: the far side takes the near side
rm,wm=R_[::-1],w[::-1]; t=wm**2.2*np.where(w<.6,1.8,.10); t=t/(w**2.2+t+1e-6); t=G(t,4)[...,None]; r2=np.exp(np.log(R_)*(1-t)+np.log(rm)*t); ws=G(np.maximum(w,wm),1.6)
# hair. Over the forehead its edge is read from the photo; the sides are clipped short: thin above the ear, full on top; round the ear and down to the neck the edge is drawn
L2=r2@[.2126,.7152,.0722]; rij,kol=np.mgrid[0:H,0:W_]; xi=H-1-rij; oorz=np.maximum(st(1.12,.94,np.hypot((xi-1342)/80,(kol-492)/104)),st(1.12,.94,np.hypot((xi-(H-1342))/80,(kol-492)/104))); sm_=lambda p,q_,v:st(p,q_,v)
aL=2.36-.30*(x/.9)**2.5; zL=-1.02-.12*sm_(1.9,1.0,a); rg1=sm_(aL-.05,aL+.05,a)*sm_(-.2,.0,-z+.9); rg2=sm_(zL+.05,zL-.05,z)*sm_(1.00,1.10,a); rg3=sm_(zL+.04,zL-.04,z)*sm_(-1.46,-1.36,z)*sm_(.55,.80,a)*(a<1.3); rg4=sm_(-1.92,-2.06,z)*sm_(-.20,.05,a); gebied=np.maximum.reduce([rg1,rg2,rg3,rg4])*(1-oorz)
dik=stoppel.vol(S,H,W_).astype('f8'); foto_=sm_(.30,.65,ws)*sm_(1.66,1.80,a)*sm_(-1.30,-1.12,z)*sm_(250,215,np.abs(rij+.5-H/2)/S*stoppel.BX); Mf=sm_(.86,.36,G(L2,1.5)); Mg=gebied*dik; M=Mf*foto_+Mg*(1-foto_); M=G(M,1.3); zw=sm_(.25,.7,ws)
hc=r2[(M>.9)&(ws>.6)&(L2<.25)]; hk=np.median(hc,0); print('haarkleur',srgb(hk*doel)*255,'licht',srgb(np.percentile(hc,92,axis=0)*doel)*255)
g=np.random.default_rng(4); ko=cv2.GaussianBlur(g.random((H,W_)).astype('f4'),(0,0),sigmaX=1.1,sigmaY=3.2); ko=(ko-ko.mean())/ko.std(); hz=np.minimum(hk*doel,hx('#4a3a31'))[None,None]*np.exp(.30*ko)[...,None]
lg_=np.log(np.maximum(r2,1e-3)); laag_=np.stack([G(lg_[...,i],9) for i in range(3)],-1); r2=np.exp(laag_*1.10+(lg_-laag_)*1.22); bd=np.clip(G(up(K.bm),2.)*1.2,0,1)[...,None]; r2=r2*(1-bd*np.array([.25,.30,.35])); lg_=np.log(np.maximum(r2,1e-3)); br_=np.stack([G(lg_[...,i],13) for i in range(3)],-1); pm=(np.exp(-((x-.56)/.34)**4-((a-.33)/.34)**4)*st(-1.3,-.9,z))[...,None]; lg_=np.where(lg_<br_,br_+(lg_-br_)*(1-.5*pm),lg_); 
bb_=np.clip(G(up(K.bm),3)*1.3,0,1); lp_=np.exp(-(x/.52)**4-((a-.02)/.30)**4); eg_=np.exp(-((x-K.ox/K.E)/.46)**4-((a-1.10)/.30)**4); glad_=(1-bb_)*(1-lp_)*(1-eg_)*(1-st(.02,.2,G(M,5)))*(1-oorz)*st(-1.35,-1.0,z); ll_=np.log(np.maximum(np.exp(lg_)@[.2126,.7152,.0722],1e-3)); gm=G(ll_*glad_,15)/np.maximum(G(glad_,15),1e-3); lg_=lg_-(.62*np.clip(gm,-.5,.5)*G(glad_,3))[...,None]   # patches of studio light on forehead and cheeks: evened out
vk_=st(1222,1236,np.maximum(xi,H-xi))*st(1300,1286,np.maximum(xi,H-xi))*st(360,380,kol)*st(500,480,kol); gs_=np.stack([G(lg_[...,i],4) for i in range(3)],-1); lg_=lg_+(gs_-lg_)*(.7*G(vk_,2))[...,None]   # the edge of the sideburn
lg_=lg_+np.array([-.10,-.03,-.05])*(np.clip(G(up(K.lip),.8)*1.3,0,1))[...,None]
r2=np.exp(lg_); c=doel*r2; bas=lin(cv2.resize(basis.astype('f4'),(W_,640*S),interpolation=cv2.INTER_CUBIC)); ww=(st(.15,.75,ws)*(1-gebied*st(-1.25,-1.55,z)))[...,None]; uit=bas.copy(); kd=(np.clip(M*1.03+.10*ko*st(1.,.65,M)*st(.03,.3,M),0,1)*.98)[...,None]; hr_=(st(-1.62,-1.85,z)*st(-.42,-.12,a)*(1-oorz))[...,None]; sk_=np.median(bas[:H][(z<-1.25)&(z>-1.6)&(a>1.15)&(a<1.6)&(oorz<.1)],0); fijn=np.exp(.05*G(g.normal(size=(H,W_)),.5)*S*1.2)[...,None]; b0=(bas[:H]*(1-hr_)+sk_*fijn*hr_)*(1-kd)+hz*kd; 
lg=np.log(np.maximum(c,1e-3)/np.maximum(bas[:H],1e-3)); wv=(ws>.75)&(M<.15)&(af0()>6*S)&(oor<.1); wf=wv.astype('f4'); gr=np.stack([G(lg[...,i]*wf,14)/np.maximum(G(wf,14),1e-4) for i in range(3)],-1); na=st(.0,.06,G(wf,14))[...,None]; gem=lg[wv&(a<.35)].mean(0); print('verschil met de geschilderde huid',gem.round(3)); gain=np.exp(np.clip(gr*na+gem*(1-na),-.5,.5)); b0=b0*np.where(M[...,None]>.5,1,gain); uit[:H]=b0*(1-ww)+c*ww; uit[H:]=bas[H:]*np.exp(gem*.7)
# the edge of the mouth: teeth seen on the lip, or the side of the lip the photo does not show, take the colour of the lip beside it
Fh=tris(FV,FU); lus,_=lippenrand(); fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; VU=np.zeros((NV,2)); VU[FV[fl==hf].ravel()]=UV[FU[fl==hf].ravel()]; lp=hoofdxy(VU[lus])*S; gat=np.zeros((H,W_),'u1'); cv2.fillPoly(gat,[np.round(lp*16).astype('i4').reshape(-1,1,2)],1,cv2.LINE_8,4); af=cv2.distanceTransform(1-gat,cv2.DIST_L2,5)/S
u8=(np.clip(srgb(uit[:H]),0,1)*255).astype('u1'); hsv=cv2.cvtColor(u8,cv2.COLOR_RGB2HSV); tand=(hsv[...,1]<95)&(hsv[...,2]>120); donk=(hsv[...,2]<60); slecht=((gat>0)|((af<5.5)&(tand|donk|(vis<.7)|(vw<.22)))).astype('u1'); slecht=cv2.morphologyEx(slecht,cv2.MORPH_CLOSE,np.ones((5,5))); slecht=cv2.dilate(slecht,np.ones((3,3))); vul=cv2.inpaint(u8,slecht,4*S,cv2.INPAINT_TELEA); sm=cv2.GaussianBlur(slecht.astype('f4'),(0,0),1.)[...,None]; dk=(1-.45*st(2.2,0,af))[...,None]; uit[:H]=(uit[:H]*(1-sm)+lin(vul/255.)*sm)*dk
# the eyes
keep=np.zeros((H,W_),'u1')
for xy,an,dd in RAND[K.g]: pp=np.round(xy*S*16).astype('i4').reshape(-1,1,2); cv2.fillPoly(keep,[pp],1,cv2.LINE_8,4); cv2.polylines(keep,[pp],True,1,2*S-1,cv2.LINE_8,4)
g8=(np.clip(srgb(uit[:H]),0,1)*255).astype('u1'); vul=cv2.inpaint(g8,keep,3*S,cv2.INPAINT_TELEA); sm=cv2.GaussianBlur(keep.astype('f4'),(0,0),1.2)[...,None]; uit[:H]=uit[:H]*(1-sm)+lin(vul/255.)*sm
uit[:H],_b=stoppel.coat(uit[:H],doel,K,S,M,dik,z,H,W_); cv2.imwrite('/tmp/gz/_b.jpg',cv2.resize(cv2.rotate((np.clip(_b,0,1)*255).astype('u1'),cv2.ROTATE_90_CLOCKWISE),None,fx=.6,fy=.6))
# the ears: no background of the photo on the edge, no red spots
oz_=np.maximum(st(1.45,1.20,np.hypot((xi-1342)/80,(kol-492)/112)),st(1.45,1.20,np.hypot((xi-(H-1342))/80,(kol-492)/112))); kl3=hx(SKIN)*np.array([1.02,.96,.94]); le=np.log(np.maximum(uit[:H],1e-3)/kl3); lum_=le.mean(-1,keepdims=True); chr_=le-lum_; lum_=np.clip(lum_,-1.1,.16); chr_=np.clip(chr_,-.12,.12); e_=kl3*np.exp(lum_*.85+chr_); e_=np.stack([G(e_[...,i],.5) for i in range(3)],-1); uit[:H]=uit[:H]*(1-oz_[...,None])+e_*oz_[...,None]
cv2.imwrite('/tmp/mh/w/andy-tegel.jpg',(np.clip(srgb(uit),0,1)[...,::-1]*255+.5).astype('u1'),[1,95])
np.savez_compressed('/tmp/mh/w/andy-haar.npz',m=(cv2.resize(M.astype('f4'),(341,575),interpolation=cv2.INTER_AREA)*255+.5).astype('u1'),d=(cv2.resize(dik.astype('f4'),(341,575),interpolation=cv2.INTER_AREA)*255+.5).astype('u1'))
o=np.concatenate([srgb(uit[:H]),np.repeat(M[...,None],3,-1)],0); cv2.imwrite('/tmp/gz/b5.jpg',cv2.rotate((np.clip(o[:H],0,1)*255).astype('u1')[...,::-1],cv2.ROTATE_90_CLOCKWISE),[1,90]); cv2.imwrite('/tmp/gz/b5m.jpg',cv2.resize(cv2.rotate((M*255).astype('u1'),cv2.ROTATE_90_CLOCKWISE),None,fx=.5,fy=.5),[1,90])
# ---- teeth: a sheet between the two lips, a little behind them, with the picture of the photo
Pe=r['Pe']; L=Pe[lus]; boven=L[:19]; i0=int(np.argmin(L[:,0])); i1=int(np.argmax(L[:,0])); ring=np.roll(L,-i0,0); m=(i1-i0)%len(L); A_,B_=ring[:m+1],np.concatenate([ring[m:],ring[:1]])[::-1]; 
if A_[:,1].mean()<B_[:,1].mean(): A_,B_=B_,A_
def her(X,t): u=(X[:,0]-X[0,0])/(X[-1,0]-X[0,0]); o=np.argsort(u); return np.stack([np.interp(t,u[o],X[o,i]) for i in range(3)],1)
nu,nv=17,6; t=np.linspace(0,1,nu); T,Bo=her(A_,t),her(B_,t); v=np.linspace(-.22,1.22,nv); PT=T[:,None]*(1-v[None,:,None])+Bo[:,None]*v[None,:,None]
# depth: the teeth follow the arch of the jaw: behind the thinnest place of both lips
zb=np.minimum(T[:,2],Bo[:,2]); zt=np.polyval(np.polyfit(T[:,0],zb,4),T[:,0]); PT[...,2]=(zt-.030)[:,None]-.012*(np.abs(v-.5)*2)[None]**2; 
c0=None; C=np.load('/tmp/gz/corr.npz'); ok=C['ok']&(C['sp']<.02); ii=np.where(ok)[0]; ii=ii[ii<468]; c0=(r['P0'][C['ix'][ii]]*C['wt'][ii][...,None]).sum(1).mean(0); Rm=rotv(r['cam'][:3]); f=r['f']; X=PT.reshape(-1,3); Y=((X-c0)@Rm.T)*[1,-1,-1]+r['cam'][3:6]; px=np.stack([f*Y[:,0]/Y[:,2]+800,f*Y[:,1]/Y[:,2]+800],1)*2800/1600
img=cv2.imread('/tmp/gz/andyA.png')[...,::-1]; x0,y0=px.min(0)-6; x1,y1=px.max(0)+6; CW,CH=252,124; gx,gy=np.meshgrid(np.linspace(x0,x1,CW),np.linspace(y0,y1,CH)); cr=cv2.remap(cv2.GaussianBlur(lin(img.astype('f8')/255).astype('f4'),(0,0),.8),gx.astype('f4'),gy.astype('f4'),cv2.INTER_CUBIC); cr=np.clip(cr/mu*doel,0,None)*np.array([1.,.95,.86]); cr=cr/(1+np.maximum(cr.max(-1,keepdims=True)-.62,0)); cr=np.clip(srgb(cr),0,1); cv2.imwrite('/tmp/gz/b5t.jpg',(cr[...,::-1]*255).astype('u1')); uvT=np.stack([(px[:,0]-x0)/(x1-x0),(px[:,1]-y0)/(y1-y0)],1)
ix=[]; 
for i in range(nu-1):
    for j in range(nv-1): a_=i*nv+j; b_=a_+nv; ix+=[[a_,a_+1,b_],[b_,a_+1,b_+1]]
ix=np.array(ix); nn=np.cross(X[ix[:,1]]-X[ix[:,0]],X[ix[:,2]]-X[ix[:,0]])[:,2].mean(); ix=ix if nn>0 else ix[:,::-1]; pickle.dump(dict(P=X,uv=uvT,ix=ix,beeld=(cr*255+.5).astype('u1')),open('/tmp/gz/andy3_tand.pkl','wb')); print('tanden',X.min(0).round(2),X.max(0).round(2),'beeld',round(x1-x0),round(y1-y0))
