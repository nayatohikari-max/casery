// @vitest-environment jsdom
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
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
  it('là màn hình game: không có thanh menu trên cùng, mọi mục nằm trong menu chính', () => {
    renderAt('/');
    expect(screen.queryByRole('navigation', { name: 'Menu CASERY' })).toBeNull();
    const main = screen.getByRole('main');
    expect(
      within(main)
        .getAllByRole('heading', { level: 1 })
        .map((heading) => heading.textContent),
    ).toEqual(['Nền tảng game trinh thám hay nhì vũ trụ']);
    const menu = within(main).getByRole('navigation', { name: 'Menu chính' });
    expect(
      within(menu)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Bắt đầu phá án', '/menu'],
      ['Sự kiện', '/events'],
    ]);
    expect(
      within(menu)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Chọn vụ án', 'Hướng dẫn', 'Tài khoản', 'Cài đặt', 'Giới thiệu']);
    expect(main.querySelector('video, form, details')).toBeNull();
  });

  it('mở Hồ sơ vụ án ngay trong màn hình, Esc để quay lại, rồi vào trang vụ án', async () => {
    const user = userEvent.setup();
    const { container } = renderAt('/');
    const cases = screen.getByRole('button', { name: 'Chọn vụ án' });
    await user.click(cases);
    expect(cases.getAttribute('aria-expanded')).toBe('true');
    const sheet = screen.getByRole('region', { name: 'Chọn vụ án' });
    expect(
      within(sheet).getByRole('heading', { level: 3, name: 'Is My Girlfriend a Spy?' }),
    ).toBeTruthy();
    const picture = sheet.querySelector('picture')!;
    expect(picture.querySelector('source[type="image/webp"]')?.getAttribute('srcset')).toMatch(
      /\.webp \d+w, .+\.webp \d+w/,
    );
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Chọn vụ án' })).toBeNull();
    expect(document.activeElement).toBe(cases);
    await user.click(cases);
    await user.click(screen.getByRole('link', { name: 'Xem vụ án' }));
    expect(container.querySelector('video')?.controls).toBe(true);
  });

  it('Hướng dẫn gồm cách chơi và tính năng', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Hướng dẫn' }));
    const sheet = screen.getByRole('region', { name: 'Hướng dẫn' });
    expect(
      within(sheet)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Cách chơi', 'Tính năng']);
    expect(within(sheet).getByText(/chỉ riêng mình thấy/)).toBeTruthy();
  });

  it('Giới thiệu có mạng xã hội và ẩn liên kết chưa có địa chỉ', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Giới thiệu' }));
    const sheet = screen.getByRole('region', { name: 'Giới thiệu' });
    expect(within(sheet).getByRole('link', { name: 'Về chúng mình' }).getAttribute('href')).toBe(
      '/about',
    );
    const facebook = within(sheet).getByRole('link', { name: /Facebook/ });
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
        within(sheet)
          .getByRole('link', { name: new RegExp(name) })
          .getAttribute('href'),
      ).toBe(href);
    // Chính sách dữ liệu chưa có link nên chưa hiện.
    expect(within(sheet).queryByRole('link', { name: /Chính sách dữ liệu/ })).toBeNull();
    expect(within(sheet).getByText('CASERY · Dự án sinh viên UEH')).toBeTruthy();
  });

  it('Cài đặt đổi được ngôn ngữ và xem lại đoạn mở đầu', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Cài đặt' }));
    await user.click(screen.getByRole('button', { name: 'Xem lại đoạn mở đầu' }));
    const intro = screen.getByRole('dialog', { name: 'Đoạn mở đầu' });
    expect(within(intro).getByText(/chưa bao giờ hết bí ẩn/, { selector: '[aria-live]' })).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
    expect(localStorage.getItem('casery.locale')).toBe('en');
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
  it('gộp Sắp ra mắt và Sự kiện dưới nút Vụ án', async () => {
    const user = userEvent.setup();
    renderAt('/faq');
    const nav = screen.getByRole('navigation', { name: 'Menu CASERY' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Về chúng mình', 'FAQ', 'Đăng nhập', 'Đăng ký']);
    const cases = within(nav).getByRole('button', { name: 'Vụ án' });
    await user.click(cases);
    expect(within(nav).getByRole('link', { name: 'Sắp ra mắt' })).toBeTruthy();
    expect(within(nav).getByRole('link', { name: 'Sự kiện' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(cases);
    expect(within(nav).queryByRole('link', { name: 'Sự kiện' })).toBeNull();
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
