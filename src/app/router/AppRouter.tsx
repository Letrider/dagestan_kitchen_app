import { IonRouterOutlet } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Route } from "react-router-dom";
import { DishModalHost, SideMenu } from "../../components/main";
import {
	ChooseLanguage,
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

const AppRouter = () => {
	return (
		<IonReactRouter>
			<SideMenu />
			<IonRouterOutlet id="main-router-content" animated animation={pageTransitionAnimation}>
				<Route exact path="/home" render={() => <HomePage />} />
				<Route exact path="/choose-language" render={() => <ChooseLanguage />} />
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