import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation, type MessageKey } from '../i18n';
import { HeroScene } from './HeroScene';

/** Các mục menu chính. Mục đầu mở trang vụ án, các mục sau cuộn tới màn tương ứng. */
const items: { label: MessageKey; to?: string; target?: string }[] = [
  { label: 'menu.start', to: '/menu' },
  { label: 'menu.cases', target: 'lp-case' },
  { label: 'menu.howto', target: 'lp-steps' },
  { label: 'menu.features', target: 'lp-features' },
  { label: 'menu.system', target: 'lp-req' },
];

function goTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/**
 * Màn hình tiêu đề kiểu game: căn phòng có thám tử 3D phủ kín màn hình,
 * menu dọc bên trái. Rê chuột hoặc dùng phím mũi tên để chọn mục.
 */
export function Hero() {
  const t = useTranslation();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + items.length) % items.length;
    setActive(next);
    list.current?.querySelectorAll<HTMLElement>('a, button')[next]?.focus();
  }

  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-hero__frame" aria-hidden="true">
        <HeroScene />
      </div>
      <div className="lp-hero__shade" aria-hidden="true" />
      <div className="lp-hud" aria-hidden="true">
        <span className="lp-hud__tl">{t('hud.chapter')}</span>
        <span className="lp-hud__br">{t('hud.demo')}</span>
      </div>
      <div className="site-container lp-hero__inner">
        <div className="lp-title">
          <p className="lp-title__logo" aria-hidden="true">
            CASERY
          </p>
          <h1 id="lp-hero-title">{t('hero.title')}</h1>
          <p className="lp-title__lead">{t('hero.lead')}</p>
        </div>
        <nav aria-label={t('menu.label')}>
          <ul className="lp-menu" ref={list} onKeyDown={onKeyDown}>
            {items.map((item, index) => {
              const props = {
                className: 'lp-menu__item',
                'data-active': index === active,
                onMouseEnter: () => setActive(index),
                onFocus: () => setActive(index),
              };
              return (
                <li key={item.label}>
                  {item.to ? (
                    <Link {...props} to={item.to}>
                      {t(item.label)}
                    </Link>
                  ) : (
                    <button {...props} type="button" onClick={() => goTo(item.target!)}>
                      {t(item.label)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="lp-menu__hint" aria-hidden="true">
            {t('menu.hint')}
          </p>
        </nav>
      </div>
    </section>
  );
}
