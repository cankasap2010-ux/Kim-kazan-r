// Kim Kazanır otomasyonu: sıradaki N maçı üretir -> out/<id>.mp4 + out/<id>.json (başlık/açıklama)
import fs from 'fs';import {execSync} from 'child_process';import {simulate,FPS} from './sim.mjs';
const N=+(process.argv[2]||1);const rd=f=>JSON.parse(fs.readFileSync(f,'utf8'));const wr=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,1));
const Q=rd('queue.json'),S=rd('state.json'),TJ=rd('teams.json');let TOUR=rd('tournament.json');
const sh=c=>execSync(c,{stdio:'inherit'});
function hash(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h%100000;}
function pickSeed(id,winIdx){const base=hash(id)*7+11;let best=null;
 for(let k=0;k<6000;k++){const s=base+k;const {frames}=simulate(s,46);const L=frames.at(-1);if(L[0].n&&L[1].n)continue;const end=frames.length/FPS;if(end<24||end>42)continue;
  const w=L[0].n?0:1;if(winIdx!=null&&w!==winIdx)continue;let lead=0,ch=0;for(const f of frames){const l=Math.sign(f[0].n-f[1].n);if(l&&l!==lead){if(lead)ch++;lead=l}}
  if(ch<6||ch>30)continue;return {seed:s,w,end};}
 throw new Error('seed bulunamadı '+id);}
function teamsOf(it){if(it.type!=='tour')return it.teams;
 if(it.slot==='sf0')return[TOUR.qf[0].w,TOUR.qf[1].w];if(it.slot==='sf1')return[TOUR.qf[2].w,TOUR.qf[3].w];return[TOUR.sf[0].w,TOUR.sf[1].w];}
function nextText(i){const it=Q[i];if(!it)return null;try{const t=teamsOf(it);if(t.some(x=>!x))return it.label;return TJ[t[0]].n+' vs '+TJ[t[1]].n;}catch{return it.label}}
const nm=k=>TJ[k].dn||TJ[k].n.toLocaleLowerCase('tr').split(' ').map(w=>w.charAt(0).toLocaleUpperCase('tr')+w.slice(1)).join(' ');
function meta(it,t,win){const A=nm(t[0]),B=nm(t[1]),tags=`#${TJ[t[0]].tag} #${TJ[t[1]].tag} #kimkazanır #futbol #shorts`;
 if(it.type==='tour'){const fin=it.slot==='final';return{title:(fin?`FİNAL! ${A} vs ${B} | Şampiyon Kim? 🏆 PART ${it.part}`:`Kim Kazanır? ${A} vs ${B} | 8 Takımlı Turnuva PART ${it.part} 🏆`).slice(0,100),
  description:`${fin?'Büyük final! 8 takımlı turnuvada şampiyon belli oluyor.':'Turnuva devam ediyor! Yarı finalde '+A+' ile '+B+' çemberde karşı karşıya.'} Duvara çarpan top çizgi kazanır, rakibinin çizgisini kesen öne geçer, çizgisi 0'a düşen elenir. Tahminini yoruma yaz, sonraki part için takip et 👇\n\n${tags} #turnuva`};}
 return{title:`${A} vs ${B}: Bu Hafta Ne Olur? 🤔⚽ Kim Kazanır?`.slice(0,100),description:`${A} ile ${B} çemberde karşı karşıya! Çemberde kazanan belli oldu, sahada da aynısı olur mu? 👀 Duvara çarpan top çizgi kazanır, rakibinin çizgisini kesen öne geçer, çizgisi 0'a düşen elenir. Senin tahminin ne? Yoruma yaz 👇\n\n${tags}`};}
fs.mkdirSync('out',{recursive:true});const made=[];
for(let n=0;n<N&&S.next<Q.length;n++){const i=S.next,it=Q[i];const t=teamsOf(it);if(t.some(x=>!x))throw new Error('takımlar belli değil: '+it.id);
 const winIdx=it.winner?t.indexOf(it.winner):null;const {seed,w}=pickSeed(it.id,winIdx);const winner=t[w];
 let br='';if(it.type==='tour'){const B=JSON.parse(JSON.stringify(TOUR));if(it.slot==='sf0')B.sf[0]={w:winner};else if(it.slot==='sf1')B.sf[1]={w:winner};else B.final={w:winner};
  const nt=nextText(i+1);if(nt){B.next=nt;B.nextPart=it.part+1;}wr('bracket.tmp.json',B);br='bracket.tmp.json';}
 const d='work_'+it.id;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d+'/frames',{recursive:true});
 const args=`${seed} %R ${t.join(',')} "${it.label}" ${d}/frames ${br}`;
 sh(`node render.mjs ${args.replace('%R','0-700')} & node render.mjs ${args.replace('%R','701-1700')} & wait`);
 sh(`python3 audio.py ${d} ${br?180:90}`);
 sh(`ffmpeg -v error -y -framerate 30 -i ${d}/frames/f%04d.jpg -i ${d}/a.wav -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -af loudnorm=I=-14:TP=-1 -shortest -movflags +faststart out/${it.id}.mp4`);
 fs.rmSync(d,{recursive:true,force:true});
 const m={...meta(it,t,winner),id:it.id,teams:t,winner,seed};wr(`out/${it.id}.json`,m);made.push(m);
 if(it.type==='tour'){if(it.slot==='sf0')TOUR.sf[0]={t,w:winner};else if(it.slot==='sf1')TOUR.sf[1]={t,w:winner};else TOUR.final={t,w:winner};wr('tournament.json',TOUR);}
 S.done.push({id:it.id,winner,seed,at:new Date().toISOString()});S.next=i+1;wr('state.json',S);}
console.log(JSON.stringify(made));
