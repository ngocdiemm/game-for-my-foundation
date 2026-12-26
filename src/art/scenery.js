/* Village scenery. Each function returns an <svg> string; `place` puts it into a larger scene. */
const place = (art, x, y, width, height, className = '') =>
  `<g class="${className}">${art.replace(/<svg( class="[^"]*")?/, `<svg x="${x}" y="${y}" width="${width}" height="${height}"`)}</g>`;

const HOUSE_COLORS = [
  { cap: '#ff9fc3', rim: '#f283ae', spot: '#fff', door: '#83bdf2' },
  { cap: '#8fc6f5', rim: '#6dafe9', spot: '#fff', door: '#ff9fc3' },
  { cap: '#ffc6da', rim: '#ffa3c4', spot: '#fff', door: '#6dafe9' },
  { cap: '#b9dcfa', rim: '#8fc6f5', spot: '#fff', door: '#f283ae' },
];

/* Three silhouettes, so a row of houses does not look copied. */
const HOUSE_CAPS = [
  { cap: 'M8 88C6 38 40 8 80 8s74 30 72 80c0 11-32 16-72 16S8 99 8 88Z', rim: 'M8 88c0 11 32 16 72 16s72-5 72-16c-16 7-42 9-72 9S24 95 8 88Z', spots: [[34, 58, 9, 11], [124, 52, 9, 10], [56, 24, 8, 6], [108, 24, 7, 5], [140, 80, 6, 7]] },
  { cap: 'M4 90C10 52 42 26 80 26s70 26 76 64c2 10-34 14-76 14S2 100 4 90Z', rim: 'M4 90c-2 10 34 14 76 14s78-4 76-14c-18 6-44 8-76 8S22 96 4 90Z', spots: [[30, 70, 9, 8], [128, 68, 10, 9], [54, 38, 8, 5], [110, 38, 7, 5], [146, 88, 4, 4]] },
  { cap: 'M14 90C16 50 48 30 76 4c4-4 12-2 14 3 6 26 54 40 56 83 0 10-30 14-66 14S14 100 14 90Z', rim: 'M14 90c0 10 30 14 66 14s66-4 66-14c-16 6-40 8-66 8S30 96 14 90Z', spots: [[36, 70, 8, 9], [124, 66, 9, 10], [82, 20, 6, 6], [138, 88, 4, 4]] },
]; // prettier-ignore

/** A mushroom house. `sign` is optional SVG in a 40 x 36 box, shown on a white disc on the cap. */
const mushroomHouse = (variant = 0, sign = '') => {
  const color = HOUSE_COLORS[variant % HOUSE_COLORS.length];
  const shape = HOUSE_CAPS[variant % HOUSE_CAPS.length];
  const spots = shape.spots.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`);
  const signHtml = `<circle cx="80" cy="66" r="29" fill="#fff"/><g transform="translate(58 46) scale(1.1)" fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${sign}</g>`;
  return `<svg class="house" viewBox="0 0 160 172" aria-hidden="true">
    <ellipse cx="80" cy="164" rx="62" ry="7" fill="#5a9fe0" opacity=".16"/>
    <path d="M46 96c2 26-2 44-8 60q42 14 84 0c-6-16-10-34-8-60Z" fill="#fffdfb"/>
    <path d="M100 96c2 26 4 46 2 65q12-2 20-5c-6-16-10-34-8-60Z" fill="#e3eefa"/>
    <path d="M64 161v-22c0-20 32-20 32 0v22Z" fill="${color.door}"/><circle cx="89" cy="144" r="2.500" fill="#fff"/>
    <path d="${shape.cap}" fill="${color.cap}"/><path d="${shape.rim}" fill="${color.rim}"/>
    <g fill="${color.spot}">${spots.join('')}</g>${sign ? signHtml : `<ellipse cx="80" cy="66" rx="16" ry="13" fill="${color.spot}"/>`}
    <path d="M34 160q4-12 7 0M118 160q4-14 8 0" fill="none" stroke="#7fc8c4" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
};

const cloud = () =>
  `<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M30 72a24 24 0 0 1 2-48 34 34 0 0 1 62-8 28 28 0 0 1 38 22 18 18 0 0 1-4 34Z" fill="#fff"/><path d="M30 72a24 24 0 0 1-20-18c26 12 92 14 138-4a18 18 0 0 1-20 22Z" fill="#e3f0fc"/></svg>`;

const blossomTree = (color = '#ffc6da', shade = '#ffa9c8') =>
  `<svg viewBox="0 0 120 170" aria-hidden="true"><path d="M52 164c4-30 4-50 0-74h16c-4 24-4 44 0 74Z" fill="#c9d9ec"/><circle cx="38" cy="72" r="30" fill="${shade}"/><circle cx="82" cy="74" r="32" fill="${shade}"/><circle cx="60" cy="44" r="38" fill="${color}"/><circle cx="34" cy="66" r="24" fill="${color}"/><g fill="#fff"><circle cx="48" cy="30" r="5"/><circle cx="76" cy="46" r="5"/><circle cx="36" cy="62" r="4"/><circle cx="88" cy="78" r="5"/><circle cx="58" cy="66" r="4"/></g></svg>`;

const flower = (petal = '#ff9fc3', center = '#ffe08f') => {
  const petals = [0, 72, 144, 216, 288].map(
    (angle) => `<ellipse cx="30" cy="15" rx="9" ry="12" transform="rotate(${angle} 30 29)" fill="${petal}"/>`,
  );
  return `<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M30 34v52M30 70q-16-2-18-14 16 0 18 14M30 62q14-2 16-12-14 0-16 12" fill="#a8dcd8" stroke="#7fc8c4" stroke-width="3.500" stroke-linecap="round"/>${petals.join('')}<circle cx="30" cy="29" r="8" fill="${center}"/></svg>`;
};

const butterfly = (wing = '#8fc6f5', wingLow = '#ffb3cf') =>
  `<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M38 30C26 2 2 6 6 24c2 10 18 14 32 8M42 30C54 2 78 6 74 24c-2 10-18 14-32 8" fill="${wing}"/><path d="M38 34C22 32 12 44 20 54c8 6 18-6 18-18M42 34c16-2 26 10 18 20-8 6-18-6-18-18" fill="${wingLow}"/><path d="M40 22v30M40 22q-4-10-10-12M40 22q4-10 10-12" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/></svg>`;

const snail = () =>
  `<svg viewBox="0 0 90 64" aria-hidden="true"><path d="M8 58h66q10-4 8-24l-10 4q-2 12-16 12H22Q12 50 8 58Z" fill="#a9d6fa"/><path d="M74 38l-4-16M82 36l4-16" stroke="#a9d6fa" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="20" r="4" fill="${INK}"/><circle cx="86" cy="18" r="4" fill="${INK}"/><circle cx="38" cy="32" r="22" fill="#ff9fc3"/><path d="M38 32c0-6 9-5 9 2s-9 12-16 6-4-22 8-22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;

const ladybird = () =>
  `<svg viewBox="0 0 80 64" aria-hidden="true"><circle cx="64" cy="38" r="12" fill="${INK}"/><circle cx="67" cy="35" r="3" fill="#fff"/><path d="M8 52a28 28 0 0 1 56 0Z" fill="#ff9fc3"/><path d="M36 24v28" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><circle cx="24" cy="38" r="4.500"/><circle cx="48" cy="36" r="4.500"/><circle cx="20" cy="48" r="3"/><circle cx="52" cy="47" r="3"/></g></svg>`;

const sun = () => {
  const rays = Array.from(
    { length: 12 },
    (_, i) =>
      `<path d="M70 12v-10" transform="rotate(${i * 30} 70 70)" stroke="#ffe9b0" stroke-width="8" stroke-linecap="round"/>`,
  );
  return `<svg viewBox="0 0 140 140" aria-hidden="true">${rays.join('')}<circle cx="70" cy="70" r="46" fill="#fff0c2"/><path d="M52 66q6 7 12 0M78 66q6 7 12 0M62 80q8 9 16 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="48" cy="78" r="6" fill="#ffb3cf"/><circle cx="92" cy="78" r="6" fill="#ffb3cf"/></svg>`;
};

const rainbow = () => {
  const bands = ['#ffb3cf', '#ffd2e2', '#fff', '#cde7fc', '#a3d0f5'];
  const arcs = bands.map(
    (color, i) =>
      `<path d="M${10 + i * 16} 200a${190 - i * 16} ${190 - i * 16} 0 0 1 ${380 - i * 32} 0" fill="none" stroke="${color}" stroke-width="17"/>`,
  );
  return `<svg viewBox="0 0 400 200" aria-hidden="true">${arcs.join('')}</svg>`;
};

/* Doodles beside the headings of a lesson. */
const DOODLES = [
  () => flower(),
  snail,
  () => butterfly(),
  () => mushroomHouse(1),
  ladybird,
  () => flower('#8fc6f5'),
  () => butterfly('#ffb3cf', '#8fc6f5'),
  () => mushroomHouse(2),
];
const doodle = (index) => DOODLES[index % DOODLES.length]();
