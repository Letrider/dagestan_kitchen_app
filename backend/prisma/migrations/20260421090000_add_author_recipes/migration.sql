ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'user';

CREATE TABLE "AuthorProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "bio" TEXT,
    "avatarUrl" TEXT,
    "links" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuthorProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RecipeDraft" (
    "id" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "publishedDishId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "name" TEXT NOT NULL,
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "time" INTEGER,
    "imgClass" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT,
    "info" TEXT,
    "steps" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stepSeconds" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "ingredients" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "orderPhraseRu" TEXT,
    "persons" INTEGER,
    "size" TEXT,
    "translations" JSONB,
    "moderatorComment" TEXT,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecipeDraft_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RecipeModerationEvent" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "moderatorId" TEXT,
    "action" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecipeModerationEvent_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Dish" ADD COLUMN "sourceType" TEXT NOT NULL DEFAULT 'curated';
ALTER TABLE "Dish" ADD COLUMN "authorId" TEXT;

CREATE UNIQUE INDEX "AuthorProfile_userId_key" ON "AuthorProfile"("userId");
CREATE INDEX "Dish_authorId_idx" ON "Dish"("authorId");
CREATE INDEX "Dish_sourceType_idx" ON "Dish"("sourceType");
CREATE INDEX "RecipeDraft_authorId_idx" ON "RecipeDraft"("authorId");
CREATE INDEX "RecipeDraft_userId_idx" ON "RecipeDraft"("userId");
CREATE INDEX "RecipeDraft_status_idx" ON "RecipeDraft"("status");
CREATE INDEX "RecipeModerationEvent_draftId_idx" ON "RecipeModerationEvent"("draftId");
CREATE INDEX "RecipeModerationEvent_moderatorId_idx" ON "RecipeModerationEvent"("moderatorId");
CREATE INDEX "RecipeModerationEvent_action_idx" ON "RecipeModerationEvent"("action");

ALTER TABLE "Dish" ADD CONSTRAINT "Dish_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "AuthorProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuthorProfile" ADD CONSTRAINT "AuthorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecipeDraft" ADD CONSTRAINT "RecipeDraft_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "AuthorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecipeDraft" ADD CONSTRAINT "RecipeDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecipeModerationEvent" ADD CONSTRAINT "RecipeModerationEvent_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "RecipeDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecipeModerationEvent" ADD CONSTRAINT "RecipeModerationEvent_moderatorId_fkey" FOREIGN KEY ("moderatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
