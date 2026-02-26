import React, { useEffect, useState } from "react";
import Lottie from "lottie-react";
import animationData from "../../../../public/logoLottie.json";
import s from './AnimatedSplash.module.scss';
import { IonApp } from "@ionic/react";
import Router from "../../../router";

export const AnimatedSplash: React.FC = () => {
	const [showSplash, setShowSplash] = useState(true);

	useEffect(() => {
		const timer = setTimeout(() => {
			setShowSplash(false);
		}, 3000);

		return () => clearTimeout(timer);
	}, []);

	return (
		<IonApp>
			{showSplash ? (
				<div className={s['loadingPage']}>
					<Lottie
						animationData={animationData}
						autoplay
						autoPlay
						loop={true}
						className={s['lottie']}
					/>
				</div>
			) : (
				<Router />
			)}
		</IonApp>
	);
};
