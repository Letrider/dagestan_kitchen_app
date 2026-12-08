import { i18n } from '../../i18n/i18n';
import s from './LineInputs.module.scss';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export const LineInputs = ({
  label,
  value,
  onChange,
  disabled,
  placeholder,
}: Props) => {
  const lines = value.split('\n');

  return (
    <fieldset className={s.field}>
      <legend>{label}</legend>
      {lines.map((line, index) => (
        <div className={s.row} key={index}>
          <input
            aria-label={`${label} ${index + 1}`}
            value={line}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(event) => {
              const next = [...lines];
              next[index] = event.target.value;
              onChange(next.join('\n'));
            }}
          />
          {lines.length > 1 && (
            <button
              type="button"
              className={s.remove}
              aria-label={`${i18n.authorDraftRemove}: ${label} ${index + 1}`}
              disabled={disabled}
              onClick={() =>
                onChange(
                  lines
                    .filter((_, itemIndex) => itemIndex !== index)
                    .join('\n'),
                )
              }
            >
              {i18n.authorDraftRemove}
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className={s.add}
        aria-label={`${i18n.authorDraftAddLine}: ${label}`}
        disabled={disabled}
        onClick={() => onChange(`${value}\n`)}
      >
        {i18n.authorDraftAddLine}
      </button>
    </fieldset>
  );
};
