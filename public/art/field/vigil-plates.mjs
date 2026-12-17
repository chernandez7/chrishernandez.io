'use strict';
const inks=['#6f515e','#af819b','#986f4c','#d1a26d','#edd4a7'],pens=[.32,.42,.38,.55,.72];
const names=['vigil','mori','seraph','cherub','chariot'],tau=2*Math.PI;
const lerp=(a,b,t)=>a+(b-a)*t,at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
function draw(name,t=0){
  const strokes=[];
  const line=(ink,...p)=>strokes.push([ink,p]);
  const curve=(ink,a,b,c,d,n=16)=>line(ink,...Array.from({length:n+1},(_,i)=>{
    const u=i/n,v=1-u;return [0,1].map(k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k]);}));
  function ellipse(ink,x,y,rx,ry,rot=0,a=0,b=tau){
    const n=Math.max(10,Math.ceil(Math.abs(b-a)*Math.sqrt(Math.max(rx,ry))*1.65)),co=Math.cos(rot),si=Math.sin(rot);
    line(ink,...Array.from({length:n+1},(_,i)=>{const u=lerp(a,b,i/n),dx=rx*Math.cos(u),dy=ry*Math.sin(u);return [x+co*dx-si*dy,y+si*dx+co*dy];}));
  }
  function eye(x,y,r,details=true){
    const h=r*(.43+.035*Math.sin(t*.69+x*.09));
    curve(3,[x-r,y],[x-r*.41,y-h*1.35],[x+r*.23,y-h*1.38],[x+r,y]);
    curve(3,[x-r,y],[x-r*.38,y+h*1.2],[x+r*.25,y+h*1.12],[x+r,y]);
    const px=x+r*.075*Math.sin(t*.82+y*.07);
    ellipse(4,px,y,r*.32,h*.89);ellipse(1,px,y,r*.12,h*.43);
    if(details){
      curve(1,[x-r*.86,y-h*.57],[x-r*.38,y-h*1.63],[x+r*.28,y-h*1.59],[x+r*.85,y-h*.48]);
      for(let i=0;i<17;i++){const a=i*tau/17;line(i%3?2:4,[px+r*.19*Math.cos(a),y+h*.57*Math.sin(a)],[px+r*.285*Math.cos(a),y+h*.81*Math.sin(a)]);}
    }
  }
  // The projected rows are equally spaced in depth, not equally spaced on paper.
  if(name==='vigil'||name==='vigil-masonry'){
    const floor=(i,j)=>{const k=1/(1-.15*j);return [(i-4)*6.75*k,15+12*k];};
    for(let j=0;j<4;j++)for(let i=0;i<8;i++)if((i+j)%2===0){
      const n=6+j*2;
      for(let s=0;s<n;s++){const u=(s+.5)/n;line(3,at(floor(i,j),floor(i+1,j),u),at(floor(i,j+1),floor(i+1,j+1),u));}
    }
    for(let j=0;j<=4;j++)line(2,floor(0,j),floor(8,j));
    for(let i=0;i<=8;i++)line(2,floor(i,0),floor(i,4));
    const bottom=[[-43,12],[-4,25],[44,10]],top=[[-12,-11],[-1,-7],[14,-12]];
    for(let face=0;face<2;face++){
      const p=(u,v)=>at(at(bottom[face],top[face],v),at(bottom[face+1],top[face+1],v),u);
      for(let row=0;row<6;row++){
        line(face?3:4,p(0,row/6),p(1,row/6));
        const n=6-(row>>1);for(let j=0;j<n;j++){const u=(j+(row%2?.28:.74))/n;line(face?0:2,p(u,row/6),p(u,(row+1)/6));}
        if(face)for(let k=0;k<5;k++)line(0,p(.03,(row+.12*k)/6),p(.96,(row+.12*k)/6));
      }
      line(4,p(0,0),p(0,1),p(1,1),p(1,0));
    }
    line(3,top[0],[1,-15],top[2]);for(let i=1;i<8;i++)line(2,at(top[0],top[1],i/8),at([1,-15],top[2],i/8));
  }
  if(name==='vigil'||name==='vigil-crown'){
    const lift=.75*Math.sin(t*.7);eye(0,-29+lift,10.6);
    line(2,[-15,-23+lift],[-1,-42+lift]);line(3,[1,-42+lift],[15,-23+lift],[-12,-23+lift]);
  }
  if(name==='vigil'||name==='vigil-masonry'){
    for(let i=0;i<17;i++){const a=Math.PI+(i+.5)*Math.PI/17,rr=20+(i%3)*1.6;
      line(i%4?0:3,[rr*Math.cos(a),-27+rr*.63*Math.sin(a)],[(rr+4)*Math.cos(a),-27+(rr+4)*.63*Math.sin(a)]);}
  }
  function bone(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),p=(u,v)=>[a[0]+u*dx-v*dy/len,a[1]+u*dy+v*dx/len];
    const knots=[[0,-.8],[-.018,-2.8],[.008,-4.1],[.044,-4.3],[.082,-2.2],[.24,-1.45],[.65,-1.35],[.91,-2.3],[.954,-4.4],[.995,-4],[1.02,-2],[1,.2],[1.015,2.4],[.993,4.2],[.955,4.15],[.91,2.1],[.72,1.3],[.25,1.45],[.08,2.1],[.048,4],[.008,4.2],[-.017,2.7],[0,-.8]];
    line(3,...knots.map(([u,v])=>p(u,v)));curve(2,p(.07,-1.7),p(.29,.2),p(.68,-1.5),p(.93,-.7));
  }
  if(name==='mori'){
    bone([-37,22],[37,44]);bone([-37,44],[37,22]);
    for(const s of [-1,1]){
      const p=(x,y)=>[s*x,y];
      curve(4,p(0,-44),p(17,-45),p(29,-35),p(26,-18));
      curve(3,p(26,-18),p(26,-13),p(21,-10),p(20,-6));
      curve(4,p(20,-6),p(28,0),p(18,3),p(15,4));
      line(3,p(16,3),p(13,10),p(10,13),p(0,14));
      curve(4,p(3,-10),p(5,-18),p(16,-18),p(18,-12));
      curve(3,p(18,-12),p(21,-3),p(9,0),p(4,-4));line(3,p(4,-4),p(3,-10));
      for(let k=0;k<5;k++)curve(k===0?2:0,p(4+k,-10),p(7+k,-15),p(13+k*.7,-15),p(16+k*.25,-12));
      curve(1,p(20,-21),p(17,-23),p(12,-21),p(7,-19));
      for(let k=0;k<6;k++)curve(k%2?0:2,p(5+k*2,-42+k*.4),p(19+k*.7,-40),p(24+k*.22,-32),p(21+k*.45,-25));
      line(2,p(19,1),p(17,0),p(13,1),p(10,4));line(3,p(1,-5),p(4,3),p(1,4));
      for(let i=0;i<4;i++){const x=1+i*3;line(2,p(x,8.5-i*.43),p(x+.3,12.8-i*.44));}
      const jaw=.9*Math.sin(t*.65);
      curve(4,p(19,4),p(17,12+jaw),p(13,23+jaw),p(4,24+jaw));
      line(3,p(4,24+jaw),p(0,25+jaw));curve(2,p(14,11+jaw),p(12,18+jaw),p(7,18+jaw),p(0,18+jaw));
      for(let i=1;i<4;i++)line(0,p(i*3.1,14.7+jaw),p(i*3,17.2+jaw));
    }
    line(1,[1,-42],[-2,-38],[.3,-35],[-2,-32],[1,-30],[-1,-24]);line(0,[-1,-35],[-6,-34],[-9,-31]);
  }
  function wing(side,root,tip,width,index){
    const y=tip[1]+2.4*Math.sin(t*.64+index*1.3),dx=tip[0]-root[0],dy=y-root[1],len=Math.hypot(dx,dy);
    const point=(u,d)=>[side*(root[0]+u*dx-d*dy/len),root[1]+u*dy+d*dx/len];
    const edge=u=>-width*(.36+.45*(1-u))*Math.sin(Math.PI*u);
    line(4,...Array.from({length:22},(_,j)=>point(j/21,edge(j/21))));
    for(let j=0;j<9;j++){
      const u=.045+j*.097,span=1-u;
      const reach=Math.min(.99,u+span*.47),d=width*Math.sin(Math.PI*(u*.78+.12))*(1.3-.34*u);
      const base=point(u,edge(u)),end=point(reach,edge(reach)+d);
      curve(j%3===0?4:3,base,point(u+.05,edge(u)+d*.63),point(reach-.045,edge(reach)+d),end,10);
      curve(2,end,point(reach-.02,edge(reach)+d*.52),point(u+.1,edge(u)+d*.32),point(u+.065,edge(u+.065)),10);
      line(0,point(u+.055,edge(u)+d*.27),point(reach-.028,edge(reach)+d*.8));
      if(j<7){
        const end=point(u+.13,edge(u+.1)+d*.46);
        curve(1,point(u,edge(u)),point(u+.012,edge(u)+d*.31),point(u+.08,edge(u)+d*.48),end,8);
        curve(2,end,point(u+.15,edge(u+.1)+d*.28),point(u+.09,edge(u+.1)+d*.15),point(u+.085,edge(u+.085)),8);
      }
    }
    curve(3,point(.8,edge(.8)+width*.44),point(.91,width*.18),point(.96,width*.06),point(1,0));
  }
  if(name==='seraph'){
    for(const s of [-1,1]){wing(s,[4,-7],[21,-45],17,0);wing(s,[8,-1],[66,-19],22,1);wing(s,[4,6],[34,42],16,2);}
    eye(0,1,11.8);ellipse(1,0,1,16,16,0,.18,2.96);ellipse(1,0,1,16,16,0,3.32,6.12);
    for(const s of [-1,1]){eye(s*38,-6,3.3,false);eye(s*16,-24,2.5,false);}
  }
  if(name==='cherub'){
    for(const s of [-1,1]){wing(s,[24,-7],[66,-34],16,0);wing(s,[19,8],[53,37],17,2);}
    // The four faces share a neck but keep their own silhouettes.
    curve(4,[-15,0],[-13,-12],[-22,-15],[-29,-8]);line(3,[-29,-8],[-31,-11],[-32,-5],[-29,-2],[-32,2],[-29,6],[-24,9],[-18,7]);
    for(let i=0;i<5;i++)curve(i%2?2:1,[-18-i,-9],[-23-i*1.7,-8],[-24-i*1.5,1],[-19-i,8+i*.8]);
    line(4,[-28,-2],[-25,-3],[-27,0]);line(3,[-28,-1],[-32,2],[-34,2],[-33,4],[-28,6],[-25,5]);
    line(2,[-31,5],[-35,6]);line(2,[-30,6],[-34,8]);line(2,[-28,7],[-31,11]);
    line(1,[-16,-10],[-13,-7],[-14,-3],[-12,0],[-13,3],[-11,7],[-15,7],[-15,11],[-19,9],[-21,12],[-24,9]);
    curve(4,[12,-10],[17,-16],[25,-11],[26,-4]);curve(3,[22,-11],[27,-10],[33,-15],[32,-20]);
    curve(3,[32,-20],[36,-11],[29,-6],[25,-6]);line(4,[26,-4],[31,2],[30,7],[21,9],[17,5],[14,-4]);
    line(3,[19,-5],[23,-3],[20,-2]);ellipse(1,25,4,1.5,1);line(2,[23,7],[29,6]);
    curve(4,[-7,-17],[-12,-30],[3,-34],[10,-25]);line(3,[10,-25],[17,-20],[12,-17],[11,-20],[5,-19]);
    curve(2,[5,-19],[1,-16],[1,-11],[-3,-8]);line(4,[3,-25],[9,-24],[5,-23]);line(1,[-6,-23],[-4,-17],[-6,-13]);
    curve(4,[-9,1],[-10,-13],[9,-15],[10,0]);curve(3,[10,0],[9,9],[5,15],[0,16]);curve(3,[0,16],[-6,14],[-9,8],[-9,1]);
    for(const s of [-1,1]){line(3,[s*2,0],[s*5,-1],[s*7,.6]);line(1,[s*2,2],[s*5,2.5],[s*6,1.4]);line(2,[s*7,12],[s*11,21],[s*17,23]);}
    line(2,[0,0],[-1,6],[2,6]);curve(3,[-3,9],[-1,8.4],[1,8.4],[3,9]);line(0,[-2,11],[2,11]);
  }
  if(name==='chariot'){
    const rise=.7*Math.sin(t*.73);
    for(const x of [-27,25]){
      const y=23,r=16,turn=t*.19,tilt=.2+.49*Math.sin(turn+.4);
      ellipse(0,x-3.5,y-3.5,r,r,0,Math.PI*.6,Math.PI*1.72);
      ellipse(4,x,y,r,r);ellipse(2,x,y,r-3.6,r-3.6);ellipse(1,x,y,Math.max(1.3,Math.abs(tilt)*r),r+2,-.55);
      for(let i=0;i<8;i++){const a=turn+i*tau/8,co=Math.cos(a),si=Math.sin(a);
        line(2,[x+3.1*co,y+3.1*si],[x+(r-4)*co,y+(r-4)*si]);
        const px=x+(r-1.7)*co,py=y+(r-1.7)*si;ellipse(3,px,py,2.4,1.12,a+Math.PI/2);ellipse(4,px,py,.46,.58,a+Math.PI/2); }
      ellipse(4,x,y,3,3);ellipse(1,x,y,1,1);
    }
    line(3,[-27,23],[25,23]);line(2,[-27,20],[-16,9],[17,9],[25,20]);
    line(4,[-45,3+rise],[-32,9+rise],[32,9+rise],[44,-7+rise],[47,-8+rise]);
    line(3,[-45,3+rise],[-47,-4+rise],[-34,2+rise],[30,2+rise],[42,-12+rise],[49,-12+rise],[53,-16+rise]);
    line(1,[37,5+rise],[58,1+rise],[67,-6+rise]);line(2,[37,7+rise],[59,3+rise],[67,-4+rise]);
    curve(4,[-43,-3+rise],[-34,-10+rise],[-42,-25+rise],[-33,-29+rise]);
    curve(3,[-33,-29+rise],[-35,-16+rise],[-19,-10+rise],[-4,-13+rise]);
    curve(4,[-4,-13+rise],[12,-16+rise],[24,-25+rise],[34,-25+rise]);
    curve(4,[34,-25+rise],[29,-18+rise],[37,-12+rise],[30,2+rise]);
    for(let j=0;j<12;j++){const x=-30+j*5;
      const top=-11-5*(x/30)**2+rise;line(j%3?0:2,[x,top],[x+2.6,-.6+rise]);}
    curve(3,[-31,-8+rise],[-10,1+rise],[11,-6+rise],[28,-17+rise]);eye(-3,-6+rise,4.1,false);
    line(3,[-20,-18+rise],[-22,-34+rise],[-17,-37+rise],[-12,-17+rise]);
    line(1,[-18,-32+rise],[-15,-21+rise]);line(2,[-13,-18+rise],[7,-18+rise],[10,-15+rise]);
    curve(2,[-32,-32+rise],[-24,-46+rise],[-5,-46+rise],[6,-34+rise]);
    curve(1,[-29,-33+rise],[-18,-43+rise],[-6,-42+rise],[2,-34+rise]);
    for(let i=0;i<5;i++){const x=-26+i*6;line(0,[x,-37-Math.sin(i*Math.PI/4)*4+rise],[x+1.5,-35-Math.sin(i*Math.PI/4)*4+rise]);}
  }
  if(name==='eye')eye(0,0,13);
  return strokes;
}
function engraving(name){
  const runs=inks.map(()=>[]),num=n=>Number(n.toFixed(2));
  for(const [ink,p] of draw(name))runs[ink].push('M'+p.map(([x,y])=>num(x)+' '+num(y)).join(' '));
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${runs.map((r,i)=>r.length?`<path stroke="${inks[i]}" stroke-width="${pens[i]}" d="${r.join('')}"/>`:'').join('')}</g>`;
}
function symbol(name){
  return `<symbol id="v-${name}" viewBox="${name==='eye'?'-15 -8 30 16':'-72 -50 144 100'}">${engraving(name)}</symbol>`;
}
export {draw, names, inks, pens, engraving, symbol};
