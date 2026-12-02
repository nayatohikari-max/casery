// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import en from './i18n/en.json';
import vi_ from './i18n/vi.json';
import {
  attemptsLeft,
  clamp01,
  countdown,
  pageProgress,
  sceneProgress,
  segment,
} from './landing/progress';

/** Giả lập "giảm chuyển động" của hệ điều hành. */
function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduced && query.includes('reduce'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  mockReducedMotion(true);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('tiến độ cuộn (hàm thuần)', () => {
  it('cảnh ghim: 0 khi mép trên chạm màn hình, 1 khi cuộn hết phần cao dư', () => {
    expect(sceneProgress(0, 3000, 1000)).toBe(0);
    expect(sceneProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(sceneProgress(-5000, 3000, 1000)).toBe(1);
    expect(sceneProgress(400, 3000, 1000)).toBe(0);
    // Cảnh không cao hơn màn hình: chỉ có hai trạng thái.
    expect(sceneProgress(10, 800, 1000)).toBe(0);
    expect(sceneProgress(-10, 800, 1000)).toBe(1);
  });

  it('cả trang, đoạn con, giới hạn 0..1', () => {
    expect(pageProgress(0, 5000, 1000)).toBe(0);
    expect(pageProgress(4000, 5000, 1000)).toBe(1);
    expect(pageProgress(0, 900, 1000)).toBe(1);
    expect(segment(0.5, 0.25, 0.75)).toBe(0.5);
    expect(segment(0.1, 0.25, 0.75)).toBe(0);
    expect(segment(0.5, 0.5, 0.5)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clamp01(2)).toBe(1);
  });

  it('đồng hồ đếm ngược 45 phút và lượt sai mất dần theo mốc', () => {
    expect(countdown(0, 2700)).toBe('45:00');
    expect(countdown(0.5, 2700)).toBe('22:30');
    expect(countdown(1, 2700)).toBe('00:00');
    expect([0.5, 0.6, 0.75, 0.9].map((p) => attemptsLeft(p, [0.6, 0.72, 0.84]))).toEqual([
      3, 2, 1, 0,
    ]);
  });
});

describe('trang chủ có màn chào cuộn', () => {
  it('màn chào: "Bỏ qua" sang menu', async () => {
    const user = userEvent.setup();
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'CASERY', level: 1 })).toBeTruthy();
    expect(screen.getByText('Sự thật không nằm ở một người. Nó nằm giữa các bạn.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Bỏ qua giới thiệu, vào menu' }));
    expect(screen.getByRole('link', { name: 'Giữ chỗ playtest' })).toBeTruthy();
  });
});

describe('màn chào', () => {
  it('giảm chuyển động: cảnh hiện tĩnh, sang menu bằng nút "Vào game"', async () => {
    const user = userEvent.setup();
    const { container } = renderAt('/');
    expect(container.querySelector('.landing--static')).toBeTruthy();
    expect(container.querySelectorAll('[data-scene]')).toHaveLength(7);
    await user.click(screen.getByRole('button', { name: 'Vào game' }));
    expect(screen.getByRole('link', { name: 'Giữ chỗ playtest' })).toBeTruthy();
  });

  it('cuộn hết trang thì tự sang menu', () => {
    vi.useFakeTimers();
    mockReducedMotion(false);
    // jsdom không có bố cục: trang coi như đã ở cuối ngay khi mở.
    renderAt('/');
    expect(screen.getByRole('status').textContent).toBe('Đang mở menu...');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('link', { name: 'Giữ chỗ playtest' })).toBeTruthy();
  });

  it('menu: mở form playtest từ poster game', async () => {
    const user = userEvent.setup();
    renderAt('/menu');
    await user.click(screen.getByRole('link', { name: 'Giữ chỗ playtest' }));
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
  });
});

describe('chữ giao diện', () => {
  it('vi và en có cùng khóa; không có dấu gạch ngang dài', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi_).sort());
    for (const text of [...Object.values(vi_), ...Object.values(en)]) expect(text).not.toMatch(/—/);
  });
});
