import type { CSSProperties } from 'react';
import { useTranslation } from '../i18n';
import { CaseFeature } from '../portal/Pages';
import './landing.css';

export function Landing() {
  const t = useTranslation();

  return (
    <main>
      <section className="landing" aria-labelledby="landing-title">
        <div className="hero__fog hero__fog--a" aria-hidden="true" />
        <div className="hero__fog hero__fog--b" aria-hidden="true" />
        <div className="hero__dust" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              style={{ '--i': i, '--x': (i * 37) % 100, '--d': 6 + (i % 7) } as CSSProperties}
            />
          ))}
        </div>
        <div className="hero__content">
          <p className="hero__kicker">{t('hero.kicker')}</p>
          <h1 id="landing-title" className="hero__title">
            {t('brand')}
          </h1>
          <p className="hero__tagline">{t('hero.tagline')}</p>
        </div>
      </section>
      <div className="portal-page landing-case">
        <CaseFeature heading="h2" />
      </div>
    </main>
  );
}
