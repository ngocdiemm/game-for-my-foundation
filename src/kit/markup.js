/* Lesson text syntax, one marker at the start of a line:
     "= " formula   "> " worked example   "- " bullet   anything else is a paragraph
   Inline: superscript characters become <sup>, and ( 1 2 ; 3 4 ) becomes a matrix. */
const SUPERSCRIPTS = {
  '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9,
  '⁺': '+', '⁻': '−', 'ⁿ': 'n', 'ᵃ': 'a', 'ᵇ': 'b', 'ᵏ': 'k', 'ˣ': 'x', 'ᵀ': 'T',
  'ᵐ': 'm', 'ᵖ': 'p', '⁽': '(', '⁾': ')',
}; // prettier-ignore

/** Matrix as markup. */
const matrixHtml = (rows) => {
  const cell = (value) => `<span>${typeof value === 'number' ? fmt(value) : value}</span>`;
  const cells = rows.flat().map(cell).join('');
  return `<span class="mat" style="grid-template-columns:repeat(${rows[0].length},auto)">${cells}</span>`;
};

/* Hats, bars and tildes on letters. Fonts place the combining characters badly, so CSS draws them. */
const ACCENTS = { '\u0302': 'ˆ', '\u0303': '˜', '\u0304': '¯', '\u0305': '¯' };
const renderAccents = (text) =>
  text
    .replace(/\u1FB1/g, 'α\u0304')
    .replace(
      /(\p{L})([\u0302-\u0305])/gu,
      (_, letter, mark) =>
        `<span class="accent${/[A-Zβθbdfhklt]/.test(letter) ? ' tall' : ''}" data-mark="${ACCENTS[mark]}">${letter}</span>`,
    );

const renderInline = (text) =>
  renderAccents(text)
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵃᵇᵏˣᵀᵐᵖ⁽⁾]+/g,
      (run) => `<sup>${[...run].map((char) => SUPERSCRIPTS[char]).join('')}</sup>`,
    )
    .replace(/\( ?([^();]+;[^();]+?) ?\)/g, (_, body) =>
      matrixHtml(body.split(';').map((row) => row.trim().split(/\s+/))),
    );

const BLOCKS = {
  '=': { open: '<div class="f">', close: '</div>', line: (text) => text + '\n' },
  '>': { open: '<div class="ex">', close: '</div>', line: (text) => `<p>${text}</p>` },
  '-': { open: '<ul>', close: '</ul>', line: (text) => `<li>${text}</li>` },
};

const renderLessonText = (text) => {
  let html = '';
  let current = '';
  for (const line of renderInline(text).trim().split('\n')) {
    const marker = /^[=>-] /.test(line) ? line[0] : '';
    if (marker !== current) {
      html += (BLOCKS[current]?.close || '') + (BLOCKS[marker]?.open || '');
      current = marker;
    }
    html += marker ? BLOCKS[marker].line(line.slice(2)) : `<p>${line}</p>`;
  }
  return html + (BLOCKS[current]?.close || '');
};

/* Longest text of one card, in characters. Phones get shorter cards. */
const cardLength = () => (innerWidth < 620 ? 260 : 400);

/** Cuts a long section into cards. Examples, lists and formulas are never torn apart. */
const splitIntoCards = (text) => {
  const blocks = [];
  let previous = '';
  for (const line of text.trim().split('\n')) {
    const marker = /^[=>-] /.test(line) ? line[0] : '';
    const last = blocks[blocks.length - 1];
    const belongsToLast = last && ((marker && marker === previous) || last.endsWith(':') || marker === '=');
    if (belongsToLast) blocks[blocks.length - 1] += '\n' + line;
    else blocks.push(line);
    previous = marker;
  }
  const maxLength = cardLength();
  const cards = [blocks.shift()];
  for (const block of blocks) {
    const last = cards.length - 1;
    if (cards[last].length + block.length > maxLength) cards.push(block);
    else cards[last] += '\n' + block;
  }
  return cards;
};

/** Polynomial from coefficients, highest power first. */
const polyHtml = (coefficients, x = 'x') => {
  const degree = coefficients.length - 1;
  let html = '';
  coefficients.forEach((k, i) => {
    if (!k) return;
    const power = degree - i;
    const size = Math.abs(k);
    const variable = power ? x + (power > 1 ? `<sup>${power}</sup>` : '') : '';
    const term = (size === 1 && power ? '' : fmt(size)) + variable;
    if (html) html += (k < 0 ? ' − ' : ' + ') + term;
    else html = (k < 0 ? '−' : '') + term;
  });
  return html || '0';
};
