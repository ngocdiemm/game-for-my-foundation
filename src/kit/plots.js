/* Plots drawn as SVG. createPlot: axes from 0 to 1. createAxes: free ranges with ticks.
   createPlane: coordinate plane with the origin in the middle. */
const PLOT = { left: 40, top: 12, width: 350, height: 308 };
const PLOT_CLIP = `x="${PLOT.left}" y="${PLOT.top}" width="${PLOT.width}" height="${PLOT.height}" viewBox="${PLOT.left} ${PLOT.top} ${PLOT.width} ${PLOT.height}"`;
const plotX = (v) => PLOT.left + PLOT.width * v;
const plotY = (v) => PLOT.top + PLOT.height * (1 - v);

const TICK_STYLE = 'style="font-size:11px;fill:var(--ink-soft)"';
/* Background map: probability 0 is blue, probability 1 is pink. */
const MAP_COLORS = [
  [196, 224, 251],
  [255, 203, 222],
];
const MAP_SIZE = { width: 70, height: 62 };

const createPlot = (context, xLabel, yLabel, hasMap) => {
  const canvasHtml = `<canvas width="${MAP_SIZE.width}" height="${MAP_SIZE.height}"></canvas>`;
  const root = createEl(
    'div',
    'plot',
    `${hasMap ? canvasHtml : ''}<svg viewBox="0 0 400 360">
      <rect x="${PLOT.left}" y="${PLOT.top}" width="${PLOT.width}" height="${PLOT.height}" rx="10" fill="${hasMap ? 'none' : '#fff'}" stroke="var(--line)" stroke-width="2"/>
      <text x="215" y="346" text-anchor="middle">${xLabel}</text>
      <text transform="translate(24 166) rotate(-90)" text-anchor="middle">${yLabel}</text>
      <g></g></svg>`,
  );
  context.stage.append(root);
  const svg = root.querySelector('svg');
  const layer = root.querySelector('g');

  return {
    svg,
    draw: (html) => (layer.innerHTML = html),
    /** Pointer event to [x, y] in 0..1. */
    at: (event) => {
      const box = svg.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * 400;
      const y = ((event.clientY - box.top) / box.height) * 360;
      return [
        clamp((x - PLOT.left) / PLOT.width, 0, 1),
        clamp((PLOT.top + PLOT.height - y) / PLOT.height, 0, 1),
      ];
    },
    /** Colour the background with probability(x, y). */
    fill: (probability) => {
      const { width, height } = MAP_SIZE;
      const canvas = root.querySelector('canvas').getContext('2d');
      const image = canvas.createImageData(width, height);
      for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
          const p = probability((i + 0.5) / width, 1 - (j + 0.5) / height);
          const offset = (j * width + i) * 4;
          for (let channel = 0; channel < 3; channel++) {
            image.data[offset + channel] = MAP_COLORS[0][channel] * (1 - p) + MAP_COLORS[1][channel] * p;
          }
          image.data[offset + 3] = 255;
        }
      }
      canvas.putImageData(image, 0, 0);
    },
  };
};

/** About 7 round tick values between min and max. */
const niceTicks = (min, max) => {
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100].find((s) => (max - min) / s <= 7) || 200;
  const ticks = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(v);
  return ticks;
};

const createAxes = (context, [xMin, xMax], [yMin, yMax], xLabel, yLabel) => {
  const plot = createPlot(context, xLabel, yLabel);
  const sx = (v) => plotX((v - xMin) / (xMax - xMin));
  const sy = (v) => plotY((v - yMin) / (yMax - yMin));
  const xTicks = niceTicks(xMin, xMax).map(
    (v) => `<text x="${sx(v)}" y="332" text-anchor="middle" ${TICK_STYLE}>${fmt(v)}</text>`,
  );
  const yTicks = niceTicks(yMin, yMax).map(
    (v) =>
      `<path d="M40 ${sy(v)}H390" stroke="var(--grid)"/><text x="37" y="${sy(v) + 4}" text-anchor="end" ${TICK_STYLE}>${fmt(v)}</text>`,
  );
  const ticks = [...xTicks, ...yTicks].join('');

  return {
    sx,
    sy,
    svg: plot.svg,
    at: (event) => {
      const [x, y] = plot.at(event);
      return [xMin + x * (xMax - xMin), yMin + y * (yMax - yMin)];
    },
    draw: (html) => plot.draw(`${ticks}<svg ${PLOT_CLIP}>${html}</svg>`),
    curve: (f, color, from = xMin, to = xMax, width = 3.5, dash = '') => {
      let path = '';
      for (let i = 0; i <= 140; i++) {
        const x = from + ((to - from) * i) / 140;
        path += `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${clamp(sy(f(x)), -400, 800).toFixed(1)}`;
      }
      return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
    },
  };
};

const createPlane = (context, range, caption) => {
  const root = context.stage.appendChild(createEl('div'));
  if (caption) context.stage.append(createEl('p', 'cap', caption));
  const sx = (v) => 200 + (v * 184) / range;
  const sy = (v) => 184 - (v * 172) / range;

  let grid = '';
  const step = range > 6 ? 2 : 1;
  for (let i = -Math.floor(range); i <= range; i++) {
    if (i % step) continue;
    grid += `<path d="M${sx(i)} 12V356M16 ${sy(i)}H384" stroke="var(${i ? '--grid' : '--ink-soft'})" stroke-width="${i ? 1 : 1.6}"/>`;
    if (i) grid += `<text x="${sx(i)}" y="${sy(0) + 15}" text-anchor="middle" ${TICK_STYLE}>${fmt(i)}</text>`;
  }

  return {
    sx,
    sy,
    w: root,
    draw: (html) =>
      (root.innerHTML = `<svg viewBox="0 0 400 368"><rect x="6" y="4" width="388" height="360" rx="12" fill="#fff"/>${grid}<svg x="6" y="4" width="388" height="360" viewBox="6 4 388 360">${html}</svg></svg>`),
    arrow: (x, y, color, label = '', x0 = 0, y0 = 0, width = 4) => {
      const [ax, ay, bx, by] = [sx(x0), sy(y0), sx(x), sy(y)];
      const length = Math.hypot(bx - ax, by - ay);
      if (length < 3) return dot(bx, by, 5, color);
      const u = (bx - ax) / length;
      const v = (by - ay) / length;
      const shaft = `<path d="M${ax} ${ay}L${bx - u * 9} ${by - v * 9}" stroke="${color}" stroke-width="${width}"/>`;
      const head = `<path d="M${bx} ${by}L${bx - u * 14 + v * 7} ${by - v * 14 - u * 7}L${bx - u * 14 - v * 7} ${by - v * 14 + u * 7}Z" fill="${color}"/>`;
      const text = `<text x="${bx + u * 13 - v * 2}" y="${by + v * 13 + 5}" text-anchor="middle" style="fill:${color};font-size:16px">${label}</text>`;
      return shaft + head + (label ? text : '');
    },
    curve: (f, color, from = -range, to = range, width = 3.5, dash = '') => {
      let path = '';
      let isDrawing = false;
      for (let i = 0; i <= 160; i++) {
        const x = from + ((to - from) * i) / 160;
        const y = f(x);
        if (!Number.isFinite(y) || Math.abs(y) > range * 3) {
          isDrawing = false;
          continue;
        }
        path += `${isDrawing ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
        isDrawing = true;
      }
      return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
    },
  };
};
