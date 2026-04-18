-- Convert reactions from enum type to numeric 1-5 rating scale.
ALTER TABLE "Reaction" ADD COLUMN "rating" INTEGER NOT NULL DEFAULT 3;

UPDATE "Reaction"
SET "rating" = CASE "type"
  WHEN 'like' THEN 3
  WHEN 'love' THEN 4
  WHEN 'fire' THEN 5
  ELSE 3
END;

ALTER TABLE "Reaction" DROP COLUMN "type";
DROP TYPE IF EXISTS "ReactionType";
