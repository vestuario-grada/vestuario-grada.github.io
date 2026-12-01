/* =========================================================
   MOTOR 3D
   Cada vista 3D tiene su lienzo WebGL.
   Solo dibuja cuando algo cambia (o hay una animación viva),
   así no gasta batería con la escena quieta.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LOW, brickWall, parquet, woodTex, canvas, toTexture, panelWall, slatWall, concreteWall, tileWall } from './texturas.js';

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cada vista tiene su propio lienzo WebGL (así la portada puede tener varios
// "rincones" de la tienda a la vez). Los lienzos de las vistas cerradas se
// guardan para reutilizarlos y no crear contextos nuevos sin parar.
const pool = [];
function makeRenderer() {
  if (pool.length) return pool.pop();
  // ?shot en la URL: conserva la imagen para poder hacer capturas automáticas
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: location.search.includes('shot') });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true;
  r.shadowMap.type = LOW ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  r.domElement.className = 'gl';
  const pmrem = new THREE.PMREMGenerator(r);
  r.userData = { env: pmrem.fromScene(new RoomEnvironment(), 0.04).texture };
  pmrem.dispose();
  return r;
}
export function initRenderer() { pool.push(makeRenderer()); }

// Desplazamiento suave de cámara al hacer scroll (paralaje)
const scrollViews = new Set();
let scrollRaf = 0;
addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; scrollViews.forEach((v) => v.visible && v.invalidate()); });
}, { passive: true });

export class View {
  constructor(el, { fov = 32, bg = 0x2a2018, parallax = 0 } = {}) {
    this.el = el;
    this.r = makeRenderer();
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(bg);
    this.scene.environment = this.r.userData.env;
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
    this.raf = 0; this.last = 0; this.alive = true; this.time = 0;
    this.owned = [];        // cosas que hay que liberar al salir
    this.tick = null;       // (dt, t) => true si quiere seguir animando
    this.onResize = null;
    this.onCamera = null;   // se llama cuando la cámara se mueve por el scroll
    this.parallax = reduceMotion ? 0 : parallax;
    this.base = null;
    el.prepend(this.r.domElement);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);
    this.W = el.clientWidth || 1; this.H = el.clientHeight || 1;
    this.visible = true;
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.invalidate(); }, { rootMargin: '80px' });
    this.io.observe(el);
    if (this.parallax) scrollViews.add(this);
  }

  resize() {
    if (!this.alive) return;
    const W = Math.max(1, this.el.clientWidth), H = Math.max(1, this.el.clientHeight);
    if (W === this.W && H === this.H && this._sized) return;
    this._sized = true; this.W = W; this.H = H;
    this.r.setSize(W, H);
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    if (this.onResize) this.onResize(W, H);
    this.invalidate();
  }

  // Coloca la cámara inclinada `pitch` grados hacia abajo de forma que la
  // línea horizontal (y = rowY, z = 0) salga a `rowPx` píxeles del borde
  // de arriba y con escala exacta: 1 px = 0,01 unidades. Así los elementos
  // HTML (invisibles) que reciben el ratón coinciden con lo que se ve.
  aim({ pitch = 0, rowY = 0, rowPx = null, x = 0 } = {}) {
    const cam = this.camera, p = (pitch * Math.PI) / 180, H = this.H;
    const d = H / (200 * Math.tan((cam.fov * Math.PI) / 360));
    const f = new THREE.Vector3(0, -Math.sin(p), -Math.cos(p));
    let yT = rowY;
    const v = new THREE.Vector3();
    for (let i = 0; i < 4; i++) {
      const L = d + (rowY - yT) * Math.sin(p);
      cam.position.set(x, yT, 0).addScaledVector(f, -L);
      cam.lookAt(x, yT, 0);
      cam.updateMatrixWorld();
      if (rowPx === null) break;
      v.set(x, rowY, 0).project(cam);
      const py = (1 - v.y) / 2 * H;
      yT -= ((py - rowPx) / 100) / Math.cos(p);
    }
    this.base = { pos: cam.position.clone(), target: new THREE.Vector3(x, yT, 0) };
    this.applyParallax();
  }

  // La cámara sube o baja un poco según dónde esté la sección en la pantalla
  applyParallax() {
    if (!this.parallax || !this.base) return;
    const r = this.el.getBoundingClientRect();
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    const dy = -p * this.parallax;
    if (dy === this._dy) return;
    this._dy = dy;
    this.camera.position.copy(this.base.pos).y += dy;
    this.camera.lookAt(this.base.target.x, this.base.target.y + dy, this.base.target.z);
    this.camera.updateMatrixWorld();
    if (this.onCamera) this.onCamera();
  }

  // Punto del plano z = zPlane que se ve en (nx, ny) de la pantalla (de -1 a 1),
  // con la cámara en su sitio de base (sin el paralaje del scroll)
  unproject(nx, ny, zPlane) {
    const cam = this.camera, pos = cam.position.clone(), q = cam.quaternion.clone();
    if (this.base) { cam.position.copy(this.base.pos); cam.lookAt(this.base.target); cam.updateMatrixWorld(); }
    const o = cam.position.clone(), p = new THREE.Vector3(nx, ny, 0.5).unproject(cam);
    cam.position.copy(pos); cam.quaternion.copy(q); cam.updateMatrixWorld();
    const t = (zPlane - o.z) / (p.z - o.z);
    return new THREE.Vector3(o.x + (p.x - o.x) * t, o.y + (p.y - o.y) * t, zPlane);
  }

  project(vec) {
    const v = vec.clone().project(this.camera);
    return { x: (v.x + 1) / 2 * this.W, y: (1 - v.y) / 2 * this.H };
  }

  invalidate() {
    if (!this.alive || this.raf) return;
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  frame(t) {
    this.raf = 0;
    if (!this.alive) return;
    // En móvil, las animaciones continuas (vapor, gorra) van a 30 fps
    if (this.minDt && this.last && t - this.last < this.minDt * 1000 - 3) { this.invalidate(); return; }
    const dt = this.last ? Math.min((t - this.last) / 1000, 1 / 20) : 1 / 60;
    this.last = t; this.time += dt;
    this.applyParallax();
    const more = this.tick ? this.tick(dt, this.time) : false;
    if (this.visible) this.r.render(this.scene, this.camera);
    if (more && this.visible) this.invalidate();
    else this.last = 0;
  }

  own(...xs) { this.owned.push(...xs); return xs[0]; }

  destroy() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
    scrollViews.delete(this);
    this.ro.disconnect(); this.io.disconnect();
    this.owned.forEach((x) => (typeof x === 'function' ? x() : x.dispose && x.dispose()));
    this.owned = [];
    clearGroup(this.scene);
    if (this.r.domElement.parentNode === this.el) this.el.removeChild(this.r.domElement);
    this.r.renderLists.dispose();
    if (pool.length < 4) pool.push(this.r); else { this.r.dispose(); this.r.forceContextLoss(); }
  }
}

/* ---------- La tienda: pared de ladrillo, tarima, zócalo y luces ---------- */

function tiledPlane(view, w, h, tile) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * h) / tile);
  return g;
}

// Letrero pintado a mano sobre el ladrillo (un poco gastado)
function wallSign(view, text, w, h, color = '#1f5f3f') {
  const c = canvas(1024, 256), ctx = c.getContext('2d');
  ctx.font = '200px Anton, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let s = 200; while (s > 40 && ctx.measureText(text).width > 980) { s -= 6; ctx.font = `${s}px Anton, Impact, sans-serif`; }
  ctx.fillStyle = color; ctx.fillText(text, 512, 136);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; ctx.fillRect(Math.random() * 1024, Math.random() * 256, 1 + Math.random() * 5, 1 + Math.random() * 3); }
  const t = toTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, depthWrite: false }));
  m.receiveShadow = true; m.userData.dispose = () => t.dispose();
  return m;
}

const WALLS = { brick: brickWall, panel: panelWall, slats: slatWall, concrete: concreteWall, tiles: tileWall };
export function buildRoom(view, { width = 40, wallZ = -3, floorY = -5, wallH = 16, tile = 5, sign = null, signY = 0, signH = 2.4, floor: hasFloor = true, wall: kind = 'brick', signColor = '#1f5f3f' } = {}, S = view.scene) {
  const bw = WALLS[kind](), pq = parquet();
  const wall = new THREE.Mesh(tiledPlane(view, width, wallH, tile), new THREE.MeshStandardMaterial({ map: bw.map, normalMap: bw.nrm, roughness: kind === 'tiles' ? 0.25 : kind === 'slats' ? 0.6 : 0.96, envMapIntensity: kind === 'tiles' ? 0.9 : 0.3 }));
  wall.position.set(0, floorY + wallH / 2, wallZ); wall.receiveShadow = true; S.add(wall);
  const fd = 18;
  let floor = null;
  if (hasFloor) {
    floor = new THREE.Mesh(tiledPlane(view, width, fd, tile * 1.1), new THREE.MeshStandardMaterial({ map: pq.map, normalMap: pq.nrm, roughness: 0.5, envMapIntensity: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, floorY, wallZ + fd / 2); floor.receiveShadow = true; S.add(floor);
    // Zócalo de madera pintada
    const skH = Math.min(tile, 5.4) * 0.07; // alto del zócalo (con tope, para que no salga una franja enorme)
    const sk = new THREE.Mesh(new THREE.BoxGeometry(width, skH, tile * 0.016), new THREE.MeshStandardMaterial({ color: 0x1d3a2b, roughness: 0.5 }));
    sk.position.set(0, floorY + skH / 2, wallZ + tile * 0.008); sk.receiveShadow = true; S.add(sk);
  }
  if (sign) { const m = wallSign(view, sign.toUpperCase(), signH * 4, signH, signColor); m.position.set(0, signY, wallZ + 0.01); S.add(m); }
  return { wall, floor };
}

// Luz cálida de tienda: un foco principal con sombras, relleno y luz ambiente
export function storeLights(view, { target = new THREE.Vector3(), from = new THREE.Vector3(2, 8, 9), spread = 0.5, intensity = 2.4, shadowSize = 14 } = {}, S = view.scene) {
  S.add(new THREE.HemisphereLight(0xfff0dc, 0x3b2a1c, 0.55));
  const key = new THREE.SpotLight(0xffd9a6, intensity, 0, spread, 0.75, 0);
  key.position.copy(from); key.target.position.copy(target);
  key.castShadow = true;
  key.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 1; key.shadow.camera.far = from.length() + shadowSize * 2;
  S.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.45);
  fill.position.set(-from.x * 1.5, from.y * 0.5, from.z); S.add(fill);
  const rim = new THREE.DirectionalLight(0xffe2b8, 0.5);
  rim.position.set(target.x + 3, target.y + 4, target.z - 6); S.add(rim);
  return { key, fill, rim };
}

// Vacía un grupo liberando geometrías y materiales (no las texturas compartidas)
export function clearGroup(g) {
  g.traverse((o) => {
    if (o.userData.dispose) o.userData.dispose();
    if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach((m) => m.dispose()); }
    if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose();
  });
  g.clear();
}
export const wood = (kind) => woodTex(kind);
export { THREE, LOW };
