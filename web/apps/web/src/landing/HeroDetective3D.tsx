import { useEffect, useRef, useState } from 'react';
import { landingAsset } from './data';
import type { DetectiveHandle } from './detective3d';
import { usePrefersReducedMotion } from './useReducedMotion';

type DetectiveModule = typeof import('./detective3d');

/**
 * Bản build nạp bundle chính bằng <script defer> (không phải module), nên không
 * dùng import('./detective3d') của Vite (cần import.meta). Thay vào đó nạp file
 * entry riêng assets/detective3d.js theo đường dẫn của trang.
 */
function loadDetective(): Promise<DetectiveModule> {
  const url = import.meta.env.DEV
    ? '/src/landing/detective3d.ts'
    : new URL('assets/detective3d.js', document.baseURI).href;
  return import(/* @vite-ignore */ url) as Promise<DetectiveModule>;
}

/**
 * Thám tử 3D đứng trong cảnh hero. Lúc đầu hiện ảnh tĩnh; khi trình duyệt có
 * WebGL và không bật giảm chuyển động thì tải three.js cùng model rồi thay bằng
 * canvas: tự đổi 6 biểu cảm, đầu nhìn theo con trỏ, bấm để đổi biểu cảm.
 */
export function HeroDetective3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<DetectiveHandle | null>(null);
  const reduced = usePrefersReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (reduced || !canvas) return;
    let cancelled = false;
    loadDetective()
      .then(({ mountDetective }) =>
        mountDetective(canvas, landingAsset('detective.glb'), () => {
          if (cancelled) return;
          setLive(true);
          // Màn loading chờ tín hiệu này để biết thám tử 3D đã sẵn sàng.
          window.dispatchEvent(new Event('casery:hero-ready'));
        }),
      )
      .then((handle) => {
        if (cancelled) handle.dispose();
        else handleRef.current = handle;
      })
      .catch(() => {
        // Không có WebGL hoặc tải lỗi: giữ ảnh tĩnh, báo màn loading khỏi chờ.
        window.dispatchEvent(new Event('casery:hero-ready'));
      });
    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
      setLive(false);
    };
  }, [reduced]);

  return (
    <div
      className={live ? 'hero-3d is-live' : 'hero-3d'}
      onPointerDown={() => handleRef.current?.next()}
    >
      <img className="hero-3d__still" src={landingAsset('detective-3d.png')} alt="" />
      <canvas ref={canvasRef} />
    </div>
  );
}
