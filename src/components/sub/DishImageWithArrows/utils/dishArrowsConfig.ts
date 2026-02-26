import { Arrows } from "../../arrows";

export const dishArrowsConfig = {
	chudu_with_potato: [
		{
			id: "arrowA",
			label: "тесто",
			className: "chudu-arrowA",
			arrowComponent: "ArrowFromCenterToBottomLeft" as keyof typeof Arrows,
			animation: {
				initial: { x: -100, opacity: 0 },
				animate: { x: 0, opacity: 1 },
				exit: { x: -100, opacity: 0 },
				duration: 1.2,
			},
		},
		{
			id: "arrowB",
			label: "творог",
			className: "chudu-arrowB",
			arrowComponent: "ArrowFromCenterToTopRight" as keyof typeof Arrows,
			animation: {
				initial: { x: 100, opacity: 0 },
				animate: { x: 0, opacity: 1 },
				exit: { x: 100, opacity: 0 },
				duration: 1.2,
			},
		},
	],
	hinkal: [
		{
			id: "arrowCheese",
			label: "сыр",
			className: "pizza-arrowCheese",
			arrowComponent: "ArrowFromCenterToTopRight" as keyof typeof Arrows,
			animation: {
				initial: { y: -100, opacity: 0 },
				animate: { y: 0, opacity: 1 },
				exit: { y: -100, opacity: 0 },
				duration: 1.0,
			},
		},
	],
};