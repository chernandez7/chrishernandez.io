import { cos, sin, n, dim, faint, ink, lilac, line, path, range, trans } from './drawing.mjs';
import { createScore } from './score.mjs';

function arch(move) {
  const outer = 163, inner = 136, count = 11, crown = 5;
  const joint = (radius, i) => {
    const turn = -5 / 12 + i / (3 * count);
    return [n(radius * cos(turn)), n(radius * sin(turn))];
  };
  const stone = i => `M${joint(outer, i)}A${outer} ${outer} 0 0 1 ${joint(outer, i + 1)}` +
    `L${joint(inner, i + 1)}A${inner} ${inner} 0 0 0 ${joint(inner, i)}Z`;

  const guides = path(range(count + 1, i => line([[0, 0], joint(inner, i)])).join(''), faint, .8, 'stroke-dasharray="2 5"') +
    path('M-174 -68H174M0 -187V6', dim, .8, 'stroke-dasharray="5 4 1 4"') +
    path('M-5 0H5m-5 -5V5', lilac);

  const [outside, top] = joint(outer, 0), [inside, spring] = joint(inner, 0);
  const pier = path(line([[outside, top], [inside, spring], [inside, -25], [outside, -25]], true), ink, 1.25) +
    path(`M${outside} -46H${inside}M${outside - 10} -25H${inside + 8}`, dim);
  const span = -inside;
  const measure = path(`M${-span} -21V-5M${span} -21V-5M${-span} -12H${span}`, dim, .85) +
    path(`M${-span - 3} -9l6 -6m${2*span - 6} 6l6 -6`, lilac);
  const blocks = path(range(count, i => i === crown ? '' : stone(i)).join(''), ink, 1.35);
  const key = move('g', 'transform', t => trans(0, -11 * (1 + cos(t))),
    `<path d="${stone(crown)}" fill="#30251b" stroke="#e4b46a" stroke-width="1.6"/>`);

  return `<g transform="translate(240 205)">${guides}${pier}<g transform="scale(-1 1)">${pier}</g>${measure}${blocks}${key}</g>`;
}

export default createScore(14, arch);
