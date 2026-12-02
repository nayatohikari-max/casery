import { useContext } from 'react';
import { LocaleContext } from '../i18n';

export const coinRate = 100;
export const casePrices = [500, 475, 450, 425, 400];
export function useAmounts() {
  const locale = useContext(LocaleContext) === 'vi' ? 'vi-VN' : 'en';
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'VND' });
  const number = new Intl.NumberFormat(locale);
  return {
    money: (value: number) => money.format(value),
    number: (value: number) => number.format(value),
  };
}
