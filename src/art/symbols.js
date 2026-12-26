/* Small marks used inside plots and scores. Returned as SVG strings. */
const COLOR_PINK = 'var(--pink)';
const COLOR_BLUE = 'var(--blue)';

const heart = (x, y, radius, fill, stroke = '#fff', width = 1.5) =>
  `<path d="M0 .9C-1.7-.3-.95-1.15-.45-.95-.15-.9 0-.55 0-.55s.15-.35.45-.4C.95-1.15 1.7-.3 0 .9Z" transform="translate(${x} ${y}) scale(${radius * 1.1})" fill="${fill}" stroke="${stroke}" stroke-width="${width / radius}"/>`;

const dot = (x, y, radius, fill, stroke = '#fff', width = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;

/** Class 1 is a pink heart, class 0 a blue dot, so the classes differ in shape and colour. */
const marker = (isPositive, x, y, radius = 7, stroke, width) =>
  isPositive
    ? heart(x, y, radius + 1, COLOR_PINK, stroke, width)
    : dot(x, y, radius - 1, COLOR_BLUE, stroke, width);

const starIcon = (isOn, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.2 6.9 7.5.9-5.5 5.1 1.4 7.4L12 18.1l-6.6 3.7 1.4-7.4L1.3 9.3l7.5-.9Z" fill="${isOn ? 'var(--butter)' : '#fff'}" stroke="${isOn ? 'var(--star-line)' : 'var(--blue-mid)'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const starRow = (count, size) => [1, 2, 3].map((k) => starIcon(count >= k, size)).join('');
