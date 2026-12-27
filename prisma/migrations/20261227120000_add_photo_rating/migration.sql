-- CreateTable
CREATE TABLE "PhotoRating" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "photoId" UUID NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PhotoRating_pkey" PRIMARY KEY ("id")
);

-- Prisma omejitve CHECK ne podpira, zato je dodana ročno
ALTER TABLE "PhotoRating" ADD CONSTRAINT "PhotoRating_score_check" CHECK ("score" BETWEEN 1 AND 5);

-- CreateIndex
CREATE INDEX "PhotoRating_photoId_score_idx" ON "PhotoRating"("photoId", "score");

-- CreateIndex
CREATE UNIQUE INDEX "PhotoRating_userId_photoId_key" ON "PhotoRating"("userId", "photoId");

-- AddForeignKey
ALTER TABLE "PhotoRating" ADD CONSTRAINT "PhotoRating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PhotoRating" ADD CONSTRAINT "PhotoRating_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "Photo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
