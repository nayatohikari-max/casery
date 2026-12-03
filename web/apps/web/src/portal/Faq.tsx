import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from '../i18n';
import { faq } from '../landing/data';

const topics = ['account', 'playtest', 'tech', 'payment', 'feedback', 'other'] as const;
const endpoint = import.meta.env.VITE_SUPPORT_ENDPOINT?.trim();
const recipient = 'nayatohikari@gmail.com';

export function Faq() {
  const t = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const supportHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (expanded) supportHeading.current?.focus();
  }, [expanded]);

  return (
    <main className="portal-page faq-page">
      <h1>{t('faq.title')}</h1>
      <div className="faq-list">
        {faq.map(({ q, a }) => (
          <details key={q} className="portal-panel faq-item">
            <summary>{t(q)}</summary>
            <div>
              <p>{t(a)}</p>
            </div>
          </details>
        ))}
      </div>
      <section className="portal-panel faq-contact">
        <h2>{t('faq.more')}</h2>
        <button
          type="button"
          className="portal-primary"
          aria-expanded={expanded}
          aria-controls="support-form"
          onClick={() => setExpanded(true)}
        >
          {t('faq.contact')}
        </button>
        <div id="support-form" hidden={!expanded}>
          <h3 ref={supportHeading} tabIndex={-1}>
            {t('support.title')}
          </h3>
          <SupportForm />
        </div>
      </section>
    </main>
  );
}

function SupportForm() {
  const t = useTranslation();
  const [status, setStatus] = useState<'idle' | 'invalid' | 'sending' | 'sent' | 'error' | 'email'>(
    'idle',
  );
  const [emailLink, setEmailLink] = useState('');
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const issue = topics.find((topic) => topic === fields.get('issue'));
    const email = String(fields.get('email') ?? '').trim();
    const account = String(fields.get('account') ?? '').trim();
    const subject = String(fields.get('subject') ?? '').trim();
    const message = String(fields.get('message') ?? '').trim();
    if (!issue || !email || !subject || !message) {
      setStatus('invalid');
      setEmailLink('');
      return;
    }
    if (!endpoint) {
      const body = [
        `${t('support.issue')}: ${t(`support.topic.${issue}`)}`,
        `${t('support.email')}: ${email}`,
        ...(account ? [`${t('support.account')}: ${account}`] : []),
        '',
        message,
      ].join('\r\n');
      const link = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setEmailLink(link);
      setStatus('email');
      return;
    }
    pending.current = true;
    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issue, email, account, subject, message }),
      });
      if (!response.ok || (await response.json()).accepted !== true)
        throw new Error('Request not accepted');
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  return (
    <form
      onSubmit={submit}
      onInvalid={() => {
        setStatus('invalid');
        setEmailLink('');
      }}
      onChange={() => {
        if (!pending.current) {
          setStatus('idle');
          setEmailLink('');
        }
      }}
    >
      {!endpoint && <p>{t('support.emailNote')}</p>}
      <fieldset disabled={status === 'sending'}>
        <div className="support-fields">
          <label className="portal-field">
            {t('support.issue')}
            <select name="issue" defaultValue="" required>
              <option value="" disabled>
                {t('support.choose')}
              </option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {t(`support.topic.${topic}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field">
            {t('support.email')}
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
        </div>
        <label className="portal-field">
          {t('support.account')} <input name="account" maxLength={120} />
        </label>
        <label className="portal-field">
          {t('support.subject')} <input name="subject" maxLength={160} required />
        </label>
        <label className="portal-field">
          {t('support.message')} <textarea name="message" rows={5} maxLength={2000} required />
        </label>
      </fieldset>
      <button className="portal-primary" type="submit" disabled={status === 'sending'}>
        {t(
          endpoint
            ? status === 'sending'
              ? 'support.sending'
              : 'support.send'
            : 'support.prepare',
        )}
      </button>
      {(status === 'invalid' || status === 'error') && <p role="alert">{t(`support.${status}`)}</p>}
      {status === 'sent' && <p role="status">{t('support.sent')}</p>}
      {status === 'email' && (
        <p className="support-result">
          <a className="portal-secondary" href={emailLink}>
            {t('support.openEmail')}
          </a>{' '}
          <span role="status">{t('support.emailReady')}</span>
        </p>
      )}
    </form>
  );
}
