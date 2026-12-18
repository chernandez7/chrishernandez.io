import tissue from '../../public/art/studies/tissue.mjs';
import finance from '../../public/art/studies/finance.mjs';
import spots from '../../public/art/studies/spots.mjs';
import studio from '../../public/art/studies/studio.mjs';
import loyola from '../../public/art/studies/loyola.mjs';
import arch from '../../public/art/studies/arch.mjs';
import inscription from '../../public/art/studies/inscription.mjs';
import nerv from '../../public/art/studies/nerv.mjs';
import hermes from '../../public/art/studies/hermes.mjs';
import inference from '../../public/art/studies/hermes-inference.mjs';
import printer from '../../public/art/studies/hello-world.mjs';
import clusters from '../../public/art/studies/map-clustering.mjs';
import dateLine from '../../public/art/studies/map-clustering-revisited.mjs';

const scores = {
  tissue, finance, spots, studio, loyola, arch, inscription, nerv, hermes,
  'hermes-inference': inference,
  'hello-world': printer,
  'map-clustering': clusters,
  'map-clustering-revisited': dateLine,
};

export const keys = Object.freeze(Object.keys(scores));

/**
 * @param {string} key
 * @returns {{ seconds: number, markup: string, pens: Array<[string, (phase: number) => string | number]> }}
 */
export function score(key) {
  if (!Object.hasOwn(scores, key)) throw new Error(`Unknown art plate: ${key}`);
  return scores[key]();
}

export function plateMarkup(key, namespace) {
  if (typeof namespace !== 'string' || !/^[A-Za-z][\w-]*$/.test(namespace)) throw new Error('Invalid plate namespace');
  // SVG masks, fragment links and clip paths resolve throughout the document,
  // not just inside the figure. Prefix both declarations and their references.
  return score(key).markup.replace(/(id="|href="#|url\(#)(pr-[\w-]+)/g, `$1${namespace}-$2`);
}
