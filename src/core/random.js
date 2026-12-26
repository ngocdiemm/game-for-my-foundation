/* Random numbers. Every problem draws fresh numbers, so no two rounds are the same. */
const random = Math.random;
const randInt = (min, max) => min + Math.floor(random() * (max - min + 1));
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
