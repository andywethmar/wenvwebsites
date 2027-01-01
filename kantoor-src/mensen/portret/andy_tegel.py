import sys; sys.path[:0]=['/tmp/gz','/tmp/mh/w']
from persoon import *
import tegel
q=dict(P['andy']); q['baard']=.55; q['bakke']=.3; q['stoppel']=.68; q['baardkl']='#5b4030'; q['lip']='#a96b58'; q['lipk']=.8; q['skin']='#cf9a7b'; K=KA['m']; d=np.load('/tmp/gz/andy_ruw.npz'); basis=gezicht(q,K,77)
uit,ws,X=tegel.schoon(d,K,q,basis,RAND,debug='/tmp/gz/proef.jpg'); cv2.imwrite('/tmp/mh/w/andy-tegel.jpg',(np.clip(srgb(uit),0,1)[...,::-1]*255+.5).astype('u1'),[1,95]); print(uit.shape)
from PIL import Image
im=Image.open('/tmp/gz/proef.jpg'); W_,H_=im.size; w=W_//4; S=Image.new('RGB',(1640,960))
for i in range(4): c=im.crop((i*w,0,(i+1)*w,H_)).transpose(Image.ROTATE_270).resize((820,486)); S.paste(c.crop((0,0,820,480)),((i%2)*820,(i//2)*480))
S.save('/tmp/gz/proef_k.jpg',quality=92)
np.savez_compressed('/tmp/mh/w/andy-zicht.npz',w=(cv2.resize(ws.astype('f4'),(341,575),interpolation=cv2.INTER_AREA)*255).astype('u1')/np.float32(255))
