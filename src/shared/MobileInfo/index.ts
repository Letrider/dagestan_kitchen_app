export const safeAreaTop = parseInt(
  getComputedStyle(document.documentElement).getPropertyValue(
    'env(safe-area-inset-top)',
  ) || '0',
  10,
);
