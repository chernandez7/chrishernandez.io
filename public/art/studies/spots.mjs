import { cos, n, ink, rose, lilac, dim, faint, path, dot, text, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function spots(move){
  const map=path('M11 70l135-31m-135 68 135-31m-135 67 135-31m-135 65 135-31M25 42l30 138M64 39l30 142m10-142 30 134',dim,1.4)+
    path('M13 154q41-41 54-41t33-24l48-13',lilac,1.5);
  const pin=(x,y,c)=>`<g transform="${trans(x,y)}"><path d="M0 0C-2-4-7-8-7-13a7 7 0 1 1 14 0c0 5-5 9-7 13Z" fill="#171119" stroke="${c}"/>${dot(0,-12,2,c)}</g>`;
  const clip='pr-map';
  let s=`<defs><clipPath id="${clip}"><rect x="12" y="38" width="134" height="143"/></clipPath></defs>`+
    text(12,26,'Spot')+`<g clip-path="url(#${clip})">${map}${pin(42,82,dim)}${pin(123,135,dim)}${pin(80,115,ink)}${
      move('g','opacity',t=>n(.48*(1-cos(t))/2),move('circle','r',t=>n(12+35*(t%1)),'',`cx="80" cy="103" stroke="${ink}" fill="none"`))}</g>`+
    text(171,26,'Clip')+path('M166 46h140v126H166z',dim)+path('M171 85q63 119 130 0',lilac,1.8);
  for(let i=0;i<9;i++)s+=path(`M${171+15*i} 51h6m-6 115h6`,dim,2.4);
  const board=path('M-14-2q3 4 7 4h15q4 0 6-4',ink,2.4)+dot(-7,5,1.8,rose)+dot(8,5,1.8,rose);
  s+=move('g','transform',t=>{const u=(1-cos(t))/2,q=.10+.80*u;return `${trans(171+126*q+4*q*q,85+238*q*(1-q)-6)} rotate(${n(Math.atan2(238*(1-2*q),126+8*q)*180/Math.PI)})`;},board);
  s+=text(327,26,'Owner')+path('M322 60h142m-142 50h142m-142 47h142',faint);
  for(let i=0;i<2;i++){
    const col=i?lilac:ink,z=t=>cos(t)*(i?-1:1);
    s+=`<g transform="translate(0 ${87+46*i})">${path('M347-9h27V9h-27z',dim)}<path d="m357-5 8 5-8 5z" fill="${col}"/>${text(383,5,i?'B':'A',col,14)}${
      move('text','textContent',t=>`${Math.round(85+9*z(t))}`,'',`x="433" y="5" fill="${col}" font-size="14" font-family="monospace"`)}</g>`;
  }
  s+=move('g','transform',t=>trans(331,110-23*Math.tanh(8*cos(t))),path('m-6-3 3 2 3-6 3 6 3-2-2 7h-8z',ink,1.4));
  return `<g transform="translate(0 13)">${s}</g>`;
}

export default createScore(9, spots);
