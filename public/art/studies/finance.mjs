import { cos, sin, n, ink, rose, lilac, dim, faint, path, line, text, range } from './drawing.mjs';
import { createScore } from './score.mjs';

function finance(move){
  const series=[u=>52+18*sin(u)+8*cos(3*u+.07),u=>45+14*cos(u+.16)+7*sin(2*u-.05)];
  const val=(i,u,t)=>series[i](u*.76+t),delta=(u,t)=>val(0,u,t)-val(1,u,t);
  const x=u=>145+307*u,y=v=>174-1.8*v,where=.8,zero=182;
  let s=path('M145 48h307m-307 41h307m-307 41h307',faint,.8,'stroke-dasharray="2 4"')+
    path(`M138 ${zero}h320M${n(x(where))} 22v188`,dim,.8);
  const sources=[['QBO',ink,u=>(series[0](u)-50)*.48],
    ['Stripe',rose,u=>7*sin(2*u)+3*cos(5*u+.2)],['Square',lilac,u=>6*cos(u-.1)+4*sin(3*u)]];
  for(const [i,[label,col,signal]] of sources.entries()){
    const base=42+52*i;
    s+=text(14,base-18,label,col,14)+path(`M14 ${base}h80`,faint,.8);
    s+=move('path','d',t=>line(range(36,j=>[14+80*j/35,base-signal(.76*j/35+t)])),'',`fill="none" stroke="${col}" stroke-width="1.5"`);
    s+=path(`M99 ${base}C119 ${base} 116 93 133 93`,dim,.8);
  }
  for(const [i,[label,col]] of [['Actuals',ink],['Budget',lilac]].entries()){
    const keyX=145+107*i,dash=i?'stroke-dasharray="5 3"':'';
    s+=path(`M${keyX} 14h17`,col,1.8,dash)+text(keyX+23,18,label,col,13);
    s+=move('path','d',t=>line(range(81,j=>[x(j/80),y(val(i,j/80,t))])),'',`fill="none" stroke="${col}" stroke-width="2.2" ${dash}`);
    s+=move('circle','cy',t=>n(y(val(i,where,t))),'',`cx="${n(x(where))}" r="3.2" fill="${col}" stroke="#000"`);
  }
  for(const sign of [1,-1]){
    s+=move('path','d',t=>range(21,k=>{
      const u=k/20,d=delta(u,t);
      return d*sign>0?`M${n(x(u)-4)} ${zero}h8v${n(-d*.65)}h-8Z`:'';
    }).join(''),'',`fill="${sign>0?ink:lilac}"`);
  }
  s+=text(14,189,'Δ',rose,17)+move('text','textContent',t=>{const d=Math.round(delta(where,t));return `${d<0?'−':'+'}${Math.abs(d)}`;},'',`x="37" y="189" fill="${ink}" font-family="monospace" font-size="20"`);
  return s;
}

export default createScore(11, finance);
