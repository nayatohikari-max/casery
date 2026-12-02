// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import en from './i18n/en.json';
import vi_ from './i18n/vi.json';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

describe('trang chủ', () => {
  it('hiện Vụ án 001 ngay sau màn chào', async () => {
    const user = userEvent.setup();
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'CASERY', level: 1 })).toBeTruthy();
    expect(screen.getByText('Nền tảng phá án hàng nhì vũ trụ')).toBeTruthy();
    expect(
      screen.getByText('Hãy gia nhập đường đua phá án để trở thành thám tử giỏi nhất vũ trụ.'),
    ).toBeTruthy();
    expect(screen.queryByText('Cuộn để mở hồ sơ')).toBeNull();
    expect(screen.queryByText('Một hồ sơ.')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Vào game' })).toBeNull();
    expect(screen.queryByText(/Sự thật không nằm ở một người/)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Is My Girlfriend a Spy?', level: 2 })).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Giữ chỗ playtest' }));
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
  });

  it('mở form playtest từ trang Game', async () => {
    const user = userEvent.setup();
    renderAt('/menu');
    await user.click(screen.getByRole('link', { name: 'Giữ chỗ playtest' }));
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
  });
});

describe('chữ giao diện', () => {
  it('vi và en có cùng khóa và không có dấu gạch ngang dài', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi_).sort());
    for (const text of [...Object.values(vi_), ...Object.values(en)]) expect(text).not.toMatch(/—/);
  });
});
