import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Link } from 'react-router';
import { useTranslation, type MessageKey } from '../i18n';
import { HeroScene } from './HeroScene';
import { AboutPanel, AccountPanel, CasePanel, GuidePanel, SettingsPanel } from './Panels';

type PanelId = 'case' | 'guide' | 'account' | 'settings' | 'about';

/** Menu chính. Mục có `to` chuyển trang, mục có `panel` mở bảng ngay trong màn hình. */
const items: { label: MessageKey; to?: string; panel?: PanelId }[] = [
  { label: 'menu.start', to: '/menu' },
  { label: 'menu.cases', panel: 'case' },
  { label: 'menu.guide', panel: 'guide' },
  { label: 'menu.events', to: '/events' },
  { label: 'menu.account', panel: 'account' },
  { label: 'menu.settings', panel: 'settings' },
  { label: 'menu.about', panel: 'about' },
];

const menuButtons = (list: RefObject<HTMLUListElement | null>) =>
  list.current?.querySelectorAll<HTMLElement>('a, button');

/** Bảng mở từ menu: có tiêu đề, nút quay lại; Esc cũng đóng. */
function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), [title]);
  return (
    <section className="lp-sheet" id="lp-sheet" aria-labelledby="lp-sheet-title">
      <header className="lp-sheet__head">
        <h2 id="lp-sheet-title" ref={heading} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" className="lp-sheet__back" onClick={onClose}>
          <span aria-hidden="true">◂ </span>
          {t('menu.back')}
          <kbd aria-hidden="true">Esc</kbd>
        </button>
      </header>
      <div className="lp-sheet__body">{children}</div>
    </section>
  );
}

/**
 * Màn hình tiêu đề kiểu game: căn phòng có thám tử 3D phủ kín màn hình, menu
 * dọc bên trái, không có thanh menu trên cùng. Rê chuột hoặc dùng phím mũi tên
 * để chọn mục.
 */
export function Hero({
  onReplayIntro,
  focusMenu,
}: {
  onReplayIntro: () => void;
  focusMenu: boolean;
}) {
  const t = useTranslation();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);

  // Vừa xem xong đoạn mở đầu và màn logo thì đặt con trỏ vào khung menu (chưa vào
  // mục nào), để ai bấm Enter liên tục cho qua màn logo không lỡ vào trang vụ án.
  useEffect(() => {
    if (focusMenu) list.current?.focus({ preventScroll: true });
  }, [focusMenu]);

  useEffect(() => {
    if (open === null) return;
    function onKey(event: globalThis.KeyboardEvent) {
      // Đoạn mở đầu đang chiếu đè lên (menu bị inert) thì Esc là của đoạn mở đầu.
      if (event.key !== 'Escape' || list.current?.closest('[inert]')) return;
      menuButtons(list)?.[open!]?.focus();
      setOpen(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    // Đang ở khung menu thì phím mũi tên đầu tiên chọn đúng mục đang sáng.
    const next =
      event.target === list.current ? active : (active + step + items.length) % items.length;
    setActive(next);
    menuButtons(list)?.[next]?.focus();
  }

  function close() {
    if (open !== null) menuButtons(list)?.[open]?.focus();
    setOpen(null);
  }

  const panel = open === null ? undefined : items[open]!.panel;
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title" data-sheet={open !== null}>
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
          <ul className="lp-menu" ref={list} tabIndex={-1} onKeyDown={onKeyDown}>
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
                    <button
                      {...props}
                      type="button"
                      aria-expanded={open === index}
                      aria-controls={open === index ? 'lp-sheet' : undefined}
                      onClick={() => setOpen(open === index ? null : index)}
                    >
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
      {open !== null && (
        <Sheet title={t(items[open]!.label)} onClose={close}>
          {panel === 'case' && <CasePanel />}
          {panel === 'guide' && <GuidePanel />}
          {panel === 'account' && <AccountPanel />}
          {panel === 'settings' && <SettingsPanel onReplayIntro={onReplayIntro} />}
          {panel === 'about' && <AboutPanel />}
        </Sheet>
      )}
    </section>
  );
}
