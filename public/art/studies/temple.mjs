import { tau, cos, sin, n, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';
import * as plate from '../field/vigil-plates.mjs';

function temple(move){
  const ratio=20,cx=-.7,cy=-29;
  // Scaling about this fixed point puts the centre of each smaller print in its parent's pupil.
  const fx=cx/(1-1/ratio),fy=cy/(1-1/ratio);
  const pupil=`<ellipse cx="${cx}" cy="${cy}" rx="4.8" ry="3.6"`;
  const engraved=plate.engraving('vigil');
  const defs=`<defs><mask id="pr-temple-pupil" maskUnits="userSpaceOnUse" x="-76" y="-52" width="152" height="104"><rect x="-76" y="-52" width="152" height="104" fill="white"/>${pupil} fill="black"/></mask><g id="pr-temple-print"><g mask="url(#pr-temple-pupil)">${engraved}</g>${pupil} fill="none" stroke="${plate.inks[3]}" stroke-width=".34"/></g></defs>`;
  const zoom=t=>t-.45*sin(t)/tau;
  const ease=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
  const tunnel=range(3,depth=>{
    const level=t=>zoom(t)-depth;
    const layer=move('use','opacity',t=>n(ease((level(t)+1.7)/.6)*ease((1-level(t))/.48)),'','href="#pr-temple-print"');
    return move('g','transform',t=>{
      const s=ratio**level(t);
      return `matrix(${s.toFixed(5)} 0 0 ${s.toFixed(5)} ${n(fx*(1-s))} ${n(fy*(1-s))})`;
    },layer);
  }).join('');
  return defs+`<g transform="translate(240 113) scale(2.22)">${move('g','transform',t=>trans(0,7*(1-cos(t))),tunnel)}</g>`;
}

export default createScore(13, temple);
