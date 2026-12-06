import { requestApi } from '../../../shared/hooks/api/api-client';
import {
  MonetizationCampaignType,
  MonetizationPlacementId,
} from './placements';

export type MonetizationEventType = 'impression' | 'click';

type TrackMonetizationEventInput = {
  placementId: MonetizationPlacementId;
  campaignId?: string;
  campaignType?: MonetizationCampaignType;
  eventType: MonetizationEventType;
  sponsorName?: string;
  ctaUrl?: string;
};

const trackingEnabled =
  import.meta.env.VITE_MONETIZATION_TRACKING_ENABLED !== 'false';

export const trackMonetizationEvent = async ({
  placementId,
  campaignId,
  campaignType,
  eventType,
  sponsorName,
  ctaUrl,
}: TrackMonetizationEventInput) => {
  if (!trackingEnabled || !campaignId) {
    return;
  }

  try {
    await requestApi(
      '/api/monetization/events',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          placementId,
          campaignId,
          campaignType,
          eventType,
          sponsorName,
          ctaUrl: ctaUrl && /^https?:\/\//.test(ctaUrl) ? ctaUrl : undefined,
        }),
      },
      { parseJson: false },
    );
  } catch {
    // Tracking should never block the user flow.
  }
};
