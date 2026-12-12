// Ball wars physics: wall hit -> anchor; lines owner->anchors; enemy ball crossing a line cuts it.
export const W=1080,H=1920,CX=540,CY=1040,R=440,BR=50,FPS=30,SUB=6;
function rng(s){return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
export function simulate(seed,secs=60,START=6){
  const r=rng(seed);
  const balls=[0,1].map(i=>{const a=r()*Math.PI*2;const sp=820+r()*60;return{x:CX+(i?140:-140),y:CY-60+r()*120,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,anch:[],cut:0,cd:0}});
  for(const [i,b] of balls.entries())for(let k=0;k<START;k++){const a=(i?0:Math.PI)+(-0.7+1.4*k/(START-1))+(r()-0.5)*0.2;b.anch.push([CX+Math.cos(a)*R,CY+Math.sin(a)*R]);}
  const frames=[],events=[];const dt=1/FPS/SUB;let t=0;
  for(let f=0;f<secs*FPS;f++){
    for(let s=0;s<SUB;s++){t+=dt;
      const boost=1+0.008*(t);
      for(const b of balls){const sp=Math.hypot(b.vx,b.vy),want=840*boost;b.vx*=want/sp;b.vy*=want/sp;b.x+=b.vx*dt;b.y+=b.vy*dt;
        const dx=b.x-CX,dy=b.y-CY,d=Math.hypot(dx,dy);
        if(d>R-BR){const nx=dx/d,ny=dy/d;const vn=b.vx*nx+b.vy*ny;if(vn>0){b.vx-=2*vn*nx;b.vy-=2*vn*ny;
            const jit=(r()-0.5)*0.25;const c=Math.cos(jit),sn=Math.sin(jit);[b.vx,b.vy]=[b.vx*c-b.vy*sn,b.vx*sn+b.vy*c];
            b.anch.push([CX+nx*R,CY+ny*R]);events.push({t,k:'wall',i:balls.indexOf(b),n:b.anch.length});}
          b.x=CX+nx*(R-BR);b.y=CY+ny*(R-BR);}
      }
      const [A,B]=balls;let dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy);
      if(d<2*BR){const nx=dx/d,ny=dy/d;const rv=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny;if(rv<0){A.vx+=rv*nx;A.vy+=rv*ny;B.vx-=rv*nx;B.vy-=rv*ny;events.push({t,k:'hit'});}
        const o=(2*BR-d)/2;A.x-=nx*o;A.y-=ny*o;B.x+=nx*o;B.y+=ny*o;}
      // cuts
      for(let i=0;i<2;i++){const me=balls[i],en=balls[1-i];
        me.anch=me.anch.filter(p=>{const sx=p[0]-me.x,sy=p[1]-me.y,L2=sx*sx+sy*sy;let u=((en.x-me.x)*sx+(en.y-me.y)*sy)/L2;u=Math.max(0,Math.min(1,u));
          const qx=me.x+sx*u,qy=me.y+sy*u;const dd=Math.hypot(en.x-qx,en.y-qy);const fromOwner=Math.hypot(qx-me.x,qy-me.y);
          if(dd<BR+1.5&&fromOwner>BR*1.15){events.push({t,k:'cut',i,x:qx,y:qy});me.cut++;return false}return true});}
    }
    frames.push(balls.map(b=>({x:b.x,y:b.y,anch:b.anch.map(p=>p.slice()),n:b.anch.length})));
    if(balls.some(b=>b.anch.length===0))break;
  }
  return{frames,events};
}
