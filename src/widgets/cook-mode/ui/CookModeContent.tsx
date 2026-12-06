import { DishType } from '../../../shared/types';
import { CookModeHeader } from './CookModeHeader';
import { CookModeIngredients } from './CookModeIngredients';
import { CookModeNavigation } from './CookModeNavigation';
import { CookModeProgress } from './CookModeProgress';
import { CookModeStepCard } from './CookModeStepCard';
import { CookModeTimerCard } from './CookModeTimerCard';
import s from './CookModeContent.module.scss';

type CookModeContentProps = {
  dish: DishType;
  activeStepIndex: number;
  totalSteps: number;
  progress: number;
  currentStepText: string;
  currentStepSeconds: number;
  timeLeft: number;
  isTimerRunning: boolean;
  isLastStep: boolean;
  servings: number;
  scaledIngredients: string[];
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onDecreaseServings: () => void;
  onIncreaseServings: () => void;
  shoppingButtonLabel: string;
  hasAddedShoppingItems: boolean;
  onAddIngredientsToShoppingList: () => void;
};

export const CookModeContent = ({
  dish,
  activeStepIndex,
  totalSteps,
  progress,
  currentStepText,
  currentStepSeconds,
  timeLeft,
  isTimerRunning,
  isLastStep,
  servings,
  scaledIngredients,
  onClose,
  onPrevious,
  onNext,
  onToggleTimer,
  onResetTimer,
  onDecreaseServings,
  onIncreaseServings,
  shoppingButtonLabel,
  hasAddedShoppingItems,
  onAddIngredientsToShoppingList,
}: CookModeContentProps) => (
  <div className={s.page}>
    <CookModeHeader dishName={dish.name} onClose={onClose} />
    <CookModeProgress
      activeStepIndex={activeStepIndex}
      totalSteps={totalSteps}
      progress={progress}
    />
    <CookModeStepCard
      activeStepIndex={activeStepIndex}
      currentStepText={currentStepText}
      currentStepSeconds={currentStepSeconds}
    />
    <CookModeTimerCard
      isTimerRunning={isTimerRunning}
      timeLeft={timeLeft}
      onToggleTimer={onToggleTimer}
      onResetTimer={onResetTimer}
    />
    <CookModeNavigation
      activeStepIndex={activeStepIndex}
      isLastStep={isLastStep}
      onPrevious={onPrevious}
      onNext={onNext}
    />
    <CookModeIngredients
      servings={servings}
      ingredients={scaledIngredients}
      onDecreaseServings={onDecreaseServings}
      onIncreaseServings={onIncreaseServings}
      shoppingButtonLabel={shoppingButtonLabel}
      hasAddedShoppingItems={hasAddedShoppingItems}
      onAddIngredientsToShoppingList={onAddIngredientsToShoppingList}
    />
  </div>
);
