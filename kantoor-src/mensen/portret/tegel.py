# from the raw look-up to a clean face picture: even light, both sides, no teeth or eyeballs in the skin
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from gezicht import *
def sh(n): x,y,z=n[...,0],n[...,1],n[...,2]; return np.stack([np.ones_like(x),x,y,z,x*y,y*z,3*z*z-1,x*z,x*x-y*y],-1)
def schoon(d,K,q,basis,RAND,S=3,licht=.85,kracht=.92,debug=None):
    """d: raw look-up (npz), basis: the painted tile (srgb, 1x); gives the tile S times as large, linear"""
    kl,vw,vis,n=[d[k].astype('f8') for k in('kl','vw','vis','n')]; H,W=kl.shape[:2]; up=lambda a:cv2.resize(a[:575].astype('f4'),(W,H),interpolation=cv2.INTER_LINEAR); G=lambda a,s:cv2.GaussianBlur(a.astype('f4'),(0,0),s*S)
    a,x,z=up(K.a),up(K.x),up(K.z); ny=up(K.n[...,1]); oor=up(K.oor.astype('f4')); kin=st(-.25,-.62,ny)*(a<-.2)   # the underside of the chin and the throat are not in the photo
    w=st(.20,.52,vw)*vis*(1-kin); w=np.where(oor>.3,np.maximum(w,st(.0,.25,vw)*vis),w); mid=H//2
    lum=kl@[.2126,.7152,.0722]; wang=(w>.5)&(a>.25)&(a<2.0)&(oor<.1)&(z>-1.9)&~((np.abs(x-K.ox/K.E)<.42)&(np.abs(a-1.08)<.34)); md=np.median(lum[wang]); wang&=(lum>md*.45)&(lum<md*2.2)
    yy,xx=np.where(wang); k=np.random.default_rng(1).choice(len(yy),min(40000,len(yy)),False); yy,xx=yy[k],xx[k]; B=sh(n[yy,xx]); sd=np.zeros(kl.shape)
    for c in range(3):
        t=np.log(kl[yy,xx,c]); u=np.ones(len(yy))
        for _ in range(12): A=B*u[:,None]; co=np.linalg.solve(A.T@B+np.diag([0]+[len(yy)*.004]*8),A.T@t); e=t-B@co; u=1/(1+(e/.12)**2)
        sd[...,c]=sh(n)@co-(B@co).mean()
    sd=np.clip(sd,-.9,.55); pl=kl/np.exp(sd*licht); mu=np.array([np.median(pl[...,c][wang]) for c in range(3)]); doel=hx(q['skin']); r=np.clip(pl/mu,.015,2.6)
    rm,wm=r[::-1],w[::-1]; t=wm**2.2*np.where(w<.6,1.8,.12); t=t/(w**2.2+t+1e-6); t=G(t,3.5)[...,None]; r2=np.exp(np.log(r)*(1-t)+np.log(rm)*t); ws=G(np.maximum(w,wm),1.6)
    bk=np.clip(G(up(K.bm),1.2)*1.1,0,1); wbr=np.exp(-((a-1.235)/.135)**4)*st(.12,.25,x)*st(1.25,1.0,x)*st(-1.3,-1.0,z); L2=r2@[.2126,.7152,.0722]; r2=r2*(np.minimum(L2,1.)**(wbr*q.get('wenkk',1.2)))[...,None]
    lg=np.log(np.maximum(r2,1e-3)); laag=np.stack([G(lg[...,i],5) for i in range(3)],-1); fijn=lg-laag; gr=np.stack([G(lg[...,i],15) for i in range(3)],-1)
    plooi=np.exp(-((x-.58-.25*np.maximum(0,.35-a))/.20)**2-((a-.16)/.32)**2)*st(-1.2,-.8,z)*q.get('plooi',.9); laag=laag*(1-plooi[...,None])+(gr*.5)*plooi[...,None]; fijn=fijn*(1-plooi[...,None])+np.clip(fijn,-.07,.06)*plooi[...,None]   # the fold of the laugh: gone, the face is at rest here
    sk=q.get('stoppel',.42); kl_b=np.log(1-sk+sk*hx(q.get('baardkl','#6a4c38'))/doel); bb=bk[...,None]; laag=laag*(1-bb*.85)+kl_b*bb; fijn=np.clip(fijn*(1+.25*bb),-.75,.45); r2=np.exp(laag+fijn)
    c=doel*r2**kracht; bas=lin(cv2.resize(basis.astype('f4'),(W,640*S),interpolation=cv2.INTER_CUBIC)); 
    lp=np.clip(G(up(K.lip),.5)*1.5,0,1); lp=np.maximum(lp,np.exp(-(x/.40)**6-((a-.0)/.12)**6)); lp=G(lp,.5)[...,None]; c=c*(1-lp)+bas[:H]*lp   # the lips are painted: in the photo they laugh
    keep=np.zeros((H,W),'u1')
    for xy,an,dd in RAND[K.g]: pp=np.round(xy*S*16).astype('i4').reshape(-1,1,2); cv2.fillPoly(keep,[pp],1,cv2.LINE_8,4); cv2.polylines(keep,[pp],True,1,2*S-1,cv2.LINE_8,4)
    g8=(np.clip(srgb(c),0,1)*255).astype('u1'); vul=cv2.inpaint(g8,keep,3*S,cv2.INPAINT_TELEA); sm=cv2.GaussianBlur(keep.astype('f4'),(0,0),1.2)[...,None]; c=c*(1-sm)+lin(vul/255.)*sm
    ww=st(.15,.75,ws)[...,None]; uit=bas.copy(); uit[:H]=bas[:H]*(1-ww)+c*ww
    if debug: o=np.concatenate([srgb(kl),srgb(c),srgb(uit[:H]),np.repeat(ws[...,None],3,-1)],1); cv2.imwrite(debug,(np.clip(o,0,1)[...,::-1]*255).astype('u1'),[1,88])
    return uit,ws,dict(a=a,x=x,z=z,oor=oor,r=r2)
