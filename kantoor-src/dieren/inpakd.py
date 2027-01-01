# everything of the animals in one file and a picture each
from kleur import *
import gzip
from inpak import schaduw, Uit, dlt
from persoon import _oct
STAPD=5e-5
def oogplaat(naam,T=112):  # front of the eye: iris with a pupil; round for a dog, a slit for a cat
    o=OOG[naam]; yy,xx=np.mgrid[0:T,0:T]; x=(xx+.5)/T*2-1; y=1-(yy+.5)/T*2; r=np.hypot(x,y); a=np.arctan2(y,x); g=np.random.default_rng(5); fi=sum(np.sin(a*k+g.random()*6.28)*g.random() for k in(17,23,31,43,57,71))/3.2; I=hx(o['iris']); ir=o['ir']; rr=r/ir; c=np.tile(hx('#d9cfc4') if not naam.startswith('kat') else hx('#2a2220'),(T,T,1)).astype('f8'); iris=I*(1+.22*fi[...,None])*(1.08-.35*st(.55,1.,rr)[...,None])
    if naam.startswith('kat'): warm=st(.75,.25,rr)[...,None]; iris=iris*(1-warm*.35)+hx('#b98f3e')*warm*.35*(1+.2*fi[...,None]); pu=np.hypot(x/(o['pup']*ir*.92),y/(ir*.82))
    else: warm=st(.9,.35,rr)[...,None]; iris=iris*(1+.25*warm); pu=rr/o['pup']
    c=np.where((rr<1)[...,None],iris,c); rand_=np.exp(-((rr-.98)/.07)**2)[...,None]; c=c*(1-.78*rand_); c=c*(1-st(1.12,.94,pu)[...,None])+.012*st(1.12,.94,pu)[...,None]; c=c*(1-.45*st(-.1,.75,y)[...,None]); zw=st(.86,.95,r)[...,None]; c=c*(1-zw)+hx('#1a1210')*zw; return np.clip(c,0,1)
STROOK=112  # height of the strip under the picture (of 1024): eye, eyelid, leather, brass, tongue, nail, whisker
def model(naam,S=1024):
    global JJ
    t0=time.time(); nm='kat' if naam.startswith('kat') else naam; B,fn=SOORT[naam]; Vs=fn(); s=MAAT[nm]['s']; z=np.load(M_+naam+'.npz'); p,n,uv,lod=z['p'],z['n'],z['uv'],[z['l0'],z['l1'],z['l2']]; N=buren(len(p),lod[0],p); W,J=gewichten(nm,B,Vs,p,N,s); import kleur; kleur.JJ=J
    F,q=kammen(nm,B,Vs,W,J,p,n,N,s); Bl=bloot(nm,B,Vs,p,n,q,W,s); L,plat=lengtes(naam,p,n,q,W,Bl,s); print(naam,'botten en kam',round(time.time()-t0,1))
    # a wave in the coat
    golf={'golden':(.42,.040),'teckel':(.20,.020),'kat':(.10,.030),'katrond':(.14,.030)}[naam]; r=regio(W); a=(ruis(p,golf[1],50,2)-.5)*2*golf[0]*(1+1.2*r['oor']*(naam=='teckel'))*(1-.75*r['kop']); b=np.cross(n,F); K=F*np.cos(a)[:,None]+b*np.sin(a)[:,None]; K*=plat[:,None]
    kaal=np.clip(np.maximum.reduce([Bl['neus'],Bl['oogkas'],Bl['lid']*.0,Bl['zool'],st(.35,.8,Bl['mond'])]),0,1); dek=(1-kaal)*(1-.55*Bl['lid']); ob=st(.0016,-.0006,tagd(Vs,p,'oorbinnen'))*r['oor']*st(-.1,.35,n[:,2]) if nm=='kat' else 0*dek; dek=dek*(1-.72*ob); L=L*(1-.9*kaal); Lm=float(np.percentile(L,99.5)); print('langste haar',round(Lm*1000,1),'mm')
    # the picture
    uv=uv.copy(); uv[:,1]=uv[:,1]*(1-STROOK/1024)+STROOK/1024; T,BC=plaatvlak(uv,lod[0],S); k=T>=0; ti=lod[0][T[k]]; bc=BC[k].astype('f8'); mk=lambda x:(x[ti]*(bc[...,None] if x.ndim>1 else bc)).sum(1); P=mk(p); Nn=mk(n); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9; D=mk(F); D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9; Wt={x:mk(W[x]) for x in W}; Q=(P-np.array(B['kop_o']))@draai(-B['kop_h'])/B['kop_s']; Blt=bloot(nm,B,Vs,P,Nn,Q,Wt,s); c=schilder(naam,B,Vs,P,Nn,Q,Wt,D,Blt,s); im=np.zeros((S,S,3)); im[k]=c
    from scipy.ndimage import distance_transform_edt as edt
    d,(iy,ix)=edt(~k,return_indices=True); im=im[iy,ix]; im[S-STROOK*S//1024:]=.5; e=STROOK*S//1024; im[S-e:,:e]=cv2.resize(oogplaat(naam),(e,e),interpolation=cv2.INTER_AREA)
    # lid: the colour of the hair beside the eye
    o=OOG[naam]; dq=np.linalg.norm(Q*[1,1,1]-np.array(o['c'])*[1,1,1],axis=1); lk=(dq>o['r']*1.5)&(dq<o['r']*2.2)&(Q[:,1]>o['c'][1]); lc=np.median(c[lk],0)*.42; g=np.random.default_rng(3); stp=cv2.GaussianBlur(g.random((e,e)).astype('f4'),(0,0),sigmaX=.8,sigmaY=6); stp=(stp-stp.mean())/stp.std(); im[S-e:,e:2*e]=np.clip(lc*(1+.16*stp[...,None]),0,1)
    for i,h in enumerate({'golden':['#2c2a26','#b9923f','#c26a70','#3b3230','#e9e2d6','#f2ece0'],'teckel':['#8c2f2a','#b9923f','#b4666a','#2a1d18','#cbb9a5','#f2ece0'],'kat':['#3a2619','#b9923f','#b4666a','#cfc4b4','#f4f1ea','#f2ece0'],'katrond':['#3a2619','#b9923f','#b4666a','#cfc4b4','#e9e4da','#f2ece0']}[naam]): w=e//2; im[S-e:,2*e+i*w:2*e+(i+1)*w]=hx(h)
    ao=schaduw(p,n,p,lod[0],ver=.30*s**.7); ao=glad(ao,N,3); print('plaat',round(time.time()-t0,1)); return dict(naam=naam,nm=nm,B=B,J=J,p=p,n=n,uv=uv,lod=lod,W=W,K=K,L=L/Lm,Lm=Lm,dek=dek,ao=ao,kaal=Bl,im=im,s=s,Vs=Vs,q=q,N=N)
if __name__=='__main__':
    import pickle
    for k in sys.argv[1:]: m=model(k); m.pop('Vs'); m.pop('N'); m['B']={a:b for a,b in m['B'].items() if a!='mond'}; pickle.dump(m,open(M_+k+'.pkl','wb')); cv2.imwrite(f'/tmp/di/uit/{k}.png',(m['im'][...,::-1]*255).astype('u1'))
