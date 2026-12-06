CREATE TABLE "RecipeImage" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "storage" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RecipeImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RecipeImage_userId_idx" ON "RecipeImage"("userId");
CREATE INDEX "Dish_imageUrl_idx" ON "Dish"("imageUrl");
CREATE INDEX "RecipeDraft_imageUrl_idx" ON "RecipeDraft"("imageUrl");
