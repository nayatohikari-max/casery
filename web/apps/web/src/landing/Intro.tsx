import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation, type MessageKey } from '../i18n';
import { usePrefersReducedMotion } from './useReducedMotion';

/** Thời gian giữ một khung sau khi chữ gõ xong, rồi tự sang khung sau. */
const HOLD_MS = 2600;
const TYPE_MS = 34;
const FADE_MS = 700;

type Shot = {
  line: MessageKey;
  /** Ảnh trong public/assets/intro, render từ design/3d/intro-cutscene.blend. */
  name: string;
  /** Có lớp nhân vật riêng (nền trong suốt) để đẩy nhanh hơn nền, tạo chiều sâu. */
  fg?: boolean;
  /** Tiêu điểm máy quay (%), cũng là chỗ giữ lại khi màn hình hẹp phải cắt hai bên. */
  x: number;
  y: number;
  /** Tiêu điểm ngang riêng cho màn hình dọc (điện thoại), nếu khác x. */
  mx?: number;
  walk?: boolean;
  rain?: boolean;
  quote?: boolean;
};

/** Giới thiệu CASERY nói chung, không gắn với vụ án nào. Sửa lời trong i18n, khóa intro.1 đến intro.5. */
const shots: Shot[] = [
  { line: 'intro.1', name: 'shot1', fg: true, x: 42, y: 55, walk: true, rain: true },
  { line: 'intro.2', name: 'shot2', x: 50, y: 45 },
  { line: 'intro.3', name: 'shot3', fg: true, x: 62, y: 45, mx: 84 },
  { line: 'intro.4', name: 'shot4', fg: true, x: 50, y: 55 },
  { line: 'intro.5', name: 'shot5', fg: true, x: 42, y: 50, mx: 40, quote: true },
];

const introAsset = (file: string) => import.meta.env.BASE_URL + 'assets/intro/' + file;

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
  const focus = {
    '--fx': `${shot.x}%`,
    '--fy': `${shot.y}%`,
    '--mx': `${shot.mx ?? shot.x}%`,
  } as CSSProperties;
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

  // Tải trước ảnh các khung sau để chuyển khung không bị trống.
  useEffect(() => {
    for (const { name, fg } of shots) {
      new Image().src = introAsset(`${name}-bg.webp`);
      if (fg) new Image().src = introAsset(`${name}-fg.webp`);
    }
  }, []);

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
        <img className="lp-cut__bg" src={introAsset(`${shot.name}-bg.webp`)} alt="" style={focus} />
        {shot.rain && <div className="lp-cut__rain" />}
        {shot.fg && (
          <img
            className="lp-cut__fg"
            data-walk={shot.walk ?? false}
            src={introAsset(`${shot.name}-fg.webp`)}
            alt=""
            style={focus}
          />
        )}
        <div className="lp-cut__fx" />
      </div>
      <div className="lp-cut__top" aria-hidden="true">
        <span>{t('brand')}</span>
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
