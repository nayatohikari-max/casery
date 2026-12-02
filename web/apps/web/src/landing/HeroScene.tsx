import { memo, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  facingScale,
  fallenOpacity,
  fallingStrip,
  poseOf,
  rollJolt,
  stripOf,
  type Strip,
} from './heroMotion';
import { BODY, ROLL, type ArmPose, type LegPose, type Pose } from './heroPose';
import { useHeroMotion, usePrefersReducedMotion } from './useHeroMotion';

/**
 * Cảnh hero vẽ lại bằng SVG theo mẫu hero-scene.png: thám tử ngồi trong
 * phòng vệ sinh, hai bên là bảng chứng cứ nối chỉ đỏ. Khung 1200x900 (4:3).
 * Chỉ để trang trí, nên luôn aria-hidden.
 */

const INK = '#111';
const WHITE = '#fafafa';
const TILE = '#ececec';
const BOARD = '#8e8e8e';
const PAPER = '#f6f3ec';
const RED = 'var(--red)';

/** Điểm tụ của phối cảnh một điểm. */
const VP = { x: 600, y: 380 };
/** Tường sau. */
const BACK = { l: 330, r: 870, t: 110, b: 600 };
/** Tỉ lệ khoảng cách từ mép khung tới góc tường sau so với tới điểm tụ: 270 / 600. */
const DEPTH = 0.45;
/** Đổi tọa độ y ở mép khung (x = 0 hoặc 1200) sang tọa độ y ở góc tường sau. */
const toBack = (y: number) => VP.y + (y - VP.y) * DEPTH;
/** Ngược lại: y ở góc tường sau sang y ở mép khung. */
const toEdge = (y: number) => VP.y + (y - VP.y) / DEPTH;

const SIDE_FLOOR = toEdge(BACK.b);
const SPLIT = 560;

const leftWall = `0,${toEdge(BACK.t)} ${BACK.l},${BACK.t} ${BACK.l},${BACK.b} 0,${SIDE_FLOOR}`;
const rightWall = `1200,${toEdge(BACK.t)} ${BACK.r},${BACK.t} ${BACK.r},${BACK.b} 1200,${SIDE_FLOOR}`;
const floor = `${BACK.l},${BACK.b} ${BACK.r},${BACK.b} 1200,${SIDE_FLOOR} 1200,900 0,900 0,${SIDE_FLOOR}`;

const grout = { stroke: INK, strokeWidth: 3, strokeOpacity: 0.75 } as const;
const groutDark = { stroke: '#fff', strokeWidth: 2.5, strokeOpacity: 0.28 } as const;
const outline = { stroke: INK, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Vị trí cột gạch trên tường bên, dày dần về phía tường sau. */
const sideColumns = [92, 170, 232, 284];

function SideWall({ mirror }: { mirror?: boolean }) {
  const id = mirror ? 'wall-r' : 'wall-l';
  const x = (v: number) => (mirror ? 1200 - v : v);
  const topAt = (v: number) => toEdge(BACK.t) + ((BACK.t - toEdge(BACK.t)) * v) / BACK.l;
  const splitAt = (v: number) => SPLIT + ((toBack(SPLIT) - SPLIT) * v) / BACK.l;
  const bottomAt = (v: number) => SIDE_FLOOR + ((BACK.b - SIDE_FLOOR) * v) / BACK.l;
  return (
    <g>
      <clipPath id={id}>
        <polygon points={mirror ? rightWall : leftWall} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={mirror ? BACK.r : 0} width={1200 - BACK.r} y={0} height={900} fill={TILE} />
        <polygon
          points={`${x(0)},-400 ${x(BACK.l)},-400 ${x(BACK.l)},${toBack(SPLIT)} ${x(0)},${SPLIT}`}
          fill={INK}
        />
        {sideColumns.map((v) => (
          <g key={v}>
            <path d={`M${x(v)} ${topAt(v)} V${splitAt(v)}`} {...groutDark} />
            <path d={`M${x(v)} ${splitAt(v)} V${bottomAt(v)}`} {...grout} />
          </g>
        ))}
        {[180, 340, 470].map((y) => (
          <path key={y} d={`M${x(0)} ${y} L${x(BACK.l)} ${toBack(y)}`} {...groutDark} />
        ))}
        {[640, 720, 800].map((y) => (
          <path key={y} d={`M${x(0)} ${y} L${x(BACK.l)} ${toBack(y)}`} {...grout} />
        ))}
      </g>
    </g>
  );
}

function Room() {
  const backColumns = [390, 450, 510, 570, 630, 690, 750, 810];
  const floorRows = [622, 652, 694, 752, 830];
  return (
    <g>
      <rect width={1200} height={900} fill={INK} />
      {/* Tường sau: dải đen phía trên, gạch trắng phía dưới */}
      <rect x={BACK.l} y={BACK.t} width={BACK.r - BACK.l} height={BACK.b - BACK.t} fill={TILE} />
      <path d={`M${BACK.l} ${BACK.t} H${BACK.r} V250 Q600 196 ${BACK.l} 250 Z`} fill={INK} />
      {backColumns.map((x) => (
        <path key={x} d={`M${x} 236 V${BACK.b}`} {...grout} />
      ))}
      {[300, 360, 420, 480, 540].map((y) => (
        <path key={y} d={`M${BACK.l} ${y} H${BACK.r}`} {...grout} />
      ))}
      <SideWall />
      <SideWall mirror />
      {/* Sàn gạch, các đường dọc hội tụ về điểm tụ */}
      <clipPath id="room-floor">
        <polygon points={floor} />
      </clipPath>
      <g clipPath="url(#room-floor)">
        <rect y={BACK.b} width={1200} height={300} fill={TILE} />
        {Array.from({ length: 17 }, (_, i) => 90 + i * 60).map((x) => (
          <path
            key={x}
            d={`M${x} ${BACK.b} L${VP.x + ((x - VP.x) * (900 - VP.y)) / (BACK.b - VP.y)} 900`}
            {...grout}
          />
        ))}
        {floorRows.map((y) => (
          <path key={y} d={`M0 ${y} H1200`} {...grout} />
        ))}
      </g>
      {/* Mép phòng */}
      <g {...outline} strokeWidth={7} fill="none">
        <path d={`M${BACK.l} ${BACK.t} V${BACK.b} H${BACK.r} V${BACK.t}`} />
        <path
          d={`M${BACK.l} ${BACK.b} L0 ${SIDE_FLOOR} M${BACK.r} ${BACK.b} L1200 ${SIDE_FLOOR}`}
        />
        <path
          d={`M${BACK.l} ${BACK.t} L0 ${toEdge(BACK.t)} M${BACK.r} ${BACK.t} L1200 ${toEdge(BACK.t)}`}
        />
      </g>
      <path
        d={`M${BACK.l} ${BACK.t} H${BACK.r}`}
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={3}
      />
    </g>
  );
}

function Lamp() {
  return (
    <g>
      <path d="M600 0 V48" stroke={INK} strokeWidth={8} />
      <path d="M600 0 V48" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} />
      <path
        d="M512 112 Q514 52 600 46 Q686 52 688 112 Z"
        fill={INK}
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={3}
      />
      <ellipse cx={600} cy={112} rx={88} ry={15} fill={WHITE} {...outline} strokeWidth={5} />
    </g>
  );
}

/** Dòng chữ giả trên tờ giấy. */
function Lines({
  x,
  y,
  widths,
  gap = 12,
}: {
  x: number;
  y: number;
  widths: number[];
  gap?: number;
}) {
  return (
    <path
      d={widths.map((w, i) => `M${x} ${y + i * gap} h${w}`).join(' ')}
      stroke={INK}
      strokeWidth={4}
      strokeLinecap="round"
    />
  );
}

function Pin({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} l3 12`} stroke={INK} strokeWidth={3} />
      <circle cx={x} cy={y} r={8} fill={RED} stroke={INK} strokeWidth={3} />
      <circle cx={x - 2.5} cy={y - 2.5} r={2.2} fill="#fff" fillOpacity={0.7} />
    </g>
  );
}

function Question({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path
        d="M-11 -10 Q-11 -24 1 -24 Q13 -24 13 -12 Q13 -4 2 1 V9"
        fill="none"
        stroke="#fff"
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={2} cy={21} r={4.5} fill="#fff" />
    </g>
  );
}

/** Giấy trên bảng đung đưa nhẹ, mỗi tờ lệch nhịp một chút. */
const swayDelay = (x: number): CSSProperties => ({ animationDelay: `${-((x * 7) % 36) / 10}s` });

function Polaroid({
  x,
  y,
  w,
  h,
  rotate,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
}) {
  const pad = w * 0.1;
  return (
    <g className="hero-sway" style={swayDelay(x)}>
      <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
        <rect x={x} y={y} width={w} height={h} rx={3} fill={WHITE} {...outline} strokeWidth={5} />
        <rect x={x + pad} y={y + pad} width={w - 2 * pad} height={w - 2 * pad} fill={INK} />
        <Question x={x + w / 2} y={y + pad + (w - 2 * pad) / 2} size={w / 100} />
        <path
          d={`M${x + pad} ${y + h - pad * 1.4} h${w * 0.5}`}
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Note({
  x,
  y,
  w,
  h,
  rotate = 0,
  torn = false,
  lines,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  torn?: boolean;
  lines: number[];
}) {
  const teeth = 6;
  const step = w / teeth;
  const bottom = torn
    ? Array.from(
        { length: teeth },
        (_, i) =>
          `L${x + w - (i + 0.5) * step} ${y + h - (i % 2 ? 2 : 10)} L${x + w - (i + 1) * step} ${y + h}`,
      ).join(' ')
    : `L${x} ${y + h}`;
  return (
    <g className="hero-sway" style={swayDelay(x)}>
      <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
        <path
          d={`M${x} ${y} H${x + w} V${y + h} ${bottom} Z`}
          fill={WHITE}
          {...outline}
          strokeWidth={5}
        />
        <Lines
          x={x + w * 0.15}
          y={y + h * 0.28}
          widths={lines.map((f) => f * w * 0.7)}
          gap={h * 0.16}
        />
      </g>
    </g>
  );
}

/** Bảng ghim: viền trắng, mặt xám thu nhỏ vào giữa. */
function Board({ points }: { points: [number, number][] }) {
  const cx = points.reduce((sum, [x]) => sum + x, 0) / points.length;
  const cy = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
  const inset = points.map(([x, y]) => `${cx + (x - cx) * 0.92},${cy + (y - cy) * 0.92}`).join(' ');
  return (
    <g>
      <polygon points={points.join(' ')} fill={WHITE} {...outline} strokeWidth={7} />
      <polygon points={inset} fill={BOARD} stroke={INK} strokeWidth={3} />
    </g>
  );
}

function Evidence() {
  return (
    <g>
      {/* Bảng trái */}
      <Board
        points={[
          [24, 150],
          [304, 214],
          [304, 474],
          [24, 562],
        ]}
      />
      <Note x={52} y={196} w={124} h={86} rotate={-4} torn lines={[1, 0.8, 0.9]} />
      <Note x={196} y={242} w={76} h={88} rotate={5} lines={[1, 0.7, 0.9, 0.6]} />
      <Polaroid x={48} y={326} w={104} h={124} rotate={-5} />
      <Note x={178} y={372} w={86} h={86} rotate={4} torn lines={[0.9, 1, 0.6]} />
      <g transform="rotate(-9 64 530)">
        <rect x={18} y={490} width={92} height={80} fill={PAPER} {...outline} strokeWidth={5} />
        <path
          d="M44 512 L84 548 M84 512 L44 548"
          stroke={RED}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>

      {/* Bảng phải */}
      <Board
        points={[
          [896, 214],
          [1176, 150],
          [1176, 562],
          [896, 474],
        ]}
      />
      <g transform="rotate(3 1078 262)">
        <rect x={1004} y={186} width={148} height={156} fill={WHITE} {...outline} strokeWidth={5} />
        <clipPath id="print">
          <rect x={1014} y={196} width={128} height={136} />
        </clipPath>
        <g clipPath="url(#print)" fill="none" stroke={INK} strokeWidth={5}>
          {[14, 25, 36, 47, 58, 69].map((r, i) => (
            <ellipse
              key={r}
              cx={1078}
              cy={274}
              rx={r}
              ry={r * 1.3}
              strokeDasharray={i % 2 ? '30 8' : '48 10'}
            />
          ))}
        </g>
      </g>
      <Note x={912} y={262} w={70} h={96} rotate={-4} lines={[1, 0.8, 1, 0.6]} />
      <g transform="rotate(-3 1036 446)">
        <rect
          x={932}
          y={378}
          width={210}
          height={140}
          fill="#c9c9c9"
          {...outline}
          strokeWidth={5}
        />
        <path
          d="M932 420 L1010 410 L1060 440 L1142 430 M972 378 L986 518 M1040 378 L1030 470 L1060 518 M932 476 L1000 466 L1090 490 L1142 476 M1100 378 L1110 518"
          fill="none"
          stroke="#fff"
          strokeWidth={6}
        />
        <circle cx={1090} cy={452} r={24} fill="none" stroke={RED} strokeWidth={5} />
        <circle cx={1090} cy={452} r={5} fill={RED} />
      </g>

      {/* Tường giữa */}
      <g transform="rotate(-3 476 192)">
        <rect x={400} y={140} width={152} height={106} fill={WHITE} {...outline} strokeWidth={5} />
        <path
          d="M412 234 V204 H428 V184 H448 V206 H462 V166 H484 V192 H498 V176 H512 V208 H526 V188 H540 V234 Z"
          fill={INK}
        />
      </g>
      <Note x={582} y={150} w={74} h={60} rotate={2} lines={[1, 0.7, 0.9]} />
      <Polaroid x={704} y={138} w={104} h={124} rotate={6} />

      {/* Chỉ đỏ */}
      <g fill="none" stroke={RED} strokeWidth={3.5} strokeLinecap="round">
        <path d="M472 146 Q612 236 742 262" />
        <path d="M742 262 Q752 210 760 142" />
        <path d="M742 262 Q860 290 932 270" />
        <path d="M932 270 Q1000 300 1120 380" />
        <path d="M108 200 Q170 236 232 248" />
        <path d="M232 248 Q170 300 100 330" />
        <path d="M232 248 Q214 320 214 374" />
      </g>
      {[
        [472, 146],
        [760, 142],
        [742, 262],
        [932, 270],
        [1120, 380],
        [1120, 196],
        [108, 200],
        [232, 248],
        [100, 330],
        [214, 374],
      ].map(([x, y]) => (
        <Pin key={`${x}-${y}`} x={x!} y={y!} />
      ))}
    </g>
  );
}

/**
 * Cuộn giấy vệ sinh. spin là độ dài giấy đã kéo ra: các vạch trên thân cuộn
 * chạy theo để thấy cuộn đang xoay. jolt là góc giật khi giấy đứt.
 */
function ToiletPaper({ spin, jolt, tail }: { spin: number; jolt: number; tail: boolean }) {
  const { x, y, r } = ROLL;
  const seams = [0, 1, 2, 3].map((k) => spin / r + (k * Math.PI) / 2);
  return (
    <g transform={`rotate(${jolt} ${x + 84} ${y})`}>
      <path d={`M${x + 50} ${y - 34} h34 v76 h-34`} fill="#6f6f6f" {...outline} strokeWidth={5} />
      <rect
        x={x + 76}
        y={y - 46}
        width={16}
        height={100}
        rx={6}
        fill="#5a5a5a"
        {...outline}
        strokeWidth={5}
      />
      <rect x={x} y={y - r} width={58} height={2 * r} fill={WHITE} {...outline} strokeWidth={6} />
      {seams.map((angle, k) =>
        Math.cos(angle) > 0.15 ? (
          <path
            key={k}
            d={`M${x + 6} ${y + r * Math.sin(angle)} h46`}
            stroke={INK}
            strokeOpacity={0.35 * Math.cos(angle)}
            strokeWidth={3}
          />
        ) : null,
      )}
      <ellipse cx={x} cy={y} rx={24} ry={r} fill={WHITE} {...outline} strokeWidth={6} />
      <ellipse cx={x} cy={y} rx={9} ry={17} fill={INK} />
      {tail && (
        <path
          d={`M${x - 14} ${y + r - 8} V${y + r + 46} l8 -8 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -8 V${y + r - 2}`}
          fill={WHITE}
          {...outline}
          strokeWidth={5}
        />
      )}
    </g>
  );
}

/** Dải giấy vệ sinh vẽ theo đường cong bậc hai, có vạch răng cưa giữa các tờ. */
function TissueStrip({ strip, opacity }: { strip: Strip; opacity: number }) {
  const { a, c, b } = strip;
  const d = `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`;
  return (
    <g opacity={opacity} fill="none">
      <path d={d} stroke={INK} strokeWidth={22} />
      <path d={d} stroke={WHITE} strokeWidth={14} />
      <path
        d={d}
        stroke="#b9b9b9"
        strokeWidth={14}
        strokeDasharray="2 34"
        strokeDashoffset={-(strip.length % 36)}
      />
    </g>
  );
}

function Crumple({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-22 4 L-16 -14 L-2 -20 L8 -12 L22 -16 L26 0 L16 16 L0 12 L-12 20 Z"
        fill={WHITE}
        {...outline}
        strokeWidth={4}
      />
      <path d="M-8 -6 L4 2 L14 -4 M-4 8 L4 2" fill="none" stroke={INK} strokeWidth={2.5} />
    </g>
  );
}

function TrashCan() {
  return (
    <g>
      <clipPath id="bin">
        <path d="M70 706 L214 706 L198 862 L86 862 Z" />
      </clipPath>
      <path d="M70 706 L214 706 L198 862 L86 862 Z" fill="#2b2b2b" />
      <g clipPath="url(#bin)" stroke="#bdbdbd" strokeWidth={3}>
        {Array.from({ length: 9 }, (_, i) => 30 + i * 26).map((x) => (
          <g key={x}>
            <path d={`M${x} 700 l90 170`} />
            <path d={`M${x + 90} 700 l-90 170`} />
          </g>
        ))}
      </g>
      <path d="M70 706 L214 706 L198 862 L86 862 Z" fill="none" {...outline} strokeWidth={7} />
      <Crumple x={98} y={694} />
      <Crumple x={142} y={686} s={1.15} />
      <Crumple x={186} y={696} />
      <ellipse cx={142} cy={706} rx={74} ry={10} fill="none" {...outline} strokeWidth={7} />
      <Crumple x={120} y={872} s={1.2} />
      <Crumple x={236} y={862} s={0.9} />
    </g>
  );
}

function FloorSheets() {
  return (
    <g>
      <g transform="rotate(-10 930 852)">
        <rect x={878} y={826} width={104} height={56} fill={WHITE} {...outline} strokeWidth={5} />
        <Lines x={892} y={842} widths={[60, 44]} gap={14} />
      </g>
      <g transform="rotate(8 1000 862)">
        <rect x={952} y={838} width={96} height={52} fill={WHITE} {...outline} strokeWidth={5} />
        <Lines x={966} y={854} widths={[56, 40]} gap={14} />
      </g>
    </g>
  );
}

function ToiletBack() {
  return (
    <g>
      <rect
        x={568}
        y={432}
        width={204}
        height={136}
        rx={16}
        fill={WHITE}
        {...outline}
        strokeWidth={7}
      />
      <rect
        x={556}
        y={418}
        width={228}
        height={24}
        rx={10}
        fill={WHITE}
        {...outline}
        strokeWidth={7}
      />
      <path d="M592 466 h44" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}

function ToiletBowl() {
  return (
    <g>
      <ellipse cx={640} cy={812} rx={250} ry={22} fill={INK} />
      <path
        d="M516 624 Q520 706 590 738 L598 800 H714 L722 738 Q784 706 786 624 Z"
        fill={WHITE}
        {...outline}
        strokeWidth={7}
      />
      <ellipse cx={651} cy={624} rx={136} ry={26} fill={WHITE} {...outline} strokeWidth={7} />
      <path
        d="M736 690 Q760 676 770 650"
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  );
}

/* ---------- Thám tử ---------- */

/** Đoạn chi dạng viên thuốc, chạy dọc trục y từ 0 tới length. */
function Capsule({
  length,
  width,
  fill,
  stroke = INK,
  strokeWidth = 6,
}: {
  length: number;
  width: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <rect
      x={-width / 2}
      y={-width / 2}
      width={width}
      height={length + width}
      rx={width / 2}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      vectorEffect="non-scaling-stroke"
    />
  );
}

function Shoe({ toe }: { toe: number }) {
  return (
    <g transform={`scale(${toe} 1)`}>
      <path
        d="M24 30 Q40 30 36 10 Q30 -8 4 -10 L-20 -10 Q-34 4 -28 30 Z"
        fill={INK}
        stroke="#f2f2f2"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M12 -2 Q24 0 28 10"
        fill="none"
        stroke="#f2f2f2"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
}

function Leg({ pose, side }: { pose: LegPose; side: 1 | -1 }) {
  const thigh = BODY.thighLength * pose.thighScale;
  return (
    <g transform={`translate(${side * BODY.hipOffset} 0) rotate(${pose.thigh})`}>
      <g transform={`scale(1 ${pose.thighScale})`}>
        <Capsule length={BODY.thighLength} width={54} fill={INK} stroke="#f2f2f2" strokeWidth={3} />
      </g>
      <g transform={`translate(0 ${thigh}) rotate(${pose.shin})`}>
        <Capsule length={BODY.shinLength} width={44} fill={INK} stroke="#f2f2f2" strokeWidth={3} />
        <g transform={`translate(0 ${BODY.shinLength}) rotate(${pose.foot})`}>
          <Shoe toe={pose.toe} />
        </g>
      </g>
    </g>
  );
}

function Arm({ pose, side, hand }: { pose: ArmPose; side: 1 | -1; hand: boolean }) {
  return (
    <g transform={`translate(${side * BODY.shoulder.x} ${BODY.shoulder.y}) rotate(${pose.upper})`}>
      <Capsule length={BODY.upperArmLength} width={50} fill={WHITE} />
      <g transform={`translate(0 ${BODY.upperArmLength}) rotate(${pose.fore})`}>
        <Capsule length={BODY.forearmLength - 10} width={46} fill={WHITE} />
        {/* Cổ tay áo */}
        <path d={`M-23 ${BODY.forearmLength - 18} h46`} stroke={INK} strokeWidth={5} />
        {hand && (
          <circle
            cx={0}
            cy={BODY.forearmLength + 4}
            r={24}
            fill={INK}
            stroke="#f2f2f2"
            strokeWidth={4}
          />
        )}
      </g>
    </g>
  );
}

function Head({ pose }: { pose: Pose }) {
  const px = pose.lookX * 5;
  const py = pose.lookY * 8;
  return (
    <g transform={`rotate(${pose.head} 0 -132)`}>
      <circle cx={0} cy={-190} r={62} fill={INK} />
      <g className="hero-eyes">
        {[-24, 24].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-194} rx={18} ry={22} fill={WHITE} stroke={INK} strokeWidth={3} />
            <circle cx={x + px} cy={-194 + py} r={8.5} fill={INK} />
          </g>
        ))}
      </g>
      {/* Mũ phớt: vành trước, chóp sau */}
      <g transform="rotate(-6 0 -252)">
        <ellipse cx={0} cy={-252} rx={168} ry={30} fill={WHITE} {...outline} strokeWidth={7} />
        <path
          d="M-94 -258 Q-100 -330 -62 -360 Q-20 -352 8 -362 Q58 -370 84 -336 Q100 -300 98 -260 Q2 -238 -94 -258 Z"
          fill={WHITE}
          {...outline}
          strokeWidth={7}
        />
        <path
          d="M-30 -356 Q-6 -344 20 -360"
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M-92 -276 Q2 -256 96 -278"
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeOpacity={0.5}
        />
      </g>
    </g>
  );
}

function Torso({ pose }: { pose: Pose }) {
  return (
    <g transform={`rotate(${pose.lean} 0 0)`}>
      {/* Áo sơ mi tối và lòng đùi lộ ra giữa hai vạt áo */}
      <path d="M-36 -146 H36 L70 40 H-70 Z" fill={INK} />
      {/* Áo khoác trench: hai vạt mở ở phía trước */}
      {[-1, 1].map((side) => (
        <path
          key={side}
          transform={`scale(${side} 1)`}
          d="M-58 -148 Q-92 -144 -96 -108 L-120 26 Q-100 46 -66 40 L-14 -40 L-34 -146 Z"
          fill={WHITE}
          {...outline}
          strokeWidth={7}
        />
      ))}
      <path
        d="M-30 -60 Q-48 -54 -70 -62 M30 -60 Q48 -54 70 -62"
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* Cà vạt */}
      <path d="M-11 -140 H11 L7 -120 H-7 Z" fill={RED} {...outline} strokeWidth={4} />
      <path d="M-7 -120 L-20 -26 L0 -2 L20 -26 L7 -120 Z" fill={RED} {...outline} strokeWidth={4} />
      <Head pose={pose} />
      {/* Cổ áo dựng hai bên mặt */}
      <path
        d="M-22 -136 L-104 -146 L-100 -216 L-72 -196 L-54 -164 Z"
        fill={WHITE}
        {...outline}
        strokeWidth={6}
      />
      <path
        d="M22 -136 L100 -144 L94 -204 L68 -188 L52 -160 Z"
        fill={WHITE}
        {...outline}
        strokeWidth={6}
      />
      <Arm pose={pose.armL} side={-1} hand={!pose.clasp} />
      <Arm pose={pose.armR} side={1} hand={!pose.clasp} />
      {pose.clasp && (
        <g stroke="#f2f2f2" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          {/* Hai nắm tay chống cằm */}
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M-2 -132 Q-30 -136 -34 -114 Q-36 -92 -14 -88 Q0 -88 2 -100 Z" fill={INK} />
              <path
                d="M-30 -116 Q-18 -118 -8 -112 M-31 -103 Q-18 -105 -6 -100"
                fill="none"
                strokeWidth={3}
              />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

export function Detective({ pose }: { pose: Pose }) {
  return (
    <g
      transform={`translate(${pose.x} ${pose.y}) scale(${facingScale(pose.facing) * BODY.scale} ${BODY.scale})`}
    >
      <Leg pose={pose.legL} side={-1} />
      <Leg pose={pose.legR} side={1} />
      <Torso pose={pose} />
    </g>
  );
}

/** Phần cảnh đứng yên: không vẽ lại khi nhân vật cử động. */
const SceneBack = memo(function SceneBack() {
  return (
    <>
      <Room />
      <Lamp />
      <Evidence />
      <TrashCan />
      <ToiletBack />
      <ToiletBowl />
    </>
  );
});
const SceneFront = memo(FloorSheets);

/**
 * Cảnh hero có tương tác. Bật giảm chuyển động thì đứng yên ở tư thế ngồi.
 * Toàn bộ là trang trí (aria-hidden) và không chặn thao tác với chữ, nút.
 */
/** Một lớp SVG phủ kín khung, cùng hệ tọa độ 1200x900. */
function Layer({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 900"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      {children}
    </svg>
  );
}

/**
 * Cảnh hero có tương tác. Bật giảm chuyển động thì đứng yên ở tư thế ngồi.
 * Toàn bộ là trang trí (aria-hidden) và không chặn thao tác với chữ, nút.
 * Chia ba lớp chồng nhau để khi nhân vật cử động, trình duyệt chỉ vẽ lại lớp giữa.
 */
export function HeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { state, onDetectivePointerDown } = useHeroMotion(hostRef, !reduced);
  const pose = poseOf(state);
  const strip = stripOf(state);
  const { tissue } = state;
  return (
    <div ref={hostRef} className="hero-scene" aria-hidden="true">
      <Layer className="hero-scene__layer">
        <SceneBack />
      </Layer>
      <Layer className="hero-scene__layer hero-scene__live">
        <ToiletPaper
          spin={strip?.length ?? 0}
          jolt={rollJolt(tissue.sinceBreak)}
          tail={!strip || tissue.opacity < 1}
        />
        {tissue.fallen && (
          <TissueStrip
            strip={fallingStrip(tissue.fallen.strip, tissue.fallen.t)}
            opacity={fallenOpacity(tissue.fallen.t)}
          />
        )}
        {strip && <TissueStrip strip={strip} opacity={tissue.opacity} />}
        <g className="hero-detective" onPointerDown={onDetectivePointerDown}>
          <Detective pose={pose} />
        </g>
      </Layer>
      <Layer className="hero-scene__layer">
        <SceneFront />
      </Layer>
    </div>
  );
}
