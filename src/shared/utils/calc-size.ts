export const vh = (px: number, baseHeight: number = 874): string => {
  return `${(px / baseHeight) * 100}vh`;
};

export const vw = (px: number, baseWidth: number = 402): string => {
  return `${(px / baseWidth) * 100}vw`;
};
