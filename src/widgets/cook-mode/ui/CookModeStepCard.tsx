import { motion } from 'framer-motion';
import { i18n } from '../../../shared/i18n/i18n';
import { formatRecipeTimer } from '../../../shared/utils/recipe';
import s from './CookModeContent.module.scss';

type CookModeStepCardProps = {
  activeStepIndex: number;
  currentStepText: string;
  currentStepSeconds: number;
};

export const CookModeStepCard = ({
  activeStepIndex,
  currentStepText,
  currentStepSeconds,
}: CookModeStepCardProps) => (
  <section className={s.stepCard}>
    <div className={s.stepMeta}>
      <div className={s.stepBadge}>{i18n.cookModeCurrentStep}</div>
      <div className={s.stepTimeBadge}>
        {i18n.cookModeStepTime}: {formatRecipeTimer(currentStepSeconds)}
      </div>
    </div>
    <motion.p
      key={activeStepIndex}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      {currentStepText}
    </motion.p>
  </section>
);
