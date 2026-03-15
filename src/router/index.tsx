import { Preferences } from '@capacitor/preferences';
import {
    createAnimation,
    IonPage,
    IonRouterOutlet,
} from '@ionic/react';
import { useEffect, useState } from 'react';

import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from "react-router-dom";

import { SideMenu } from '../components/main';
import { ChooseLanguage, Dish, DishList, Favorites, Filter, FilteredDishes, Home, Login, Profile, Register } from "../pages";
import { LANGUAGE_KEY } from '../shared/types';

const InitialRoute = () => {
    const [targetRoute, setTargetRoute] = useState<string | null>(null);

    useEffect(() => {
        const resolveRoute = async () => {
            const { value } = await Preferences.get({ key: LANGUAGE_KEY });
            setTargetRoute(value ? '/home' : '/choose-language');
        };

        void resolveRoute();
    }, []);

    if (!targetRoute) {
        return <IonPage data-route="/" />;
    }

    return <Redirect to={targetRoute} />;
};

const Router = () => {
    const pageTransitionAnimation = (baseEl: HTMLElement, opts?: any) => {
        const enteringEl = opts?.enteringEl;
        const leavingEl = opts?.leavingEl;
        const enteringRoute = enteringEl?.dataset.route;

        const rootAnimation = createAnimation();

        if (enteringRoute?.startsWith('/dish')) {
            const enterAnim = createAnimation()
                .addElement(enteringEl)
                .fromTo('transform', 'translateY(100vh)', 'translateY(0%)')
                .fromTo('opacity', 1, 1)
                .duration(800)
                .easing('ease-out');
            rootAnimation.addAnimation(enterAnim);
        }

        else if (enteringRoute === '/home' && leavingEl && enteringEl) {
            enteringEl.classList.remove('ion-page-invisible');
            enteringEl.style.zIndex = '0';

            const leaveAnim = createAnimation()
                .addElement(leavingEl)
                .fromTo('transform', 'translateY(0%)', 'translateY(100%)')
                .duration(800)
                .easing('ease-in')
                .beforeRemoveClass('ion-page-invisible');

            rootAnimation.addAnimation(leaveAnim);
        }

        return rootAnimation;
    };



    return (
        <IonReactRouter>
            <SideMenu />
            <IonRouterOutlet id="main-router-content" animated animation={pageTransitionAnimation}>
                <Route exact path="/home" render={() => <Home />} />
                <Route exact path="/choose-language" render={() => <ChooseLanguage />} />
                <Route exact path="/dish/:dishId" render={() => <Dish />} />
                <Route exact path="/dish-list/filtered" render={() => <FilteredDishes />} />
                <Route exact path="/dish-list/:category" render={({ match }) => (
                    <DishList category={match.params.category} />
                )} />
                <Route exact path="/profile" render={() => <Profile />} />
                <Route exact path="/login" render={() => <Login />} />
                <Route exact path="/register" render={() => <Register />} />
                <Route exact path="/favorites" render={() => <Favorites />} />
                <Route exact path="/filters" render={() => <Filter />} />

                <Route exact path="/">
                    <InitialRoute />
                </Route>

            </IonRouterOutlet>
        </IonReactRouter>
    );
};

export default Router;
