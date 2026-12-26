/* Small maths helpers shared by lessons and levels. */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
/** Sample standard deviation (divides by n - 1). */
const stdDev = (list) => {
  const m = mean(list);
  return Math.sqrt(list.reduce((sum, v) => sum + (v - m) ** 2, 0) / (list.length - 1));
};

const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const choose = (n, k) => Math.round(factorial(n) / factorial(k) / factorial(n - k));

/** Standard normal CDF, Abramowitz and Stegun approximation 26.2.17. */
const normalCdf = (z) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const density = 0.39894228 * Math.exp((-z * z) / 2);
  const tail =
    density *
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - tail : tail;
};

/** Most steps that binary search needs for n sorted items. */
const searchSteps = (n) => Math.ceil(Math.log2(n + 1));

/* Polynomials are arrays of coefficients, highest power first. */
const polyValue = (coefficients, x) => coefficients.reduce((sum, k) => sum * x + k, 0);
const polyDerivative = (coefficients) =>
  coefficients.slice(0, -1).map((k, i) => k * (coefficients.length - 1 - i));
