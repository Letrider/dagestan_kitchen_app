import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

export const CookModeLoading = () => (
  <div className={s.loading}>{i18n.authLoading}</div>
);
