import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from '../i18n';

export function AccountForm({ signup = false }: { signup?: boolean }) {
  const t = useTranslation();
  const [validated, setValidated] = useState(false);
  const action = t(signup ? 'nav.signup' : 'nav.login');

  return (
    <main className="portal-page">
      <section className="portal-panel account-panel">
        <h1>{action}</h1>
        <p>{t('auth.preview')}</p>
        <form
          onChange={() => setValidated(false)}
          onSubmit={(event) => {
            event.preventDefault();
            event.currentTarget.reset();
            setValidated(true);
          }}
        >
          {signup && (
            <label className="portal-field">
              {t('auth.name')}
              <input type="text" autoComplete="nickname" maxLength={60} required />
            </label>
          )}
          <label className="portal-field">
            {t('auth.email')}
            <input type="email" autoComplete="email" required />
          </label>
          <label className="portal-field">
            {t('auth.password')}
            <input
              type="password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              minLength={signup ? 8 : undefined}
              required
            />
          </label>
          <button type="submit" className="portal-primary">
            {action}
          </button>
        </form>
        {validated && <p role="status">{t('auth.done')}</p>}
        <div className="account-switch">
          {t(signup ? 'auth.hasAccount' : 'auth.needAccount')}{' '}
          <Link to={signup ? '/login' : '/signup'}>{t(signup ? 'nav.login' : 'nav.signup')}</Link>
        </div>
      </section>
    </main>
  );
}
