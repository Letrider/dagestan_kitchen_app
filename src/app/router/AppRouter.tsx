import { App as CapacitorApp } from "@capacitor/app";
import { IonRouterOutlet, useIonRouter } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { useEffect } from "react";
import { Route } from "react-router-dom";
import { DishModalHost, SideMenu } from "../../components/main";
import {
	ChooseLanguage,
	CookMode,
	Dish,
	Favorites,
	Filter,
	FilteredDishes,
	Login,
	Profile,
	Register,
} from "../../pages";
import { DishListPage } from "../../pages/dish-list";
import { HomePage } from "../../pages/home/HomePage";
import { InitialRoute, pageTransitionAnimation } from "./index";

const getDishIdFromDeepLink = (urlValue: string) => {
	try {
		const url = new URL(urlValue);

		if (url.protocol !== "dagestankitchen:") {
			return null;
		}

		if (url.hostname === "dish") {
			return decodeURIComponent(url.pathname.replace(/^\/+/, ""));
		}

		const dishMatch = url.pathname.match(/\/dish\/([^/]+)/);
		return dishMatch?.[1] ? decodeURIComponent(dishMatch[1]) : null;
	} catch {
		return null;
	}
};

const AppDeepLinkHandler = () => {
	const router = useIonRouter();

	useEffect(() => {
		const openDeepLink = (urlValue?: string) => {
			if (!urlValue) {
				return;
			}

			const dishId = getDishIdFromDeepLink(urlValue);

			if (!dishId) {
				return;
			}

			router.push(`/dish/${encodeURIComponent(dishId)}`, "forward");
		};

		void CapacitorApp.getLaunchUrl().then((launchUrl) => openDeepLink(launchUrl?.url));

		let removeListener: (() => Promise<void>) | undefined;

		void CapacitorApp.addListener("appUrlOpen", (event) => {
			openDeepLink(event.url);
		}).then((listener) => {
			removeListener = () => listener.remove();
		});

		return () => {
			void removeListener?.();
		};
	}, [router]);

	return null;
};

const AppRouter = () => {
	return (
		<IonReactRouter>
			<AppDeepLinkHandler />
			<SideMenu />
			<IonRouterOutlet id="main-router-content" animated animation={pageTransitionAnimation}>
				<Route exact path="/home" render={() => <HomePage />} />
				<Route exact path="/choose-language" render={() => <ChooseLanguage />} />
				<Route exact path="/dish/:dishId/cook" render={() => <CookMode />} />
				<Route exact path="/dish/:dishId" render={() => <Dish />} />
				<Route exact path="/dish-list/filtered" render={() => <FilteredDishes />} />
				<Route exact path="/dish-list/:category" render={() => <DishListPage />} />
				<Route exact path="/profile" render={() => <Profile />} />
				<Route exact path="/login" render={() => <Login />} />
				<Route exact path="/register" render={() => <Register />} />
				<Route exact path="/favorites" render={() => <Favorites />} />
				<Route exact path="/filters" render={() => <Filter />} />
				<Route exact path="/">
					<InitialRoute />
				</Route>
			</IonRouterOutlet>
			<DishModalHost />
		</IonReactRouter>
	);
};

export default AppRouter;
