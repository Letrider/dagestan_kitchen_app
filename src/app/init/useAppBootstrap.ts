import { useEffect } from 'react';
import { initApp } from '../../shared/init/initApp';

export const useAppBootstrap = () => {
  useEffect(() => {
    void initApp();
  }, []);
};
