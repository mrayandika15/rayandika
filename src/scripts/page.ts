import { cut } from './cut';
import { turns } from './turns';
// The top bar takes the colours of the screen under it, and on phones it steps aside while you read down.
const $$ = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)];
const bar = document.querySelector<HTMLElement>('.bar')!, call = document.querySelector<HTMLElement>('.call'), grounds = $$('[data-ground]').filter(e => e !== bar), covers = $$('.stage');
let was = scrollY, waiting = false;
function look() {
  waiting = false;
  const y = scrollY, line = bar.offsetHeight / 2, under = grounds.filter(e => { const r = e.getBoundingClientRect(); return r.top <= line && r.bottom > line; }).at(-1);
  if (under) bar.dataset.ground = under.dataset.ground;
  if (Math.abs(y - was) > 6 || y < 80) { bar.classList.toggle('away', y > was && y > 80); was = y; }
  // the hire button at the bottom of a phone hides while a full screen with its own button is showing
  call?.classList.toggle('away', y < 80 || covers.some(e => { const r = e.getBoundingClientRect(); return !e.closest('.open') && r.top < innerHeight * .8 && r.bottom > innerHeight * .4; }));
}
const later = () => { if (!waiting) { waiting = true; requestAnimationFrame(look); } };
addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); look();
bar.addEventListener('focusin', () => bar.classList.remove('away'));

// Links to a project screen go there with one soft cut instead of a long scroll.
$$<HTMLAnchorElement>('.dock a').forEach(link => link.addEventListener('click', event => { event.preventDefault(); cut(link); }));

// The home page moves one screen at a time (scroll-snap-type in global.css), with or without the live 3D. Fingers, keys and the scroll bar need nothing more than that.
// A wheel does: one notch is too short to leave a screen, and a trackpad would roll on through several. So one turn is one screen, or one step in a screen that is taller than the window.
// The browser asks only once, at the first event of a swipe, whether the page takes it over. That one is often crooked or empty, so everything that is not clearly sideways (back and forward) counts.
const root = document.documentElement;
if (root.classList.contains('snap')) {
  const screens = $$('main > section'), turn = turns();
  addEventListener('wheel', event => {
    const { deltaX, deltaY, deltaMode, timeStamp } = event, notch = Math.abs((event as unknown as { wheelDeltaY?: number }).wheelDeltaY ?? 0) / 10; // a slow notch on a Mac is only 4 pixels, but 120 here
    if (!event.cancelable || event.ctrlKey || Math.abs(deltaX) > Math.abs(deltaY) * 2 || (visualViewport?.scale ?? 1) > 1.01 || getComputedStyle(root).scrollSnapType === 'none' || document.querySelector('.menu:popover-open, .cinema[open]')) return;
    event.preventDefault(); if (!deltaY) return;
    if (root.classList.contains('wait')) { turn(Math.sign(deltaY) * 1e3, timeStamp, performance.now()); return; } // this turn opens the page, it does not leave the first screen
    const way = turn(Math.sign(deltaY) * Math.max(Math.abs(deltaY) * [1, 40, innerHeight][deltaMode], notch), timeStamp, performance.now()); if (!way) return;
    const boxes = screens.map(e => e.getBoundingClientRect()), at = Math.max(0, boxes.findLastIndex(r => r.top < 8)), here = boxes[at], left = way > 0 ? here.bottom - innerHeight : -here.top;
    scrollBy({ top: left > 60 ? way * Math.min(left, innerHeight * .9) : way > 0 ? here.bottom : Math.max(boxes[at - 1]?.top ?? 0, here.top - innerHeight), behavior: 'smooth' });
  }, { passive: false, capture: true }); // first in line, so it still sees whether the loading screen is up
}

const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', () => navigator.clipboard.writeText(copy.dataset.copy!).then(() => 'Link copied.', () => 'Copying did not work. The link is behind the LinkedIn button.').then(text => { document.querySelector('[role=status]')!.textContent = text; }));
}

// Live 3D: behind the loading screen it starts as soon as the still picture is there. Elsewhere it comes last: after the page is complete on computers, after the first touch or scroll on phones.
if (root.classList.contains('live') && document.querySelector('[data-face], [data-s]')) {
  const tell = (part: number) => dispatchEvent(new CustomEvent('progress3d', { detail: part })); let started = false;
  // @ts-ignore plain JavaScript module
  const go = () => { if (!started) { started = true; import('../3d/show.js').then(show => show.start(tell)).catch(() => tell(1)); } };
  if (matchMedia('(pointer: coarse)').matches) ['scroll', 'touchstart', 'keydown'].forEach(name => addEventListener(name, go, { once: true, passive: true }));
  else if (root.classList.contains('wait')) { setTimeout(go, 1000); document.querySelector<HTMLImageElement>('.face img')?.decode().then(go, go); }
  else { const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 200)); if (document.readyState === 'complete') idle(); else addEventListener('load', idle); }
}
