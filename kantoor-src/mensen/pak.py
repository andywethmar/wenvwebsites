# lezen van de MakeHuman-gegevens (CC0) zoals ze in ara3d-data staan: MHP1 + lengte + json + reeksen
import gzip, json, struct, numpy as np
A='/tmp/mh/ara/package/assets/'
TY={'Float32Array':'<f4','Uint32Array':'<u4','Uint16Array':'<u2','Int16Array':'<i2','Uint8Array':'u1'}
def lees(f):
    b=gzip.decompress(open(A+f,'rb').read()); assert b[:4]==b'MHP1'; n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); o=8+n; r={}
    for a in h['arrays']:
        t=np.dtype(TY[a['type']]); r[a['name']]=np.frombuffer(b,t,a['length'],o+a['offset'])
    return h['meta'],r,h['arrays'],o,len(b)
