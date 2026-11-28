// A tiny seeded random generator (mulberry32) so a screenshot scene can be
// laid out the same way every time it is taken, while a real run still plays
// differently on every start.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function between(random, low, high) {
  return low + random() * (high - low);
}

export function chance(random, probability) {
  return random() < probability;
}
