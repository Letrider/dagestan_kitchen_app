import { createAnimation } from "@ionic/react";

type RouteAnimationPreset = "home" | "detail" | "category" | "stack" | "auth" | "default";

const STANDARD_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const EXIT_EASING = "cubic-bezier(0.4, 0, 1, 1)";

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
		route.startsWith("/author/drafts/") ||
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
		.fromTo("transform", transformFrom, transformTo)
		.duration(duration)
		.easing(STANDARD_EASING);
};

const createLeaveAnimation = (
	element: HTMLElement,
	transformFrom: string,
	transformTo: string,
	duration: number,
) => {
	return createAnimation()
		.addElement(element)
		.fromTo("transform", transformFrom, transformTo)
		.duration(duration)
		.easing(EXIT_EASING)
		.beforeRemoveClass("ion-page-invisible");
};

const buildPresetAnimation = (
	rootAnimation: ReturnType<typeof createAnimation>,
	preset: RouteAnimationPreset,
	isBack: boolean,
	enteringEl?: HTMLElement,
	leavingEl?: HTMLElement,
) => {
	if (!enteringEl) {
		return rootAnimation;
	}

	switch (preset) {
		case "category": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(-28%, 0, 0)" : "translate3d(100%, 0, 0)",
					"translate3d(0, 0, 0)",
					isBack ? 340 : 420,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0)",
						isBack ? "translate3d(100%, 0, 0)" : "translate3d(-18%, 0, 0)",
						isBack ? 320 : 360,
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
						"translate3d(0, 4%, 0) scale(0.985)",
						"translate3d(0, 0, 0) scale(1)",
						440,
					),
				);

				if (leavingEl) {
					rootAnimation.addAnimation(
						createLeaveAnimation(
							leavingEl,
							"translate3d(0, 0, 0) scale(1)",
							"translate3d(0, 100%, 0) scale(1)",
							420,
						),
					);
				}
			} else {
				rootAnimation.addAnimation(
					createEnterAnimation(
						enteringEl,
						"translate3d(0, 100%, 0)",
						"translate3d(0, 0, 0) scale(1)",
						340,
					),
				);

				if (leavingEl) {
					leavingEl.style.transformOrigin = "center top";
					rootAnimation.addAnimation(
						createLeaveAnimation(
							leavingEl,
							"translate3d(0, 0, 0) scale(1)",
							"translate3d(0, -8px, 0) scale(1)",
							260,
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
					isBack ? "translate3d(-18%, 0, 0)" : "translate3d(18%, 0, 0)",
					"translate3d(0, 0, 0)",
					420,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0)",
						isBack ? "translate3d(16%, 0, 0)" : "translate3d(-16%, 0, 0)",
						360,
					),
				);
			}

			break;
		}

		case "auth": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(0, -16px, 0) scale(0.98)" : "translate3d(0, 22px, 0) scale(0.96)",
					"translate3d(0, 0, 0) scale(1)",
					380,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0) scale(1)",
						isBack ? "translate3d(0, 16px, 0) scale(0.98)" : "translate3d(0, -12px, 0) scale(0.98)",
						240,
					),
				);
			}

			break;
		}

		case "home": {
			rootAnimation.addAnimation(
				createEnterAnimation(
					enteringEl,
					isBack ? "translate3d(0, -100%, 0) scale(0.99)" : "translate3d(0, 12px, 0) scale(0.99)",
					"translate3d(0, 0, 0) scale(1)",
					360,
				),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(
						leavingEl,
						"translate3d(0, 0, 0) scale(1)",
						isBack ? "translate3d(0, 20px, 0) scale(0.985)" : "translate3d(0, -20px, 0) scale(0.985)",
						240,
					),
				);
			}

			break;
		}

		default: {
			rootAnimation.addAnimation(
				createEnterAnimation(enteringEl, "translate3d(0, 10px, 0)", "translate3d(0, 0, 0)", 300),
			);

			if (leavingEl) {
				rootAnimation.addAnimation(
					createLeaveAnimation(leavingEl, "translate3d(0, 0, 0)", "translate3d(0, -8px, 0)", 220),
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

	const rootAnimation = createAnimation().duration(0);

	return buildPresetAnimation(rootAnimation, preset, isBack, enteringEl, leavingEl);
};
