import { createAnimation } from "@ionic/react";

export const pageTransitionAnimation = (_baseEl: HTMLElement, opts?: any) => {
	const enteringEl = opts?.enteringEl;
	const leavingEl = opts?.leavingEl;
	const enteringRoute = enteringEl?.dataset.route;

	const rootAnimation = createAnimation();

	if (enteringRoute?.startsWith("/dish")) {
		const enterAnim = createAnimation()
			.addElement(enteringEl)
			.fromTo("transform", "translateY(100vh)", "translateY(0%)")
			.fromTo("opacity", 1, 1)
			.duration(800)
			.easing("ease-out");
		rootAnimation.addAnimation(enterAnim);
	} else if (enteringRoute === "/home" && leavingEl && enteringEl) {
		enteringEl.classList.remove("ion-page-invisible");
		enteringEl.style.zIndex = "0";

		const leaveAnim = createAnimation()
			.addElement(leavingEl)
			.fromTo("transform", "translateY(0%)", "translateY(100%)")
			.duration(800)
			.easing("ease-in")
			.beforeRemoveClass("ion-page-invisible");

		rootAnimation.addAnimation(leaveAnim);
	}

	return rootAnimation;
};