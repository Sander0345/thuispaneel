"""Build the standalone installation archive. Requires only Python 3."""
from pathlib import Path
import math, struct, wave, io, zipfile
base=Path(__file__).resolve().parents[1]
def chime():
    buf=io.BytesIO()
    rate=11025
    with wave.open(buf,'wb') as w:
        w.setparams((1,1,rate,0,'NONE','not compressed'))
        out=bytearray()
        for i in range(20*rate):
            t=i/rate; a=0
            for j,f in enumerate((392,493.88,587.33,493.88,392,523.25,659.25,523.25,392)):
                u=t-(j*1.95+.25)
                if 0<u<3.0:
                    env=min(1,u/.23)*math.exp(-1.6*u)*min(1,(3-u)/.3)
                    a+=(math.sin(2*math.pi*f*u)+.18*math.sin(4*math.pi*f*u))*env*(.16+.014*j)
            out.append(max(0,min(255,round(128+a*115))))
        w.writeframes(out)
    return buf.getvalue()
if __name__=='__main__':
    dest=base/'thuispaneel-installatie.zip'
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in sorted((base/'web').rglob('*')):
            if f.is_file() and not any(s.startswith('.') for s in f.relative_to(base/'web').parts):
                z.write(f,'config/www/thuispaneel/'+f.relative_to(base/'web').as_posix())
        for src,target in [('ha/dashboard.yaml','config/dashboards/thuispaneel.yaml'),('ha/thuispaneel.yaml','config/packages/thuispaneel.yaml'),('ha/configuratievoorbeeld.yaml','configuratievoorbeeld.yaml'),('README.md','LEESMIJ.md'),('ASSETS.md','config/www/thuispaneel/ASSETS.md')]:z.write(base/src,target)
        z.writestr('media/thuispaneel-wekker.wav',chime())
    print(dest.name, dest.stat().st_size)
