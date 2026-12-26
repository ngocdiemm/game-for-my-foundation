/* Random numbers. Every level draws fresh numbers, so no two rounds are the same. */
const random = Math.random;
const randInt = (min, max) => min + Math.floor(random() * (max - min + 1));
const randFloat = (min, max) => min + random() * (max - min);
const randNonZero = (min, max) => {
  let value;
  do value = randInt(min, max);
  while (!value);
  return value;
};
const pick = (list) => list[randInt(0, list.length - 1)];

/** Fisher-Yates shuffle that leaves the input untouched. */
const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** One draw from N(0, 1), by the Box-Muller method. */
const gaussian = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
