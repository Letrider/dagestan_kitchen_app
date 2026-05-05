import { IonToast } from "@ionic/react";
import { alertCircleOutline, checkmarkCircleOutline, closeOutline, informationCircleOutline } from "ionicons/icons";
import React from "react";
import s from "./AppToast.module.scss";

interface AppToastProps {
	open: boolean;
	message: string;
	title?: string;
	duration?: number;
	onClose: () => void;
	variant?: "danger" | "success" | "info";
}

const TOAST_ICON_BY_VARIANT = {
	danger: alertCircleOutline,
	success: checkmarkCircleOutline,
	info: informationCircleOutline,
} as const;

export const AppToast: React.FC<AppToastProps> = ({
	open,
	message,
	title,
	duration = 3000,
	onClose,
	variant = "info",
}) => {
	return (
		<IonToast
			isOpen={open}
			header={title}
			message={message}
			duration={duration}
			position="top"
			layout="stacked"
			icon={TOAST_ICON_BY_VARIANT[variant]}
			cssClass={`${s["toast"]} ${s[variant]}`}
			buttons={[
				{
					icon: closeOutline,
					role: "cancel",
				},
			]}
			onDidDismiss={onClose}
		/>
	);
};
