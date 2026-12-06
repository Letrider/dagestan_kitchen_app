const formatRecipeNumber = (value: number) => {
  if (Number.isInteger(value)) {
    return String(value);
  }

  return value.toFixed(1).replace('.0', '');
};

export const scaleIngredientLine = (line: string, factor: number) =>
  line.replace(
    /(\d+(?:[.,]\d+)?)(\s*[–-]\s*(\d+(?:[.,]\d+)?))?/g,
    (match, firstRaw, _rangePart, secondRaw, offset, source) => {
      const after = source.slice(offset + match.length).trimStart();

      if (after.startsWith('°')) {
        return match;
      }

      const first = Number(String(firstRaw).replace(',', '.'));
      const scaledFirst = formatRecipeNumber(first * factor);

      if (!secondRaw) {
        return scaledFirst;
      }

      const second = Number(String(secondRaw).replace(',', '.'));
      const scaledSecond = formatRecipeNumber(second * factor);

      return `${scaledFirst}–${scaledSecond}`;
    },
  );

export const formatRecipeTimer = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const getSecondsPerRecipeStep = (
  totalMinutes: number | null,
  stepsCount: number,
) =>
  Math.max(
    60,
    Math.round(((totalMinutes ?? 30) * 60) / Math.max(1, stepsCount)),
  );

export const getRecipeStepSeconds = (
  totalMinutes: number | null,
  stepsCount: number,
  stepSeconds: readonly number[] | undefined,
  stepIndex: number,
) => {
  const stepSecond = stepSeconds?.[stepIndex];

  if (
    typeof stepSecond === 'number' &&
    Number.isFinite(stepSecond) &&
    stepSecond > 0
  ) {
    return Math.max(1, Math.round(stepSecond));
  }

  return getSecondsPerRecipeStep(totalMinutes, stepsCount);
};
