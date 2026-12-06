CREATE UNIQUE INDEX "AuthorProfile_displayName_normalized_key"
ON "AuthorProfile" (LOWER(TRIM("displayName")));
