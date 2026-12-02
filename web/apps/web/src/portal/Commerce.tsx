import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from '../i18n';
import { casePrices, coinRate, DemoWallet, items, topUps, useAmounts } from './economy';

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useTranslation();
  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="portal-modal portal-panel"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="portal-secondary"
          onClick={onClose}
          aria-label={t('common.close')}
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}

function CoinAmount({ value }: { value: number }) {
  const { number } = useAmounts();
  const t = useTranslation();
  return (
    <span className="coin-amount">
      <span className="coin-icon" aria-hidden="true">
        C
      </span>{' '}
      {number(value)} {t('commerce.coin')}
    </span>
  );
}

export function CasePrice() {
  const t = useTranslation();
  const { money } = useAmounts();
  const [open, setOpen] = useState(false);
  const [players, setPlayers] = useState(1);
  const price = casePrices[players - 1]!;
  const discount = Math.round((100 * (casePrices[0]! - price)) / casePrices[0]!);
  return (
    <>
      <button
        type="button"
        className="portal-secondary"
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        {t('pricing.open')}
      </button>
      {open && (
        <Modal title={t('pricing.title')} onClose={() => setOpen(false)}>
          <label className="portal-field">
            {t('pricing.players')}
            <select value={players} onChange={(event) => setPlayers(Number(event.target.value))}>
              {casePrices.map((_, index) => (
                <option key={index} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
          </label>
          <p className="price-result">
            <CoinAmount value={price} /> / {t('pricing.person')} · {money(price * coinRate)} ·{' '}
            {t('pricing.discount')} {discount}%
          </p>
          <p>
            {t('pricing.total')} <CoinAmount value={price * players} /> ·{' '}
            {money(price * players * coinRate)}
          </p>
          <p>{t('pricing.individual')}</p>
          <small>
            {t('pricing.baseNote')} {money(coinRate)} / {t('commerce.coin')}.{' '}
            {t('pricing.bonusNote')}
          </small>
        </Modal>
      )}
    </>
  );
}

type Item = (typeof items)[number];
const categories = ['all', 'tops', 'pants', 'skirts'] as const;
const asset = (item: Item) => import.meta.env.BASE_URL + 'assets/shop/' + item.id + '.png';

export function Shop() {
  const t = useTranslation();
  const { money } = useAmounts();
  const { balance, owned, buy } = useContext(DemoWallet);
  const [category, setCategory] = useState<(typeof categories)[number]>('all');
  const [item, setItem] = useState<Item | null>(null);
  const missing = item ? Math.max(0, item.coins - balance) : 0;
  return (
    <main className="portal-page">
      <h1>{t('nav.shop')}</h1>
      <p>{t('shop.intro')}</p>
      <div className="shop-filters" role="group" aria-label={t('shop.filters')}>
        {categories.map((filter) => (
          <button
            key={filter}
            type="button"
            className="portal-secondary"
            aria-pressed={filter === category}
            onClick={() => setCategory(filter)}
          >
            {t(`shop.${filter}`)}
          </button>
        ))}
      </div>
      <div className="shop-grid">
        {items
          .filter((product) => category === 'all' || product.category === category)
          .map((product) => (
            <button
              key={product.id}
              className="shop-product portal-panel"
              type="button"
              onClick={(event) => {
                event.currentTarget.focus();
                setItem(product);
              }}
            >
              <span className="shop-art">
                <img src={asset(product)} alt="" />
              </span>
              <strong>{t(`shop.${product.id}`)}</strong>
              <CoinAmount value={product.coins} />
              <small>{money(product.coins * coinRate)}</small>
              {owned.includes(product.id) && (
                <small className="owned-label">{t('shop.owned')}</small>
              )}
            </button>
          ))}
      </div>
      {item && (
        <Modal title={t(`shop.${item.id}`)} onClose={() => setItem(null)}>
          <div className="shop-detail">
            <div className="shop-art">
              <img src={asset(item)} alt={t(`shop.${item.id}`)} />
            </div>
            <div>
              <p>{t(`shop.${item.id}.description`)}</p>
              <p>
                <CoinAmount value={item.coins} /> · {money(item.coins * coinRate)}
              </p>
              <p>
                {t('wallet.balance')} <CoinAmount value={balance} />
              </p>
              {owned.includes(item.id) ? (
                <p role="status">{t('shop.owned')}</p>
              ) : missing ? (
                <>
                  <p>
                    {t('shop.missing')} <CoinAmount value={missing} /> · {money(missing * coinRate)}
                  </p>
                  <p>
                    <small>{t('shop.shortfallNote')}</small>
                  </p>
                  <Link className="portal-primary" to="/coin">
                    {t('nav.coin')}
                  </Link>
                </>
              ) : (
                <>
                  <p>
                    {t('shop.after')} <CoinAmount value={balance - item.coins} />
                  </p>
                  <button type="button" className="portal-primary" onClick={() => buy(item.id)}>
                    {t('shop.buy')}
                  </button>
                </>
              )}
              <p>
                <small>{t('wallet.preview')}</small>
              </p>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}

export function Wallet() {
  const t = useTranslation();
  const { money, number } = useAmounts();
  const { balance, credit } = useContext(DemoWallet);
  const [selected, setSelected] = useState(topUps[0]!);
  const [review, setReview] = useState(false);
  const [added, setAdded] = useState(false);
  return (
    <main className="portal-page">
      <h1>{t('nav.coin')}</h1>
      <section className="portal-panel wallet-commerce">
        <h2>
          {t('wallet.balance')} <CoinAmount value={balance} />
        </h2>
        <p>
          {t('wallet.preview')} · {money(coinRate)} / {t('commerce.coin')}
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            (event.nativeEvent as SubmitEvent).submitter?.focus();
            setReview(true);
            setAdded(false);
          }}
        >
          <fieldset>
            <legend>{t('wallet.pack')}</legend>
            <table className="portal-table">
              <thead>
                <tr>
                  <th scope="col">{t('wallet.amount')}</th>
                  <th scope="col">{t('wallet.base')}</th>
                  <th scope="col">{t('wallet.bonus')}</th>
                  <th scope="col">{t('wallet.received')}</th>
                </tr>
              </thead>
              <tbody>
                {topUps.map((pack) => (
                  <tr key={pack.amount}>
                    <td>
                      <label>
                        <input
                          type="radio"
                          name="pack"
                          checked={selected === pack}
                          onChange={() => setSelected(pack)}
                        />{' '}
                        {money(pack.amount)}
                      </label>
                    </td>
                    <td>{number(pack.base)}</td>
                    <td>{number(pack.bonus)}</td>
                    <td>{number(pack.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </fieldset>
          <button type="submit" className="portal-primary">
            {t('wallet.review')}
          </button>
          {added && <p role="status">{t('wallet.added')}</p>}
        </form>
      </section>
      {review && (
        <Modal title={t('wallet.review')} onClose={() => setReview(false)}>
          <p>
            {money(selected.amount)} · <CoinAmount value={selected.total} />
          </p>
          <p>
            {t('shop.after')} <CoinAmount value={balance + selected.total} />
          </p>
          <p>
            <small>{t('wallet.preview')}</small>
          </p>
          <button
            type="button"
            className="portal-primary"
            onClick={() => {
              credit(selected.total);
              setReview(false);
              setAdded(true);
            }}
          >
            {t('wallet.confirm')}
          </button>
        </Modal>
      )}
    </main>
  );
}
