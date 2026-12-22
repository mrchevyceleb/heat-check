# dunk hits: drop the infrasonic part, lift the audible thump and the rim clang, normalise
import subprocess,wave,numpy as np
def rd(f):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',f,'-ar','44100','-ac','1','_tmp/t.wav'],check=True); w=wave.open('_tmp/t.wav'); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
def band(a):
    F=np.abs(np.fft.rfft(a[:22050]))**2; f=np.fft.rfftfreq(min(len(a),22050),1/44100); T=F.sum(); return ' '.join('%s:%.0f%%'%(n,100*F[(f>=l)&(f<h)].sum()/T) for n,l,h in(('<42',0,42),('42-90',42,90),('90-250',90,250),('250-1k',250,1000),('1k-4k',1000,4000),('>4k',4000,22050)))
for k in(1,2):
    s=f'_tmp/oldaudio/dunk{k}.mp3'; print('before',k,band(rd(s)))
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',s,'-af','highpass=f=42:p=2,equalizer=f=62:t=q:w=1.1:g=-6,equalizer=f=120:t=q:w=1:g=5,equalizer=f=900:t=q:w=.9:g=5,equalizer=f=2600:t=q:w=.9:g=5','-ar','44100','-ac','1','_tmp/t3.wav'],check=True)
    w=wave.open('_tmp/t3.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; a=a*(.88/np.abs(a).max()); a=np.tanh(a*1.5)/np.tanh(1.5)*.88
    w=wave.open('_tmp/t2.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','_tmp/t2.wav','-b:a','96k',f'assets/audio/dunk{k}.mp3'],check=True); b=rd(f'assets/audio/dunk{k}.mp3'); print('after ',k,band(b),'peak %.1f'%(20*np.log10(np.abs(b).max())),'loudest 50ms %.1f'%max(10*np.log10((b[i:i+2205]**2).mean()+1e-9) for i in range(0,len(b)-2205,1100)))
