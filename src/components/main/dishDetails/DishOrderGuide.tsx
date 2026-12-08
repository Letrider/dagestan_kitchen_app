import s from '@/pages/Dish.module.scss';
import { fetchDishById } from '@/entities/dish/api';
import { productsByLang } from '@/entities/dish/model/products';
import { useI18nLanguage } from '@/shared/hooks/use-i18n-language';
import { i18n } from '@/shared/i18n/i18n';
import { DishType, Languages } from '@/shared/types';
import { localizeCategoryList } from '@/shared/utils/dish-localization';
import { useIonViewWillLeave } from '@ionic/react';
import { useEffect, useRef, useState } from 'react';

type DishOrderGuideProps = {
  dish: DishType;
};

export const DishOrderGuide = ({ dish }: DishOrderGuideProps) => {
  const language = useI18nLanguage();
  const [remotePhrase, setRemotePhrase] = useState<{
    dishId: string;
    phrase: string | null;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const activeUtterance = useRef<SpeechSynthesisUtterance | null>(null);
  const categoryHint = localizeCategoryList(dish.categories.slice(0, 2)).join(
    ', ',
  );
  const russianName =
    language === Languages.ru
      ? dish.name
      : productsByLang.ru.find((item) => item.id === dish.id)?.name;
  const immediatePhrase =
    dish.orderPhraseRu?.trim() ||
    (russianName ? `Здравствуйте, можно ${russianName.toLowerCase()}?` : null);
  const russianOrderPhrase =
    immediatePhrase ??
    (remotePhrase?.dishId === dish.id ? remotePhrase.phrase : null);
  const isLoadingPhrase =
    !immediatePhrase && remotePhrase?.dishId !== dish.id;
  const hasSpeechSupport =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';
  const russianVoice = voices.find((voice) => /^ru(?:-|$)/i.test(voice.lang));

  useIonViewWillLeave(() => {
    if (activeUtterance.current) {
      activeUtterance.current = null;
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  });

  useEffect(() => {
    if (immediatePhrase) return;

    let active = true;
    void fetchDishById(dish.id, 'ru')
      .then((russianDish) => {
        if (active) {
          setRemotePhrase({
            dishId: dish.id,
            phrase:
              russianDish.orderPhraseRu?.trim() ||
              `Здравствуйте, можно ${russianDish.name.toLowerCase()}?`,
          });
        }
      })
      .catch(() => {
        if (active) setRemotePhrase({ dishId: dish.id, phrase: null });
      });

    return () => {
      active = false;
    };
  }, [dish.id, immediatePhrase]);

  useEffect(() => {
    if (!hasSpeechSupport) return;
    const synthesis = window.speechSynthesis;
    const refreshVoices = () => setVoices(synthesis.getVoices());
    refreshVoices();
    synthesis.addEventListener('voiceschanged', refreshVoices);
    return () => {
      synthesis.removeEventListener('voiceschanged', refreshVoices);
      if (activeUtterance.current) {
        activeUtterance.current = null;
        synthesis.cancel();
      }
    };
  }, [hasSpeechSupport]);

  useEffect(() => {
    if (activeUtterance.current) {
      activeUtterance.current = null;
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
    setSpeechError(false);
  }, [russianOrderPhrase]);

  const playPhrase = () => {
    if (!russianOrderPhrase || !russianVoice || !hasSpeechSupport) return;
    setSpeechError(false);
    try {
      const utterance = new SpeechSynthesisUtterance(russianOrderPhrase);
      utterance.lang = 'ru-RU';
      utterance.voice = russianVoice;
      utterance.onend = () => {
        if (activeUtterance.current === utterance) {
          activeUtterance.current = null;
          setIsPlaying(false);
        }
      };
      utterance.onerror = () => {
        if (activeUtterance.current === utterance) {
          activeUtterance.current = null;
          setIsPlaying(false);
          setSpeechError(true);
        }
      };
      activeUtterance.current = utterance;
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      activeUtterance.current = null;
      setIsPlaying(false);
      setSpeechError(true);
    }
  };

  const stopPhrase = () => {
    activeUtterance.current = null;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  return (
    <section className={s.orderGuide}>
      <div>
        <span>{i18n.orderGuideBadge}</span>
        <h2>{i18n.orderGuideTitle}</h2>
      </div>
      <p>{i18n.orderGuideText.replace('{dish}', dish.name)}</p>
      <div className={s.orderPhrase}>
        <strong>{i18n.orderGuidePhraseLabel}</strong>
        {russianOrderPhrase ? (
          <q lang="ru">{russianOrderPhrase}</q>
        ) : (
          <p role="status">
            {isLoadingPhrase
              ? i18n.orderGuideLoading
              : i18n.orderGuideRussianUnavailable}
          </p>
        )}
        <small>{i18n.orderGuidePhraseHint}</small>
        <button
          type="button"
          className={s.orderPlayButton}
          onClick={isPlaying ? stopPhrase : playPhrase}
          disabled={!russianOrderPhrase || !russianVoice || !hasSpeechSupport}
        >
          {isPlaying ? i18n.orderGuideStop : i18n.orderGuidePlay}
        </button>
        {(!hasSpeechSupport || !russianVoice) && (
          <small role="status">{i18n.orderGuideSpeechUnavailable}</small>
        )}
        {speechError && <small role="alert">{i18n.orderGuideSpeechError}</small>}
      </div>
      {categoryHint && (
        <p className={s.orderHint}>
          {i18n.orderGuideHint.replace('{categories}', categoryHint)}
        </p>
      )}
    </section>
  );
};
