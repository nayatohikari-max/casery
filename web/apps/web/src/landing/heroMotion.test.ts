import { describe, expect, it } from 'vitest';
import {
  MOTION,
  SCENE_WIDTH,
  fallingStrip,
  grounded,
  heelPoint,
  initialMotion,
  isResting,
  legLocal,
  poseOf,
  rollJolt,
  shouldBreak,
  step,
  stripOf,
  tissueStrip,
  walkPose,
  type MotionInput,
  type MotionState,
} from './heroMotion';
import { BODY, FLOOR_Y, SEATED, TISSUE_ANCHOR, type Pose } from './heroPose';

const dt = 1 / 60;
const idle: MotionInput = { pointer: null, inside: false, moved: false, tap: false };

function lowestSole(pose: Pose) {
  const left = legLocal(pose.legL, -1).sole.y;
  const right = legLocal(pose.legR, 1).sole.y;
  return pose.y + BODY.scale * Math.max(left, right);
}

/** Chạy mô phỏng trong `seconds` giây với cùng một đầu vào. */
function run(state: MotionState, input: MotionInput, seconds: number) {
  const frames: MotionState[] = [];
  let s = state;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    s = step(s, input, dt);
    input = { ...input, moved: input.moved && input.inside, tap: false };
    frames.push(s);
  }
  return { state: s, frames };
}

describe('dải giấy vệ sinh', () => {
  const anchor = TISSUE_ANCHOR;

  it('nối đúng cuộn giấy với gót giày và dài ít nhất bằng khoảng cách thẳng', () => {
    const heel = { x: 400, y: 800 };
    const strip = tissueStrip(anchor, heel);
    expect(strip.a).toEqual(anchor);
    expect(strip.b).toEqual(heel);
    expect(strip.length).toBeGreaterThanOrEqual(Math.hypot(heel.x - anchor.x, heel.y - anchor.y));
  });

  it('võng xuống nhưng không thấp hơn mặt sàn', () => {
    for (const x of [200, 500, 800, 950]) {
      const strip = tissueStrip(anchor, { x, y: FLOOR_Y - 8 });
      expect(strip.c.y).toBeGreaterThan(Math.min(strip.a.y, strip.b.y));
      expect(strip.c.y).toBeLessThanOrEqual(FLOOR_Y + 6);
    }
  });

  it('càng xa càng dài, và đứt khi vượt 60% chiều ngang khung', () => {
    const near = tissueStrip(anchor, { x: 800, y: 800 });
    const far = tissueStrip(anchor, { x: 200, y: 800 });
    expect(far.length).toBeGreaterThan(near.length);
    expect(MOTION.breakLength).toBe(SCENE_WIDTH * 0.6);
    expect(shouldBreak(near)).toBe(false);
    expect(shouldBreak(far)).toBe(true);
  });

  it('đoạn đã đứt rơi hẳn xuống sàn', () => {
    const strip = tissueStrip(anchor, { x: 250, y: 805 });
    const landed = fallingStrip(strip, MOTION.fallTime);
    expect(landed.a.y).toBeCloseTo(FLOOR_Y + 4);
    expect(landed.b).toEqual(strip.b);
  });

  it('cuộn giấy giật rồi đứng yên', () => {
    expect(rollJolt(0.05)).not.toBe(0);
    expect(rollJolt(1)).toBe(0);
  });
});

describe('tư thế', () => {
  it('ngồi và đi đều đặt bàn chân thấp nhất lên sàn', () => {
    expect(lowestSole(SEATED)).toBeCloseTo(FLOOR_Y);
    for (let phase = 0; phase < Math.PI * 2; phase += 0.4) {
      expect(lowestSole(walkPose(500, 1, phase, 1))).toBeCloseTo(FLOOR_Y);
    }
    expect(lowestSole(grounded({ ...SEATED, y: 0 }))).toBeCloseTo(FLOOR_Y);
  });

  it('gót giày nằm phía sau theo hướng đi', () => {
    const right = walkPose(500, 1, 0, 0);
    const left = walkPose(500, -1, 0, 0);
    expect(heelPoint(right).x).toBeLessThan(right.x + BODY.hipOffset * BODY.scale);
    expect(heelPoint(left).x).toBeGreaterThan(left.x - BODY.hipOffset * BODY.scale);
  });
});

describe('máy trạng thái', () => {
  it('đứng yên khi chưa có tương tác', () => {
    const s = initialMotion();
    expect(isResting(s)).toBe(true);
    expect(step(s, idle, dt).mode).toBe('seated');
  });

  it('rê chuột trong hero thì đứng dậy trong khoảng 0,4 giây rồi đi theo con trỏ', () => {
    const input: MotionInput = {
      pointer: { x: 900, y: 600 },
      inside: true,
      moved: true,
      tap: false,
    };
    let s = step(initialMotion(), input, dt);
    expect(s.mode).toBe('rising');
    s = run(s, { ...input, moved: false }, MOTION.riseTime + 0.05).state;
    expect(s.mode).toBe('walking');
    s = run(s, input, 1.5).state;
    expect(s.x).toBeCloseTo(900, -1);
    expect(s.facing).toBe(1);
  });

  it('đi sang trái thì quay mặt sang trái và không ra khỏi khung', () => {
    const input: MotionInput = {
      pointer: { x: -500, y: 600 },
      inside: true,
      moved: true,
      tap: false,
    };
    const { state } = run(initialMotion(), input, 3);
    expect(state.facing).toBe(-1);
    expect(state.x).toBeGreaterThanOrEqual(MOTION.minX);
  });

  it('đi xa thì giấy đứt đúng một lần, về ngồi thì có mẩu giấy mới', () => {
    const away: MotionInput = {
      pointer: { x: 150, y: 600 },
      inside: true,
      moved: true,
      tap: false,
    };
    let { state } = run(initialMotion(), away, 3);
    expect(state.tissue.attached).toBe(false);
    expect(state.tissue.breaks).toBe(1);
    expect(state.tissue.fallen).not.toBeNull();
    // Chuột rời vùng hero: thám tử đi về và ngồi xuống.
    state = run(state, idle, 4).state;
    expect(state.mode).toBe('seated');
    expect(state.x).toBe(SEATED.x);
    expect(state.tissue.attached).toBe(true);
    expect(state.tissue.breaks).toBe(1);
  });

  it('con trỏ đứng yên khoảng 3 giây thì quay về ngồi', () => {
    const input: MotionInput = {
      pointer: { x: 800, y: 600 },
      inside: true,
      moved: true,
      tap: false,
    };
    let s = run(initialMotion(), input, 1.5).state;
    expect(s.mode).toBe('walking');
    s = run(s, { ...input, moved: false }, MOTION.idleReturn + 2).state;
    expect(s.mode).toBe('seated');
  });

  it('chạm vào thám tử thì tự chạy cả cảnh: đứng, đi, đứt giấy, quay về ngồi', () => {
    const tap: MotionInput = { ...idle, tap: true };
    const { state, frames } = run(initialMotion(), tap, 8);
    const modes = new Set(frames.map((f) => f.mode));
    expect([...modes]).toEqual(expect.arrayContaining(['rising', 'walking', 'sitting', 'seated']));
    expect(Math.min(...frames.map((f) => f.x))).toBeLessThan(MOTION.tapTargetX + 10);
    expect(state.tissue.breaks).toBe(1);
    expect(state.mode).toBe('seated');
    expect(state.script).toBeNull();
  });

  it('giấy dính ở gót giày trong lúc đi', () => {
    const input: MotionInput = {
      pointer: { x: 850, y: 600 },
      inside: true,
      moved: true,
      tap: false,
    };
    const s = run(initialMotion(), input, 1).state;
    const strip = stripOf(s)!;
    expect(strip.b).toEqual(heelPoint(poseOf(s)));
  });
});
