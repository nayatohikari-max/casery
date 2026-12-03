import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';
import { HERO_READY, isHeroReady } from './heroReady';

/** Hiện ít nhất chừng này để kịp thấy logo, và không bắt chờ quá lâu. */
const MIN_MS = 1600;
const MAX_MS = 4500;
const FADE_MS = 550;

/**
 * Màn loading logo, hiện ngay sau đoạn mở đầu: logo đóng dấu xuống, thanh tải
 * chạy theo tiến độ thật (font chữ, trang, thám tử 3D). Bấm hoặc nhấn phím để
 * bỏ qua. Xong thì gọi onDone để hiện màn menu.
 */
export function Splash({ onDone }: { onDone: () => void }) {
  const t = useTranslation();
  const [leaving, setLeaving] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (leaving) return;
    const start = performance.now();
    const loaded = { fonts: false, page: document.readyState === 'complete', hero: isHeroReady() };
    document.fonts?.ready.then(() => (loaded.fonts = true));
    const onLoad = () => (loaded.page = true);
    const onHero = () => (loaded.hero = true);
    window.addEventListener('load', onLoad);
    window.addEventListener(HERO_READY, onHero);

    let shown = 0;
    let last = start;
    let raf = 0;
    const leave = () => setLeaving(true);
    const tick = (now: number) => {
      const elapsed = now - start;
      // Mỗi mốc tải xong mở thêm một đoạn thanh; thời gian cũng đẩy dần cho khỏi đứng yên.
      let target = Math.min(elapsed / MIN_MS, 1) * 30;
      if (loaded.fonts) target += 20;
      if (loaded.page) target += 20;
      if (loaded.hero) target += 30;
      if (elapsed > MAX_MS) target = 100;
      // Tiến theo thời gian thật, không theo số khung hình (3D có thể làm tụt khung hình).
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 160));
      last = now;
      if (target === 100 && shown > 99.4) shown = 100;
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (label.current) label.current.textContent = `${Math.floor(shown)}%`;
      if (shown >= 100 && elapsed >= MIN_MS) return leave();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('keydown', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', onLoad);
      window.removeEventListener(HERO_READY, onHero);
      window.removeEventListener('keydown', leave);
    };
  }, [leaving]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDone, FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div
      className="lp-splash"
      data-leaving={leaving}
      role="status"
      onPointerDown={() => setLeaving(true)}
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
