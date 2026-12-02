import { useEffect, useState, type RefObject } from 'react';
import { END_THRESHOLD, pageProgress, sceneProgress } from './progress';

/** Người xem bật "giảm chuyển động" trong hệ điều hành. */
export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/**
 * Điều khiển màn chào theo thanh cuộn: mỗi phần tử [data-scene] nhận biến CSS --p (0..1), gốc
 * nhận --page. Cập nhật trong requestAnimationFrame, ghi thẳng vào style (không render lại React).
 * Giảm chuyển động: mọi cảnh ở trạng thái cuối, không gọi onEnd tự động.
 */
export function useScrollScenes(
  root: RefObject<HTMLElement | null>,
  options: {
    reduced: boolean;
    onEnd: () => void;
    onProgress?: (scene: string, p: number) => void;
  },
): void {
  const { reduced, onEnd, onProgress } = options;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const scenes = Array.from(el.querySelectorAll<HTMLElement>('[data-scene]'));
    if (reduced) {
      for (const s of scenes) {
        s.style.setProperty('--p', '1');
        onProgress?.(s.dataset.scene ?? '', 1);
      }
      el.style.setProperty('--page', '1');
      return;
    }
    let frame = 0;
    let ended = false;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const s of scenes) {
        const r = s.getBoundingClientRect();
        const p = sceneProgress(r.top, r.height, vh);
        s.style.setProperty('--p', p.toFixed(4));
        onProgress?.(s.dataset.scene ?? '', p);
      }
      const page = pageProgress(window.scrollY, document.documentElement.scrollHeight, vh);
      el.style.setProperty('--page', page.toFixed(4));
      if (!ended && page >= END_THRESHOLD) {
        ended = true;
        onEnd();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [root, reduced, onEnd, onProgress]);
}
