import { IonContent, IonPage } from "@ionic/react";
import { Header } from "../../components/main";
import { i18n } from "../../shared/i18n/i18n";
import { HomeContent } from "../../widgets/home";

export const HomePage: React.FC = () => {
	return (
		<IonPage data-route="/home">
			<Header currentState="main" title={i18n.routeHome} />
			<IonContent fullscreen scrollY={true}>
				<HomeContent />
			</IonContent>
		</IonPage>
	);
};