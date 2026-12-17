const inks = [
  ["#513844", 1.55], ["#745064", 1.10], ["#924f59", 1.36],
  ["#896344", 1.03], ["#af8051", 1.32], ["#c59b72", 1.02],
  ["#d9aa67", 1.78], ["#ca9cb2", 1.35], ["#ecd0a0", 1.25],
  ["#f1dfbf", 1.95]
].map(([color, pen]) => ({
  color, pen, rgb: [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
}));
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const at = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const local = (p, angle, along, across) => [
  p[0] + along * Math.cos(angle) - across * Math.sin(angle),
  p[1] + along * Math.sin(angle) + across * Math.cos(angle)
];
function line(out, a, b, ink) {
  if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1e-10) out.push([a, b, ink]);
}
function curve(out, n, sample, ink) {
  let a = sample(0);
  for (let i = 1; i <= n; i++) {
    const b = sample(i / n);
    line(out, a, b, ink);
    a = b;
  }
}

function bracken() {
  const out = [];
  function blade(p, angle, span, hand, variant) {
    const rib = t => local(p, angle, span * t, -hand * span * .14 * t * t);
    const flank = (t, side) => local(rib(t), angle, 0,
      side * span * .155 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), .81) * (1.13 - .28 * t));
    const face = hand > 0 ? 6 : 5;
    curve(out, 5, t => flank(t, -1), variant % 7 === 0 ? 8 : face);
    curve(out, 5, t => flank(t, 1), hand > 0 ? 3 : variant % 4 === 1 ? 7 : 2);
    line(out, p, rib(.78), hand > 0 ? 4 : 3);
    for (let i = 1; i <= 3; i++) {
      const t = i / 5;
      line(out, rib(t - .12), flank(t + .06, -1), i === 1 ? 5 : 3);
      line(out, rib(t - .11), flank(t + .08, 1), i === 2 ? 1 : 0);
    }
  }
  function frond(p, angle, span, bend, tier, hand, variant) {
    const rib = t => local(p, angle, span * t, span * bend * t * t);
    const heading = t => angle + Math.atan(2 * bend * t);
    const radius = t => span * (tier === 2 ? .008 : .010) * (1 - .93 * t);
    const edge = (t, side) => local(rib(t), heading(t), 0, side * radius(t));
    curve(out, tier === 2 ? 36 : 12, t => edge(t, -1), tier === 2 ? 9 : 6);
    curve(out, tier === 2 ? 36 : 12, t => edge(t, 1), hand > 0 ? 4 : 2);
    if (tier === 2) {
      curve(out, 29, t => rib(t * .93), 5);
      for (let i = 1; i < 49; i++) {
        const t = .012 + .016 * i;
        line(out, edge(t, .88), edge(t + .003, -.30), i % 4 ? 3 : 8);
      }
    }
    const count = tier === 2 ? 12 : 6;
    for (let i = 0; i < count; i++) {
      for (const side of [-1, 1]) {
        const t = .09 + .855 * (i + (side > 0 ? .29 : 0)) / count;
        const nextAngle = heading(t) + side * (.98 - .29 * t + .045 * Math.cos(i * 1.7 + hand));
        const nextSpan = span * (tier === 2 ? .348 : .323) *
          Math.pow(Math.sin(Math.PI * (.095 + .90 * t)), .80) * (1.17 - .32 * t) *
          (1 + .045 * Math.sin(i * 1.3 + side));
        const seed = variant + i * 5 + side;
        if (tier === 2) frond(rib(t), nextAngle, nextSpan, -side * .26, 1, side, seed);
        else blade(rib(t), nextAngle, nextSpan, side, seed);
      }
    }
    blade(rib(.93), heading(.93), span * (tier === 2 ? .10 : .16), hand, variant);
  }
  frond([0, 0], -.88, 1, .32, 2, 1, 23);
  return out;
}

function dragon() {
  const out = [], points = [[0, 0], [1, 0]];
  for (let fold = 0; fold < 9; fold++) {
    const end = points.length - 1, pivot = points[end];
    for (let i = end - 1; i >= 0; i--) {
      const p = points[i];
      points.push([pivot[0] - (p[1] - pivot[1]), pivot[1] + p[0] - pivot[0]]);
    }
  }
  let mx = 0, my = 0, xx = 0, xy = 0, yy = 0;
  for (const p of points) { mx += p[0]; my += p[1]; }
  mx /= points.length; my /= points.length;
  for (const [x, y] of points) {
    xx += (x - mx) ** 2; xy += (x - mx) * (y - my); yy += (y - my) ** 2;
  }
  const tilt = -.21 - .5 * Math.atan2(2 * xy, xx - yy);
  const normals = points.slice(1).map((b, i) => [points[i][1] - b[1], b[0] - points[i][0]]);
  const joints = points.map((_, i) => {
    const a = normals[Math.max(0, i - 1)], b = normals[Math.min(normals.length - 1, i)];
    const d = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
  });
  const hem = (i, k) => {
    const x = points[i][0] + k * joints[i][0], y = points[i][1] + k * joints[i][1];
    return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)];
  };
  for (let i = 0; i < normals.length; i++) {
    const n = normals[i], facing = n[0] * .7 + n[1] > 0;
    const blush = ((i >> 5) & 3) === 2;
    for (const [k, ink] of [
      [-.36, facing ? 8 : 5], [-.265, facing ? 4 : 3], [-.08, facing ? 6 : blush ? 7 : 5],
      [.055, facing ? 3 : 1], [.28, blush ? 2 : 3], [.36, facing ? 4 : blush ? 7 : 6]
    ]) line(out, hem(i, k), hem(i + 1, k), ink);
    line(out, hem(i, -.36), hem(i, .36), (i & 7) === 0 ? 9 : facing ? 5 : 4);
    const a = hem(i, -.08), b = hem(i + 1, -.08), c = hem(i, .28), d = hem(i + 1, .28);
    for (const t of [.22, .47, .72]) line(out, at(a, b, t), at(c, d, t + .14), facing ? 3 : 1);
  }
  line(out, hem(points.length - 1, -.36), hem(points.length - 1, .36), 9);
  return out;
}

function orrery() {
  const out = [], disks = [];
  const r = .58, s = 1 - r, small = 1 / (1 / r + 1 / s - 1);
  const x = ((r + small) ** 2 - (s + small) ** 2 + 1) / 2;
  const starters = [
    [-1, 0, 0], [1 / r, -1 + r, 0], [1 / s, r, 0],
    [1 / small, -1 + r + x, -Math.sqrt((r + small) ** 2 - x * x)]
  ];
  disks.push(...starters.slice(1));
  function reflect(four, last, depth) {
    if (!depth) return;
    for (let i = 0; i < 4; i++) {
      if (i === last) continue;
      const old = four[i];
      let k = -old[0], zx = -old[1] * old[0], zy = -old[2] * old[0];
      for (let j = 0; j < 4; j++) if (i !== j) {
        const a = four[j], twice = 2 * a[0];
        k += twice; zx += twice * a[1]; zy += twice * a[2];
      }
      if (k <= 0 || 1 / k < .015) continue;
      const next = [k, zx / k, zy / k], copy = four.slice();
      disks.push(next); copy[i] = next; reflect(copy, i, depth - 1);
    }
  }
  reflect(starters, -1, 6);
  function ring(cx, cy, radius, start, sweep, ink, inset) {
    const steps = Math.max(3, Math.ceil(Math.abs(sweep) * (3 + 9 * Math.sqrt(radius))));
    curve(out, steps, t => {
      const a = start + t * sweep, rr = radius * (inset ? inset(t) : 1);
      return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    }, ink);
  }
  for (const [k, cx, cy] of disks) {
    const radius = 1 / k, a = -.37;
    const px = cx * Math.cos(a) - cy * Math.sin(a), py = cx * Math.sin(a) + cy * Math.cos(a);
    const shade = .86 + .38 * px - .19 * py;
    ring(px, py, radius, 0, TAU, radius > .16 ? 8 : radius > .055 ? 6 : 4);
    if (radius < .037) continue;
    ring(px, py, .93 * radius, -2.96, 2.45, radius > .14 ? 8 : 5);
    const count = radius > .23 ? 9 : radius > .12 ? 6 : radius > .067 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const u = (i + 1) / count, span = 3.8 - 1.62 * u;
      ring(px, py, radius, shade - span / 2, span, i % 4 === 1 ? 2 : i === count - 1 ? 5 : 3,
        t => .965 - (.055 + .44 * u) * Math.pow(Math.sin(Math.PI * t), .92));
    }
    if (radius > .12) {
      for (let j = 0; j < 24; j++) {
        const theta = shade - 1.45 + j * 2.9 / 23;
        const tip = .81 + .105 * Math.abs(j - 11.5) / 11.5;
        line(out, [px + radius * .963 * Math.cos(theta), py + radius * .963 * Math.sin(theta)],
          [px + radius * tip * Math.cos(theta + .024), py + radius * tip * Math.sin(theta + .024)], j % 4 ? 1 : 7);
      }
    }
  }
  ring(0, 0, 1, 0, TAU, 9); ring(0, 0, 1.017, 0, TAU, 4);
  ring(0, 0, 1.035, 0, TAU, 5);
  for (let i = 0; i < 144; i++) {
    const a = TAU * i / 144, b = i % 6 ? 1.018 : 1.034;
    line(out, [1.002 * Math.cos(a), 1.002 * Math.sin(a)], [b * Math.cos(a), b * Math.sin(a)], i % 6 ? 3 : 8);
  }
  return out;
}

function keep() {
  const out = [], tiles = new Map(), edges = new Map(), size = 9;
  function occupied(x, y, z) {
    if (x >= size || y >= size || z >= size) return false;
    for (const scale of [1, 3]) {
      if ([x, y, z].filter(v => Math.floor(v / scale) % 3 === 1).length > 1) return false;
    }
    return true;
  }
  const project = p => [Math.sqrt(3) / 2 * (p[0] - p[1]), .5 * (p[0] + p[1])];
  const dirs = [[1, 0], [0, 1], [-1, -1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  for (let x = 0; x < size; x++) for (let y = 0; y < size; y++) for (let z = 0; z < size; z++) {
    if (!occupied(x, y, z)) continue;
    for (let axis = 0; axis < 3; axis++) {
      const near = [x, y, z]; near[axis]++;
      if (occupied(...near)) continue;
      const u = dirs[(axis + 1) % 3], v = dirs[(axis + 2) % 3];
      const a = [near[0] - near[2], near[1] - near[2]], b = add(a, u), d = add(a, v), c = add(b, v);
      const plane = near[axis], depth = x + y + z;
      for (let side = 0; side < 2; side++) {
        const tri = side ? [a, c, d] : [a, b, c];
        // Projected voxel faces meet on this triangular lattice; each half-tile has just one nearest face.
        const key = (tri[0][0] + tri[1][0] + tri[2][0]) + ":" + (tri[0][1] + tri[1][1] + tri[2][1]);
        const prev = tiles.get(key);
        if (!prev || depth > prev.depth) tiles.set(key, { tri, axis, plane, depth, a, b, c, d, side });
      }
    }
  }
  for (const tile of tiles.values()) {
    const { tri, axis, plane, side } = tile, [a, b, c, d] = [tile.a, tile.b, tile.c, tile.d].map(project);
    const recess = plane !== size;
    const bands = axis === 2 ? 4 : axis === 1 ? 6 : 8;
    for (let i = 0; i < bands; i++) {
      const t = (i + .39) / bands, seam = at(a, c, t);
      const ink = recess ? (i % 3 ? 0 : axis === 2 ? 4 : 1) :
        axis === 2 ? (i === 0 ? 8 : i === 2 ? 5 : 3) :
        axis === 1 ? (i === 0 ? 6 : i % 2 ? 3 : 4) : (i % 4 === 1 ? 2 : i === 0 ? 7 : 0);
      line(out, side ? at(a, d, t) : seam, side ? seam : at(b, c, t), ink);
    }
    for (let i = 0; i < 3; i++) {
      const p = tri[i], q = tri[(i + 1) % 3];
      const key = [p.join(","), q.join(",")].sort().join("/");
      const record = edges.get(key);
      if (record) record.second = tile;
      else edges.set(key, { p, q, first: tile, second: null });
    }
  }
  for (const { p, q, first, second } of edges.values()) {
    if (second && first.axis === second.axis && first.plane === second.plane) continue;
    const face = !second || first.plane >= second.plane ? first : second;
    const ink = face.plane !== size ? 4 : !second ? 9 : face.axis === 0 ? 7 : 8;
    line(out, project(p), project(q), ink);
  }
  return out;
}
function gasket() {
  const out=[];
  function triangle(a,b,c,ink){line(out,a,b,ink);line(out,b,c,ink);line(out,c,a,ink);}
  function cut(a,b,c,depth){
    if(!depth)return;
    const ab=at(a,b,.5),bc=at(b,c,.5),ca=at(c,a,.5);
    triangle(ab,bc,ca,[0,3,5,7,6,8,9][depth]);
    cut(a,ab,ca,depth-1);cut(ab,b,bc,depth-1);cut(ca,bc,c,depth-1);
  }
  const a=[0,-Math.sqrt(3)/2],b=[.5,0],c=[-.5,0];
  triangle(a,b,c,9);cut(a,b,c,6);return out;
}
function acacia(){
  const out=[];
  function twig(p,angle,len,flower){
    const axis=t=>local(p,angle,len*t,-.13*len*t*t);
    curve(out,20,axis,8);
    for(let j=1;j<=7;j++){
      const t=j/8,base=axis(t);
      for(const side of [-1,1]){
        const a=angle+side*.77-.19*t,span=len*(.36+.19*Math.sin(Math.PI*t));
        const pinna=s=>local(base,a,span*s,-side*.1*span*s*s);
        curve(out,8,pinna,side===1?4:6);
        for(let k=1;k<=8;k++)for(const hand of [-1,1]){
          const u=(k-.3)/8,b=pinna(u),v=a+hand*.94;
          const leaf=span*(.19+.13*Math.sin(u*Math.PI));
          const tip=local(b,v,leaf,0),rib=local(b,v,leaf*.46,leaf*.16*hand);
          line(out,b,rib,side===1?5:7);line(out,rib,tip,6);line(out,tip,b,3);
        }
      }
    }
    if(!flower)return;
    for(let j=0;j<6;j++){
      const base=axis(.48+j*.083),a=angle-.65-.22*(j%3),r=len*(.049+.008*(j%2));
      const c=local(base,a,len*(.28+.055*(j%3)),0);
      line(out,base,c,5);
      for(let k=0;k<36;k++){
        const theta=k*2.39996323,rad=r*Math.sqrt((k+.5)/36),q=local(c,theta,rad,0);
        line(out,q,local(q,theta,r*.22,0),k%4===0?9:6);
      }
    }
  }
  const root=[-.52,.22],stem=t=>local(root,-.34,1.04*t,-.11*Math.sin(t*Math.PI));
  curve(out,35,stem,9);curve(out,35,t=>local(stem(t),-.34,0,.005*(1-t)),5);
  for(let i=0;i<5;i++){const t=.16+i*.164;twig(stem(t),i%2?.24:-1.09,.33+.15*Math.sin(t*Math.PI),i%2===0);}
  return out;
}
const builders={bracken,dragon,orrery,keep,gasket,acacia},plates=new Map();
function plate(name) {
  if (plates.has(name)) return plates.get(name);
  const lines = builders[name]();
  let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
  for (const [a,b] of lines) for (const [x,y] of [a,b]) {
    left=Math.min(left,x); right=Math.max(right,x); top=Math.min(top,y); bottom=Math.max(bottom,y);
  }
  const unit=Math.max(right-left,bottom-top), cx=(left+right)/2, cy=(top+bottom)/2;
  const paths=inks.map(()=>new Path2D()), anchors=[];
  for (const [a,b,ink] of lines) {
    const x=(a[0]-cx)/unit,y=(a[1]-cy)/unit,u=(b[0]-cx)/unit,v=(b[1]-cy)/unit;
    paths[ink].moveTo(x,y);paths[ink].lineTo(u,v);
    anchors.push({x:(x+u)/2,y:(y+v)/2,a:Math.atan2(v-y,u-x),u:(u-x)/2,v:(v-y)/2,ink});
  }
  const image=document.createElement('canvas');image.width=image.height=720;
  const ctx=image.getContext('2d');ctx.setTransform(698,0,0,698,360,360);ctx.lineCap='round';
  for(let i=0;i<inks.length;i++){ctx.strokeStyle=inks[i].color;ctx.lineWidth=inks[i].pen/820;ctx.stroke(paths[i]);}
  const stamps=[image];
  for(let n=1;n<=7;n++){
    const prev=stamps[n-1],small=document.createElement('canvas');
    small.width=small.height=Math.ceil(prev.width/2);
    small.getContext('2d').drawImage(prev,0,0,small.width,small.height);stamps.push(small);
  }
  const result={image,stamps,anchors,inks};plates.set(name,result);return result;
}
export {plate};
export const names = Object.freeze(Object.keys(builders));
