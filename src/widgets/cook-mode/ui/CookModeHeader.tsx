import { i18n } from '../../../shared/i18n/i18n';
import { IconButton } from '../../../shared/ui/IconButton';
import { CloseIcon } from '../../../shared/ui/icons';
import s from './CookModeContent.module.scss';

type CookModeHeaderProps = {
  dishName: string;
  onClose: () => void;
};

export const CookModeHeader = ({ dishName, onClose }: CookModeHeaderProps) => (
  <header className={s.header}>
    <IconButton
      size="sm"
      label={i18n.actionClose}
      icon={<CloseIcon size={16} />}
      onClick={onClose}
    />
    <div>
      <span>{i18n.cookModeTitle}</span>
      <h1>{dishName}</h1>
    </div>
  </header>
);
