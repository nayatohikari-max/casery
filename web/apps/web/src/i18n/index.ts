import { createContext, useContext } from 'react';
import en from './en.json';
import vi from './vi.json';

export type MessageKey = keyof typeof vi;
export type Locale = 'vi' | 'en';
const MESSAGES: Record<Locale, Record<MessageKey, string>> = { vi, en };

export function translate(locale: Locale, key: MessageKey): string {
  return MESSAGES[locale][key] ?? MESSAGES.vi[key];
}

export const LocaleContext = createContext<Locale>('vi');
/** Đổi ngôn ngữ từ chỗ không có thanh menu (ví dụ phần Cài đặt ở trang chủ). */
export const SetLocaleContext = createContext<(locale: Locale) => void>(() => {});

export function useTranslation() {
  const locale = useContext(LocaleContext);
  return (key: MessageKey) => translate(locale, key);
}
