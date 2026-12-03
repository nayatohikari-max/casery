import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation, type MessageKey } from '../i18n';
import { FeatureIcon, LinkArt, SignArt, SplitArt } from './Art';
import { features, images, landingAsset } from './data';
import { Picture } from './Picture';

const caseChips = ['case.free', 'case.players', 'case.duration', 'case.device'] as const;
const steps = [
  { key: 'split', Art: SplitArt },
  { key: 'link', Art: LinkArt },
  { key: 'sign', Art: SignArt },
] as const;

/** Tiêu đề mỗi màn: số thứ tự kiểu màn hình game và tên màn. */
function ScreenHead({ id, index, title }: { id: string; index: number; title: string }) {
  return (
    <header className="lp-screen__head" data-reveal="left">
      <span className="lp-screen__index" aria-hidden="true">
        {String(index).padStart(2, '0')}
      </span>
      <h2 id={id}>{title}</h2>
    </header>
  );
}

function Screen({
  id,
  index,
  title,
  className = '',
  children,
}: {
  id: string;
  index: number;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`lp-screen ${className}`} aria-labelledby={`${id}-title`}>
      <div className="site-container">
        <ScreenHead id={`${id}-title`} index={index} title={title} />
        {children}
      </div>
    </section>
  );
}

/** Màn chọn vụ án: vụ án 001 đang mở, các ô sau khóa. */
export function CaseFile() {
  const t = useTranslation();
  return (
    <Screen id="lp-case" index={1} title={t('menu.cases')} className="lp-select">
      <div className="lp-select__grid">
        <div className="lp-select__poster" data-reveal="right">
          <Picture
            className="lp-select__art"
            image={images.cover}
            alt={t('case.coverAlt')}
            sizes="(min-width: 901px) 56vw, 100vw"
          />
        </div>
        <div className="lp-panel lp-select__info" data-reveal="left">
          <p className="lp-tag">{t('case.kicker')}</p>
          <h3 className="lp-select__title">{t('case.title')}</h3>
          <p className="lp-select__desc">{t('case.description')}</p>
          <ul className="lp-stats">
            {caseChips.map((chip) => (
              <li key={chip}>{t(chip)}</li>
            ))}
          </ul>
          <Link className="lp-key" to="/menu">
            {t('landing.viewCase')}
          </Link>
        </div>
      </div>
      <ul className="lp-slots" aria-label={t('menu.cases')}>
        <li className="lp-slot" data-active="true">
          <img src={landingAsset('fb-cover-1280.webp')} alt="" loading="lazy" />
          <span>001</span>
        </li>
        {[2, 3].map((n) => (
          <li key={n} className="lp-slot" title={t('case.locked')}>
            <span className="lp-slot__lock" aria-hidden="true">
              ???
            </span>
            <span>{t('nav.comingSoon')}</span>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

/** Cách chơi dạng sổ nhiệm vụ. */
export function Steps() {
  const t = useTranslation();
  return (
    <Screen id="lp-steps" index={2} title={t('steps.kicker')} className="lp-quests">
      <ol className="lp-quest-list">
        {steps.map(({ key, Art }, index) => (
          <li key={key} className="lp-panel lp-quest" data-reveal="card">
            <div className="lp-quest__art">
              <Art />
            </div>
            <div>
              <p className="lp-tag">
                {t('steps.mission')} {index + 1}
              </p>
              <h3>{t(`steps.${key}.title`)}</h3>
              <p>{t(`steps.${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

/** Tính năng dạng ô túi đồ. */
export function Features() {
  const t = useTranslation();
  return (
    <Screen id="lp-features" index={3} title={t('features.kicker')} className="lp-inventory">
      <p className="lp-detail" data-reveal="left">
        {t('features.preview')}
      </p>
      <ul className="lp-items">
        {features.map((feature) => (
          <li key={feature.icon} className="lp-panel lp-item" data-reveal="card">
            <span className="lp-item__icon">
              <FeatureIcon name={feature.icon} />
            </span>
            <h3>{t(feature.title)}</h3>
            <p>{t(feature.text)}</p>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

type Status = 'ok' | 'warn' | 'check';

/** Đoán nhanh máy người xem có đạt yêu cầu không. Không đoán được thì để họ tự kiểm tra. */
function detect(): Record<string, Status> {
  const ua = navigator.userAgent;
  const chromium = /Chrome\/|Edg\//.test(ua) && !/OPR\/|SamsungBrowser|Mobile/.test(ua);
  const fine = window.matchMedia?.('(pointer: fine)');
  return {
    'case.device': fine ? (fine.matches ? 'ok' : 'warn') : 'check',
    'req.browser': chromium ? 'ok' : 'warn',
    'req.headset': 'check',
    'req.internet': navigator.onLine ? 'ok' : 'warn',
  };
}

const statusKey: Record<Status, MessageKey> = {
  ok: 'req.ok',
  warn: 'req.warn',
  check: 'req.check',
};
const requirements = ['case.device', 'req.browser', 'req.headset', 'req.internet'] as const;

/** Yêu cầu máy dạng màn kiểm tra hệ thống. */
export function Requirements() {
  const t = useTranslation();
  const [status] = useState(detect);
  return (
    <Screen id="lp-req" index={4} title={t('req.kicker')} className="lp-system">
      <ul className="lp-panel lp-checks" data-reveal="left">
        {requirements.map((item) => {
          const state = status[item] ?? 'check';
          return (
            <li key={item}>
              <span>{t(item)}</span>
              <span className="lp-check" data-state={state}>
                {t(statusKey[state])}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="lp-detail">{t('req.phone')}</p>
    </Screen>
  );
}
