/**
 * Thám tử 3D tải trong lúc đoạn mở đầu đang chạy, nên màn loading logo có thể
 * mở ra sau khi thám tử đã sẵn sàng. Giữ lại cờ để màn loading không chờ hụt.
 */
let ready = false;

export const HERO_READY = 'casery:hero-ready';

export function markHeroReady() {
  ready = true;
  window.dispatchEvent(new Event(HERO_READY));
}

export const isHeroReady = () => ready;
