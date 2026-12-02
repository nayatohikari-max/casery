import { useEffect, useRef, useState } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { LocaleContext, useTranslation, type Locale } from './i18n';
import { Landing } from './landing/Landing';
import { Competition, Events, Game, Playtest } from './portal/Pages';
import { playtestPath } from './portal/routes';
import { AccountForm } from './portal/AccountForm';
import './portal/portal.css';

const links = [
  { to: '/menu', label: 'nav.game' },
  { to: '/events', label: 'nav.events' },
  { to: '/login', label: 'nav.login' },
  { to: '/signup', label: 'nav.signup' },
] as const;

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const t = useTranslation();
  const location = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    menu.current?.removeAttribute('open');
  }, [location]);

  const items = links.map(({ to, label }) => (
    <NavLink key={to} className={to === '/signup' ? 'portal-signup' : undefined} to={to}>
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
      <PortalRoutes locale={locale} onLocaleChange={setLocale} />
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
          <Link className="portal-cta" to={playtestPath}>
            {t('playtest.cta')}
          </Link>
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
        <Route path="/login" element={<AccountForm key="login" />} />
        <Route path="/signup" element={<AccountForm key="signup" signup />} />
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
