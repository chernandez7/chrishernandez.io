import { cos, sin, n, dim, faint, ink, lilac, line, path, range } from './drawing.mjs';
import { createScore } from './score.mjs';

function inscription(move) {
  const radius = 92, base = radius / 2, corner = base * Math.sqrt(3);
  // The square rests on the base; its upper corners meet the two 60-degree sides.
  const half = (radius + base) / (2 + Math.sqrt(3));
  const polar = (r, t) => [r * cos(t), r * sin(t)];
  const ticks = range(72, i => {
    const length = i % 6 === 0 ? 8 : i % 3 === 0 ? 5 : 2.5;
    return line([polar(97, i / 72), polar(97 + length, i / 72)]);
  }).join('');
  const register = path('M-196 0h91m210 0h91M-170 -3v6m340 -6v6', dim) +
    path('M-90 0H90M0 -90V90', faint, .8, 'stroke-dasharray="2 5"') +
    path(ticks, dim) + `<circle r="${radius}" stroke="#aa8a60"/>`;

  const figure = path(line([[0, -radius], [corner, base], [-corner, base]], true), ink, 1.65) +
    path(line([[-half, base], [-half, base - 2*half], [half, base - 2*half], [half, base]]), lilac, 1.35) +
    `<circle cy="${n(base - half)}" r="${n(half)}" stroke="${ink}" stroke-width="1.25"/>` +
    path('M0 -96v-9', ink, 2);

  return `<g transform="translate(240 115)" fill="none">${register}` +
    move('g', 'transform', t => `rotate(${n(360*t)})`, figure) + '</g>';
}

export default createScore(64, inscription);
