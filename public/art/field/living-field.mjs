import * as FieldPlates from './fractal-engine.mjs';
import * as InkTransport from './ink-transport.mjs';
import * as VigilPlates from './vigil-plates.mjs';

const W=84,H=54,COUNT=480,TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mod=(v,n)=>(v%n+n)%n;
function sheet(aspect){
  const w=Math.ceil(H*Math.min(aspect,8));
  return {W:w,H,N:w*H,cell:(x,y)=>mod(y,H)*w+mod(x,w)};
}
const ink=['#805866','#a88287','#bc8a57','#e1b678','#f1d8a8'];
const mean=points=>points.reduce((p,q)=>({x:p.x+q.x/points.length,y:p.y+q.y/points.length}),{x:0,y:0});
function random(seed){
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
function lifeStep(src,dst,W=84,H=54){
  let live=0,changed=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,left=(x+W-1)%W,right=(x+1)%W,up=(y+H-1)%H*W,down=(y+1)%H*W;
    const n=src[up+left]+src[up+x]+src[up+right]+src[y*W+left]+src[y*W+right]+src[down+left]+src[down+x]+src[down+right];
    dst[i]=+(n===3||(n===2&&src[i]));live+=dst[i];changed+=+(dst[i]!==src[i]);
  }
  return {live,activity:changed/Math.max(1,live)};
}
function life(source,{W,H,N,cell}){
  let grid=new Uint8Array(N),old=new Uint8Array(N),points=[],last=source,phase=0,activity=1,live=0;
  for(let i=0;i<source.length;i+=7){
    const p=source[i], x=Math.round(p.x),y=Math.round(p.y), sign=Math.cos(p.a)>0?1:-1;
    for(const [dx,dy] of [[0,0],[1,0],[2,0],[2,-1],[1,-2]])grid[cell(x+sign*dx,y+dy)]=1;
  }
  function read(){
    points=[];for(let i=0;i<N;i++)if(grid[i]){
      const x=i%W,y=(i/W)|0;
      points.push({x:x+.5,y:y+.5,a:Math.atan2(grid[cell(x,y+1)]-grid[cell(x,y-1)],grid[cell(x+1,y)]-grid[cell(x-1,y)])});
    }
    if(points.length)last=points;
  }
  read();old.set(grid);live=points.length;
  return {kind:'life',sample:i=>last[Math.floor(((i*.61803398875)%1)*last.length)],
    step(){if(++phase%5===0){({activity,live}=lifeStep(grid,old,W,H));[old,grid]=[grid,old];read();}},
    metric:()=>activity/(1+activity), empty:()=>live===0,
    draw(c){const t=Math.min(1,(phase%5+1)/4);
      for(let i=0;i<N;i++)if(grid[i]||old[i]){
        const x=i%W,y=(i/W)|0,amount=mix(old[i],grid[i],t),s=.74*amount;
        c.fillStyle=ink[(i+((i/W)|0))%7===0?1:2];c.fillRect(x+.5-s/2,y+.5-s/2,s,s);
        if(grid[i]&&old[i]){c.fillStyle=ink[3];c.fillRect(x+.13,y+.13,.59,.09);}
      }
    }};
}
function flockForce(x,y,vx,vy,neighbors){
  let ax=0,ay=0,cx=0,cy=0,sx=0,sy=0,n=0;
  for(const q of neighbors){const dx=q.x-x,dy=q.y-y,d=dx*dx+dy*dy;
    if(d<.00001||d>52)continue;
    n++;ax+=q.vx;ay+=q.vy;cx+=dx;cy+=dy;
    if(d<4){sx-=dx/(d+.12);sy-=dy/(d+.12);}
  }
  return n?[sx*.037+(ax/n-vx)*.061+cx/n*.0024,sy*.037+(ay/n-vy)*.061+cy/n*.0024]:[0,0];
}
function flock(source,rng,{W,H}){
  const birds=Array.from({length:120},(_,i)=>{
    const p=source[(i*113)%source.length],a=p.a+(rng()-.5)*.8;
    return {x:p.x,y:p.y,vx:.27*Math.cos(a),vy:.27*Math.sin(a),trail:new Float32Array(20)};
  });
  for(const b of birds)for(let k=0;k<20;k+=2){b.trail[k]=b.x;b.trail[k+1]=b.y;}
  const cols=Math.ceil(W/8),rows=Math.ceil(H/8),buckets=Array.from({length:cols*rows},()=>[]);
  let age=0,order=0;const local=[];
  return {kind:'flock',metric:()=>order,
    sample(i){const b=birds[i%birds.length],k=(i/birds.length)|0;return {x:b.x-b.vx*k*.95,y:b.y-b.vy*k*.95,a:Math.atan2(b.vy,b.vx)};},
    step(){
      age++;for(const g of buckets)g.length=0;
      for(const b of birds)buckets[clamp((b.y/8)|0,0,rows-1)*cols+clamp((b.x/8)|0,0,cols-1)].push(b);
      let dx=0,dy=0;
      for(const b of birds){
        const gx=clamp((b.x/8)|0,0,cols-1),gy=clamp((b.y/8)|0,0,rows-1);local.length=0;
        for(let y=Math.max(0,gy-1);y<=Math.min(rows-1,gy+1);y++)for(let x=Math.max(0,gx-1);x<=Math.min(cols-1,gx+1);x++)local.push(...buckets[y*cols+x]);
        const [fx,fy]=flockForce(b.x,b.y,b.vx,b.vy,local);
        let u=b.vx+fx+.008*Math.cos(b.y*.087+age*.014)+.014*(Math.max(0,6-b.x)-Math.max(0,b.x-W+6));
        let v=b.vy+fy+.008*Math.sin(b.x*.073-age*.011)+.014*(Math.max(0,6-b.y)-Math.max(0,b.y-H+6));
        const s=Math.hypot(u,v)||1,k=clamp(s,.14,.42)/s;
        b.u=u*k;b.v=v*k;dx+=u/s;dy+=v/s;
      }
      order=Math.hypot(dx,dy)/birds.length;
      for(const b of birds){b.vx=b.u;b.vy=b.v;b.x+=b.u;b.y+=b.v;
        if(age%2===0){b.trail.copyWithin(2,0,18);b.trail[0]=b.x;b.trail[1]=b.y;}}
    },
    draw(c){for(let color=0;color<3;color++){
      c.beginPath();c.strokeStyle=ink[color===0?0:color+1];c.lineWidth=color===0?.08:.14;
      for(let i=0;i<birds.length;i++){const b=birds[i],t=b.trail;
        if(color===0){c.moveTo(b.x,b.y);for(let k=0;k<20;k+=2)c.lineTo(t[k],t[k+1]);}
        else if((i%5===0?1:2)===color){const a=Math.atan2(b.vy,b.vx),u=Math.cos(a),v=Math.sin(a);
          c.moveTo(b.x-u*.74-v*.35,b.y-v*.74+u*.35);c.lineTo(b.x,b.y);c.lineTo(b.x-u*.56+v*.32,b.y-v*.56-u*.32);}
      }c.stroke();
    }}};
}
// Edge order is clockwise from the top. The determinant resolves saddle cells.
const edgePairs=[[],[3,0],[0,1],[3,1],[1,2],null,[0,2],[3,2],[2,3],[2,0],null,[2,1],[1,3],[1,0],[0,3],[]];
function inkPath(){const p=new Path2D();p.lines=[];return p;}
function arcInk(path,x,y,r,a,b){
  let px=x+r*Math.cos(a),py=y+r*Math.sin(a);
  path.moveTo(px,py);path.arc(x,y,r,a,b);
  const n=Math.ceil((b-a)*r/.72);
  for(let i=1;i<=n;i++){const t=mix(a,b,i/n),u=x+r*Math.cos(t),v=y+r*Math.sin(t);
    path.lines.push(px,py,u,v);px=u;py=v;}
}
function isolines(values,cols,rows,levels,spacing,x0=0,y0=0){
  const paths=levels.map(inkPath),points=[],middle=levels.length>>1;
  for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
    const i=y*cols+x,a=values[i],b=values[i+1],c=values[i+cols+1],d=values[i+cols];
    const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);
    if(hi<levels[0]||lo>=levels.at(-1))continue;
    for(let k=0;k<levels.length;k++){
      const l=levels[k];if(lo>=l||hi<l)continue;
      const code=+(a>=l)+2*(b>=l)+4*(c>=l)+8*(d>=l);
      const edges=edgePairs[code]??((a-l)*(c-l)>(b-l)*(d-l)?[0,1,2,3]:[0,3,1,2]);
      const X=e=>x0+(x+(e===0?(l-a)/(b-a):e===1?1:e===2?(l-d)/(c-d):0))*spacing;
      const Y=e=>y0+(y+(e===0?0:e===1?(l-b)/(c-b):e===2?1:(l-a)/(d-a)))*spacing;
      for(let j=0;j<edges.length;j+=2){
        const x1=X(edges[j]),y1=Y(edges[j]),x2=X(edges[j+1]),y2=Y(edges[j+1]);
        paths[k].moveTo(x1,y1);paths[k].lineTo(x2,y2);
        paths[k].lines.push(x1,y1,x2,y2);
        if(k===middle)points.push({x:(x1+x2)/2,y:(y1+y2)/2,a:Math.atan2(y2-y1,x2-x1)});
      }
    }
  }
  return {paths,points};
}
function diffusion(source,{W,H,N,cell}){
  let a=new Float32Array(N).fill(1),b=new Float32Array(N),an=new Float32Array(N),bn=new Float32Array(N);
  for(let i=0;i<source.length;i+=13){const p=source[i];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=5){
    const j=cell(Math.round(p.x)+x,Math.round(p.y)+y);b[j]=.88;a[j]=.2;}}
  let anchors=source,paths=[],phase=0,coverage=0;
  function contours(){
    // Include the wrapped edge in the mesh, rather than losing its last row and column.
    const stride=W+1,wrap=mesh;
    for(let y=0;y<=H;y++){const start=(y%H)*W;wrap.set(b.subarray(start,start+W),y*stride);wrap[y*stride+W]=b[start];}
    const lines=isolines(wrap,stride,H+1,[.17,.27,.39],1);
    paths=lines.paths;if(lines.points.length)anchors=lines.points;
    let high=0;for(let i=0;i<N;i++)high+=+(b[i]>.25);coverage=high/N;
  }
  const mesh=new Float32Array((W+1)*(H+1));
  contours();
  return {kind:'tide',metric:()=>coverage,sample:i=>anchors[Math.floor(((i*.61803398875)%1)*anchors.length)],
    step(){
      for(let sub=0;sub<3;sub++){
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,l=y*W+(x+W-1)%W,r=y*W+(x+1)%W,u=((y+H-1)%H)*W+x,d=((y+1)%H)*W+x;
          const av=a[i],bv=b[i],react=av*bv*bv;
          an[i]=av+.24*(a[l]+a[r]+a[u]+a[d]-4*av)-react+.036*(1-av);
          bn[i]=bv+.12*(b[l]+b[r]+b[u]+b[d]-4*bv)+react-.096*bv;
        }[a,an]=[an,a];[b,bn]=[bn,b];
      }
      if(++phase%3===0)contours();
    },
    draw(c){for(let k=0;k<3;k++){c.strokeStyle=ink[[0,3,1][k]];c.lineWidth=[.22,.19,.12][k];c.stroke(paths[k]);}}
  };
}
function etched(name,source,rng,{W,H}){
  const plate=FieldPlates.plate(name),{anchors,stamps}=plate,center=mean(source);
  const base=clamp((center.x-W/2)*.018+(rng()-.5)*.26,-.32,.32),offset=rng()*TAU;
  let frames=[],phase=0;
  function pose(){
    const a=base+.065*Math.sin(offset+phase*.012),s=Math.min(W*.46,H*.67)*(1+.025*Math.sin(offset+phase*.009));
    const x=mix(W*.5,clamp(center.x,W*.36,W*.64),.25),y=mix(H*.5,clamp(center.y,22,32),.25);
    frames=[{x,y,s,u:Math.cos(a),v:Math.sin(a),angle:a,gain:1,depth:0}];
    for(let n=1;n<=7;n++)for(let arm=0;arm<4;arm++){
      const east=arm%2?1:-1,south=arm<2?-1:1,hand=east*south;
      const retreat=.55**n,d=1-retreat,twist=hand*.35*Math.sin(offset+phase*.009+n*.73)*n*retreat;
      const angle=a+hand*n*.36+twist,dx=east*W*.485,dy=south*H*(east>0?.47:.445);
      frames.push({x:x+d*dx-twist*dy*.37,y:y+d*dy+twist*dx*.12,s:s*.49**n,
        u:Math.cos(angle),v:Math.sin(angle),angle,gain:.81**n,depth:n});
    }
  }
  pose();
  return {kind:'plate',metric:()=>.5+.5*Math.sin(offset+phase*.012),step(){phase++;pose();},
    sample(i){const n=i%3===0?Math.min(7,1+Math.floor(-Math.log2(1-((i*.754877666)%1)))):0;
      const f=frames[n?1+4*(n-1)+Math.floor(i/3)%4:0],p=anchors[Math.floor(((i*.61803398875)%1)*anchors.length)];
      return {x:f.x+f.s*(p.x*f.u-p.y*f.v),y:f.y+f.s*(p.x*f.v+p.y*f.u),a:p.a+f.angle};},
    draw(c){for(const f of frames){c.save();c.translate(f.x,f.y);c.rotate(f.angle);
      c.globalAlpha*=f.gain;const s=f.s*720/698;
      if(c.tracePlate)c.tracePlate(plate,f);else c.drawImage(stamps[f.depth],-s/2,-s/2,s,s);c.restore();}}
  };
}
const pick=(points,i)=>points[Math.floor(((i*.61803398875)%1)*points.length)];
function escapeValue(re,im){
  const q=(re-.25)**2+im*im;
  if(q*(q+re-.25)<=.25*im*im||(re+1)**2+im*im<=.0625)return 97;
  let x=0,y=0,n=0,r2=0;
  while(n<96&&r2<256){const u=x*x-y*y+re;y=2*x*y+im;x=u;r2=x*x+y*y;n++;}
  return n===96?97:n+1-Math.log2(.5*Math.log(r2));
}
function coast(source,rng,{W,H}){
  const spacing=.42,margin=5,cols=Math.ceil((W+2*margin)/spacing)+1,rows=Math.ceil((H+2*margin)/spacing)+1;
  const values=new Float32Array(cols*rows),mid=mean(source),offset=rng()*TAU;
  const unit=2.18/H,cx=-.71+clamp(mid.x/W-.5,-.4,.4)*.26,cy=(rng()-.5)*.11;
  const levels=[1.58,1.94,2.35,2.9,3.8,5.1,7,10,16,26,46,74];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)
    values[y*cols+x]=escapeValue(cx+(x*spacing-margin-W/2)*unit,cy+(y*spacing-margin-H/2)*unit);
  const {paths,points}=isolines(values,cols,rows,levels,spacing,-margin,-margin);
  let age=0,z=1,dx=0,dy=0;
  return {kind:'coast',metric:()=>.5+.45*Math.sin(offset+age*.013),
    step(){age++;z=1+.12*(1-Math.cos(age*.012));dx=1.6*Math.sin(offset+age*.009);dy=.8*Math.cos(offset+age*.014);},
    sample(i){const p=pick(points,i);return {x:W/2+(p.x-W/2)*z+dx,y:H/2+(p.y-H/2)*z+dy,a:p.a};},
    draw(c){c.save();c.translate(W/2+dx,H/2+dy);c.scale(z,z);c.translate(-W/2,-H/2);
      for(let i=0;i<paths.length;i++){c.strokeStyle=ink[[0,0,1,0,2,1,3,2,3,4,1,3][i]];c.lineWidth=i<5?.09:.14;c.stroke(paths[i]);}c.restore();}
  };
}
function optical(kind,source,rng,{W,H}){
  const spacing=1,cols=W+1,rows=H+1,values=new Float32Array(cols*rows),mid=mean(source);
  const phase=rng()*TAU,m=rng()<.5?3:4,n=m+2,levels=kind==='nodes'?[-.28,-.085,0,.085,.28]:[.7,.84,1,1.2,1.48];
  const lobes=Array.from({length:8},(_,i)=>{
    const p=pick(source,i+1);return {x:mix(p.x,(i+.3)*W/8,.66),y:mix(p.y,H*rng(),.55),a:rng()*TAU,r:3.5+5*rng()};});
  let age=0,field,signal=0,anchors=source;
  function update(){
    const t=age*.012;
    if(kind==='nodes'){
      const k=.74+.41*Math.sin(t*.72+phase);
      const xs=Array.from({length:cols},(_,x)=>[Math.cos(m*Math.PI*(x-mid.x)/H+t*.29),Math.cos(n*Math.PI*(x-mid.x)/H-t*.21)]);
      for(let y=0;y<rows;y++){
        const a=Math.cos(n*Math.PI*y/H+phase+t*.22),b=Math.cos(m*Math.PI*y/H-t*.27);
        for(let x=0;x<cols;x++)values[y*cols+x]=a*xs[x][0]-k*b*xs[x][1];
      }
    }else{
      const centers=lobes.map(p=>[p.x+W*.13*Math.sin(p.a+t*.64),p.y+H*.28*Math.cos(p.a-t*.75),p.r*p.r]);
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        let sum=0;for(const [u,v,r2] of centers)sum+=r2/(3+(x-u)**2+(y-v)**2);
        values[y*cols+x]=sum;
      }
    }
    field=isolines(values,cols,rows,levels,spacing);
    if(field.points.length)anchors=field.points;
    signal=clamp(field.points.length/(W*9),0,1);
  }
  update();
  return {kind,metric:()=>signal,step(){if(++age%2===0)update();},sample:i=>pick(anchors,i),
    draw(c){for(let i=0;i<levels.length;i++){c.strokeStyle=ink[[0,2,4,1,0][i]];c.lineWidth=i===2?.18:.1;c.stroke(field.paths[i]);}}};
}
function lathe(source,rng,{W,H}){
  const mid=mean(source),phase=rng()*TAU,pitch=11+rng()*4;
  let t=0;
  function xy(u,lane){
    const x=u*(W+26)-13,theta=x/pitch*TAU+phase,l=lane*.095;
    return [x+6.6*Math.sin(theta+t+l),mix(H*.5,mid.y,.19)+5*Math.sin(x*.055-t*.63)+
      11*Math.cos(theta+t*.71-l)+3.6*Math.sin(2*theta-t*.41+2*l)];
  }
  return {kind:'lathe',metric:()=>.5+.45*Math.cos(phase+t),step(){t+=.012;},
    sample(i){const u=(i*.61803398875)%1,p=xy(u,i%11),q=xy(u+.0008,i%11);
      return {x:p[0],y:p[1],a:Math.atan2(q[1]-p[1],q[0]-p[0])};},
    draw(c){for(let l=0;l<11;l++){
      c.beginPath();c.strokeStyle=ink[l===5?4:l%3===0?1:2];c.lineWidth=l===5?.16:.09;
      const steps=Math.ceil(W*4);c.moveTo(...xy(0,l));for(let i=1;i<=steps;i++)c.lineTo(...xy(i/steps,l));c.stroke();
    }}};
}
function flower(source,rng,{W,H},age=0){
  const r=Math.min(H*.146,W*.14),mid=mean(source),cx=mix(W*.5,mid.x,.12),cy=mix(H*.5,mid.y,.12);
  const fixed=[],wheel=[],margin=[],row=Math.sqrt(3)/2,range=Math.ceil(W/r)+6;
  for(let b=-8;b<=8;b++)for(let a=-range;a<=range;a++){
    const x=r*(a+b/2),y=r*b*row,d=Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b));
    if(d<=2)((a-b)%3===0?fixed:wheel).push([x,y]);
    else if(Math.abs(x)<W*.51+r&&Math.abs(y)<H*.51+r)margin.push([x,y,Math.atan2(y,x)+.57*Math.sin(x+y)]);
  }
  const period=112+Math.floor(rng()*27),hand=rng()<.5?-1:1;
  function pose(frame){
    const p=TAU*frame/period,q=p-.4*Math.sin(2*p),a=hand*q/6;
    return {a,u:Math.cos(a),v:Math.sin(a),dx:r*.77*Math.sin(2*q),dy:r*.35*Math.sin(q)**2};
  }
  // Neither ink contains the flower alone. Both sublattices repeat under a sixth-turn.
  function rings(centers){const path=inkPath();
    for(const [x,y] of centers)arcInk(path,x,y,r,0,TAU);return path;
  }
  const ground=rings(fixed),rotor=rings(wheel),outer=inkPath();
  for(const [x,y,a] of margin)arcInk(outer,x,y,r,a,a+3.8);
  let current=pose(age);
  return {kind:'flower',metric:()=>.5+.5*Math.cos(TAU*age/period),step(){current=pose(++age);},
    sample(i){
      const rim=i%7===0,j=(i/19)|0,slot=i%19,turns=(i*.61803398875)%1;
      const [x,y,start]=rim?pick(margin,Math.floor(i/7)):slot<7?fixed[slot]:wheel[slot-7];
      const b=rim?start+3.8*turns:TAU*mod(turns+j*.13,1),px=x+r*Math.cos(b),py=y+r*Math.sin(b);
      if(rim||slot<7)return {x:cx+px,y:cy+py,a:b+Math.PI/2};
      const f=current;return {x:cx+px*f.u-py*f.v+f.dx,y:cy+px*f.v+py*f.u+f.dy,a:b+f.a+Math.PI/2};
    },
    draw(c,alpha=1){const f=pose(Math.max(0,age-1+alpha));c.save();c.translate(cx,cy);
      c.strokeStyle='#553e49';c.lineWidth=.09;c.stroke(outer);
      c.save();c.transform(f.u,f.v,-f.v,f.u,f.dx,f.dy);c.strokeStyle='#bd94a7';c.lineWidth=.14;c.stroke(rotor);c.restore();
      c.strokeStyle='#d5aa71';c.lineWidth=.16;c.stroke(ground);c.restore();}
  };
}
const sigils=['vigil','point','seraph','quadrature','mori','stone','cherub','compasses','chariot','vesica','salt'];
function folio(name,source,rng,{W,H}){
  const {draw,inks,pens}=VigilPlates,mid=mean(source),s=Math.min(W/155,H/108);
  const cx=mix(W/2,clamp(mid.x,W*.35,W*.65),.14),cy=mix(H/2,clamp(mid.y,H*.4,H*.6),.14);
  let t=rng()*TAU,paths,anchors;
  function expose(){
    paths=inks.map(inkPath);anchors=[];
    for(const [ink,points] of draw(name,t)){
      const path=paths[ink];let [x,y]=points[0];path.moveTo(x,y);
      for(let i=1;i<points.length;i++){
        const [u,v]=points[i];path.lineTo(u,v);path.lines.push(x,y,u,v);
        anchors.push({x:cx+s*(x+u)/2,y:cy+s*(y+v)/2,a:Math.atan2(v-y,u-x)});x=u;y=v;
      }
    }
  }
  expose();
  return {kind:'figure',metric:()=>.5+.4*Math.sin(t),sample:i=>pick(anchors,i),step(){t+=.032;expose();},
    draw(c){c.save();c.translate(cx,cy);c.scale(s,s);
      paths.forEach((p,i)=>{c.strokeStyle=inks[i];c.lineWidth=pens[i];c.stroke(p);});c.restore();}};
}
function emblem(shape,source,rng,{W,H}){
  const mid=mean(source),cx=clamp(mid.x,W*.32,W*.68),cy=clamp(mid.y,H*.4,H*.6),size=H*.29;
  const tracks=[],beads=[];let age=0,fracture=0;
  function poly(vertices,closed=true){
    const track=[],phase=rng()*TAU;tracks.push({track,closed});
    const end=closed?vertices.length:vertices.length-1;
    for(let i=0;i<end;i++){
      const [x,y]=vertices[i],[u,v]=vertices[(i+1)%vertices.length],a=Math.atan2(v-y,u-x);
      const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)*size/.55));
      for(let j=0;j<steps+(!closed&&i===end-1?1:0);j++){
        const rx=cx+size*mix(x,u,j/steps),ry=cy+size*mix(y,v,j/steps),p=source[beads.length%source.length];
        const b={rx,ry,x:rx,y:ry,vx:.12*Math.cos(p.a),vy:.12*Math.sin(p.a),a,free:false,phase};
        beads.push(b);track.push(b);
      }
    }
  }
  function circle(x,y,r){const n=r<.1?12:64;poly(Array.from({length:n},(_,i)=>{const a=TAU*i/n;return [x+r*Math.cos(a),y+r*Math.sin(a)];}));}
  function square(s,y=0){poly([[-s,y-s],[s,y-s],[s,y+s],[-s,y+s]]);}
  if(shape==='point'){circle(0,0,1);circle(0,0,.045);}
  if(shape==='quadrature'){circle(0,0,1);square(Math.sqrt(Math.PI)/2);}
  if(shape==='stone'){
    const top=-.91,foot=.455,half=.91*Math.sqrt(3)/2,s=half*(foot-top)/(2*half+foot-top);
    circle(0,0,1);poly([[0,top],[half,foot],[-half,foot]]);square(s,foot-s);circle(0,foot-s,s);
  }
  if(shape==='compasses'){poly([[-.83,.56],[0,-.77],[.83,.56]],false);poly([[-.81,-.03],[0,.78],[.81,-.03]],false);circle(0,-.76,.08);}
  if(shape==='vesica'){circle(-.4,0,.8);circle(.4,0,.8);}
  if(shape==='salt'){circle(0,0,.94);poly([[-.94,0],[.94,0]],false);}
  return {kind:'figure',metric:()=>fracture,
    step(){age++;let free=0;
      for(const {track,closed} of tracks){
        for(let i=0;i<track.length;i++){
          const b=track[i],arc=TAU*i/track.length,s=Math.sin(2*arc-age*.055+b.phase)*.69+Math.sin(3*arc+age*.029+b.phase)*.31;
          b.free=s>(b.free?.49:.72);free+=+b.free;
        }
        for(let i=0;i<track.length;i++){
          const b=track[i],arc=TAU*i/track.length,wave=Math.sin(arc*3-age*.052+b.phase),nx=-Math.sin(b.a),ny=Math.cos(b.a);
          const spring=b.free?.009:.074,pressure=b.free?.113*wave:.052*wave;
          let fx=(b.rx-b.x)*spring+nx*pressure,fy=(b.ry-b.y)*spring+ny*pressure;
          if(!b.free)for(const j of [i-1,i+1]){
            if(!closed&&(j<0||j>=track.length))continue;
            const q=track[mod(j,track.length)];if(q.free)continue;
            fx+=((q.x-b.x)-(q.rx-b.rx))*.1;fy+=((q.y-b.y)-(q.ry-b.ry))*.1;
          }
          b.vx=b.vx*.88+fx;b.vy=b.vy*.88+fy;
        }
        for(const b of track){b.x+=b.vx;b.y+=b.vy;}
      }fracture=free/beads.length;
    },
    sample(i){const b=pick(beads,i);if(i%13!==0)return b;
      const p=source[i%source.length];return {x:p.x+1.6*Math.sin(age*.029+i),y:p.y+1.2*Math.cos(age*.037+i),a:p.a+age*.012};},
    draw(c){
      for(const {track,closed} of tracks){
        c.beginPath();c.strokeStyle=ink[3];c.lineWidth=.12;
        for(let i=0;i<track.length-(closed?0:1);i++){const b=track[i],q=track[(i+1)%track.length];
          if(!b.free&&!q.free){c.moveTo(b.x,b.y);c.lineTo(q.x,q.y);}}
        c.stroke();c.beginPath();c.strokeStyle=ink[1];c.lineWidth=.11;
        for(const b of track)if(b.free){c.moveTo(b.x,b.y);c.lineTo(b.x-3*b.vx-.25*Math.cos(b.a),b.y-3*b.vy-.25*Math.sin(b.a));}
        c.stroke();
      }
    }};
}
const liveNames=['mandelbrot','life','flock','tide','nodes','lathe','liquid','flower'];
const smooth=t=>t*t*t*(10+t*(6*t-15));
const lineTurn=(a,b)=>.5*Math.atan2(Math.sin(2*(b-a)),Math.cos(2*(b-a)));
function correspondence(source,scene){
  const target=source.map((_,i)=>scene.sample(i)),order=new Uint16Array(source.length);
  function pair(left,right,axis){
    if(left.length>10){
      left.sort((a,b)=>source[a][axis]-source[b][axis]);right.sort((a,b)=>target[a][axis]-target[b][axis]);
      const n=left.length>>1,next=axis==='x'?'y':'x';
      pair(left.slice(0,n),right.slice(0,n),next);pair(left.slice(n),right.slice(n),next);return;
    }
    for(const i of left){let best=0,cost=Infinity;
      for(let j=0;j<right.length;j++){const p=target[right[j]],q=source[i];
        const d=(p.x-q.x)**2+(p.y-q.y)**2+1.6*lineTurn(q.a,p.a)**2;
        if(d<cost){best=j;cost=d;}}
      order[i]=right.splice(best,1)[0];
    }
  }
  pair(source.map((_,i)=>i),target.map((_,i)=>i),'x');return order;
}
function choose(kind,value,available,rng){
  const lean={life:.3+value*.55,flock:1-value*.65,tide:.36+value*.61,nodes:.48+value*.28,
    lathe:.63-value*.22,liquid:.57+value*.14,mandelbrot:.55,flower:.5+value*.2};
  let best,score=-Infinity;
  for(const name of available){
    const plate=!liveNames.includes(name);
    const affinity=plate?(kind==='plate'?.05:.69):lean[name];
    const classic=kind==='flower'&&(name==='gasket'||name==='mandelbrot');
    const weight=affinity+(classic?.87:0)+(kind==='life'&&name==='flock'?.16:0)+rng()*.52;
    if(weight>score){best=name;score=weight;}
  }
  return best;
}
function create(seed,aspect=W/H){
  const rng=random(seed),ordinary=[...FieldPlates.names,...liveNames];
  let world=sheet(aspect),motif='flower',sceneSeed=rng()*4294967296;
  let fig=sigils.indexOf(VigilPlates.names[Math.floor(rng()*VigilPlates.names.length)]),sinceFigure=0;
  const remaining=new Set(ordinary),recent=[motif];remaining.delete(motif);
  function build(name,source,frame=0){
    const r=random(sceneSeed);
    if(VigilPlates.names.includes(name))return folio(name,source,r,world);
    if(sigils.includes(name))return emblem(name,source,r,world);
    if(name==='flower')return flower(source,r,world,frame);
    if(name==='mandelbrot')return coast(source,r,world);
    if(name==='life')return life(source,world);
    if(name==='flock')return flock(source,r,world);
    if(name==='tide')return diffusion(source,world);
    if(name==='lathe')return lathe(source,r,world);
    if(name==='nodes'||name==='liquid')return optical(name,source,r,world);
    return etched(name,source,r,world);
  }
  let scene=build(motif,[{x:world.W*.48,y:world.H*.53,a:0}]),outgoing=null,age=0,passage=0,elapsed=0;
  const marks=Array.from({length:COUNT},(_,i)=>{const p=scene.sample(i);return {...p,px:p.x,py:p.y,pa:p.a};});
  let order=marks.map((_,i)=>i),oldOrder=null,origins=null,transport=null,pendingAspect=null,sceneFrames=0,blend=1,lastBlend=1;
  const duration=138;
  function handoff(){
    const v=scene.metric();
    if(sinceFigure>=6&&scene.kind!=='figure'&&(v>.32||sinceFigure>=10)&&rng()<(sinceFigure>=10?1:.42)){
      motif=sigils[fig++%sigils.length];sinceFigure=0;
    }else{
      if(!remaining.size)for(const name of ordinary)remaining.add(name);
      const available=[...remaining].filter(name=>!recent.includes(name));
      motif=choose(scene.kind,v,available,rng);remaining.delete(motif);
      recent.push(motif);if(recent.length>6)recent.shift();sinceFigure++;
    }
    const source=marks.map(p=>({...p}));
    outgoing=scene;oldOrder=order;origins=source.map((p,i)=>{
      const q=outgoing.sample(oldOrder[i]);return {...p,ox:p.x-q.x,oy:p.y-q.y};
    });
    blend=lastBlend=0;sceneSeed=rng()*4294967296;scene=build(motif,source);order=correspondence(source,scene);
    transport=InkTransport.weave(outgoing,scene,world,source);
    passage++;age=sceneFrames=0;
  }
  function resize(aspect){
    if(transport){pendingAspect=aspect;return;}
    const next=sheet(aspect);if(next.W===world.W)return;
    const factor=next.W/world.W;for(const p of marks){p.x*=factor;p.px*=factor;}
    world=next;origins=marks.map(p=>({...p,ox:0,oy:0}));outgoing=null;oldOrder=null;blend=lastBlend=0;
    scene=build(motif,origins,sceneFrames);order=correspondence(origins,scene);
  }
  function step(){
    if(blend===1&&transport){transport=null;outgoing=null;origins=null;oldOrder=null;
      if(pendingAspect!==null){resize(pendingAspect);pendingAspect=null;}}
    age++;elapsed++;if(!transport){scene.step();sceneFrames++;}
    lastBlend=blend;blend=Math.min(1,blend+1/duration);const t=blend;
    for(let i=0;i<COUNT;i++){
      const p=marks[i],q=scene.sample(order[i]);p.px=p.x;p.py=p.y;p.pa=p.a;
      let x=q.x,y=q.y,a=q.a;
      if(origins){const o=origins[i],s=outgoing?outgoing.sample(oldOrder[i]):o;
        const u=t+.52*t*(1-t)*Math.sin(o.x*.087+o.y*.103),e=smooth(u);
        const sx=s.x+(1-e)*o.ox,sy=s.y+(1-e)*o.oy;
        const curl=Math.sin(Math.PI*u)**2*.23*Math.sin(o.y*.11-o.x*.045+elapsed*.006);
        x=mix(sx,q.x,e)-(q.y-sy)*curl;y=mix(sy,q.y,e)+(q.x-sx)*curl;a=s.a+lineTurn(s.a,q.a)*e;
      }
      const k=scene.kind==='life'||scene.kind==='tide'?.17:.58;
      p.x=mix(p.x,x,k);p.y=mix(p.y,y,k);p.a+=lineTurn(p.a,a)*k;
    }
    if(t===1&&!transport)origins=null;
    if(t===1&&age>(passage===0?144:duration+82)){
      const v=scene.metric();
      if(scene.empty?.()||age>=322||(age%17===0&&(v<.18||v>.72)))handoff();
    }
  }
  function draw(c,width,height,alpha=1){
    c.save();c.fillStyle='#000';c.fillRect(0,0,width,height);
    const s=Math.max(width/world.W,height/world.H);
    c.translate((width-world.W*s)/2,(height-world.H*s)/2);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
    const t=mix(lastBlend,blend,alpha);
    c.save();
    if(transport)transport.draw(c,t);else scene.draw(c,alpha);
    c.restore();
    const density=kind=>kind==='figure'?.93:kind==='plate'?.22:.45;
    const strength=outgoing?mix(density(outgoing.kind),density(scene.kind),t):density(scene.kind);
    c.globalAlpha=strength;
    for(let k=0;k<ink.length;k++){
      c.beginPath();c.strokeStyle=ink[k];c.lineWidth=k===4?.11:.14;
      for(let i=k;i<COUNT;i+=ink.length){const p=marks[i],l=.23+.17*(i%3),a=mix(p.pa,p.a,alpha);
        const x=mix(p.px,p.x,alpha),y=mix(p.py,p.y,alpha),u=Math.cos(a)*l,v=Math.sin(a)*l;
        c.moveTo(x-u,y-v);c.lineTo(x+u,y+v);}
      c.stroke();
    }
    c.restore();
  }
  return {step,draw,resize,get state(){return {kind:scene.kind,motif,passage,age,blend,signal:scene.metric(),width:world.W,height:world.H};}};
}
export {create, lifeStep, flockForce, choose, escapeValue, W as width, H as height};
