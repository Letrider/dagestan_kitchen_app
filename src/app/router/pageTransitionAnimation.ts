import { createAnimation } from "@ionic/react";

type RouteAnimationPreset = "home" | "detail" | "category" | "stack" | "auth" | "default";

const STANDARD_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const EXIT_EASING = "cubic-bezier(0.33, 1, 0.68, 1)";

const getRoutePreset = (route?: string): RouteAnimationPreset => {
	if (!route || route === "/") {
		return "default";
	}

	if (route === "/home") {
		return "home";
	}

	if (route.startsWith("/dish/")) {
		return "detail";
	}

	if (route.startsWith("/dish-list/") && route !== "/dish-list/filtered") {
		return "category";
	}

	if (["/login", "/register", "/choose-language"].includes(route)) {
		return "auth";
	}

	if (
		route === "/profile" ||
		route === "/author" ||
		route === "/author/drafts" ||
		route.startsWith("/author/drafts/") ||
		route === "/moderation" ||
		route === "/favorites" ||
		route === "/filters" ||
		route === "/dish-list/filtered" ||
		route.startsWith("/dish-list/")
	) {
		return "stack";
	}

	return "default";
};

const createEnterAnimation = (
	element: HTMLElement,
	transformFrom: string,
	transformTo: string,
	duration: number,
) => {
	element.classList.remove("ion-page-invisible");

	return createAnimation()
		.addElement(element)
		.beforeRemoveClass("ion-page-invisible")
		.beforeStyles({
			"backface-visibility": "hidden",
			"will-change": "transform, opacity",
		})
		.fromTo("transform", transformFrom, transformTo)
		.fromTo("opacity", "0.88", "1")
		.duration(duration)
		.easing(STANDARD_EASING)
		.afterClearStyles(["backface-visibility", "will-change", "opacity", "transform"]);
};

const createLeaveAnimation = (
	element: HTMLElement,
	transformFrom: string,
	transformTo: string,
	duration: number,
) => {
	return createAnimation()
		.addElement(element)
		.beforeStyles({
			"backface-visibility": "hidden",
			"will-change": "transform, opacity",
		})
		.fromTo("transform", transformFrom, transformTo)
		.fromTo("opacity", "1", "0.86")
		.duration(duration)
		.easing(EXIT_EASING)
		.beforeRemoveClass("ion-page-invisible")
		.afterClearStyles(["backface-visibility", "will-change", "opacity", "transform", "transform-origin"]);
};

const buildPresetAnimation = (
	rootAnimation: ReturnType<typeof createAnimation>,
	preset: RouteAnimationPreset,
	isBack: boolean,
	enteringEl?: HTMLElement,
	leavingEl?: HTMLElement,
) => {
	if (!enteringEl) {
		if (leavingEl) {
			rootAnimation.addAnimation(
				createLeaveAnimation(
					leavingEl,
					"translate3d(0, 0, 0) scale(1)",
					"translate3d(0, -12px, 0) scale(0.99)",
					380,
				),
			);
		}

		return rootAnimation;
	}

	switch (preset) {
		case "category": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(-20%, 0, 0)" : "translate3d(100%, 0, 0)",
					"translate3d(0, 0, 0)",
					isBack ? 440 : 500,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0)",
						isBack ? "translate3d(100%, 0, 0)" : "translate3d(-12%, 0, 0)",
						isBack ? 420 : 460,
					),
				);
			}

			break;
		}

		case "detail": {
			if (isBack) {
				rootAnimation.addAnimation(
					createEnterAnimation(
						enteringEl,
						"translate3d(0, 3%, 0) scale(0.99)",
						"translate3d(0, 0, 0) scale(1)",
						480,
					),
				);

				if (leavingEl) {
					rootAnimation.addAnimation(
						createLeaveAnimation(
							leavingEl,
							"translate3d(0, 0, 0) scale(1)",
							"translate3d(0, 100%, 0) scale(1)",
							460,
						),
					);
				}
			} else {
				rootAnimation.addAnimation(
					createEnterAnimation(
						enteringEl,
						"translate3d(0, 100%, 0)",
						"translate3d(0, 0, 0) scale(1)",
						440,
					),
				);

				if (leavingEl) {
					leavingEl.style.transformOrigin = "center top";
					rootAnimation.addAnimation(
						createLeaveAnimation(
							leavingEl,
							"translate3d(0, 0, 0) scale(1)",
							"translate3d(0, -6px, 0) scale(0.992)",
							380,
						),
					);
				}
			}

			break;
		}

		case "stack": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(-10%, 0, 0)" : "translate3d(10%, 0, 0)",
					"translate3d(0, 0, 0)",
					480,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0)",
						isBack ? "translate3d(100%, 0, 0)" : "translate3d(-100%, 0, 0)",
						480,
					),
				);
			}

			break;
		}

		case "auth": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(0, -10px, 0) scale(0.985)" : "translate3d(0, 18px, 0) scale(0.97)",
					"translate3d(0, 0, 0) scale(1)",
					460,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0) scale(1)",
						isBack ? "translate3d(0, 12px, 0) scale(0.985)" : "translate3d(0, -10px, 0) scale(0.985)",
						380,
					),
				);
			}

			break;
		}

		case "home": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(0, -24px, 0) scale(0.99)" : "translate3d(0, 14px, 0) scale(0.99)",
					"translate3d(0, 0, 0) scale(1)",
					460,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0) scale(1)",
						isBack ? "translate3d(0, 14px, 0) scale(0.99)" : "translate3d(0, -14px, 0) scale(0.99)",
						380,
					),
				);
			}

			break;
		}

		default: {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					"translate3d(0, 18px, 0) scale(0.99)",
					"translate3d(0, 0, 0) scale(1)",
					460,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0) scale(1)",
						"translate3d(0, -12px, 0) scale(0.99)",
						380,
					),
				);
			}
		}
	}

	return rootAnimation;
};

export const pageTransitionAnimation = (_baseEl: HTMLElement, opts?: any) => {
	const enteringEl = opts?.enteringEl as HTMLElement | undefined;
	const leavingEl = opts?.leavingEl as HTMLElement | undefined;
	const enteringRoute = enteringEl?.dataset.route;
	const leavingRoute = leavingEl?.dataset.route;
	const direction = String(opts?.direction ?? "forward");
	const isBack = direction === "back";
	const preset = getRoutePreset(isBack ? leavingRoute : enteringRoute);

	const rootAnimation = createAnimation().fill("both");

	if (enteringEl) {
		rootAnimation
			.addElement(enteringEl)
			.beforeRemoveClass("ion-page-invisible");
	}

	rootAnimation.onFinish((currentStep) => {
		if (currentStep !== 1 || !leavingEl || leavingEl === enteringEl) {
			return;
		}

		leavingEl.classList.add("ion-page-hidden");
		leavingEl.setAttribute("aria-hidden", "true");
	});

	return buildPresetAnimation(rootAnimation, preset, isBack, enteringEl, leavingEl);
};
