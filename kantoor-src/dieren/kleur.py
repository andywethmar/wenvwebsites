# the coat of every animal: how long the hair is where, and the picture with its colours and markings (painted in space, so no seams)
from maak import *
import cv2
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
def mengen(a,b,t): t=np.asarray(t)[...,None]; return a*(1-t)+b*t
def som(W,f): return sum([W[k] for k in W if f(k)],np.zeros(len(next(iter(W.values())))))
def lijn(q,P,r):  # how close to a line of points: 1 on it, 0 from r on; r may run along the line
    P=np.asarray(P,'f8'); d=np.full(len(q),9.); R=np.broadcast_to(np.asarray(r,'f8'),len(P))
    for i in range(len(P)-1): a,b=P[i],P[i+1]; t=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1); d=np.minimum(d,np.linalg.norm(q-a-t[:,None]*(b-a),axis=1)/(R[i]*(1-t)+R[i+1]*t))
    return st(1,.35,d)
def regio(W):
    L=lambda *b:som(W,lambda k:(k[:-1] if k[-1] in 'LR' and k not in('kaakL',) else k) in b); return dict(voor=L('vb','vo','vp'),onder=L('vo','vp'),poot=L('vp','at'),achter=L('ab','ao','am','at'),dij=L('ab'),scheen=L('ao'),hiel=L('am'),oor=L('oor'),staart=som(W,lambda k:k.startswith('st')),kop=L('kop','kaak'),nek=L('nek'),romp=L('bekken','rug1','rug2'),borst=L('rug2'),vo=L('vo'),vb=L('vb'),at=L('at'),vp=L('vp'))
def tagd(Vs,p,*t):  # how far from the shapes with this name
    d=np.full(len(p),9.)
    for v in Vs:
        if v.tag in t: d=np.minimum(d,np.abs(v.f(p)) if v.op=='-' else v.f(p))
    return d
def bloot(naam,B,Vs,p,n,q,W,s):
    """where no hair grows: nose, rims of the eyes, inside of the mouth, soles. 1 = bare"""
    neus=st(.0016*s**.5,-.0002,tagd(Vs,p,'neus'))*(tagd(Vs,p,'neus')<.004)*(q[:,2]>(.214 if naam=='golden' else .100 if naam=='teckel' else .0805)); e=OOG[naam]; c=np.array(e['c']); qq=q.copy(); qq[:,0]=np.abs(q[:,0]); de=np.linalg.norm(qq-c,axis=1); binnen=st(e['r']*1.20,e['r']*1.02,de); rand_=st(e['r']*1.42,e['r']*1.14,de)
    zool=st(-.80,-.93,n[:,1])*st(.020*s+.004,.010*s+.002,p[:,1])*som(W,lambda k:k[:2] in('vp','at')); mond=np.zeros(len(p)); 
    if naam=='golden': Y=GM(q); x_=np.abs(q[:,0]); mond=st(.0034,.0020,np.abs(q[:,1]-Y))*(q[:,2]>.110)*st(.02,-.25,-np.abs(n[:,1])+.35)
    else: mond=st(.0016*s**.5+.0004,.0004,tagd(Vs,p,'mond'))
    return dict(neus=neus,oogkas=binnen,lid=rand_,zool=zool,mond=mond,de=de)
OOG={'golden':dict(c=(.0348,.0348,.1186),r=.0132,uit=9.,iris='#4a2d1a',pup=.42,ir=.84),'teckel':dict(c=(.0218,.0204,.0640),r=.0101,uit=7.,iris='#86a3ba',pup=.36,ir=.84),'kat':dict(c=(.01840,.0146,.0608),r=.0094,uit=5.,iris='#98a468',pup=.30,ir=.84),'katrond':dict(c=(.01840,.0146,.0608),r=.0094,uit=5.,iris='#b3b35e',pup=.34,ir=.84)}
def lengtes(naam,p,n,q,W,Bl,s):
    """length of the hair in metres, and how flat it lies (0 up, 1 flat)"""
    r=regio(W); ax=np.abs(p[:,0]); on=st(.1,-.75,n[:,1]); ac=st(.0,.75,-n[:,2]); vo=st(.0,.75,n[:,2]); kopz=q[:,2]
    if naam=='golden':
        L=.031+.010*on*st(.0,-.1,-p[:,2]*0-.05)*0; romp=.030+.016*on+.014*vo*st(.50,.36,p[:,1])+.016*ac*st(.36,.48,p[:,1]); nek=.040+.010*vo; kop=.0052+.0045*st(.145,.085,kopz)+.016*st(.075,.0,kopz)*st(.045,-.01,q[:,1])+.005*st(.06,.0,kopz)
        L=romp*r['romp']+nek*r['nek']+kop*r['kop']+r['oor']*(.017+.006*st(.02,-.035,q[:,1]))+r['staart']*(.040+.022*on)
        vb=.028+.010*ac; vo_=.0095+.027*ac*st(.10,.20,p[:,1]); vp=.0075; ab=.033+.020*ac; ao=.016+.030*ac*st(.16,.28,p[:,1]); am=.0095+.013*ac; at=.0072
    elif naam=='teckel':
        L=(.0085+.004*on+.003*vo)*r['romp']+(.0100+.003*vo)*r['nek']+(.0034+.0022*st(.06,.02,kopz)+.003*st(.03,-.01,kopz))*r['kop']+r['oor']*(.0120+.005*st(.0,-.05,q[:,1]))+r['staart']*(.0085+.004*on); vb=.0085+.003*ac; vo_=.0065+.006*ac; vp=.0052; ab=.0090+.003*ac; ao=.0070+.004*ac; am=.0055+.003*ac; at=.0052
    else:
        L=(.0120+.005*on+.002*vo)*r['romp']+(.0125+.003*vo)*r['nek']+(.0032+.0022*st(.066,.045,kopz)+.0085*st(.040,.012,kopz)*st(.030,.0,q[:,1])+.002*st(.03,.0,kopz))*r['kop']+r['oor']*.0034+r['staart']*.0150; vb=.0105+.002*ac; vo_=.0062+.003*ac; vp=.0042; ab=.0115+.003*ac; ao=.0080+.003*ac; am=.0050; at=.0042
    for k,v in(('vb',vb),('vo',vo_),('vp',vp),('ab',ab),('ao',ao),('am',am),('at',at)): L=L+v*som(W,lambda x:x[:-1]==k and x[-1] in 'LR')
    L=L*(1-.55*st(OOG[naam]['r']*2.6,OOG[naam]['r']*1.5,Bl['de'])); plat={'golden':.80,'teckel':.84,'kat':.80,'katrond':.78}[naam]*(1-.18*on*r['romp']-.12*vo*(r['nek']+r['borst']))+.06*r['kop']
    return L,np.clip(plat,0,.95)
# ---- pictures
def plaatvlak(uv,f,S):  # which triangle lies under every dot of the picture, and where in it
    T=np.full((S,S),-1,'i4'); B=np.zeros((S,S,3),'f4'); P=uv.copy(); P[:,0]=uv[:,0]*S-.5; P[:,1]=(1-uv[:,1])*S-.5
    for i,(a,b,c) in enumerate(f):
        A,Q,C=P[a],P[b],P[c]; x0,y0=np.floor(np.minimum(np.minimum(A,Q),C)).astype(int)-1; x1,y1=np.ceil(np.maximum(np.maximum(A,Q),C)).astype(int)+2; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,S),min(y1,S); xx,yy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); d=(Q[1]-C[1])*(A[0]-C[0])+(C[0]-Q[0])*(A[1]-C[1])
        if abs(d)<1e-9: continue
        u=((Q[1]-C[1])*(xx-C[0])+(C[0]-Q[0])*(yy-C[1]))/d; v=((C[1]-A[1])*(xx-C[0])+(A[0]-C[0])*(yy-C[1]))/d; w=1-u-v; e=.02; k=(u>-e)&(v>-e)&(w>-e); T[yy[k],xx[k]]=i; B[yy[k],xx[k]]=np.stack([u[k],v[k],w[k]],1)
    return T,B
def strepen(p,d,l,n=9,fijn=.0009,zaad=0):  # short strokes along the hair: noise drawn out in the direction it lies
    a=np.zeros(len(p)); 
    for i in range(n): a+=ruis(p+d*(l*((i+.5)/n-.5)),fijn,zaad)
    a/=n; m,s=a.mean(),a.std()+1e-6; return np.clip((a-m)/(s*2.6)+.5,0,1)
def schilder(naam,B,Vs,p,n,q,W,d,Bl,s):
    """colour of every point of the skin (sRGB 0..1)"""
    r=regio(W); N=len(p); S1=strepen(p,d,.022*s**.6,9,.0011*s**.35,1); S2=strepen(p,d,.010*s**.6,7,.0007*s**.3,2); grof=strepen(p,d,.05*s**.6,11,.0045*s**.5,3); pr=p+d*((S1-.5)*.030*s**.75)[:,None]; qr=q+(pr-p)*.55; ax=np.abs(q[:,0]); qa=qr*[1,1,1]; qa[:,0]=np.abs(qr[:,0]); on=st(.15,-.7,n[:,1]); bo=st(.2,.8,n[:,1])
    if naam=='golden':
        wit,cr,ab_,dp=hx('#efe3cd'),hx('#e7d6b6'),hx('#d2a86f'),hx('#bd8748'); vl=ruis(pr,.060,5,2); c=np.tile(cr,(N,1)); rugw=bo*(r['romp']+.7*r['nek'])*.55; c=mengen(c,ab_,np.clip(rugw*(.35+.9*vl),0,.62)); zijnek=(r['nek']+.6*r['vb'])*st(.25,.8,np.abs(n[:,0])); c=mengen(c,ab_,np.clip(zijnek*(.15+.85*ruis(pr,.035,8,2)),0,.55)); wt=np.clip(on*.9*(r['romp'])+r['onder']*.75+(r['scheen']+r['hiel']+r['at'])*.6+r['staart']*(.15+.7*on)+st(.2,.8,n[:,2])*(r['borst']+r['nek'])*.5,0,.9); c=mengen(c,wit,wt)
        kop=r['kop']; c=mengen(c,wit,kop*(.55+.35*st(.06,.14,q[:,2]))); c=mengen(c,ab_,kop*np.clip(st(.045,.085,qa[:,1])*st(.13,.05,q[:,2])*.34+st(.10,.05,q[:,2])*st(.040,.064,qa[:,0])*.30,0,.5)*(.5+vl)); o=r['oor']; c=mengen(c,ab_,o*.80); c=mengen(c,dp,o*np.clip(.20+.55*ruis(pr,.022,11,2)*st(-.045,.05,q[:,1]),0,.6)); hl=.90+.20*S1+.06*(S2-.5)+.10*(grof-.5); c=c*hl[:,None]
        huid=hx('#7a5a58'); neus=mengen(np.tile(hx('#5e4946'),(N,1)),hx('#3a2a2a'),.55*ruis(p,.0016,4)+.35*st(.5,1,n[:,1])); lid=hx('#3a2722'); lip=hx('#33231f'); bin_=hx('#4d2a28'); zool=hx('#4b3b38')
    elif naam=='teckel':
        ch,dk,li,tan,td=hx('#452c21'),hx('#2a1b15'),hx('#6e4a38'),hx('#b57d48'),hx('#875430'); c=np.tile(ch,(N,1)); c=mengen(c,dk,np.clip(bo*.55*(r['romp']+r['nek'])+.25*r['oor'],0,.7)); c=mengen(c,li,np.clip(.16+.28*st(.3,.8,np.abs(n[:,0]))*r['romp']+.25*r['oor']*ruis(pr,.016,7,2),0,.5)*(.4+1.1*S1))
        wv=ruis(pr,.012,6,2); k=r['kop']; br=st(1.25,.75,np.linalg.norm((qa-[.0185,.0375,.0640])/[.0085,.0066,.014],axis=1)+.35*(wv-.5)); snuit=st(.0165,.0100,qr[:,1]+.0035*(wv-.5)*2-.10*(q[:,2]-.07))*st(.030,.052,q[:,2])*st(.0045,.0100,ax+.006*st(.0,-.02,q[:,1])); wang=st(.012,-.004,qr[:,1]+.006*(wv-.5))*st(.018,.045,q[:,2]); keel=st(-.010,-.020,qr[:,1])*st(.0,.02,q[:,2]); t=k*np.clip(np.maximum.reduce([br,snuit*.95,wang*.85,keel*.9]),0,1)
        bp=st(1.2,.8,np.linalg.norm((np.stack([np.abs(pr[:,0]),pr[:,1],pr[:,2]],1)-[.0270,.118,.160])/[.021,.018,.035],axis=1)+.4*(wv-.5))*(r['borst']+r['nek']+.6*r['vb']); t=np.maximum(t,bp); vp=st(.070,.045,pr[:,1]+.010*(wv-.5))*(r['onder']); hp=st(.080,.045,pr[:,1]+.012*(wv-.5))*(r['hiel']+r['at']+.8*r['scheen']); t=np.maximum(t,np.maximum(vp,hp)); t=np.maximum(t,r['staart']*on*st(-.27,-.20,p[:,2])*.9); t=np.maximum(t,(r['dij']+r['scheen'])*st(.1,.7,-np.sign(p[:,0])*n[:,0])*.7)
        tc=mengen(np.tile(tan,(N,1)),td,np.clip(.55*(1-S1)+.35*ruis(p,.010,9,2),0,.9)); tc=mengen(tc,hx('#d6a468'),.35*S2*st(.07,.02,p[:,1])); teen=st(.0045,.0015,tagd(Vs,p,'teen'))*st(.3,.7,ruis(p,.0055,12))*st(.45,.9,n[:,1]+.5*n[:,2])*st(.002,.012,p[:,1])*(r['poot']); tc=mengen(tc,dk,teen*.75); c=mengen(c,tc,np.clip(t,0,1)); c=c*(.80+.40*S1+.10*(S2-.5))[:,None]
        neus=mengen(np.tile(hx('#6b4238'),(N,1)),hx('#4a2c26'),.5*ruis(p,.0011,4)); lid=hx('#2b1812'); lip=hx('#40251d'); bin_=hx('#6a3a36'); zool=hx('#4f332a')
    elif naam=='kat':
        gr,lg,dk,wm=hx('#6f6459'),hx('#978a78'),hx('#1d1916'),hx('#80684f'); tik=np.clip(.5+1.1*(S2-.5)+.5*(S1-.5),0,1); c=mengen(np.tile(gr,(N,1)),lg,.42*tik); c=mengen(c,hx('#4b423a'),.55*(1-tik)); c=mengen(c,wm,.30*ruis(pr,.05,5,2)*(r['romp']+r['achter']+r['voor'])); c=mengen(c,lg,np.clip(on*.55*(r['romp']+r['nek'])+.25*(r['poot']),0,.7)); D=np.zeros(N); wv=ruis(p,.022,21,2)-.5; wv2=ruis(p,.010,22,2)-.5
        # bands round the body: narrow dark lines that come down from the back, lean a little and break up towards the belly
        z=pr[:,2]+.10*(pr[:,1]-.21)+.030*wv+.008*wv2; fase=np.cos(2*np.pi*z/.0305); romp=r['romp']+.75*r['vb']+.95*r['dij']; br=st(.30,.78,fase+.45*(ruis(p,.016,23,2)-.5)); D=np.maximum(D,br*np.clip(romp,0,1)*(1-.72*on)); rg=np.clip(r['romp']+.6*r['nek'],0,1); D=np.maximum(D,rg*st(.0115,.0075,np.abs(pr[:,0]+.004*wv))*bo); D=np.maximum(D,rg*st(.0052,.0030,np.abs(np.abs(pr[:,0]+.004*wv)-.0190))*bo*.8)
        for a,b,pd in(('vo','vp',.0235),('ao','am',.0250),('am','at',.0210)):  # rings round the legs
            for sd in 'LR': J=JJ[a+sd]; e=nrm(JJ[b+sd]-J); D=np.maximum(D,st(.28,.72,np.cos(2*np.pi*(((pr-J)@e)+.010*wv+.005*wv2)/pd))*W[a+sd]*(.95-.35*st(.2,.9,-np.sign(p[:,0])*n[:,0])))
        D=np.maximum(D,r['staart']*np.maximum(st(.05,.55,np.cos(2*np.pi*(pr[:,2]+.006*wv)/.0420)),st(-.405,-.430,p[:,2]))); e=nrm(JJ['kop']-JJ['nek']); D=np.maximum(D,r['nek']*st(.45,.85,np.cos(2*np.pi*(((pr-JJ['nek'])@e)+.014*wv)/.0300))*.9*(1-.5*on))
        k=r['kop']; x=np.abs(qr[:,0]+.0012*wv*2); y,zz=qr[:,1],qr[:,2]; top=st(.021,.029,q[:,1]); M=np.zeros(N)
        for x0,x1,w in((.0040,.0055,.0023),(.0120,.0145,.0027),(.0200,.0230,.0026)): xl=x0+(x1-x0)*st(.065,.02,zz); M=np.maximum(M,st(w*1.25,w*.45,np.abs(x-xl)))
        M=M*top*st(-.012,.0,zz); M=np.maximum(M,lijn(qa,[[.0115,.0235,.070],[.0100,.0290,.0665],[.0115,.0340,.060]],[.0028,.0032,.0030])); M=np.maximum(M,lijn(qa,[[.0285,.0165,.0600],[.0360,.0120,.0500],[.0440,.0070,.0360],[.0460,.0050,.0220]],[.0022,.0032,.0038,.0040])); M=np.maximum(M,lijn(qa,[[.0270,.0010,.0610],[.0360,-.0040,.0500],[.0455,-.0120,.0340],[.0440,-.0200,.0180]],[.0018,.0028,.0040,.0045])); M=np.maximum(M,lijn(qa,[[.0300,-.0140,.0560],[.0400,-.0220,.0380]],[.0016,.0034])*.7)
        for j in range(3):
            for i in range(5): M=np.maximum(M,st(1.15,.6,np.linalg.norm(qa-[.0095+.0031*i,-.0005-.0036*j-.0006*i,.0850-.0021*i-.0009*i*i*.5],axis=1)/.0014)*.85)
        licht=np.maximum(st(1.95,1.25,Bl['de']/OOG[naam]['r'])*.60,st(.0015,-.0045,y)*st(.052,.066,zz)*.55); c=mengen(c,hx('#b39d80'),k*licht); c=mengen(c,hx('#8d6a4c'),k*st(.0070,.0035,x)*st(.056,.066,zz)*st(-.002,.004,y)*st(.026,.018,y)*.65); c=mengen(c,hx('#e3d9c8'),k*st(-.0105,-.0150,y)*st(.050,.064,zz)*.92); D=np.maximum(D,k*M*(1-.35*licht)); D=np.maximum(D,r['oor']*st(.2,.8,-n[:,2]+.3*(wv*2))*.35)
        D=np.clip(D,0,1)*(.84+.16*S1); c=mengen(c,dk*(1+.5*(S2-.5))[:,None],D*.95); c=c*(.84+.32*S1)[:,None]
        oi=st(.0016,-.0006,tagd(Vs,p,'oorbinnen'))*r['oor']*st(-.1,.35,n[:,2]); c=mengen(c,hx('#b98a6c'),oi*.92); neus=mengen(np.tile(hx('#a85f4e'),(N,1)),hx('#3a2420'),np.clip(st(.0042,.0062,ax)*.9+.15*ruis(p,.0009,4),0,1)); lid=hx('#14100e'); lip=hx('#2c1f1b'); bin_=hx('#5c3430'); zool=hx('#3a2e2a')
    else:
        zw,ro,dr,li=hx('#1a1512'),hx('#8e5029'),hx('#4d2c19'),hx('#b57a45'); w1=ruis(pr,.034,31,3); w2=ruis(pr,.011,32,2); str_=grof; c=np.tile(zw,(N,1)); zij=st(.55,.0,n[:,1]); M=w1*.62+w2*.20+str_*.34; dr_=np.clip(r['romp']+r['achter']*.7+r['vb']*.8+r['nek']*.8,0,1); v=st(.55,.73,M+.07*zij*r['romp']-.10*bo*r['romp']-.06*r['achter'])*dr_; c=mengen(c,dr,np.clip(v*1.05,0,1)); c=mengen(c,ro,np.clip(st(.61,.79,M+.05*zij)*dr_*(.35+.9*S1),0,.95)); c=mengen(c,li,np.clip(st(.72,.86,M+.03*on)*dr_*S2,0,.55))
        k=r['kop']; fl=ruis(qr,.0125,41,2); g=ruis(qr,.0052,42,2); lk=qr[:,0]; vl=np.zeros(N)
        vl=np.maximum(vl,st(1.2,.7,np.linalg.norm((qr-[.0165,.0285,.0640])/[.0105,.0065,.014],axis=1)+.5*(g-.5))); vl=np.maximum(vl,st(1.2,.7,np.linalg.norm((qr-[-.0190,.0290,.0620])/[.0070,.0050,.014],axis=1)+.5*(g-.5))*.9); vl=np.maximum(vl,st(1.2,.75,np.linalg.norm((qr-[-.0270,-.0040,.0540])/[.0140,.0120,.020],axis=1)+.6*(g-.5))); vl=np.maximum(vl,st(1.2,.75,np.linalg.norm((qr-[.0300,-.0060,.0480])/[.0110,.0100,.020],axis=1)+.6*(g-.5))*.85); vl=np.maximum(vl,st(1.2,.7,np.linalg.norm((qr-[.0070,-.0080,.0800])/[.0075,.0085,.014],axis=1)+.5*(g-.5))); vl=np.maximum(vl,st(1.2,.7,np.linalg.norm((qr-[-.0020,-.0190,.0680])/[.0110,.0050,.016],axis=1))*.9); vl=np.maximum(vl,st(.60,.72,fl)*.55); vl=vl*(1-.95*st(.0062,.0036,np.abs(qr[:,0]-.001))*st(-.002,.002,qr[:,1]))
        kk=mengen(np.tile(ro,(N,1)),li,np.clip(.25+.6*S2*st(.03,-.02,q[:,1]),0,.8)); c=mengen(c,kk,np.clip(k*vl*(.70+.45*S1),0,.97)); c=mengen(c,hx('#d9a777'),k*st(-.0130,-.0175,qr[:,1])*st(.052,.064,q[:,2])*.55)
        bf=(r['borst']+r['nek'])*st(.3,.8,n[:,2])*st(.52,.66,w1*.6+w2*.4); c=mengen(c,ro,np.clip(bf*.8*(.4+S1),0,.9)); rv=st(.060,.040,pr[:,1]+.012*(w2-.5))*(W['voR']+W['vpR']); c=mengen(c,hx('#c98a50'),np.clip(rv*.95,0,1)); ov=st(.60,.72,w1)*(r['onder']+r['scheen']+r['hiel']); c=mengen(c,dr,np.clip(ov*.8,0,.8)*(1-rv)); c=mengen(c,zw,r['staart']*st(-.20,-.25,p[:,2])*.9); c=c*(.74+.52*S1+.12*(S2-.5))[:,None]
        oi=st(.0016,-.0006,tagd(Vs,p,'oorbinnen'))*r['oor']*st(-.1,.35,n[:,2]); c=mengen(c,hx('#8d6152'),oi*.9); neus=mengen(np.tile(hx('#2c1f1c'),(N,1)),hx('#7a4a3e'),st(.0,.003,qr[:,0]-.0005)*.55); lid=hx('#0f0b0a'); lip=hx('#1f1512'); bin_=hx('#53302c'); zool=hx('#2a201d')
    c=mengen(c,lid,np.clip(Bl['lid'],0,1)*.96); c=mengen(c,lip,Bl['mond']*.94); 
    if naam=='golden': diep=st(.0,-.35,n[:,1]*np.sign(q[:,1]-GM(q))*1.)*0; bi=Bl['mond']*(np.abs(n[:,1])>.55); c=mengen(c,bin_,bi*.9)
    c=mengen(c,neus,np.clip(Bl['neus'],0,1)); gat=st(.0022*s**.5,.0006,tagd(Vs,p,'neusgat'))*Bl['neus']; c=mengen(c,hx('#120c0b'),gat*.9); c=mengen(c,zool,Bl['zool']); return np.clip(c,.02,.98)
JJ={}
