import { initLanguage } from '../i18n/language';
// import { initTheme } from "../theme/initTheme";
// import { getDeviceInfo } from "../MobileInfo";

export async function initApp() {
  await initLanguage();
}
