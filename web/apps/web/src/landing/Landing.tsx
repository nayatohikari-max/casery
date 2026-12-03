import { useCallback, useEffect, useState } from 'react';
import { Hero } from './Hero';
import { Intro } from './Intro';
import { Splash } from './Splash';
import { usePrefersReducedMotion } from './useReducedMotion';
import './landing.css';

const INTRO_SEEN = 'casery.intro';
const SPLASH_SEEN = 'casery.splash';

type Stage = 'intro' | 'logo' | 'menu';

function flag(store: () => Storage, key: string, value?: '1') {
  try {
    if (value) store().setItem(key, value);
    return store().getItem(key) === '1';
  } catch {
    return false;
  }
}

/**
 * Trang chủ chạy như một game: lần đầu vào xem đoạn mở đầu (mỗi máy một lần),
 * rồi màn logo (mỗi phiên một lần), rồi màn menu. Bật giảm chuyển động thì
 * vào thẳng menu; vẫn xem lại được đoạn mở đầu trong Cài đặt.
 */
export function Landing() {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<Stage>(() =>
    !flag(() => localStorage, INTRO_SEEN)
      ? 'intro'
      : !flag(() => sessionStorage, SPLASH_SEEN)
        ? 'logo'
        : 'menu',
  );
  const [replay, setReplay] = useState(false);
  const [played, setPlayed] = useState(false);
  const overlay = replay ? 'intro' : reduced ? 'menu' : stage;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.page = 'landing';
    return () => {
      delete root.dataset.page;
    };
  }, []);

  // Đang chiếu đoạn mở đầu hoặc màn logo thì khóa cuộn trang phía sau.
  useEffect(() => {
    if (overlay === 'menu') return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = '';
    };
  }, [overlay]);

  const introDone = useCallback(() => {
    flag(() => localStorage, INTRO_SEEN, '1');
    setPlayed(true);
    if (replay) setReplay(false);
    else setStage(flag(() => sessionStorage, SPLASH_SEEN) ? 'menu' : 'logo');
  }, [replay]);

  const splashDone = useCallback(() => {
    flag(() => sessionStorage, SPLASH_SEEN, '1');
    setPlayed(true);
    setStage('menu');
  }, []);

  return (
    <>
      {overlay === 'intro' && <Intro onDone={introDone} />}
      {overlay === 'logo' && <Splash onDone={splashDone} />}
      <main className="lp" inert={overlay !== 'menu'}>
        <Hero onReplayIntro={() => setReplay(true)} focusMenu={played && overlay === 'menu'} />
      </main>
    </>
  );
}
