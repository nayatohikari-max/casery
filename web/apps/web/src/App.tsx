import { useEffect, useRef, useState } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { LocaleContext, SetLocaleContext, useTranslation, type Locale } from './i18n';
import { Landing } from './landing/Landing';
import { Competition, Events, Game, Playtest } from './portal/Pages';
import { AccountForm } from './portal/AccountForm';
import { About } from './portal/About';
import { Faq } from './portal/Faq';
import './portal/portal.css';

type Theme = 'light' | 'dark';

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preferences remain usable for the current session.
  }
}

function Header({
  locale,
  onLocaleChange,
  theme,
  onThemeChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  theme: Theme;
  onThemeChange: () => void;
}) {
  const t = useTranslation();
  const location = useLocation();
  const header = useRef<HTMLElement>(null);
  const casesArea = useRef<HTMLDivElement>(null);
  const casesButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  const [cases, setCases] = useState(false);

  useEffect(() => {
    if (!menu && !cases) return;
    function dismiss(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!casesArea.current?.contains(event.target)) setCases(false);
      if (!header.current?.contains(event.target)) setMenu(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (cases) {
        setCases(false);
        casesButton.current?.focus();
      } else if (menu) {
        setMenu(false);
        mobileButton.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [menu, cases]);

  const toggleLabel = t(theme === 'dark' ? 'nav.useLight' : 'nav.useDark');
  return (
    <header className="portal-bar" ref={header}>
      <div className="portal-bar__inner">
        <Link
          to="/landing"
          className="portal-brand"
          aria-label={t('nav.home')}
          onClick={() => {
            setMenu(false);
            setCases(false);
          }}
        >
          <img src={import.meta.env.BASE_URL + 'casery-logo.png'} alt="" width="46" height="46" />
          <span>CASERY</span>
        </Link>
        <nav
          className="portal-nav"
          data-open={menu}
          id="site-navigation"
          aria-label={t('nav.menu')}
        >
          <div className="cases-nav" ref={casesArea}>
            <button
              ref={casesButton}
              className="nav-button"
              type="button"
              aria-expanded={cases}
              aria-controls="case-navigation"
              data-active={['/menu', '/events'].includes(location.pathname)}
              onClick={() => setCases(!cases)}
            >
              {t('nav.cases')} <span aria-hidden="true">⌄</span>
            </button>
            <div
              className="cases-dropdown"
              id="case-navigation"
              hidden={!cases}
              onClick={() => {
                setCases(false);
                setMenu(false);
              }}
            >
              <NavLink to="/menu">{t('nav.comingSoon')}</NavLink>
              <NavLink to="/events">{t('nav.events')}</NavLink>
            </div>
          </div>
          <NavLink
            to="/about"
            onClick={() => {
              setMenu(false);
              setCases(false);
            }}
          >
            {t('nav.about')}
          </NavLink>
          <NavLink
            to="/faq"
            onClick={() => {
              setMenu(false);
              setCases(false);
            }}
          >
            FAQ
          </NavLink>
          <NavLink
            to="/login"
            className="nav-account"
            onClick={() => {
              setMenu(false);
              setCases(false);
            }}
          >
            {t('nav.login')}
          </NavLink>
          <NavLink
            to="/signup"
            className="nav-account"
            onClick={() => {
              setMenu(false);
              setCases(false);
            }}
          >
            {t('nav.signup')}
          </NavLink>
        </nav>
        <div className="portal-actions">
          <button
            type="button"
            className="nav-button theme-button"
            onClick={onThemeChange}
            aria-label={toggleLabel}
            title={toggleLabel}
          >
            <svg
              viewBox="0 0 24 24"
              width="19"
              height="19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {theme === 'dark' ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
                </>
              ) : (
                <path d="M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z" />
              )}
            </svg>
          </button>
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
          <button
            ref={mobileButton}
            className="nav-button mobile-toggle"
            type="button"
            aria-label={t('nav.menu')}
            aria-controls="site-navigation"
            aria-expanded={menu}
            onClick={() => {
              setMenu(!menu);
              setCases(false);
            }}
          >
            <span aria-hidden="true">☰</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function AppRoutes() {
  const [locale, setLocale] = useState<Locale>(() =>
    readPreference('casery.locale') === 'en' ? 'en' : 'vi',
  );
  const [choice, setChoice] = useState<Theme | null>(() => {
    const saved = readPreference('casery.theme');
    return saved === 'light' || saved === 'dark' ? saved : null;
  });
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  );
  const theme = choice ?? (systemDark ? 'dark' : 'light');
  const location = useLocation();
  // Trang chủ là màn hình game: không có thanh menu, mọi mục nằm trong menu của game.
  const gameScreen = ['/landing', '/gioi-thieu'].includes(location.pathname);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media?.addEventListener('change', update);
    return () => media?.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    savePreference('casery.locale', locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (choice) savePreference('casery.theme', choice);
  }, [theme, choice]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <LocaleContext.Provider value={locale}>
      <SetLocaleContext.Provider value={setLocale}>
        {!gameScreen && (
          <Header
            key={location.key}
            locale={locale}
            onLocaleChange={setLocale}
            theme={theme}
            onThemeChange={() => setChoice(theme === 'dark' ? 'light' : 'dark')}
          />
        )}
        <Routes>
          <Route path="/" element={<Navigate to="/landing" replace />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/gioi-thieu" element={<Landing />} />
          <Route path="/menu" element={<Game />} />
          <Route path="/choi-thu" element={<Playtest />} />
          <Route path="/events" element={<Events />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/competition" element={<Competition />} />
          <Route path="/login" element={<AccountForm key="login" />} />
          <Route path="/signup" element={<AccountForm key="signup" signup />} />
          <Route path="*" element={<Navigate to="/landing" replace />} />
        </Routes>
      </SetLocaleContext.Provider>
    </LocaleContext.Provider>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
