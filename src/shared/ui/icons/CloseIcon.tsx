import { createIcon } from './createIcon';

export const CloseIcon = createIcon({
  displayName: 'CloseIcon',
  width: 24,
  height: 24,
  children: (
    <>
      <rect
        y="2.12109"
        width="3"
        height="30"
        rx="1.5"
        transform="rotate(-45 0 2.12109)"
        fill="currentColor"
      />
      <rect
        x="21.6641"
        y="0.660156"
        width="3"
        height="30"
        rx="1.5"
        transform="rotate(45 21.6641 0.660156)"
        fill="currentColor"
      />
    </>
  ),
});
