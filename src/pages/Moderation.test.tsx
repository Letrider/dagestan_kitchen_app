import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18N_setLanguage } from '../shared/i18n/i18n';
import { Languages } from '../shared/types';
import { Moderation } from './Moderation';
import { ModerationDetail } from './ModerationDetail';

const mocks = vi.hoisted(() => ({
  open: vi.fn(),
  back: vi.fn(),
  queue: vi.fn(),
  detail: vi.fn(),
  review: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  auth: {
    isLoading: false,
    isGuest: false,
    user: { canModerate: true },
  },
}));

vi.mock('@ionic/react', () => ({
  IonPage: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  IonContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useIonViewWillEnter: () => {},
}));
vi.mock('react-router', () => ({ useParams: () => ({ draftId: 'recipe-1' }) }));
vi.mock('../components/main', () => ({ Header: () => null }));
vi.mock('../shared/hooks/use-auth', () => ({
  useAuth: () => mocks.auth,
}));
vi.mock('../shared/hooks/use-app-navigation', () => ({
  useAppNavigation: () => ({ open: mocks.open, back: mocks.back }),
}));
vi.mock('../shared/hooks/api/authors', () => ({
  fetchModerationQueue: mocks.queue,
  fetchModerationDraft: mocks.detail,
  reviewModerationDraft: mocks.review,
}));
vi.mock('../shared/hooks/use-recipe-image-preview', () => ({
  useRecipeImagePreview: () => ({ preview: null, failed: false }),
}));
vi.mock('../shared/ui/notifications', () => ({
  useNotifications: () => ({ success: mocks.success, error: mocks.error }),
}));

const draft = {
  id: 'recipe-1',
  status: 'pending_review',
  name: 'Чуду',
  author: { displayName: 'Амина' },
  user: { name: 'Аккаунт' },
  submittedAt: '2026-12-06T12:00:00Z',
  updatedAt: '2026-12-06T12:00:00Z',
  ingredients: ['Мука'],
  steps: ['Замесить'],
  moderationEvents: [],
};

describe('moderation pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.isLoading = false;
    mocks.auth.isGuest = false;
    mocks.auth.user.canModerate = true;
    I18N_setLanguage(Languages.ru);
    mocks.queue.mockResolvedValue({
      items: [draft],
      total: 1,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    });
    mocks.detail.mockResolvedValue(draft);
    mocks.review.mockResolvedValue({ ...draft, status: 'approved' });
  });
  afterEach(cleanup);

  it('waits for the moderator session before loading or redirecting', async () => {
    mocks.auth.isLoading = true;
    mocks.auth.user.canModerate = false;
    const { rerender } = render(<Moderation />);
    expect(mocks.back).not.toHaveBeenCalled();
    expect(mocks.queue).not.toHaveBeenCalled();
    mocks.auth.isLoading = false;
    mocks.auth.user.canModerate = true;
    rerender(<Moderation />);
    expect(await screen.findByText('Чуду')).toBeTruthy();
  });

  it('searches with one input and opens the selected recipe on its own route', async () => {
    render(<Moderation />);
    expect(await screen.findByText('Чуду')).toBeTruthy();
    expect(screen.queryByText('Замесить')).toBeNull();
    fireEvent.change(screen.getByLabelText('Поиск'), {
      target: { value: 'чуду Амина 06.12.2026' },
    });
    await waitFor(() =>
      expect(mocks.queue).toHaveBeenLastCalledWith(
        expect.objectContaining({ query: 'чуду Амина 06.12.2026', page: 1 }),
      ),
    );
    fireEvent.click(await screen.findByRole('button', { name: /Чуду/ }));
    expect(mocks.open).toHaveBeenCalledWith('/moderation/recipe-1');
  });

  it('loads a recipe directly and returns to the queue after a decision', async () => {
    render(<ModerationDetail />);
    expect(await screen.findByText('Замесить')).toBeTruthy();
    expect(mocks.detail).toHaveBeenCalledWith('recipe-1');
    fireEvent.change(screen.getByLabelText('Комментарий модератора 1'), {
      target: { value: 'Всё готово' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Одобрить' }));
    await waitFor(() =>
      expect(mocks.review).toHaveBeenCalledWith('recipe-1', {
        action: 'approved',
        comment: 'Всё готово',
      }),
    );
    await waitFor(() => expect(mocks.back).toHaveBeenCalledWith('/moderation'));
    expect(mocks.success).toHaveBeenCalled();
  });

  it('does not navigate away or claim success when a review fails', async () => {
    mocks.review.mockRejectedValue(new Error('offline'));
    render(<ModerationDetail />);
    fireEvent.click(await screen.findByRole('button', { name: 'Отклонить' }));
    await screen.findByRole('alert');
    expect(mocks.back).not.toHaveBeenCalled();
    expect(mocks.success).not.toHaveBeenCalled();
  });
});
