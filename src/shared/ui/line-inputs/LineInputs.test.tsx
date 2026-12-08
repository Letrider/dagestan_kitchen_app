import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { I18N_setLanguage } from '../../i18n/i18n';
import { Languages } from '../../types';
import { LineInputs } from './LineInputs';

const Example = ({ disabled = false }: { disabled?: boolean }) => {
  const [value, setValue] = useState('First\nSecond');
  return (
    <>
      <LineInputs
        label="Description"
        value={value}
        onChange={setValue}
        disabled={disabled}
      />
      <output data-testid="value">{value}</output>
    </>
  );
};

describe('LineInputs', () => {
  beforeEach(() => I18N_setLanguage(Languages.ru));
  afterEach(cleanup);

  it('edits existing lines and adds and removes lines without losing their order', () => {
    render(<Example />);
    fireEvent.change(screen.getByLabelText('Description 2'), {
      target: { value: 'Edited' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Добавить строку: Description' }),
    );
    fireEvent.change(screen.getByLabelText('Description 3'), {
      target: { value: 'Third' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Удалить: Description 1' }),
    );
    expect(screen.getByTestId('value').textContent).toBe('Edited\nThird');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('prevents editing locked values', () => {
    render(<Example disabled />);
    expect(
      screen.getByLabelText('Description 1').hasAttribute('disabled'),
    ).toBe(true);
    expect(
      screen
        .getByRole('button', { name: 'Добавить строку: Description' })
        .hasAttribute('disabled'),
    ).toBe(true);
    expect(
      screen
        .getByRole('button', { name: 'Удалить: Description 1' })
        .hasAttribute('disabled'),
    ).toBe(true);
  });
});
