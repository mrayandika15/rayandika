// Everything three.js leaves to the first drawing is done here, ahead of time, so the page never stands still.
// The browser is asked for all programs at once and builds them in the background. As soon as one is there, the graphics card
// gets to know it in a tiny picture, one program at a time, with the page free in between.
import * as THREE from './assets/three.module.js';
let turn = Promise.resolve(); // face and objects take turns on the card: a question to it waits for whatever it is doing, also for the other one
const { port1, port2 } = new MessageChannel(), next = []; port1.onmessage = () => next.shift()();
const tick = () => new Promise(ok => { next.push(ok); port2.postMessage(0); }), pause = () => document.hidden ? tick() : new Promise(ok => setTimeout(ok, 5)); // tick: like setTimeout(0), without its delay

// The files of the 3D also stay in the browser's own storage, so a later visit downloads none of them. Their names change with their content: what is stored is never out of date, and a new version replaces the old one
export async function file(url) {
  let box, res; const name = u => new URL(u).pathname.split('/').pop().split('.')[0];
  if (import.meta.env.PROD) try { box = await caches.open('3d'); res = await box.match(url, { ignoreVary: true }); } catch {} // not every browser allows it, for example in a private window
  if (res) return res; res = await fetch(url); if (!res.ok) throw Error(`${res.status} ${url}`);
  box?.put(url, res.clone()).then(() => box.keys()).then(all => all.forEach(r => { if (r.url !== String(url) && name(r.url) === name(url)) box.delete(r); })).catch(() => {}); return res;
}

// text: parts of the shaders that only this renderer changes. The face and the objects share one copy of three.js, so a change must never stay behind for the other
export function prepare(r, text) {
  for (const name of ['compile', 'render']) { const run = r[name].bind(r), S = THREE.ShaderChunk, own = {}; for (const k in text) own[k] = S[k]; r[name] = (...a) => { Object.assign(S, text); try { return run(...a); } finally { Object.assign(S, own); } }; }
  const gl = r.getContext(), known = new Set(), shade = {}, small = new THREE.WebGLRenderTarget(1, 1); r.capabilities.getMaxAnisotropy(); // asked early: later the answer would have to wait for the card
  // asks for the programs of a scene. target: where it will be drawn, lamps: another scene that lights it. Both change the program
  const ask = (scene, cam, target = null, lamps = null) => { const was = r.getRenderTarget(); r.setRenderTarget(target); const all = r.compile(scene, cam, lamps); r.setRenderTarget(was); return [...all]; };
  const programs = materials => materials.flatMap(m => [...r.properties.get(m).programs.values()]);
  const built = async materials => { for (const p of programs(materials)) while (!p.isReady()) await pause(); };
  // draws alone on the card and tells how many milliseconds that took, without holding up the page while the card works
  const time = draw => turn = turn.then(async () => {
    const t = performance.now(); draw(); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    do await tick(); while (gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED && !gl.isContextLost()); gl.deleteSync(f); return performance.now() - t;
  });
  // Is this computer quick enough for a picture? One good try out of five counts: the card is slow while it wakes up or has other work
  const quick = async (draw, ms) => { for (let i = 0; i < 5; i++) if (await time(draw) < ms) return true; return false; };

  // The light that objects reflect: a dark room with softboxes [x,y,z, width,height, brightness, colour]. A map is handed out empty and painted later, because painting needs programs too
  const maker = new THREE.PMREMGenerator(r), cube = maker._cubeMapGenerator, eye = cube._cubeCamera.children[0], empty = [], own = []; maker._setSize(256);
  function map(boxes, ground, blur) {
    const s = new THREE.Scene(), t = maker._allocateTarget(); s.background = ground;
    for (const [x, y, z, w, h, b, c = 0xffffff] of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(b), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    if (!own.length) { own.push(...ask(s, eye, t)); cube.render = (_, __, m) => { cube._boxMesh.material = m; own.push(...ask(cube._boxMesh, eye, t)); }; maker._getSourceTarget(true); maker._blur(t, blur); maker._applyPMREM(t); delete cube.render; } // three.js names three programs of its own here, without drawing
    empty.push(() => { maker._allocateTarget = () => t; maker.fromScene(s, blur); delete maker._allocateTarget; }); return t.texture;
  }

  return {
    ask, built, time, quick, map,
    // asks for a whole scene. Shadows need one simple material per kind of mesh, whatever the picture on it
    scene(scene, cam) {
      const kinds = new Map(); scene.traverse(o => { if (!o.isMesh || !o.castShadow) return; const { side } = [o.material].flat()[0], m = o.customDepthMaterial ||= shade[[side, !!o.isInstancedMesh, !!o.instanceColor]] ||= Object.defineProperty(new THREE.MeshDepthMaterial(), 'map', { get: () => null, set() {} }); m.side = [1, 0, 2][side]; kinds.set(m, o); });
      const list = [...kinds].map(([m, o]) => Object.create(o, { material: { value: m } })), shadows = ask({ traverse: f => list.forEach(f), traverseVisible() {} }, cam, small, { traverseVisible: f => scene.traverseVisible(f) }); ask(scene, cam); return shadows;
    },
    // paints what waits to be painted, then shows the scene to the card. A new program takes it 20 to 100 ms, so a step holds one of those, or many objects without any.
    // Hidden and distant objects take part too, or they would stall the page on the day they appear. rest(ms, share of the work) hands the page back
    async warm(scene, draw, rest, needs) {
      await built([...needs, ...own]); while (empty.length) await rest(await time(empty.shift()));
      const was = [], steps = [], plain = [[]]; scene.traverse(o => {
        if (o.isLight) return; was.push([o, o.visible, o.frustumCulled, o.count, o.layers.mask]); o.visible = true; if (!o.isMesh) return; o.frustumCulled = false; if (o.isInstancedMesh) o.count ||= 1; o.layers.set(1);
        const materials = [o.material].flat(), keys = materials.flatMap(m => programs([m]).map(p => [p.id, m.transparent, m.blending].join())).filter(k => !known.has(k)); keys.forEach(k => known.add(k));
        if (keys.length) steps.push([o]); else { if (plain.at(-1).length > 39) plain.push([]); plain.at(-1).push(o); }
      });
      steps.push(...plain); for (const list of steps) {
        const materials = list.flatMap(o => o.material); await built(materials);
        await rest(await time(() => { programs(materials).forEach(p => { p.getUniforms(); p.getAttributes(); }); list.forEach(o => o.layers.set(0)); draw(); list.forEach(o => o.layers.set(1)); }), 1 / steps.length);
      }
      for (const [o, visible, frustumCulled, count, mask] of was) { Object.assign(o, { visible, frustumCulled }); if (o.isInstancedMesh) o.count = count; o.layers.mask = mask; }
    },
  };
}
