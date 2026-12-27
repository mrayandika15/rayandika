// The lines on the right are a map of the page. A swell runs along them in step with the scroll and comes to rest on the screen you are on, where it grows while the 3D object opens.
// The lines lean over towards the mouse. The one you point at shows its screen in a small picture, and with a click that picture opens to the full window.
import { cut } from './cut';
const root = document.documentElement, rail = document.querySelector<HTMLElement>('.rail')!, box = rail.firstElementChild as HTMLElement;
const [tip, film, pictures, names] = ['.tip', '.film', '.film > div', '.names > div'].map(q => rail.querySelector<HTMLElement>(q)!);
const links = [...rail.querySelectorAll('a')], screens = links.map(a => document.querySelector<HTMLElement & { play?: number }>(a.hash)!), end = links.length - 1;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); }, hill = (far: number, wide: number) => Math.exp(-((far / wide) ** 2));
const towards = (from: number, to: number, dt: number, ms: number) => calm.matches || Math.abs(to - from) < 1e-3 ? to : to + (from - to) * Math.exp(-dt / ms);

// Every line: where it stands, counted in screens, and how long it is now (1 is the full length).
const PARTS = 9, MARGIN = 4, lines = Array.from({ length: end * PARTS + MARGIN * 2 + 1 }, (_, k) => {
  const at = (k - MARGIN) / PARTS, long = Number.isInteger(at), e = long ? links[at].querySelector('i')! : document.createElement('i');
  if (!long) { e.className = 'short'; e.style.top = `${(at + .5) / (end + 1) * 100}%`; box.append(e); }
  return { e, ink: long ? links[at] : e, at, long, size: 0, dark: false };
});

// the lines of text themselves: the paragraph around them is often much wider
const words = (e: Element) => { const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange(), found: DOMRect[] = []; while (walk.nextNode()) { range.selectNodeContents(walk.currentNode); found.push(...range.getClientRects()); } return found; };
let right = 0, top = 0, row = 90, hit = 44, high = 36, wide = 130, bar = 90, tops: number[] = [], edges: number[] = [], widths: number[] = [], full: boolean[] = [];
function measure() {
  const r = box.getBoundingClientRect(), most = root.scrollHeight - innerHeight, button = document.querySelector<HTMLElement>('.bar .btn');
  right = r.right; top = r.top; row = links[0].offsetHeight; hit = links[0].offsetWidth; high = names.firstElementChild!.getBoundingClientRect().height; wide = pictures.getBoundingClientRect().width; bar = button ? button.offsetTop + button.offsetHeight : 0;
  edges = screens.map(e => e.getBoundingClientRect().top + scrollY); tops = edges.map(y => Math.min(y, most)); widths = [...names.children].map(e => (e as HTMLElement).offsetWidth);
  // on which screens does the name end up on top of something you want to read or press? There it leaves at once
  const edge = right - parseFloat(getComputedStyle(tip).right);
  full = screens.map((e, i) => [...words(e), ...[...e.querySelectorAll('.glass, .btn')].map(c => c.getBoundingClientRect())].some(b => { const y = b.top + scrollY - tops[i] - top - row * (i + .5); return b.width > 0 && b.right > edge - widths[i] && y < high / 2 && y + b.height > -high / 2; }));
  wake();
}
const place = (y: number) => { const i = clamp(tops.findLastIndex(t => t <= y + 1), 0, end); return i === end ? end : i + clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i])); };
const light = (y: number) => screens[Math.max(0, edges.findLastIndex(t => t <= y))].dataset.ground === 'light'; // the right half of the split screen is black
const held = (at: number) => { const i = Math.round(at), d = (at - i) * 2; return i + Math.sign(d) * Math.abs(d) ** 3 / 2; }; // a line holds on to a mouse near it, then lets go at once

let here = -1, was = 0, stir = 0, now = -1, played = 1, born = 0, height = scrollY, settled = 0; // the swell: where it is, how fast the page turns, the screen you are on
let mouse: [number, number] | null = null, nudged = 0, chosen = -1, lens = 0, near = 0, spot = 0, open = 0, until = 0; // the mouse, the line with the keyboard focus, where the lines lean over and how much, the name and its picture
let last = 0, busy = 0, running = false;
// The big picture of the screen you point at is fetched and unpacked right away, so with a click it is there from the first frame.
let ready = -1; const prepare = (i: number) => { if (i !== ready) for (const img of screens[ready = i].querySelectorAll<HTMLImageElement>('.pic img, .face img')) { img.loading = 'eager'; img.decode().catch(() => {}); } };
const wake = () => { busy = performance.now(); if (!running) { running = true; last = busy; requestAnimationFrame(frame); } };

function frame(t: number) {
  const dt = clamp(t - last, 1, 50), y = scrollY, goal = place(y), at = Math.round(goal), play = screens[at].play ?? 1; last = t;
  if (here < 0) here = was = spot = goal;
  if (Math.abs(y - height) > innerHeight * .9 && !calm.matches) settled = t + 280; height = y; // after a cut the lines keep their colour until the new screen has reached the edge
  if (at !== now) { links[now]?.removeAttribute('aria-current'); links[now = at].setAttribute('aria-current', 'location'); }
  here = towards(here, goal, dt, 55); const speed = clamp(Math.abs(here - was) / dt * 700); was = here; stir = towards(stir, speed, dt, speed > stir ? 50 : 240);

  const reach = mouse ? (mouse[1] - top) / row - .5 : -9, level = mouse && reach > -.6 && reach < end + .6, point = chosen >= 0 || (level && mouse![0] < hit), lean = point ? 1 : level ? ease((130 - mouse![0]) / 90) : 0;
  if (lean) lens = near < .02 ? held(clamp(chosen >= 0 ? chosen : reach, 0, end)) : towards(lens, held(clamp(chosen >= 0 ? chosen : reach, 0, end)), dt, 55);
  near = towards(near, lean, dt, lean > near ? 70 : 200);

  let moving = here !== goal || stir > .004 || near !== lean || play !== played; played = play;
  for (const l of lines) {
    const grown = born && t > born + (l.at + .5) * 90 ? 1 : 0, rest = hill(l.at - here, .2) * (.55 + .45 * ease(play)) * (1 - .3 * stir), turn = hill(l.at - here, .44) * .85 * stir, bow = hill(l.at - lens, .5) * 1.25 * near;
    const base = l.long ? .34 : .18, to = grown * (base + (1 - base) * Math.max(rest, turn, bow)), size = towards(l.size, to, dt, to > l.size ? 45 : 170), dark = t < settled ? l.dark : light(y + top + (l.at + .5) * row);
    if (size !== l.size) { l.size = size; l.e.style.transform = `scaleX(${size.toFixed(4)})`; l.e.style.opacity = clamp(size * 2.1).toFixed(3); moving = true; }
    if (dark !== l.dark) { l.dark = dark; l.ink.classList.toggle('k', dark); }
  }

  // The name goes with the swell and rolls over to the next one half way. On the line you point at a picture of that screen unfolds. Once you are there the name leaves.
  const other = Math.round(lens) !== at; if (point && other) prepare(Math.round(lens));
  const hover = point && (other || t < nudged + 900), turning = born && stir > (full[at] ? .4 : .06), hint = born && t > born + 800 && t < born + 2400 && !full[at]; if (turning && !full[at]) until = t + 1000;
  const on = !!born && !!(hover || turning || hint || (t < until && !full[at])), to = point ? lens : turning || hint || !tip.classList.contains('on') ? here : spot;
  spot = tip.classList.contains('on') ? towards(spot, to, dt, point ? 30 : 1) : to; open = towards(open, on && point && other ? 1 : 0, dt, 90);
  const i = clamp(Math.floor(spot), 0, end), roll = calm.matches ? Math.round(spot) : i + ease((spot - i - .3) / .4), text = widths[i] + (widths[Math.min(end, i + 1)] - widths[i]) * (roll - i);
  const w = text + Math.max(0, wide + 14 - text) * open, h = high + (wide + 7) * open, mid = clamp(top + (spot + .5) * row, bar + 12 + h / 2, innerHeight - 14 - h / 2);
  tip.style.width = `${w.toFixed(1)}px`; tip.style.height = `${h.toFixed(1)}px`; tip.style.transform = `translate(${(-near * 10).toFixed(1)}px,${(mid - top - h / 2).toFixed(1)}px)`;
  names.style.transform = `translateY(${(-roll * high).toFixed(1)}px)`; pictures.style.transform = `translateY(${(-roll * wide).toFixed(1)}px)`;
  tip.classList.toggle('on', on); tip.classList.toggle('k', light(y + mid));

  if (moving || on || open !== 0) busy = t;
  if (t - busy < 1200 || (born && t < born + 2600)) requestAnimationFrame(frame); else running = false;
}

addEventListener('scroll', wake, { passive: true });
addEventListener('pointermove', e => { const close = e.pointerType === 'mouse' && right - e.clientX < 160; if (close || mouse) { mouse = close ? [right - e.clientX, e.clientY] : null; nudged = performance.now(); wake(); } }, { passive: true });
root.addEventListener('pointerleave', () => { mouse = null; wake(); });
links.forEach((a, i) => {
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { chosen = i; wake(); } }); a.addEventListener('blur', () => { chosen = -1; wake(); });
  a.addEventListener('click', event => {
    event.preventDefault(); const r = film.getBoundingClientRect(), k = r.height / innerHeight, change = cut(a); if (!change || open < .5) return;
    root.classList.add('dive'); change.finished.finally(() => { root.classList.remove('dive'); tip.classList.remove('bare'); });
    change.ready.then(() => { tip.classList.add('bare'); root.animate({ // the new screen starts as small as the picture and takes its place: only the name stays behind
      transform: [`translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) scale(${k})`, 'none'], clipPath: [`inset(0 ${(innerWidth - r.width / k) / 2}px round ${14 / k}px)`, 'inset(0 0 round 0px)'],
    }, { duration: 620, easing: 'cubic-bezier(.32, .72, 0, 1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
  });
});

rail.hidden = false; const size = new ResizeObserver(measure); size.observe(document.body); size.observe(names); addEventListener('resize', measure); measure();
// The lines draw themselves once the loading screen has opened. With a mouse the small pictures come along, so the first one you point at is not empty.
const arrive = () => { if (!root.classList.contains('wait')) { born ||= performance.now() + 250; if (matchMedia('(hover: hover)').matches) for (const img of film.querySelectorAll('img')) img.loading = 'eager'; wake(); return true; } };
if (!arrive()) new MutationObserver((_, me) => { if (arrive()) me.disconnect(); }).observe(root, { attributeFilter: ['class'] });
