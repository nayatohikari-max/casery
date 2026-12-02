import { useEffect, useRef, useState } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { LocaleContext, useTranslation, type Locale } from './i18n';
import { Landing } from './landing/Landing';
import { Competition, Events, Game, Playtest } from './portal/Pages';
import { Shop, Wallet } from './portal/Commerce';
import { DemoWallet, items } from './portal/economy';
import './portal/portal.css';

const links = [
  { to: '/menu', label: 'nav.game' },
  { to: '/events', label: 'nav.events' },
  { to: '/competition', label: 'nav.competition' },
  { to: '/shop', label: 'nav.shop' },
  { to: '/coin', label: 'nav.coin' },
] as const;

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const t = useTranslation();
  const location = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    menu.current?.removeAttribute('open');
  }, [location]);

  const items = links.map(({ to, label }) => (
    <NavLink key={to} className={to === '/coin' ? 'portal-coin' : undefined} to={to}>
      {to === '/coin' && (
        <span className="coin-icon" aria-hidden="true">
          C
        </span>
      )}
      {t(label)}
    </NavLink>
  ));

  return mobile ? (
    <details
      className="portal-mobile"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary aria-label={t('nav.menu')}>
        <span aria-hidden="true">☰</span>
      </summary>
      <nav aria-label={t('nav.menu')}>{items}</nav>
    </details>
  ) : (
    <nav className="portal-nav" aria-label={t('nav.menu')}>
      {items}
    </nav>
  );
}

const localeKey = 'casery.locale';

function initialLocale(): Locale {
  try {
    return localStorage.getItem(localeKey) === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

export function AppRoutes() {
  const [locale, setLocale] = useState(initialLocale);
  const [wallet, setWallet] = useState({ balance: 0, owned: [] as string[] });
  const credit = (coins: number) =>
    setWallet((current) => ({ ...current, balance: current.balance + coins }));
  const buy = (id: string) =>
    setWallet((current) => {
      const item = items.find((product) => product.id === id);
      if (!item || current.owned.includes(id) || current.balance < item.coins) return current;
      return { balance: current.balance - item.coins, owned: [...current.owned, id] };
    });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(localeKey, locale);
    } catch {
      // Keep the current selection if storage is unavailable.
    }
  }, [locale]);

  return (
    <LocaleContext.Provider value={locale}>
      <DemoWallet.Provider value={{ ...wallet, credit, buy }}>
        <PortalRoutes locale={locale} onLocaleChange={setLocale} />
      </DemoWallet.Provider>
    </LocaleContext.Provider>
  );
}

function PortalRoutes({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const t = useTranslation();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <header className="portal-bar">
        <Link to="/landing" className="portal-brand" aria-label={t('nav.home')}>
          <img src={import.meta.env.BASE_URL + 'casery-logo.png'} alt="" width="54" height="54" />
        </Link>
        <div className="portal-actions">
          <Navigation />
          <div className="language-switch" role="group" aria-label={t('nav.language')}>
            {(['vi', 'en'] as const).map((option) => (
              <button
                key={option}
                type="button"
                lang={option}
                aria-label={option === 'vi' ? 'Tiếng Việt' : 'English'}
                aria-pressed={option === locale}
                onClick={() => onLocaleChange(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <Navigation mobile />
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/landing" element={<Landing />} />
        <Route path="/gioi-thieu" element={<Landing />} />
        <Route path="/menu" element={<Game />} />
        <Route path="/choi-thu" element={<Playtest />} />
        <Route path="/events" element={<Events />} />
        <Route path="/competition" element={<Competition />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/coin" element={<Wallet />} />
        <Route path="*" element={<Navigate to="/landing" replace />} />
      </Routes>
    </>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
