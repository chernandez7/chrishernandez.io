const tau=Math.PI*2,cos=t=>Math.cos(tau*t),sin=t=>Math.sin(tau*t),n=v=>+v.toFixed(2);
const ink='#dec5a0',rose='#e4abbb',lilac='#c3a9d8',dim='#766778',faint='#453a4a';
const path=(d,stroke,width=1,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const line=(points,close=false)=>points.map(([x,y],i)=>`${i?'L':'M'}${n(x)} ${n(y)}`).join('')+(close?'Z':'');
const dot=(x,y,r,color)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}"/>`;
const text=(x,y,s,color=ink,size=14)=>`<text x="${x}" y="${y}" fill="${color}" font-family="ui-monospace,monospace" font-size="${size}">${s}</text>`;
const range=(count,f)=>Array.from({length:count},(_,i)=>f(i));
const trans=(x,y)=>`translate(${n(x)} ${n(y)})`;
const rand=(x,y,k)=>{const a=Math.sin(x*52.71+y*91.47+k*19.31)*43758.5453;return a-Math.floor(a);};
const rounded=pts=>{
  const mid=(a,b)=>`${n((a[0]+b[0])/2)} ${n((a[1]+b[1])/2)}`;
  return `M${mid(pts.at(-1),pts[0])}`+pts.map((p,i)=>`Q${n(p[0])} ${n(p[1])} ${mid(p,pts[(i+1)%pts.length])}`).join('')+'Z';
};

export { tau, cos, sin, n, ink, rose, lilac, dim, faint, path, line, dot, text, range, trans, rand, rounded };
