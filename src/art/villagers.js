/* The mushroom villagers: round little creatures with a mushroom cap. All drawn for this game.
   villager('mochi', 'happy') returns an <svg> string in a 230 x 216 box. */
const SKIN_BLUE = { body: '#a9d6fa', shade: '#86c0f0' };
const SKIN_PALE = { body: '#d5ebfd', shade: '#aed5f7' };
const SKIN_PINK = { body: '#ffd2e2', shade: '#ffb1cd' };
const CAP_PINK = { cap: '#ff9fc3', rim: '#f283ae', spot: '#fff' };
const CAP_BLUE = { cap: '#83bdf2', rim: '#66a8e6', spot: '#fff' };
const CAP_WHITE = { cap: '#fff', rim: '#c3dcf3', spot: '#ffb3cf' };

const INK = '#2c4770';

/* Things a villager holds in the raised right hand, around (174, 112). */
const PROPS = {
  diploma: `<g transform="rotate(18 176 100)"><rect x="166" y="72" width="20" height="54" rx="9" fill="#fff" stroke="#c3dcf3" stroke-width="3"/><path d="M164 94h24v10h-24Z" fill="#ff9fc3"/><circle cx="176" cy="99" r="7" fill="#ffe08f"/></g>`,
  vector: `<path d="M150 134 184 72" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M150 134 180 79" stroke="#e8659a" stroke-width="7" stroke-linecap="round"/><path d="M189 62 167 78l20 11Z" fill="#e8659a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`,
  explorer: `<path d="M174 134V46" stroke="#8aa9cc" stroke-width="6" stroke-linecap="round"/><path d="M174 48q12-8 24 0v26q-12-8-24 0Z" fill="#ff9fc3"/>`,
  dice: `<g transform="rotate(14 174 98)"><rect x="152" y="76" width="44" height="44" rx="12" fill="#fff" stroke="#ff9fc3" stroke-width="4"/><g fill="#5a9fe0"><circle cx="164" cy="88" r="4.500"/><circle cx="184" cy="88" r="4.500"/><circle cx="174" cy="98" r="4.500"/><circle cx="164" cy="108" r="4.500"/><circle cx="184" cy="108" r="4.500"/></g></g>`,
  robot: `<path d="M174 74v-10" stroke="#8aa9cc" stroke-width="4"/><circle cx="174" cy="60" r="6" fill="#ff9fc3"/><rect x="150" y="74" width="48" height="38" rx="13" fill="#fff" stroke="#83bdf2" stroke-width="4"/><circle cx="165" cy="90" r="5" fill="${INK}"/><circle cx="183" cy="90" r="5" fill="${INK}"/><path d="M167 101h14" stroke="#ff9fc3" stroke-width="4" stroke-linecap="round"/>`,
  painter: `<path d="M158 138 178 86" stroke="#ffe08f" stroke-width="8" stroke-linecap="round"/><path d="M172 88c-4-16 4-24 14-34 4 14 6 26-3 38Z" fill="#e8659a"/><g fill="#83bdf2"><circle cx="160" cy="58" r="4"/><circle cx="194" cy="44" r="5"/><circle cx="176" cy="36" r="3"/></g><g fill="#ff9fc3"><circle cx="152" cy="42" r="3"/><circle cx="192" cy="70" r="3"/></g>`,
  dreamer: `<circle cx="160" cy="62" r="4" fill="#fff" stroke="#c3dcf3" stroke-width="2"/><circle cx="176" cy="30" r="27" fill="#fff" stroke="#c3dcf3" stroke-width="3"/><circle cx="176" cy="30" r="18" fill="#a9d6fa"/><path d="M164 22c8-8 14 2 9 8s-9 4-13 2M180 38c2-8 12-8 13-6-1 7-6 11-11 13Z" fill="#ffb3cf"/>`,
};

const VILLAGERS = {
  mochi: { ...SKIN_BLUE, ...CAP_PINK, prop: 'diploma', isGraduate: true, name: 'Mochi' },
  vector: { ...SKIN_PINK, ...CAP_BLUE, prop: 'vector', name: "Mochi's friend with an arrow" },
  explorer: { ...SKIN_BLUE, ...CAP_WHITE, prop: 'explorer', name: "Mochi's friend with a flag" },
  dice: { ...SKIN_PALE, ...CAP_PINK, prop: 'dice', name: "Mochi's friend with a die" },
  robot: { ...SKIN_BLUE, ...CAP_BLUE, prop: 'robot', name: "Mochi's friend with a robot" },
  painter: { ...SKIN_PINK, ...CAP_WHITE, prop: 'painter', name: "Mochi's friend with a paintbrush" },
  dreamer: { ...SKIN_PALE, ...CAP_BLUE, prop: 'dreamer', name: "Mochi's friend dreaming of the world" },
};

const openEye = (x) =>
  `<g class="blink"><ellipse cx="${x}" cy="133" rx="7" ry="8.500" fill="${INK}"/><circle cx="${x + 2.5}" cy="129.500" r="2.800" fill="#fff"/></g>`;
const FACES = {
  happy: `${openEye(80)}${openEye(120)}<path d="M89 143q11 15 22 0Z" fill="#e8659a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  think: `${openEye(82)}${openEye(122)}<path d="M94 148h12M112 116q9-5 17 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  sad: `<path d="M72 131q8 9 16 0M112 131q8 9 16 0M91 153q9-9 18 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/><path d="M71 141c-6 8-5 12 0 12s6-4 0-12Z" fill="#fff"/>`,
  asleep: `<path d="M72 131q8 8 16 0M112 131q8 8 16 0M94 147q6 5 12 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/>`,
};

const GRADUATION_HAT = `<path d="M76 13v13q24 10 48 0V13Z" fill="#5a9fe0"/><path d="M100-6 142 9l-42 15L58 9Z" fill="#83bdf2" stroke="#5a9fe0" stroke-width="2" stroke-linejoin="round"/><path d="M100 9l34 6v16" fill="none" stroke="#ffe08f" stroke-width="4" stroke-linejoin="round"/><circle cx="134" cy="33" r="5" fill="#ffe08f"/>`;

const villager = (kind = 'mochi', mood = 'happy') => {
  const v = VILLAGERS[kind];
  return `<svg class="villager" viewBox="0 -10 230 216" role="img" aria-label="${v.name}">
    <ellipse cx="100" cy="198" rx="58" ry="7" fill="#5a9fe0" opacity=".18"/>
    <ellipse cx="78" cy="191" rx="18" ry="10" fill="${v.shade}"/><ellipse cx="122" cy="191" rx="18" ry="10" fill="${v.shade}"/>
    <path d="M50 146c-14 4-20 14-17 25" fill="none" stroke="${v.shade}" stroke-width="15" stroke-linecap="round"/>
    <path d="M52 100c-7 15-11 32-11 47 0 29 24 43 59 43s59-14 59-43c0-15-4-32-11-47Z" fill="${v.body}"/>
    <path d="M148 100c7 15 11 32 11 47 0 29-24 43-59 43-14 0-26-2-36-7 46 6 76-14 70-83Z" fill="${v.shade}" opacity=".55"/>
    <ellipse cx="98" cy="173" rx="29" ry="14" fill="#fff" opacity=".75"/>
    <ellipse cx="62" cy="146" rx="9" ry="6" fill="#ff9fc3" opacity=".75"/><ellipse cx="138" cy="146" rx="9" ry="6" fill="#ff9fc3" opacity=".75"/>
    ${FACES[mood]}
    <path d="M22 92C20 46 56 16 100 16s80 30 78 76c0 13-34 20-78 20s-78-7-78-20Z" fill="${v.cap}" stroke="${v.rim}" stroke-width="3"/>
    <path d="M22 92c0 13 34 20 78 20s78-7 78-20c-16 8-46 12-78 12S38 100 22 92Z" fill="${v.rim}"/>
    <g fill="${v.spot}"><ellipse cx="66" cy="50" rx="15" ry="12"/><ellipse cx="122" cy="44" rx="12" ry="9"/><ellipse cx="152" cy="74" rx="11" ry="12"/><ellipse cx="42" cy="80" rx="9" ry="8"/><ellipse cx="99" cy="80" rx="14" ry="10"/></g>
    <path d="M36 66c6-18 18-28 32-34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    ${v.isGraduate ? GRADUATION_HAT : ''}
    <g transform="translate(24 22)">${PROPS[v.prop]}</g>
    <path d="M150 152q32 4 42-14" fill="none" stroke="${v.shade}" stroke-width="15" stroke-linecap="round"/>
  </svg>`;
};
