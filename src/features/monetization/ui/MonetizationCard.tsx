import { useEffect, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import { MonetizationPlacementCard, trackMonetizationEvent } from '../model';
import s from './MonetizationCard.module.scss';

type MonetizationCardProps = {
  card: MonetizationPlacementCard;
  className?: string;
};

export const MonetizationCard = ({
  card,
  className,
}: MonetizationCardProps) => {
  const history = useHistory();
  const cardRef = useRef<HTMLElement | null>(null);
  const classNames = [
    s.card,
    s[card.variant],
    s[card.tone],
    card.fullSpan ? s.fullSpan : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    const element = cardRef.current;

    if (!element || !card.campaignId) {
      return;
    }

    let hasTracked = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (
          !entry?.isIntersecting ||
          entry.intersectionRatio < 0.55 ||
          hasTracked
        ) {
          return;
        }

        hasTracked = true;
        void trackMonetizationEvent({
          placementId: card.placementId,
          campaignId: card.campaignId,
          campaignType: card.campaignType,
          eventType: 'impression',
          sponsorName: card.sponsorName,
          ctaUrl: card.ctaUrl,
        });
        observer.disconnect();
      },
      { threshold: [0.55] },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    card.campaignId,
    card.campaignType,
    card.ctaUrl,
    card.placementId,
    card.sponsorName,
  ]);

  const handleInternalCtaClick = () => {
    if (!card.ctaUrl) {
      return;
    }

    void trackMonetizationEvent({
      placementId: card.placementId,
      campaignId: card.campaignId,
      campaignType: card.campaignType,
      eventType: 'click',
      sponsorName: card.sponsorName,
      ctaUrl: card.ctaUrl,
    });
    history.push(card.ctaUrl);
  };

  const handleExternalCtaClick = () => {
    void trackMonetizationEvent({
      placementId: card.placementId,
      campaignId: card.campaignId,
      campaignType: card.campaignType,
      eventType: 'click',
      sponsorName: card.sponsorName,
      ctaUrl: card.ctaUrl,
    });
  };

  const isExternalCta = Boolean(
    card.ctaUrl && /^https?:\/\//.test(card.ctaUrl),
  );

  return (
    <aside ref={cardRef} className={classNames} aria-label={card.badge}>
      <div className={s.copy}>
        <div className={s.badges}>
          <span className={s.badge}>{card.badge}</span>
          {card.demoBadge ? (
            <span className={s.demoBadge}>{card.demoBadge}</span>
          ) : null}
          {card.sponsorName ? (
            <span className={s.sponsor}>{card.sponsorName}</span>
          ) : null}
        </div>
        <h3>{card.title}</h3>
        <p>{card.description}</p>
        <div className={s.footer}>
          {card.meta ? <span className={s.meta}>{card.meta}</span> : null}
          {card.ctaUrl && card.ctaLabel && isExternalCta ? (
            <a
              className={`${s.cta} ${s.ctaLink}`}
              href={card.ctaUrl}
              target="_blank"
              rel="noreferrer sponsored"
              onClick={handleExternalCtaClick}
            >
              {card.ctaLabel}
            </a>
          ) : null}
          {card.ctaUrl && card.ctaLabel && !isExternalCta ? (
            <button
              type="button"
              className={`${s.cta} ${s.ctaButton}`}
              onClick={handleInternalCtaClick}
            >
              {card.ctaLabel}
            </button>
          ) : null}
          {!card.ctaUrl && card.ctaLabel ? (
            <span className={`${s.cta} ${s.ctaMuted}`}>{card.ctaLabel}</span>
          ) : null}
        </div>
      </div>
      <div className={s.media}>
        <img src={card.imageSrc} alt="" loading="lazy" />
      </div>
    </aside>
  );
};
