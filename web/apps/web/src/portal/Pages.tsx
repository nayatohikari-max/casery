import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useTranslation, type MessageKey } from '../i18n';
import { playtestPath } from './routes';

const poster = import.meta.env.BASE_URL + 'spy-poster.jpg';
const events = ['christmas', 'summer', 'new-year'] as const;
type Context = 'game' | 'competition' | (typeof events)[number];
const playtestLink = (context: Context) => '/choi-thu?for=' + context;
const contextLabels: Record<Context, MessageKey> = {
  game: 'case.title',
  competition: 'nav.competition',
  christmas: 'events.christmas',
  summer: 'events.summer',
  'new-year': 'events.new-year',
};
const eventPoster = (event: (typeof events)[number]) =>
  import.meta.env.BASE_URL + 'assets/events/' + event + '.jpg';

export function CaseFeature({ heading: Heading }: { heading: 'h1' | 'h2' }) {
  const t = useTranslation();
  const headingId = useId();
  const title = t('case.title').split(' ');
  const accent = title.pop();

  return (
    <section className="case-feature" aria-labelledby={headingId}>
      <video controls playsInline preload="metadata" poster={poster} aria-label={t('case.trailer')}>
        <source src={import.meta.env.BASE_URL + 'media/spy-trailer.mp4'} type="video/mp4" />
      </video>
      <div className="case-feature__summary">
        <p className="portal-kicker">{t('case.number')}</p>
        <Heading id={headingId} className="case-feature__title">
          {title.join(' ')} <span>{accent}</span>
        </Heading>
        <p className="case-feature__description">{t('case.description')}</p>
        <p className="case-feature__availability">
          {t('case.free')} · {t('case.players')}
        </p>
        <div className="case-actions">
          <Link className="portal-primary" to={playtestPath}>
            {t('playtest.cta')}
          </Link>
          {/* Nút Xem giá (CasePrice trong Commerce.tsx) tạm ẩn cho tới khi nhóm chốt giá ở PR1. */}
        </div>
      </div>
    </section>
  );
}

export function Game() {
  return (
    <main className="portal-page">
      <CaseFeature heading="h1" />
    </main>
  );
}

export function Playtest() {
  const { search } = useLocation();
  const value = new URLSearchParams(search).get('for');
  const context = value && Object.hasOwn(contextLabels, value) ? (value as Context) : 'game';
  return <PlaytestForm key={context} context={context} />;
}

function PlaytestForm({ context }: { context: Context }) {
  const t = useTranslation();
  const [status, setStatus] = useState<'idle' | 'error' | 'pending' | 'done'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const title = t(contextLabels[context]);
  const [copied, setCopied] = useState(false);
  const invite = new URL(window.location.href);
  invite.hash = playtestLink(context) + '&ref=casery-demo';
  return (
    <main className="portal-page">
      <div className="playtest-layout">
        <section className="portal-panel playtest-case">
          {context !== 'competition' && (
            <img
              src={context === 'game' ? poster : eventPoster(context)}
              alt={title}
              width="1440"
              height="810"
            />
          )}
          <div>
            {context === 'game' && <p className="portal-kicker">{t('case.number')}</p>}
            <h1>{title}</h1>
            <p>
              {t(context === 'game' ? 'case.free' : 'playtest.free')} · {t('case.players')}
              <br />
              {t('case.device')}
            </p>
          </div>
        </section>
        <section className="portal-panel playtest-form">
          <form
            onInvalid={() => setStatus('error')}
            onChange={() => {
              if (status !== 'pending') setStatus('idle');
            }}
            onSubmit={(event) => {
              event.preventDefault();
              if (timer.current !== undefined) return;
              setStatus('pending');
              timer.current = setTimeout(() => {
                timer.current = undefined;
                setStatus('done');
              }, 260);
            }}
          >
            <h2>{t('playtest.cta')}</h2>
            <label className="portal-field">
              {t('playtest.context')}
              <input value={title} readOnly />
            </label>
            <label className="portal-field">
              {t('playtest.email')}
              <input
                type="email"
                placeholder={t('playtest.emailExample')}
                required
                autoComplete="email"
              />
            </label>
            <fieldset>
              <legend>{t('playtest.device')}</legend>
              <div className="portal-choices">
                <label>
                  <input type="radio" name="device" value="desktop" required />
                  {t('case.device')}
                </label>
                <label>
                  <input type="radio" name="device" value="mobile" />
                  {t('playtest.phone')}
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend>{t('playtest.mode')}</legend>
              <div className="portal-choices">
                <label>
                  <input type="radio" name="mode" value="solo" required />
                  {t('playtest.solo')}
                </label>
                <label>
                  <input type="radio" name="mode" value="team" />
                  {t('playtest.team')}
                </label>
              </div>
            </fieldset>
            <label className="portal-consent">
              <input type="checkbox" required />
              {t('playtest.consent')}
            </label>
            <button type="submit" className="portal-primary" disabled={status === 'pending'}>
              {t(status === 'pending' ? 'playtest.sending' : 'playtest.cta')}
            </button>
            {status === 'error' && <p role="alert">{t('playtest.error')}</p>}
            {status === 'done' ? (
              <p role="status">{t('playtest.done')}</p>
            ) : (
              <small>{t('playtest.preview')}</small>
            )}
          </form>
          {status === 'done' && (
            <div className="playtest-share">
              <label className="portal-field">
                {t('playtest.invite')}
                <input
                  readOnly
                  value={invite.href}
                  onFocus={(event) => event.currentTarget.select()}
                />
              </label>
              {navigator.clipboard && (
                <button
                  type="button"
                  className="portal-secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(invite.href);
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  {t(copied ? 'playtest.copied' : 'playtest.copy')}
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export function Events() {
  const t = useTranslation();
  return (
    <main className="portal-page">
      <h1>{t('nav.events')}</h1>
      <div className="event-stack">
        {events.map((event) => (
          <article key={event} className="game-card event-feature">
            <img src={eventPoster(event)} alt={t(contextLabels[event])} width="1440" height="810" />
            <div className="game-case">
              <p className="portal-kicker">{t('events.soon')}</p>
              <h2>{t(contextLabels[event])}</h2>
              <Link className="portal-primary" to={playtestLink(event)}>
                {t('playtest.cta')}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

const commentsKey = 'casery.competition.comments';
const commentLimit = 300;
function getComments(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(commentsKey) ?? '[]');
    return Array.isArray(saved)
      ? saved.filter(
          (entry): entry is string =>
            typeof entry === 'string' && entry.length <= commentLimit && !!entry.trim(),
        )
      : [];
  } catch {
    return [];
  }
}

function Discussion() {
  const t = useTranslation();
  const [comments, setComments] = useState(getComments);
  const [text, setText] = useState('');
  const [error, setError] = useState<'discussion.duplicate' | 'discussion.error' | null>(null);
  return (
    <section className="portal-panel competition-panel">
      <h2>{t('discussion.title')}</h2>
      <p>{t('discussion.local')}</p>
      {comments.length === 0 ? (
        <p>{t('discussion.empty')}</p>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment}>{comment}</li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = text.trim();
          if (!trimmed || trimmed.length > commentLimit) return;
          const latest = getComments();
          if (latest.includes(trimmed) || comments.includes(trimmed)) {
            setError('discussion.duplicate');
            return;
          }
          try {
            const next = [...new Set([...latest, ...comments, trimmed])];
            localStorage.setItem(commentsKey, JSON.stringify(next));
            setComments(next);
            setText('');
            setError(null);
          } catch {
            setError('discussion.error');
          }
        }}
      >
        <label className="portal-field">
          {t('discussion.label')}
          <textarea
            value={text}
            maxLength={commentLimit}
            rows={3}
            onChange={(event) => {
              setText(event.target.value);
              setError(null);
            }}
          />
        </label>
        <small>
          {text.length} / {commentLimit}
        </small>{' '}
        <button type="submit" className="portal-primary" disabled={!text.trim()}>
          {t('discussion.send')}
        </button>
        {error && <p role="alert">{t(error)}</p>}
      </form>
    </section>
  );
}

export function Competition() {
  const t = useTranslation();
  const ranks = [1, 2, 3];
  return (
    <main className="portal-page">
      <h1>{t('nav.competition')}</h1>
      <div className="competition-layout">
        <section className="portal-panel competition-panel">
          <p className="portal-kicker">{t('competition.status')}</p>
          <p>{t('competition.intro')}</p>
          <ol className="competition-steps">
            <li>{t('competition.step1')}</li>
            <li>{t('competition.step2')}</li>
            <li>{t('competition.step3')}</li>
          </ol>
          <Link className="portal-primary" to={playtestLink('competition')}>
            {t('playtest.cta')}
          </Link>
        </section>
        <section className="portal-panel competition-panel">
          <h2>{t('competition.leaderboard')}</h2>
          <div className="podium">
            {ranks.map((rank) => (
              <div key={rank}>
                <strong>#{rank}</strong>
                <span>{t('competition.waiting')}</span>
              </div>
            ))}
          </div>
          <table className="portal-table">
            <thead>
              <tr>
                {(['rank', 'team', 'result', 'time'] as const).map((column) => (
                  <th key={column} scope="col">
                    {t(`competition.${column}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranks.map((rank) => (
                <tr key={rank}>
                  <th scope="row">#{rank}</th>
                  <td>{t('competition.waiting')}</td>
                  <td>—</td>
                  <td>—</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{t('competition.read')}</p>
          <small>{t('competition.rules')}</small>
        </section>
        <Discussion />
      </div>
    </main>
  );
}
