import sys,struct,hashlib
def certs(path):
    d=open(path,'rb').read()
    # EOCD
    i=d.rfind(b'PK\x05\x06');cd_off=struct.unpack('<I',d[i+16:i+20])[0]
    assert d[cd_off-16:cd_off]==b'APK Sig Block 42'
    sz=struct.unpack('<Q',d[cd_off-24:cd_off-16])[0]
    blk=d[cd_off-sz:cd_off-24]
    p=0;out=[]
    while p<len(blk):
        l=struct.unpack('<Q',blk[p:p+8])[0];idv=struct.unpack('<I',blk[p+8:p+12])[0];val=blk[p+12:p+8+l];p+=8+l
        if idv in (0x7109871a,0xf05368c0):
            # signers seq
            q=4;sl=struct.unpack('<I',val[0:4])[0];
            sgl=struct.unpack('<I',val[q:q+4])[0];q+=4
            sd_l=struct.unpack('<I',val[q:q+4])[0];sd=val[q+4:q+4+sd_l]
            r=0;dl=struct.unpack('<I',sd[r:r+4])[0];r+=4+dl
            cl=struct.unpack('<I',sd[r:r+4])[0];r+=4;c=sd[r:r+cl];s=0
            while s<len(c):
                n=struct.unpack('<I',c[s:s+4])[0];out.append((hex(idv),hashlib.sha256(c[s+4:s+4+n]).hexdigest()));s+=4+n
    return out
for f in sys.argv[1:]:print(f,certs(f))
