import { sin, ink, rose, lilac, dim, faint, path, line, dot, text, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function dateLine(move){
  const cx=126,cy=114,r=76,left=267,right=447,latY=94,parallel=Math.sqrt(r*r-(latY-cy)**2);
  const offset=t=>65*sin(t+.09),lon=t=>((360+offset(t))%360)-180;
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}"/>`;
  for(const w of [24,51,68])s+=`<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${r}" fill="none" stroke="${faint}"/>`;
  for(const h of [-45,-20,0,25,47]){
    const dx=Math.sqrt(r*r-h*h);
    s+=path(line([[cx-dx,cy+h],[cx+dx,cy+h]]),h===-20?dim:faint,.8);
  }
  s+=path(`M${cx} ${cy-r}v${2*r}`,lilac,1.5,'stroke-dasharray="3 3"')+
    path(`M${left} 106v14m0-7h${right-left}m0-7v14`,dim)+
    text(left-10,139,'−180°',ink,12)+text(right-24,139,'180°',ink,12);
  const pointer=dot(0,0,4,rose);
  return s+move('g','transform',t=>trans(cx+parallel*sin(offset(t)/360),latY),pointer)+
    move('g','transform',t=>trans(left+(lon(t)+180)/360*(right-left),113),pointer);
}

export default createScore(13, dateLine);
