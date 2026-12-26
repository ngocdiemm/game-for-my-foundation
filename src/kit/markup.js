/* Lesson text syntax, one marker at the start of a line:
     "= " formula   "> " worked example   "- " bullet   anything else is a paragraph
   Inline: superscript characters become <sup>, and ( 1 2 ; 3 4 ) becomes a matrix. */
const SUPERSCRIPTS = {
  '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9,
  '⁺': '+', '⁻': '−', 'ⁿ': 'n', 'ᵃ': 'a', 'ᵇ': 'b', 'ᵏ': 'k', 'ˣ': 'x', 'ᵀ': 'T',
}; // prettier-ignore

/** Matrix as markup. `isMarked(row, column)` highlights cells. */
const matrixHtml = (rows, isMarked = () => false) => {
  const cell = (value, i, j) =>
    `<span class="${isMarked(i, j) ? 'on' : ''}">${typeof value === 'number' ? fmt(value) : value}</span>`;
  const cells = rows.map((row, i) => row.map((value, j) => cell(value, i, j)).join('')).join('');
  return `<span class="mat" style="grid-template-columns:repeat(${rows[0].length},auto)">${cells}</span>`;
};

const renderInline = (text) =>
  text
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵃᵇᵏˣᵀ]+/g,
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
