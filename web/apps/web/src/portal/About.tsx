import { useTranslation } from '../i18n';

const teamArt = import.meta.env.BASE_URL + 'assets/team/casery-team.jpg';
const members = [
  { id: 'vy', name: 'Tường Vy', crop: [11, 97, 170] },
  { id: 'plnlinh', name: 'Plnlinh', crop: [17, 13, 173] },
  { id: 'thu', name: 'Cẩm Thư', crop: [98, 18, 192] },
  { id: 'phuc', name: 'Đình Phúc', crop: [77, 49, 145] },
  { id: 'tram', name: 'Bảo Trâm', crop: [94, 100, 231] },
  { id: 'khanhlinh', name: 'Khánh Linh', crop: [0, 50, 169] },
] as const;

export function About() {
  const t = useTranslation();
  return (
    <main className="portal-page about-page">
      <section className="about-intro">
        <div>
          <h1>{t('about.title')}</h1>
          <p>{t('about.story')}</p>
          <p>{t('about.thanks')}</p>
        </div>
        <img className="intro-art" src={teamArt} alt={t('about.art')} width="1671" height="941" />
      </section>
      <section className="about-team">
        <h2>{t('about.team')}</h2>
        <div className="team-grid">
          {members.map(({ id, name, crop: [x, y, size] }) => (
            <article className="portal-panel member-card" key={id}>
              <div
                className="member-avatar"
                aria-hidden="true"
                style={{
                  backgroundImage: `url("${teamArt}")`,
                  backgroundSize: `${(920 / size) * 100}% auto`,
                  backgroundPosition: `${x}% ${y}%`,
                }}
              />
              <h3>{name}</h3>
              <p>{t(`team.${id}.role`)}</p>
              <hr />
              <p>
                <em>“{t(`team.${id}.quote`)}”</em>
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
