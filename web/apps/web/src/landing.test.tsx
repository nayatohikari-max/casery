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

describe('trang chủ', () => {
  it('có một H1 mới, mô tả CASERY và nút Đăng ký chơi thử dẫn tới form', async () => {
    const user = userEvent.setup();
    renderAt('/');
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]!.textContent).toBe('Nền tảng game trinh thám hay nhì vũ trụ');
    expect(screen.getByText(/Game phá án 3D chơi cùng bạn bè ngay trên trình duyệt/)).toBeTruthy();
    const hero = h1s[0]!.closest('section')!;
    await user.click(within(hero).getByRole('link', { name: 'Đăng ký chơi thử' }));
    expect(screen.getByRole('textbox', { name: 'Email nhận lịch' })).toBeTruthy();
  });

  it('đủ các phần chính, không còn chữ cũ và không có nút Xem giá', () => {
    renderAt('/');
    for (const name of [
      'Phá án cùng nhau. Ngay trên trình duyệt.',
      'Is My Girlfriend a Spy?',
      'Hàng Châu',
      'Chia. Nối. Ký.',
      'Cần gì để chơi',
      'Câu hỏi thường gặp',
      'Hồ sơ đầu tiên đang chờ',
    ])
      expect(screen.getByRole('heading', { name, level: 2 })).toBeTruthy();
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/hàng nhì vũ trụ|giữ chỗ/i);
    expect(text).not.toMatch(/—/);
    expect(screen.queryByRole('button', { name: 'Xem giá' })).toBeNull();
    // Chưa có ảnh trong game nào khác chapter1, nên phần 5.8 bị ẩn.
    expect(screen.queryByRole('heading', { name: 'Bên trong vụ án' })).toBeNull();
  });

  it('trailer chưa tải khi chưa bấm xem', () => {
    renderAt('/');
    const video = document.querySelector('#trailer video')!;
    expect(video.getAttribute('preload')).toBe('none');
  });

  it('ảnh có bản WebP và bản dự phòng, ảnh dưới màn hình đầu tải lười', () => {
    renderAt('/');
    const pictures = document.querySelectorAll('main picture');
    expect(pictures.length).toBeGreaterThanOrEqual(2);
    pictures.forEach((picture) => {
      expect(picture.querySelector('source[type="image/webp"]')?.getAttribute('srcset')).toMatch(
        /\.webp \d+w, .+\.webp \d+w/,
      );
      const img = picture.querySelector('img')!;
      expect(img.getAttribute('src')).toMatch(/\.(jpg|png)$/);
      expect(img.getAttribute('loading')).toBe('lazy');
    });
  });

  it('footer có liên kết mạng xã hội và ẩn liên kết chưa có địa chỉ', () => {
    renderAt('/');
    const footer = screen.getByRole('contentinfo');
    const facebook = within(footer).getByRole('link', { name: /Facebook/ });
    expect(facebook.getAttribute('href')).toBe(
      'https://www.facebook.com/profile.php?id=61596795279713',
    );
    expect(facebook.getAttribute('target')).toBe('_blank');
    for (const [name, href] of [
      ['Instagram', 'https://www.instagram.com/casery.gg/'],
      ['Threads', 'https://www.threads.com/@casery.gg'],
      ['TikTok', 'https://www.tiktok.com/@casery.studio'],
    ] as const)
      expect(
        within(footer)
          .getByRole('link', { name: new RegExp(name) })
          .getAttribute('href'),
      ).toBe(href);
    // Chính sách dữ liệu chưa có link nên chưa hiện.
    expect(within(footer).queryByRole('link', { name: /Chính sách dữ liệu/ })).toBeNull();
    expect(within(footer).getByText('CASERY · Dự án sinh viên UEH')).toBeTruthy();
  });
});

describe('cảnh hero', () => {
  it('phòng SVG cùng thám tử 3D; giảm chuyển động thì chỉ hiện ảnh tĩnh', () => {
    renderAt('/');
    const scene = document.querySelector('.lp-hero .hero-scene')!;
    expect(scene.querySelectorAll('svg').length).toBe(2);
    expect(scene.getAttribute('aria-hidden')).toBe('true');
    expect(scene.closest('.lp-hero__frame')!.getAttribute('aria-hidden')).toBe('true');
    const still = scene.querySelector('.hero-3d__still')!;
    expect(still.getAttribute('alt')).toBe('');
    expect(still.getAttribute('src')).toMatch(/assets\/landing\/detective-3d\.png$/);
    // Môi trường test coi như giảm chuyển động: không tải three.js.
    expect(scene.querySelector('.hero-3d')!.classList.contains('is-live')).toBe(false);
  });
});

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
