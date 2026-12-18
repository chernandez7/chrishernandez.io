import { n, ink, rose, lilac, dim, path, dot, text, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function localInference(move){
  const bays=range(3,i=>`<g transform="${trans(0,16*i)}">`+path('M49 85h57v11H49zM55 90h24',dim)+dot(99,90,1.7,ink)+'</g>').join('');
  const nas=path('M39 76l12-10h68v77l-11 10H39ZM39 76h69v77m0-77 11-10M46 158h13m33 0h13',ink,1.4)+bays;
  const fan=x=>`<g transform="${trans(x,110)}"><circle r="16" stroke="${ink}" fill="none"/>`+
    range(7,i=>`<g transform="rotate(${n(i*360/7)})">${path('M2-4Q5-15 12-10q-1 6-7 9',dim,.9)}</g>`).join('')+dot(0,0,3,lilac)+'</g>';
  const gpu=path('M340 85h105v53H340ZM334 78h6v65h-6m16-4v7h54v-7m8 0v7h16v-7',ink,1.4)+
    range(14,i=>path(`M${353+3.6*i} 140v4`,dim,.8)).join('')+fan(368)+fan(414);
  const tracks=path('M120 97h219m-219 29h219',dim,1,'stroke-dasharray="2 4"')+
    path('m230 92 6 5-6 5m5 19-6 5 6 5',ink,1.3);
  function packet(start,end,x0,x1,y,color){
    const progress=t=>Math.max(0,Math.min(1,(t-start)/(end-start)));
    return move('g','opacity',t=>n(Math.sin(Math.PI*progress(t))),
      move('g','transform',t=>trans(x0+(x1-x0)*progress(t),y),`<rect x="-4" y="-2" width="8" height="4" fill="${color}"/>`));
  }
  return nas+gpu+tracks+text(41,49,'NAS',ink,17)+text(339,49,'Inference PC',ink,16)+
    text(41,182,'Hermes',lilac,14)+text(339,182,'Ollama',lilac,14)+
    text(204,83,'prompt',ink,13)+text(204,150,'tokens',rose,13)+
    packet(0,.38,120,339,97,ink)+range(3,i=>packet(.43+.09*i,.8+.09*i,339,120,126,rose)).join('');
}

export default createScore(8, localInference);
