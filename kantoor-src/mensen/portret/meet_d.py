# the same detector on the render and on the photos: the proportions next to each other
import sys,json,subprocess; sys.path[:0]=['/tmp/mh/v']
from zaal import *
import numpy as np
from PIL import Image
D=5.
def ri(y,p,D=D): y,p=np.radians([y,p]); return [D*np.sin(y)*np.cos(p),D*np.sin(p),D*np.cos(y)*np.cos(p)]
V=[dict(wie='sophie',kop=1,p=[a+b for a,b in zip(ri(y,p),[0,.0,0])],t=[0,.0,.0],fov=3.2,pose=None) for y,p in ((-13,4),(-7,-7))]
zaal(V,'/tmp/gz/md.jpg',W=900,H=1000,cols=2); i=Image.open('/tmp/gz/md.jpg'); i.crop((0,0,900,1000)).save('/tmp/gz/md1.jpg',quality=95); i.crop((900,0,1800,1000)).save('/tmp/gz/md2.jpg',quality=95)
subprocess.run(['python3','/tmp/gz/lm.py','/tmp/gz/lmM.json','md1.jpg','md2.jpg'],check=True,cwd='/tmp/gz',stdout=subprocess.DEVNULL)
L=json.load(open('/tmp/gz/lmD.json')); M=json.load(open('/tmp/gz/lmM.json')); Q={'A':L['dA.jpg']['lm'],'B':L['dB.jpg']['lm'],'C':L['dC.jpg']['lm'],'ons(A)':M['md1.jpg']['lm'],'ons(B)':M['md2.jpg']['lm']}
def maten(q):
    q=np.array(q)[:,:2]; e=q[[33,263]]; d=e[1]-e[0]; an=np.arctan2(d[1],d[0]); R=np.array([[np.cos(an),np.sin(an)],[-np.sin(an),np.cos(an)]]); q=(q-e.mean(0))@R.T; E=q[152,1]-q[10,1]; m=lambda a,b,k:abs(q[a,k]-q[b,k])/E*100
    oog=(q[33,1]+q[263,1]+q[133,1]+q[362,1])/4
    return dict(ogen_br=m(33,263,0),binnen=m(133,362,0),oog_open=(m(159,145,1)+m(386,374,1))/2,oog_br=(m(33,133,0)+m(362,263,0))/2,wenk_h=(oog-(q[105,1]+q[334,1])/2)/E*100,wenk_in=(oog-(q[107,1]+q[336,1])/2)/E*100,wenk_uit=(oog-(q[70,1]+q[300,1])/2)/E*100,neus_h=(q[2,1]-oog)/E*100,neus_br=m(48,278,0),mond_h=(q[13,1]-oog)/E*100,mond_br=m(61,291,0),bovenlip=m(0,13,1),open=m(13,14,1),onderlip=m(14,17,1),kin=(q[152,1]-oog)/E*100,kaak_br=m(172,397,0),wang_br=m(234,454,0),slaap_br=m(21,251,0))
T={k:maten(v) for k,v in Q.items()}; print('%-10s'%''+''.join('%9s'%k for k in T))
for k in T['A']: print('%-10s'%k+''.join('%9.1f'%T[t][k] for t in T))
