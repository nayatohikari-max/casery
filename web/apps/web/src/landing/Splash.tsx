import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';
import { usePrefersReducedMotion } from './useReducedMotion';

const SEEN = 'casery.splash';
/** Hiện ít nhất chừng này để kịp thấy logo, và không bắt chờ quá lâu. */
const MIN_MS = 1600;
const MAX_MS = 4500;
const FADE_MS = 550;

function seen() {
  try {
    return sessionStorage.getItem(SEEN) === '1';
  } catch {
    return false;
  }
}

/**
 * Màn loading khi mới vào trang chủ: logo đóng dấu xuống, thanh tải chạy theo
 * tiến độ thật (font chữ, trang, thám tử 3D). Mỗi phiên chỉ hiện một lần;
 * bấm hoặc nhấn phím để bỏ qua. Bật giảm chuyển động thì không hiện.
 */
export function Splash() {
  const t = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<'on' | 'leaving' | 'off'>(() => (seen() ? 'off' : 'on'));
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const show = phase !== 'off' && !reduced;

  useEffect(() => {
    if (!show || phase !== 'on') return;
    const start = performance.now();
    const done = { fonts: false, page: document.readyState === 'complete', hero: false };
    document.fonts?.ready.then(() => (done.fonts = true));
    const onLoad = () => (done.page = true);
    const onHero = () => (done.hero = true);
    window.addEventListener('load', onLoad);
    window.addEventListener('casery:hero-ready', onHero);

    let shown = 0;
    let last = start;
    let raf = 0;
    let leaving = false;
    const leave = () => {
      if (leaving) return;
      leaving = true;
      try {
        sessionStorage.setItem(SEEN, '1');
      } catch {
        // Không lưu được thì lần sau hiện lại, không sao.
      }
      setPhase('leaving');
    };
    const tick = (now: number) => {
      const elapsed = now - start;
      const timeout = elapsed > MAX_MS;
      // Mỗi mốc tải xong mở thêm một đoạn thanh; thời gian cũng đẩy dần cho khỏi đứng yên.
      let target = Math.min(elapsed / MIN_MS, 1) * 30;
      if (done.fonts) target += 20;
      if (done.page) target += 20;
      if (done.hero) target += 30;
      if (timeout) target = 100;
      // Tiến theo thời gian thật, không theo số khung hình (3D có thể làm tụt khung hình).
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 160));
      last = now;
      if (target === 100 && shown > 99.4) shown = 100;
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (label.current) label.current.textContent = `${Math.floor(shown)}%`;
      if (shown >= 100 && elapsed >= MIN_MS) {
        leave();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const skip = () => leave();
    window.addEventListener('keydown', skip);
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('casery:hero-ready', onHero);
      window.removeEventListener('keydown', skip);
      root.style.overflow = '';
    };
  }, [show, phase]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => setPhase('off'), FADE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  if (!show) return null;
  return (
    <div
      className="lp-splash"
      data-leaving={phase === 'leaving'}
      role="status"
      onPointerDown={() => {
        try {
          sessionStorage.setItem(SEEN, '1');
        } catch {
          // Bỏ qua.
        }
        setPhase('leaving');
      }}
    >
      <div className="lp-splash__stamp" aria-hidden="true">
        <img src={import.meta.env.BASE_URL + 'casery-logo.png'} alt="" width="220" height="220" />
      </div>
      <p className="lp-splash__word" aria-hidden="true">
        CASERY
      </p>
      <div className="lp-splash__load">
        <span>{t('splash.loading')}</span>
        <span ref={label} aria-hidden="true">
          0%
        </span>
      </div>
      <div className="lp-splash__track" aria-hidden="true">
        <div ref={bar} className="lp-splash__bar" />
      </div>
      <p className="lp-splash__skip" aria-hidden="true">
        {t('splash.skip')}
      </p>
    </div>
  );
}
