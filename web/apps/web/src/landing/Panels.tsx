import { useContext, useState } from 'react';
import { Link } from 'react-router';
import { LocaleContext, SetLocaleContext, useTranslation, type MessageKey } from '../i18n';
import { FeatureIcon, LinkArt, SignArt, SplitArt } from './Art';
import { features, images, landingAsset, privacyHref, socialLinks } from './data';
import { Picture } from './Picture';

const caseChips = ['case.free', 'case.players', 'case.duration', 'case.device'] as const;
const steps = [
  { key: 'split', Art: SplitArt },
  { key: 'link', Art: LinkArt },
  { key: 'sign', Art: SignArt },
] as const;

/** Hồ sơ vụ án: vụ án 001 đang mở, các ô sau khóa. */
export function CasePanel() {
  const t = useTranslation();
  return (
    <>
      <Picture
        className="lp-sheet__poster"
        image={images.cover}
        alt={t('case.coverAlt')}
        sizes="(min-width: 761px) 600px, 100vw"
      />
      <p className="lp-tag">{t('case.kicker')}</p>
      <h3 className="lp-select__title">{t('case.title')}</h3>
      <p className="lp-detail">{t('case.description')}</p>
      <ul className="lp-stats">
        {caseChips.map((chip) => (
          <li key={chip}>{t(chip)}</li>
        ))}
      </ul>
      <Link className="lp-key" to="/menu">
        {t('landing.viewCase')}
      </Link>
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
    </>
  );
}

/** Hướng dẫn: sổ nhiệm vụ (cách chơi) và túi đồ (tính năng). */
export function GuidePanel() {
  const t = useTranslation();
  return (
    <>
      <h3>{t('steps.kicker')}</h3>
      <ol className="lp-quest-list">
        {steps.map(({ key, Art }, index) => (
          <li key={key} className="lp-panel lp-quest">
            <div className="lp-quest__art">
              <Art />
            </div>
            <div>
              <p className="lp-tag">
                {t('steps.mission')} {index + 1}
              </p>
              <h4>{t(`steps.${key}.title`)}</h4>
              <p>{t(`steps.${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
      <h3>{t('features.kicker')}</h3>
      <ul className="lp-items">
        {features.map((feature) => (
          <li key={feature.icon} className="lp-panel lp-item">
            <span className="lp-item__icon">
              <FeatureIcon name={feature.icon} />
            </span>
            <h4>{t(feature.title)}</h4>
            <p>{t(feature.text)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Tài khoản: đăng nhập hoặc tạo tài khoản. */
export function AccountPanel() {
  const t = useTranslation();
  return (
    <>
      <p className="lp-detail">{t('account.text')}</p>
      <div className="lp-sheet__actions">
        <Link className="lp-key" to="/login">
          {t('nav.login')}
        </Link>
        <Link className="lp-key lp-key--ghost" to="/signup">
          {t('nav.signup')}
        </Link>
      </div>
    </>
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

/** Cài đặt: ngôn ngữ, kiểm tra máy, xem lại đoạn mở đầu. */
export function SettingsPanel({ onReplayIntro }: { onReplayIntro: () => void }) {
  const t = useTranslation();
  const locale = useContext(LocaleContext);
  const setLocale = useContext(SetLocaleContext);
  const [status] = useState(detect);
  return (
    <>
      <h3>{t('nav.language')}</h3>
      <div className="lp-toggle" role="group" aria-label={t('nav.language')}>
        {(['vi', 'en'] as const).map((option) => (
          <button
            key={option}
            type="button"
            lang={option}
            aria-pressed={option === locale}
            onClick={() => setLocale(option)}
          >
            {option === 'vi' ? 'Tiếng Việt' : 'English'}
          </button>
        ))}
      </div>
      <h3>{t('req.kicker')}</h3>
      <ul className="lp-panel lp-checks">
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
      <h3>{t('intro.label')}</h3>
      <button type="button" className="lp-key lp-key--ghost" onClick={onReplayIntro}>
        {t('settings.replay')}
      </button>
    </>
  );
}

/** Giới thiệu: về nhóm, câu hỏi thường gặp, mạng xã hội. */
export function AboutPanel() {
  const t = useTranslation();
  return (
    <>
      <ul className="lp-links">
        <li>
          <Link to="/about">{t('nav.about')}</Link>
        </li>
        <li>
          <Link to="/faq">{t('faq.title')}</Link>
        </li>
        {privacyHref && (
          <li>
            <a href={privacyHref} target="_blank" rel="noopener noreferrer">
              {t('footer.privacy')}
            </a>
          </li>
        )}
      </ul>
      <h3>{t('footer.follow')}</h3>
      <ul className="lp-socials">
        {socialLinks.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t(link.label)} (${t('common.newTab')})`}
            >
              {t(link.label)}
            </a>
          </li>
        ))}
      </ul>
      <p className="lp-sheet__note">
        <img
          src={import.meta.env.BASE_URL + 'casery-logo.png'}
          alt=""
          width="40"
          height="40"
          loading="lazy"
        />
        {t('footer.note')}
      </p>
    </>
  );
}
