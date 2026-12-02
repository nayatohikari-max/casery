import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from '../i18n';
import { casePrices, coinRate, useAmounts } from './economy';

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
