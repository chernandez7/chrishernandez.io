import { cos, sin, n, ink, rose, dim, faint, path, line, text, range } from './drawing.mjs';
import { createScore } from './score.mjs';

function consoleDial(move){
  const cx=240,cy=110;
  let s=path('M21 45V28h19m400 0h19v17M21 167v17h19m400 0h19v-17',faint);
  for(const [i,[label,x,y,d]] of [
    ['BUILD',30,64,'M30 74h56q11 0 20 9t20 9h34'],
    ['NETWORK',30,147,'M30 157h47l16-15h36q10 0 18-9l14-10'],
    ['STORAGE',385,64,'M450 74h-56q-11 0-20 9t-20 9h-34'],
    ['MEDIA',385,147,'M450 157h-47l-16-15h-36q-10 0-18-9l-14-10']
  ].entries()){
    s+=text(x,y,label,ink,13)+path(d,dim,1.1)+
      move('path','stroke-dashoffset',t=>n(-100*((t+i/4)%1)),'',
        `d="${d}" fill="none" stroke="${i%2?rose:ink}" stroke-width="2" pathLength="100" stroke-dasharray="5 95"`);
  }
  const ring=(r,col)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}"/>`;
  s+=ring(83,dim)+ring(73,ink)+range(60,i=>{
    const r=i%5?79:76;
    return path(line([[cx+r*sin(i/60),cy-r*cos(i/60)],[cx+82*sin(i/60),cy-82*cos(i/60)]]),i%5?dim:ink,.8);
  }).join('');
  s+=move('circle','r',t=>n(65+2*cos(t)),'',`cx="${cx}" cy="${cy}" fill="none" stroke="${faint}"`);
  const nodes=[[240,52],[263,68],[217,68],[263,96],[217,96],[240,110],[263,136],[217,136],[240,150],[240,169]];
  for(const [a,b] of [[0,1],[0,2],[0,5],[1,2],[1,3],[1,5],[2,4],[2,5],[3,4],[3,5],[3,6],[4,5],[4,7],[5,6],[5,7],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[8,9]]){
    s+=path(line([nodes[a],nodes[b]]),a===5||b===5?ink:dim);
  }
  for(const [x,y] of nodes)s+=`<circle cx="${x}" cy="${y}" r="3.8" fill="#21191e" stroke="${rose}"/>`;
  return s+move('circle','r',t=>n(5.5+1.5*cos(t)),'',`cx="${cx}" cy="${cy}" fill="none" stroke="${ink}"`)+
    path('M139 209h35m132 0h35',dim)+text(186,213,'NERV / LOCAL',ink,15);
}

export default createScore(11, consoleDial);
