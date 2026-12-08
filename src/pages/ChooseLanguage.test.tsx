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
import { ChooseLanguage } from './ChooseLanguage';

const navigation = vi.hoisted(() => ({
  routeInfo: { pushedByRoute: undefined as string | undefined },
  canGoBack: vi.fn(),
  goBack: vi.fn(),
  reset: vi.fn(),
  saveLanguage: vi.fn(),
}));

vi.mock('@ionic/react', () => ({
  IonPage: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useIonRouter: () => navigation,
}));
vi.mock('../shared/hooks/use-app-navigation', () => ({
  useAppNavigation: () => ({ reset: navigation.reset }),
}));
vi.mock('../shared/i18n/language', () => ({
  changeLanguageInStorage: navigation.saveLanguage,
}));
vi.mock('../components/icons/LogoIcon/LogoIcon', () => ({
  LogoIcon: () => null,
}));

describe('ChooseLanguage navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    I18N_setLanguage(Languages.ru);
    navigation.routeInfo.pushedByRoute = undefined;
    navigation.canGoBack.mockReturnValue(true);
    navigation.saveLanguage.mockResolvedValue(undefined);
  });

  afterEach(cleanup);

  it('returns to the existing home page after saving from its menu', async () => {
    navigation.routeInfo.pushedByRoute = '/home';
    render(<ChooseLanguage />);
    fireEvent.click(screen.getByRole('button', { name: 'Английский' }));
    fireEvent.click(screen.getByRole('button', { name: 'Choose' }));

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledOnce());
    expect(navigation.saveLanguage).toHaveBeenCalledWith(Languages.en);
    expect(navigation.reset).not.toHaveBeenCalled();
  });

  it('opens home after saving when entered from another page', async () => {
    navigation.routeInfo.pushedByRoute = '/shopping-list';
    render(<ChooseLanguage />);
    fireEvent.click(screen.getByRole('button', { name: 'Выбрать' }));

    await waitFor(() => expect(navigation.reset).toHaveBeenCalledWith('/home'));
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  it('opens home when there is no previous page', async () => {
    navigation.canGoBack.mockReturnValue(false);
    render(<ChooseLanguage />);
    fireEvent.click(screen.getByRole('button', { name: 'Выбрать' }));

    await waitFor(() => expect(navigation.reset).toHaveBeenCalledWith('/home'));
    expect(navigation.goBack).not.toHaveBeenCalled();
  });
});
