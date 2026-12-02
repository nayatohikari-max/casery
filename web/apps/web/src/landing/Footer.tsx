import { Link } from 'react-router';
import { useTranslation } from '../i18n';
import { footerColumns } from './data';

/** 5.12 Footer. Liên kết chưa có địa chỉ sẽ không hiện. */
export function Footer() {
  const t = useTranslation();
  const columns = footerColumns
    .map((column) => ({ ...column, links: column.links.filter((link) => link.to || link.href) }))
    .filter((column) => column.links.length > 0);
  return (
    <footer className="lp-footer">
      <nav className="lp-wrap lp-footer__inner" aria-label={t('footer.links')}>
        {columns.map((column) => (
          <div key={column.title}>
            <h2>{t(column.title)}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.to ? (
                    <Link className="lp-chip" to={link.to}>
                      {t(link.label)}
                    </Link>
                  ) : (
                    <a
                      className="lp-chip"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t(link.label)} (${t('common.newTab')})`}
                    >
                      {t(link.label)}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="lp-wrap lp-footer__note">
        <img
          src={import.meta.env.BASE_URL + 'casery-logo.png'}
          alt=""
          aria-hidden="true"
          width="40"
          height="40"
          loading="lazy"
        />
        <p>{t('footer.note')}</p>
      </div>
    </footer>
  );
}
