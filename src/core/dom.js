/* DOM shortcuts. */
const $ = (selector) => document.querySelector(selector);

const createEl = (tag, className, html) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (html != null) element.innerHTML = html;
  return element;
};

/** Blend two [r, g, b] colours; t = 0 gives `from`, t = 1 gives `to`. */
const mixColor = (from, to, t) => `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * t))})`;
