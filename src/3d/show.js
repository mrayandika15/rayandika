// Puts live 3D on top of the still pictures. The site never needs it: when anything here fails, the pictures stay.
const root = document.documentElement, $$ = (q, e = document) => [...e.querySelectorAll(q)], z = ms => new Promise(r => { if (ms || !document.hidden) return setTimeout(r, ms); const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); // browsers slow timers down in a tab nobody sees, messages not: there the 3D gets ready just as fast
const step = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const phone = matchMedia('(max-width:760px),(max-aspect-ratio:6/5)'), touch = matchMedia('(pointer:coarse)').matches; // same query as the phone layout in global.css
const SAMPLES = 160; // a still picture keeps getting softer until this many
const mouse = [0, 0]; if (!touch) addEventListener('pointermove', e => { mouse[0] = e.clientX / innerWidth * 2 - 1; mouse[1] = e.clientY / innerHeight * 2 - 1; mouseMoved = now(); }, { passive: true });
// Preparing something new can hold the screen for a moment. Behind the loading screen that does not matter, but once it is full (ready) nothing may disturb the opening.
// Afterwards it only happens while the page is calm, without scrolling or mouse. The still picture is there anyway, so even what is in view waits for a pause: at most 30 times as long as the last piece of work took (cost, in ms).
const now = () => performance.now(), loading = () => root.classList.contains('wait'); let moved = 0, mouseMoved = 0, dark = 0, ready = false;
for (const n of ['scroll', 'wheel', 'touchmove']) addEventListener(n, () => { moved = now(); }, { passive: true });
const opening = () => { if (loading()) { dark = now(); return ready; } return dark && now() - dark < 1250; };
const rest = async (cost = 30, near = () => true) => { const t = now(); await z(0); while (opening() || (!loading() && now() - Math.max(moved, mouseMoved) < 150 && (now() - t < cost * 30 || !near()))) await z(30); };
const stages = []; let last = 0, motion = .62, still = 1, slow = 0, lag = 0, head = null, lost = false;

// ---------- the objects ----------
const pixels = s => { const r = s.canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio, phone.matches ? 2 : 1.5), w = Math.round(r.width * k), h = Math.round(r.height * k); if (w && h && (w !== s.canvas.width || h !== s.canvas.height)) { s.canvas.width = w; s.canvas.height = h; s.wide = !phone.matches; s.dirty = true; } };
// An object plays by itself once its screen has arrived (p from 0 to 1), then it rests. Out of sight it closes again, ready for the next visit.
// Only the opening of a case study (top) follows the scroll: it closes a little while the page slides over it.
const covers = s => { const r = s.el.getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight; }; // how much of the window its screen takes
const slid = s => s.rest * (1 - .55 * step(0, innerHeight, scrollY));
const tags = s => s.tag && s.tags.forEach((t, i) => { const e = s.tag[i]; if (!e) return; const [x, y] = s.project(t.at()), r = s.box.getBoundingClientRect(); e.style.opacity = step(.7, .9, s.p); e.style.transform = `translate(${x * r.width}px,${y * r.height - 11}px)`; });
async function object(el, s, step) {
  const box = el.querySelector('.pic'), canvas = document.createElement('canvas'), move = s.update; canvas.setAttribute('aria-hidden', 'true'); box.append(canvas);
  s.update = (p, me) => { const c = move.call(s, p, me); if (!s.wide && el.dataset.s === 'docs') c.shift = [-.08 * s.h / s.w, 0]; return c; }; // phone: the quote moves left so its books fit
  Object.assign(s, { el, box, canvas, rest: +el.dataset.rest, top: el.classList.contains('open'), who: 'Mina' }); if (s.access) s.open = [...s.access.Mina];
  const names = $$('.tags span', el); if (names.length) s.tag = s.tags.map(t => names.find(n => n.dataset.t === t.n));
  pixels(s); await s.ready(step); pixels(s); s.on = covers(s) > .2; s.p = s.top ? slid(s) : s.on ? s.rest : 0; while (!await s.quick(s.p, motion) && motion > .35) motion *= .8; tags(s); s.dirty = true; stages.push(s); new ResizeObserver(() => pixels(s)).observe(canvas); await z(document.hidden ? 0 : 30); if (!s.p) canvas.style.transition = 'none'; box.classList.add('on'); // who is looking at the finished picture keeps it. Out of sight the object waits closed: no blend of the two
  const who = el.querySelector('.who'); if (who) { const say = el.querySelector('[aria-live]'), can = { Mina: 'Mina opens Sales, Food expo and Skills. Finance stays locked, for Mina and for her AI.', Alex: 'Alex opens Finance, Sales and Skills. Food expo stays locked.', Sam: 'Sam opens Sales, Food expo and Skills. Finance stays locked.' }; who.hidden = false; who.onclick = e => { const b = e.target.closest('button'); if (!b) return; s.who = b.textContent; say.textContent = can[s.who]; $$('button', who).forEach(c => c.setAttribute('aria-pressed', c === b)); }; }
}
function objects(dt, turning) {
  let busy = false; const seen = stages.filter(s => { const n = covers(s); if (n > .6) s.on = true; else if (n < .1 && s.on && !s.top) { s.on = false; s.p = 0; s.dirty = true; } return n > 0; });
  for (const s of seen) {
    if (s.top) { const g = slid(s), d = g - s.p; s.p = Math.abs(d) < 4e-4 ? g : s.p + d * Math.min(1, dt * .009); } else if (s.on) s.p = Math.min(1, s.p + dt / s.time);
    let m = s.dirty || s.p !== s.was; if (s.p !== s.was) moved = now(); s.was = s.el.play = s.p; s.dirty = false; // the lines on the right grow along with it (rail.ts)
    if (s.access) s.open = s.open.map((v, i) => { const w = s.access[s.who][i], e = w - v; if (Math.abs(e) < 1e-3) { if (e) m = true; return w; } m = true; return v + e * Math.min(1, dt * .007); });
    if (s.look) s.look = s.look.map((v, i) => { const e = mouse[i] - v; if (Math.abs(e) < 3e-3) return v; m = true; return v + e * Math.min(1, dt * .0045); });
    if (m) { s.draw(s.p, 2, true, motion); tags(s); busy = true; }
  }
  if (busy) { if (dt > 24 && dt < 200 && ++slow > 12 && motion > .35) { motion *= .8; slow = 0; } return true; } // slow machine: fewer pixels while moving
  slow = Math.max(0, slow - 1); if (opening() || loading() || turning || now() - moved < 160) return;
  const s = seen.find(s => s.shown < SAMPLES) || stages.find(s => s.dirty || s.shown < 32); // the page stands still: let the photo develop, then the ones out of sight, so they arrive finished
  if (s) { if (dt > 50 && dt < 500 && ++lag > 8 && still > .5) { still *= .8; lag = 0; } s.draw(s.p, 1, s.dirty, still); s.was = s.p; s.dirty = false; }
}

// ---------- the face: one model that moves to whichever screen shows it ----------
async function portrait(first, step, got) {
  const { face } = await import('./face.js'), f = await face(first, step, got), c = f.canvas, me = head = { f, box: null, yaw: 0, pitch: 3, turn: 0, quiet: 0, late: 0 };
  Object.entries({ tabindex: 0, role: 'slider', 'aria-label': 'Turn the 3D portrait', 'aria-valuemin': -180, 'aria-valuemax': 180 }).forEach(a => c.setAttribute(...a));
  c.onpointerdown = e => { if (e.button) return; const x0 = e.clientX, t0 = me.turn; c.setPointerCapture(e.pointerId); c.onpointermove = m => { me.turn = t0 + (m.clientX - x0) * -.45; }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; }; };
  c.onkeydown = e => { const d = { ArrowLeft: -12, ArrowRight: 12, Home: -me.turn }[e.key]; if (d) { me.turn += d; e.preventDefault(); } };
  c.addEventListener('webglcontextlost', () => { head = null; me.box?.classList.remove('on'); c.remove(); }); // phones take graphics memory back at times: the picture returns
  place(first); portraits(16); // the first frame prepares the graphics card, so it is drawn before anyone sees it
}
const aim = b => +b.dataset.yaw - 46 * step(0, -innerHeight, b.parentElement.getBoundingClientRect().top); // turns away while the page slides over it
function place(b) { const me = head; if (me.box === b) return; me.box?.classList.remove('on'); me.box = b; me.turn = 0; b.append(me.f.canvas); const r = b.getBoundingClientRect(); me.f.size(Math.round(b.clientWidth), Math.round(b.clientHeight)); me.yaw = aim(b); me.pitch = 3; me.force = true; requestAnimationFrame(() => b.classList.add('on')); return r; }
function portraits(dt, now = performance.now()) {
  const me = head, boxes = $$('[data-face]').map(b => { const r = b.getBoundingClientRect(); return [Math.min(r.bottom, innerHeight) - Math.max(r.top, 0), b]; }).sort((a, b) => b[0] - a[0]); if (!(boxes[0]?.[0] > 0)) return;
  if (boxes[0][1] !== me.box) place(boxes[0][1]);
  if (me.f.size(Math.round(me.box.clientWidth), Math.round(me.box.clientHeight))) me.force = true;
  const yaw = aim(me.box) + me.turn - mouse[0] * 9, pitch = 3 + mouse[1] * 4, e = Math.min(1, dt * .0065), dy = yaw - me.yaw, dp = pitch - me.pitch;
  if (me.force || Math.abs(dy) > .03 || Math.abs(dp) > .03) {
    me.yaw += dy * e; me.pitch += dp * e; me.f.view(me.yaw, me.pitch); me.f.draw(me.force); me.quiet = now; me.fine = me.force; me.force = false;
    if (dt > 24 && dt < 200 && ++me.late > 10) { me.f.ease(); me.late = 0; }
    const a = Math.round(((me.yaw + 180) % 360 + 360) % 360 - 180); me.f.canvas.setAttribute('aria-valuenow', a); me.f.canvas.setAttribute('aria-valuetext', `${Math.abs(a)} degrees ${a < 0 ? 'right' : 'left'}`); return true;
  }
  if (!me.fine && now - me.quiet > 160) { me.f.draw(true, false); me.fine = true; }
}

// ---------- start ----------
function frame(t) { const dt = Math.min(200, t - last); last = t; const turning = head && portraits(dt, t); objects(dt, turning); requestAnimationFrame(frame); }
// tell(0 to 1) hears how far it is: half of it is downloading and building, half is showing everything to the graphics card. The loading screen waits until everything is live
export async function start(tell = () => {}) {
  let face; try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) throw 'No fast WebGL here'; gl.getExtension('WEBGL_lose_context')?.loseContext();
    const gap = e => { const r = (e.dataset.s ? e : head?.box || e).getBoundingClientRect(); return Math.max(r.top - innerHeight, -r.bottom, 0); }, near = e => gap(e) < innerHeight, sort = list => list.sort((a, b) => gap(a) - gap(b));
    const scenes = $$('[data-s]'), todo = sort([...$$('[data-face]').slice(0, 1), ...scenes]), all = loading(); let sum = 0, had = 0, lib;
    const add = (e, n) => tell(Math.min(1, sum += n * (e.dataset.s ? .6 / scenes.length : .4))), step = (e, part) => (cost, share = 0) => { add(e, part * share); if (share) ahead(); return rest(cost, () => near(e)); };
    const load = () => lib ||= (async () => { await Promise.all([700, 800].map(w => document.fonts.load(`${w} 40px Manrope`))); const m = await import('./scenes.js'); (await import('./stage.js')).R.domElement.addEventListener('webglcontextlost', () => { lost = true; stages.forEach(s => { s.box.classList.remove('on'); $$('.who', s.el).forEach(w => { w.hidden = true; }); }); stages.length = 0; }); return m; })();
    const made = new Map(), make = e => made.get(e) || made.set(e, load().then(m => m[e.dataset.s]()).then(s => { add(e, .4); return s.ask(); })).get(e);
    // computers: as soon as the first one is on its way, the browser may build the programs of all others in the background
    let far; const ahead = () => { if (!touch) far ||= (async () => { for (const e of sort([...scenes])) { await rest(30, () => near(e)); await make(e); } })().catch(() => {}); };
    requestAnimationFrame(t => { last = t; frame(t); }); if (all) ahead();
    while (todo.length && !lost) { // one after the other, the closest first
      if (touch && !near(sort(todo)[0])) { window.done = true; await new Promise(r => addEventListener('scroll', r, { once: true, passive: true })); continue; } // phones only prepare what is about to be seen
      const e = sort(todo).shift(); if (e.dataset.s) await object(e, await make(e), step(e, .6));
      else { face = portrait(e, step(e, .4), n => { add(e, .6 * (n - had)); had = n; }).catch(e => console.warn('The portrait stays a picture.', e)); if (!loading()) await face; } // behind the loading screen the objects do not wait for its download
      await rest(30, () => todo.length && near(sort(todo)[0]));
    }
  } catch (e) { console.warn('Showing pictures instead of live 3D.', e); if (!stages.length) root.classList.remove('live'); }
  await face; ready = true; tell(1); window.done = true;
}
// one finished frame at scroll position y, for screenshots
window.shot = (y, n = 16) => { scrollTo({ top: y, behavior: 'instant' }); for (const s of stages) if (covers(s) > 0) { pixels(s); s.on = true; s.p = s.was = s.top ? slid(s) : 1; s.dirty = false; s.draw(s.p, n, true); tags(s); } if (head) { portraits(1e4); head.force = true; portraits(1e4); } };
