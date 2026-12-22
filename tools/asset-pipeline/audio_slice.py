# cut single hits out of longer takes, shape + level them, add synthesised body where needed -> assets/audio/*.mp3
import subprocess,sys,os,numpy as np
from PIL import Image,ImageDraw
SR=44100; rng=np.random.default_rng(5)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).copy()
def save(x,f,pk=.92):
    x=x/(np.abs(x).max()+1e-9)*pk; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k',f],input=x.astype(np.float32).tobytes())
def env(x,h=220): n=len(x)//h; return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12)
def hits(x,gap=.22,rel=.16):
    e=env(x);m=e.max();o=[]
    for i in range(2,len(e)):
        if e[i]>m*rel and e[i]>2.2*np.median(e[max(0,i-12):max(1,i-1)]) and (not o or (i-o[-1])*220/SR>gap): o.append(i)
    return [max(0,(i-1)*220) for i in o],e
def cut(x,s,d,fi=.0015,fo=.08,nx=None):
    e=min(len(x),s+int(d*SR)); 
    if nx: e=min(e,nx-int(.012*SR))
    y=x[s:e].copy(); a=int(fi*SR); y[:a]*=np.linspace(0,1,a); b=min(len(y),int(fo*SR)); y[-b:]*=np.linspace(1,0,b)**1.6; return y
T=lambda d:np.arange(int(d*SR))/SR
def thump(f0,f1,d,dec): t=T(d); f=f1+(f0-f1)*np.exp(-t*38); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec)
def lp(x,fc): a=np.exp(-2*np.pi*fc/SR); y=np.empty_like(x); s=0
def filt(x,lo,hi): X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); w=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)); return np.fft.irfft(X*w,len(x))
def noise(d,lo,hi,dec): t=T(d); return filt(rng.standard_normal(len(t)),lo,hi)*np.exp(-t/dec)
def modes(fr,d,dec): t=T(d); return sum(a*np.sin(2*np.pi*f*t+p)*np.exp(-t/(dec*k)) for f,a,k,p in fr)
def mix(*xs): n=max(len(x) for x,_ in xs); o=np.zeros(n); 
def add(xs):
    n=max(len(x) for x,_ in xs); o=np.zeros(n)
    for x,g in xs: o[:len(x)]+=x/(np.abs(x).max()+1e-9)*g
    return o
if __name__=='__main__':
    src=['bounce','rim','board','dunk','block','bump','swish','squeak','ui','catch']; im=Image.new('RGB',(1500,len(src)*90),'#111'); d=ImageDraw.Draw(im)
    for k,n in enumerate(src):
        x=load(f'_tmp/au/{n}_src.mp3'); h,e=hits(x); y0=k*90+45; W=1500
        s=len(x)//W; p=np.abs(x[:s*W].reshape(W,s)).max(1); p/=p.max()+1e-9
        for i in range(W): d.line([(i,y0-p[i]*40),(i,y0+p[i]*40)],fill='#6cf')
        for q in h: d.line([(q/len(x)*W,k*90),(q/len(x)*W,k*90+90)],fill='#f64')
        d.text((4,k*90+4),f'{n} peak {np.abs(x).max():.2f} hits {[round(q/SR,2) for q in h]}',fill='#fff'); print(n,round(float(np.abs(x).max()),3),[round(q/SR,2) for q in h])
    im.save('_tmp/au/wave.png')
