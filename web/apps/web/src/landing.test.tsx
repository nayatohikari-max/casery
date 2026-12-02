// @vitest-environment jsdom
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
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

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : [path];
  });

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

describe('thanh menu', () => {
  it('có Vụ án, Sự kiện, Đăng nhập, Đăng ký và không còn Thi đấu', () => {
    renderAt('/');
    const nav = screen.getAllByRole('navigation', { name: 'Menu CASERY' })[0]!;
    const names = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(names).toEqual(['Vụ án', 'Sự kiện', 'Đăng nhập', 'Đăng ký']);
    expect(screen.queryByRole('link', { name: 'Thi đấu' })).toBeNull();
  });

  it('luôn có nút Đăng ký chơi thử dẫn tới form', async () => {
    const user = userEvent.setup();
    renderAt('/events');
    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('link', { name: 'Đăng ký chơi thử' }));
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
  });

  it('vẫn giữ route trang Thi đấu', () => {
    renderAt('/competition');
    expect(screen.getByRole('heading', { name: 'Thi đấu', level: 1 })).toBeTruthy();
  });
});

describe('trang Game', () => {
  it('mở form chơi thử và không hiện nút Xem giá', async () => {
    const user = userEvent.setup();
    renderAt('/menu');
    expect(screen.queryByRole('button', { name: 'Xem giá' })).toBeNull();
    await user.click(
      within(screen.getByRole('main')).getByRole('link', { name: 'Đăng ký chơi thử' }),
    );
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Đăng ký chơi thử' })).toBeTruthy();
  });
});

describe('chữ giao diện', () => {
  it('vi và en có cùng khóa và không có dấu gạch ngang dài', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi_).sort());
    for (const text of [...Object.values(vi_), ...Object.values(en)]) expect(text).not.toMatch(/—/);
  });

  it('không còn chữ "Giữ chỗ" trong mã nguồn', () => {
    const self = 'landing.test.tsx';
    for (const file of sourceFiles(import.meta.dirname)) {
      if (file.endsWith(self)) continue;
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/giữ chỗ|reserve a playtest/i);
    }
  });
});
