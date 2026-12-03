import { useEffect, useRef } from 'react';
import { Footer } from './Footer';
import { Hero } from './Hero';
import { CaseFile, Features, Requirements, Steps } from './Sections';
import { Splash } from './Splash';
import './landing.css';

export function Landing() {
  const landing = useRef<HTMLElement>(null);
  // Trang chủ luôn dùng bảng màu tối kiểu game, kể cả thanh menu trên cùng.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.page = 'landing';
    return () => {
      delete root.dataset.page;
    };
  }, []);

  useEffect(() => {
    if (
      !landing.current ||
      !('IntersectionObserver' in window) ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('reveal-in');
          watcher.unobserve(entry.target);
        }
      },
      { threshold: 0 },
    );
    for (const node of landing.current.querySelectorAll('[data-reveal]')) watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  return (
    <>
      <Splash />
      <main className="lp" ref={landing}>
        <Hero />
        <CaseFile />
        <Steps />
        <Features />
        <Requirements />
      </main>
      <Footer />
    </>
  );
}
