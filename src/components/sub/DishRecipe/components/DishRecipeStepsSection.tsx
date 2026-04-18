import { motion } from "framer-motion";
import { i18n } from "../../../../shared/i18n/i18n";
import { clearActiveRecipeTimer } from "../../../../shared/utils/active-recipe-timer";
import { formatRecipeTimer } from "../../../../shared/utils/recipe";
import s from "../DishRecipe.module.scss";

type DishRecipeStepsSectionProps = {
	scaledIngredients: string[];
	activeStepIndex: number;
	steps: string[];
	timeLeft: number;
	isTimerRunning: boolean;
	hasAddedShoppingItems: boolean;
	shoppingButtonLabel: string;
	onShoppingButtonClick: () => void;
	onSelectStep: (stepIndex: number) => void;
	onToggleTimer: () => void;
	onResetTimer: () => void;
	sectionTransition: {
		initial: { opacity: number; y: number; };
		animate: { opacity: number; y: number; };
		transition: { duration: number; };
	};
};

export const DishRecipeStepsSection = ({
	scaledIngredients,
	activeStepIndex,
	steps,
	timeLeft,
	isTimerRunning,
	hasAddedShoppingItems,
	shoppingButtonLabel,
	onShoppingButtonClick,
	onSelectStep,
	onToggleTimer,
	onResetTimer,
	sectionTransition,
}: DishRecipeStepsSectionProps) => {
	return (
		<motion.div className={s.dishInfoRecept} {...sectionTransition}>
			<div className={s.actionsRow}>
				<h1>{i18n.ingredientsTitle}</h1>
				<motion.button
					type="button"
					whileTap={{ scale: 0.98 }}
					animate={
						hasAddedShoppingItems
							? {
								scale: 1,
								boxShadow: '0 2px 0 rgba(0, 0, 0, 0.12)',
							}
							: { scale: 1, boxShadow: '0 2px 0 rgba(0, 0, 0, 0.18)' }
					}
					transition={{ duration: 0.36 }}
					className={`${s.actionBtn} ${hasAddedShoppingItems ? s.actionBtnNeutral : ''}`}
					onClick={onShoppingButtonClick}
				>
					{shoppingButtonLabel}
				</motion.button>
			</div>
			<ul className={s.animatedList}>
				{scaledIngredients.map((item, index) => (
					<li key={`${item}-${index}`}>{item}</li>
				))}
			</ul>

			<div className={s.actionsRow}>
				<h1>{i18n.cookingTitle}</h1>
				<div className={s.stepSelect}>
					<label htmlFor="step">{i18n.stepLabel}</label>
					<div className={s.selectWrap}>
						<select id="step" value={activeStepIndex} onChange={(event) => onSelectStep(Number(event.target.value))}>
							{steps.map((_, index) => (
								<option key={index} value={index}>{index + 1}</option>
							))}
						</select>
						<span className={s.selectArrow}>⌄</span>
					</div>
				</div>
			</div>

			<div className={s.activeStepCard}>
				<div className={s.activeStepBadge}>{i18n.stepLabel} {activeStepIndex + 1}</div>
				<p>{steps[activeStepIndex]}</p>
			</div>

			<motion.div className={s.timerPanel} layout>
				<div className={s.timerHead}>
					<strong>{i18n.stepTimerTitle}</strong>
					<motion.span key={timeLeft} initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
						{formatRecipeTimer(timeLeft)}
					</motion.span>
				</div>
				<div className={s.timerActions}>
					<motion.button type="button" whileTap={{ scale: 0.96 }} onClick={onToggleTimer}>
						{isTimerRunning ? i18n.timerPause : i18n.timerStart}
					</motion.button>
					<motion.button
						type="button"
						whileTap={{ scale: 0.96 }}
						onClick={() => {
							onResetTimer();
							clearActiveRecipeTimer();
						}}
					>
						{i18n.timerReset}
					</motion.button>
				</div>
			</motion.div>

			<motion.ol className={s.animatedList} layout>
				{steps.map((step, index) => (
					<motion.li
						key={index}
						layout
						initial={{ opacity: 0, x: -8 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.2, delay: index * 0.02 }}
					>
						{step}
					</motion.li>
				))}
			</motion.ol>
		</motion.div>
	);
};
