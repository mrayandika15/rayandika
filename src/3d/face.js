// The 3D face. Same model, skin, hair and lights as the approved test page; only the backdrop is gone, so the page shows through.
import * as THREE from './assets/three.module.js';
import { file, prepare } from './prepare.js';
// rest() hands the page back between two pieces of work, got(0 to 1) hears how much of the model has arrived
export async function face(box, rest, got) {
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (x, y, z) => new THREE.Color().setRGB(x, y ?? x, z ?? x);
// ---------- data: arrives while the stage is being set up ----------
const load = (async () => { const res = await file(new URL('./assets/face.bin', import.meta.url)), size = +res.headers.get('content-length') || 17e5; let n = 0;
  return new Uint8Array(await new Response(res.body.pipeThrough(new TransformStream({ transform(c, out) { got(Math.min(1, (n += c.length) / size)); out.enqueue(c); } })).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); })(); load.catch(() => {});
let H, B;
// whole numbers, stored as corrections to a guess: the number before, or on a surface the fourth corner of a parallelogram with the triangle next door
function read({ o, n, c, b, s }, T = Float32Array, unsigned = false, near = null) {
  const a = new T(n * c), v = new Int32Array(n), sh = 32 - 8 * b, max = b === 1 ? 255 : 65535;
  for (let k = 0; k < c; k++) for (let i = 0, p = o + k * b * n; i < n; i++, p++) {
    let x = B[p]; if (b > 1) x |= B[p + n] << 8; if (b > 2) x |= B[p + 2 * n] << 16;
    const q = near ? near[i * 3] : -1; x = (x >>> 1 ^ -(x & 1)) + (q < 0 ? i && v[i - 1] : v[q] + v[near[i * 3 + 1]] - v[near[i * 3 + 2]]) << sh >> sh;
    v[i] = x; a[i * c + k] = (unsigned ? x & max : x) * s;
  }
  return a;
}
// a surface is stored as a walk from triangle to triangle: for every open edge 0 = nothing there, 1 = a new point, 2 = a known one (face-src/web.py writes it)
function walk({ t, k, r, p }) {
  const I = new Uint32Array(t * 3), near = new Int32Array(p.n * 3).fill(-1), known = read(r, Uint32Array), open = new Int32Array(t * 3 + 9); let i = 0, e = 0, at = k.o, top = 0, u = 0;
  const edge = (x, y, z) => { open[e++] = x; open[e++] = y; open[e++] = z; }, point = () => B[at++] === 1 ? top++ : known[u++];
  while (i < I.length) {
    if (!e) { const a = point(), b = point(), c = point(); I[i++] = a; I[i++] = b; I[i++] = c; edge(c, a, b); edge(b, c, a); edge(a, b, c); continue; }
    const z = open[--e], y = open[--e], x = open[--e]; if (!B[at]) { at++; continue; }
    if (B[at] === 1) { near[top * 3] = x; near[top * 3 + 1] = y; near[top * 3 + 2] = z; } const w = point(); I[i++] = y; I[i++] = x; I[i++] = w; edge(w, y, x); edge(x, w, y);
  }
  return [I, near];
}
function geo(m) {
  const g = new THREE.BufferGeometry(), [I, near] = walk(m), put = (name, e, unsigned) => { if (e) g.setAttribute(name, new THREE.BufferAttribute(read(e, Float32Array, unsigned, near), 3)); };
  g.setIndex(new THREE.BufferAttribute(I, 1)); put('position', m.p); put('data', m.d, true); put('tint', m.c, true); put('normal', m.n); if (!m.n) g.computeVertexNormals(); return g;
}
// ---------- stage ----------
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(box.clientWidth, box.clientHeight, false); // the final size at once: a change later would hold up the page
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 2, 400), kit = prepare(r, { shadowmap_pars_fragment: THREE.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\([\s\S]*?\) \* 0\.2;/, 'shadow = 0.; for (int i = 0; i < 16; i++) shadow += texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(i, 16, phi) * radius, shadowCoord.z)) / 16.;') }); // softer shadow edge without grain
r.debug.checkShaderErrors = import.meta.env.DEV;
const vp = { value: new THREE.Vector4() };
scene.environment = kit.map([[-7, 5, 7, 5, 7, 5, '#fff3e6'], [9, 1, 3, 2, 9, 2.4, '#e4eeff'], [0, 10, -1, 9, 5, 2.2, '#ffffff'], [-7, 3, -9, 3, 9, 4, '#e4eeff'], [8, 3, -8, 3, 9, 4, '#fff0e0']], C(.17, .16, .15), .04); scene.environmentIntensity = .56;
const lights = new THREE.Group(); scene.add(lights);        // lights stay with the viewer, like a head on a turntable
const light = (x, y, z, i, t) => { const l = new THREE.DirectionalLight(t, i); l.position.set(x, y, z); lights.add(l, l.target); return l; };
const key = light(-34, 38, 50, 2.65, '#fff4e8'), fill = light(34, 4, 44, 1.25, '#eef2ff'), rimL = light(-46, 26, -40, 3., '#e6efff'), rimR = light(48, 22, -36, 3.2, '#fff0dc');
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -20, right: 20, top: 19, bottom: -21, near: 20, far: 130 }); key.shadow.bias = -.0004; key.shadow.normalBias = .08; key.shadow.radius = 10;
const head = new THREE.Group(); scene.add(head);
const add = (g, m, sh = true, to = head) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = true; to.add(o); return o; };
const P = o => new THREE.MeshPhysicalMaterial(o);
// ---------- small surface detail, painted once on the graphics card as seamless tiles ----------
const NOISE = `float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tn(vec2 p,float n,float k){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 j=mod(i+1.,n);i=mod(i,n);return mix(mix(hh(vec3(i,k)),hh(vec3(j.x,i.y,k)),f.x),mix(hh(vec3(i.x,j.y,k)),hh(vec3(j,k)),f.x),f.y);}`;
const paints = [], paint = (n, body) => { const t = new THREE.WebGLRenderTarget(n, n, { wrapS: 1000, wrapT: 1000, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, depthBuffer: false }), s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u;' + NOISE + body, depthTest: false })); m.frustumCulled = false; s.add(m); paints.push([kit.ask(s, cam, t), () => { r.setRenderTarget(t); r.render(s, cam); r.setRenderTarget(null); }]); return { value: t.texture }; };
const fine = matchMedia('(pointer: coarse)').matches ? 512 : 1024;
// 2 cm of skin: plates, grooves and pores (rg = slope, b = how deep, a = specks of pigment)
const uFine = paint(fine, `vec3 hs(vec2 c, float n, float k) { c = mod(c, n); return vec3(hh(vec3(c, k)), hh(vec3(c, k + 7.)), hh(vec3(c, k + 13.))); }
vec2 vor(vec2 p, float n, float k) { vec2 c = floor(p), f = fract(p); float a = 9., b = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j); float d = length(g + .1 + .8 * hs(c + g, n, k).xy - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return vec2(a, b); }
float pits(vec2 p, float n, float k, float lo, float hi, float some) { vec2 c = floor(p), f = fract(p); float s = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j); vec3 o = hs(c + g, n, k); if (o.z < some) { float R = mix(lo, hi, fract(o.z * 17.3)); s = max(s, smoothstep(R, R * .1, length(g + .2 + .6 * o.xy - f)) * (.45 + .55 * fract(o.z * 31.7))); } } return s; }
float gro(vec2 v) { vec2 a = vor(v * 23., 23., 1.), b = vor(v * 51., 51., 2.); return smoothstep(.32, 0., a.y - a.x) * .6 + smoothstep(.4, 0., b.y - b.x) * .4; }
float H(vec2 v) { return -.0042 * gro(v) - .0120 * pits(v * 21., 21., 3., .12, .27, .8); }
void main() { float e = 1. / 1024., h = H(u); gl_FragColor = vec4(.5 + .5 * clamp(vec2(H(u + vec2(e, 0.)) - h, H(u + vec2(0., e)) - h) / (2. * e), -1., 1.), clamp(pits(u * 21., 21., 3., .12, .27, .8) + .3 * gro(u), 0., 1.), pits(u * 6., 6., 5., .05, .16, .5)); }`);
// 5 cm of unevenness (rg = slope of soft bumps, ba = patches of blood and pigment)
const uSoft = paint(fine, `float H(vec2 v) { return tn(v * 25., 25., 1.) * .5 + tn(v * 65., 65., 2.) * .055 * 5. + tn(v * 135., 135., 3.) * .03 * 5.; }
void main() { float e = 1. / 1024., h = H(u); gl_FragColor = vec4(.5 + .5 * clamp(vec2(H(u + vec2(e, 0.)) - h, H(u + vec2(0., e)) - h) / (5. * e) * .08, -1., 1.), tn(u * 9., 9., 4.) * .5 + tn(u * 21., 21., 5.) * .3 + tn(u * 47., 47., 6.) * .2, tn(u * 7., 7., 7.) * .4 + tn(u * 17., 17., 8.) * .3 + tn(u * 60., 60., 9.) * .3); }`);
// 1.5 cm of twill (rg = slope, b = height, a = uneven dye)
const uWeave = paint(fine, `float H(vec2 v) { vec2 p = v * 48.; float r = floor(p.y), k = fract((p.x + r) / 3.); float up = smoothstep(0., .18, k) * smoothstep(.70, .52, k); return up * (.7 + .3 * sin(fract(p.y) * 3.1416)) * (.75 + .5 * hh(vec3(mod(r, 48.), 1., 2.))) + .35 * sin(fract(p.y) * 3.1416); }
void main() { float e = 1. / 1024., h = H(u); gl_FragColor = vec4(.5 + .5 * clamp(vec2(H(u + vec2(e, 0.)) - h, H(u + vec2(0., e)) - h) * 2.2, -1., 1.), h, tn(u * 9., 9., 1.) * .6 + tn(u * 48., 48., 2.) * .4); }`);
// ---------- skin and cloth: baked tone, openness, gloss (data) and pigment, blood, thinness (tint) ----------
const TRI = `vec4 tri(sampler2D t, vec3 p, vec3 w, out vec3 g) { vec4 a = texture2D(t, p.zy), b = texture2D(t, p.xz), c = texture2D(t, p.xy); vec2 A = a.rg * 2. - 1., B = b.rg * 2. - 1., D = c.rg * 2. - 1.; g = w.x * vec3(0., A.g, A.r) + w.y * vec3(B.r, 0., B.g) + w.z * vec3(D.r, D.g, 0.); return w.x * a + w.y * b + w.z * c; }`;
const swap = (s, pairs) => { for (const [a, b] of pairs) { if (typeof a === 'string' ? !s.includes(a) : !a.test(s)) throw Error('shader text changed: ' + a); s = s.replace(a, b); } return s; };
const patch = (m, key, vs, fs, uniforms = {}) => { m.customProgramCacheKey = () => key; m.onBeforeCompile = s => { Object.assign(s.uniforms, { uFine, uSoft }, uniforms); s.vertexShader = swap(s.vertexShader, vs); s.fragmentShader = swap(s.fragmentShader, fs); }; return m; };
const CH = THREE.ShaderChunk, AO = 'reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directDiffuse *= mix(1., ao, .5); reflectedLight.directSpecular *= mix(1., ao, .8);';
const skin = patch(P({ roughness: .60, specularIntensity: .44 }), 'skin', [['#include <common>', '#include <common>\nattribute vec3 data, tint; varying vec3 vD, vT, vP, vNo;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvD = data; vT = tint; vP = position; vNo = normal;']], [
  ['#include <common>', `#include <common>\nvarying vec3 vD, vT, vP, vNo; uniform sampler2D uFine, uSoft; uniform mat3 normalMatrix; vec3 gNs, gOut; float gThin, gOil;` + TRI],
  // light spreads under the skin: red the furthest, so it softens the edge of shadows and shines through thin parts
  ['#include <lights_physical_pars_fragment>', swap(CH.lights_physical_pars_fragment, [['reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;', 'PhysicalMaterial oil = material; oil.roughness = material.roughness * .5; reflectedLight.directSpecular += irradiance.g * mix(specularBRDF, BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, oil), gOil);'],
    ['reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', `vec3 wd = vec3(.25, .16, .12) * (1. + gThin), nl = mix(vec3(dot(geometryNormal, directLight.direction)), vec3(dot(gNs, directLight.direction)), vec3(.9, .55, .4)), wr = pow(saturate((nl + wd) / (1. + wd)), 1. + 1.4 * wd);
      float back = pow(saturate(dot(geometryViewDir, -normalize(directLight.direction + .35 * gNs))), 2.) * gThin * smoothstep(-.1, .4, dot(directLight.direction, gOut));
      reflectedLight.directDiffuse += (wr * diffuseBRDF + back * vec3(.15, .036, .019)) * directLight.color * (1. - F);`]])],
  ['#include <lights_fragment_begin>', swap(CH.lights_fragment_begin, [[/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/, 'float sf = $1; directLight.color *= pow(vec3(sf + 1e-4), vec3(.80, .97, 1.04));']])],
  ['#include <color_fragment>', `vec3 bw = pow(abs(normalize(vNo)), vec3(5.)), g1, g2; bw /= bw.x + bw.y + bw.z; float lip = smoothstep(.2, .9, vD.z) * step(vP.y, -5.8), nose = exp(-dot((vP - vec3(0., -4., 3.)) / vec3(2.4, 1.8, 2.4), (vP - vec3(0., -4., 3.)) / vec3(2.4, 1.8, 2.4))), cheek = exp(-dot((abs(vP) - vec3(3.6, 3.4, 1.5)) / vec3(2., 2., 3.), (abs(vP) - vec3(3.6, 3.4, 1.5)) / vec3(2., 2., 3.)));
    vec4 t1 = tri(uFine, lip > .5 ? vP * vec3(.62, .13, .3) : vP * .5, bw, g1), t2 = tri(uSoft, vP * .2, bw, g2); float por = (.45 + .75 * nose + .35 * cheek) * (1. - lip) * (1. - .6 * vT.z), cav = t1.b * por;
    float mel = vT.x + (t2.a - .5) * .28 + t1.a * .10 * (1. - lip), blo = vT.y + (t2.b - .5) * .20 * (1. - .5 * lip) - cav * .05;
    diffuseColor.rgb = vec3(.268, .131, .084) * exp(-(mel - .5) * vec3(.55, 1., 1.6) - (blo - .25) * .9 * vec3(.08, 1., .64)) * pow(vec3(max(vD.x, .55)), vec3(.95, 1.01, 1.03)) * min(1., vD.x / .55) * (1. - .30 * cav); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .010, .009), smoothstep(.75, .2, vD.x) * smoothstep(.3, -1.6, vP.z));`],
  ['#include <roughnessmap_fragment>', 'float moist = smoothstep(.5, .9, vD.z) * step(-3., vP.y), roughnessFactor = roughness - .20 * moist - .06 * lip - .06 * nose + .12 * (t2.a - .5) + .10 * cav; gThin = vT.z; gOil = .10 + .15 * nose + .04 * lip + .25 * moist;'],
  ['#include <normal_fragment_maps>', '{ gNs = normal; gOut = normalize(normalMatrix * vec3(sign(vP.x), 0., 0.)); vec3 gr = normalMatrix * (g1 * (lip > .5 ? vec3(.55, .12, .3) : vec3(por)) + g2 * .24 * (1. - .7 * lip)); normal = normalize(normal - (gr - dot(gr, normal) * normal)); }'],
  ['#include <aomap_fragment>', 'float ao = vD.y; reflectedLight.indirectDiffuse *= pow(vec3(ao), vec3(.93, 1.01, 1.04)); ' + AO + ' float sk = smoothstep(.1, .9, vD.x) * (1. - .6 * cav); reflectedLight.directSpecular *= sk; reflectedLight.indirectSpecular *= sk;'],]);
const raw = await load, hl = new DataView(raw.buffer).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))); B = raw.subarray(4 + hl); await rest();
add(geo(H.skin), skin); await rest(); add(geo(H.ears), skin); add(geo(H.cap), skin, false); await rest();
add(geo(H.shirt), patch(P({ side: 2, roughness: .9, sheen: 1, sheenRoughness: .45, sheenColor: C(.10, .097, .09), specularIntensity: .3 }), 'cloth', [['#include <common>', '#include <common>\nattribute vec3 data, tint; varying vec3 vD, vT, vP, vNo;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvD = data; vT = tint; vP = position; vNo = normal;']], [
  ['#include <common>', '#include <common>\nvarying vec3 vD, vT, vP, vNo; uniform sampler2D uSoft, uWeave; uniform mat3 normalMatrix; float ln(float d, float w) { float a = max(fwidth(d) * .8, .004); return smoothstep(w + a, max(w - a, 0.), abs(d)) * w / (w + a * .5); }' + TRI],
  ['#include <color_fragment>', `vec3 bw = pow(abs(normalize(vNo)), vec3(5.)), g1, g2; bw /= bw.x + bw.y + bw.z; bool over = vD.z > .15 && vD.z < .5; vec4 t1 = tri(uWeave, vP * (over ? .667 : 1.15), bw, g1), t2 = tri(uSoft, vP * .25, bw, g2);
    float e = vT.x * 4., yo = (vT.y - .5) * 6., ar = (vT.z - .5) * 6., groove = max(ln(yo, .045), ln(ar, .045)), dash = max(max(ln(e - .28, .022), ln(e - .95, .022)) * smoothstep(.25, .35, fract(vP.y * 2.7)) * step(e, 3.9), max(ln(yo + .28, .022) * smoothstep(.25, .35, fract(vP.x * 2.7)), ln(ar + .28, .022) * smoothstep(.25, .35, fract(vP.y * 2.7))));
    diffuseColor.rgb = vD.z > .5 ? vec3(.012, .0115, .011) * (1. - .6 * smoothstep(.1, .9, abs(sin(atan(vP.x, vP.z + 15.) * 110.)))) : over ? vec3(.037, .0365, .0325) * (.72 + .35 * t1.b + .25 * (t1.a + t2.a - 1.)) * (1. - .7 * groove) + .035 * dash : vec3(.0105, .0098, .0092) * (.8 + .4 * t1.b);
    diffuseColor.rgb *= vD.x;`],
  ['#include <normal_fragment_maps>', '{ vec3 gr = normalMatrix * (g1 * (over ? .5 : .3) + g2 * .16); normal = normalize(normal - (gr - dot(gr, normal) * normal)); }'],
  ['#include <aomap_fragment>', 'float ao = vD.y; reflectedLight.indirectDiffuse *= ao; ' + AO], ['#include <dithering_fragment>', 'gl_FragColor *= smoothstep(-29., -20.5, vP.y);']], { uWeave }));
// ---------- glasses ----------
const SHINE = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; // adds light only: the page behind stays visible
const lens = P({ color: '#000', roughness: .03, transparent: true, ...SHINE, depthWrite: false, envMapIntensity: .24, specularColor: C(.62, .58, 1) });
add(geo(H.wet), P({ color: '#000', roughness: .06, transparent: true, ...SHINE, depthWrite: false, envMapIntensity: .8 }), false);
{ const M = { black: P({ color: C(.0105, .0078, .0072), roughness: .36, clearcoat: .4, clearcoatRoughness: .24 }), arm: P({ color: C(.046, .044, .042), roughness: .42, clearcoat: .6, clearcoatRoughness: .2 }), silver: P({ color: C(.66, .63, .585), metalness: 1, roughness: .24 }), clear: P({ color: C(.55, .50, .44), roughness: .25, transparent: true, opacity: .34 }), lens };
  for (const k in M) { const o = add(geo(H.glasses[k]), M[k], k === 'black' || k === 'arm'); if (k === 'lens') { o.receiveShadow = false; o.renderOrder = 5; const t = add(o.geometry, new THREE.MeshBasicMaterial({ color: '#48463f', transparent: true, opacity: .14, depthWrite: false, toneMapped: false }), false); t.renderOrder = 4; }      // the glass takes a little colour and light away
    // only the arms throw a shadow: the rims would draw thin lines on the cheeks
    if (k === 'black' || k === 'arm') o.customDepthMaterial = new THREE.ShaderMaterial({ side: 2, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vP; void main() { if (vP.z > -3.) discard; gl_FragColor = vec4(1.); }' }); } }
// ---------- hair: every strand is a thin ribbon that follows its guide curve on the graphics card ----------
const phone = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 700, px = { value: .001 }, eye0 = { value: V() }, LD = [0, 1, 2, 3].map(() => V()), LI = [1, .3, 1.5, 1.7].map((k, i) => { const c = [key, fill, rimL, rimR][i].color; return V(c.r, c.g, c.b).multiplyScalar(k); });
const STRAND = `uniform float uPx, uW, uFat; uniform bool uSoft; uniform vec3 uEye; varying vec3 vT, vW; varying vec4 vL; varying float vS, vR, vA;
void ribbon(vec3 p, vec3 q, float w) { vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(q, 1.); vec3 t = b.xyz - a.xyz, s = normalize(cross(t, a.xyz) + 1e-6); vT = normalize(mat3(modelMatrix) * (q - p)); vW = (modelMatrix * vec4(p, 1.)).xyz; float o = max(uPx * -a.z, 1e-5); w *= uW * mix(.55, 1., smoothstep(25., 85., -a.z)); vA = clamp(w / o, uFat, 1.); a.xyz += s * position.y * max(w, uSoft ? o : o * uFat) * .5; gl_Position = projectionMatrix * a; }`;
// soft (fringe, brows, moustache, lashes): a hair thinner than a pixel gets paler, never wider, so the face looks the same on every screen
const strandMat = (vs, uniforms, shadow = false, soft = false, wide = 1) => new THREE.ShaderMaterial({ side: 2, transparent: soft, depthWrite: !soft,  uniforms: { uPx: shadow ? { value: 0 } : px, uW: { value: shadow ? 5 : wide }, uFat: { value: soft ? .015 : .52 }, uSoft: { value: soft }, uEye: eye0, uD: { value: LD }, uI: { value: LI }, ...uniforms }, vertexShader: STRAND + vs,
  fragmentShader: shadow ? 'void main() { gl_FragColor = vec4(1.); }' : `uniform bool uSoft; uniform vec3 uD[4], uEye; uniform vec3 uI[4], uTone; varying vec3 vT, vW; varying vec4 vL; varying float vS, vR, vA;
void main() { vec3 T = normalize(vT), E = normalize(uEye - vW); float tv = dot(T, E), sv = sqrt(max(0., 1. - tv * tv)); vec3 c = clamp(vL.x, 0., 1.) * .55 * uTone;
  for (int i = 0; i < 4; i++) { float tl = dot(T, uD[i]), sl = sqrt(max(0., 1. - tl * tl)), vis = clamp(vL.x + dot(vL.yzw, uD[i]), 0., 1.), sh = (vR - .5) * .16, a = sl * sv - tl * tv, b = sl * tv + tl * sv;
    float g = uSoft ? .4 : 1., k1 = a * cos(sh + .07) - b * sin(sh + .07), k2 = a * cos(sh - .12) - b * sin(sh - .12); c += uI[i] * vis * (uTone * (.34 * sl + .9 * pow(max(-dot(E, uD[i]), 0.), 3.)) + g * (.026 * pow(max(k1, 0.), 50.) + vec3(.0215, .0200, .0190) * pow(max(k2, 0.), 9.))); }
  gl_FragColor = vec4(c, uSoft ? vA : 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
function strip(seg, attrs, step = 1) {                        // one ribbon, repeated for every strand
  const g = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let i = 0; i <= seg; i++) { p.push(i / seg, -1, 0, i / seg, 1, 0); if (i < seg) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); let n = 0;
  for (const [k, [a, c]] of Object.entries(attrs)) { n = Math.floor(a.length / c / step); const b = step === 1 ? a : new Float32Array(n * c); if (step > 1) for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) b[i * c + j] = a[i * step * c + j]; g.setAttribute(k, new THREE.InstancedBufferAttribute(b, c)); }
  g.instanceCount = n; return g;
}
const HAIR = [], thin = h => HAIR.forEach(([m, n, w]) => { m.geometry.instanceCount = Math.round(n * h); m.material.uniforms.uW.value = w * h ** -.6; });       // fewer, slightly wider strands
const strands = (vs, uniforms, attrs, seg, step, shadowStep, soft) => { // step 3: every third strand, but wider, so a phone shows as much hair as a laptop
  const o = new THREE.Mesh(strip(seg, attrs, step), strandMat(vs, uniforms, false, soft, step > 1 ? step * (soft ? 1 : .8) : 1)); o.frustumCulled = false; head.add(o); if (shadowStep) HAIR.push([o, o.geometry.instanceCount, o.material.uniforms.uW.value]);
  if (shadowStep) { const s = new THREE.Mesh(strip(Math.min(seg, 9), attrs, shadowStep), new THREE.ShaderMaterial({ side: 2, vertexShader: 'void main() { gl_Position = vec4(2., 2., 2., 1.); }', fragmentShader: 'void main() { discard; }' })); s.customDepthMaterial = strandMat(vs, uniforms, true); s.castShadow = true; s.frustumCulled = false; head.add(s); }
  return o; };
if (H.guide) { const { n, k } = H.guide, a = read(H.guide.p), l = read(H.guide.v), A = new Float32Array(n * k * 4); for (let i = 0; i < n * k; i++) A.set(a.subarray(i * 3, i * 3 + 3), i * 4);
  const tex = d => { const t = new THREE.DataTexture(d, k, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const R = read(H.strand.r), I = read(H.strand.g, Float32Array, true), S = read(H.strand.s, Float32Array, true), [c0, c1] = H.strand.cut, uni = { tG: { value: tex(A) }, tV: { value: tex(l) }, uK: { value: k }, uTone: { value: V(.0112, .0100, .0098) } };
  for (const [a, b, seg, few] of [[0, c0, 30, 17], [c0, c1, 9, 5], [c1, I.length, 28, 11]]) strands(`uniform sampler2D tG, tV; uniform float uK; attribute vec3 root; attribute float gid; attribute vec4 par;
vec3 g(int i) { return texelFetch(tG, ivec2(clamp(i, 0, int(uK) - 1), int(gid + .5)), 0).xyz; }
float h1(float n) { return fract(sin(n * 91.7) * 4375.5453); }
vec3 at(float s) { float u = s * par.x, x = clamp(u, 0., 1.) * (uK - 1.), i = min(floor(x), uK - 2.), f = x - i; int j = int(i); vec3 a = g(j - 1), b = g(j), c = g(j + 1), d = g(j + 2), p = .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f);
  float q = par.z * 255. + gid * .37; vec3 fr = 3. + 8. * vec3(h1(q), h1(q + 1.), h1(q + 2.)), ph = 6.283 * vec3(h1(q + 3.), h1(q + 4.), h1(q + 5.)); return p + root * (1. - par.y * smoothstep(0., .65, u)) + par.w * u * 1.6 * (sin(u * fr + ph) - sin(ph) * .5); }
void main() { float s = position.x, e = .02; vec3 p = at(s), q = s < .97 ? at(s + e) : 2. * p - at(s - e); int j = int(clamp(s * par.x, 0., 1.) * (uK - 1.) + .5); vL = texelFetch(tV, ivec2(j, int(gid + .5)), 0); vS = s; vR = h1(par.z * 77. + gid); ribbon(p, q, .0185 * (1. - .7 * s * s * s)); }`,
    uni, { root: [R.subarray(a * 3, b * 3), 3], gid: [I.subarray(a, b), 1], par: [S.subarray(a * 4, b * 4), 4] }, phone ? few : seg, phone ? (a === c1 ? 2 : 3) : 1, phone ? 6 : 3, a === c1); }
if (H.short) strands(`attribute vec3 a, b, c, n; attribute vec2 d; vec3 at(float s) { return mix(mix(a, b, s), mix(b, c, s), s); }
void main() { float s = position.x; vec3 p = at(s), q = s < .97 ? at(s + .02) : 2. * p - at(s - .02); vL = vec4(d.y, 0., 0., 0.); vS = s; vR = fract(a.x * 37.1 + a.y * 91.3); ribbon(p, q, .022 * d.x * (1. - .85 * s * s)); vec3 m = n * 2. - 1.; if (dot(m, m) > .3) vA *= mix(.22, 1., smoothstep(.05, .8, abs(dot(normalize(mat3(modelMatrix) * m), normalize(uEye - (modelMatrix * vec4(a, 1.)).xyz))))); }`, { uTone: { value: V(.0100, .0080, .0070) }, uI: { value: [LI[0], LI[1], LI[2].clone().multiplyScalar(.25), LI[3].clone().multiplyScalar(.25)] } }, Object.fromEntries(['a', 'b', 'c', 'd', 'n'].map(k => [k, [read(H.short[k], Float32Array, k === 'd' || k === 'n'), k === 'd' ? 2 : 3]])), 6, 1, 0, true);
// ---------- eyes: iris behind a clear cornea, veins, shade from the lids ----------
const uIris = paint(1024, `void main() { vec2 p = (u - .5) * 2.1; float r = length(p); vec2 d = p / max(r, 1e-3); float w = vn(vec3(d * 2.5, r * 3.)) - .5, a = .10 * w; d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d; float f = 0., k = 7., m = .5; for (int i = 0; i < 5; i++) { f += m * (1. - abs(2. * vn(vec3(d * k, r * (1.6 + k * .05) + float(i) * 7.)) - 1.)); k *= 1.9; m *= .62; }
  f = smoothstep(.45, 1.15, f); float ring = .47 + .035 * (vn(vec3(d * 5., 3.)) - .5) * 2., col = exp(-pow((r - ring) / .055, 2.)), cr = smoothstep(.62, .78, vn(vec3(d * 4.5, r * 7.))) * smoothstep(.45, .55, r) * smoothstep(.92, .75, r);
  vec3 c = mix(vec3(.013, .0058, .0032), vec3(.088, .037, .0155), f * (.55 + .45 * smoothstep(1., .5, r))); c += vec3(.040, .018, .007) * col * (.5 + f); c *= 1. - .6 * cr; c *= 1. - .10 * smoothstep(.4, .5, sin(r * 60. + 3. * w)) * smoothstep(.6, .75, r);
  c *= mix(1., .10, smoothstep(.76, .99, r)); float pu = .355 + .012 * (vn(vec3(d * 9., 1.)) - .5); c = mix(vec3(.0025, .0015, .0012), c, smoothstep(pu, pu + .035, r)); gl_FragColor = vec4(sqrt(c), 1.); }`);
const uWhite = paint(1024, `float vein(vec2 p, float k) { p += .35 * vec2(vn(vec3(p * 1.7, k)) - .5, vn(vec3(p * 1.7, k + 5.)) - .5); float v = abs(vn(vec3(p * vec2(1.4, 3.6), k + 9.)) - .5); return smoothstep(.035, .004, v) * smoothstep(.35, .7, vn(vec3(p * 2., k + 3.))); }
void main() { vec2 p = (u - .5) * 2.6; float x = abs(p.x), far = smoothstep(.55, 1.15, length(p * vec2(1., .8))); vec3 c = mix(vec3(.56, .505, .455), vec3(.50, .375, .320), far); c = mix(c, vec3(.52, .23, .18), .75 * smoothstep(.98, 1.2, x)); float v = max(vein(p * 1.6, 1.), .7 * vein(p * 3.4, 2.)); c = mix(c, vec3(.40, .07, .055), v * (.10 + .34 * far)); c *= (.95 + .10 * vn(vec3(p * 7., 4.))) * vec3(.38, .37, .36); gl_FragColor = vec4(sqrt(c), 1.); }`);
const eyeMat = patch(P({ roughness: .30, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .5 }), 'eye', [['#include <common>', '#include <common>\nattribute float open; varying vec3 vP, vNo, vE; varying float vO;'], ['#include <begin_vertex>', '#include <begin_vertex>\nvO = open; vP = position; vNo = normal; vE = (modelMatrix * vec4(position, 1.)).xyz;']], [
  ['#include <common>', '#include <common>\nvarying vec3 vP, vNo, vE; varying float vO; uniform sampler2D uIris, uWhite; uniform vec3 uKey, uEye;'],
  ['#include <map_fragment>', `float rr = length(vP.xy); vec3 R = refract(normalize(vE - uEye), normalize(vNo), .75); vec2 q = vP.xy + R.xy * clamp((.95 - vP.z) / min(R.z, -.25), 0., .8); float ri = length(q) / .565, inside = smoothstep(.605, .555, rr);
    vec3 ic = texture2D(uIris, q / (.565 * 2.1) + .5).rgb, sc = texture2D(uWhite, vP.xy / 2.6 + .5).rgb; ic *= ic; sc *= sc; ic *= .44 + .66 * smoothstep(.35, .8, ri) * pow(max(-dot(normalize(q + 1e-4), normalize(uKey.xy)), 0.), 2.); ic = mix(ic, vec3(.004, .0025, .002), smoothstep(.96, 1.06, ri));
    diffuseColor.rgb = mix(sc, ic, inside) * mix(1., vO, .55);`],
  ['#include <aomap_fragment>', 'float ao = vO; reflectedLight.indirectDiffuse *= pow(vec3(ao), vec3(.8, 1.05, 1.1)); reflectedLight.indirectSpecular *= ao; reflectedLight.directDiffuse *= mix(1., ao, .5); clearcoatSpecularIndirect *= smoothstep(.1, .7, ao);']], { uIris, uWhite, uKey: { value: LD[0] }, uEye: eye0 });
const BIG = .95;      // eye size, the same number as in detail.py
H.eye.forEach((e, k) => { const b = new THREE.SphereGeometry(1.2, 96, 80).rotateX(Math.PI / 2), p = b.attributes.position, o = new Float32Array(p.count), ring = H.lid[k], xs = ring.map(v => v[0]), a = ring[xs.indexOf(Math.min(...xs))], z = ring[xs.indexOf(Math.max(...xs))];      // pole at the pupil
  const edge = up => { const l = ring.filter(v => (v[1] - a[1] - (z[1] - a[1]) * (v[0] - a[0]) / (z[0] - a[0]) > 0) === up).sort((m, n) => m[0] - n[0]); return x => { let i = l.findIndex(v => v[0] > x); if (i < 1) i = i < 0 ? l.length - 1 : 1; const t = Math.min(1, Math.max(0, (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0] || 1))); return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t; }; }, top = edge(true), low = edge(false), st = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); v.z = -v.z; const rr = Math.hypot(v.x, v.y); if (v.z > 0 && rr < .64) v.z += .11 * (1 - (rr / .64) ** 2); p.setXYZ(i, v.x, v.y, v.z); const x = v.x * BIG + e[0], y = v.y * BIG + e[1]; o[i] = v.z < 0 ? 0 : (.08 + .92 * st(-.02, .66, top(x) - y)) * (.45 + .55 * st(-.04, .24, y - low(x))) * (.35 + .65 * st(-.05, .4, Math.min(x - a[0], z[0] - x))); }
  const ix = b.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; b.setAttribute('open', new THREE.BufferAttribute(o, 1)); b.computeVertexNormals(); const o3 = add(b, eyeMat, false); o3.position.set(...e); o3.scale.setScalar(BIG); });
// ---------- view ----------
const at = V(0, -3.5, -7), D2 = new THREE.Vector2(), best = r.getPixelRatio(), EASE = [[1.2, phone ? 1 : .5], [1, .5], [1, .25], [.75, .25]]; let ease = 0, crisp = true; // while the head turns: pixels, share of the hair. It is sharp again as soon as it stands still
const lit = () => { const a = lights.rotation.y; [key, fill, rimL, rimR].forEach((l, i) => LD[i].copy(l.position).applyAxisAngle(V(0, 1, 0), a).normalize()); eye0.value.copy(cam.position); px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / vp.value.w; };
r.shadowMap.autoUpdate = false; let W = 0, H1 = 0;
const shadows = kit.scene(scene, cam); for (const [materials, draw] of paints) { await kit.built(materials); await rest(await kit.time(draw)); }
cam.position.set(0, -3.5, 101); cam.lookAt(at); await kit.warm(scene, () => { r.setViewport(0, 0, 48, 48); r.shadowMap.needsUpdate = true; r.render(scene, cam); }, rest, shadows);
const it = {
  canvas: r.domElement,
  size(w, h) { if (w === W && h === H1) return false; W = w; H1 = h; r.getSize(D2); if (D2.x !== w || D2.y !== h) r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); return true; },
  // yaw and pitch in degrees; the lamps stay with the viewer, like a head on a turntable
  view(yaw, pitch, dist = 108) { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; cam.position.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(dist).add(at); cam.lookAt(at); lights.rotation.y = scene.environmentRotation.y = a; },
  // still: everything on. Moving: a smaller picture in the corner of the same canvas, stretched by the page, because a canvas that changes its size stalls everything
  draw(still, shadow = true) {
    if (crisp !== still) { crisp = still; const g = r.getContext(), x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) for (const u of [uFine, uSoft, uWeave]) { r.state.bindTexture(g.TEXTURE_2D, r.properties.get(u.value).__webglTexture); g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, still ? 8 : 1); } }
    let [k, h] = still ? [best, 1] : EASE[ease]; k = Math.min(1, k / best); r.setViewport(0, 0, W * k, H1 * k); r.getCurrentViewport(vp.value); r.domElement.style.scale = 1 / k; thin(h); lit(); r.shadowMap.needsUpdate = shadow; r.render(scene, cam);
  },
  ease() { if (ease < EASE.length - 1) ease++; }, // slow computer: fewer pixels and hairs
};
for (it.size(box.clientWidth, box.clientHeight), it.view(9, 3); ease < EASE.length - 1 && !await kit.quick(() => it.draw(false), 20); ease++); // a slower computer starts with fewer pixels and hairs
return it;
}
