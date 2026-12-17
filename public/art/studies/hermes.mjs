import { cos, sin, n, ink, rose, lilac, dim, faint, path, line, dot, text, range } from './drawing.mjs';
import { createScore } from './score.mjs';

function mercurialDial(move){
  const brass='#a68b66',black='#1c171c';
  const ring=(r,color,width=1,fill='none')=>`<circle r="${r}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const polar=(r,t)=>[r*cos(t),r*sin(t)];
  const rim=ring(98,brass,1.3,black)+ring(95,faint)+ring(83,brass)+
    path(range(96,i=>line([polar(i%8===0?85:i%2===0?89:92,i/96),polar(95,i/96)])).join(''),brass,.85);

  // Project the visible half of each meridian and parallel onto a tilted equator.
  const globe=(lat,lon)=>[82*cos(lat)*sin(lon),82*(-sin(lat)*cos(.032)+cos(lat)*cos(lon)*sin(.032))];
  const arc=f=>line(range(33,i=>f(i/32)));
  const sky=path(range(29,i=>arc(u=>globe((i+.5)/120,-.245+u*.104))).join(''),dim,.55)+
    path(range(15,i=>arc(u=>globe(u/4,(i-7)/28))).join(''),brass,.75)+
    path(range(8,i=>arc(u=>globe((i+1)/36,(u-.5)/2))).join(''),dim,.8)+
    path(arc(u=>globe(0,(u-.5)/2)),ink,1.1)+
    [[-52,-28],[-32,-53],[5,-64],[39,-50],[64,-23]].map(([x,y])=>path(`M${x-2.5} ${y}h5m-2.5-2.5v5`,ink)).join('');

  const routes=[
    [[78,8],[65,8],[59,14],[45,14]], [[74,25],[60,25],[54,19],[42,19]],
    [[65,44],[56,44],[43,31],[34,31]], [[45,63],[45,51],[30,36],[26,36]],
    [[25,73],[25,57],[16,48],[16,42]], [[8,79],[8,59],[5,56],[5,46]]
  ];
  const copper=[-1,1].map(side=>routes.map((route,i)=>{
    const points=route.map(([x,y])=>[side*x,y]),d=line(points);
    const pads=[points[0],points.at(-1)].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="${black}" stroke="${brass}"/>`).join('');
    const signal=i===(side<0?2:4)?move('path','stroke-dashoffset',t=>n(-2*t+(side<0?-.3:.7)),'',
      `d="${d}" pathLength="1" stroke-dasharray=".16 1.84" fill="none" stroke="${rose}" stroke-width="2.4"`):'';
    return path(d,brass,1.2)+signal+pads;
  }).join('')).join('');

  const mercury=ring(39,brass,1.2,black)+ring(35,faint)+
    `<path d="M-14-28Q-11-15 0-15T14-28Q14-13 0-13T-14-28Z" fill="${ink}"/>`+
    ring(13,ink,2.5)+path('M0 13v17m-9-9H9',ink,2.5);
  const legends=text(-208,16,'retrieval',lilac,15)+path('M-207 23h78l21 21h43',dim)+
    `<text x="136" y="-55" fill="${ink}" font-family="Georgia,serif" font-size="22" font-style="italic">Gnosis</text>`+
    path('M42-13l36-34h120',brass,.8)+dot(42,-13,1.7,ink);
  return `<g transform="translate(240 115)">${rim}${sky}${copper}${mercury}${legends}</g>`;
}

export default createScore(12, mercurialDial);
