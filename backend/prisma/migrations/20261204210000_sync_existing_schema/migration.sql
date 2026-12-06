BEGIN;

-- Restore UserType
CREATE TYPE "UserType" AS ENUM ('STUDENT', 'TEACHER');

ALTER TABLE "User" ADD COLUMN "type" "UserType";

-- Preserve existing user types
UPDATE "User"
SET "type" = "role"::text::"UserType"
WHERE "role"::text IN ('STUDENT', 'TEACHER');

-- Update UserRole
CREATE TYPE "UserRole_new" AS ENUM ('USER', 'MODERATOR', 'ADMIN');

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "User"
ALTER COLUMN "role" TYPE "UserRole_new"
USING (
    CASE
        WHEN "role"::text = 'ADMIN' THEN 'ADMIN'
        ELSE 'USER'
    END
)::"UserRole_new";

ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";

ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';

-- Add online status
ALTER TABLE "User"
ADD COLUMN "isOnline" BOOLEAN NOT NULL DEFAULT true;

-- Add course timestamps
ALTER TABLE "Course"
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Restore Report foreign keys
ALTER TABLE "Report"
ADD CONSTRAINT "Report_reporterId_fkey"
FOREIGN KEY ("reporterId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Report"
ADD CONSTRAINT "Report_reportedUserId_fkey"
FOREIGN KEY ("reportedUserId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;