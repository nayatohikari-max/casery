// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { Faq } from './Faq';

vi.hoisted(() => vi.stubEnv('VITE_SUPPORT_ENDPOINT', '/support-mock'));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('giữ dữ liệu khi lỗi và chỉ xác nhận yêu cầu sau phản hồi được tiếp nhận', async () => {
  const user = userEvent.setup();
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ accepted: false }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ accepted: true }) });
  vi.stubGlobal('fetch', fetchMock);
  render(
    <MemoryRouter>
      <Faq />
    </MemoryRouter>,
  );

  await user.click(screen.getByRole('button', { name: 'Liên hệ tụi mình' }));
  expect(screen.getByRole('heading', { name: 'Yêu cầu hỗ trợ' })).toBe(document.activeElement);
  await user.selectOptions(screen.getByLabelText('Loại vấn đề'), 'tech');
  await user.type(screen.getByLabelText('Email liên hệ'), 'demo@example.test');
  await user.type(screen.getByLabelText('Tiêu đề'), 'Lỗi thử');
  await user.type(screen.getByLabelText('Nội dung'), 'Tôi không mở được trailer.');
  await user.click(screen.getByRole('button', { name: 'Gửi yêu cầu' }));

  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('status')).toBeNull();
  expect((screen.getByLabelText('Email liên hệ') as HTMLInputElement).value).toBe(
    'demo@example.test',
  );

  await user.click(screen.getByRole('button', { name: 'Gửi yêu cầu' }));
  expect(await screen.findByRole('status')).toHaveProperty(
    'textContent',
    'Hệ thống hỗ trợ đã nhận yêu cầu của bạn.',
  );
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/support-mock',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        issue: 'tech',
        email: 'demo@example.test',
        account: '',
        subject: 'Lỗi thử',
        message: 'Tôi không mở được trailer.',
      }),
    }),
  );
  await waitFor(() =>
    expect((screen.getByLabelText('Email liên hệ') as HTMLInputElement).value).toBe(''),
  );
});
