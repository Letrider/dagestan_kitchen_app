import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Dish } from '../model/dish';
import { buildApiUrl } from '../../../shared/hooks/api/api-url';
import {
  fetchDishById,
  fetchDishes,
  fetchDishesByCategory,
} from './dish.repository';

vi.mock('../../../shared/hooks/api/api-url', () => ({
  buildApiUrl: (path: string) => `https://api.example.test${path}`,
}));

const dish = (overrides: Partial<Dish> = {}): Dish => ({
  id: 'avar_hinkal',
  name: 'Аварский хинкал',
  categories: ['traditional'],
  time: 60,
  img: '/images/food/hinkal-full.webp',
  imgClass: 'hinkal',
  steps: ['Приготовить'],
  ingredients: ['Мука'],
  rate: 5,
  persons: 4,
  size: 'Большая порция',
  ...overrides,
});

const jsonResponse = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

describe('dish repository offline cache', () => {
  const cacheDishes = (dishes: Dish[], language = 'ru') => {
    localStorage.setItem(
      `dagestan_dishes_v1_${language}`,
      JSON.stringify({
        updatedAt: new Date().toISOString(),
        dishes,
      }),
    );
  };

  beforeEach(() => {
    vi.restoreAllMocks();

    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
      clear: () => values.clear(),
    });
  });

  it('returns cached dishes when the network is unavailable', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('offline'));
    cacheDishes([dish()]);
    vi.stubGlobal('fetch', fetch);

    await expect(fetchDishes(undefined, 'ru')).resolves.toMatchObject([
      { id: 'avar_hinkal', name: 'Аварский хинкал' },
    ]);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('returns local dishes when the network and cache are unavailable', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('offline'));
    vi.stubGlobal('fetch', fetch);

    await expect(fetchDishes(undefined, 'ru')).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'hinkal', name: 'Хинкал' }),
        expect.objectContaining({ id: 'chepalgash' }),
      ]),
    );
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('applies filters and categories to cached dishes', async () => {
    cacheDishes([
      dish(),
      dish({
        id: 'chudu_with_pumpkin',
        name: 'Чуду с тыквой',
        categories: ['chudu'],
        time: 30,
      }),
    ]);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await expect(fetchDishes({ maxTime: 40 }, 'ru')).resolves.toMatchObject([
      { id: 'chudu_with_pumpkin' },
    ]);
    await expect(
      fetchDishesByCategory('chudu', undefined, 'ru'),
    ).resolves.toMatchObject([{ id: 'chudu_with_pumpkin' }]);
  });

  it('applies filters and categories to local dishes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await expect(fetchDishes({ vegetarianOnly: true }, 'ru')).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'chepalgash', isVegetarian: true }),
      ]),
    );
    await expect(
      fetchDishesByCategory('curze', undefined, 'ru'),
    ).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'kurze' })]),
    );
  });

  it('returns a cached dish by id when the network is unavailable', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError('offline'));
    cacheDishes([dish()]);
    vi.stubGlobal('fetch', fetch);

    await expect(fetchDishById('avar_hinkal', 'ru')).resolves.toMatchObject({
      id: 'avar_hinkal',
      persons: 4,
    });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('returns a local dish by id when the network and cache are unavailable', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('offline'));
    vi.stubGlobal('fetch', fetch);

    await expect(fetchDishById('kurze', 'ru')).resolves.toMatchObject({
      id: 'kurze',
      name: 'Курзе (дагестанские пельмени)',
    });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('prefers fresh server data over cached dishes', async () => {
    cacheDishes([dish({ name: 'Cached' })]);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(jsonResponse([dish({ name: 'Fresh' })])),
    );

    await expect(fetchDishes(undefined, 'ru')).resolves.toMatchObject([
      { id: 'avar_hinkal', name: 'Fresh' },
    ]);
  });

  it('requests the API with a timeout for dishes missing locally', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(dish({ id: 'remote_dish' })));
    vi.stubGlobal('fetch', fetch);

    await expect(fetchDishById('remote_dish', 'ru')).resolves.toMatchObject({
      id: 'remote_dish',
    });
    expect(fetch).toHaveBeenCalledWith(expect.any(String), {
      signal: expect.any(AbortSignal),
    });
  });

  it('resolves uploaded image variants against the API without changing bundled images', async () => {
    const base = '/uploads/authors/test';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        jsonResponse(
          dish({
            id: 'author_test',
            img: `${base}/768.webp`,
            media: { image: `${base}/768.webp`, arrows: [] },
            imageVariants: {
              small: `${base}/320.webp`,
              medium: `${base}/768.webp`,
              large: `${base}/1600.webp`,
            },
          }),
        ),
      ),
    );

    await expect(fetchDishById('author_test')).resolves.toMatchObject({
      img: buildApiUrl(`${base}/768.webp`),
      media: { image: buildApiUrl(`${base}/768.webp`) },
      imageVariants: {
        small: buildApiUrl(`${base}/320.webp`),
        medium: buildApiUrl(`${base}/768.webp`),
        large: buildApiUrl(`${base}/1600.webp`),
      },
    });
  });
});
