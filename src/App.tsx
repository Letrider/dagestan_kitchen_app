import { setupIonicReact } from '@ionic/react';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';
import './shared/styles/global.scss';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';

/* Theme variables */
import './theme/variables.scss';

/* Components */
import { useEffect } from "react";
import { AnimatedSplash } from "./components/main/animatedSplash/AnimatedSplash";
import { AuthProvider } from "./shared/hooks/use-auth";
import { initApp } from "./shared/init/initApp";

/** Здесь выставляем настройки для приложения (передать параметром конфиг {}) */
setupIonicReact({
  swipeBackEnabled: false,
});

const App: React.FC = () => {
  useEffect(() => {
    initApp();
  }, []);

  return (
    <AuthProvider>
      <AnimatedSplash />
    </AuthProvider>
  );
};

export default App;
