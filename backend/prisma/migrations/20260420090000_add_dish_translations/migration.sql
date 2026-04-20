ALTER TABLE "Dish" ADD COLUMN "orderPhraseRu" TEXT;

CREATE TABLE "DishTranslation" (
  "id" TEXT NOT NULL,
  "dishId" TEXT NOT NULL,
  "language" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "info" TEXT,
  "steps" TEXT[],
  "ingredients" TEXT[],

  CONSTRAINT "DishTranslation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DishTranslation_dishId_language_key" ON "DishTranslation"("dishId", "language");
CREATE INDEX "DishTranslation_language_idx" ON "DishTranslation"("language");
CREATE INDEX "DishTranslation_dishId_idx" ON "DishTranslation"("dishId");

ALTER TABLE "DishTranslation"
  ADD CONSTRAINT "DishTranslation_dishId_fkey"
  FOREIGN KEY ("dishId") REFERENCES "Dish"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
