import type { ReactNode, SVGProps } from 'react';
import type { FeatureIcon as FeatureIconName } from './data';

/** Hình minh họa lớp thương hiệu: nét đen đậm, nền trắng, điểm đỏ. Chỉ để trang trí. */
const INK = '#111';
const RED = 'var(--red)';
const line = { stroke: INK, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Art({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

function MiniHat({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M-18 7 Q0 14 18 7 Q11 3 10 -2 L8 -11 Q0 -6 -8 -11 L-10 -2 Q-11 3 -18 7 Z"
      fill={INK}
    />
  );
}

function TextLines({ x, y, widths }: { x: number; y: number; widths: number[] }) {
  return (
    <g {...line} strokeWidth={4}>
      {widths.map((w, i) => (
        <path key={i} d={`M${x} ${y + i * 14} h${w}`} />
      ))}
    </g>
  );
}

export function SplitArt() {
  return (
    <Art viewBox="0 0 240 170">
      <MiniHat x={58} y={22} />
      <MiniHat x={122} y={18} />
      <MiniHat x={188} y={22} />
      <g transform="rotate(-7 60 100)">
        <path
          d="M30 44 H86 L80 64 L92 86 L78 108 L90 130 L84 154 H30 Z"
          fill="#fff"
          {...line}
          strokeWidth={5}
        />
        <TextLines x={40} y={62} widths={[32, 24, 30, 18]} />
      </g>
      <g>
        <path
          d="M100 40 H150 L144 60 L156 82 L142 104 L154 126 L148 150 H98 L104 128 L92 106 L106 84 L94 62 Z"
          fill="#fff"
          {...line}
          strokeWidth={5}
        />
        <circle cx={124} cy={96} r={17} fill="none" stroke={RED} strokeWidth={5} />
        <path d="M114 62 h22 M112 128 h26" {...line} strokeWidth={4} />
      </g>
      <g transform="rotate(7 186 100)">
        <path
          d="M164 46 H214 V156 H162 L168 134 L156 112 L170 90 L158 68 Z"
          fill="#fff"
          {...line}
          strokeWidth={5}
        />
        <TextLines x={176} y={70} widths={[28, 22, 28]} />
        <path d="M176 124 h28" stroke={RED} strokeWidth={5} strokeLinecap="round" />
      </g>
    </Art>
  );
}

export function LinkArt() {
  return (
    <Art viewBox="0 0 240 170">
      <g transform="rotate(-7 62 72)">
        <rect x={30} y={30} width={64} height={80} rx={4} fill="#fff" {...line} strokeWidth={5} />
        <rect x={39} y={39} width={46} height={46} fill={INK} />
        <path
          d="M56 54 Q56 46 62 46 Q69 46 69 53 Q69 58 62 61 V66"
          fill="none"
          stroke="#fff"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <circle cx={62} cy={75} r={3} fill="#fff" />
      </g>
      <g transform="rotate(5 182 52)">
        <rect x={150} y={24} width={66} height={56} rx={3} fill="#fff" {...line} strokeWidth={5} />
        <TextLines x={160} y={44} widths={[44, 34, 40]} />
      </g>
      <g transform="rotate(-3 130 124)">
        <rect x={96} y={92} width={70} height={62} rx={3} fill="#fff" {...line} strokeWidth={5} />
        <g fill="none" {...line} strokeWidth={3}>
          <path d="M116 140 Q112 112 131 108 Q150 108 148 132" />
          <path d="M123 142 Q119 118 131 116 Q142 116 141 134" />
          <path d="M131 142 Q127 126 132 124 Q135 126 134 136" />
        </g>
      </g>
      <path
        d="M62 34 Q120 62 182 28 M62 34 Q86 86 130 98 M182 28 Q170 70 130 98"
        fill="none"
        stroke={RED}
        strokeWidth={4}
        strokeLinecap="round"
      />
      {[
        [62, 34],
        [182, 28],
        [130, 98],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={7} fill={RED} stroke={INK} strokeWidth={3} />
      ))}
    </Art>
  );
}

export function SignArt() {
  return (
    <Art viewBox="0 0 240 170">
      <g transform="rotate(-4 100 92)">
        <rect x={38} y={26} width={120} height={132} rx={4} fill="#fff" {...line} strokeWidth={5} />
        <TextLines x={54} y={48} widths={[88, 70, 80, 52]} />
        <path
          d="M54 132 Q62 112 70 128 Q76 140 84 120 Q90 108 96 128 Q100 138 112 126"
          fill="none"
          {...line}
          strokeWidth={4}
        />
      </g>
      <g transform="rotate(-12 132 112)">
        <circle cx={132} cy={112} r={26} fill="none" stroke={RED} strokeWidth={5} />
        <path
          d="M120 112 L129 121 L146 102"
          fill="none"
          stroke={RED}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g transform="rotate(14 196 70)">
        <circle cx={196} cy={30} r={15} fill={INK} />
        <rect x={188} y={42} width={16} height={34} fill={INK} />
        <rect x={170} y={74} width={52} height={20} rx={4} fill={INK} />
        <rect x={170} y={94} width={52} height={8} rx={2} fill={RED} stroke={INK} strokeWidth={3} />
      </g>
    </Art>
  );
}

const featurePaths: Record<FeatureIconName, ReactNode> = {
  browser: (
    <>
      <rect x={6} y={12} width={52} height={40} rx={6} fill="#fff" {...line} strokeWidth={4} />
      <path d="M6 22 H58" {...line} strokeWidth={4} />
      <g fill={INK}>
        <circle cx={13} cy={17} r={1.8} />
        <circle cx={19} cy={17} r={1.8} />
        <circle cx={25} cy={17} r={1.8} />
      </g>
      <path d="M27 29 L41 37 L27 45 Z" fill={RED} {...line} strokeWidth={3} />
    </>
  ),
  voice: (
    <>
      <path d="M14 36 V30 A18 18 0 0 1 50 30 V36" fill="none" {...line} strokeWidth={4} />
      <rect x={8} y={32} width={12} height={18} rx={4} fill={INK} />
      <rect x={44} y={32} width={12} height={18} rx={4} fill={INK} />
      <path d="M50 48 Q50 56 40 56" fill="none" {...line} strokeWidth={4} />
      <circle cx={36} cy={56} r={4.5} fill={RED} stroke={INK} strokeWidth={2.5} />
    </>
  ),
  save: (
    <>
      <rect x={14} y={8} width={36} height={48} rx={4} fill="#fff" {...line} strokeWidth={4} />
      <path d="M22 8 V56" {...line} strokeWidth={4} />
      <path d="M34 8 V30 L39 25 L44 30 V8 Z" fill={RED} {...line} strokeWidth={3} />
    </>
  ),
  hints: (
    <>
      <path
        d="M32 12 A14 14 0 0 1 41 37 V42 H23 V37 A14 14 0 0 1 32 12 Z"
        fill="#fff"
        {...line}
        strokeWidth={4}
      />
      <path d="M25 48 H39 M27 54 H37" {...line} strokeWidth={4} />
      <path
        d="M32 2 V6 M12 10 L15 13 M52 10 L49 13 M6 26 H10 M58 26 H54"
        stroke={RED}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  ),
  endings: (
    <g transform="rotate(-10 32 32)">
      <rect x={12} y={12} width={40} height={40} rx={8} fill="#fff" {...line} strokeWidth={4} />
      <circle cx={22} cy={22} r={3.5} fill={INK} />
      <circle cx={42} cy={42} r={3.5} fill={INK} />
      <circle cx={42} cy={22} r={3.5} fill={INK} />
      <circle cx={22} cy={42} r={3.5} fill={INK} />
      <circle cx={32} cy={32} r={4.5} fill={RED} />
    </g>
  ),
  free: (
    <>
      <path
        d="M6 18 H58 V27 A5 5 0 0 0 58 37 V46 H6 V37 A5 5 0 0 0 6 27 Z"
        fill="#fff"
        {...line}
        strokeWidth={4}
      />
      <path d="M22 20 V44" stroke={RED} strokeWidth={3} strokeDasharray="4 4" />
      <path d="M35 25 L40 21 V43 M34 43 H46" fill="none" {...line} strokeWidth={4} />
    </>
  ),
};

export function FeatureIcon({ name }: { name: FeatureIconName }) {
  return <Art viewBox="0 0 64 64">{featurePaths[name]}</Art>;
}
