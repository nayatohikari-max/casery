import type { MessageKey } from '../i18n';

export type LandingImage = {
  /** Tên file trong public/assets/landing, không kèm đuôi. */
  name: string;
  fallback: 'jpg' | 'png';
  width: number;
  height: number;
  /** Bản WebP nhỏ, ví dụ chapter1-1280.webp. */
  small: number;
};

export const images = {
  cover: { name: 'fb-cover', fallback: 'jpg', width: 1672, height: 941, small: 1280 },
} satisfies Record<string, LandingImage>;

export const landingAsset = (file: string) => import.meta.env.BASE_URL + 'assets/landing/' + file;

export type FeatureIcon = 'browser' | 'voice' | 'save' | 'hints' | 'endings' | 'free';

/**
 * Phúc đã xác nhận cả 6 tính năng có trong bản demo (03/12/2026).
 * Thêm hoặc bớt tính năng thì sửa mảng này và câu hỏi thường gặp tương ứng.
 */
export const features: { icon: FeatureIcon; title: MessageKey; text: MessageKey }[] = [
  { icon: 'browser', title: 'features.browser.title', text: 'features.browser.text' },
  { icon: 'voice', title: 'features.voice.title', text: 'features.voice.text' },
  { icon: 'save', title: 'features.save.title', text: 'features.save.text' },
  { icon: 'hints', title: 'features.hints.title', text: 'features.hints.text' },
  { icon: 'endings', title: 'features.endings.title', text: 'features.endings.text' },
  { icon: 'free', title: 'features.free.title', text: 'features.free.text' },
];

export const faq: { q: MessageKey; a: MessageKey }[] = [
  { q: 'faq.q1', a: 'faq.a1' },
  { q: 'faq.q2', a: 'faq.a2' },
  { q: 'faq.q3', a: 'faq.a3' },
  { q: 'faq.q4', a: 'faq.a4' },
  { q: 'faq.q5', a: 'faq.a5' },
  { q: 'faq.q6', a: 'faq.a6' },
];

export type FooterLink = { label: MessageKey; to?: string; href?: string };

/** Liên kết để trống (href: '') sẽ không hiện cho tới khi được điền. */
export const footerColumns: { title: MessageKey; links: FooterLink[] }[] = [
  {
    title: 'brand',
    links: [
      { label: 'nav.cases', to: '/menu' },
      { label: 'nav.events', to: '/events' },
      { label: 'nav.about', to: '/about' },
      { label: 'faq.title', to: '/faq' },
    ],
  },
  {
    title: 'footer.follow',
    links: [
      { label: 'footer.facebook', href: 'https://www.facebook.com/profile.php?id=61596795279713' },
      { label: 'footer.instagram', href: 'https://www.instagram.com/casery.gg/' },
      { label: 'footer.threads', href: 'https://www.threads.com/@casery.gg' },
      { label: 'footer.tiktok', href: 'https://www.tiktok.com/@casery.studio' },
    ],
  },
  {
    title: 'footer.legal',
    // TODO(Phúc): điền link Chính sách dữ liệu.
    links: [{ label: 'footer.privacy', href: '' }],
  },
];
