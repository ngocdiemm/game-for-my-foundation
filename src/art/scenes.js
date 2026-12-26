/* Large pictures, composed from villagers and scenery. */

const heroScene =
  () => `<svg class="scene" viewBox="0 0 1200 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${place(rainbow(), 560, 150, 620, 310, 'faint')}
  ${place(sun(), 1010, 34, 130, 130, 'bob')}
  ${place(cloud(), 560, 60, 190, 95, 'drift')}
  ${place(cloud(), 830, 130, 130, 65, 'drift slow')}
  ${place(cloud(), 60, 300, 150, 75, 'drift slow')}
  <path d="M0 470C160 390 330 400 470 450s330 30 460-20 200-30 270-10v200H0Z" fill="#d5eafc"/>
  ${place(blossomTree('#cbe5fb', '#a9d3f6'), 40, 345, 92, 130)}
  ${place(blossomTree(), 345, 318, 92, 130)}
  ${place(mushroomHouse(3), 420, 318, 130, 140)}
  ${place(mushroomHouse(1), 985, 272, 176, 189)}
  <path d="M0 540c170-70 360-70 560-30s430 10 640-50v160H0Z" fill="#ffdce8"/>
  <path d="M640 620c40-70 150-60 150-108 0-24-24-34-40-46 60 14 110 24 100 58-10 40-60 44-70 96Z" fill="#fff" opacity=".85"/>
  ${place(mushroomHouse(0), 700, 230, 250, 269)}
  ${place(mushroomHouse(2), 170, 410, 120, 129)}
  ${place(blossomTree(), 1120, 350, 90, 128)}
  <path d="M0 594c220-40 420-20 640-12s400-30 560-22v60H0Z" fill="#c5e2fa"/>
  ${place(villager('vector'), 330, 412, 160, 150, 'bob late')}
  ${place(villager('mochi'), 530, 360, 226, 212, 'bob')}
  ${place(villager('dice'), 862, 420, 152, 143, 'bob late')}
  ${place(villager('robot'), 1020, 424, 152, 143, 'bob')}
  ${place(flower(), 20, 520, 48, 72)}${place(flower('#fff', '#ffb3cf'), 74, 540, 40, 60)}
  ${place(flower('#8fc6f5'), 292, 528, 44, 66)}${place(flower(), 498, 534, 40, 60)}
  ${place(flower('#fff', '#ffb3cf'), 790, 532, 42, 63)}${place(flower(), 1150, 520, 44, 66)}
  ${place(snail(), 190, 530, 66, 47)}
  ${place(butterfly(), 470, 250, 54, 43, 'flutter')}${place(butterfly('#ffb3cf', '#8fc6f5'), 955, 205, 46, 37, 'flutter late')}
</svg>`;

/** Strip above a lesson: the chapter guide waves next to the lesson's own mushroom house. */
const lessonScene = (
  guide,
  variant,
  icon,
) => `<svg class="scene" viewBox="0 0 900 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${place(cloud(), 40, 24, 120, 60, 'drift')}${place(cloud(), 400, 14, 100, 50, 'drift slow')}${place(sun(), 800, 10, 74, 74, 'bob')}
  <path d="M0 170c150-50 300-30 450-10s300 0 450-30v100H0Z" fill="#ffdce8"/>
  ${place(blossomTree('#cbe5fb', '#a9d3f6'), 30, 70, 84, 119)}${place(mushroomHouse(variant + 1), 150, 86, 98, 105)}
  ${place(blossomTree(), 770, 62, 86, 122)}
  ${place(mushroomHouse(variant, icon), 540, 12, 188, 202)}
  <path d="M0 206c220-24 420-10 620-6s200-10 280-8v40H0Z" fill="#c5e2fa"/>
  ${place(villager(guide), 350, 42, 166, 174, 'bob')}
  ${place(flower(), 270, 158, 40, 60)}${place(flower('#fff', '#ffb3cf'), 742, 160, 38, 57)}${place(flower('#8fc6f5'), 6, 164, 36, 54)}
  ${place(butterfly(), 292, 60, 44, 35, 'flutter')}
</svg>`;

/** Corner picture for each module heading. */
const moduleScene = (variant) => `<svg class="scene" viewBox="0 0 420 180" aria-hidden="true">
  ${place(cloud(), 10, 10, 110, 55, 'drift')}${place(cloud(), 270, 0, 90, 45, 'drift slow')}
  ${place(blossomTree(...(variant % 2 ? [] : ['#cbe5fb', '#a9d3f6'])), 20, 48, 88, 125)}
  ${place(mushroomHouse(variant), 118, 24, 142, 153)}${place(mushroomHouse(variant + 1), 262, 74, 96, 103)}
  ${place(flower(), 88, 118, 38, 57)}${place(flower('#8fc6f5'), 366, 114, 40, 60)}
  ${place(butterfly(), 236, 40, 42, 34, 'flutter')}
</svg>`;

/** Banner for a featured chapter: noise that turns into a heart, or a dream of the world. */
const featuredScene = (kind) => {
  const backdrop = kind === 'painter' ? noiseToHeart() : dreamPlanet();
  return `<svg class="scene" viewBox="0 0 560 220" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${backdrop}
    <path d="M-800 196H0c140-26 280-8 400-8s110-10 160-8h800v32H-800Z" fill="${kind === 'painter' ? '#ffcfe0' : '#b9dcfa'}"/>
    ${place(villager(kind, kind === 'dreamer' ? 'asleep' : 'happy'), 30, 34, 166, 174, 'bob')}
    ${place(flower('#fff', '#ffb3cf'), 200, 146, 38, 57)}${place(flower(kind === 'painter' ? '#8fc6f5' : '#ff9fc3'), 512, 140, 40, 60)}</svg>`;
};

/* Four frames: the same heart outline with less and less noise. */
const noiseToHeart = () =>
  [1, 0.5, 0.2, 0]
    .map((noise, frame) => {
      const points = Array.from({ length: 34 }, (_, i) => {
        const t = (i / 34) * 2 * Math.PI;
        const x = 16 * Math.sin(t) ** 3;
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const jitterX = 26 * Math.sin(i * 12.9);
        const jitterY = 24 * Math.sin(i * 7.7 + 2);
        const px = 252 + frame * 80 + (x * (1 - noise) + jitterX * noise) * 1.5;
        const py = 96 + (y * (1 - noise) + jitterY * noise) * 1.5;
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.200" fill="${i % 2 ? '#f283ae' : '#6dafe9'}"/>`;
      });
      return `<rect x="${215 + frame * 80}" y="56" width="74" height="80" rx="16" fill="#fff"/>${points.join('')}`;
    })
    .join('');

const dreamPlanet = () => `<circle cx="390" cy="104" r="70" fill="#a9d6fa"/>
  <path d="M340 70c26-32 60-20 52 6s-24 12-30 34-36-6-22-40ZM410 108c18-16 44-6 46 8-6 24-24 44-44 50-18-14-16-46-2-58Z" fill="#ffc6da"/>
  <path d="M306 128c40 34 140 30 170-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 16"/>
  ${place(mushroomHouse(0), 366, 0, 48, 52)}${place(cloud(), 236, 34, 90, 45, 'drift')}${place(cloud(), 456, 48, 80, 40, 'drift slow')}`;
