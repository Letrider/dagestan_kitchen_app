import { useEffect, useState } from 'react';
import { buildAuthHeaders, getStoredAccessToken } from './api/auth-token';
import { buildApiUrl } from './api/api-url';

export function useRecipeImagePreview(imageUrl?: string | null) {
  const [preview, setPreview] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setPreview('');
    setFailed(false);
    if (!imageUrl) return;
    if (!imageUrl.startsWith('/uploads/')) {
      setPreview(
        /^https?:\/\//.test(imageUrl) || imageUrl.startsWith('data:')
          ? imageUrl
          : buildApiUrl(imageUrl),
      );
      return;
    }

    const controller = new AbortController();
    let objectUrl = '';
    let active = true;
    const load = async () => {
      try {
        const token = getStoredAccessToken();
        if (!token) throw new Error('Missing access token');
        const params = new URLSearchParams({ url: imageUrl });
        const response = await fetch(
          buildApiUrl(`/api/authors/uploads/preview?${params}`),
          {
            headers: buildAuthHeaders(token),
            signal: controller.signal,
          },
        );
        if (!response.ok)
          throw new Error(`Image request failed: ${response.status}`);
        const image = await response.blob();
        if (active) {
          objectUrl = URL.createObjectURL(image);
          setPreview(objectUrl);
        }
      } catch {
        if (active) setFailed(true);
      }
    };
    void load();
    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageUrl]);

  return { preview, failed };
}
