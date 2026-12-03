import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { initialMotion, isResting, step, type MotionInput, type MotionState } from './heroMotion';

const reducedQuery = '(prefers-reduced-motion: reduce)';

function subscribeReduced(onChange: () => void) {
  const media = window.matchMedia?.(reducedQuery);
  media?.addEventListener('change', onChange);
  return () => media?.removeEventListener('change', onChange);
}

/** Không có matchMedia (ví dụ môi trường test) thì coi như giảm chuyển động. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia?.(reducedQuery).matches ?? true,
    () => true,
  );
}

/**
 * Chạy cảnh hero: mắt theo con trỏ, đứng dậy khi rê chuột trong vùng hero,
 * chạm vào thám tử trên máy cảm ứng thì chạy cảnh. Vòng requestAnimationFrame
 * chỉ chạy khi có chuyển động và tự dừng khi thám tử ngồi yên.
 */
export function useHeroMotion(hostRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const [state, setState] = useState<MotionState>(initialMotion);
  const stateRef = useRef(state);
  const input = useRef<MotionInput>({ pointer: null, inside: false, moved: false, tap: false });
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const scene = hostRef.current;
    const host = scene?.closest('section');
    if (!enabled || !scene || !host) return;

    let raf = 0;
    let last = 0;
    let visible = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const next = step(stateRef.current, input.current, dt);
      input.current.moved = false;
      input.current.tap = false;
      stateRef.current = next;
      setState(next);
      raf = isResting(next) || !visible ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const toScene = (event: PointerEvent) => {
      const box = scene.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * 1200,
        y: ((event.clientY - box.top) / box.height) * 900,
      };
    };
    // Mắt nhìn theo chuột ở mọi chỗ trên trang, nhưng chỉ đứng dậy khi chuột ở trong vùng hero.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !visible) return;
      const inside = host.contains(event.target as Node);
      input.current.pointer = toScene(event);
      input.current.inside = inside;
      if (inside) input.current.moved = true;
      wake();
    };
    const onLeave = () => {
      input.current.inside = false;
      wake();
    };
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? true;
            if (visible) wake();
          })
        : null;
    observer?.observe(host);
    window.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      wakeRef.current = () => {};
    };
  }, [enabled, hostRef]);

  /** Chạm vào thám tử trên máy cảm ứng (không có chuột) thì chạy cảnh. */
  const onDetectivePointerDown = useCallback((event: ReactPointerEvent) => {
    if (event.pointerType === 'mouse') return;
    input.current.tap = true;
    wakeRef.current();
  }, []);

  return { state, onDetectivePointerDown };
}
