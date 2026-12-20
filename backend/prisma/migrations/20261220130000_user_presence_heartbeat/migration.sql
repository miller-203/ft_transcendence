ALTER TABLE "User" ADD COLUMN "lastSeenAt" TIMESTAMP(3);
CREATE INDEX "User_lastSeenAt_idx" ON "User"("lastSeenAt");

UPDATE "User" SET "isOnline" = false, "lastSeenAt" = NULL WHERE "isOnline" = true;
