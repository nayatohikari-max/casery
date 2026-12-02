import { Link, useLocation } from 'react-router';
import { useTranslation } from '../i18n';
import { playtestPath } from '../portal/routes';
import { images } from './data';
import { HeroScene } from './HeroScene';
import { Picture } from './Picture';

function scrollToTrailer() {
  const target = document.getElementById('trailer');
  if (!target) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  target.querySelector('video')?.focus({ preventScroll: true });
}

export function Hero() {
  const t = useTranslation();
  // Xem trước cảnh SVG để duyệt: #/?hero=svg. Bỏ cờ này khi Phúc đã duyệt hình dáng.
  const preview = new URLSearchParams(useLocation().search).get('hero') === 'svg';
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-hero__inner">
        <div className="lp-hero__text">
          <p className="lp-kicker">{t('hero.kicker')}</p>
          <h1 id="lp-hero-title" className="lp-title lp-hero__title">
            {t('hero.title')}
          </h1>
          <p className="lp-text lp-hero__lead">{t('hero.lead')}</p>
          <div className="lp-actions">
            <Link className="lp-btn" to={playtestPath}>
              {t('playtest.cta')}
            </Link>
            <button type="button" className="lp-btn lp-btn--ghost" onClick={scrollToTrailer}>
              {t('hero.trailer')}
            </button>
          </div>
        </div>
        <div className="lp-frame lp-hero__frame" aria-hidden="true">
          {preview ? (
            <HeroScene />
          ) : (
            /* Ảnh tĩnh dùng tạm trong lúc chờ duyệt cảnh SVG (mục 5.2). */
            <Picture
              image={images.hero}
              alt=""
              sizes="(min-width: 761px) 54vw, 100vw"
              className="lp-hero__picture"
              priority
            />
          )}
        </div>
      </div>
    </section>
  );
}
