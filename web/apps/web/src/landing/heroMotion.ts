/**
 * Tính toán chuyển động của cảnh hero (mục 5.2), viết thành hàm thuần để test.
 * Toàn bộ tọa độ theo khung SVG 1200x900, thời gian tính bằng giây.
 */
import {
  BODY,
  FLOOR_Y,
  SEATED,
  TISSUE_ANCHOR,
  type ArmPose,
  type LegPose,
  type Pose,
} from './heroPose';

export type Vec = { x: number; y: number };

export const SCENE_WIDTH = 1200;

export const MOTION = {
  /** Đứng dậy và ngồi xuống. */
  riseTime: 0.4,
  sitTime: 0.45,
  /** Tốc độ đi, đơn vị khung mỗi giây. */
  speed: 300,
  /** Quãng đi ứng với một radian của chu kỳ bước. */
  stride: 30,
  /** Giới hạn vị trí hông khi đi, để nhân vật không ra khỏi khung. */
  minX: 215,
  maxX: 985,
  /** Sai số coi như đã tới đích. */
  arrive: 3,
  /** Con trỏ đứng yên quá thời gian này thì thám tử quay về ngồi. */
  idleReturn: 3,
  /** Dải giấy dài quá 60% chiều ngang khung thì đứt. */
  breakLength: SCENE_WIDTH * 0.6,
  fallTime: 0.5,
  /** Đoạn giấy rơi nằm trên sàn bao lâu rồi mờ dần. */
  fallenStay: 1.6,
  fallenFade: 0.8,
  /** Mẩu giấy mới hiện dần ở gót giày. */
  attachFade: 0.4,
  /** Kịch bản khi chạm trên điện thoại. */
  tapTargetX: 230,
  tapPause: 0.5,
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Giống rotate(deg) của SVG: chiều kim đồng hồ là dương vì trục y hướng xuống. */
function rotate(v: Vec, deg: number): Vec {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });

export type LegPoints = { knee: Vec; ankle: Vec; sole: Vec; heel: Vec };

/** Vị trí các điểm trên một chân, trong hệ tọa độ của nhân vật (gốc ở hông). */
export function legLocal(leg: LegPose, side: 1 | -1): LegPoints {
  const hip = { x: side * BODY.hipOffset, y: 0 };
  const knee = add(hip, rotate({ x: 0, y: BODY.thighLength * leg.thighScale }, leg.thigh));
  const shinAngle = leg.thigh + leg.shin;
  const ankle = add(knee, rotate({ x: 0, y: BODY.shinLength }, shinAngle));
  const footAngle = shinAngle + leg.foot;
  const sole = add(ankle, rotate({ x: 0, y: BODY.footHeight }, footAngle));
  const heel = add(ankle, rotate({ x: BODY.heel.x * leg.toe, y: BODY.heel.y }, footAngle));
  return { knee, ankle, sole, heel };
}

/**
 * Độ lật ngang khi quay người. Không cho co về 0 để nhân vật không bị ép
 * thành một đường mảnh giữa lúc quay: lật thẳng từ -0,35 sang 0,35.
 */
export function facingScale(facing: number): number {
  return (facing < 0 ? -1 : 1) * (0.35 + 0.65 * Math.min(1, Math.abs(facing)));
}

/** Đổi một điểm của nhân vật sang tọa độ khung. */
export function toScene(pose: Pose, p: Vec): Vec {
  return { x: pose.x + facingScale(pose.facing) * BODY.scale * p.x, y: pose.y + BODY.scale * p.y };
}

/** Gót giày phải, nơi dính mẩu giấy vệ sinh. */
export function heelPoint(pose: Pose): Vec {
  return toScene(pose, legLocal(pose.legR, 1).heel);
}

/** Đặt hông ở độ cao sao cho bàn chân thấp nhất chạm sàn. */
export function grounded(pose: Pose): Pose {
  const lowest = Math.max(legLocal(pose.legL, -1).sole.y, legLocal(pose.legR, 1).sole.y);
  return { ...pose, y: FLOOR_Y - BODY.scale * lowest };
}

function lerpLeg(a: LegPose, b: LegPose, t: number): LegPose {
  return {
    thigh: lerp(a.thigh, b.thigh, t),
    thighScale: lerp(a.thighScale, b.thighScale, t),
    shin: lerp(a.shin, b.shin, t),
    foot: lerp(a.foot, b.foot, t),
    toe: lerp(a.toe, b.toe, t),
  };
}
const lerpArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({
  upper: lerp(a.upper, b.upper, t),
  fore: lerp(a.fore, b.fore, t),
});

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    facing: lerp(a.facing, b.facing, t),
    lean: lerp(a.lean, b.lean, t),
    head: lerp(a.head, b.head, t),
    legL: lerpLeg(a.legL, b.legL, t),
    legR: lerpLeg(a.legR, b.legR, t),
    armL: lerpArm(a.armL, b.armL, t),
    armR: lerpArm(a.armR, b.armR, t),
    clasp: t < 0.5 ? a.clasp : b.clasp,
    lookX: lerp(a.lookX, b.lookX, t),
    lookY: lerp(a.lookY, b.lookY, t),
  };
}

/**
 * Dáng đứng và đi. phase là chu kỳ bước (radian), amount từ 0 (đứng yên) tới 1 (đi hết cỡ).
 * Chân trái bước lên khi sin(phase) dương, tay phải vung ngược lại.
 */
export function walkPose(x: number, facing: number, phase: number, amount: number): Pose {
  const s = Math.sin(phase) * amount;
  const c = Math.cos(phase);
  const leg = (sign: 1 | -1): LegPose => {
    const thigh = -sign * 22 * s;
    const shin = 30 * Math.max(0, sign * c) * amount;
    return { thigh, thighScale: 1, shin, foot: -0.7 * (thigh + shin), toe: 1 };
  };
  return grounded({
    x,
    y: 0,
    facing,
    lean: 5 * amount,
    head: -2 * amount,
    legL: leg(1),
    legR: leg(-1),
    armL: { upper: 8 + 16 * s, fore: -14 },
    armR: { upper: -8 - 16 * s, fore: -14 },
    clasp: false,
    lookX: 0.8,
    lookY: 0,
  });
}

/* ---------- Dải giấy vệ sinh ---------- */

export type Strip = { a: Vec; c: Vec; b: Vec; length: number };

/** Độ dài đường cong bậc hai, đo bằng cách chia nhỏ thành đoạn thẳng. */
export function curveLength(a: Vec, c: Vec, b: Vec, segments = 24): number {
  let length = 0;
  let prev = a;
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const u = 1 - t;
    const p = {
      x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    };
    length += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return length;
}

/**
 * Dải giấy nối cuộn giấy (anchor) với gót giày (heel). Giấy võng xuống theo
 * khoảng cách giữa hai đầu, nhưng không bao giờ võng thấp hơn mặt sàn.
 */
export function tissueStrip(anchor: Vec, heel: Vec, floorY = FLOOR_Y + 6): Strip {
  const distance = Math.hypot(heel.x - anchor.x, heel.y - anchor.y);
  const sag = 0.18 * distance + 12;
  const mid = { x: (anchor.x + heel.x) / 2, y: (anchor.y + heel.y) / 2 };
  // Điểm giữa của đường cong bậc hai thấp hơn trung điểm một nửa độ dời của điểm điều khiển.
  const c = { x: mid.x, y: Math.min(mid.y + 2 * sag, floorY) };
  return { a: anchor, c, b: heel, length: curveLength(anchor, c, heel) };
}

export const shouldBreak = (strip: Strip, limit = MOTION.breakLength) => strip.length > limit;

/** Đoạn giấy đã đứt rơi xuống sàn: hai điểm còn lại hạ dần xuống mặt sàn. */
export function fallingStrip(strip: Strip, t: number, floorY = FLOOR_Y + 4): Strip {
  const k = clamp(t / MOTION.fallTime, 0, 1) ** 2;
  const a = {
    x: lerp(strip.a.x, lerp(strip.a.x, strip.b.x, 0.35), k),
    y: lerp(strip.a.y, floorY, k),
  };
  const c = { x: strip.c.x, y: lerp(strip.c.y, floorY + 2, k) };
  return { a, c, b: strip.b, length: curveLength(a, c, strip.b) };
}

/** Góc giật của cuộn giấy sau khi đứt, tắt dần trong khoảng 0,7 giây. */
export const rollJolt = (sinceBreak: number) =>
  sinceBreak > 0.7 ? 0 : 7 * Math.exp(-sinceBreak * 7) * Math.sin(sinceBreak * 40);

/* ---------- Máy trạng thái ---------- */

export type Mode = 'seated' | 'rising' | 'walking' | 'sitting';

export type MotionState = {
  mode: Mode;
  /** Thời gian đã ở trạng thái hiện tại. */
  t: number;
  x: number;
  facing: number;
  facingTarget: 1 | -1;
  phase: number;
  amount: number;
  /** Đang đi về chỗ ngồi. */
  returning: boolean;
  /** Thời gian từ lần cuối con trỏ di chuyển trong vùng hero. */
  idle: number;
  /** Kịch bản chạm trên điện thoại: đi ra, dừng, đi về. */
  script: null | { stage: 'out' | 'pause' | 'back'; t: number };
  look: Vec;
  tissue: {
    attached: boolean;
    opacity: number;
    fallen: null | { strip: Strip; t: number };
    sinceBreak: number;
    breaks: number;
  };
};

export type MotionInput = {
  /** Con trỏ chuột theo tọa độ khung, null nếu chưa biết. */
  pointer: Vec | null;
  /** Con trỏ đang ở trong vùng hero. */
  inside: boolean;
  /** Con trỏ vừa di chuyển trong vùng hero. */
  moved: boolean;
  /** Vừa chạm vào thám tử (cảm ứng). */
  tap: boolean;
};

const SEATED_LOOK = { x: SEATED.lookX, y: SEATED.lookY };

export function initialMotion(): MotionState {
  return {
    mode: 'seated',
    t: 0,
    x: SEATED.x,
    facing: 1,
    facingTarget: 1,
    phase: 0,
    amount: 0,
    returning: false,
    idle: 0,
    script: null,
    look: SEATED_LOOK,
    tissue: { attached: true, opacity: 1, fallen: null, sinceBreak: Infinity, breaks: 0 },
  };
}

/** Mắt nhìn theo con trỏ: hướng từ đầu nhân vật tới con trỏ, giới hạn trong [-1, 1]. */
export function lookAt(pose: Pose, pointer: Vec): Vec {
  const head = toScene(pose, { x: 0, y: -194 });
  return {
    x: clamp(((pointer.x - head.x) / 300) * Math.sign(pose.facing || 1), -1, 1),
    y: clamp((pointer.y - head.y) / 240, -1, 1),
  };
}

const seatedPose = (look: Vec): Pose => ({ ...SEATED, lookX: look.x, lookY: look.y });

export function poseOf(state: MotionState): Pose {
  const stand = (look: Vec) => ({
    ...walkPose(state.x, state.facing, state.phase, state.amount),
    lookX: look.x,
    lookY: look.y,
  });
  switch (state.mode) {
    case 'seated':
      return seatedPose(state.look);
    case 'rising':
      return grounded(
        lerpPose(
          seatedPose(state.look),
          stand(state.look),
          ease(clamp(state.t / MOTION.riseTime, 0, 1)),
        ),
      );
    case 'walking':
      return stand(state.look);
    case 'sitting':
      return grounded(
        lerpPose(
          stand(state.look),
          seatedPose(state.look),
          ease(clamp(state.t / MOTION.sitTime, 0, 1)),
        ),
      );
  }
}

export function stripOf(state: MotionState): Strip | null {
  return state.tissue.attached ? tissueStrip(TISSUE_ANCHOR, heelPoint(poseOf(state))) : null;
}

/** Không còn gì cần vẽ lại: đang ngồi yên, giấy đã nằm yên và hiện đủ. */
export function isResting(state: MotionState): boolean {
  const { tissue } = state;
  return (
    state.mode === 'seated' &&
    tissue.fallen === null &&
    tissue.opacity >= 1 &&
    tissue.sinceBreak > 0.7
  );
}

function walkTarget(
  state: MotionState,
  input: MotionInput,
): { target: number; returning: boolean } {
  if (state.script) {
    if (state.script.stage === 'out') return { target: MOTION.tapTargetX, returning: false };
    if (state.script.stage === 'pause') return { target: state.x, returning: false };
    return { target: SEATED.x, returning: true };
  }
  if (state.returning || !input.inside || !input.pointer || state.idle > MOTION.idleReturn)
    return { target: SEATED.x, returning: true };
  return { target: clamp(input.pointer.x, MOTION.minX, MOTION.maxX), returning: false };
}

/** Một bước mô phỏng sau dt giây. Không sửa state cũ. */
export function step(prev: MotionState, input: MotionInput, dt: number): MotionState {
  const s: MotionState = { ...prev, tissue: { ...prev.tissue }, t: prev.t + dt };
  s.idle = input.moved ? 0 : prev.idle + dt;
  if (input.moved && !s.script) s.returning = false;

  switch (s.mode) {
    case 'seated': {
      if (input.tap || (input.moved && input.inside)) {
        s.mode = 'rising';
        s.t = 0;
        s.phase = 0;
        s.amount = 0;
        s.returning = false;
        if (input.tap) s.script = { stage: 'out', t: 0 };
        const target = input.tap ? MOTION.tapTargetX : (input.pointer?.x ?? s.x);
        s.facingTarget = target < s.x ? -1 : 1;
      }
      break;
    }
    case 'rising': {
      if (s.t >= MOTION.riseTime) {
        s.mode = 'walking';
        s.t = 0;
      }
      break;
    }
    case 'walking': {
      if (s.script) s.script = { ...s.script, t: s.script.t + dt };
      const { target, returning } = walkTarget(s, input);
      s.returning = returning;
      const dx = target - s.x;
      if (Math.abs(dx) > MOTION.arrive) {
        const dir = dx < 0 ? -1 : 1;
        const move = Math.min(Math.abs(dx), MOTION.speed * dt);
        s.facingTarget = dir;
        s.x = clamp(s.x + dir * move, MOTION.minX, MOTION.maxX);
        s.phase += move / MOTION.stride;
        s.amount = Math.min(1, s.amount + dt * 8);
      } else {
        s.amount = Math.max(0, s.amount - dt * 8);
        if (s.script?.stage === 'out') s.script = { stage: 'pause', t: 0 };
        else if (s.script?.stage === 'pause' && s.script.t > MOTION.tapPause)
          s.script = { stage: 'back', t: 0 };
        else if (s.returning && s.amount === 0) {
          s.mode = 'sitting';
          s.t = 0;
          s.facingTarget = 1;
        }
      }
      break;
    }
    case 'sitting': {
      if (s.t >= MOTION.sitTime) {
        s.mode = 'seated';
        s.t = 0;
        s.script = null;
        s.returning = false;
        s.x = SEATED.x;
        if (!s.tissue.attached) s.tissue = { ...s.tissue, attached: true, opacity: 0 };
      }
      break;
    }
  }

  // Quay người dần về hướng đi.
  const turn = s.facingTarget - s.facing;
  s.facing += Math.sign(turn) * Math.min(Math.abs(turn), dt * 12);

  // Mắt: ngồi thì nhìn theo con trỏ, đi thì nhìn về phía trước.
  const pose = poseOf(s);
  if (s.mode === 'seated' || s.mode === 'rising')
    s.look = input.pointer ? lookAt(pose, input.pointer) : SEATED_LOOK;
  else s.look = { x: 0.8, y: 0 };

  // Giấy vệ sinh.
  const tissue = s.tissue;
  tissue.sinceBreak += dt;
  tissue.opacity = Math.min(1, tissue.opacity + dt / MOTION.attachFade);
  if (tissue.fallen) {
    const t = tissue.fallen.t + dt;
    tissue.fallen =
      t > MOTION.fallTime + MOTION.fallenStay + MOTION.fallenFade
        ? null
        : { strip: tissue.fallen.strip, t };
  }
  if (tissue.attached && s.mode !== 'seated') {
    const strip = tissueStrip(TISSUE_ANCHOR, heelPoint(pose));
    if (shouldBreak(strip)) {
      tissue.attached = false;
      tissue.fallen = { strip, t: 0 };
      tissue.sinceBreak = 0;
      tissue.breaks += 1;
    }
  }
  return s;
}

/** Độ mờ của đoạn giấy đã rơi. */
export function fallenOpacity(t: number): number {
  const start = MOTION.fallTime + MOTION.fallenStay;
  return t < start ? 1 : clamp(1 - (t - start) / MOTION.fallenFade, 0, 1);
}
