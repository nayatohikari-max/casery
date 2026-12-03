import { Link } from 'react-router';
import { useTranslation } from '../i18n';
import { FeatureIcon, LinkArt, SignArt, SplitArt } from './Art';
import { features, images } from './data';
import { Picture } from './Picture';

const caseChips = ['case.free', 'case.players', 'case.duration', 'case.device'] as const;
const steps = [
  { key: 'split', Art: SplitArt },
  { key: 'link', Art: LinkArt },
  { key: 'sign', Art: SignArt },
] as const;
const requirements = ['case.device', 'req.browser', 'req.headset', 'req.internet'] as const;

export function CaseFile() {
  const t = useTranslation();
  const title = t('case.title').split(' ');
  return (
    <section className="lp-section lp-section--red lp-case" aria-labelledby="lp-case-title">
      <div className="site-container lp-case__inner">
        <div className="lp-case__text" data-reveal="left">
          <p className="portal-kicker">{t('case.kicker')}</p>
          <h2 id="lp-case-title">
            {title.slice(0, -2).join(' ')} <span>{title.slice(-2).join(' ')}</span>
          </h2>
          <p className="lp-case__description">{t('case.description')}</p>
          <ul className="lp-case__chips">
            {caseChips.map((chip) => (
              <li key={chip}>{t(chip)}</li>
            ))}
          </ul>
          <Link className="portal-primary lp-case__link" to="/menu">
            {t('landing.viewCase')}
          </Link>
        </div>
        <div className="lp-case__poster" data-reveal="right">
          <Picture
            className="lp-case__art"
            image={images.cover}
            alt={t('case.coverAlt')}
            sizes="(min-width: 681px) 52vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}

export function Features() {
  const t = useTranslation();
  return (
    <section className="lp-section lp-section--tint" aria-labelledby="lp-features-title">
      <div className="site-container">
        <div data-reveal="left">
          <h2 id="lp-features-title">{t('features.kicker')}</h2>
          <p className="lp-detail">{t('features.preview')}</p>
        </div>
        <ul className="lp-grid">
          {features.map((feature) => (
            <li key={feature.icon} className="portal-panel lp-card" data-reveal="card">
              <span className="lp-icon">
                <FeatureIcon name={feature.icon} />
              </span>
              <h3>{t(feature.title)}</h3>
              <p>{t(feature.text)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Steps() {
  const t = useTranslation();
  return (
    <section className="lp-section lp-section--red lp-how" aria-labelledby="lp-steps-title">
      <div className="site-container">
        <h2 id="lp-steps-title" data-reveal="left">
          {t('steps.kicker')}
        </h2>
        <ol className="lp-grid lp-steps">
          {steps.map(({ key, Art }) => (
            <li key={key} className="portal-panel lp-card" data-reveal="card">
              <div className="lp-step-art">
                <Art />
              </div>
              <h3>{t(`steps.${key}.title`)}</h3>
              <p>{t(`steps.${key}.text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Requirements() {
  const t = useTranslation();
  return (
    <section className="lp-section lp-section--tint" aria-labelledby="lp-req-title">
      <div className="site-container" data-reveal="left">
        <h2 id="lp-req-title">{t('req.kicker')}</h2>
        <ul className="lp-requirements">
          {requirements.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
        <p className="lp-detail">{t('req.phone')}</p>
      </div>
    </section>
  );
}
