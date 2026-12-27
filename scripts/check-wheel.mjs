// One turn of the wheel or one swipe on a trackpad must move exactly one screen, however long the trackpad keeps rolling afterwards.
import assert from 'node:assert/strict';
import { turns } from '../src/scripts/turns.js';

// A swipe: the fingers speed up to `peak` (pixels per ms) for `push` ms, then the trackpad rolls out. Trackpads send whole pixels, `every` ms.
const swipe = (at, peak, { push = 120, roll = 325, every = 1000 / 60, way = 1 } = {}) => {
  const events = []; let rest = 0;
  for (let t = every; t < push + roll * 9; t += every) {
    rest += every * (t < push ? peak * t / push : peak * Math.exp((push - t) / roll));
    const whole = Math.trunc(rest); rest -= whole; if (whole) events.push([whole * way, at + t]);
  }
  return events;
};
// A second swipe stops the rolling of the one before.
const after = (...swipes) => swipes.flatMap((events, i) => events.filter(([, t]) => !swipes[i + 1] || t < swipes[i + 1][0][1] - 30));
// A busy page gets several events as one: their pixels together, the time of the last.
const merged = (events, n) => { const out = []; for (let i = 0; i < events.length; i += n) { const group = events.slice(i, i + n); out.push([group.reduce((sum, [px]) => sum + px, 0), group.at(-1)[1]]); } return out; };
// A page that stands still for a while gets the first event late, then all others as one.
const stuck = (events, from, ms) => {
  const held = events.filter(([, t]) => t >= from && t < from + ms); if (!held.length) return events;
  return [...events.filter(([, t]) => t < from), [...held[0], from + ms], ...merged(held.slice(1), 999).map(([px, t]) => [px, t, from + ms + 1]), ...events.filter(([, t]) => t >= from + ms)];
};
const notches = (n, gap, px = 100, at = 0) => Array.from({ length: n }, (_, i) => [px, at + i * gap]);
const moves = events => { const turn = turns(); return events.map(([px, t, now = t + 5]) => turn(px, t, now)).filter(Boolean); };
let count = 0; const expect = (name, events, wanted) => { count++; assert.deepEqual(moves(events), wanted, name); };

for (const every of [1000 / 60, 1000 / 120]) for (const peak of [.3, .6, 1, 2, 4, 8]) for (const push of [60, 120, 250, 380]) for (const roll of [200, 325, 500]) {
  const one = swipe(0, peak, { push, roll, every }), name = `${peak} px/ms, pushed ${push} ms, rolling ${roll}, every ${every.toFixed(1)} ms`;
  expect(`one swipe: ${name}`, one, [1]); expect(`one swipe up: ${name}`, one.map(([px, t]) => [-px, t]), [-1]);
  for (const n of [2, 3, 5]) expect(`one swipe on a busy page, ${n} at once: ${name}`, merged(one, n), [1]);
  for (const from of [30, 300, 660, 900, 1300]) for (const ms of [120, 250, 600]) expect(`one swipe, page stuck for ${ms} ms after ${from}: ${name}`, stuck(one, from, ms), [1]);
}
for (const peak of [1.5, 3, 6]) for (const gap of [700, 850, 1000, 1500, 2500]) {
  expect(`two swipes, ${gap} ms apart, ${peak} px/ms`, after(swipe(0, peak), swipe(gap, peak)), [1, 1]);
  expect(`down, then up, ${gap} ms apart, ${peak} px/ms`, after(swipe(0, peak), swipe(gap, peak, { way: -1 })), [1, -1]);
  expect(`three swipes, ${gap} ms apart, ${peak} px/ms`, after(swipe(0, peak), swipe(gap, peak), swipe(2 * gap, peak)), [1, 1, 1]);
}
// Fingers that shake: now and then a pixel or two the other way.
const shaky = (events, n, px) => events.flatMap(([p, t], i) => i % n ? [[p, t]] : [[p, t], [-px * Math.sign(p), t + 2]]);
for (const peak of [1, 3, 8]) for (const n of [2, 4, 7]) for (const px of [1, 2, 5, 9]) {
  expect(`one swipe with fingers that shake, ${px} px back every ${n} events, ${peak} px/ms`, shaky(swipe(0, peak), n, px), [1]);
  expect(`two swipes with fingers that shake, ${px} px back every ${n} events, ${peak} px/ms`, shaky(after(swipe(0, peak), swipe(1000, peak)), n, px), [1, 1]);
}
expect('one notch', notches(1, 0), [1]);
expect('one slow notch on a Mac', notches(1, 0, 12), [1]);
expect('one flick of the wheel, five notches', notches(5, 40), [1]);
expect('a second notch while the screen is still arriving', notches(2, 300), [1]);
expect('two flicks of the wheel', [...notches(5, 40), ...notches(5, 40, 100, 900)], [1, 1]);
expect('a notch every second', notches(4, 1000), [1, 1, 1, 1]);
expect('fingers that only rest on the trackpad', [[1, 0], [1, 40], [-1, 90], [2, 130], [1, 200]], []);
expect('a light touch now and then', Array.from({ length: 20 }, (_, i) => [3, i * 400]), []);
console.log(`Wheel check passed: ${count} ways to turn it.`);
