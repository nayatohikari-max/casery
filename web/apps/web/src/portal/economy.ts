import { createContext, useContext } from 'react';
import { LocaleContext } from '../i18n';

export const coinRate = 100;
export const casePrices = [500, 475, 450, 425, 400];
export const topUps = [
  { amount: 5000, bonus: 0 },
  { amount: 10000, bonus: 0 },
  { amount: 20000, bonus: 0 },
  { amount: 50000, bonus: 20 },
  { amount: 100000, bonus: 50 },
  { amount: 200000, bonus: 120 },
].map(({ amount, bonus }) => ({
  amount,
  bonus,
  base: amount / coinRate,
  total: amount / coinRate + bonus,
}));

export const items = [
  { id: 'coat', category: 'tops', coins: 250 },
  { id: 'blazer', category: 'tops', coins: 200 },
  { id: 'trousers', category: 'pants', coins: 100 },
  { id: 'cargo', category: 'pants', coins: 150 },
  { id: 'skirt', category: 'skirts', coins: 180 },
] as const;

export const DemoWallet = createContext<{
  balance: number;
  owned: string[];
  credit: (coins: number) => void;
  buy: (id: string) => void;
}>({
  balance: 0,
  owned: [] as string[],
  credit: () => {},
  buy: () => {},
});

export function useAmounts() {
  const locale = useContext(LocaleContext) === 'vi' ? 'vi-VN' : 'en';
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'VND' });
  const number = new Intl.NumberFormat(locale);
  return {
    money: (value: number) => money.format(value),
    number: (value: number) => number.format(value),
  };
}
