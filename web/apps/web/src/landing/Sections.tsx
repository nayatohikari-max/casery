import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation, type MessageKey } from '../i18n';
import { playtestPath } from '../portal/routes';
import { FeatureIcon, LinkArt, SignArt, SplitArt } from './Art';
import { chapterCast, faq, features, gallery, galleryMinSlots, images, landingAsset } from './data';
import { Picture } from './Picture';

const logo = import.meta.env.BASE_URL + 'casery-logo.png';

function Head({
  id,
  kicker,
  title,
  text,
}: {
  id: string;
  kicker: MessageKey;
  title: MessageKey;
  text?: MessageKey;
}) {
  const t = useTranslation();
  return (
    <header className="lp-head">
      <p className="lp-kicker">{t(kicker)}</p>
      <h2 id={id} className="lp-title">
        {t(title)}
      </h2>
      {text && <p className="lp-text">{t(text)}</p>}
    </header>
  );
}

function PlaytestButton({ variant }: { variant?: 'paper' }) {
  const t = useTranslation();
  return (
    <Link className={variant ? `lp-btn lp-btn--${variant}` : 'lp-btn'} to={playtestPath}>
      {t('playtest.cta')}
    </Link>
  );
}

function Section({
  id,
  label,
  className,
  children,
}: {
  id?: string;
  label: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`lp-section ${className}`} aria-labelledby={label}>
      <div className="lp-wrap">{children}</div>
    </section>
  );
}

/** 5.3 Giới thiệu và trailer. */
export function About() {
  const t = useTranslation();
  return (
    <Section id="trailer" label="lp-about-title" className="lp-about">
      <Head id="lp-about-title" kicker="about.kicker" title="about.title" text="about.text" />
      <div className="lp-frame lp-about__video">
        <video
          controls
          playsInline
          preload="none"
          poster={landingAsset('fb-cover.webp')}
          aria-label={t('case.trailer')}
          width={1280}
          height={720}
        >
          <source src={import.meta.env.BASE_URL + 'media/spy-trailer.mp4'} type="video/mp4" />
        </video>
      </div>
    </Section>
  );
}

const caseChips: MessageKey[] = ['case.free', 'case.players', 'case.duration', 'case.device'];

/** 5.4 Vụ án 001: phần duy nhất có nền đỏ. */
export function CaseFile() {
  const t = useTranslation();
  return (
    <section className="lp-case" aria-labelledby="lp-case-title">
      <div className="lp-wrap lp-case__inner">
        <div className="lp-case__text">
          <p className="lp-kicker">{t('case.kicker')}</p>
          <h2 id="lp-case-title" className="lp-title">
            {t('case.title')}
          </h2>
          <p className="lp-text">{t('case.description')}</p>
          <ul className="lp-chips">
            {caseChips.map((chip) => (
              <li key={chip}>{t(chip)}</li>
            ))}
          </ul>
          <div className="lp-actions">
            <PlaytestButton variant="paper" />
          </div>
        </div>
        <div className="lp-frame lp-case__art">
          <Picture
            image={images.cover}
            alt={t('case.coverAlt')}
            sizes="(min-width: 901px) 50vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}

/** 5.5 Chương 1: Hàng Châu. */
export function Chapter() {
  const t = useTranslation();
  return (
    <Section label="lp-chapter-title" className="lp-chapter">
      <div className="lp-chapter__inner">
        <div>
          <Head
            id="lp-chapter-title"
            kicker="chapter.kicker"
            title="chapter.title"
            text="chapter.text"
          />
          <p className="lp-note">{t('chapter.release')}</p>
        </div>
        <figure className="lp-frame lp-chapter__art">
          <Picture
            image={images.chapter1}
            alt={t('chapter.imageAlt')}
            sizes="(min-width: 901px) 62vw, 100vw"
          />
          {chapterCast.length > 0 && (
            <figcaption>
              <ul className="lp-cast">
                {chapterCast.map((person) => (
                  <li key={person.name}>
                    <strong>{person.name}</strong> {t(person.role)}
                  </li>
                ))}
              </ul>
            </figcaption>
          )}
        </figure>
      </div>
    </Section>
  );
}

const steps = [
  { key: 'split', Art: SplitArt },
  { key: 'link', Art: LinkArt },
  { key: 'sign', Art: SignArt },
] as const;

/** 5.6 Ba bước chơi. */
export function Steps() {
  const t = useTranslation();
  return (
    <Section label="lp-steps-title" className="lp-steps">
      <Head id="lp-steps-title" kicker="steps.kicker" title="steps.title" />
      <ol className="lp-steps__grid">
        {steps.map(({ key, Art }) => (
          <li key={key} className="lp-card">
            <div className="lp-card__art">
              <Art />
            </div>
            <p className="lp-kicker">{t(`steps.${key}.kicker`)}</p>
            <h3>{t(`steps.${key}.title`)}</h3>
            <p>{t(`steps.${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** 5.7 Tính năng. */
export function Features() {
  const t = useTranslation();
  if (features.length === 0) return null;
  return (
    <Section label="lp-features-title" className="lp-features">
      <Head id="lp-features-title" kicker="features.kicker" title="features.title" />
      <ul className="lp-features__grid">
        {features.map((feature) => (
          <li key={feature.icon} className="lp-feature">
            <span className="lp-icon">
              <FeatureIcon name={feature.icon} />
            </span>
            <div>
              <h3>{t(feature.title)}</h3>
              <p>{t(feature.text)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** 5.8 Ảnh trong game. Ẩn cả phần khi chưa có ảnh. */
export function Gallery() {
  const t = useTranslation();
  if (gallery.length === 0) return null;
  const placeholders = Math.max(0, galleryMinSlots - gallery.length);
  return (
    <Section label="lp-gallery-title" className="lp-gallery">
      <Head id="lp-gallery-title" kicker="gallery.kicker" title="gallery.title" />
      <ul className="lp-gallery__grid">
        {gallery.map(({ image, caption }) => (
          <li key={image.name}>
            <figure className="lp-frame">
              <Picture image={image} alt={t(caption)} sizes="(min-width: 901px) 33vw, 100vw" />
              <figcaption>{t(caption)}</figcaption>
            </figure>
          </li>
        ))}
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={`soon-${i}`} className="lp-gallery__soon">
            {t('gallery.soon')}
          </li>
        ))}
      </ul>
    </Section>
  );
}

const requirements: MessageKey[] = ['case.device', 'req.browser', 'req.headset', 'req.internet'];

/** 5.9 Yêu cầu máy. */
export function Requirements() {
  const t = useTranslation();
  return (
    <Section label="lp-req-title" className="lp-req">
      <div className="lp-req__inner">
        <div>
          <Head id="lp-req-title" kicker="req.kicker" title="req.title" />
          <ul className="lp-req__list">
            {requirements.map((item) => (
              <li key={item}>{t(item)}</li>
            ))}
          </ul>
        </div>
        <div className="lp-req__phone">
          <p>{t('req.phone')}</p>
          <PlaytestButton />
        </div>
      </div>
    </Section>
  );
}

/** 5.10 Câu hỏi thường gặp. */
export function Faq() {
  const t = useTranslation();
  return (
    <Section label="lp-faq-title" className="lp-faq">
      <div className="lp-faq__head">
        <img src={logo} alt="" aria-hidden="true" width="96" height="96" loading="lazy" />
        <Head id="lp-faq-title" kicker="faq.kicker" title="faq.title" />
      </div>
      <div className="lp-faq__list">
        {faq.map(({ q, a }) => (
          <details key={q}>
            <summary>{t(q)}</summary>
            <p>{t(a)}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/** 5.11 Kêu gọi cuối trang. */
export function FinalCta() {
  const t = useTranslation();
  return (
    <Section label="lp-final-title" className="lp-final">
      <img src={logo} alt="" aria-hidden="true" width="120" height="120" loading="lazy" />
      <h2 id="lp-final-title" className="lp-title lp-final__title">
        {t('cta.title')}
      </h2>
      <p className="lp-note">{t('cta.text')}</p>
      <div className="lp-actions">
        <PlaytestButton />
      </div>
    </Section>
  );
}
