# MakeHuman (CC0): lichaam vormen, kleding en haar passen, botten zoeken
import numpy as np, json
from pak import lees, A
BM,BR,_,_,_=lees('base.pack'); TM,TR,_,_,_=lees('targets.pack')
BASE=BR['positions'].reshape(-1,3).astype('f8'); NV=len(BASE)
FV=BR['faceVerts'].reshape(-1,4); FU=BR['faceUVs'].reshape(-1,4); UV=BR['uvs'].reshape(-1,2)
WOFF,WB,WV=BR['wOff'],BR['wBone'],BR['wVal']; BONES=[b['name'] for b in BM['bones']]
W=np.zeros((NV,len(BONES))); 
for i in range(NV): W[i,WB[WOFF[i]:WOFF[i+1]]]=WV[WOFF[i]:WOFF[i+1]]
REG=BR['regions']
def target(n):
    o,c,s=TM['targets'][n]; f=lambda k:np.cumsum((TR[k+'lo'][o:o+c].astype('u2')|(TR[k+'hi'][o:o+c].astype('u2')<<8)).astype('<i2').astype('i4')).astype('i2')
    i=np.cumsum(TR['idx'][o:o+c].astype('i8')); return i,np.stack([f('x'),f('y'),f('z')],1)*s
_c={}
def add(P,n,w=1.):
    if not w: return
    if n not in TM['targets']: raise KeyError(n)
    if n not in _c: _c[n]=target(n)
    i,d=_c[n]; P[i]+=d*w
def tri(v,a,b,c):  # weight over three steps at 0, .5, 1
    return {a:max(0,1-2*v),b:1-abs(2*v-1),c:max(0,2*v-1)}
_nb=None
def netjes(P):  # a smooth bust: clothes never show more than they should. The body is rounded off there, and everything that is fitted on it follows
    global _nb
    import scipy.sparse as sp; from scipy.spatial import cKDTree
    if _nb is None:
        F=FV; a=F.ravel(); c=np.roll(F,-1,1).ravel(); k=a!=c; a,c=a[k],c[k]; M=sp.coo_matrix((np.ones(2*len(a)),(np.r_[a,c],np.r_[c,a])),shape=(NV,NV)).tocsr(); M.data[:]=1.; d=np.asarray(M.sum(1)).ravel(); _nb=(sp.diags(1/np.maximum(d,1))@M,np.unique(F))
    M,lijf=_nb; y0,y1=P[lijf,1].min(),P[lijf,1].max(); u=(P[lijf,1]-y0)/(y1-y0); D=np.zeros_like(P)
    for s in(-1,1):
        q=lijf[(u>.64)&(u<.80)&(P[lijf,0]*s>.25)&(P[lijf,0]*s<1.7)]; t=q[np.argmax(P[q,2])]; d=np.linalg.norm(P-P[t],axis=1); w=np.zeros(len(P)); w[lijf]=np.clip((.62-d[lijf])/.30,0,1); w=w*w*(3-2*w); Q=P.copy()
        for _ in range(60): Q+=(M@Q-Q)*(w*.6)[:,None]
        D+=Q-P
    hulp=np.setdiff1d(np.arange(len(P)),lijf); g=np.linalg.norm(D,axis=1)>1e-5; dd,ii=cKDTree(P[lijf]).query(P[hulp],k=6); ww=1/np.maximum(dd,1e-3); ww/=ww.sum(1,keepdims=True); D[hulp]=(D[lijf][ii]*ww[...,None]).sum(1)*(dd[:,:1]<.6)
    return P+D
def body(female=0.,age=.5,muscle=.5,weight=.5,height=.5,prop=.5,race=None,cup=.5,firm=.5,extra=None):
    """age .5 = 25 years, 1 = 90; race: {'caucasian':1}"""
    P=BASE.copy(); race=race or {'caucasian':1.}; G={'female':female,'male':1-female}; AG={'young':1-max(0,(age-.5)*2),'old':max(0,(age-.5)*2)}
    MU=tri(muscle,'minmuscle','averagemuscle','maxmuscle'); WE=tri(weight,'minweight','averageweight','maxweight'); H={'minheight':max(0,1-2*height),'maxheight':max(0,2*height-1)}; PR={'uncommonproportions':max(0,1-2*prop),'idealproportions':max(0,2*prop-1)}
    CU=tri(cup,'mincup','averagecup','maxcup'); FI=tri(firm,'minfirmness','averagefirmness','maxfirmness')
    for g,wg in G.items():
        if not wg: continue
        for a,wa in AG.items():
            if not wa: continue
            for r,wr in race.items(): add(P,f'macrodetails/{r}-{g}-{a}',wg*wa*wr)
            for m,wm in MU.items():
                for w,ww in WE.items():
                    k=wg*wa*wm*ww
                    if not k: continue
                    add(P,f'macrodetails/universal-{g}-{a}-{m}-{w}',k)
                    for h,wh in H.items():
                        if wh: add(P,f'macrodetails/height/{g}-{a}-{m}-{w}-{h}',k*wh)
                    for p,wp in PR.items():
                        if wp: add(P,f'macrodetails/proportions/{g}-{a}-{m}-{w}-{p}',k*wp)
                    if g=='female':
                        for c,wc in CU.items():
                            for f,wf in FI.items():
                                n=f'breast/female-{a}-{m}-{w}-{c}-{f}'
                                if wc*wf and n in TM['targets']: add(P,n,k*wc*wf)
    for n,v in (extra or {}).items():
        if n.startswith('lr:'):
            for s in 'lr': 
                q=n[3:].split('/'); add(P,f'{q[0]}/{s}-{q[1]}',v)
        else: add(P,n,v)
    return netjes(P) if female>.5 else P
def joint(P,n): return P[BM['joints'][n]].mean(0)
def bone(P,b): 
    q=next(x for x in BM['bones'] if x['name']==b); return joint(P,q['head']),joint(P,q['tail'])
def vier(a,sz):  # mixed triangles and quads -> quads, a triangle repeats its first corner
    o=np.concatenate([[0],np.cumsum(sz)[:-1]]); r=np.stack([a[np.minimum(o+k,len(a)-1)] for k in range(4)],1); r[sz==3,3]=r[sz==3,0]; return r
class Proxy:
    def __init__(s,f):
        s.naam=f; m,r,_,_,_=lees('proxies/'+f+'.pack'); s.meta=m; s.ref=r['refs'].reshape(-1,3).astype('i8'); s.w=r['weights'].reshape(-1,3).astype('f8'); s.off=r['offsets'].reshape(-1,3).astype('f8'); s.size=r['faceSizes'].astype('i8'); s.fv=vier(r['faceVerts'].astype('i8'),s.size); s.fu=vier(r['faceUVs'].astype('i8'),s.size); s.uv=r['uvs'].reshape(-1,2); s.dele=r['deleteVerts'].astype('i8'); s.mat=m.get('material')
    def fit(s,P):
        sc=np.ones(3)
        for a,q in enumerate(s.meta['scale']):
            if q: sc[a]=abs(P[q[0]][a]-P[q[1]][a])/q[2]
        return (P[s.ref]*s.w[...,None]).sum(1)+s.off*sc
    def skin(s):
        w=(W[s.ref]*s.w[...,None]).sum(1)
        if 'halter' in s.naam: a=[i for i,b in enumerate(BONES) if b.startswith(('upperarm','lowerarm','wrist','finger','metacarpal','clavicle','shoulder'))]; w[:,BONES.index('spine01')]+=w[:,a].sum(1); w[:,a]=0   # a dress without sleeves does not follow the arms
        return w
def tris(fv,fu):  # quads (or triangles with a repeated corner) to triangles, one vertex per corner pair (v, uv)
    t=np.concatenate([np.stack([fv[:,[0,1,2]],fu[:,[0,1,2]]],-1),np.stack([fv[:,[0,2,3]],fu[:,[0,2,3]]],-1)]); ok=(t[:,0,0]!=t[:,1,0])&(t[:,1,0]!=t[:,2,0])&(t[:,0,0]!=t[:,2,0]); return t[ok]
def weld(t):  # (T,3,2) -> vertex list (v, uv) and indices
    k=t.reshape(-1,2); u,inv=np.unique(k,axis=0,return_inverse=True); return u,inv.reshape(-1,3)
