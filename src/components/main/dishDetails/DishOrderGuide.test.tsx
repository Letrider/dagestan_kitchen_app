import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDishById } from '@/entities/dish/api';
import { productsByLang } from '@/entities/dish/model/products';
import { I18N_setLanguage } from '@/shared/i18n/i18n';
import { Languages } from '@/shared/types';
import { DishOrderGuide } from './DishOrderGuide';

vi.mock('@/entities/dish/api', () => ({ fetchDishById: vi.fn() }));

const russianVoice: SpeechSynthesisVoice = {
  default: false,
  lang: 'ru-RU',
  localService: true,
  name: 'Russian',
  voiceURI: 'ru',
};

class TestUtterance {
  text: string;
  lang = '';
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe('DishOrderGuide speech', () => {
  const speak = vi.fn<(utterance: SpeechSynthesisUtterance) => void>();
  const cancel = vi.fn();
  const getVoices = vi.fn<() => SpeechSynthesisVoice[]>();

  beforeEach(() => {
    vi.clearAllMocks();
    I18N_setLanguage(Languages.en);
    getVoices.mockReturnValue([russianVoice]);
    vi.stubGlobal('SpeechSynthesisUtterance', TestUtterance);
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel,
      getVoices,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('speaks the Russian dish name even when the interface is in English', () => {
    const dish = productsByLang.en.find((item) => item.id === 'kebab');
    if (!dish) throw new Error('Missing kebab fixture');

    render(<DishOrderGuide dish={dish} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play phrase' }));

    const utterance = speak.mock.calls[0]?.[0];
    expect(utterance?.text).toBe('Здравствуйте, можно шашлык?');
    expect(utterance?.lang).toBe('ru-RU');
    expect(utterance?.voice).toBe(russianVoice);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('loads the Russian name for dishes absent from the bundled catalog', async () => {
    const dish = productsByLang.en.find((item) => item.id === 'kebab');
    if (!dish) throw new Error('Missing kebab fixture');
    vi.mocked(fetchDishById).mockResolvedValue({ ...dish, id: 'custom', name: 'Чуду' });

    render(<DishOrderGuide dish={{ ...dish, id: 'custom', name: 'Custom dish' }} />);

    await waitFor(() => expect(screen.getByText('Здравствуйте, можно чуду?')).toBeTruthy());
    expect(fetchDishById).toHaveBeenCalledWith('custom', 'ru');
    fireEvent.click(screen.getByRole('button', { name: 'Play phrase' }));
    expect(speak.mock.calls[0]?.[0].text).toBe('Здравствуйте, можно чуду?');
  });

  it('reports an unavailable Russian voice instead of playing another language', () => {
    getVoices.mockReturnValue([]);
    const dish = productsByLang.en.find((item) => item.id === 'kebab');
    if (!dish) throw new Error('Missing kebab fixture');

    render(<DishOrderGuide dish={dish} />);
    expect(screen.getByText('Speech playback is unavailable on this device.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play phrase' }).hasAttribute('disabled')).toBe(true);
    expect(speak).not.toHaveBeenCalled();
  });

  it('reports playback failures', () => {
    const dish = productsByLang.en.find((item) => item.id === 'kebab');
    if (!dish) throw new Error('Missing kebab fixture');
    speak.mockImplementationOnce(() => {
      throw new Error('Playback failed');
    });
    render(<DishOrderGuide dish={dish} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play phrase' }));

    expect(screen.getByRole('alert').textContent).toBe(
      'Could not play the phrase. Please try again.',
    );
  });

  it('stops playback when the phrase changes or the guide unmounts', () => {
    const dish = productsByLang.en.find((item) => item.id === 'kebab');
    if (!dish) throw new Error('Missing kebab fixture');

    const guide = render(<DishOrderGuide dish={dish} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play phrase' }));
    guide.rerender(<DishOrderGuide dish={{ ...dish, orderPhraseRu: 'Другая фраза' }} />);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Play phrase' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Play phrase' }));
    guide.unmount();
    expect(cancel).toHaveBeenCalledTimes(2);
  });
});
