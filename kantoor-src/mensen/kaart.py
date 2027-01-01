# the map of the face: where each pixel of a face tile lies on the head (after eenheden.py, before inpak.py)
import sys; sys.path[:0]=['/tmp/mh/w']
from gezicht import *
if __name__=='__main__':
    U,BD,*_=pickle.load(open('/tmp/mh/w/eenheden.pkl','rb')); pickle.dump((Kaart('m',BD),Kaart('f',BD)),open('/tmp/mh/w/kaart.pkl','wb'))
