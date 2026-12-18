import { cos, sin, n, ink, rose, lilac, dim, path, line, dot, text, range, trans, rand, rounded } from './drawing.mjs';
import { createScore } from './score.mjs';

function tissue(move){
  // Clip each cell against its neighbours, then map the sheet into folded tissue coordinates.
  const sites=range(140,i=>{
    const a=i%20,b=Math.floor(i/20);
    return [(a+.16+.68*rand(a,b,1))*14,(b+.16+.68*rand(a,b,2))*12];
  });
  const fold=(x,y)=>[x,60+y+13*sin(x/184)+8*cos(x/116+y/340)+4*sin(x/80-y/127)];
  const nuclei=[];
  let tissue='';
  for(const [i,[x,y]] of sites.entries()){
    let poly=[[0,0],[280,0],[280,84],[0,84]];
    for(const [j,[qx,qy]] of sites.entries()){
      if(i===j||Math.hypot(qx-x,qy-y)>45)continue;
      const side=([a,b])=>(a-(x+qx)/2)*(qx-x)+(b-(y+qy)/2)*(qy-y);
      const next=[];
      for(let k=0;k<poly.length;k++){
        const a=poly[k],b=poly[(k+1)%poly.length],u=side(a),v=side(b);
        if(u<=0)next.push(a);
        if((u<0)!==(v<0))next.push([a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)]);
      }poly=next;
    }
    const [cx,cy]=fold(x,y),shade=rand(i,0,3),tone=y<27?lilac:rose;
    const pts=poly.map(([a,b])=>fold(x+(a-x)*.94,y+(b-y)*.94));
    nuclei.push([cx,cy]);
    const wall=`stroke="${tone}" stroke-opacity=".68" stroke-width=".7" fill="${tone}" fill-opacity="${n(.1+.25*shade)}"`;
    tissue+=`<path d="${rounded(pts)}" ${wall}/>`;
    const nucleus=`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(1.7+shade)}" ry="${n(1+shade*.7)}" transform="rotate(${n(75*sin(x/168+y/90))} ${n(cx)} ${n(cy)})" fill="${tone}"/>`+(shade>.43?dot(cx+2,cy-2,.58,'#ecd7db'):'');
    tissue+=nucleus;
  }
  for(let i=0;i<14;i++){
    const fiber=range(71,j=>{const x=j*4,[,y]=fold(x,86+i*1.7);return [x,y+3*sin(x/80+i/8)];});
    tissue+=path(line(fiber),i%3?rose:lilac,.55,`opacity="${n(.36+.24*cos(i/12))}"`);
  }
  const spot=t=>{const x=137+71*sin(t);return [x,fold(x,31+15*cos(t))[1]];};
  const radius=67/3.5;
  const section='<use href="#pr-section"/>';
  return `<defs><g id="pr-section">${tissue}</g><clipPath id="pr-cut"><rect x="14" y="21" width="270" height="167"/></clipPath><clipPath id="pr-lens"><circle cx="382" cy="106" r="67"/></clipPath></defs>`+
    `<g clip-path="url(#pr-cut)"><g transform="translate(14 0)">${section}${
      move('g','transform',t=>trans(...spot(t)),`<circle r="${radius}" fill="none" stroke="#f6dec2" stroke-width="1.25"/>${path('M-25 0h8m34 0h8M0-25v8m0 34v8',ink,1)}`)}</g></g>`+
    `<g clip-path="url(#pr-lens)"><g transform="translate(382 106) scale(3.5)">${move('g','transform',t=>{const [x,y]=spot(t);return trans(-x,-y);},section)}</g></g>`+
    `<circle cx="382" cy="106" r="69.5" stroke="${ink}" fill="none"/>`+
    path('M17 183v5h66m221-82h9m138 0h11m-80-81v10m0 142v10',dim)+
    text(16,214,'Slide overview')+text(276,214,'3.5× / nuclei:',rose,13)+
    move('text','textContent',t=>{const [x,y]=spot(t);return nuclei.filter(([a,b])=>(x-a)**2+(y-b)**2<=radius**2).length;},'',`x="403" y="214" fill="${ink}" font-family="monospace" font-size="15"`);
}

export default createScore(14, tissue);
