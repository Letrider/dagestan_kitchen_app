import { Preferences } from "@capacitor/preferences";
import { IonApp } from "@ionic/react";
import Lottie from "lottie-react";
import React, { useEffect, useState } from "react";
import animationData from "../../../../public/logoLottie.json";
import Router from "../../../router";
import { ONBOARDING_SEEN_KEY } from "../../../shared/constants/storage-keys";
import { Onboarding } from "../onboarding/Onboarding";
import s from './AnimatedSplash.module.scss';

export const AnimatedSplash: React.FC = () => {
	const [showSplash, setShowSplash] = useState(true);
	const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => {
			setShowSplash(false);
		}, 3000);

		return () => clearTimeout(timer);
	}, []);

	useEffect(() => {
		const resolveOnboarding = async () => {
			const { value } = await Preferences.get({ key: ONBOARDING_SEEN_KEY });
			setShowOnboarding(value !== '1');
		};

		void resolveOnboarding();
	}, []);

	return (
		<IonApp>
			{showSplash || showOnboarding === null ? (
				<div className={s['loadingPage']}>
					<Lottie
						animationData={animationData}
						autoplay
						autoPlay
						loop={true}
						className={s['lottie']}
					/>
				</div>
			) : showOnboarding ? (
				<Onboarding
					onFinish={async () => {
						await Preferences.set({ key: ONBOARDING_SEEN_KEY, value: '1' });
						setShowOnboarding(false);
					}}
				/>
			) : (
				<Router />
			)}
		</IonApp>
	);
};
