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
  hero: { name: 'hero-scene', fallback: 'png', width: 1254, height: 1254, small: 800 },
  cover: { name: 'fb-cover', fallback: 'jpg', width: 1672, height: 941, small: 1280 },
  chapter1: { name: 'chapter1', fallback: 'jpg', width: 2048, height: 1143, small: 1280 },
} satisfies Record<string, LandingImage>;

export const landingAsset = (file: string) => import.meta.env.BASE_URL + 'assets/landing/' + file;

export type FeatureIcon = 'browser' | 'voice' | 'save' | 'hints' | 'endings' | 'free';

/**
 * Phúc xác nhận từng tính năng đã có trong bản demo trước khi đưa lên web.
 * Tính năng nào chưa có thì bỏ khỏi mảng.
 */
export const features: { icon: FeatureIcon; title: MessageKey; text: MessageKey }[] = [
  { icon: 'browser', title: 'features.browser.title', text: 'features.browser.text' },
  { icon: 'voice', title: 'features.voice.title', text: 'features.voice.text' },
  { icon: 'save', title: 'features.save.title', text: 'features.save.text' },
  { icon: 'hints', title: 'features.hints.title', text: 'features.hints.text' },
  { icon: 'endings', title: 'features.endings.title', text: 'features.endings.text' },
  { icon: 'free', title: 'features.free.title', text: 'features.free.text' },
];

/**
 * TODO(Phúc): chú thích nhân vật Chương 1. Hiện mới công bố Elena, nên để trống.
 * Thêm khóa i18n cho vai (role) trước khi điền.
 */
export const chapterCast: { name: string; role: MessageKey }[] = [];

/**
 * Ảnh trong game (mục 5.8). Hiện chỉ có chapter1, đã dùng ở phần Chương 1,
 * nên mảng trống và cả phần bị ẩn. Có ảnh mới thì thêm vào đây (4 đến 6 ảnh),
 * ô còn thiếu sẽ hiện khung "Ảnh trong game sẽ cập nhật".
 */
export const gallery: { image: LandingImage; caption: MessageKey }[] = [];
export const galleryMinSlots = 4;

export const faq: { q: MessageKey; a: MessageKey }[] = [
  { q: 'faq.q1', a: 'faq.a1' },
  // Câu 2 và 3 phụ thuộc xác nhận tính năng ở mảng features.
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
      { label: 'nav.game', to: '/menu' },
      { label: 'nav.events', to: '/events' },
    ],
  },
  {
    title: 'footer.follow',
    links: [
      { label: 'footer.facebook', href: 'https://www.facebook.com/profile.php?id=61596795279713' },
      // TODO(Phúc): điền link TikTok.
      { label: 'footer.tiktok', href: '' },
      // TODO(Phúc): điền link Instagram.
      { label: 'footer.instagram', href: '' },
    ],
  },
  {
    title: 'footer.legal',
    // TODO(Phúc): điền link Chính sách dữ liệu.
    links: [{ label: 'footer.privacy', href: '' }],
  },
];
