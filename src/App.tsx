import { setupIonicReact } from '@ionic/react';

import '@ionic/react/css/core.css';
import './shared/styles/global.scss';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import './theme/variables.scss';
import { AppProviders, useAppBootstrap } from './app/index';
import { AnimatedSplash } from './components/main/animatedSplash/AnimatedSplash';

setupIonicReact({
  swipeBackEnabled: false,
});

const App: React.FC = () => {
  useAppBootstrap();

  return (
    <AppProviders>
      <AnimatedSplash />
    </AppProviders>
  );
};

export default App;
