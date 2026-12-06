import { motion } from 'framer-motion';
import { i18n } from '../../../shared/i18n/i18n';
import s from './CookModeContent.module.scss';

type CookModeProgressProps = {
  activeStepIndex: number;
  totalSteps: number;
  progress: number;
};

export const CookModeProgress = ({
  activeStepIndex,
  totalSteps,
  progress,
}: CookModeProgressProps) => (
  <section className={s.progressSection}>
    <div className={s.progressTop}>
      <span>
        {i18n.stepLabel} {Math.min(activeStepIndex + 1, totalSteps)} /{' '}
        {totalSteps}
      </span>
      <strong>{progress}%</strong>
    </div>
    <div className={s.progressTrack}>
      <motion.div
        className={s.progressBar}
        initial={false}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.25 }}
      />
    </div>
  </section>
);
