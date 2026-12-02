/**
 * Các cảnh của màn chào. Mỗi cảnh là một khối cao (data-scene) có lớp ghim cố định; chuyển động
 * đọc biến CSS --p (0..1) do useScrollScenes ghi. Hình vẽ tự dựng bằng SVG/CSS, không dùng asset
 * của câu chuyện cụ thể (key visual sẽ làm lại).
 */
import { useId, type CSSProperties, type ReactNode, type Ref } from 'react';
import { useTranslation, type MessageKey } from '../i18n';

const vars = (o: Record<string, number | string>) => o as CSSProperties;

function Scene({ id, height, children }: { id: string; height: number; children: ReactNode }) {
  return (
    <section data-scene={id} className={`scene scene--${id}`} style={vars({ '--h': height })}>
      <div className="scene__pin">{children}</div>
    </section>
  );
}

/** Dòng chữ hiện khi --p qua mốc `at`, ẩn đi khi qua mốc `out` (nếu có). */
function Line({ k, at, out, big }: { k: MessageKey; at: number; out?: number; big?: boolean }) {
  const t = useTranslation();
  return (
    <p
      className={`reveal${big ? ' reveal--big' : ''}`}
      style={vars({ '--at': at, ...(out !== undefined ? { '--out': out } : {}) })}
    >
      {t(k)}
    </p>
  );
}

// ---------- 1. Mở đầu ----------

export function HeroScene() {
  const t = useTranslation();
  return (
    <Scene id="hero" height={1.8}>
      <div className="hero__fog hero__fog--a" aria-hidden="true" />
      <div className="hero__fog hero__fog--b" aria-hidden="true" />
      <div className="hero__dust" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} style={vars({ '--i': i, '--x': (i * 37) % 100, '--d': 6 + (i % 7) })} />
        ))}
      </div>
      <div className="hero__content">
        <p className="hero__kicker">{t('hero.kicker')}</p>
        <h1 className="hero__title" aria-label={t('brand')}>
          {t('brand')
            .split('')
            .map((c, i) => (
              <span key={i} aria-hidden="true" style={vars({ '--i': i - 2.5 })}>
                {c}
              </span>
            ))}
        </h1>
        <p className="hero__tagline">{t('hero.tagline')}</p>
        <p className="hero__sub">{t('hero.sub')}</p>
      </div>
      <p className="hero__cue">
        {t('hero.cue')} <span aria-hidden="true">↓</span>
      </p>
    </Scene>
  );
}

// ---------- 2. Hồ sơ mở ra, phóng xuyên qua tờ giấy ----------

export function FileScene() {
  const t = useTranslation();
  return (
    <Scene id="file" height={3.2}>
      <div className="file__stage" aria-hidden="true">
        <div className="file__folder">
          <div className="file__back">
            <span className="file__tab">{t('file.tab')}</span>
          </div>
          {[0, 1, 2].map((k) => (
            <div key={k} className="file__paper" style={vars({ '--k': k })}>
              <div className="file__document-head">
                <span>{t('brand')}</span>
                <span>00{k + 1} / 003</span>
              </div>
              <strong className="file__document-title">
                {t(k === 1 ? 'board.card1' : k === 2 ? 'board.card5' : 'file.tab')}
              </strong>
              <span className="file__lines" />
              <span className="file__signature" />
              {k === 1 && <span className="file__stamp">{t('file.stamp')}</span>}
            </div>
          ))}
          <div className="file__cover">
            <span className="file__cover-brand">{t('brand')} / 001</span>
            <span className="file__tab file__tab--front">{t('file.tab')}</span>
            <span className="file__cover-rule" />
            <span className="file__cover-seal">{t('file.stamp')}</span>
            <span className="file__barcode" />
          </div>
        </div>
      </div>
      <div className="scene__text scene__text--left">
        <Line k="file.l1" at={0.04} out={0.8} big />
        <Line k="file.l2" at={0.28} out={0.8} big />
        <Line k="file.l3" at={0.52} out={0.8} big />
      </div>
      <div className="file__flash" aria-hidden="true" />
    </Scene>
  );
}

// ---------- 3. Kính lúp soi manh mối ----------

function ClueArt() {
  const t = useTranslation();
  const id = useId().replace(/:/g, '');
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="clue__art">
      <defs>
        <linearGradient id={`${id}-brass`} x2="0.3" y2="1">
          <stop stopColor="#f6e4af" />
          <stop offset=".25" stopColor="#a38a52" />
          <stop offset=".48" stopColor="#e5cc8c" />
          <stop offset=".64" stopColor="#786038" />
          <stop offset="1" stopColor="#c4a66a" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x2=".8" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset=".7" stopColor="#e8dfc9" />
          <stop offset="1" stopColor="#c9baa0" />
        </linearGradient>
        <linearGradient id={`${id}-night`} x2=".4" y2="1">
          <stop stopColor="#17232b" />
          <stop offset="1" stopColor="#5f706c" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="3" dy="9" stdDeviation="7" floodColor="#34281b" floodOpacity=".28" />
        </filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="12" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".12" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      {/* Chìa khóa bằng đồng, cạnh vát và vết xước. */}
      <g transform="translate(235 235) rotate(-24)" filter={paint('shadow')}>
        <path
          d="M38 -7 H177 V8 H164 V29 H151 V8 H135 V22 H122 V8 H38"
          fill={paint('brass')}
          stroke="#76603a"
          strokeWidth="1.5"
        />
        <ellipse rx="42" ry="37" fill="none" stroke="#685333" strokeWidth="13" />
        <ellipse cy="-2" rx="42" ry="37" fill="none" stroke={paint('brass')} strokeWidth="10" />
        <path
          d="M46 -4 H171 M-30 -24 Q-4 -43 26 -25"
          fill="none"
          stroke="#fff0c1"
          strokeOpacity=".7"
          strokeWidth="1.5"
        />
        <path d="M66 1 h28 m17 -3 h18 m-125 -25 l7 3" stroke="#695431" strokeOpacity=".5" />
      </g>
      {/* Vết cốc có độ đậm nhạt và đứt đoạn. */}
      <g fill="none" stroke="#8e6038" transform="translate(475 685) rotate(-14)">
        <ellipse rx="67" ry="63" strokeWidth="4" opacity=".25" strokeDasharray="94 8 42 5 110 9" />
        <ellipse cx="3" cy="-2" rx="70" ry="65" strokeWidth="2" opacity=".14" />
        <path d="M-62 22 Q-70 1 -61 -25 M30 57 Q55 50 64 29" strokeWidth="7" opacity=".13" />
        <circle cx="79" cy="34" r="2" opacity=".3" />
      </g>
      {/* Vé in có cuống, đường xé và mã vạch. */}
      <g transform="translate(705 150) rotate(7)" filter={paint('shadow')}>
        <path d="M0 0 H254 V45 Q242 51 254 57 V120 H0 V57 Q12 51 0 45 Z" fill={paint('paper')} />
        <path d="M188 5 V115" stroke="#a6977e" strokeDasharray="2 4" />
        <text x="17" y="23" fontFamily="monospace" fontSize="10" fill="#565146">
          {t('brand')} / 001
        </text>
        <path d="M17 33 H171 M17 78 H110 M17 88 H151" stroke="#8c8270" strokeWidth="1" />
        <text x="17" y="61" fontFamily="monospace" fontSize="20" fill="#343b3b">
          21:45
        </text>
        {Array.from({ length: 30 }, (_, i) => (
          <path
            key={i}
            d={`M${17 + i * 5} 98 v12`}
            stroke="#383b36"
            strokeWidth={i % 3 === 0 ? 3 : 1}
          />
        ))}
        <text x="210" y="30" fontFamily="monospace" fontSize="9" fill="#665c4c">
          001
        </text>
        <circle cx="220" cy="79" r="16" fill="none" stroke="#97453b" strokeWidth="2" opacity=".7" />
      </g>
      {/* Ảnh giấy chụp lối vào một căn nhà trong mưa. */}
      <g transform="translate(1220 145) rotate(-9)" filter={paint('shadow')}>
        <path d="M0 0 H241 V211 H0 Z" fill={paint('paper')} />
        <g transform="translate(12 12)">
          <rect width="217" height="156" fill={paint('night')} />
          <path d="M17 128 V49 L106 8 L199 48 V132 Z" fill="#283332" />
          <path d="M8 51 L106 2 L208 49" fill="none" stroke="#111e22" strokeWidth="9" />
          <path d="M88 134 V69 H129 V134" fill="#111d20" stroke="#738079" strokeWidth="3" />
          <path d="M34 66 h27 v34 H34 Z M153 66 h27 v34 h-27 Z" fill="#a49167" opacity=".65" />
          <path
            d="M47 66 v34 M166 66 v34 M34 83 h27 M153 83 h27"
            stroke="#202d2d"
            strokeWidth="3"
          />
          <path
            d="M0 136 H217 M79 143 H142 M69 152 H154"
            stroke="#8b9590"
            strokeOpacity=".35"
            strokeWidth="2"
          />
          <rect width="217" height="156" fill="transparent" filter={paint('grain')} />
          <path
            d="M12 0 L0 80 M52 0 L29 156 M105 0 L82 156 M163 0 L140 156 M207 0 L184 156"
            stroke="#b5c8c6"
            opacity=".12"
          />
        </g>
        <text x="16" y="193" fontFamily="monospace" fontSize="10" fill="#655f53">
          CAM 02 / 21:45:08
        </text>
        <path d="M87 -6 H151 L148 13 H90 Z" fill="#baa779" opacity=".5" />
      </g>
      {/* Vân tay với các đường vân bất đối xứng, mực đứt đoạn. */}
      <g
        transform="translate(1160 650) rotate(19)"
        fill="none"
        stroke="#394246"
        strokeLinecap="round"
        opacity=".8"
      >
        {Array.from({ length: 17 }, (_, i) => {
          const r = 8 + i * 4;
          return (
            <path
              key={i}
              d={`M${-r} 32 C${-r - 12} ${-r * 1.3} ${r + 5} ${-r * 1.6} ${r} 16 Q${r - 3} 42 ${r - 12} 52`}
              strokeWidth={i % 3 ? 1.4 : 2}
              strokeDasharray={`${29 + i * 3} ${(i % 4) + 2} 63 2`}
            />
          );
        })}
      </g>
      {/* Giấy xé có nếp gấp và nét mực viết tay. */}
      <g transform="translate(215 555) rotate(8)" filter={paint('shadow')}>
        <path
          d="M0 2 L35 0 L76 3 L113 0 L157 2 L201 0 L196 17 L204 29 L194 42 L201 55 L195 72 L203 91 L195 112 L0 111 Z"
          fill={paint('paper')}
        />
        <path
          d="M13 28 H181 M13 50 H181 M13 72 H181 M13 94 H181"
          stroke="#91a1a3"
          strokeWidth=".6"
          opacity=".5"
        />
        <path d="M26 0 V111" stroke="#b27f72" opacity=".3" />
        <path
          d="M41 26 q8 -19 7 -2 t12 0 l8 -8 q-3 15 8 8 l14 -4 m-46 27 q9 -14 12 -1 t16 -3 l10 4 q12 -12 15 -2 t23 -5 m-79 29 q7 -16 10 -2 t18 -4 l7 4 q6 -9 14 -4"
          fill="none"
          stroke="#394a59"
          strokeWidth="1.5"
        />
        <path d="M105 2 L101 110" stroke="#fffdf2" strokeWidth="3" opacity=".5" />
        <text x="128" y="92" fontFamily="monospace" fontSize="13" fill="#394a59">
          21:45 ?
        </text>
      </g>
      <g transform="translate(985 450) rotate(-32)" filter={paint('shadow')}>
        <path d="M0 0 H115 V6 H0 Z" fill="#c3a375" />
        <path d="M0 1 H113" stroke="#f4dbac" strokeWidth="1.5" />
        <path d="M113 -1 Q126 -5 128 3 Q126 11 113 7 Z" fill="#863c31" />
        <path d="M116 0 L123 1" stroke="#bb7160" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function ClueScene() {
  return (
    <Scene id="clue" height={3}>
      <div className="clue__table" aria-hidden="true">
        <div className="clue__layer clue__layer--blur">
          <ClueArt />
        </div>
        <div className="clue__layer clue__layer--sharp">
          <ClueArt />
        </div>
        <div className="clue__lens">
          <span className="clue__handle" />
        </div>
      </div>
      <div className="scene__text scene__text--center scene__text--ink">
        <Line k="clue.l1" at={0.08} big />
        <Line k="clue.l2" at={0.4} big />
      </div>
    </Scene>
  );
}

// ---------- 4. Bảng chung và sợi chỉ đỏ ----------

const CARDS: { k: MessageKey; x: number; y: number; rot: number }[] = [
  { k: 'board.card1', x: 14, y: 22, rot: -4 },
  { k: 'board.card2', x: 42, y: 14, rot: 3 },
  { k: 'board.card3', x: 72, y: 24, rot: -2 },
  { k: 'board.card4', x: 20, y: 64, rot: 5 },
  { k: 'board.card5', x: 50, y: 70, rot: -3 },
  { k: 'board.card6', x: 80, y: 62, rot: 4 },
];
const THREADS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 4],
  [3, 4],
  [4, 5],
  [2, 5],
];

export function BoardScene() {
  const t = useTranslation();
  return (
    <Scene id="board" height={3}>
      <div className="board__cork" aria-hidden="true">
        <svg className="board__threads" viewBox="0 0 100 100" preserveAspectRatio="none">
          {THREADS.map(([a, b], i) => {
            const A = CARDS[a] as (typeof CARDS)[number];
            const B = CARDS[b] as (typeof CARDS)[number];
            return (
              <line
                key={i}
                x1={A.x + 6}
                y1={A.y + 4}
                x2={B.x + 6}
                y2={B.y + 4}
                pathLength={1}
                className={`board__thread${i === THREADS.length - 1 ? ' board__thread--key' : ''}`}
                style={vars({ '--at': 0.32 + i * 0.07 })}
              />
            );
          })}
        </svg>
        {CARDS.map((c, i) => (
          <div
            key={c.k}
            className="board__card"
            style={vars({
              '--at': 0.04 + i * 0.045,
              left: `${c.x}%`,
              top: `${c.y}%`,
              '--rot': `${c.rot}deg`,
            })}
          >
            <span className="board__pin" />
            <span className="board__label">{t(c.k)}</span>
            <span className="board__scribble" />
          </div>
        ))}
      </div>
      <div className="scene__text scene__text--bottom">
        <Line k="board.l1" at={0.3} big />
        <Line k="board.l2" at={0.72} />
      </div>
    </Scene>
  );
}

// ---------- 5. Lời khai: ba bóng người tách lát ----------

function Silhouette() {
  return (
    <svg viewBox="0 0 200 260" className="talk__svg">
      <circle cx="100" cy="78" r="46" />
      <path d="M20 260 C24 180 60 150 100 150 C140 150 176 180 180 260 Z" />
    </svg>
  );
}

const QUOTES: MessageKey[] = ['talk.q1', 'talk.q2', 'talk.q3'];

export function TalkScene() {
  const t = useTranslation();
  return (
    <Scene id="talk" height={3}>
      <div className="talk__lamp" aria-hidden="true" />
      <div className="talk__row">
        {QUOTES.map((q, i) => (
          <figure key={q} className="talk__person" style={vars({ '--at': 0.06 + i * 0.1 })}>
            <div className="talk__slices" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className="talk__slice"
                  style={vars({ '--s': s, '--dir': (s + i) % 2 ? 1 : -1 })}
                >
                  <Silhouette />
                </div>
              ))}
            </div>
            <figcaption className="talk__quote">“{t(q)}”</figcaption>
          </figure>
        ))}
      </div>
      <div className="scene__text scene__text--bottom">
        <Line k="talk.l1" at={0.5} big />
        <Line k="talk.l2" at={0.68} />
      </div>
    </Scene>
  );
}

// ---------- 6. Đồng hồ đếm ngược ----------

export function ClockScene({
  digitsRef,
  attemptsRef,
}: {
  digitsRef: Ref<HTMLSpanElement>;
  attemptsRef: Ref<HTMLSpanElement>;
}) {
  const t = useTranslation();
  return (
    <Scene id="clock" height={3}>
      <div className="clock__alarm" aria-hidden="true" />
      <div className="clock__face" aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="92" className="clock__rim" />
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1="100"
              y1={i % 5 ? 14 : 10}
              x2="100"
              y2="22"
              className={i % 5 ? 'clock__tick' : 'clock__tick clock__tick--big'}
              transform={`rotate(${i * 6} 100 100)`}
            />
          ))}
          <line x1="100" y1="100" x2="100" y2="38" className="clock__hand clock__hand--min" />
          <line x1="100" y1="112" x2="100" y2="24" className="clock__hand clock__hand--sec" />
          <circle cx="100" cy="100" r="5" className="clock__hub" />
        </svg>
      </div>
      <div className="clock__readout">
        <span ref={digitsRef} className="clock__digits">
          45:00
        </span>
        <span
          ref={attemptsRef}
          className="clock__attempts"
          data-left="3"
          aria-label={t('clock.attempts')}
        >
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="scene__text scene__text--bottom">
        <Line k="clock.l1" at={0.08} big />
        <Line k="clock.l2" at={0.55} />
      </div>
    </Scene>
  );
}

// ---------- 7. Bỏ phiếu và vào game ----------

export function VoteScene({ onEnter, leaving }: { onEnter: () => void; leaving: boolean }) {
  const t = useTranslation();
  return (
    <Scene id="vote" height={3}>
      <div className="vote__stamps" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="vote__stamp"
            style={vars({ '--at': 0.04 + i * 0.06, '--rot': `${(i % 2 ? 1 : -1) * (4 + i)}deg` })}
          >
            {t('vote.stamp')}
          </span>
        ))}
      </div>
      <div className="scene__text scene__text--center">
        <Line k="vote.l1" at={0.36} big />
        <Line k="vote.l2" at={0.46} />
        <div className="reveal" style={vars({ '--at': 0.54 })}>
          <button type="button" className="cta" onClick={onEnter}>
            {t('vote.cta')}
          </button>
        </div>
        {leaving && (
          <p className="vote__auto" role="status">
            {t('vote.auto')}
          </p>
        )}
      </div>
    </Scene>
  );
}
