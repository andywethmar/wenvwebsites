# from shapes (dieren.py) to a model: surface, three levels of detail, picture coordinates, bones, and the way the hair lies
import sys; sys.path[:0]=['/tmp/di/w','/tmp/mh/w']
from sdf import *; from dieren import *
import json, subprocess, time, os, xatlas, scipy.sparse as sps
from scipy.ndimage import map_coordinates
M_='/tmp/di/m/'; st=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,'f8')-a)/(b-a),0,1))
MAAT={'golden':dict(h=.0021,tri=(15000,4600,1300),kopx=2.1,s=1.),'teckel':dict(h=.0012,tri=(12500,3800,1100),kopx=1.7,s=.36),'kat':dict(h=.0012,tri=(12500,3800,1100),kopx=2.6,s=.47)}
def minder(pos,att,w,idx,targets,err=1.,flags=(),chain=False,lock=None,naam='x'):
    o=0; B=[]; d={'naam':naam,'nv':len(pos),'na':att.shape[1],'ni':idx.size,'w':list(w),'targets':list(targets),'err':err,'flags':list(flags),'chain':chain}
    for k,a,t in(('pos',pos,'<f4'),('att',att,'<f4'),('lock',np.zeros(len(pos)) if lock is None else lock,'<u4'),('idx',idx,'<u4')): b=np.ascontiguousarray(a,dtype=t).tobytes(); d[k]=o; o+=len(b); B.append(b)
    p=M_+naam; open(p+'.bin','wb').write(b''.join(B)); json.dump([d],open(p+'.json','w')); subprocess.run(['node','--max-old-space-size=3000','simpel.mjs',p],cwd=M_,check=True); return [np.array(l,'i8').reshape(-1,3) for l in json.load(open(p+'.out.json'))[0]['lods']]
def knip(v,f):  # drop points nobody uses
    u,i=np.unique(f,return_inverse=True); return v[u],i.reshape(-1,3),u
def grootste(v,f):  # only the large pieces, no loose specks
    g=sps.coo_matrix((np.ones(len(f)*3),(f.ravel(),np.roll(f,1,1).ravel())),shape=(len(v),)*2); n,l=sps.csgraph.connected_components(g,directed=False); c=np.bincount(l); k=c[l]>max(200,.01*c.max()); return knip(v,f[k[f[:,0]]])[:2]
def buren(nv,f,pos=None):  # neighbours over the seams of the picture: points on the same spot count as one
    if pos is not None: _,g=np.unique(np.round(pos*1e6).astype('i8'),axis=0,return_inverse=True); g=g.ravel()
    else: g=np.arange(nv)
    n=g.max()+1; e=np.concatenate([g[f[:,[0,1]]],g[f[:,[1,2]]],g[f[:,[2,0]]]]); e=np.concatenate([e,e[:,::-1]]); A=sps.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr(); A.data[:]=1; D=sps.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); T=sps.coo_matrix((1/np.bincount(g)[g],(g,np.arange(nv))),shape=(n,nv)).tocsr(); return D@A,T,g
def glad(x,N,n,m=None,l=.6):  # smooth values over the surface; m: how much a point may change
    P,T,g=N; y=T@x; mm=1. if m is None else (T@m)[:,None] if x.ndim>1 else T@m
    for _ in range(n): y=y+(P@y-y)*l*mm
    return y[g]
def groep(Vs,f): return [v for v in Vs if v.op=='+' and f(v)]
def afst(Vs,p):  # distance to a group of shapes, without their boxes
    d=np.full(len(p),9.)
    for v in Vs: d=np.minimum(d,v.f(p))
    return d
def gewichten(naam,B,Vs,p,N,s):
    """which bones a point follows. Along a limb the turn-over lies on the plane halfway between the two bones"""
    J={k:np.array(v[1],'f8') for k,v in B['bot'].items()}
    for k in list(J):
        if k.endswith('L'): J[k[:-1]+'R']=J[k]*[-1,1,1]
    nk=plek(B['kop_o'],B['kop_h'],B['kop_s']); R=draai(-B['kop_h']); W={}
    def keten(ks,eind,r):  # shares along a chain; r: half width of every turn-over
        pts=[J[k] for k in ks]+[np.asarray(eind,'f8')]; S=[np.ones(len(p))]
        for i in range(1,len(ks)): a=nrm(pts[i]-pts[i-1]); b=nrm(pts[i+1]-pts[i]); n=nrm(a+b); S.append(st(-r[i-1],r[i-1],(p-pts[i])@n))
        out=[]; rest=np.ones(len(p))
        for i in range(len(ks)): nx=S[i+1] if i+1<len(ks) else 0; out.append(rest*(1-nx)); rest=rest*nx
        return dict(zip(ks,out))
    lijf=groep(Vs,lambda v:v.bot in('romp','nek','kop','rug2','bekken')); dl=afst(lijf,p); romp=groep(Vs,lambda v:v.bot in('romp','rug2')); dr=afst(romp,p)
    ruggen=keten(['bekken','rug1','rug2','nek','kop'],nk([0,.02,.2]),[.085*s,.095*s,.085*s,.05*s]); deel={k:v for k,v in ruggen.items()}; over=np.ones(len(p))
    staart=groep(Vs,lambda v:v.bot=='staart'); ds=afst(staart,p); e=J['st4']+(J['st4']-J['st3']); ks=keten(['st1','st2','st3','st4'],e,[.035*s]*3); d1=nrm(J['st2']-J['st1']); ps=st(-.02*s,.045*s,(p-J['st1'])@d1)*st(-.03*s,.03*s,dr-ds)
    for k in ks: W[k]=ks[k]*ps
    over=over*(1-ps)
    for sd in 'LR':
        sg=1 if sd=='L' else -1
        for a,b,c,d,wb,rr in(('vb','vo','vp',None,.034,(.040,.034)),('ab','ao','am','at',.040,(.050,.032,.026))):
            g=groep(Vs,lambda v:v.bot in [x+sd for x in(a,b,c,d) if x]); dg=afst(g,p); u=st(-wb*s,wb*s,dr-dg)*(p[:,0]*sg>-.01*s); ks_=[x+sd for x in(a,b,c,d) if x]; ein=J[ks_[-1]]+np.array([0,-.35,1])*.05*s; k=keten(ks_,ein,[r*s for r in rr]); 
            # low on the leg the body has no say any more
            u=np.maximum(u,st(.0,.05*s,(J[ks_[1]]-p)[:,1]+.02*s)*(dg<dr)*(p[:,0]*sg>0)); 
            for q in ks_: W[q]=W.get(q,0)+k[q]*u*over
            over=over*(1-u)
    for k in deel: W[k]=deel[k]*over
    names=list(W); X=np.stack([W[k] for k in names],1); X/=X.sum(1,keepdims=True)
    m=1-st(.3,.9,W['kop']+0.); X=glad(X,N,int(14),m=m*.9+.1); X/=X.sum(1,keepdims=True); W=dict(zip(names,X.T.copy()))
    # the head: ears, lower jaw
    q=(p-np.array(B['kop_o']))@R/B['kop_s']; W['kaak']=np.zeros(len(p))
    for sd in 'LR':
        sg=1 if sd=='L' else -1; g=groep(Vs,lambda v:v.tag=='oor' and v.bot=='oor'+sd); do=afst(g,p); dk=afst(groep(Vs,lambda v:v.bot in('kop','nek','romp') and v.tag!='oor'),p); j=J['oor'+sd]; l=np.linalg.norm(p-j,axis=1)
        if naam=='kat': o=st(-.004,.006,dk-do)*st(.004,.018,(p-j)@nrm([.2*sg,1,0]))
        else: L_=.11 if naam=='golden' else .09; o=st(-.0015,.003*(1+s),dk-do)*st(.02*(s+.2),.07*(s+.2),l)*(p[:,0]*sg>0)
        o=glad(o,N,3); o=o*(p[:,0]*sg>0); W['oor'+sd]=o
        for k in W:
            if k!='oor'+sd: W[k]=W[k]*(1-o)
    if 'mond' in B:
        y,hk=B['mond'](q); z0,z1=hk; w=st(z0,z1,q[:,2]); t=.0012+.012*(1-w); on=st(t,-t,q[:,1]-y)*w*st(-.062,-.040,q[:,1]); oren=W['oorL']+W['oorR']; on=on*(oren<.01); W['kaak']=on; 
        for k in W:
            if k!='kaak': W[k]=W[k]*(1-on)
    return W,J
def haartje(n=64,zaad=3): return np.random.default_rng(zaad).random((n,n,n)).astype('f4')
RUIS=haartje()
def ruis(p,l,zaad=0,o=1):  # soft noise in space, 0..1; l: size of a bump in metres
    q=p/l+np.array([13.7,7.3,31.1])*(zaad+1); a=0; w=0
    for i in range(o): a=a+map_coordinates(RUIS,(q*2**i+i*5.3).T,order=1 if o>1 else 3,mode='grid-wrap')*.5**i; w+=.5**i
    a=a/w; return np.clip((a-.5)*(1.25 if o==1 else 1.6)+.5,0,1)
def kammen(naam,B,Vs,W,J,p,n,N,s):
    """the way the hair lies (along the surface, length = how flat) and how long it is (metres)"""
    o=np.array(B['kop_o']); R=draai(-B['kop_h']); q=(p-o)@R/B['kop_s']; neus=o+np.array([0,.012*s if naam!='golden' else .012,.232 if naam=='golden' else .112 if naam=='teckel' else .084])@R.T*B['kop_s']; sx=np.sign(p[:,0]); ax=np.minimum(np.abs(p[:,0])/(.05*s),1)
    F=np.zeros_like(p); kopr=(p-neus); kopr/=np.linalg.norm(kopr,axis=1,keepdims=True)+1e-9
    def rt(*v): return np.stack([np.broadcast_to(np.asarray(x,'f8'),len(p)) for x in v],1)
    onder=st(.2,-.5,n[:,1]); voor=st(.25,.8,n[:,2])
    stro={'bekken':rt(0,-.35-.45*ax,-1),'rug1':rt(0,-.18-.5*ax,-1),'rug2':rt(0,-.18-.55*ax-.9*voor,-1+.9*voor),'nek':rt(0,-.75-.35*voor,-.75+.55*voor),'kop':kopr+rt(0,-.15,-.25),'kaak':kopr+rt(0,-.1,-.3)}
    for k in W:
        b=k[:-1] if k[-1] in 'LR' else k
        if b in('vb','vo','vp','ab','ao','am','at'):
            kind={'vb':'vo','vo':'vp','ab':'ao','ao':'am','am':'at'}.get(b); d=nrm(J[kind+k[-1]]-J[k]) if kind else nrm([0,-.5,1.]); achter=st(.1,.8,-n[:,2])*(b not in('vp','at')); stro[k]=rt(d[0],d[1],d[2])+rt(0,-.25*achter,-.75*achter)
        elif b.startswith('st'): i=int(b[2]); a=J['st%d'%min(i+1,4)]-J['st%d'%min(i,3)]; d=nrm(a); stro[k]=rt(0,d[1],d[2])+rt(0,-.55*st(.2,-.6,n[:,1]),0)
        elif b=='oor': stro[k]=rt(.05*(1 if k[-1]=='L' else -1),-1,-.05) if naam!='kat' else rt(.3*(1 if k[-1]=='L' else -1),1,-.1)
    for k in W: F+=W[k][:,None]*stro[k]
    def raak(F): F=F-n*(F*n).sum(1,keepdims=True); return F/(np.linalg.norm(F,axis=1,keepdims=True)+1e-9)
    F=raak(F)
    for _ in range(4): F=raak(glad(F,N,4))
    return F,q
def eivorm(naam,h=None):
    """surface, normals and levels of detail of one animal; kept on disk because this is the slow part"""
    nm='kat' if naam.startswith('kat') else naam; B,fn=SOORT[naam]; Vs=fn(); m=MAAT[nm]; pad=M_+naam+'.npz'
    t0=time.time(); v,f=gaas(Vs,h or m['h']); v,f=grootste(v,f); v=opvlak(Vs,v.astype('f8'),2); o=np.array(B['kop_o']); w=st(-.25,.35,((v-o)@nrm([0,.35,1]))/(.2*m['s']**.5 if nm=='golden' else .09)); pw=v+(v-o)*(w*(m['kopx']-1))[:,None]
    g=helling(Vs,v); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; l0=minder(pw,g,[.012]*3,f,[m['tri'][0]],naam='fijn')[0]; v,f,u=knip(v,l0); print(naam,'fijn',len(w),'->',len(v),len(f),round(time.time()-t0,1))
    at=xatlas.Atlas(); at.add_mesh(v.astype('f4'),f.astype('u4')); co=xatlas.ChartOptions(); co.max_iterations=5; co.normal_deviation_weight=.2; co.roundness_weight=.002; co.straightness_weight=2; co.normal_seam_weight=.5; co.max_cost=30.; po=xatlas.PackOptions(); po.resolution=1000; po.padding=5; po.bilinear=True; at.generate(co,po); vm,ix,uv=at[0]; ix=ix.astype('i8'); print('kaarten',at.chart_count,'vulling',round(float(at.utilization),3),at.width,at.height,'punten',len(vm))
    p=v[vm]; n=helling(Vs,p); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; w=st(-.25,.35,((p-o)@nrm([0,.35,1]))/(.2*m['s']**.5 if nm=='golden' else .09)); pw=p+(p-o)*(w*(m['kopx']*.8-1).clip(0) if hasattr(m['kopx'],'clip') else w*max(0,m['kopx']*.7-1))[:,None]
    lod=[ix]+minder(pw,np.concatenate([n,uv],1),[.01]*3+[.25]*2,ix,m['tri'][1:],chain=True,naam='lod'); print('niveaus',[len(l) for l in lod],round(time.time()-t0,1)); np.savez(pad,p=p,n=n,uv=uv,l0=lod[0],l1=lod[1],l2=lod[2]); return p,n,uv,lod
if __name__=='__main__':
    for k in (sys.argv[1:] or ['golden','teckel','kat','katrond']): eivorm(k)
