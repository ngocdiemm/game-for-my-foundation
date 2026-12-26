/* DOM shortcuts. */
const $ = (selector) => document.querySelector(selector);

const createEl = (tag, className, html) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (html != null) element.innerHTML = html;
  return element;
};
