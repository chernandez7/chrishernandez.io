import { n, ink, lilac, dim, faint, path, dot, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function printer(move){
  // Each number is one column of seven print-head pins, low bit at the top.
  const type={H:[127,8,8,8,127],E:[127,73,73,73,65],L:[127,64,64,64,64],O:[62,65,65,65,62],
    ',':[0,64,48], ' ':[0,0,0],W:[63,64,56,64,63],R:[127,9,25,41,70],D:[127,65,65,34,28],'!':[95]};
  const pins=Array.from('HELLO, WORLD!').flatMap(ch=>[...type[ch],0]);
  const left=240-pins.length*2, x=i=>left+4*i;
  const marks=pins.map((bits,i)=>range(7,j=>bits&(1<<j)?`M${x(i)} ${92+4*j}h2.8v2.8h-2.8Z`:'').join(''));
  const feed=t=>Math.max(0,Math.min(1,(t-.08)/.16));
  const count=t=>t<.24?pins.length:Math.min(pins.length,Math.floor((t-.24)/.61*pins.length));
  const holes=range(8,i=>dot(53,58+i*12,2,dim)+dot(427,58+i*12,2,dim)).join('');
  const paper=`<path d="M43 48h394v108H43z" fill="#211b21" stroke="${dim}"/>${holes}`+
    path('M63 48v108m354-108v108',faint,1,'stroke-dasharray="2 3"');
  const lettering=move('path','d',t=>marks.slice(0,count(t)).join(''),'',`fill="${ink}"`);
  const print=move('g','opacity',t=>n(t<.24?1-feed(t):1),
    move('g','transform',t=>trans(0,t<.24?-21*feed(t):0),lettering));
  const head=move('g','transform',t=>trans(x(t<.24?pins.length*(1-feed(t)):count(t)),0),
    `<path d="M0 123l8 13v13H-8v-13Z" fill="#302833" stroke="${lilac}"/>`+path('M-4 139h8m-8 4h8',dim,.8));
  return paper+print+path('M32 137h416m-416 7h416M32 151l12 15h392l12-15',dim)+head;
}

export default createScore(8, printer);
