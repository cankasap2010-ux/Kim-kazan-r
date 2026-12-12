import {simulate,W,H,CX,CY,R,BR,FPS} from './sim.mjs';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';import fs from 'fs';
GlobalFonts.registerFromPath('fonts/Anton-Regular.ttf','Anton');GlobalFonts.registerFromPath('fonts/DejaVuSans-Bold.ttf','DVB');
const SEED=+process.argv[2],[A0,A1]=process.argv[3].split('-').map(Number);const [K1,K2]=process.argv[4].split(',');const LABEL=process.argv[5]||'1. TUR';const OUTD=process.argv[6]||'frames';const TJ=JSON.parse(fs.readFileSync('teams.json','utf8'));
const {frames,events}=simulate(SEED);if(A0===0)fs.writeFileSync(OUTD+'/../events.json',JSON.stringify({events,final:frames.at(-1).map(b=>b.n)}));
const T=[{...TJ[K1]},{...TJ[K2]}];
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const cd=(a,b)=>{const p=hx(a),q=hx(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
if(cd(T[0].line,T[1].line)<120&&T[1].alt){T[1].line=T[1].alt;T[1].glow=T[1].alt;}
const BR_=process.argv[7]?JSON.parse(fs.readFileSync(process.argv[7],'utf8')):null;const END=(BR_?6:3)*FPS,TOT=frames.length+END;
const cv=createCanvas(W,H),g=cv.getContext('2d');
function ball(x,y,i,sc=1){const t=T[i];g.save();g.translate(x,y);g.scale(sc,sc);
 g.shadowColor=t.glow;g.shadowBlur=30;g.strokeStyle=t.glow;g.lineWidth=6;g.beginPath();g.arc(0,0,BR+4,0,7);g.stroke();g.shadowBlur=0;
 g.save();g.beginPath();g.arc(0,0,BR,0,7);g.clip();
 if(t.pat==='split'){g.fillStyle=t.c1;g.fillRect(-BR,-BR,BR,2*BR);g.fillStyle=t.c2;g.fillRect(0,-BR,BR,2*BR);}
 else if(t.pat==='hstripes'){for(let k=0;k<5;k++){g.fillStyle=k%2?t.c1:t.c2;g.fillRect(-BR,-BR+k*2*BR/5,2*BR,2*BR/5+1);}}
 else if(t.pat==='vstripes'){for(let k=0;k<5;k++){g.fillStyle=k%2?t.c1:t.c2;g.fillRect(-BR+k*2*BR/5,-BR,2*BR/5+1,2*BR);}}
 else {g.fillStyle=t.c1;g.fillRect(-BR,-BR,2*BR,2*BR);g.strokeStyle=t.c2;g.lineWidth=12;g.beginPath();g.arc(0,0,BR-6,0,7);g.stroke();}
 g.restore();g.font=(t.s.length>2?'36px':'46px')+' Anton';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#000';g.strokeText(t.s,0,3);g.fillStyle='#fff';g.fillText(t.s,0,3);g.restore();}
function header(f,score){g.textAlign='center';g.textBaseline='alphabetic';g.font='130px Anton';g.fillStyle='#fff';g.shadowColor='rgba(255,255,255,0.35)';g.shadowBlur=20;g.fillText('KİM KAZANIR?',W/2,250);
 g.shadowBlur=0;g.font='74px Anton';g.fillStyle='#ff2a2a';g.fillText(LABEL,W/2,345);
 for(let i=0;i<2;i++){const x=i?W/2+210:W/2-210,t=T[i];g.fillStyle='rgba(255,255,255,0.06)';g.beginPath();g.roundRect(x-170,400,340,140,30);g.fill();g.strokeStyle=t.line;g.lineWidth=4;g.stroke();
  g.font='38px DVB';g.fillStyle='#ddd';g.fillText(t.n,x,450);g.font='84px Anton';g.fillStyle=t.line;g.fillText(String(score[i]),x,530);}
 g.font='50px Anton';g.fillStyle='#888';g.fillText('VS',W/2,495);
}
function pillT(x,y,key,w,al){const t=key?TJ[key]:null;g.save();g.globalAlpha=al;g.fillStyle='rgba(255,255,255,0.07)';g.beginPath();g.roundRect(x-w/2,y-34,w,68,18);g.fill();
 g.strokeStyle=t?t.line:'#555';g.lineWidth=3;g.stroke();g.font='38px Anton';g.textAlign='center';g.textBaseline='middle';g.fillStyle=t?'#fff':'#777';g.fillText(t?t.s:'?',x,2+y);g.restore();}
function drawBracket(k){k=Math.min(1,k);g.fillStyle=`rgba(0,0,0,${0.96*k})`;g.fillRect(0,0,W,H);g.globalAlpha=k;g.textAlign='center';g.textBaseline='alphabetic';
 g.font='96px Anton';g.fillStyle='#fff';g.fillText('TURNUVA AĞACI',W/2,250);g.globalAlpha=1;
 const B=BR_,cols=[150,420,690,930];
 const ys=i=>520+i*120, ys2=i=>(ys(2*i)+ys(2*i+1))/2, ys3=i=>(ys2(2*i)+ys2(2*i+1))/2, yf=(ys3(0)+ys3(1))/2;
 g.strokeStyle='rgba(255,255,255,0.35)';g.lineWidth=3;g.globalAlpha=k;
 const link=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1+70,y1);g.lineTo((x1+x2)/2,y1);g.lineTo((x1+x2)/2,y2);g.lineTo(x2-70,y2);g.stroke();};
 for(let i=0;i<8;i++)link(cols[0],ys(i),cols[1],ys2(i>>1));for(let i=0;i<4;i++)link(cols[1],ys2(i),cols[2],ys3(i>>1));for(let i=0;i<2;i++)link(cols[2],ys3(i),cols[3],yf);
 B.qf.forEach((m,i)=>{for(let j=0;j<2;j++){const key=m.t[j];const lost=m.w&&m.w!==key;pillT(cols[0],ys(2*i+j),key,140,k*(lost?0.35:1));}});
 for(let i=0;i<4;i++)pillT(cols[1],ys2(i),B.qf[i].w,140,k);
 for(let i=0;i<2;i++)pillT(cols[2],ys3(i),(B.sf||[])[i]?.w,140,k);
 pillT(cols[3],yf,B.final?.w,140,k);g.globalAlpha=k;g.font='40px Anton';g.fillStyle='#f2c14e';g.font='34px Anton';g.fillText('ŞAMPİYON',cols[3],yf-60);
 if(B.next){g.font='52px Anton';g.fillStyle='#ff2a2a';g.fillText('SIRADAKİ: '+B.next,W/2,1560);g.font='40px DVB';g.fillStyle='#ccc';g.fillText('Part '+B.nextPart+' kanalda · Takip et!',W/2,1630);}
 g.globalAlpha=1;}
const cuts=events.filter(e=>e.k==='cut');
for(let f=A0;f<=Math.min(A1,TOT-1);f++){
 const fi=Math.min(f,frames.length-1),fr=frames[fi],t=fi/FPS;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);
 const rg=g.createRadialGradient(CX,CY,0,CX,CY,R+200);rg.addColorStop(0,'#0b0f18');rg.addColorStop(1,'#000');g.fillStyle=rg;g.fillRect(0,0,W,H);
 // lines
 g.lineCap='round';
 for(let i=0;i<2;i++){const b=fr[i],t_=T[i];g.strokeStyle=t_.line;g.globalAlpha=0.75;g.lineWidth=2.4;g.shadowColor=t_.glow;g.shadowBlur=8;g.beginPath();
  for(const p of b.anch){g.moveTo(b.x,b.y);g.lineTo(p[0],p[1]);}g.stroke();g.globalAlpha=1;g.shadowBlur=0;
  g.fillStyle=t_.line;for(const p of b.anch){g.beginPath();g.arc(p[0],p[1],5,0,7);g.fill();}}
 // ring
 g.shadowColor='#fff';g.shadowBlur=26;g.strokeStyle='#f4f4f4';g.lineWidth=7;g.beginPath();g.arc(CX,CY,R,0,7);g.stroke();g.shadowBlur=0;
 // sparks
 for(const c of cuts){const age=t-c.t;if(age<0||age>0.45)continue;const k=age/0.45;const col=T[c.i].line;
  for(let q=0;q<10;q++){const a=q/10*6.28+c.t;const d=10+k*70;g.globalAlpha=1-k;g.fillStyle=q%2?'#fff':col;g.beginPath();g.arc(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d,5*(1-k)+1,0,7);g.fill();}g.globalAlpha=1;}
 for(let i=0;i<2;i++)ball(fr[i].x,fr[i].y,i);
 header(f,[fr[0].n,fr[1].n]);
 g.font='34px DVB';g.fillStyle='#777';g.textAlign='center';g.fillText('Duvar = +1 çizgi · Kesilen çizgi = -1 · 0’a düşen elenir',W/2,1680);
 if(f>=frames.length){const u=(f-frames.length)/END;const k=Math.min(1,u*4);const win=fr[0].n>fr[1].n?0:1;
  g.fillStyle=`rgba(0,0,0,${0.7*k})`;g.fillRect(0,0,W,H);ball(W/2,CY-40,win,1+1.6*k);
  g.globalAlpha=k;g.textAlign='center';g.font='92px Anton';g.fillStyle='#fff';g.fillText('KAZANAN',W/2,CY+190);g.font='120px Anton';g.fillStyle=T[win].line;g.fillText(T[win].n,W/2,CY+330);
  g.font='60px Anton';g.fillStyle='#ddd';g.font='52px Anton';g.fillStyle='#ddd';g.fillText(T[1-win].n+' ELENDİ',W/2,CY+420);g.globalAlpha=1;}
 if(BR_&&f>=frames.length+75)drawBracket((f-frames.length-75)/15);
 fs.writeFileSync(`${OUTD}/f${String(f).padStart(4,'0')}.jpg`,cv.toBuffer('image/jpeg',90));}
