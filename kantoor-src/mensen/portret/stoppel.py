# the beard, the sideburn and the fade of the sides on the picture of the face: an even coat of short hairs, each one drawn.
# The photo gives how dark it is; its light streaks and stretched spots (jaw, lobe of the ear) go out.
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from persoon import *
import cv2
BX,BY=.62*4,1426/2
def plek(px,py,S): return np.array([py/BX*S,(575-px/BX)*S])   # from the upright picture (1426 wide) to column, row
def veelhoek(pts,S,H,W,sig):
    m=np.zeros((H,W),'f4')
    for sp in(0,1): p=np.array([plek(BY*2-x if sp else x,y,S) for x,y in pts]); u=np.zeros((H,W),'u1'); cv2.fillPoly(u,[np.round(p*16).astype('i4').reshape(-1,1,2)],255,cv2.LINE_AA,4); m=np.maximum(m,u/255.)
    return cv2.GaussianBlur(m,(0,0),sig*S)
SNOR=[(713,507),(676,509),(650,521),(630,545),(628,580),(646,600),(655,565),(690,546),(713,549)]
WANG=[(416,395),(428,448),(452,487),(492,514),(545,533),(600,545),(630,566),(640,606),(660,634),(690,642),(713,636),(713,742),(640,740),(560,728),(480,698),(430,660),(392,612),(368,566),(364,500),(370,420)]
SOKJE=[(713,628),(694,630),(690,655),(713,662)]
BAKK=[(420,420),(366,440),(369,330),(372,250),(376,190),(440,190),(431,260),(423,330)]
def vol(S,H,W):  # 0..1 how full the hair is: short round the ears and at the neck, full above
    kx=[0,100,200,250,300,400,450,713]; o=[540,525,455,392,345,338,300,262]; t=[215,185,135,108,92,92,96,100]; cc,rr=np.meshgrid(np.arange(W)/S*BX,575*0+np.abs(np.arange(H)+.5-H/2)/S*BX); px=BY-rr; on=np.interp(px,kx,o); bo=np.interp(px,kx,t); f=np.clip((on-cc)/(on-bo),0,1); f=f*f*(3-2*f); return cv2.GaussianBlur((.20+.80*f).astype('f4'),(0,0),6*S)
LEL=[(326,530),(368,535),(388,600),(352,622),(322,596)]
KALM=[(437,186),(470,172),(512,182),(506,250),(478,335),(437,345)]
def haren(H,W,S,dicht,n,lang,ri,rg,sp=.42):  # n hairs where there is room for them; ri(row, col): direction in the tile (dx along columns = down the face)
    m=np.zeros((H*2,W*2),'u1'); l=np.zeros((H*2,W*2),'u1'); yy=rg.random(n*3)*H; xx=rg.random(n*3)*W; k=dicht[yy.astype(int),xx.astype(int)]>rg.random(n*3); yy,xx=yy[k][:n],xx[k][:n]
    dx,dy=ri(yy,xx); an=rg.normal(0,sp,len(yy)); c,s=np.cos(an),np.sin(an); dx,dy=dx*c-dy*s,dx*s+dy*c; L=lang*S*(.55+.7*rg.random(len(yy))); ex,ey=xx+dx*L,yy+dy*L; kr=rg.normal(0,.16,len(yy))*L; mx,my=(xx+ex)/2-dy*kr,(yy+ey)/2+dx*kr; st_=rg.random(len(yy))
    for i in range(len(yy)):
        q=np.round(np.array([[xx[i],yy[i]],[mx[i],my[i]],[ex[i],ey[i]]])*2*16).astype('i4').reshape(-1,1,2); licht=st_[i]>.86; t=np.zeros(1); cv2.polylines(l if licht else m,[q],False,int(120+135*st_[i]),1,cv2.LINE_AA,4)
    f=lambda a:cv2.resize(a.astype('f4')/255,(W,H),interpolation=cv2.INTER_AREA); return f(m),f(l),len(yy)
def coat(uit,doel,K,S,M,dik,zlok,H,W_,rg=None):  # uit: the face (linear), M: hair of the head, dik: how full it is
    rg=rg or np.random.default_rng(12); G=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*S); up=lambda a:cv2.resize(a[:575].astype('f4'),(W_,H),interpolation=cv2.INTER_LINEAR); lip=np.clip(G(up(K.lip),.6)*1.6,0,1)
    snor=veelhoek(SNOR,S,H,W_,2.2); wang=st(.12,.92,veelhoek(WANG,S,H,W_,5.)); sok=veelhoek(SOKJE,S,H,W_,2.); bak=veelhoek(BAKK,S,H,W_,3.2); neus=st(.10,.5,G((up(K.a)>.30)&(np.abs(up(K.x))<.34),2.)) if 0 else 0
    kinv=.72+.28*st(560,650,BY-np.abs(np.arange(H)+.5-H/2)/S*BX)[:,None]; b=np.maximum.reduce([snor*.95,wang*kinv,sok*.9,bak*.55])*(1-lip); rr=np.mgrid[0:H,0:W_][1]/S*BX; b*=1-.60*st(690,742,rr)*(wang>0)   # thinner down the neck
    dal=np.clip(G(b,1.),0,1); band=(np.clip(G(np.clip(M*2,0,1),7)*3.2,0,1)*(1-np.clip(G(np.clip(M*1.15-.15,0,1),1.)*1.1,0,1))*st(345,300,np.mgrid[0:H,0:W_][1]/S*BX))[...,None]
    lg=np.log(np.maximum(uit,1e-3)); buiten=np.clip(1-G(b,3)*3,0,1)*(1-lip)*(1-np.clip(M*2,0,1)); hs=np.stack([G(lg[...,i]*buiten,26) for i in range(3)],-1)/np.maximum(G(buiten,26),2e-2)[...,None]; n_=st(.0,.05,G(buiten,26))[...,None]; hs=hs*n_+np.log(doel*.86)*(1-n_)   # what the skin does below the beard
    laag=np.stack([G(lg[...,i],8) for i in range(3)],-1); hf=lg-np.stack([G(lg[...,i],3.2) for i in range(3)],-1); m=dal[...,None]; rnd_=st(.0,.10,G(M,9))*(1-np.clip(M*1.6,0,1))*(rr_0>1.9) if 0 else None; kalm=np.maximum(veelhoek(KALM,S,H,W_,4.),veelhoek(LEL,S,H,W_,3.))[...,None]*(1-np.clip(M*1.5,0,1))[...,None]; lg=lg*(1-kalm)+(.35*laag+.65*np.minimum(hs,laag+.3)+np.clip(hf,-.10,.05)*.4)*kalm; zoom_=(st(.0,.06,G(M,10))*(1-np.clip(M*1.4,0,1))*st(330,250,np.mgrid[0:H,0:W_][1]/S*BX))[...,None]; lg=lg-np.maximum(laag-(hs+.04),0)*.8*zoom_   # no light rim under the hairline
    do=hs+np.log(np.clip(1-m*.36*np.array([.86,.96,1.02]),.05,1)); nieuw=.28*np.minimum(laag,hs)+.72*do+np.clip(hf,-.30,.05)*.45; k=np.clip(G(b,1.6)*2.2,0,1)[...,None]; lg=lg*(1-k)+nieuw*k; c=np.exp(lg)
    lc=np.log(np.maximum(c,1e-4)); xx_=up(K.x); aa_=up(K.a); brauw=(np.exp(-((xx_-.62)/.44)**4-((aa_-1.29)/.15)**4))[...,None]; mid=np.stack([G(lc[...,i],6) for i in range(3)],-1); lc=lc+np.minimum(lc-mid,0)*.75*brauw   # the eyebrows a little fuller
    vlak_=(st(1.38,1.62,aa_)*(1-np.clip(M*1.5,0,1))*st(-1.75,-1.45,up(K.z)))[...,None]; ch=lc-lc.mean(-1,keepdims=True); chl=np.stack([G(ch[...,i],12) for i in range(3)],-1); hc_=hs-hs.mean(-1,keepdims=True); lc=lc+(hc_-chl)*.65*vlak_   # no orange lamp on the forehead
    ex=np.maximum(lc.mean(-1,keepdims=True)-(hs.mean(-1,keepdims=True)-.03),0); lc=lc-ex*band; tint=(lc-lc.mean(-1,keepdims=True))*(1-band)+(hs-hs.mean(-1,keepdims=True))*band; c=np.exp(lc.mean(-1,keepdims=True)+tint)
    def ri(y,x):  # down the face, and a little to the back on the cheeks; outwards on the upper lip
        mid=H/2; s=np.sign(y-mid); af=np.abs(y-mid)/S; px=x/S*BX; sn=(px<560)&(af<36); dy=s*np.where(sn,.15+af/36*.95,.18+.25*st(60,130,af)); dx=np.where(sn,.9,1.)*np.ones_like(y); l=np.hypot(dx,dy); return dx/l,dy/l
    d_,l_,n=haren(H,W_,S,np.clip(b*1.05,0,1),42000,2.5,ri,rg); kd=np.array([.040,.027,.020]); kl=np.array([.26,.165,.095]); a=(np.clip(d_*1.25,0,1)*.52)[...,None]; c=c*(1-a)+kd*a; a=(np.clip(l_*1.1,0,1)*.24)[...,None]; c=c*(1-a)+kl*a
    # the head: short hairs where it is thin, so that nothing starts with a hard line
    rand=np.clip(M*1.5,0,1)*(1-.80*st(.75,1.,M)); rr_=lambda y,x:(np.full_like(x,.62),np.sign(y-H/2)*.55); z_=zlok
    def rh(y,x): s=np.sign(y-H/2); af=np.abs(y-H/2)/S; voor=(x/S*BX<200)&(af<104); dy=np.where(voor,s*.35,s*.42); dx=np.where(voor,.94,.9); l=np.hypot(dx,dy); return dx/l,dy/l
    d_,l_,n2=haren(H,W_,S,rand,42000,4.2,rh,rg,.35); a=(np.clip(d_*1.15,0,1)*.62)[...,None]; c=c*(1-a)+kd*1.15*a; a=(np.clip(l_,0,1)*.30)[...,None]; c=c*(1-a)+kl*a; print('haren baard',n,'hoofd',n2); return c,b
