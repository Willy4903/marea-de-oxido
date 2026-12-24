// Taller: modela en 3D y exporta imágenes. Solo se usa para producir recursos/, no viaja con el juego.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

const RUIDO = `
varying vec3 vP; varying vec3 vNl; uniform vec3 uO; uniform vec4 uD; uniform vec3 uOx;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.27+n3(p*4.3)*.15+n3(p*8.7)*.08;}
float gMetal=0.,gSuc=0.;`;
let semilla = 1;
/** Pintura industrial: astillada en los cantos, con chorreos, rayas, juntas de panel y remaches. */
export function pintura(color, { rug = .58, metal = .15, panel = 9, desgaste = 1, suciedad = 1, oxido = '#5b2c17' } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: metal }), o = new THREE.Vector3(semilla * 3.7, semilla * 1.9, semilla++ * 5.1), ox = new THREE.Color(oxido);
  m.onBeforeCompile = (s) => {
    s.uniforms.uO = { value: o }; s.uniforms.uD = { value: new THREE.Vector4(panel, desgaste, suciedad, 0) }; s.uniforms.uOx = { value: ox };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vNl=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vP+uO; float canto=smoothstep(.05,.2,length(fwidth(normalize(vNormal)))), fino=fb(q*.62), amplio=fb(q*.16);
      float raya=smoothstep(.80,.86,n3(vec3(q.x*.5+q.y*.9,q.y*7.,q.z*.5)))*smoothstep(.45,.6,amplio);
      gMetal=clamp(canto*smoothstep(.34,.56,fino)*.9+smoothstep(.69,.72,fino)*smoothstep(.5,.62,amplio)*.8+raya*.3,0.,1.)*uD.y;
      vec3 an=abs(vNl); vec3 g=abs(fract(vP/uD.x+.5)-.5)*uD.x; float jx=smoothstep(.13,.05,g.x)*(1.-step(.7,an.x)), jy=smoothstep(.13,.05,g.y)*(1.-step(.7,an.y)), junta=max(jx,jy)*step(.5,uD.x);
      float rem=smoothstep(.30,.2,length(vec2(g.x-.85,g.y-.85)))*step(.7,an.z)*step(.5,uD.x);
      float chorro=smoothstep(.5,.8,n3(vec3(q.x*1.1,q.y*.09,q.z*1.1)))*smoothstep(.35,.65,amplio+.12); gSuc=clamp(chorro*.6+smoothstep(.5,.72,fb(q*.5+9.))*.6+max(0.,-vNl.y)*.35,0.,1.)*uD.z;
      diffuseColor.rgb*=.62+.62*amplio; diffuseColor.rgb*=.93+.14*n3(q*9.); diffuseColor.rgb=mix(diffuseColor.rgb,uOx*.5,gSuc*.62);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.33,.33,.34),uOx,smoothstep(.45,.62,fb(q*.8+4.))),gMetal*.9);
      diffuseColor.rgb*=1.-junta*.72; diffuseColor.rgb*=1.-rem*.45;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(roughnessFactor,.36,gMetal)+gSuc*.3,.05,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.85,gMetal)*(1.-gSuc*.6);');
  };
  return m;
}
export const cromo = () => new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: .2, metalness: 1 });
export const goma = () => new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .85 });
export const vidrio = (c = 0x0a0f14) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .08, metalness: .2, clearcoat: 1 });
export const luz = (c, i = 5) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i });

export function pieza(geo, mat, x = 0, y = 0, z = 0, rz = 0, rx = 0, ry = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; return m; }
export const caja = (w, h, d, r = .7) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cil = (r1, r2, h, n = 28) => new THREE.CylinderGeometry(r1, r2, h, n);
/** Disco con eje hacia la cámara. */
export const disco = (r, d, n = 32) => { const b = Math.min(.5, d / 4); return new THREE.LatheGeometry([[0, -d / 2], [r - b, -d / 2], [r, -d / 2 + b], [r, d / 2 - b], [r - b, d / 2], [0, d / 2]].map(([a, c]) => new THREE.Vector2(a, c)), n).rotateX(Math.PI / 2); };
/** Perfil lateral extruido con bisel: la base de las placas de blindaje. */
export function perfil(pts, d, b = .8) { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b * .8, bevelThickness: b, bevelOffset: -b * .8, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + b); return g; }
export const tubo = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 8);
export function entre(a, b, r, mat, n = 14) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = pieza(cil(r, r, A.distanceTo(B), n), mat); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; }
export function piston(a, b, r, oscuro, brillo) { const g = new THREE.Group(), m = a.map((v, i) => v + (b[i] - v) * .56); g.add(entre(a, m, r, oscuro), entre(m, b, r * .55, brillo)); return g; }
export function grupo(x = 0, y = 0, z = 0, ...h) { const g = new THREE.Group(); g.position.set(x, y, z); const l = h.filter(Boolean); if (l.length) g.add(...l); return g; }
/** Rótulo pintado con plantilla. */
export function rotulo(txt, w, h, color, x, y, z, fuente = 'bold 90px Arial Narrow,Arial') { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d'); g.fillStyle = color; if (txt === '///') for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(i * 44, c.height); g.lineTo(i * 44 + 22, c.height); g.lineTo(i * 44 + 22 + c.height, 0); g.lineTo(i * 44 + c.height, 0); g.fill(); } else { g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, c.height / 2); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 150; i++) g.fillRect((i * 97.3) % 256, (i * 53.9) % c.height, 1 + i % 7, 1 + i % 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return pieza(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z); }

/** Articulación de dos huesos en el plano XY. Devuelve la rodilla. */
export function rodilla(hx, hy, fx, fy, l1, l2, lado) { let d = Math.hypot(fx - hx, fy - hy); d = Math.min(d, (l1 + l2) * .999); const a = Math.atan2(fy - hy, fx - hx), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)); return [hx + Math.cos(a + b * lado) * l1, hy + Math.sin(a + b * lado) * l1]; }
export function orientar(o, a, b, z) { o.position.set(a[0], a[1], z); o.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; return o; }

let R, env;
export function iniciar() {
  R = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .98;
  const p = new THREE.PMREMGenerator(R); env = p.fromScene(new RoomEnvironment(), .03).texture;
}
/** Render ortográfico con sobremuestreo 3x. Caja en unidades de juego: x0..x0+w, y0..y0+h. */
export function foto(obj, { x0, y0, w, h, px, giro = -.5, alza = .16, clave = 3, contra = 4.2, ambiente = .3, colorClave = 0xfff0dc, colorContra = 0x9fc4ff, ss = 3 }) {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = ambiente; const piv = new THREE.Group(); piv.rotation.set(alza, giro, 0, 'XYZ'); piv.add(obj); s.add(piv);
  const k = new THREE.DirectionalLight(colorClave, clave), M = Math.max(w, h); k.position.set(M * .55, M * 1.5, M * 1.1); k.target.position.set(0, h / 2, 0); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -M, right: M, top: M, bottom: -M, near: 1, far: M * 5 }); k.shadow.bias = -.0006; k.shadow.normalBias = .12; s.add(k, k.target);
  const c = new THREE.DirectionalLight(colorContra, contra); c.position.set(-M, M * .9, -M * 1.1); s.add(c); const u = new THREE.DirectionalLight(0xff9a60, .5); u.position.set(M, -M, M * .4); s.add(u);
  const cam = new THREE.OrthographicCamera(x0, x0 + w, y0 + h, y0, -2000, 4000); cam.position.z = 1000; R.setSize(Math.round(w * px * ss), Math.round(h * px * ss), false); R.render(s, cam); piv.remove(obj);
  let src = R.domElement, W = src.width, H = src.height; const fin = document.createElement('canvas'); fin.width = Math.round(w * px); fin.height = Math.round(h * px); const g = fin.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, W, H, 0, 0, fin.width, fin.height); return fin;
}
