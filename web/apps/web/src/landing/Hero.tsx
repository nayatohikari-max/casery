import { useTranslation } from '../i18n';
import { HeroScene } from './HeroScene';

export function Hero() {
  const t = useTranslation();
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="site-container lp-hero__inner">
        <div>
          <h1 id="lp-hero-title">{t('hero.title')}</h1>
          <p>{t('hero.lead')}</p>
        </div>
        <div className="lp-hero__frame" aria-hidden="true">
          <HeroScene />
        </div>
      </div>
    </section>
  );
}
