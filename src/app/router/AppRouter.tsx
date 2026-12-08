import { App as CapacitorApp } from '@capacitor/app';
import { IonRouterOutlet, useIonRouter } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect } from 'react';
import { Route } from 'react-router-dom';
import { SideMenu } from '../../components/main';
import {
  ChooseLanguage,
  AuthorDraftEditor,
  AuthorRegistration,
  AuthorStudio,
  CookMode,
  Dish,
  Favorites,
  Filter,
  FilteredDishes,
  Login,
  Moderation,
  ModerationDetail,
  Profile,
  PersonalDetails,
  Register,
  ShoppingList,
} from '../../pages';
import { DishListPage } from '../../pages/dish-list';
import { HomePage } from '../../pages/home/HomePage';
import { InitialRoute } from './index';

const getRouteFromDeepLink = (urlValue: string) => {
  try {
    const url = new URL(urlValue);

    if (url.protocol !== 'dagestankitchen:') {
      return null;
    }

    if (url.hostname === 'dish') {
      const pathParts = url.pathname.split('/').filter(Boolean);
      const dishId = pathParts[0];

      if (!dishId) {
        return null;
      }

      const encodedDishId = encodeURIComponent(decodeURIComponent(dishId));
      return pathParts[1] === 'cook'
        ? `/dish/${encodedDishId}/cook`
        : `/dish/${encodedDishId}`;
    }

    const dishMatch = url.pathname.match(/\/dish\/([^/]+)(\/cook)?/);

    if (!dishMatch?.[1]) {
      return null;
    }

    const encodedDishId = encodeURIComponent(decodeURIComponent(dishMatch[1]));
    return dishMatch[2]
      ? `/dish/${encodedDishId}/cook`
      : `/dish/${encodedDishId}`;
  } catch {
    return null;
  }
};

const AppDeepLinkHandler = () => {
  const router = useIonRouter();

  useEffect(() => {
    const markExternalEntry = (route: string) => {
      const separator = route.includes('?') ? '&' : '?';
      return `${route}${separator}entry=deeplink`;
    };

    const openDeepLink = (urlValue?: string) => {
      if (!urlValue) {
        return;
      }

      const route = getRouteFromDeepLink(urlValue);

      if (!route) {
        return;
      }

      router.push(markExternalEntry(route), 'forward');
    };

    void CapacitorApp.getLaunchUrl().then((launchUrl) =>
      openDeepLink(launchUrl?.url),
    );

    let removeListener: (() => Promise<void>) | undefined;

    void CapacitorApp.addListener('appUrlOpen', (event) => {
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
      {/* Keep Ionic's view stack, but do not animate full-page transitions.
			    The previous custom animation transformed two cached pages at once and
			    was the source of the visible stutter on slower devices. */}
      <IonRouterOutlet id="main-router-content" animated={false}>
        <Route exact path="/home" render={() => <HomePage />} />
        <Route
          exact
          path="/choose-language"
          render={() => <ChooseLanguage />}
        />
        <Route exact path="/dish/:dishId/cook" render={() => <CookMode />} />
        <Route exact path="/dish/:dishId" render={() => <Dish />} />
        <Route
          exact
          path="/dish-list/filtered"
          render={() => <FilteredDishes />}
        />
        <Route
          exact
          path={[
            '/dish-list/Chudu',
            '/dish-list/Traditional',
            '/dish-list/Curze',
            '/dish-list/Kebab',
          ]}
          render={() => <DishListPage />}
        />
        <Route exact path="/profile" render={() => <Profile />} />
        <Route
          exact
          path="/profile/personal"
          render={() => <PersonalDetails />}
        />
        <Route
          exact
          path="/author/drafts/:draftId"
          render={() => <AuthorDraftEditor />}
        />
        <Route
          exact
          path="/author/register"
          render={() => <AuthorRegistration />}
        />
        <Route exact path="/author" render={() => <AuthorStudio />} />
        <Route exact path="/moderation" render={() => <Moderation />} />
        <Route
          exact
          path="/moderation/:draftId"
          render={() => <ModerationDetail />}
        />
        <Route exact path="/login" render={() => <Login />} />
        <Route exact path="/register" render={() => <Register />} />
        <Route exact path="/favorites" render={() => <Favorites />} />
        <Route exact path="/shopping-list" render={() => <ShoppingList />} />
        <Route exact path="/filters" render={() => <Filter />} />
        <Route exact path="/">
          <InitialRoute />
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  );
};

export default AppRouter;
