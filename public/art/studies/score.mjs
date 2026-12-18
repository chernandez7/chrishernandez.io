// The static print and the moving pens are two readings of the same score.
export function createScore(seconds, build) {
  let score;
  return () => {
    if (score) return score;
    const pens = [];
    function move(tag, attr, fn, inside = '', attrs = '') {
      const i = pens.push([attr, fn]) - 1, v = fn(0);
      return `<${tag} data-pen="${i}" ${attrs}${attr === 'textContent' ? '' : ` ${attr}="${v}"`}>${attr === 'textContent' ? v : inside}</${tag}>`;
    }
    score = { seconds, markup: build(move), pens };
    return score;
  };
}
