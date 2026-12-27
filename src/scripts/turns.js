/**
 * Tells when a wheel or a trackpad starts a new turn: 1 is down, -1 is up, 0 is nothing new.
 * It wants every wheel event: how many pixels, when it happened, and when the page got to it (both in ms).
 * One turn moves one screen. A trackpad keeps rolling for a second or more after the fingers are gone, so whatever follows a turn
 * only counts again after a pause, when it goes the other way, or when it gets clearly faster.
 */
export function turns() {
  let last = -1e4, seen = -1e4, start = -1e4, free = 0, way = 0, sum = 0, low = 0;
  return (/** @type {number} */ pixels, /** @type {number} */ time, /** @type {number} */ now) => {
    const gap = time - last, late = last - start > 400, speed = Math.abs(pixels) / Math.max(12, gap); // in the first moments the fingers may still speed up
    const same = Math.sign(pixels) === way; // fingers that shake send a pixel or two the other way: that says nothing about the speed
    // after a hold-up of the page its events come all at once: that is no pause
    if (Math.min(gap, now - seen) > 150 || (same && late && speed > low * 2 + .5)) way = sum = 0;
    if (same) low = late ? Math.min(low, speed) : speed; last = time; seen = now;
    if (Math.sign(pixels) === way) { sum = 0; return 0; }
    sum += pixels;
    if (Math.abs(sum) < 12 || now < free) return 0; // too light a touch, or the screen before is still arriving
    start = time; free = now + 650; way = Math.sign(sum); sum = 0; return way;
  };
}
