import { cos, sin, n, ink, rose, lilac, dim, faint, path, dot, text, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function clusters(move){
  let s=range(6,i=>path(`M30 ${61+i*24}l408-37`,faint,.8)).join('')+
    range(14,i=>path(`M${30+i*29} 32l22 158`,faint,.8)).join('')+
    path('M17 151Q88 83 152 119T279 107 457 56',dim,1.8)+dot(51,157,3,ink)+dot(414,125,3,lilac);
  for(const [x,y,count,col] of [[103,112,5,ink],[244,133,8,lilac],[371,85,4,rose]]){
    const spread=t=>(1-cos(t))/2;
    const pins=range(count,j=>{const a=j/count,r=22+8*sin(3*a+.1);return dot(r*cos(a),r*sin(a),3,col);}).join('');
    const badge=`<circle r="13" fill="#201921" stroke="${col}"/><text y="4" text-anchor="middle" fill="${col}" font-size="12" font-family="monospace">${count}</text>`;
    s+=`<g transform="${trans(x,y)}">${move('g','transform',t=>`scale(${n(.15+1.4*spread(t))})`,pins)}${
      move('g','opacity',t=>n(Math.max(0,1-2*spread(t))),badge)}</g>`;
  }
  return s;
}

export default createScore(11, clusters);
