import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRecipeImagePreview } from './use-recipe-image-preview';

vi.mock('./api/auth-token', () => ({
  getStoredAccessToken: () => 'test-token',
  buildAuthHeaders: (token: string) => ({ Authorization: `Bearer ${token}` }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useRecipeImagePreview', () => {
  it('fetches a private image with authorization and releases its object URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['image']),
    });
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('URL', {
      createObjectURL: () => 'blob:preview',
      revokeObjectURL,
    });
    const image = renderHook(() =>
      useRecipeImagePreview('/uploads/authors/test.png'),
    );
    await waitFor(() =>
      expect(image.result.current.preview).toBe('blob:preview'),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/authors/uploads/preview?url='),
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-token' },
      }),
    );
    image.unmount();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('reports an authorization or storage failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 404 }),
    );
    const image = renderHook(() =>
      useRecipeImagePreview('/uploads/authors/test.png'),
    );
    await waitFor(() => expect(image.result.current.failed).toBe(true));
    expect(image.result.current.preview).toBe('');
  });
});
