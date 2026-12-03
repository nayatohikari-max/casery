/**
 * Thám tử 3D trong hero. File này chỉ được tải khi cần (import động) để three.js
 * không nằm trong bundle chính. Không import gì từ phần còn lại của app.
 *
 * Model detective.glb xuất từ Blender: một khung xương, 7 clip (Idle và 6 biểu cảm).
 * Mặt, bàn tay, đạo cụ của từng biểu cảm là các nhóm riêng, đổi bằng cách bật tắt
 * theo tên: Face_<expr>, HandR_<Clip>, HandL_<Clip>, Props_<Clip>.
 */
import {
  AnimationMixer,
  Color,
  FrontSide,
  MathUtils,
  MeshBasicMaterial,
  OrthographicCamera,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type AnimationAction,
  type Bone,
  type Material,
  type Mesh,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const EXPRESSIONS = ['Cool', 'Angry', 'Zen', 'Cry', 'Peek', 'Sleepy'] as const;
type Clip = 'Idle' | (typeof EXPRESSIONS)[number];

/**
 * Khung hero dùng hệ tọa độ 1200x900 của cảnh SVG. Thám tử đứng giữa phòng,
 * đế giày chạm sàn ở y = 815; 1 mét trong Blender bằng 430 đơn vị khung.
 */
const FRAME = { w: 1200, h: 900, cx: 600, floor: 815, unit: 430 };

const COLORS = {
  white: new Color('#f3f1ea'),
  black: new Color('#0d0d0d'),
  red: new Color('#d8232c'),
};

const FIRST_DELAY = 2.5;
const HOLD = 4;
const FADE = 0.3;

export interface DetectiveHandle {
  /** Đổi sang biểu cảm kế tiếp (khi bấm vào khung). */
  next(): void;
  dispose(): void;
}

function toonMaterial(name: string): Material {
  if (name.startsWith('OutlineWhite'))
    return new MeshBasicMaterial({ color: COLORS.white, side: FrontSide });
  if (name.startsWith('Outline'))
    return new MeshBasicMaterial({ color: COLORS.black, side: FrontSide });
  if (name.startsWith('Toon_Black')) return new MeshBasicMaterial({ color: COLORS.black });
  if (name.startsWith('Toon_Red')) return new MeshBasicMaterial({ color: COLORS.red });
  return new MeshBasicMaterial({ color: COLORS.white });
}

const easeOutBack = (t: number) => {
  const c = 1.7;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

export async function mountDetective(
  canvas: HTMLCanvasElement,
  modelUrl: string,
  onReady: () => void,
): Promise<DetectiveHandle> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const camera = new OrthographicCamera(
    -FRAME.cx / FRAME.unit,
    (FRAME.w - FRAME.cx) / FRAME.unit,
    FRAME.floor / FRAME.unit,
    -(FRAME.h - FRAME.floor) / FRAME.unit,
    0.1,
    20,
  );
  camera.position.set(0, 0, 10);

  const scene = new Scene();
  const gltf = await new GLTFLoader().loadAsync(modelUrl);
  const model = gltf.scene;
  scene.add(model);

  const cache = new Map<string, Material>();
  model.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const name = (mesh.material as Material).name || '';
    if (!cache.has(name)) cache.set(name, toonMaterial(name));
    (mesh.material as Material).dispose();
    mesh.material = cache.get(name)!;
    mesh.frustumCulled = false;
  });

  // Các nhóm biến thể theo biểu cảm.
  const groups = new Map<string, Object3D>();
  model.traverse((o) => {
    if (/^(Face|HandR|HandL|Props)_/.test(o.name)) groups.set(o.name, o);
  });
  const propsScale = new Map<Object3D, Vector3>();
  for (const [name, o] of groups) if (name.startsWith('Props_')) propsScale.set(o, o.scale.clone());

  const mixer = new AnimationMixer(model);
  const actions = new Map<string, AnimationAction>();
  for (const clip of gltf.animations) actions.set(clip.name, mixer.clipAction(clip));

  const head = model.getObjectByName('head') as Bone | undefined;

  let current: Clip | null = null;
  let props: Object3D | undefined;
  let propsT = 1;

  function show(clip: Clip) {
    const want = new Set([
      `Face_${clip.toLowerCase()}`,
      `HandR_${clip}`,
      `HandL_${clip}`,
      `Props_${clip}`,
    ]);
    for (const [name, o] of groups) o.visible = want.has(name);
    props = groups.get(`Props_${clip}`);
    propsT = 0;
    const next = actions.get(clip);
    const prev = current ? actions.get(current) : undefined;
    if (next) {
      next.reset().play();
      if (prev && prev !== next) next.crossFadeFrom(prev, FADE, false);
    }
    current = clip;
  }

  // Lượt biểu cảm: đứng chờ một lúc rồi lần lượt qua 6 biểu cảm.
  let index = -1;
  let timer = FIRST_DELAY;
  function next() {
    index = (index + 1) % EXPRESSIONS.length;
    show(EXPRESSIONS[index]!);
    timer = HOLD;
  }
  show('Idle');

  // Đầu nhìn theo con trỏ.
  const pointer = { x: 0, y: 0, active: false };
  const look = { yaw: 0, pitch: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const headPos = new Vector3();
  const qWorld = new Quaternion();
  const qParent = new Quaternion();
  const qAdd = new Quaternion();
  const euler = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0) };
  const qa = new Quaternion();
  const qb = new Quaternion();

  function aimHead(dt: number) {
    if (!head) return;
    let yaw = 0;
    let pitch = 0;
    if (pointer.active) {
      const rect = canvas.getBoundingClientRect();
      head.getWorldPosition(headPos).project(camera);
      const hx = rect.left + ((headPos.x + 1) / 2) * rect.width;
      const hy = rect.top + ((1 - headPos.y) / 2) * rect.height;
      yaw = MathUtils.clamp((pointer.x - hx) / (rect.width * 0.6), -1, 1) * 0.45;
      pitch = MathUtils.clamp((pointer.y - hy) / (rect.height * 0.6), -1, 1) * 0.3;
    }
    const k = 1 - Math.exp(-dt * 6);
    look.yaw += (yaw - look.yaw) * k;
    look.pitch += (pitch - look.pitch) * k;
    // Quay quanh trục thế giới, đổi sang hệ của xương cha.
    qa.setFromAxisAngle(euler.y, look.yaw);
    qb.setFromAxisAngle(euler.x, look.pitch);
    qWorld.multiplyQuaternions(qa, qb);
    head.parent!.getWorldQuaternion(qParent);
    qAdd.copy(qParent).invert().multiply(qWorld).multiply(qParent);
    head.quaternion.premultiply(qAdd);
  }

  // Chỉ chạy khi khung đang hiện trên màn hình và tab đang mở.
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const io =
    'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          if (visible) start();
        })
      : null;
  io?.observe(canvas);
  const onVisibility = () => {
    if (!document.hidden) start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (
      w &&
      h &&
      (canvas.width !== Math.round(w * renderer.getPixelRatio()) ||
        canvas.height !== Math.round(h * renderer.getPixelRatio()))
    ) {
      renderer.setSize(w, h, false);
    }
  }

  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    timer -= dt;
    if (timer <= 0) next();
    mixer.update(dt);
    aimHead(dt);
    if (props && propsT < 1) {
      propsT = Math.min(propsT + dt / 0.35, 1);
      const base = propsScale.get(props)!;
      props.scale.copy(base).multiplyScalar(MathUtils.lerp(0.4, 1, easeOutBack(propsT)));
    }
    resize();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  resize();
  mixer.update(0);
  renderer.render(scene, camera);
  onReady();
  start();

  return {
    next,
    dispose() {
      cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      mixer.stopAllAction();
      model.traverse((o) => (o as Mesh).geometry?.dispose());
      for (const m of cache.values()) m.dispose();
      renderer.dispose();
    },
  };
}
