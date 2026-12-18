const pigments=['#2d222b','#44303c','#553e49','#654856','#805866','#a88287','#bd94a7','#ca9cb2',
  '#574331','#75553e','#976e4b','#bc8a57','#d5aa71','#e1b678','#f1d8a8','#f1dfbf'];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),colors=pigments.map(rgb),paper=[0,0,0];
const widths=[.004,.012,.025,.05,.08,.105,.135,.17,.22,.32,.5,.74];
const spread=n=>{n=(n|n<<8)&0x00ff00ff;n=(n|n<<4)&0x0f0f0f0f;n=(n|n<<2)&0x33333333;return (n|n<<1)&0x55555555;};
function collect(scene,{W,H},seeds){
  const c=document.createElement('canvas').getContext('2d'),lines=[],paints=new Map();
  let segments=[],lastX=0,lastY=0,total=0;
  function paint(color,width,gain){
    const id=`${color}/${gain}/${width}`;if(paints.has(id))return paints.get(id);
    const tint=rgb(color).map((v,i)=>paper[i]+gain*(v-paper[i]));
    let dye=0,best=Infinity;
    colors.forEach(([r,g,b],i)=>{const d=(r-tint[0])**2+2*(g-tint[1])**2+(b-tint[2])**2;if(d<best){dye=i;best=d;}});
    let pen=0;while(pen+1<widths.length&&width>(widths[pen]+widths[pen+1])/2)pen++;
    const style=dye*widths.length+pen;paints.set(id,style);return style;
  }
  function add(x,y,u,v,style){
    if(Math.max(x,u)<-1||Math.min(x,u)>W+1||Math.max(y,v)<-1||Math.min(y,v)>H+1)return;
    const dx=u-x,dy=v-y,length=Math.hypot(dx,dy);if(length<.0001)return;
    const parts=Math.ceil(length/1.05),sx=dx/parts,sy=dy/parts,len=length/parts;
    for(let j=0;j<parts;j++){
      const px=x+j*sx,py=y+j*sy;
      const ix=Math.max(0,Math.min(1023,Math.floor((px+sx/2)*1023/W)));
      const iy=Math.max(0,Math.min(1023,Math.floor((py+sy/2)*1023/H)));
      lines.push({x:px,y:py,dx:sx,dy:sy,len,style,key:spread(ix)|(spread(iy)<<1)});total+=len;
    }
  }
  function project(m,x,y,u,v,style){add(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,m.a*u+m.c*v+m.e,m.b*u+m.d*v+m.f,style);}
  c.beginPath=()=>{segments=[];};
  c.moveTo=(x,y)=>{lastX=x;lastY=y;};
  c.lineTo=(x,y)=>{segments.push(lastX,lastY,x,y);lastX=x;lastY=y;};
  c.stroke=path=>{
    const coords=path?path.lines:segments,m=c.getTransform(),style=paint(c.strokeStyle,c.lineWidth*Math.hypot(m.a,m.b),c.globalAlpha);
    for(let i=0;i<coords.length;i+=4)project(m,coords[i],coords[i+1],coords[i+2],coords[i+3],style);
  };
  c.fillRect=(x,y,w,h)=>{if(w>0&&h>0)project(c.getTransform(),x,y+h/2,x+w,y+h/2,paint(c.fillStyle,h,c.globalAlpha));};
  c.tracePlate=({anchors,inks},f)=>{
    const m=c.getTransform(),s=f.s,styles=inks.map(k=>paint(k.color,s*k.pen/820,c.globalAlpha));
    const stride=f.depth===0?1:Math.max(1,Math.floor(anchors.length/Math.max(6,2200*.35**(f.depth-1))));
    for(let j=0;j<anchors.length;j+=stride){
      const {x,y,u,v,ink}=anchors[j];project(m,(x-u)*s,(y-v)*s,(x+u)*s,(y+v)*s,styles[ink]);
    }
  };
  scene.draw(c,1);
  // Extinct automata can leave no contour; their surviving seed marks still have geometry.
  if(!lines.length)for(const p of seeds)add(p.x-.12,p.y,p.x+.12,p.y,paint('#a88287',.12,1));
  lines.sort((a,b)=>a.key-b.key);return {lines,total};
}
function neighborhood({W,H}){
  const cell=4,nx=Math.ceil(W/cell)+3,ny=Math.ceil(H/cell)+3,size=nx*ny;
  const sum=new Float64Array(size*3),field=new Float32Array(size*2);
  const bound=(x,max)=>Math.max(0,Math.min(max,x));
  return {
    add(x,y,dx,dy,w){const k=3*(nx*bound(1+Math.round(y/cell),ny-1)+bound(1+Math.round(x/cell),nx-1));
      sum[k]+=dx*w;sum[k+1]+=dy*w;sum[k+2]+=w;},
    finish(){for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      let u=0,v=0,w=0;for(let j=Math.max(0,y-1);j<=Math.min(ny-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(nx-1,x+1);i++){
        const k=3*(j*nx+i),g=(j===y?2:1)*(i===x?2:1);u+=g*sum[k];v+=g*sum[k+1];w+=g*sum[k+2];}
      if(w){const k=2*(y*nx+x);field[k]=u/w;field[k+1]=v/w;}
    }},
    read(x,y){
      const u=bound(1+x/cell,nx-1.001),v=bound(1+y/cell,ny-1.001),i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j,k=2*(j*nx+i),row=nx*2;
      const at=k=>(1-fy)*((1-fx)*field[k]+fx*field[k+2])+fy*((1-fx)*field[k+row]+fx*field[k+row+2]);
      return [at(k),at(k+1)];
    }
  };
}
function weave(from,to,world,seeds){
  const a=collect(from,world,seeds),b=collect(to,world,seeds),bins=new Map(),pens=widths.length;
  const forward=neighborhood(world),back=neighborhood(world);
  let i=0,j=0,u=0,v=0;
  // Split both inventories at the union of their arc-length boundaries: one stroke
  // can fork into several, but neither end of the transformation loses a contour.
  while(i<a.lines.length&&j<b.lines.length){
    const l=a.lines[i],r=b.lines[j],al=l.len/a.total,bl=r.len/b.total;
    const mass=Math.min((1-u)*al,(1-v)*bl),du=mass/al,dv=mass/bl;
    const x=l.x+(u+du/2)*l.dx,y=l.y+(u+du/2)*l.dy,dx=r.x+(v+dv/2)*r.dx-x,dy=r.y+(v+dv/2)*r.dy-y;
    const sign=l.dx*r.dx+l.dy*r.dy<0?-1:1,ux=l.dx*du/2,uy=l.dy*du/2;
    const id=l.style*256+r.style;
    if(!bins.has(id))bins.set(id,{a:colors[Math.floor(l.style/pens)],b:colors[Math.floor(r.style/pens)],
      w:widths[l.style%pens],end:widths[r.style%pens],data:[]});
    const travel=Math.hypot(dx,dy),pull=Math.min(.025,Math.max(l.len*du,r.len*dv)*.7/(travel||1))*(ux*dx+uy*dy<0?-1:1);
    forward.add(x,y,dx,dy,mass);back.add(x+dx,y+dy,dx,dy,mass);
    bins.get(id).data.push(x,y,dx,dy,ux,uy,sign*r.dx*dv/2,sign*r.dy*dv/2,
      .24+.52*Math.max(0,Math.min(1,.76*x/world.W+.24*y/world.H+.12*Math.sin(y*.12))),.21*Math.sin(y*.092-x*.037),pull);
    u+=du;v+=dv;if(u>1-1e-8){i++;u=0;}if(v>1-1e-8){j++;v=0;}
  }
  // Let neighboring nibs stretch as one surface until the moving seam rethreads them.
  forward.finish();back.finish();
  const groups=[...bins.values()];
  for(const g of groups){
    const old=g.data,data=new Float32Array(old.length/11*19);
    for(let k=0,o=0;k<old.length;k+=11,o+=19){
      for(let n=0;n<11;n++)data[o+n]=old[k+n];
      const x=old[k],y=old[k+1],tx=x+old[k+2],ty=y+old[k+3];
      const f=forward.read(x,y),b=back.read(tx,ty),df=forward.read(x+old[k+4],y+old[k+5]),db=back.read(tx+old[k+6],ty+old[k+7]);
      data.set([f[0],f[1],b[0],b[1],df[0]-f[0],df[1]-f[1],db[0]-b[0],db[1]-b[1]],o+11);
    }g.data=data;
  }
  return {draw(c,t){
    const h=t*t*(3-2*t),inv=1-h,hump=16*t*t*(1-t)*(1-t);
    for(const {a,b,w,end,data} of groups){
      c.strokeStyle=`rgb(${Math.round(a[0]+(b[0]-a[0])*h)},${Math.round(a[1]+(b[1]-a[1])*h)},${Math.round(a[2]+(b[2]-a[2])*h)})`;
      c.lineWidth=w+(end-w)*h;c.beginPath();
      for(let k=0;k<data.length;k+=19){
        const q=Math.max(0,Math.min(1,.5+(t-data[k+8])*4.8)),z=q*q*(3-2*q),s=1-z;
        const dx=data[k+2],dy=data[k+3],bend=hump*data[k+9],pull=4*z*s*data[k+10];
        const fx=data[k+11],fy=data[k+12],bx=data[k+13],by=data[k+14];
        const x=data[k]+s*h*fx+z*(dx-inv*bx)-bend*(s*fy+z*by);
        const y=data[k+1]+s*h*fy+z*(dy-inv*by)+bend*(s*fx+z*bx);
        const vx=s*(data[k+4]+h*data[k+15])+z*(data[k+6]-inv*data[k+17])+pull*dx;
        const vy=s*(data[k+5]+h*data[k+16])+z*(data[k+7]-inv*data[k+18])+pull*dy;
        c.moveTo(x-vx,y-vy);c.lineTo(x+vx,y+vy);
      }
      c.stroke();
    }
  }};
}
export {weave};
