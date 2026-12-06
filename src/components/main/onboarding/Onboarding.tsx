import React, { useMemo, useState } from 'react';
import { LogoIcon } from '../../icons/LogoIcon/LogoIcon';
import s from './Onboarding.module.scss';

type OnboardingProps = {
  onFinish: () => void;
};

type OnboardingSlide = {
  title: string;
  description: string;
};

const slides: OnboardingSlide[] = [
  {
    title: 'Здравствуйте!',
    description:
      'Вы сможете открыть мир вкусов дагестанской кухни и окунуться в богатство его традиций.',
  },
  {
    title: 'Более 50 рецептов',
    description: 'Найдите рецепты популярных Дагестанских блюд',
  },
  {
    title: 'Быстрый поиск',
    description: 'Очень быстрый поиск блюда с помощью удобного фильтра',
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlide = useMemo(
    () => slides[currentIndex] ?? slides[0]!,
    [currentIndex],
  );
  const isLastSlide = currentIndex === slides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      onFinish();
      return;
    }

    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <div className={s.body}>
      <div className={s.logoContainer}>
        <LogoIcon />
      </div>

      <h1 className={s.title}>{currentSlide.title}</h1>

      <div className={s.card}>
        <div className={s.progress}>
          {slides.map((slide, index) => (
            <span
              key={slide.title}
              className={`${s.dot} ${index === currentIndex ? s.dotActive : ''}`}
            />
          ))}
        </div>

        <p className={s.description}>{currentSlide.description}</p>
      </div>

      <button type="button" className={s.nextButton} onClick={handleNext}>
        {isLastSlide ? 'Начать' : 'Далее'}
      </button>
    </div>
  );
};
