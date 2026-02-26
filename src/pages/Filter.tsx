import { IonContent, IonPage } from "@ionic/react";
import s from './Filter.module.scss';
import { Header } from "../components/main";
import { i18n } from "../shared/i18n/i18n";

export const Filter = () => {
	return (
		<IonPage>
			<Header currentState="main" title={i18n.routeFilters} />
			<IonContent>
				<div className={s['body']}></div>
			</IonContent>
		</IonPage>
	);
};
