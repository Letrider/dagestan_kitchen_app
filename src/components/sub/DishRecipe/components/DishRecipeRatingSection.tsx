import { motion } from "framer-motion";
import { i18n } from "../../../../shared/i18n/i18n";
import { StarIcon } from "../../../icons/StarIcon/StarIcon";
import s from "../DishRecipe.module.scss";

type DishRecipeRatingSectionProps = {
	showRatingAuthPrompt: boolean;
	isSavingRating: boolean;
	userDishRating: number;
	dishRatingAverage: number;
	dishRatingVotes: number;
	onOpenAuthPage: (path: '/login' | '/register') => void;
	onSubmitRating: (rating: number) => void;
	sectionTransition: {
		initial: { opacity: number; y: number; };
		animate: { opacity: number; y: number; };
		transition: { duration: number; };
	};
};

export const DishRecipeRatingSection = ({
	showRatingAuthPrompt,
	isSavingRating,
	userDishRating,
	dishRatingAverage,
	dishRatingVotes,
	onOpenAuthPage,
	onSubmitRating,
	sectionTransition,
}: DishRecipeRatingSectionProps) => {
	return (
		<motion.div className={s.dishInfoRecept} {...sectionTransition}>
			<div className={s.ratingSection}>
				<h1>{i18n.rateDishTitle}</h1>
				{showRatingAuthPrompt ? (
					<div className={s.ratingAuthCard}>
						<p>{i18n.rateDishGuestPrompt}</p>
						<div className={s.ratingAuthActions}>
							<button type="button" className={s.ratingAuthPrimary} onClick={() => onOpenAuthPage('/login')}>
								{i18n.authGoLogin}
							</button>
							<button type="button" className={s.ratingAuthSecondary} onClick={() => onOpenAuthPage('/register')}>
								{i18n.authGoRegister}
							</button>
						</div>
					</div>
				) : (
					<>
						<p>{i18n.rateDishHint}</p>
						<div className={s.ratingStars}>
							{[1, 2, 3, 4, 5].map((star) => (
								<button
									key={star}
									type="button"
									className={s.ratingStarBtn}
									onClick={() => onSubmitRating(star)}
									disabled={isSavingRating}
									aria-label={`${i18n.rateDishAria} ${star}`}
								>
									<StarIcon fill={star <= userDishRating ? '#FF734A' : '#BCBCBC'} className={s.ratingStarIcon} />
								</button>
							))}
						</div>
						<div className={s.ratingMeta}>
							{dishRatingAverage.toFixed(1)} · {dishRatingVotes} {i18n.rateDishVotes}
						</div>
					</>
				)}
			</div>
		</motion.div>
	);
};