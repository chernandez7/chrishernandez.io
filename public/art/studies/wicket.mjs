import { cos, sin, n, ink, dim, faint, path, line, dot, range, trans, rand } from './drawing.mjs';
import { createScore } from './score.mjs';

function wicket(move){
  const brass='#ad8960',oak='#21191d',iron='#161217';
  const ramp=x=>.5-.5*cos(Math.min(1,Math.max(0,x))/2);
  // Print the open wicket at phase zero; the cycle closes it, knocks, then reveals the eye again.
  const opening=t=>1-ramp((t-.085)/.09)+ramp((t-.68)/.115);
  const lift=t=>[.27,.395,.52].reduce((sum,start)=>{
    const u=(t-start)/.085;
    return sum+(u>0&&u<1?sin(u/2)**2:0);
  },0);
  const grain=range(45,i=>{
    const x=110+i*5.9,y=10+rand(i,0,1)*32,dx=2+8*rand(i,0,2);
    return path(`M${n(x)} ${n(y)}q${n(dx)} 48 0 84t1 101`,i%5?faint:dim,.7);
  }).join('');
  const openingRect='<rect x="174" y="52" width="132" height="51"/>';
  const lid='M191 80Q232 43 282 75Q242 110 191 80Z';
  const iris=dot(238,78,13,brass)+range(19,i=>path(line([[238+7*cos(i/19),78+7*sin(i/19)],[238+12*cos(i/19),78+12*sin(i/19)]]),oak,.9)).join('')+
    dot(238,78,6.6,iron)+dot(234.5,73.5,2.1,ink);
  const shutter='<rect x="172" y="50" width="136" height="56" fill="#292026"/>'+
    path('M177 52v51m4-51v51M173 99h137',brass)+path('M226 81l7-12m3 13 7-14m2 13 7-12',dim,1.4);
  const hoop='M-11 0C-12 8-24 13-25 28C-27 56 26 56 25 28C24 13 12 8 11 0';
  return `<defs><clipPath id="pr-wicket-slot">${openingRect}</clipPath><clipPath id="pr-wicket-lid"><path d="${lid}"/></clipPath>
    <radialGradient id="pr-wicket-light"><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
    <mask id="pr-wicket-edge"><rect x="82" y="-25" width="316" height="277" fill="url(#pr-wicket-light)"/></mask></defs>`+
    `<g mask="url(#pr-wicket-edge)"><rect x="89" width="302" height="230" fill="${oak}"/><g opacity=".65">${grain}</g>${
      path('M120 0v230m49-230v230m66-230v230m56-230v230m57-230v230',iron,3)}</g>`+
    `<path d="M160 43l9-8h142l9 8v66l-9 10H169l-9-10Z" fill="${iron}" stroke="${brass}" stroke-width="1.4"/>`+
    path('M165 47l8-7h134l8 7m-151 60 8 7h135l8-7',dim)+
    `<g fill="#0b090d" stroke="${dim}">${openingRect}</g>`+
    `<g clip-path="url(#pr-wicket-slot)"><path d="${lid}" fill="#9d827d" stroke="${ink}" stroke-width="1.8"/>
    <g clip-path="url(#pr-wicket-lid)">${move('g','transform',t=>trans(7*sin(t),0),iris)}</g>${
      path('M187 75Q229 36 284 71M202 90q32 20 69-2',brass,1.1)}${move('g','transform',t=>trans(136*opening(t),0),shutter)}</g>`+
    [[168,46],[312,46],[168,108],[312,108]].map(([x,y])=>dot(x,y,2.4,brass)+path(`M${x-1} ${y+1}l2-2`,iron,.8)).join('')+
    `<path d="M240 127l11 12-5 24-6 10-6-10-5-24Z" fill="${iron}" stroke="${brass}"/>`+
    dot(240,185,5,dim)+`<g transform="translate(240 145)">${
      move('g','transform',t=>`scale(1 ${n(1-.7*lift(t))})`,path(hoop,iron,9)+path(hoop,brass,5)+path('M-21 22q-9 22 17 26',ink,1.4))}</g>`+
    `<rect x="226" y="140" width="28" height="7" rx="3" fill="${brass}" stroke="${oak}"/>`+path('M229 142h22',ink,.8);
}

export default createScore(9, wicket);
