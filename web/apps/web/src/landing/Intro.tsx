import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation, type MessageKey } from '../i18n';
import { landingAsset } from './data';
import { usePrefersReducedMotion } from './useReducedMotion';

/** Thời gian giữ một khung sau khi chữ gõ xong, rồi tự sang khung sau. */
const HOLD_MS = 2600;
const TYPE_MS = 34;
const FADE_MS = 700;

type Shot = {
  line: MessageKey;
  /** Ảnh và tiêu điểm máy quay đẩy vào; không có thì là cảnh phố đêm vẽ bằng SVG. */
  image?: { file: string; x: number; y: number; from: number; to: number; tone: string };
  rain?: boolean;
  quote?: boolean;
};

/**
 * Lời dẫn là bản nháp dựa trên mô tả Vụ án 001 (CEO nghi bạn gái là gián điệp).
 * Nhóm nội dung sửa trong i18n, khóa intro.1 đến intro.5.
 */
const shots: Shot[] = [
  { line: 'intro.1', rain: true },
  {
    line: 'intro.2',
    rain: true,
    image: { file: 'fb-cover.webp', x: 51, y: 68, from: 2.7, to: 2.3, tone: 'noir' },
  },
  {
    line: 'intro.3',
    rain: true,
    image: { file: 'fb-cover.webp', x: 47, y: 26, from: 2.1, to: 1.8, tone: 'noir' },
  },
  {
    line: 'intro.4',
    quote: true,
    image: { file: 'fb-cover.webp', x: 78, y: 22, from: 1.4, to: 1.6, tone: 'red' },
  },
  {
    line: 'intro.5',
    image: { file: 'chapter1.webp', x: 50, y: 18, from: 1.15, to: 1, tone: 'dim' },
  },
];

/** Phố đêm: hàng nhà tối, cột đèn, mặt đường ướt; thám tử đi bộ vào vùng sáng. */
function Street() {
  const windows = [
    [92, 420],
    [132, 470],
    [250, 380],
    [290, 440],
    [470, 330],
    [510, 390],
    [1130, 360],
    [1170, 420],
    [1330, 300],
    [1370, 380],
    [1490, 440],
  ];
  return (
    <>
      <svg className="lp-cut__street" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="cut-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#060608" />
            <stop offset="1" stopColor="#24121a" />
          </linearGradient>
          <radialGradient id="cut-glow" cx="0.5" cy="0" r="1">
            <stop offset="0" stopColor="#f3efe6" stopOpacity="0.34" />
            <stop offset="1" stopColor="#f3efe6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cut-pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#f3efe6" stopOpacity="0.22" />
            <stop offset="1" stopColor="#f3efe6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#cut-sky)" />
        <path
          d="M0 900V360h70v-40h120v120h60V300h110v-60h90v80h110v580ZM1050 900V330h90v-50h100v120h80V250h120v90h70v90h90v470Z"
          fill="#120f13"
        />
        <path d="M560 900V470h130v-50h100v80h120v-40h110v440Z" fill="#0d0b0e" />
        {windows.map(([x, y], i) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="18"
            height="26"
            fill={i % 4 === 2 ? '#d8232c' : '#f3efe6'}
            opacity={i % 4 === 2 ? 0.8 : 0.32}
          />
        ))}
        <rect y="720" width="1600" height="180" fill="#09080a" />
        <path d="M0 724H1600" stroke="#f3efe6" strokeOpacity="0.14" strokeWidth="3" />
        <polygon points="1000,250 760,720 1240,720" fill="url(#cut-glow)" />
        <ellipse cx="1000" cy="760" rx="300" ry="46" fill="url(#cut-pool)" />
        <rect x="992" y="230" width="16" height="490" fill="#050506" />
        <path d="M1000 236q-10-40 40-40h40" stroke="#050506" strokeWidth="12" fill="none" />
        <path d="M972 236h56l-10 22h-36Z" fill="#050506" />
        <rect x="980" y="254" width="40" height="6" fill="#f3efe6" />
        {[810, 940, 1080, 1180].map((x) => (
          <rect key={x} x={x} y="790" width="6" height="60" fill="#f3efe6" opacity="0.12" />
        ))}
      </svg>
      <img className="lp-cut__walker" src={landingAsset('detective-3d.png')} alt="" />
    </>
  );
}

/**
 * Đoạn mở đầu kiểu cắt cảnh trong game, chạy trước màn logo ở lần đầu vào
 * trang. Bấm, Enter hoặc phím cách để sang khung sau; Esc hoặc nút Bỏ qua để
 * vào thẳng menu.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const t = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [ending, setEnding] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shot = shots[index]!;
  const chars = Array.from(t(shot.line));
  const full = reduced || typed >= chars.length;

  const next = useCallback(() => {
    if (ending) return;
    if (!full) setTyped(Infinity);
    else if (index + 1 < shots.length) {
      setIndex(index + 1);
      setTyped(0);
    } else setEnding(true);
  }, [ending, full, index]);

  useEffect(() => box.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (full || ending) return;
    const timer = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    return () => clearTimeout(timer);
  }, [typed, full, ending]);

  useEffect(() => {
    if (!full || ending) return;
    const timer = setTimeout(next, HOLD_MS);
    return () => clearTimeout(timer);
  }, [full, ending, next]);

  useEffect(() => {
    if (!ending) return;
    const timer = setTimeout(onDone, reduced ? 0 : FADE_MS);
    return () => clearTimeout(timer);
  }, [ending, onDone, reduced]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setEnding(true);
      // Đang chọn nút Bỏ qua thì để Enter bấm nút đó.
      else if (event.target instanceof HTMLButtonElement) return;
      else if (['Enter', ' ', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next]);

  const image = shot.image;
  return (
    <div
      className="lp-cut"
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.label')}
      data-ending={ending}
      ref={box}
      tabIndex={-1}
      onClick={next}
    >
      <div className="lp-cut__stage" key={index} aria-hidden="true">
        {image ? (
          <img
            className="lp-cut__img"
            data-tone={image.tone}
            src={landingAsset(image.file)}
            alt=""
            style={
              {
                '--fx': `${image.x}%`,
                '--fy': `${image.y}%`,
                '--s0': image.from,
                '--s1': image.to,
              } as CSSProperties
            }
          />
        ) : (
          <Street />
        )}
        {shot.rain && <div className="lp-cut__rain" />}
        <div className="lp-cut__fx" />
      </div>
      <div className="lp-cut__top" aria-hidden="true">
        <span>{t('case.number')}</span>
        <span>
          {String(index + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}
        </span>
      </div>
      <div className="lp-cut__bottom">
        <p className="lp-cut__line" data-quote={shot.quote ?? false} aria-hidden="true">
          {chars.slice(0, typed === Infinity || reduced ? undefined : typed).join('')}
          {!full && <span className="lp-cut__caret" />}
        </p>
        <p className="lp-sr" aria-live="polite">
          {t(shot.line)}
        </p>
        <p className="lp-cut__hint" aria-hidden="true" data-show={full}>
          {t('intro.next')}
        </p>
      </div>
      <button
        type="button"
        className="lp-cut__skip"
        onClick={(event) => {
          event.stopPropagation();
          setEnding(true);
        }}
      >
        {t('intro.skip')} <span aria-hidden="true">▸▸</span>
      </button>
    </div>
  );
}
