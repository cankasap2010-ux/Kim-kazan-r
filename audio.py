import json,numpy as np,wave,os,sys
d=sys.argv[1];E=json.load(open(d+'/events.json'));SR=48000;NF=len(os.listdir(d+'/frames'));END=(NF-int(sys.argv[2] if len(sys.argv)>2 else 90))/30;D=NF/30+0.2;N=int(D*SR);out=np.zeros(N)
t=lambda x:np.arange(int(x*SR))/SR
def put(sig,t0,gn):
    i=int(t0*SR);j=min(N,i+len(sig));out[i:j]+=sig[:j-i]*gn
scale=[0,2,4,7,9];last=-1
for e in E['events']:
    if e['t']>END+0.05: continue
    if e['k']=='wall':
        n=e['n'];m=60+(12 if e['i'] else 0)+scale[n%5]+12*((n//5)%2);f=440*2**((m-69)/12);tt=t(0.35)
        put(np.sin(2*np.pi*f*tt)*np.exp(-tt*14)+0.3*np.sin(4*np.pi*f*tt)*np.exp(-tt*20),e['t'],0.22)
    elif e['k']=='cut':
        if e['t']-last<0.04: continue
        last=e['t'];tt=t(0.25);r=np.random.default_rng(int(e['t']*1000));put(r.standard_normal(len(tt))*np.exp(-tt*30)+np.sin(2*np.pi*180*tt)*np.exp(-tt*25),e['t'],0.3)
    elif e['k']=='hit':
        tt=t(0.2);put(np.sin(2*np.pi*90*tt)*np.exp(-tt*20),e['t'],0.5)
tm=0
while tm<END:
    tt=t(0.18);put(np.sin(2*np.pi*55*tt*(1+np.exp(-tt*40)))*np.exp(-tt*12),tm,0.35);tm+=0.5 if tm<END-8 else 0.25
tt=t(0.6);put(np.random.default_rng(1).standard_normal(len(tt))*np.exp(-tt*8)+np.sin(2*np.pi*60*tt)*np.exp(-tt*6),END,0.6)
for i,m in enumerate([60,64,67,72]):
    tt=t(2.2-i*0.1);f=440*2**((m-69)/12);put((np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*2*f*tt))*np.exp(-tt*1.2),END+0.3+i*0.12,0.18)
out=out/np.abs(out).max()*0.9
with wave.open(d+'/a.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes())
print(d,NF,END,E['final'])
