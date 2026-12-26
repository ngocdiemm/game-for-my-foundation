/* Turning numbers into text. All output uses a real minus sign (−). */
/** Shortest form: rounds to `digits` and drops trailing zeros. */
const fmt = (value, digits = 2) => {
  const rounded = Math.round(value * 10 ** digits) / 10 ** digits;
  return String(Object.is(rounded, -0) ? 0 : rounded).replace('-', '−');
};

const sigmoidText = (z) => fmt(sigmoid(z), 3);
const vectorText = (vector) => `(${vector.map((x) => fmt(x)).join(', ')})`;
