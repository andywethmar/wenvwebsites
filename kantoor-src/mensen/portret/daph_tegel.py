# the face picture of Daphne: the colours of the photo straight on, its light evened out, the far side from the near side; fine skin from the painted face, brows and lashes drawn hair by hair, teeth from the laugh
import sys,os; sys.path[:0]=['/tmp/gz','/tmp/mh/w']; os.environ['CORR']='/tmp/gz/corrf.npz'
from persoon import *
import persoon, pickle
from tegel import sh
S=3; q=dict(P['sophie']); SKIN=q['skin']; LICHT=float(os.environ.get('LICHT','.62')); K=KA['f']; K3=groter(K,S); D=pickle.load(open('/tmp/gz/daph_ruw.pkl','rb')); TH_=575*S
R90=lambda a:cv2.rotate(a,cv2.ROTATE_90_CLOCKWISE); L90=lambda a:cv2.rotate(a,cv2.ROTATE_90_COUNTERCLOCKWISE); G=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*S); G3=lambda a,s:np.stack([G(a[...,i],s) for i in range(a.shape[-1])],-1)
q.update(ogen=.25,blos=.35,lipk=.6); basis=lin(gezicht(q,K3,77,S)); bas=R90(basis[:TH_].astype('f4')); a,x,z=[R90(getattr(K3,k)[:TH_].astype('f4')) for k in('a','x','z')]; oor=R90(K3.oor[:TH_].astype('f4')); lip=R90(K3.lip[:TH_].astype('f4')); H,W_=a.shape; yy,xx=np.mgrid[0:H,0:W_]; lw=np.array([.2126,.7152,.0722]); ox=K.ox/K.E; zijde=np.where(xx<W_/2,-1,1)
n=R90(D['n']); foto_={k:{j:R90(D[k][j]) for j in('kl','vw','vis')} for k in 'ABC'}; M_=lambda m:m[:,::-1]
def af0(wat=0):
    e=np.zeros((TH_,TW*S),'u1')
    for xy,an,dd in RAND[K.g]: cv2.fillPoly(e,[np.round(xy*S*16).astype('i4').reshape(-1,1,2)],1,cv2.LINE_8,4)
    return R90(e)
oog_=af0(); doog=cv2.distanceTransform(1-oog_,cv2.DIST_L2,5)/S
# ---- the photo straight on: its light
A=foto_['A']; kl,vw,vis=A['kl'].astype('f8'),A['vw'],A['vis']; lum=kl@lw; wang=(vis>.9)&(vw>.45)&(a>-.55)&(a<1.95)&(x<1.15)&(oor<.1)&(doog>9)&(lip<.15); wang&=~((np.abs(x-ox)<.48)&(np.abs(a-1.30)<.16)); md=np.median(lum[wang]); wang&=(lum>md*.55)&(lum<md*1.9)
iy,ix_=np.where(wang); kz=np.random.default_rng(1).choice(len(iy),40000,False); iy,ix_=iy[kz],ix_[kz]; B=sh(n[iy,ix_]); t=np.log(lum[iy,ix_]); u=np.ones(len(iy))
for _ in range(14): Aw=B*u[:,None]; co=np.linalg.solve(Aw.T@B+np.diag([0]+[len(iy)*.004]*8),Aw.T@t); e=t-B@co; u=1/(1+(e/.14)**2)
sd=np.clip(sh(n)@co-(B@co).mean(),-.5,.45); pl=kl/np.exp(sd*LICHT)[...,None]; mu=np.median(pl[wang],0); print('huid in de foto',(srgb(mu)*255).round(),'doel',SKIN); doel=hx(SKIN); R_=np.clip(pl/mu,.01,3.5)
# colour of the lamp: forehead warmer, chin cooler? the low tones of colour go halfway to the middle
lg=np.log(R_); ll=lg@lw; ch=lg-ll[...,None]; wf=(wang*1.).astype('f4'); cl=G3(ch*wf[...,None],26)/np.maximum(G(wf,26),.02)[...,None]; ch=ch-cl*.55*st(.0,.3,G(wf,26))[...,None]
# ---- how much of it is used, and the far side from the near side
kin=st(-.25,-.62,R90(K3.n[:TH_,:,1].astype('f4')))*(a<-.2); w=st(.44,.72,vw)*vis*(1-kin)*(oor<.3)*(st(.98,.78,x)*(1-st(1.05,1.2,a))+st(1.16,1.02,x)*st(1.05,1.2,a)); w=np.minimum(w,G(w,2.5)**.7); nab=(xx<W_/2)*1.   # the near side is the left half of the picture
lg=ll[...,None]+ch; wm=M_(w); lgm=M_(lg); mid=np.clip((np.abs(xx-W_/2)/S-.5)/5,0,1); ver=1-nab; deel_=np.clip(ver*mid*np.where(np.exp(-((x)/.34)**4-((a-.52)/.52)**4)>.5,1.,np.where(w>.85,.72,1.)),0,1)*(wm>.05); deel_=G(deel_,1.2); ws=np.maximum(w*(1-deel_),0)+wm*deel_; lg=lg*(1-deel_[...,None])+lgm*deel_[...,None]; ws=np.clip(ws,0,1)
# her beauty spots stay where they are: the small dark points of her own side
# ---- patches of light: evened out on forehead, cheeks and chin, not at eyes, nose, lips, brows
ll=lg@lw; ch=lg-ll[...,None]; wenkg=np.exp(-((x-ox-.02)/.50)**4-((a-1.36)/.24)**4); oogg=np.exp(-((x-ox)/.46)**4-((a-1.02)/.26)**4); neusg=np.exp(-((x)/.30)**4-((a-.52)/.40)**4); lipg=np.exp(-((x)/.50)**4-((a+.0)/.25)**4); lipd=np.clip(G(cv2.dilate(lip,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))),2.),0,1)
huidm=(1-np.exp(-((x-ox-.02)/.46)**6-((a-1.38)/.17)**6))*(1-np.exp(-((x-ox)/.36)**4-((a-1.02)/.15)**4))*(1-np.exp(-((x)/.47)**6-((a+.01)/.21)**6))*st(1.98,1.78,a+.12*x)*(ws>.3); Gh=lambda v,s_:G(v*huidm*ws,s_)/np.maximum(G(huidm*ws,s_),.02)
c1=np.stack([Gh(ch[...,i],7) for i in range(3)],-1); mc=np.array([np.median(ch[...,i][(huidm>.8)&(ws>.8)]) for i in range(3)]); ch=ch-(c1-mc)*(.80*st(.02,.25,G(huidm*ws,7)))[...,None]*(1-lipd*.75)[...,None]
g1=Gh(ll,18); m1=np.median(ll[(huidm>.8)&(ws>.8)]); ll=ll-(g1-m1)*.58*st(.02,.25,G(huidm*ws,18))*(1-oogg*.5)*(1-neusg*.45)
g2=Gh(ll,7); mond=np.maximum(np.exp(-((x-.62)/.46)**4-((a-.05)/.60)**4),st(-.28,-.42,a)); ll=ll-(g2-m1)*.68*mond*(1-lipd)*st(.02,.25,G(huidm*ws,7))   # the hollows of the pursed mouth
nb_=np.exp(-((x)/.20)**4-((a-.95)/.33)**4); ll=ll+(G(cv2.morphologyEx(ll.astype('f4'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,21))),1.5)-ll)*nb_   # the shadow side of the bridge of the nose
vh=st(1.52,1.62,a)*st(2.05,1.9,a+.1*x); g3=Gh(ll,8); ll=ll-(ll-g3)*.62*vh*st(.3,.9,huidm)   # the lines of the raised forehead
og=np.exp(-((x-ox+.02)/.40)**4-((a-.74)/.17)**4); g4=Gh(ll,8); ll=ll+np.clip(g4-ll,-.02,.5)*.55*og   # under the eyes
ll=np.where(ll>m1+.08,m1+.08+(ll-m1-.08)*.38,ll)   # shine
lg=ll[...,None]+ch
# ---- hair: where it starts on the photo, read per column and made smooth
L2=np.exp(G(ll,1.5)); hl=np.full(W_,np.nan); amax=2.9
for c in range(0,W_,3):
    k=np.where((ws[:,c]>.25)&(a[:,c]>1.62)&(a[:,c]<amax))[0]
    if len(k)<8: continue
    d=L2[k,c]<.55; r_=k[::-1]; d=d[::-1]
    for i in range(len(r_)-6):
        if d[i:i+6].all(): hl[c]=a[r_[i],c]; break
xc=np.abs(np.arange(W_)-W_/2)/S; ok=~np.isnan(hl); print('haarlijn a per x (px van het midden):',[(int(v),round(float(np.nanmedian(hl[(np.abs(xc-v)<8)])),2)) for v in (0,20,40,60,80,100,120,140) if (ok&(np.abs(xc-v)<8)).any()])
np.save('/tmp/gz/d/hl.npy',np.stack([xc,hl])); pickle.dump(dict(lg=lg,ws=ws,a=a,x=x,z=z,lip=lip,doog=doog,bas=bas,oor=oor,oog=oog_,mu=mu),open('/tmp/gz/d/t1.pkl','wb'))
o=srgb(np.exp(lg)*doel)*(.35+.65*ws[...,None]); cv2.imwrite('/tmp/gz/d/t1.jpg',(np.clip(o,0,1)[...,::-1]*255).astype('u1')); print(o.shape)
# ======== the mouth of the photo on the lips of the head
from scipy.interpolate import RBFInterpolator
from lus import lippenrand
SKIN=os.environ.get('SKIN','#d79f7e'); doel=hx(SKIN); cx=W_/2; lus,_=lippenrand(); fl=eilanden(FU,len(UV)); hf=[i for i in range(9) if UV[FU[fl==i]].reshape(-1,2).min(0)[0]>.63 and (fl==i).sum()>3000][0]; VU=np.zeros((NV,2)); VU[FV[fl==hf].ravel()]=UV[FU[fl==hf].ravel()]; lp_=hoofdxy(VU[lus])*S; lpu=np.stack([TH_-lp_[:,1],lp_[:,0]],1); print('mondlijn op de tegel',lpu.min(0).round(),lpu.max(0).round(),'bovenrand midden',lpu[np.abs(lpu[:,0]-cx)<12][:,1].round())
FO=np.array([(-90.5,690),(-82,665),(-62,648),(-42,639),(-24.5,636),(-12,641),(0,648),(-72,722),(-42,743),(-14,759),(0,761)],float); ME=np.array([(-80.5,693),(-63,672),(-51,659),(-37,651),(-23,648),(-11,651),(0,654),(-65,727),(-48,752),(-18,764),(0,766)],float)
ank=np.array([(cx+150*np.cos(t),700+112*np.sin(t)) for t in np.linspace(0,2*np.pi,28,endpoint=False)]+[(cx-28,612),(cx+28,612),(cx,606)]); s_=np.array([1,1.]); MEs=np.concatenate([ME+[cx,0],ME*[-1,1]+[cx,0],ank]); DIs=np.concatenate([FO-ME,(FO-ME)*[-1,1],np.zeros((len(ank),2))]); _,u=np.unique(MEs.round(1),axis=0,return_index=True); rb=RBFInterpolator(MEs[u],DIs[u],kernel='thin_plate_spline',smoothing=.5)
x0,x1,y0,y1=int(cx-155),int(cx+155),585,815; gx,gy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); dv=rb(np.stack([gx.ravel(),gy.ravel()],1).astype(float)).reshape(gx.shape+(2,)); rr=np.hypot((gx-cx)/152,(gy-700)/113); dv*=st(1.,.9,rr)[...,None]; lg[y0:y1,x0:x1]=cv2.remap(lg.astype('f4'),(gx+dv[...,0]).astype('f4'),(gy+dv[...,1]).astype('f4'),cv2.INTER_CUBIC)
# ======== together with the painted face: its fine skin over the photo, its colours where the photo sees nothing
c=doel*np.exp(lg); ww=(st(.20,.80,G(ws,5.))*st(.02,.35,ws))[...,None]; lb=np.log(np.maximum(bas,1e-3)); hf_=lb-G3(lb,1.6); dz=st(1.,5.,doog)*(1-lip*.6); c=c*np.exp(hf_*1.7*dz[...,None])
wv=((ws>.75)&(doog>8)&(lip<.1)&(a<1.80-.28*x)&(x<1.25)).astype('f4'); df=np.log(np.maximum(c,1e-3))-lb; gr=G3(df*wv[...,None],20)/np.maximum(G(wv,20),1e-4)[...,None]; gem=np.median(df[(wv>0)&(a<.6)],0); na=st(.0,.10,G(wv,20))[...,None]; gr=gem+(gr-gem)@lw[:,None]*.8+(gr-gem-((gr-gem)@lw)[...,None])*.25; gain=np.exp(np.clip(gr*na+gem*(1-na),-.45,.45)); print('verschil met het geschilderde gezicht',gem.round(3)); uit=bas*gain*(1-ww)+c*ww
# ======== eyes: the colours of the shadow on the lids calmer, no white of the photo left on the rim
L_=np.log(np.maximum(uit,1e-3)); l_=L_@lw; ch=L_-l_[...,None]; hm=np.log(doel)-np.log(doel)@lw; m=np.exp(-((x-ox)/.40)**4-((a-1.03)/.22)**4)[...,None]; ch=ch*(1-.45*m)+hm*.45*m; l_=l_+np.maximum(0,-(l_-np.log(doel@lw)+.15))*.25*m[...,0]; uit=np.exp(l_[...,None]+ch)
u8=(np.clip(srgb(uit),0,1)*255).astype('u1'); vul=cv2.inpaint(u8,cv2.dilate(oog_,np.ones((5,5),'u1')),3*S,cv2.INPAINT_TELEA); sm=cv2.GaussianBlur(cv2.dilate(oog_,np.ones((5,5),'u1')).astype('f4'),(0,0),1.2)[...,None]; uit=uit*(1-sm)+lin(vul/255.)*sm
LR=np.clip(G(lip,1.2)*1.15,0,1)[...,None]; uit=uit*(1-LR*(1-np.array([.90,.80,.84])))   # the lips a little deeper
# ======== the inside edge of the lips and what lies between them
gat=np.zeros((H,W_),'u1'); cv2.fillPoly(gat,[np.round(lpu*16).astype('i4').reshape(-1,1,2)],1,cv2.LINE_8,4); af=cv2.distanceTransform(1-gat,cv2.DIST_L2,5)/S; uit=uit*(1-.42*st(2.4,0,af))[...,None]
# ======== strokes: many thin lines, drawn four times as fine
def strepen(L,dik,F=4,vak=None):  # L: list of (points n x 2, strength); gives how much of every pixel is covered
    x0,y0,x1,y1=vak; B=np.zeros(((y1-y0)*F,(x1-x0)*F),'f4')
    for p,k in L:
        T=np.zeros_like(B) if False else None; pp=np.round((p-[x0,y0])*F*16).astype('i4').reshape(-1,1,2); m=max(1,int(round(dik*F*(.75+.5*((hash((round(float(p[0,0]),2),round(float(p[0,1]),2)))%97)/97)))))
        bx0,by0=np.maximum(((p.min(0)-[x0,y0])*F-m*2).astype(int),0); bx1,by1=((p.max(0)-[x0,y0])*F+m*2+1).astype(int); sub=B[by0:by1,bx0:bx1]
        if sub.size==0: continue
        t=np.zeros_like(sub); cv2.polylines(t,[pp-np.array([bx0,by0])*16],False,1.,m,cv2.LINE_AA,4); B[by0:by1,bx0:bx1]=sub+(1-sub)*t*k
    U=np.zeros((H,W_),'f4'); U[y0:y1,x0:x1]=cv2.resize(B,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); return U
rg=np.random.default_rng(8)
# ---- brows: the shape of the photo, filled with hairs. Left half measured, right half its mirror
br=np.clip(-(G(ll0:=np.log(np.maximum(uit,1e-3))@lw,1.)-G(ll0,16)),0,None)*np.exp(-((x-ox-.02)/.50)**6-((a-1.38)/.16)**6); br=st(.07,.30,br)*(z>-.9)*(np.abs(xx-W_/2)<262); br=(br+M_(br))/2; cv2.imwrite('/tmp/gz/d/br.jpg',(br*255).astype('u1'))
li=br[:, :W_//2]; kol=np.where(li.max(0)>.5)[0]; kx=np.arange(kol.min(),kol.max()+1); mid_=np.array([ (li[:,k]*np.arange(H)).sum()/max(li[:,k].sum(),1e-3) for k in kx]); hv=np.array([li[:,k].sum() for k in kx]); pm=np.polyfit(kx,mid_,5,w=np.sqrt(hv)); ph=np.polyfit(kx,hv,4); print('wenkbrauw van',kx.min(),'tot',kx.max(),'dikte',hv.max().round(1),'midden y',np.polyval(pm,[kx.min(),kx.mean(),kx.max()]).round())
BD_=float(os.environ.get('WENK','1.0')); WL=[]; kb,ke=818.,kx.min()-7.
for i in range(470):
    t=rg.random(); X=kb+(ke-kb)*t; h_=max(4.,np.polyval(ph,np.clip(X,kx.min()+4,kx.max()-4)))*1.24*(st(0,.10,t)*.35+.65)*(1-.72*st(.62,1.,t)); y_=np.polyval(pm,np.clip(X,kx.min(),kx.max()))+ (np.clip(rg.normal(0,.27),-.5,.5))*h_; hel=np.polyval(np.polyder(pm),np.clip(X,kx.min(),kx.max())); 
    hoek=np.interp(t,[0,.12,.45,.75,1.],[78,58,30,12,4])+rg.normal(0,7)+(y_-np.polyval(pm,np.clip(X,kx.min(),kx.max())))/h_*26; le=np.interp(t,[0,.2,.6,1],[11,17,17,11])*(.75+.5*rg.random()); b0_=np.arctan2(hel,1)   # upwards and outwards (to the left), lying down along the brow towards its end
    th=np.radians(hoek); d0=np.array([-np.cos(th),-np.sin(th)]); ax=np.array([-np.cos(b0_),-np.sin(b0_)]); u_=np.linspace(0,1,6)[:,None]; d1=d0*.55+ax*.45; p=np.array([X,y_])+(d0*u_*(1-u_*.5)+d1*u_*u_*.5)*le; WL.append((p,.50+.35*rg.random()))
WR=[(np.stack([W_-1-p[:,0]+rg.normal(0,.6),p[:,1]+rg.normal(0,.6)],1),k) for p,k in WL]; yb0,yb1=int(mid_.min()-40),int(mid_.max()+40); sw=strepen(WL+WR,1.15,vak=(int(ke-30),yb0,int(W_-ke+30),yb1)); BK=hx('#4c382d'); zb=np.clip(G(br,1.5)*1.05,0,1); vk_=np.maximum(st(820,790,xx),st(W_-820,W_-790,xx)); mb=np.clip((zb*.34+sw*(.42+.58*st(.02,.35,G(br,3.)))*.66)*(.45+.55*vk_),0,.92)*BD_; uit=uit*(1-mb[...,None])+BK*mb[...,None]*(1+.16*rg.normal(size=(H,W_,1)).astype('f4'))
# ---- her beauty spot, beside the nose (place read from the photo)
vx,vy=934,564; vl_=np.exp(-(np.hypot((xx-vx)/4.6,(yy-vy)/4.6)**2.6)); uit=uit*(1-vl_[...,None]*np.array([.34,.46,.50]))
# ---- lashes on the upper lid, longer to the outside; a fine line along the rim
LL=[]; RL=[]
for xy,an,dd in RAND[K.g]:
    p=np.stack([TH_-xy[:,1]*S,xy[:,0]*S],1); c_=p.mean(0); li_=c_[0]<W_/2; o=np.argsort(p[:,0]); bo=p[p[:,1]<=np.interp(p[:,0],[p[:,0].min(),p[:,0].max()],[p[p[:,0].argmin(),1],p[p[:,0].argmax(),1]])+.5]; bo=bo[np.argsort(bo[:,0])]; 
    for i in range(70):
        t=rg.random(); X=np.interp(t,[0,1],[bo[0,0]-3,bo[-1,0]+1] if li_ else [bo[-1,0]+3,bo[0,0]-1]); Y=np.interp(X,bo[:,0],bo[:,1]); buiten=1-t; s_=-1 if li_ else 1; le=np.interp(t,[0,.25,.6,1],[24,25,19,10])*(.8+.35*rg.random()); hk_=np.radians(np.interp(t,[0,.3,.65,1],[32,58,84,104])+rg.normal(0,4)); d0=np.array([s_*np.cos(hk_)*1.25,-np.sin(hk_)*.55]); d1=np.array([s_*np.cos(hk_)*.8,-np.sin(hk_)*1.15]); u_=np.linspace(0,1,7)[:,None]; LL.append((np.array([X,Y])+(d0*u_*(1-u_)+d1*u_*u_)*le,.55+.3*rg.random()))
al_=strepen(LL,.55,vak=(560,360,1165,500)); al_=al_*.66; uit=uit*(1-al_[...,None])+np.array([.014,.010,.009])*al_[...,None]
# ---- hair: a round hairline as on the photo; roots lying to the back, the skin still showing between the first ones
lh=dict(lijn=2.13,boog=.20,slaap=-1.16); m0=haarmasker(dict(korthaar=lh),K3); MH=R90(m0[:TH_].astype('f4')); MH=np.maximum(MH,M_(MH)); 
def veeg(hoek,L=33,br=.8):  # fine hairs lying in one direction
    k=np.zeros((L,L),'f4'); c=L//2; r=np.radians(hoek); cv2.line(k,(int(round(c-np.cos(r)*c)),int(round(c+np.sin(r)*c))),(int(round(c+np.cos(r)*c)),int(round(c-np.sin(r)*c))),1.,1,cv2.LINE_AA); v=cv2.filter2D(rg.normal(size=(H,W_)).astype('f4'),-1,cv2.GaussianBlur(k,(0,0),br)); return v/v.std()
vl,vm,vr_=veeg(180-28),veeg(90),veeg(28); zl=st(-60,-10,xx-W_/2); ko1=vl*(1-zl)+vr_*zl   # from the parting to both sides
ko2=G(rg.normal(size=(H,W_)),5); ko2/=ko2.std(); MZ=G(MH,4.5); rnd_=st(.10,.95,np.clip(MZ+ko1*.24*(1-np.abs(2*MZ-1)),0,1)); hk=hx(q['hair'])*.45+hx(q['accent'])*.55; hz=hk*np.exp(.17*ko1+.10*ko2)[...,None]*.98
nahaar=G((a>1.9-.25*x)*1.,4)[...,None]; schoon_=np.log(np.maximum(uit,1e-3)); sk=np.median(schoon_[(a>1.72)&(a<1.86)&(x<.35)],0); vr=st(1.84,2.0,a+.30*x**2)[...,None]*(ws>.02)[...,None]; vul_=np.exp(schoon_*(1-vr)+(sk+(schoon_@lw-G(schoon_@lw,2))[...,None]*.5)*vr); uit=vul_*(1-rnd_[...,None]*.97)+hz*rnd_[...,None]*.97
uit=uit*(1-.26*st(-.22,-.62,R90(K3.n[:TH_,:,1].astype('f4')))*(a<-.2)*(z>-1.6))[...,None]   # under the chin and the jaw: shade
pickle.dump(dict(uit=uit,a=a,x=x,z=z,lip=lip,doog=doog,bas=bas,oor=oor,oog=oog_,ws=ws,MH=MH),open('/tmp/gz/d/t2.pkl','wb')); cv2.imwrite('/tmp/gz/d/t2.jpg',(np.clip(srgb(uit),0,1)[...,::-1]*255).astype('u1'),[1,93])
vol=basis.copy(); vol[:TH_]=L90(uit.astype('f4')); vol[TH_:]=vol[TH_:]*(np.median(uit[(a<-.95)&(a>-1.6)&(x<.5)],0)/np.median(basis[TH_:].reshape(-1,3),0)); cv2.imwrite('/tmp/mh/w/sophie-tegel.jpg',(np.clip(srgb(vol),0,1)[...,::-1]*255+.5).astype('u1'),[1,95]); print('tegel',vol.shape,'borst',(srgb(np.median(vol[TH_:].reshape(-1,3),0))*255).round())
