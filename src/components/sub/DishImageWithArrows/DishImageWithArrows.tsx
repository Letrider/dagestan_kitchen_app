import { AnimatePresence, motion } from "framer-motion";
import { Arrows } from "../arrows";
import s from "./DishImageWithArrows.module.scss";
import { dishArrowsConfig } from "./utils/dishArrowsConfig";

interface NearDataItem {
	title: string;
	value: string;
	note: string;
}

interface Props {
	tab: "recipe" | "near";
	img: string;
	dish: keyof typeof dishArrowsConfig;
	nearData?: NearDataItem[];
}

export const DishImageWithArrows = ({ tab, img, dish, nearData = [] }: Props) => {
	const arrows = dishArrowsConfig[dish] || [];

	return (
		<div className={s.imageContainer}>
			<img className={`${s.dishImage} ${tab === "near" ? s.near : ""}`} src={img} alt="Dish" />

			<AnimatePresence mode="sync">
				{tab === "near" && nearData.length > 0 && (
					<motion.div
						initial={{ x: -100, opacity: 0 }}
						animate={{ x: 0, opacity: 1 }}
						exit={{ x: -100, opacity: 0 }}
						transition={{ duration: 0.8, ease: "easeInOut" }}
						className={s.nearTextContainer}
					>
						{nearData.map((item, i) => (
							<div key={i} className={s.textContainer}>
								<p>{item.title}</p>
								<h1>{item.value}</h1>
								<p>{item.note}</p>
							</div>
						))}
					</motion.div>
				)}
			</AnimatePresence>

			<AnimatePresence mode="sync">
				{tab === "recipe" &&
					arrows.map((arrow, i) => {
						const ArrowComponent = Arrows[arrow.arrowComponent];
						return (
							<motion.div
								key={arrow.id}
								className={`${s.arrowBase} ${s[arrow.className]}`}
								initial={arrow.animation.initial}
								animate={arrow.animation.animate}
								exit={arrow.animation.exit}
								transition={{ duration: arrow.animation.duration, ease: "easeInOut" }}
							>
								{i === 1 && <h1>{arrow.label}</h1>}
								<ArrowComponent />
								{i === 0 && <h1>{arrow.label}</h1>}
							</motion.div>
						);
					})}
			</AnimatePresence>
		</div>
	);
};

