import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from '../i18n';
import { attemptsLeft, countdown } from './progress';
import {
  BoardScene,
  ClockScene,
  ClueScene,
  FileScene,
  HeroScene,
  TalkScene,
  VoteScene,
} from './scenes';
import { useReducedMotion, useScrollScenes } from './useScrollScenes';
import './landing.css';

/** Mốc mất lượt kết luận sai trong cảnh đồng hồ. */
const ATTEMPT_MARKS = [0.6, 0.72, 0.84];
/** Thời gian chuyển sang menu sau khi cuộn hết trang (ms). */
const LEAVE_MS = 900;

/**
 * Màn chào cuộn trang. Cuộn hết trang thì tự sang menu; nút "Bỏ
 * qua" luôn hiện. Bật "giảm chuyển động" thì các cảnh hiện tĩnh, sang menu bằng nút.
 */
export function Landing() {
  const t = useTranslation();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const attempts = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [leaving, setLeaving] = useState(false);

  const finish = useCallback(() => {
    navigate('/menu', { replace: true });
  }, [navigate]);
  const onEnd = useCallback(() => setLeaving(true), []);
  const onProgress = useCallback((scene: string, p: number) => {
    if (scene !== 'clock') return;
    if (digits.current) digits.current.textContent = countdown(p, 45 * 60);
    if (attempts.current) attempts.current.dataset.left = String(attemptsLeft(p, ATTEMPT_MARKS));
  }, []);
  useScrollScenes(root, { reduced, onEnd, onProgress });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(finish, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving, finish]);

  return (
    <div
      ref={root}
      className={`landing${reduced ? ' landing--static' : ''}${leaving ? ' landing--leaving' : ''}`}
    >
      <header className="landing__bar">
        <button
          type="button"
          className="landing__skip"
          aria-label={t('skipLabel')}
          onClick={finish}
        >
          {t('skip')}
        </button>
      </header>
      <div className="landing__progress" aria-hidden="true" />
      <main>
        <HeroScene />
        <FileScene />
        <ClueScene />
        <BoardScene />
        <TalkScene />
        <ClockScene digitsRef={digits} attemptsRef={attempts} />
        <VoteScene onEnter={finish} leaving={leaving} />
      </main>
    </div>
  );
}
