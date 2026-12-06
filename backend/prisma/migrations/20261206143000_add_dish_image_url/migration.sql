ALTER TABLE "Dish" ADD COLUMN "imageUrl" TEXT;

UPDATE "Dish" AS dish
SET "imageUrl" = (
  SELECT draft."imageUrl"
  FROM "RecipeDraft" AS draft
  WHERE draft."publishedDishId" = dish."id" AND draft."imageUrl" IS NOT NULL
  ORDER BY draft."updatedAt" DESC
  LIMIT 1
)
WHERE dish."sourceType" = 'author';
