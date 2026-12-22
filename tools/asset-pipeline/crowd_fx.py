# cleans crowd reactions: rumble filter, trim, loudness match, fade. sources in _tmp/newsfx and _tmp/oldaudio
import subprocess,wave,numpy as np
def load(f,af='anull'):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',f,'-af',af,'-ar','44100','-ac','2','_tmp/t.wav'],check=True); w=wave.open('_tmp/t.wav'); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768
def loud(a,s=1.0): m=(a**2).mean(1); n=int(44100*s); c=np.cumsum(np.r_[0,m]); return 10*np.log10((c[n:]-c[:-n]).max()/n+1e-9) if len(m)>n else 10*np.log10(m.mean()+1e-9)
HP='highpass=f=120:p=2,highpass=f=120:p=2'
JOB=[('_tmp/newsfx/big_b.mp3','cheer_big',HP,0,6.9,-14),('_tmp/newsfx/big_c.mp3','cheer_big2',HP,.34,6.4,-14),('_tmp/oldaudio/cheer_med.mp3','cheer_med',HP,0,4.4,-14),('_tmp/newsfx/med_a.mp3','cheer_med2',HP,0,4.4,-14),('_tmp/newsfx/med_b.mp3','cheer_med3',HP,0,4.4,-14),('_tmp/oldaudio/ooh.mp3','ooh',HP,.10,3.3,-14),('_tmp/newsfx/ooh_a.mp3','ooh2',HP,0,2.9,-14),
 ('_tmp/oldaudio/aww.mp3','aww',HP,0,3,-16),('_tmp/oldaudio/boo.mp3','boo',HP,0,4,-16),('_tmp/oldaudio/wipe.mp3','wipe','highpass=f=75:p=2,highpass=f=75:p=2',0,1.2,None),('_tmp/oldaudio/heat.mp3','heat','highpass=f=70:p=2,highpass=f=70:p=2',0,2.2,None),('_tmp/oldaudio/dunk1.mp3','dunk1','highpass=f=42:p=2',0,1.5,None),('_tmp/oldaudio/dunk2.mp3','dunk2','highpass=f=42:p=2',0,1.5,None)]
for src,out,af,t0,t1,tgt in JOB:
    a=load(src,af)[int(t0*44100):int(t1*44100)].copy(); f=min(int(.7*44100),len(a)//3)
    if tgt is not None: a*=10**((tgt-loud(a))/20); fi=int(.012*44100); a[:fi]*=np.linspace(0,1,fi)[:,None]; a[-f:]*=(np.cos(np.linspace(0,np.pi,f))*.5+.5)[:,None]
    pk=np.abs(a).max()
    if pk>.93: x=np.abs(a); k=.80; a=np.sign(a)*np.where(x>k,k+(1-k)*np.tanh((x-k)/(1-k))*.8,x)
    w=wave.open('_tmp/t2.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes()); w.close()
    mono=out.startswith('dunk'); subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','_tmp/t2.wav']+(['-ac','1'] if mono else [])+['-b:a','128k' if not mono else '96k',f'assets/audio/{out}.mp3'],check=True)
    b=load(f'assets/audio/{out}.mp3'); print('%-11s %.2fs loudest second %.1f dB  peak %.1f'%(out,len(b)/44100,loud(b),20*np.log10(np.abs(b).max())))
for f in('crowd_bed','crowd_hype','chant_d'): b=load(f'assets/audio/{f}.mp3'); print('%-11s loudest second %.1f average %.1f'%(f,loud(b),10*np.log10((b**2).mean())))
