# the shape for the office: the laughing head of the photo on his own body, and the teeth in the same place
import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from fit_andy import *
SM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0   # how broad, against the photo
r=pickle.load(open('/tmp/gz/andy3_fit.pkl','rb')); T=pickle.load(open('/tmp/gz/andy3_tand.pkl','rb')); h=r['hoofd']; Pn=r['Pe'].copy()
# both eyes equally open
for k_ in('closure','slit'):
    a_,b_=[r['ex'].get(f'expression/units/caucasian/eye-{s_}-{k_}',0.) for s_ in('left','right')]; m_=min(a_,b_)
    for s_,v_ in(('left',a_),('right',b_)): i_,d_=target(f'expression/units/caucasian/eye-{s_}-{k_}'); Pn[i_]-=d_*(v_-m_)
# the depth of the nose cannot be seen from the front; the eyes a little further open than in the photo, for they are small in the office
for n_,v_ in {'nose/nose-scale-depth-decr':.22,**{f'expression/units/caucasian/eye-{s_}-{k_}':-w_ for s_ in('left','right') for k_,w_ in(('closure',.03),('slit',.03))}}.items(): i_,d_=target(n_); Pn[i_]+=d_*v_
hp=P0[np.unique(FV)]; dr=np.array([0,7.0,-.1]); sc=np.array([.955*SM,.955,.955]); gl=lambda X,hh:(lambda w:(w*w*(3-2*w)*hh)[:,None])(np.clip((X[:,1]-6.75)/.55,0,1)); wh=gl(Pn,(h>.02)*1.); Pn=Pn*(1-wh)+(dr+(Pn-dr)*sc)*wh; X=dr+(T['P']-dr)*sc
D=Pn-body(**b); print('verschil grootste (mm)',np.abs(D).max()*100); np.savez_compressed('/tmp/mh/w/andy-vorm.npz',d=np.round(D/.0005).astype('<i2'),stap=.0005,basis=json.dumps(b),tp=X.astype('f4'),tuv=T['uv'].astype('f4'),tix=T['ix'].astype('i2'),tb=T['beeld'])
