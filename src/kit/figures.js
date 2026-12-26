/* Pictures inside lessons, returned as SVG text. Colours come from styles/theme.css.
   Curves are [function, colour, dash], points are [x, y, label, colour]. */
const FIGURE = { width: 400, height: 260, left: 34, right: 10, top: 10, bottom: 28 };

const figureFrame = (body, label) =>
  `<svg class="figure" viewBox="0 0 ${FIGURE.width} ${FIGURE.height}" role="img" aria-label="${label}">
    <rect x="1" y="1" width="398" height="258" rx="18" fill="#fff" stroke="var(--line)" stroke-width="2"/>${body}</svg>`;

/** Scales for a plot with free ranges. */
const figureScales = ([xMin, xMax], [yMin, yMax]) => {
  const { width, height, left, right, top, bottom } = FIGURE;
  return {
    sx: (x) => left + ((x - xMin) / (xMax - xMin)) * (width - left - right),
    sy: (y) => height - bottom - ((y - yMin) / (yMax - yMin)) * (height - top - bottom),
  };
};

/** About 6 round tick values between min and max. */
const niceTicks = (min, max) => {
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((s) => (max - min) / s <= 6) || 200;
  const ticks = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(v);
  return ticks;
};

const curvePath = (f, { sx, sy }, from, to) => {
  let path = '';
  let isDrawing = false;
  for (let i = 0; i <= 160; i++) {
    const x = from + ((to - from) * i) / 160;
    const y = f(x);
    const isVisible = Number.isFinite(y) && Math.abs(sy(y)) < 900;
    if (isVisible) path += `${isDrawing ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
    isDrawing = isVisible;
  }
  return path;
};

const pointHtml = ([x, y, label = '', color = 'var(--ink)'], { sx, sy }) =>
  `${dot(sx(x), sy(y), 6, color)}<text x="${sx(x) + 10}" y="${sy(y) - 9}">${label}</text>`;

/** Graph of one or more functions. `area` is [function, from, to] and is filled. */
const graphFigure = ({ label, x, y, curves = [], points = [], area }) => {
  const scales = figureScales(x, y);
  const { sx, sy } = scales;
  const grid = [
    ...niceTicks(...x).map(
      (v) => `<text class="tick" x="${sx(v)}" y="250" text-anchor="middle">${fmt(v)}</text>`,
    ),
    ...niceTicks(...y).map(
      (v) =>
        `<path d="M34 ${sy(v)}H390" stroke="var(${Math.abs(v) < 1e-9 ? '--ink-soft' : '--grid'})"/><text class="tick" x="30" y="${sy(v) + 4}" text-anchor="end">${fmt(v)}</text>`,
    ),
  ].join('');
  const filled = area
    ? `<path d="${curvePath(area[0], scales, area[1], area[2])}L${sx(area[2])} ${sy(0)}L${sx(area[1])} ${sy(0)}Z" fill="var(--pink-soft)"/>`
    : '';
  const lines = curves.map(
    ([f, color = 'var(--pink)', dash = '']) =>
      `<path d="${curvePath(f, scales, ...x)}" fill="none" stroke="${color}" stroke-width="3.500" stroke-dasharray="${dash}"/>`,
  );
  const clipped = `<svg x="34" y="10" width="356" height="222" viewBox="34 10 356 222">${filled}${lines.join('')}</svg>`;
  return figureFrame(grid + clipped + points.map((point) => pointHtml(point, scales)).join(''), label);
};

/** Coordinate plane with arrows [x, y, label, colour, fromX, fromY]. */
const planeFigure = ({ label, range, arrows = [], points = [], curves = [] }) => {
  const unit = 118 / range;
  const sx = (x) => 200 + x * unit;
  const sy = (y) => 130 - y * unit;
  const columns = Math.floor(190 / unit);
  let body = '';
  for (let i = -columns; i <= columns; i++) {
    body += `<path d="M${sx(i)} 8V252" stroke="var(${i ? '--grid' : '--ink-soft'})"/>`;
  }
  for (let i = -Math.floor(range); i <= range; i++) {
    body += `<path d="M8 ${sy(i)}H392" stroke="var(${i ? '--grid' : '--ink-soft'})"/>`;
  }
  for (const [f, color = 'var(--pink)', dash = ''] of curves) {
    const path = curvePath((x) => (Math.abs(f(x)) <= range ? f(x) : NaN), { sx, sy }, -columns, columns);
    body += `<path d="${path}" fill="none" stroke="${color}" stroke-width="3.500" stroke-dasharray="${dash}"/>`;
  }
  for (const [x, y, name = '', color = 'var(--pink)', x0 = 0, y0 = 0] of arrows) {
    const [ax, ay, bx, by] = [sx(x0), sy(y0), sx(x), sy(y)];
    const length = Math.hypot(bx - ax, by - ay);
    const u = (bx - ax) / length;
    const v = (by - ay) / length;
    body += `<path d="M${ax} ${ay}L${bx - u * 9} ${by - v * 9}" stroke="${color}" stroke-width="4"/>
      <path d="M${bx} ${by}L${bx - u * 14 + v * 7} ${by - v * 14 - u * 7}L${bx - u * 14 - v * 7} ${by - v * 14 + u * 7}Z" fill="${color}"/>
      <text x="${bx + u * 14}" y="${by + v * 14 + 5}" text-anchor="middle">${name}</text>`;
  }
  return figureFrame(body + points.map((point) => pointHtml(point, { sx, sy })).join(''), label);
};

/** Bars from [name, value] pairs. */
const barFigure = ({ label, bars }) => {
  const highest = Math.max(...bars.map(([, value]) => value));
  const slot = 372 / bars.length;
  const body = bars.map(([name, value], i) => {
    const height = (value / highest) * 180;
    const x = 14 + slot * i;
    return `<rect x="${x + slot * 0.12}" y="${222 - height}" width="${slot * 0.76}" height="${height}" rx="8" fill="var(${i % 2 ? '--blue-mid' : '--pink-mid'})"/>
      <text x="${x + slot / 2}" y="${214 - height}" text-anchor="middle">${fmt(value, 3)}</text>
      <text x="${x + slot / 2}" y="243" text-anchor="middle">${name}</text>`;
  });
  return figureFrame(body.join(''), label);
};

/** Boxes joined by arrows, for pipelines and architectures. */
const flowFigure = ({ label, steps }) => {
  const rowHeight = 240 / steps.length;
  const body = steps.map((step, i) => {
    const y = 10 + rowHeight * i;
    const arrow = i
      ? `<path d="M200 ${y - 11}V${y + 1}M194 ${y - 5}L200 ${y + 2}L206 ${y - 5}" stroke="var(--ink-soft)" stroke-width="3" fill="none"/>`
      : '';
    return `${arrow}<rect x="50" y="${y + 4}" width="300" height="${rowHeight - 16}" rx="13" fill="var(${i % 2 ? '--blue-soft' : '--pink-soft'})"/>
      <text x="200" y="${y + rowHeight / 2 + 1}" text-anchor="middle">${step}</text>`;
  });
  return figureFrame(body.join(''), label);
};
