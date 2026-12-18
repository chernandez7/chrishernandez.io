import { ink, rose, lilac, dim, faint, path, text, range } from './drawing.mjs';
import { createScore } from './score.mjs';

function loyola(move){
  const N=12,size=12,left=22,top=41,states=[];
  let board=new Set([1,N+2,2*N,2*N+1,2*N+2]);
  const index=(x,y)=>(x+N)%N+N*((y+N)%N);
  for(let g=0;g<4*N;g++){
    states.push(board);const next=new Set();
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      let count=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(i||j)count+=Number(board.has(index(x+i,y+j)));
      const k=index(x,y);if(count===3||count===2&&board.has(k))next.add(k);
    }board=next;
  }
  let s=text(18,25,'Conway’s Life')+text(221,25,'MPI / 3 ranks');
  for(let i=0;i<=N;i++)s+=path(`M${left+i*size} ${top}v144M${left} ${top+i*size}h144`,faint,.75);
  for(const [rank,color] of [ink,lilac,rose].entries()){
    const y=top+rank*48,part=states.map(board=>[...board].filter(k=>Math.floor(k/48)===rank));
    const groups=part.map(cells=>cells.map(k=>`M${left+(k%N)*size+2} ${top+Math.floor(k/N)*size+2}h8v8h-8Z`).join(''));
    const step=t=>Math.floor(t*states.length)%states.length;
    s+=`<rect x="${left}" y="${y}" width="144" height="48" stroke="${color}" fill="${color}" fill-opacity=".06" stroke-opacity=".55"/>`+
      move('path','d',t=>groups[step(t)],'',`fill="${color}"`)+path(`M170 ${y+24}h31`,color,.7)+text(219,y+28,`Rank ${rank}`,color,13);
    for(let i=0;i<5;i++)s+=`<rect x="${297+i*16}" y="${y+15}" width="10" height="13" fill="none" stroke="${dim}"/>`;
    s+=move('path','d',t=>range(part[step(t)].length,i=>`M${297+i*16} ${y+15}h10v13h-10Z`).join(''),'',`fill="${color}"`);
  }
  return s+text(18,213,'12 × 12 grid',ink,13)+text(219,213,'Live cells per rank',ink,13);
}

export default createScore(19.2, loyola);
