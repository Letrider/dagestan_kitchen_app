import { createAnimation, type TransitionOptions } from '@ionic/react';

type TransitionPreset = 'detail' | 'stack' | 'vertical' | 'default';

const getPreset = (route = ''): TransitionPreset => {
  if (route.startsWith('/dish/')) {
    return 'detail';
  }

  if (
    route === '/profile' ||
    route === '/author' ||
    route.startsWith('/author/drafts/') ||
    route === '/moderation' ||
    route === '/favorites' ||
    route === '/filters' ||
    route.startsWith('/dish-list/')
  ) {
    return 'stack';
  }

  if (['/login', '/register', '/choose-language'].includes(route)) {
    return 'vertical';
  }

  return 'default';
};

const getTransforms = (preset: TransitionPreset, isBack: boolean) => {
  switch (preset) {
    case 'detail':
      return {
        enterFrom: isBack
          ? 'translate3d(0, -4%, 0) scale(0.99)'
          : 'translate3d(0, 100%, 0)',
        leaveTo: isBack
          ? 'translate3d(0, 100%, 0)'
          : 'translate3d(0, -3%, 0) scale(0.99)',
      };
    case 'stack':
      return {
        enterFrom: isBack
          ? 'translate3d(-24%, 0, 0)'
          : 'translate3d(100%, 0, 0)',
        leaveTo: isBack ? 'translate3d(100%, 0, 0)' : 'translate3d(-24%, 0, 0)',
      };
    case 'vertical':
      return {
        enterFrom: isBack
          ? 'translate3d(0, -16px, 0)'
          : 'translate3d(0, 24px, 0)',
        leaveTo: isBack
          ? 'translate3d(0, 24px, 0)'
          : 'translate3d(0, -16px, 0)',
      };
    default:
      return {
        enterFrom: isBack
          ? 'translate3d(-12%, 0, 0)'
          : 'translate3d(12%, 0, 0)',
        leaveTo: isBack ? 'translate3d(12%, 0, 0)' : 'translate3d(-12%, 0, 0)',
      };
  }
};

export const pageTransitionAnimation = (
  _baseEl: HTMLElement,
  options: TransitionOptions,
) => {
  const enteringEl = options.enteringEl;
  const leavingEl = options.leavingEl;
  const isBack = options.direction === 'back';
  const route = (isBack ? leavingEl : enteringEl)?.dataset.route;
  const preset = getPreset(route);
  const { enterFrom, leaveTo } = getTransforms(preset, isBack);
  const duration = preset === 'detail' ? 440 : 400;

  const rootAnimation = createAnimation()
    .addElement(enteringEl)
    .fill('both')
    .duration(duration)
    .easing('cubic-bezier(0.22, 1, 0.36, 1)')
    .beforeAddWrite(() => {
      enteringEl.style.removeProperty('display');
      enteringEl.classList.remove('ion-page-hidden');
      enteringEl.removeAttribute('aria-hidden');
    })
    .beforeRemoveClass('ion-page-invisible')
    .beforeStyles({
      'backface-visibility': 'hidden',
      'will-change': 'transform, opacity',
    })
    .fromTo('transform', enterFrom, 'translate3d(0, 0, 0) scale(1)')
    .fromTo('opacity', isBack ? '0.92' : '0.98', '1')
    .afterClearStyles([
      'backface-visibility',
      'will-change',
      'opacity',
      'transform',
    ]);

  if (leavingEl && leavingEl !== enteringEl) {
    const leavingAnimation = createAnimation()
      .addElement(leavingEl)
      .beforeStyles({
        'backface-visibility': 'hidden',
        'will-change': 'transform, opacity',
      })
      .fromTo('transform', 'translate3d(0, 0, 0) scale(1)', leaveTo)
      .fromTo('opacity', '1', isBack ? '0.96' : '0.9')
      .afterClearStyles([
        'backface-visibility',
        'will-change',
        'opacity',
        'transform',
      ])
      .onFinish((currentStep) => {
        if (currentStep !== 1) {
          return;
        }

        leavingEl.style.setProperty('display', 'none');
        leavingEl.classList.add('ion-page-hidden');
        leavingEl.setAttribute('aria-hidden', 'true');
      });

    rootAnimation.addAnimation(leavingAnimation);
  }

  return rootAnimation;
};
