import { i18n } from '../../../shared/i18n/i18n';
import { formatRecipeTimer } from '../../../shared/utils/recipe';
import s from './CookModeContent.module.scss';

type CookModeTimerCardProps = {
  isTimerRunning: boolean;
  timeLeft: number;
  onToggleTimer: () => void;
  onResetTimer: () => void;
};

export const CookModeTimerCard = ({
  isTimerRunning,
  timeLeft,
  onToggleTimer,
  onResetTimer,
}: CookModeTimerCardProps) => (
  <section className={s.timerCard}>
    <div>
      <span>{isTimerRunning ? i18n.timerRunning : i18n.timerPausedState}</span>
      <strong>{formatRecipeTimer(timeLeft)}</strong>
    </div>
    <div className={s.timerActions}>
      <button type="button" onClick={onToggleTimer}>
        {isTimerRunning ? i18n.timerPause : i18n.timerStart}
      </button>
      <button type="button" onClick={onResetTimer}>
        {i18n.timerReset}
      </button>
    </div>
  </section>
);
