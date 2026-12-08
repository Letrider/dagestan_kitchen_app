import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SHOPPING_LIST_KEY } from '../shared/constants/storage-keys';
import { I18N_setLanguage } from '../shared/i18n/i18n';
import { Languages } from '../shared/types';
import { ShoppingList } from './ShoppingList';

vi.mock('@ionic/react', () => ({
  IonPage: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  IonContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  IonIcon: () => null,
  IonAlert: () => null,
  useIonRouter: () => ({ push: vi.fn() }),
}));

vi.mock('../components/main', () => ({ Header: () => null }));

describe('ShoppingList', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      clear: () => values.clear(),
    });
    I18N_setLanguage(Languages.ru);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('adds, edits, checks and removes items while preserving recipe items', () => {
    localStorage.setItem(
      SHOPPING_LIST_KEY,
      JSON.stringify([{ id: 'recipe-1', text: 'Хинкал — Мука', checked: false }]),
    );
    render(<ShoppingList />);

    fireEvent.change(screen.getByLabelText('Новый товар'), {
      target: { value: ' Молоко ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
    fireEvent.click(screen.getByRole('button', { name: 'Изменить: Молоко' }));
    fireEvent.change(screen.getByLabelText('Название товара'), {
      target: { value: 'Кефир' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Кефир' }));

    const saved = JSON.parse(localStorage.getItem(SHOPPING_LIST_KEY) ?? '[]');
    expect(saved).toEqual([
      { id: 'recipe-1', text: 'Хинкал — Мука', checked: false },
      expect.objectContaining({ text: 'Кефир', checked: true }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Удалить: Кефир' }));
    expect(JSON.parse(localStorage.getItem(SHOPPING_LIST_KEY) ?? '[]')).toEqual([
      { id: 'recipe-1', text: 'Хинкал — Мука', checked: false },
    ]);
  });

  it('shows an error instead of adding a blank item', () => {
    render(<ShoppingList />);
    fireEvent.change(screen.getByLabelText('Новый товар'), {
      target: { value: '   ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
    expect(screen.getByRole('alert').textContent).toBe('Введите название товара.');
    expect(localStorage.getItem(SHOPPING_LIST_KEY)).toBeNull();
  });
});
