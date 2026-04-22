import { IonContent, IonPage } from "@ionic/react";
import { useParams } from "react-router";
import { Header } from "../../components/main/header/Header";
import { useI18nLanguage } from "../../shared/hooks/use-i18n-language";
import { useNavigateDish } from "../../shared/hooks/use-navigate-dish";
import { categoryTitleMap } from "../../shared/i18n/i18n";
import { CategoryDishListContent } from "../../widgets/dish-list";

export const DishListPage: React.FC = () => {
	useI18nLanguage();
	const { category } = useParams<{ category: string; }>();
	const { goBack } = useNavigateDish();
	const categoryTitle = categoryTitleMap[category]?.() ?? category;

	return (
		<IonPage data-route={`/dish-list/${category}`}>
			<Header title={categoryTitle} currentState="dish" onExit={goBack} />
			<IonContent fullscreen scrollY={true}>
				<CategoryDishListContent category={category} />
			</IonContent>
		</IonPage>
	);
};
