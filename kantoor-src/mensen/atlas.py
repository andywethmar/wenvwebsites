# stofatlas (licht, plooi x, plooi y) en haaratlas (licht boven, gaten onder)
import sys; sys.path[:0]=['/tmp/mh/w']
import numpy as np, cv2, json
from eenheden import TEG, HT, STUK
from mhlib import *
TX=A+'textures/'
def im(f,c=1):
    a=cv2.imread(TX+f,cv2.IMREAD_UNCHANGED); 
    return a
def grijs(a): return (a[...,:3].astype('f4')@np.array([.114,.587,.299],'f4')) if a.ndim==3 else a.astype('f4')
def rst(a,s): return cv2.resize(a,(s,s),interpolation=cv2.INTER_AREA)
def masker(f,isl,s):  # which texels of a tile are used
    from eil import eilanden
    x=Proxy(f); fl=eilanden(x.fu,len(x.uv)); m=np.zeros((s,s),'u1'); q=np.isin(fl,isl) if isl is not None else np.ones(len(fl),bool); P=(x.uv[x.fu[q]]*[s,-s]+[0,s]); cv2.fillPoly(m,[a.astype('i4') for a in P],255); return m
def uit(a,m,n=14):  # let the colour run out over the edge of an island
    a=a.copy(); m=(m>0).astype('f4')
    for _ in range(n):
        w=cv2.blur(m,(5,5)); b=cv2.blur(a*(m[...,None] if a.ndim==3 else m),(5,5)); f=(m==0)&(w>1e-4); a[f]=b[f]/(w[f][:,None] if a.ndim==3 else w[f]); m[f]=1
    return a
def ruis(h,w,s,seed): r=np.random.default_rng(seed).normal(size=(h//s+2,w//s+2)).astype('f4'); return cv2.resize(r,(w,h),interpolation=cv2.INTER_CUBIC)
def stof():
    S=2048; L=np.full((S,S),128.,'f4'); N=np.full((S,S,2),128.,'f4')
    bron={'hemd':('outfit_male_casualsuit01',None,'dye',1.),'jasje':('outfit_male_elegantsuit01',None,'dye',.8),'topv':('outfit_female_casualsuit01',None,'solid',1.),'blouse':('outfit_female_elegantsuit01',None,'solid',.25),'trui':('outfit_male_casualsuit02',None,'solid',1.),'vest':('outfit_toigo_suit_with_dinner_jacket',None,'dye',.5),'blazer':('outfit_toigo_female_suit',None,'dye',.5),'jas5':('outfit_male_casualsuit05',None,'solid',.3),'tee':('outfit_male_casualsuit06',None,'solid',1.),'jurk':('outfit_toigo_halter_dress_midi',None,'solid',.4)}
    for nm,(f,isl,srt,kr) in bron.items():
        x,y,s=TEG[nm]; mt=Proxy(f).mat; d=mt.get(srt) or mt.get('dye') or mt['diffuse']; 
        if d not in __import__('os').listdir(TX): d=d.replace('.jpg','.png')
        q=mt['diffuse']; d=q.rsplit('.',1)[0]+'_'+srt+'.'+q.rsplit('.',1)[1]; a=rst(grijs(im(d)),s); m=masker(f,isl,s); mu=np.median(a[m>0]); 
        groot=cv2.GaussianBlur(a,(0,0),s/60); a=128*(1+kr*((a-groot)/mu+.55*(groot-mu)/mu)); L[y:y+s,x:x+s]=uit(np.clip(a,30,250),m)
        nn=q.rsplit('.',1)[0]+'_normal.jpg'
        try: t=cv2.resize(im(nn)[...,:3].astype('f4'),(s,s),interpolation=cv2.INTER_AREA); N[y:y+s,x:x+s]=np.stack([t[...,2],t[...,1]],-1)
        except Exception: print('geen plooien',nm)
    # folds for the pieces without: a few octaves of soft noise, stretched a little, as a height field
    for nm,am in (('jasje',1.3),('blazer',1.3),('vest',1.),('jurk',1.6),('trui',1.1),('topv',.9),('blouse',1.2),('tee',1.)):
        x,y,s=TEG[nm]; h=sum(ruis(s,s,int(s/k),i*7+len(nm))*w for i,(k,w) in enumerate(((7,1.),(15,.55),(31,.25)))); h=cv2.GaussianBlur(h,(0,0),3); gx=cv2.Sobel(h,cv2.CV_32F,1,0)*am*9; gy=cv2.Sobel(h,cv2.CV_32F,0,1)*am*9; N[y:y+s,x:x+s,0]-=gx; N[y:y+s,x:x+s,1]+=gy; L[y:y+s,x:x+s]*=1+np.clip(h,-2,2)*.018
    # weave: a fine grain on all cloth
    g=ruis(S,S,2,3)*2.2+ruis(S,S,1,4)*2.; L+=g
    # skin of hands, arms and legs: only its light
    x,y,s=TEG['huid']; a=rst(grijs(im('skin_young_caucasian_male.jpg')),s); b=grijs(im('skin_young_caucasian_male.jpg')); mu=np.median(rst(b,s)[int(s*.3):int(s*.5),int(s*.25):int(s*.5)]); L[y:y+s,x:x+s]=np.clip(128*(1+1.05*(a-mu)/mu),20,250); N[y:y+s,x:x+s]=128
    for nm,f in (('schoen','outfit_shoes01.jpg'),('sneaker','outfit_shoes05.jpg')):
        x,y,s=TEG[nm]; a=rst(grijs(im(f)),s); mu=np.percentile(a,60 if nm=='schoen' else 70); L[y:y+s,x:x+s]=np.clip(128*a/mu,18,250)
        if nm=='schoen': t=rst(im('outfit_shoes01_normal.jpg')[...,:3].astype('f4'),s); N[y:y+s,x:x+s]=np.stack([t[...,2],t[...,1]],-1)
    x,y,s=TEG['effen']; L[y:y+s,x:x+s]=128; N[y:y+s,x:x+s]=128
    x,y,s=TEG['brei']; yy,xx=np.mgrid[0:s,0:s]; r=np.sin(xx*2*np.pi/8); z=np.sin(yy*2*np.pi/8+np.abs(((xx/8)%1)-.5)*5); L[y:y+s,x:x+s]=128+r*14+z*12; N[y:y+s,x:x+s,0]=128+np.cos(xx*2*np.pi/8)*40; N[y:y+s,x:x+s,1]=128+z*18
    o=np.stack([N[...,1],N[...,0],L],-1); cv2.imwrite('/tmp/mh/uit/mens-stof.jpg',np.clip(o+.5,0,255).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,84,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]); return o
def haar(cellen=None):
    from eenheden import HS,CEL
    H=np.zeros((HS*2,2048),'f4')
    for i,h in enumerate(HT):
        if i==10: continue
        mt=Proxy('hair_'+h).mat; q=mt['diffuse']; d=q.rsplit('.',1)[0]+'_dye.'+q.rsplit('.',1)[1]; a=im(d); rgb=grijs(a); al=a[...,3].astype('f4') if a.ndim==3 and a.shape[2]==4 else np.full(rgb.shape,255.,'f4')
        b=im(q); al2=b[...,3].astype('f4') if b.ndim==3 and b.shape[2]==4 else al; 
        if al.shape!=rgb.shape: al=cv2.resize(al,rgb.shape[::-1])
        w=(al>215) if (al>215).mean()>.05 else (al>60); mu=np.median(rgb[w]); sd=np.percentile(rgb[w],90)-np.percentile(rgb[w],10); 
        r=128*(1+np.clip((rgb-mu)/max(sd,30)*.62,-.8,.95)); wf=w.astype('f4'); r=uit(cv2.resize(r,(510,510),interpolation=cv2.INTER_AREA),cv2.erode(cv2.resize(w.astype('u1'),(510,510),interpolation=cv2.INTER_NEAREST),np.ones((2,2),'u1')),30); al=cv2.resize(al,(510,510),interpolation=cv2.INTER_AREA)
        if h=='long01':  # this picture has hardly any strands: give it strands
            g=np.random.default_rng(5); v=sum(cv2.GaussianBlur(cv2.resize(g.normal(size=(ny,nx)).astype('f4'),(510,510),interpolation=cv2.INTER_CUBIC),(0,0),.5)*w_ for ny,nx,w_ in((5,500,.95),(4,230,.8),(3,90,.28),(2,34,.10))); r=np.clip(128*(1+.55*(r-128)/128)*(1+v*.17),20,240)
        if h.startswith('elvs'): r=128+(r-128)*.55
        if h=='afro01':  # small curls: rings of light
            g=np.random.default_rng(8); c=sum(np.cos(cv2.GaussianBlur(g.normal(size=(510,510)).astype('f4'),(0,0),sg)*sg*am) for sg,am in((2.2,9.),(3.4,7.),(1.5,8.))); r=np.clip(122*(1+.17*(c-c.mean())/c.std()),40,225)
        x,y=(i%4)*512,(i//4)*512; H[y:y+512,x:x+512]=cv2.copyMakeBorder(r,1,1,1,1,cv2.BORDER_REPLICATE); H[HS+y:HS+y+512,x:x+512]=cv2.copyMakeBorder(al,1,1,1,1,cv2.BORDER_REPLICATE)
    from kapsel import lokcel
    l_,a_=lokcel(); x,y=(10%4)*512,(10//4)*512; H[y:y+512,x:x+512]=l_; H[HS+y:HS+y+512,x:x+512]=a_   # cell 10: loose locks
    for i,c in enumerate(cellen or []): x=i*CEL; H[1538:1538+CEL,x:x+CEL]=128+ruis(CEL,CEL,1,i)*16; H[HS+1538:HS+1538+CEL,x:x+CEL]=c*255
    cv2.imwrite('/tmp/mh/uit/mens-haar.jpg',np.clip(H+.5,0,255).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,80]); return H
if __name__=='__main__':
    import os; os.makedirs('/tmp/mh/uit',exist_ok=True); stof(); haar(); print({f:os.path.getsize('/tmp/mh/uit/'+f)//1024 for f in os.listdir('/tmp/mh/uit')})
