// A small photo studio on top of three.js.
// Each frame averages a few samples; every sample moves the lamps, the lens and the sub-pixel a little.
// While something moves: 2 samples. When it stops: samples keep adding up to SPP, so shadows, blur and edges turn photo-soft.
import * as THREE from './assets/three.module.js';
import { prepare } from './prepare.js';
const POINTS = 5, S = THREE.ShaderChunk, swap = (s, a, b) => { const t = s.replace(a, b); if (t === s) throw Error('shader text changed: ' + a); return t; };
const text = {
  lights_fragment_maps: swap(S.lights_fragment_maps, 'irradiance += getIBLIrradiance( geometryNormal );', 'irradiance += getIBLIrradiance( geometryNormal ) * 0.12;'), // the dome lamp (with real shadows) does this job
  // the dome lamp is one far light that jumps round the sky per sample: keep its soft light, drop its shine (it would flash on glossy floors while moving)
  lights_fragment_begin: swap(S.lights_fragment_begin, /(DirectionalLight directionalLight;)([\s\S]*?#pragma unroll_loop_end)/, '$1\n\tvec3 shine = reflectedLight.directSpecular;$2\n\treflectedLight.directSpecular = shine;'),
  // soft shadow edge: a ring of points, turned once per pixel instead of once per point, so every material is prepared faster
  shadowmap_pars_fragment: swap(S.shadowmap_pars_fragment, /shadow = \(\s*texture\([\s\S]*?\) \* 0\.2;/, 'vec2 t = vec2( cos( phi ), sin( phi ) ); mat2 turn = mat2( t.x, t.y, -t.y, t.x ); shadow = (' + Array.from({ length: POINTS }, (_, k) => { const r = Math.sqrt((k + .5) / POINTS), g = k * 2.399963229728653; return `texture( shadowMap, vec3( shadowCoord.xy + turn * vec2( ${(r * Math.cos(g)).toFixed(7)}, ${(r * Math.sin(g)).toFixed(7)} ) * radius, shadowCoord.z ) )`; }).join(' + ') + `) / ${POINTS}.;`),
};
export { THREE };
export const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setPixelRatio(1); R.info.autoReset = false; R.debug.checkShaderErrors = import.meta.env.DEV;
// one canvas for all objects, as large as the largest picture. It only ever grows: a change of size holds up the page
const grow = (w, h) => { const c = R.domElement; if (c.width < w || c.height < h) R.setSize(Math.max(c.width, w), Math.max(c.height, h), false); }; { const k = Math.min(devicePixelRatio, 2); grow(Math.ceil(innerWidth * k), Math.ceil(innerHeight * k)); }

const G = 1.32471795724474602596, fr = x => x - Math.floor(x), r2 = (i, k) => [fr(.5 + k * .3819 + (i + 1) / G), fr(.5 + k * .7236 + (i + 1) / G / G)], disc = ([u, v]) => [Math.sqrt(u) * Math.cos(6.28318 * v), Math.sqrt(u) * Math.sin(6.28318 * v)];
const V = (x, y, z) => new THREE.Vector3(x, y, z), tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
tri.frustumCulled = false; const qs = new THREE.Scene().add(tri), qc = new THREE.Camera();
const pass = (u, fs) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, depthTest: false, depthWrite: false });
const mixM = pass({ a: null, b: null, w: 1 }, 'uniform sampler2D a,b;uniform float w;void main(){ivec2 p=ivec2(gl_FragCoord.xy);gl_FragColor=mix(texelFetch(a,p,0),min(texelFetch(b,p,0),vec4(9.)),w);}');
const outM = pass({ a: null, res: new THREE.Vector2(), ex: 1, vig: .3, lift: 0, film: 1, sat: 1 }, `uniform sampler2D a;uniform vec2 res;uniform float ex,vig,lift,film,sat;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 fc(vec3 x){return mix(1.-exp(-x),clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),film);}
void main(){vec2 q=gl_FragCoord.xy/res-.5;vec3 c=max(texelFetch(a,ivec2(gl_FragCoord.xy),0).rgb,0.)*ex*(1.-vig*smoothstep(.25,.95,length(q*vec2(1.15,1.))));
float l=dot(c,vec3(.2126,.7152,.0722)),t=fc(vec3(l)).x;c=mix(c*t/max(l,1e-5),fc(c),.62);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,sat);float m=max(c.r,max(c.g,c.b));if(m>1.)c=t+(c-t)*(1.-t)/max(m-t,1e-4);
c=pow(max(c,0.),vec3(1./2.2))*(1.-lift)+lift+(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+71.)-1.)*.012;gl_FragColor=vec4(c,1.);}`);

// one set of buffers per picture size: a small one while moving, the full one when still. The mirror has the same format as the picture, or the card would prepare every material twice
const pool = new Map(), full = { type: R.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; let owner = null;
function buffers(w, h) {
  const k = `${w}x${h}`; let b = pool.get(k); if (b) return b; if (pool.size > 3) { const [o, x] = pool.entries().next().value; [x.rt, x.mt, ...x.acc].forEach(t => t.dispose()); pool.delete(o); }
  b = { rt: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), mt: new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.HalfFloatType, samples: 4 }), acc: [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, full)) }; pool.set(k, b); return b;
}

const kit = prepare(R, text), quads = [mixM, outM].flatMap(m => { tri.material = m; return kit.ask(qs, qc); });
// softboxes seen in reflections only: [x,y,z, width,height, brightness, colour]
export const softboxes = (list, ground = 0) => kit.map(list, new THREE.Color(ground, ground, ground), .012);

export class Stage {
  // def: { bg, env, spots:[{pos,to,r,I,angle,far}], dome:{I,r,at,fn}, mirror:{rough,y}, ex, vig, film, lens, update(p,stage) -> {pos,to,focus,fov} }
  constructor(def) {
    Object.assign(this, { ex: 1, vig: .35, film: 1, lift: 0, sat: 1, lens: 0, spots: [] }, def); const s = this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .5, 400); this.vcam = new THREE.PerspectiveCamera();
    s.background = new THREE.Color(...[def.bg ?? 0].flat().length === 3 ? def.bg : [def.bg ?? 0, def.bg ?? 0, def.bg ?? 0]); s.fog = new THREE.Fog(s.background, ...(def.fog || [1e4, 2e4])); s.environment = def.env || null; 
    for (const l of this.spots) { l.pos = V(...l.pos); l.to = V(...l.to); const o = l.o = new THREE.SpotLight(l.c ?? 0xffffff, l.I, 0, l.angle ?? .5, l.pen ?? 1, 2); o.target.position.copy(l.to); o.castShadow = true; o.shadow.mapSize.set(1024, 1024); o.shadow.camera.near = l.near ?? 2; o.shadow.camera.far = l.far ?? 120; o.shadow.normalBias = l.nb ?? .02; o.shadow.bias = l.bias ?? -.0004; o.shadow.radius = 2; s.add(o, o.target); }
    if (this.dome) { const d = this.dome, o = d.o = new THREE.DirectionalLight(d.c ?? 0xffffff, 1); d.at = V(...(d.at || [0, 0, 0])); const c = o.shadow.camera, r = d.r; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 4; o.castShadow = true; o.shadow.mapSize.set(1024, 1024); o.shadow.normalBias = d.nb ?? .04; o.shadow.bias = -.0006; o.shadow.radius = 2.5; o.target.position.copy(d.at); s.add(o, o.target); }
    // every scene has the same lamps (the ones it does not need stay dark) and fog (out of reach where there is none), so all scenes share their programs
    s.add(new THREE.HemisphereLight(...(def.sky || [0, 0, 0]))); for (let i = this.spots.length; i < 3; i++) { const o = new THREE.SpotLight(0, 0); o.castShadow = true; o.shadow.autoUpdate = false; s.add(o); }
    this.n = 0; this.tags = [];
  }
  // floor that mirrors the scene; reflections spread with distance because the mirror itself wobbles per sample. A lamp seen in metal is cut at 9 as in the picture itself, or it leaves a lonely dot
  mirrorFloor(mat, strength, y = 0) {
    const u = this.mir = { mT: { value: null }, mM: { value: new THREE.Matrix4() }, mS: { value: strength } };
    mat.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vMir;uniform mat4 mM;').replace('#include <project_vertex>', '#include <project_vertex>\nvMir=mM*modelMatrix*vec4(transformed,1.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMir;uniform sampler2D mT;uniform float mS;').replace('#include <opaque_fragment>', 'float fz=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),5.);outgoingLight+=min(texture2DProj(mT,vMir).rgb,9.)*mS*mix(.12,1.,fz);\n#include <opaque_fragment>'); };
    const f = this.floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), mat); f.position.y = this.my = y; f.receiveShadow = true; this.scene.add(f); return f;
  }
  ask() { this.shadows = kit.scene(this.scene, this.cam); return this; } // for all programs of this scene, the browser builds them in the background
  async ready(rest) { this.w = 48; this.h = 30; this.pose(this.rest); await kit.warm(this.scene, () => { this.b = buffers(48, 30); this.sample(0); }, rest, [...quads, ...this.shadows]); }
  quick(p, q) { return kit.quick(() => this.draw(p, 2, true, q), 24); } // draws, and tells whether this computer can do that in every frame
  pose(p) { // place everything for progress p, remember the clean camera
    const c = this.view = this.update(p, this), a = this.w / this.h, least = this.wide ? 1.6 : .8; this.cam.aspect = a; this.cam.fov = a < least ? Math.atan(Math.tan(c.fov * Math.PI / 360) * least / a) * 360 / Math.PI : c.fov; // squarer or taller screen: step back, so nothing is lost at the sides
    this.cam.position.copy(c.pos); this.cam.up.set(0, 1, 0); this.cam.lookAt(c.to); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); this.P0 = this.cam.projectionMatrix.clone();
    if (c.shift) { this.P0.elements[8] -= c.shift[0]; this.P0.elements[9] -= c.shift[1]; } this.right = V(1, 0, 0).applyQuaternion(this.cam.quaternion); this.up = V(0, 1, 0).applyQuaternion(this.cam.quaternion); this.fwd = V(0, 0, -1).applyQuaternion(this.cam.quaternion); this.D = c.focus.clone().sub(c.pos).dot(this.fwd);
  }
  project(v) { const q = v.clone().applyMatrix4(this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert()).applyMatrix4(this.P0); return [(q.x * .5 + .5), (.5 - q.y * .5), q.z]; }
  sample(i) {
    const cam = this.cam, c = this.view, { rt, mt, acc } = this.b, live = i < 2, soft = live ? .5 : 1; let k = 1;
    for (const l of this.spots) { l.o.shadow.radius = live ? 5 : 2; const [a, b] = disc(r2(i, k++)), d = l.to.clone().sub(l.pos).normalize(), x = V(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x); l.o.position.copy(l.pos).addScaledVector(x, a * l.r * soft).addScaledVector(y, b * l.r * soft); }
    if (this.dome) { const d = this.dome, [u, v] = r2(i, 11), y = .04 + .96 * u, s = Math.sqrt(1 - y * y), w = V(s * Math.cos(6.28318 * v), y, s * Math.sin(6.28318 * v)); d.o.position.copy(d.at).addScaledVector(w, d.r * 2); d.o.intensity = 6.28318 * d.I * (d.fn ? d.fn(w) : 1); }
    const [lx, ly] = disc(r2(i, 5)), A = this.lens * (live ? .3 : 1), dx = lx * A, dy = ly * A, [jx, jy] = r2(i, 3), P = cam.projectionMatrix.copy(this.P0), e = P.elements;
    e[8] += -e[0] * dx / this.D - (jx - .5) * 2 / this.w; e[9] += -e[5] * dy / this.D - (jy - .5) * 2 / this.h; cam.projectionMatrixInverse.copy(P).invert(); cam.position.copy(c.pos).addScaledVector(this.right, dx).addScaledVector(this.up, dy); cam.updateMatrixWorld();
    if (this.mir) {
      const [a, b] = disc(r2(i, 8)), g = this.mirror?.rough ?? .02, n = V(a * g, 1, b * g).normalize(), o = V(...(this.mirror?.at || [0, 0, 0])); o.y = this.my; const vc = this.vcam, rf = v => v.clone().sub(o).reflect(n).add(o);
      vc.position.copy(rf(cam.position)); vc.up.copy(this.up).reflect(n); vc.lookAt(rf(cam.position.clone().add(this.fwd))); vc.projectionMatrix.copy(P); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
      this.mir.mM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(P).multiply(vc.matrixWorldInverse); this.floor.visible = false; this.mir.mT.value = null; R.setRenderTarget(mt); R.render(this.scene, vc); this.floor.visible = true; this.mir.mT.value = mt.texture; R.shadowMap.autoUpdate = false;
    }
    R.setRenderTarget(rt); R.render(this.scene, cam); R.shadowMap.autoUpdate = true;
    tri.material = mixM; mixM.uniforms.a.value = acc[0].texture; mixM.uniforms.b.value = rt.texture; mixM.uniforms.w.value = 1 / (i + 1); R.setRenderTarget(acc[1]); R.render(qs, qc); acc.reverse();
  }
  // draw `count` more samples at progress p into the 2D canvas of this stage; q < 1 renders fewer pixels while things move
  draw(p, count, moved, q = 1) {
    const cw = this.canvas.width, ch = this.canvas.height, w = Math.round(cw * q), h = Math.round(ch * q); grow(w, h);
    if (moved || owner !== this || q !== this.q) { this.n = 0; owner = this; this.q = q; this.w = w; this.h = h; this.b = buffers(w, h); this.pose(p); } if (moved) this.shown = 4;
    R.info.reset(); for (let k = 0; k < count; k++) this.sample(this.n++);
    if (!moved) { if (this.n < this.shown) return; this.shown = this.n; } // the last picture stays until the new one is finer
    const u = outM.uniforms; tri.material = outM; u.a.value = this.b.acc[0].texture; u.res.value.set(w, h); u.ex.value = this.ex; u.vig.value = this.vig; u.lift.value = this.lift; u.film.value = this.film; u.sat.value = this.sat; R.setRenderTarget(null); R.setViewport(0, 0, w, h); R.render(qs, qc); (this.ctx ||= this.canvas.getContext('2d', { alpha: false })).drawImage(R.domElement, 0, R.domElement.height - h, w, h, 0, 0, cw, ch);
  }
}
