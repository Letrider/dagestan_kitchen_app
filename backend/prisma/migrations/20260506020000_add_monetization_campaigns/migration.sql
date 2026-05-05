CREATE TABLE "MonetizationCampaign" (
    "id" TEXT NOT NULL,
    "placementId" TEXT NOT NULL,
    "campaignType" TEXT NOT NULL DEFAULT 'house',
    "sponsorName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "meta" TEXT,
    "ctaLabel" TEXT,
    "ctaUrl" TEXT,
    "imageUrl" TEXT NOT NULL,
    "tone" TEXT NOT NULL DEFAULT 'sky',
    "variant" TEXT NOT NULL DEFAULT 'feed',
    "fullSpan" BOOLEAN NOT NULL DEFAULT false,
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "cities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "priority" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonetizationCampaign_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MonetizationCampaign_placementId_isActive_priority_idx"
ON "MonetizationCampaign"("placementId", "isActive", "priority");

CREATE INDEX "MonetizationCampaign_startsAt_endsAt_idx"
ON "MonetizationCampaign"("startsAt", "endsAt");
