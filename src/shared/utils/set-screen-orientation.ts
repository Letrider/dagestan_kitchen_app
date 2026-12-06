import {
  OrientationLockType,
  ScreenOrientation,
} from '@capacitor/screen-orientation';

export async function SetScreenOrientation(orientation: OrientationLockType) {
  await ScreenOrientation.lock({ orientation });
}
