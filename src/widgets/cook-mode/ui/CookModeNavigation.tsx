import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

type CookModeNavigationProps = {
  activeStepIndex: number;
  isLastStep: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export const CookModeNavigation = ({
  activeStepIndex,
  isLastStep,
  onPrevious,
  onNext,
}: CookModeNavigationProps) => (
  <section className={s.navigation}>
    <button type="button" onClick={onPrevious} disabled={activeStepIndex === 0}>
      {i18n.cookModePrevious}
    </button>
    <button type="button" onClick={onNext}>
      {isLastStep ? i18n.cookModeFinish : i18n.cookModeNext}
    </button>
  </section>
);
