/** Hàm thuần cho màn chào cuộn trang: tiến độ từng cảnh, đoạn con, đồng hồ đếm ngược. */

export const clamp01 = (x: number): number =>
  Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;

/**
 * Tiến độ của một cảnh ghim (0 khi mép trên cảnh chạm mép trên màn hình, 1 khi cuộn hết phần
 * cao dư của cảnh). top: vị trí mép trên so với màn hình; height: chiều cao cảnh; vh: chiều cao
 * màn hình.
 */
export function sceneProgress(top: number, height: number, vh: number): number {
  const total = height - vh;
  if (total <= 0) return top <= 0 ? 1 : 0;
  return clamp01(-top / total);
}

/** Tiến độ cả trang (0 ở đầu, 1 khi cuộn tới cuối). */
export function pageProgress(scrollY: number, scrollHeight: number, vh: number): number {
  const total = scrollHeight - vh;
  return total <= 0 ? 1 : clamp01(scrollY / total);
}

/** Đoạn con [start, end] của tiến độ, quy về 0..1. */
export function segment(p: number, start: number, end: number): number {
  return end <= start ? (p >= end ? 1 : 0) : clamp01((p - start) / (end - start));
}

/** Đồng hồ đếm ngược "mm:ss" theo tiến độ (tổng totalSec giây). */
export function countdown(p: number, totalSec: number): string {
  const left = Math.round((1 - clamp01(p)) * totalSec);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

/** Số lượt sai còn lại theo tiến độ cảnh đồng hồ (mất dần ở các mốc). */
export function attemptsLeft(p: number, marks: number[]): number {
  return marks.length - marks.filter((m) => p >= m).length;
}

/** Ngưỡng coi như đã cuộn hết trang. */
export const END_THRESHOLD = 0.995;
