import { cos, sin, n, ink, rose, lilac, dim, faint, path, line, dot, text, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function studio(move){
  const vertices=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,1.65,0]];
  const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[2,8],[3,8],[6,8],[7,8]];
  function project(i,t,view){
    const [x,y,z]=vertices[i],a=t+(view?.12:0),xx=x*cos(a)+z*sin(a),zz=-x*sin(a)+z*cos(a);
    if(view)return [350+30*xx,112-25*y+12*zz];
    const depth=1/(4.8+.55*zz);return [112+183*xx*depth,112-(169*y+23*zz)*depth];
  }
  let s=text(16,27,'Camera')+text(263,27,'3D');
  s+=path('M18 72V49h23m137 0h24v23m0 74v25h-24m-137 0H18v-24',dim,1.2);
  for(let k=-2;k<3;k++){
    s+=path(line([[350+k*18-50,151+k*5+13],[350+k*18+50,151+k*5-13]]),faint)+path(line([[350-k*18-50,151+k*5-13],[350-k*18+50,151+k*5+13]]),faint);
  }
  s+=path('M211 110h37m-7-5 7 5-7 5',ink);
  const tracked=1;
  for(let view=0;view<2;view++){
    s+=move('path','d',t=>edges.map(([a,b])=>line([project(a,t,view),project(b,t,view)])).join(''),'',`fill="none" stroke="${view?lilac:dim}" stroke-width="1.4"`);
    s+=move('path','d',t=>[8,1,4,6].map(i=>{const [x,y]=project(i,t,view);return view?`M${n(x-3)} ${n(y)}h6m-3-3v6`:`M${n(x-3.5)} ${n(y-3.5)}h7v7h-7z`;}).join(''),'',`fill="none" stroke="${ink}" stroke-width="1.4"`);
    s+=move('path','d',t=>line(range(18,j=>project(tracked,t-(17-j)/125,view))),'',`fill="none" stroke="${rose}" stroke-width="1"`);
    s+=move('g','transform',t=>trans(...project(tracked,t,view)),dot(0,0,2.2,rose));
  }
  for(const [axis,[name,baseline,origin,scale,col]] of [['x',187,112,.14,ink],['y',210,149,.52,lilac]].entries()){
    const traceY=t=>baseline-(project(tracked,t,0)[axis]-origin)*scale;
    s+=text(18,baseline+4,name,col,12)+path(`M37 ${baseline}h389`,faint,.8)+
      move('path','d',t=>line(range(65,j=>[37+389*j/64,traceY(t-(64-j)/96)])),'',`fill="none" stroke="${col}" stroke-width="1.4"`);
    s+=move('circle','cy',t=>n(traceY(t)),'',`cx="426" r="2.4" fill="${col}"`);
  }
  return s;
}

export default createScore(12, studio);
