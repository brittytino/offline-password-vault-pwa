import * as THREE from 'three';

export type ClemMood = 'open' | 'peek' | 'shut' | 'happy' | 'sleep' | 'worried' | 'loading';

/** How far the shell opens for each mood, in radians. */
const OPENING: Record<ClemMood, number> = {
  open: 0.66,
  happy: 0.76,
  worried: 0.5,
  peek: 0.4,
  loading: 0.4,
  sleep: 0.36,
  shut: 0,
};

/** Where Clem is. x and y are fractions of the view, from its centre. */
export interface Pose {
  x: number;
  y: number;
  scale: number;
  turn: number;
  tilt: number;
}

const RIBS = 15;
const HINGE = -0.98;
const damp = THREE.MathUtils.damp;

/** One half of the shell: ribbed outside, pearly inside, joined at a rounded lip. */
function shellGeometry(height: number, upper: boolean) {
  const around = RIBS * 16;
  const profile = 60;
  const position: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const ridgeTone = new THREE.Color('#cfc4ff');
  const creaseTone = new THREE.Color('#5a3fd0');
  const poleTone = new THREE.Color('#8a72f0');
  const nacre = new THREE.Color('#fff1f7');
  const c = new THREE.Color();

  for (let i = 0; i <= profile; i++) {
    const t = i / profile;
    const inside = t > 0.54;
    const v = inside ? (1 - t) / 0.46 : t / 0.54;
    const phi = v * Math.PI * 0.5;
    const thick = inside ? 0.93 : 1;
    for (let j = 0; j <= around; j++) {
      // Start at the back so the texture seam is never seen.
      const u = (j / around) * Math.PI * 2 - Math.PI / 2;
      // The lower shell is smooth at the back, where its edge would look crumpled.
      const ribbed = upper ? 1 : THREE.MathUtils.smoothstep(Math.sin(u), -0.15, 0.45);
      const ridge = 0.75 + (Math.pow(Math.abs(Math.sin((u * RIBS) / 2)), 0.7) - 0.75) * ribbed;
      const depth = THREE.MathUtils.smoothstep(v, 0.08, 0.7);
      const r = Math.sin(phi) * 1.08 * thick * (1 + (inside ? 0.03 : 0.085) * depth * (ridge - 0.7)) + Math.pow(v, 9) * 0.035;
      const lip = -0.085 * (ridge - 0.5) * Math.pow(v, 7) * ribbed;
      const y = (upper ? 1 : -1) * Math.cos(phi) * height * thick + lip;
      position.push(Math.cos(u) * r, y, Math.sin(u) * r);
      if (inside) c.copy(nacre).lerp(poleTone, upper ? 0 : 0.75);
      else c.copy(creaseTone).lerp(ridgeTone, Math.pow(ridge, 1.5)).lerp(poleTone, 1 - depth);
      color.push(c.r, c.g, c.b);
    }
  }
  const row = around + 1;
  for (let i = 0; i < profile; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * row + j;
      const quad = [a, a + 1, a + row, a + 1, a + row + 1, a + row];
      index.push(...(upper ? quad : quad.reverse()));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Soft coloured light panels, baked into the reflections. No image files needed. */
function studioLight(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#0b0912');
  const panel = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel('#ffffff', 9, 5, 2.2, -2, 6, 3);
  panel('#ffd3e6', 5, 2, 6, -7, 1, 1);
  panel('#8fe9ff', 6, 1.6, 6, 7, 1, -1);
  panel('#8a6cff', 5, 8, 3, 0, -5, 3);
  panel('#ffffff', 2.5, 3, 3, 3, 2, 8);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.035).texture;
  pmrem.dispose();
  return map;
}

/**
 * Clem in 3D. Everything is generated in code, so there are no models to load.
 * Owns its own render loop and stops drawing whenever it can't be seen.
 */
export class ClemScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  private clem = new THREE.Group();
  private lid = new THREE.Group();
  private eyes = new THREE.Group();
  private pupils = new THREE.Group();
  private closedEyes = new THREE.Group();
  private happyEyes = new THREE.Group();
  private smile!: THREE.Mesh;
  private pearls: THREE.Mesh[] = [];
  private meal: { mesh: THREE.Mesh; start: number; from: THREE.Vector3 }[] = [];
  private pearlGeometry = new THREE.SphereGeometry(1, 32, 24);
  private pearlMaterial: THREE.MeshPhysicalMaterial;
  private clock = new THREE.Clock();
  private frame = 0;
  private now = 0;
  private visible = true;
  private away = false;
  private opening = 0;
  private lookX = 0;
  private lookY = 0;
  private current: Pose;
  private hop = 0;

  mood: ClemMood = 'open';
  /** 0 hides the floating pearls, 1 shows them. */
  pearlsOut = 1;
  gaze = { x: 0, y: 0 };
  target: Pose = { x: 0, y: 0, scale: 1, turn: 0, tilt: 0 };

  constructor(canvas: HTMLCanvasElement, private options: { still?: boolean; pearls?: number; pose?: Partial<Pose> } = {}) {
    Object.assign(this.target, options.pose);
    this.current = { ...this.target };
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene.environment = studioLight(this.renderer);
    this.camera.position.set(0, 0.55, 9);
    this.camera.lookAt(0, 0, 0);

    const key = new THREE.DirectionalLight('#ffffff', 1.6);
    key.position.set(-3, 6, 5);
    const rim = new THREE.DirectionalLight('#7fe3ff', 2.2);
    rim.position.set(5, 2, -4);
    this.scene.add(key, rim);

    this.pearlMaterial = new THREE.MeshPhysicalMaterial({
      color: '#fff6fa',
      roughness: 0.16,
      metalness: 0.1,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.7,
      iridescenceThicknessRange: [180, 420],
    });
    this.build();
    this.scatterPearls(options.pearls ?? 0);
    this.opening = OPENING[this.mood];
  }

  private build() {
    const shell = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.3,
      metalness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      iridescence: 0.9,
      iridescenceIOR: 1.5,
      iridescenceThicknessRange: [220, 520],
      side: THREE.DoubleSide,
    });
    const top = new THREE.Mesh(shellGeometry(0.9, true), shell);
    top.position.z = -HINGE;
    this.lid.position.z = HINGE;
    this.lid.add(top);
    const bottom = new THREE.Mesh(shellGeometry(0.66, false), shell);

    const mantle = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 40),
      new THREE.MeshPhysicalMaterial({ color: '#2a1558', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 })
    );
    mantle.scale.set(0.9, 0.4, 0.88);
    mantle.position.y = -0.1;

    const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, clearcoat: 1, envMapIntensity: 0.6, emissive: '#ffffff', emissiveIntensity: 0.32 });
    const black = new THREE.MeshPhysicalMaterial({ color: '#0a0614', roughness: 0.05, clearcoat: 1 });
    const spark = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const line = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (const side of [-1, 1]) {
      const x = side * 0.33;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.235, 40, 30), white);
      ball.scale.set(0.92, 1.1, 0.8);
      ball.position.set(x, 0.24, 0.6);
      this.eyes.add(ball);
      const pupil = new THREE.Group();
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 24), black);
      iris.scale.set(0.95, 1.1, 0.5);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), spark);
      glint.position.set(0.045, 0.06, 0.065);
      pupil.add(iris, glint);
      pupil.position.set(x, 0.24, 0.755);
      this.pupils.add(pupil);

      const arc = new THREE.TorusGeometry(0.16, 0.03, 12, 32, Math.PI);
      const shut = new THREE.Mesh(arc, line);
      shut.rotation.z = Math.PI;
      shut.position.set(x, 0.24, 0.79);
      this.closedEyes.add(shut);
      const glad = new THREE.Mesh(arc, line);
      glad.position.set(x, 0.2, 0.79);
      this.happyEyes.add(glad);
    }
    this.eyes.add(this.pupils);
    this.smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 12, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffb3d1' }));
    this.smile.position.set(0, 0.13, 0.84);
    this.clem.add(this.lid, bottom, mantle, this.eyes, this.closedEyes, this.happyEyes, this.smile);
    this.scene.add(this.clem);
  }

  private scatterPearls(count: number) {
    for (let i = 0; i < count; i++) {
      const pearl = new THREE.Mesh(this.pearlGeometry, this.pearlMaterial);
      // Golden-angle ring: even spread, no clumps, never in front of the face.
      const angle = i * 2.4;
      const radius = 2 + (i % 4) * 0.55;
      pearl.userData = { x: Math.cos(angle) * radius * 1.35, y: Math.sin(angle) * radius * 0.72, z: -1.6 + ((i * 7) % 5) * 0.45, phase: i * 1.7, size: 0.05 + ((i * 13) % 7) * 0.018, shown: 0 };
      // Only beside Clem: headlines sit above, text and buttons below.
      if (Math.abs(pearl.userData.y) > 0.8) continue;
      this.pearls.push(pearl);
      this.scene.add(pearl);
    }
  }

  /** Throw pearls into Clem's mouth, one for each character. */
  feed(count: number) {
    for (let i = 0; i < Math.min(count, 14); i++) {
      const mesh = new THREE.Mesh(this.pearlGeometry, this.pearlMaterial);
      mesh.scale.setScalar(0.085);
      mesh.visible = false;
      this.clem.add(mesh);
      this.meal.push({ mesh, start: this.now + i * 0.055, from: new THREE.Vector3((i - Math.min(count, 14) / 2) * 0.2, -1.7, 1.7) });
    }
  }

  jump() {
    this.hop = 1;
  }

  resize(width: number, height: number) {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, width > 700 ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private update(dt: number) {
    this.now += dt;
    const t = this.now;
    const { current: p, target } = this;
    for (const k of ['x', 'y', 'scale', 'turn', 'tilt'] as const) p[k] = damp(p[k], target[k], 5, dt);

    const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 9;
    const viewW = viewH * this.camera.aspect;
    this.lookX = damp(this.lookX, this.gaze.x, 7, dt);
    this.lookY = damp(this.lookY, this.gaze.y, 7, dt);
    this.hop = damp(this.hop, 0, 4, dt);

    const bounce = Math.abs(Math.sin(this.hop * Math.PI * 2)) * this.hop * 0.35;
    this.clem.position.set(p.x * viewW, p.y * viewH + Math.sin(t * 1.1) * 0.05 * p.scale + bounce, 0);
    this.clem.rotation.set(p.tilt - this.lookY * 0.12, p.turn + this.lookX * 0.3, Math.sin(t * 0.8) * 0.025);
    const breathe = this.mood === 'sleep' ? Math.sin(t * 1.5) * 0.015 : 0;
    this.clem.scale.set(p.scale * (1 - breathe), p.scale * (1 + breathe), p.scale);

    let open = OPENING[this.mood];
    if (this.mood === 'loading') open = 0.22 + Math.sin(t * 6) * 0.2;
    else if (open) open += Math.sin(t * 1.3) * 0.018;
    // Snap shut fast, open slowly.
    this.opening = damp(this.opening, open, open < this.opening ? 13 : 6, dt);
    this.lid.rotation.x = -this.opening;

    const asleep = this.mood === 'sleep';
    const happy = this.mood === 'happy';
    this.eyes.visible = !asleep && !happy;
    this.closedEyes.visible = asleep;
    this.happyEyes.visible = happy;
    this.smile.rotation.z = this.mood === 'worried' ? 0 : Math.PI;
    this.smile.position.y = this.mood === 'worried' ? 0.07 : 0.13;
    this.pupils.position.set(this.lookX * 0.075, -this.lookY * 0.07, 0);
    const blink = t % 4.6;
    this.eyes.scale.y = blink < 0.14 ? Math.max(0.08, Math.abs(blink - 0.07) / 0.07) : 1;
    this.eyes.position.y = (1 - this.eyes.scale.y) * 0.24;

    for (const pearl of this.pearls) {
      const d = pearl.userData;
      d.shown = damp(d.shown, this.pearlsOut, 4, dt || 9);
      pearl.visible = d.shown > 0.01;
      pearl.scale.setScalar(d.size * d.shown);
      const near = (d.z + 2.6) * 0.16;
      pearl.position.set(d.x + this.lookX * near + p.x * viewW * 0.5, d.y + Math.sin(t * 0.5 + d.phase) * 0.14 + p.y * viewH * 0.5 - this.lookY * near, d.z);
    }
    this.meal = this.meal.filter(({ mesh, start, from }) => {
      const k = (t - start) / 0.7;
      if (k >= 1) {
        this.clem.remove(mesh);
        return false;
      }
      mesh.visible = k > 0;
      const e = Math.max(0, k);
      mesh.position.set(from.x * (1 - e), THREE.MathUtils.lerp(from.y, 0.3, e) + Math.sin(e * Math.PI) * 0.9, THREE.MathUtils.lerp(from.z, 0.2, e));
      return true;
    });
  }

  private loop = () => {
    this.frame = requestAnimationFrame(this.loop);
    this.update(Math.min(this.clock.getDelta(), 0.05));
    // Out of the view and staying there: the last frame drawn was already empty.
    const away = [this.current, this.target].every((p) => Math.abs(p.y) > 1.1 || Math.abs(p.x) > 1);
    if (!away) this.renderer.render(this.scene, this.camera);
    else if (!this.away) this.renderer.clear();
    this.away = away;
  };

  start() {
    if (this.options.still) return this.draw();
    this.sync();
    document.addEventListener('visibilitychange', this.sync);
  }

  /** Pause while off screen. */
  setVisible(visible: boolean) {
    this.visible = visible;
    if (!this.options.still) this.sync();
  }

  private sync = () => {
    cancelAnimationFrame(this.frame);
    if (!this.visible || document.hidden) return;
    this.clock.getDelta();
    this.loop();
  };

  /** Jump to the final state and draw one frame, for reduced motion and stills. */
  draw() {
    this.current = { ...this.target };
    this.opening = OPENING[this.mood];
    this.now = 1;
    this.lookX = this.gaze.x;
    this.lookY = this.gaze.y;
    this.update(0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    document.removeEventListener('visibilitychange', this.sync);
    this.scene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
        (node.material as THREE.Material).dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
