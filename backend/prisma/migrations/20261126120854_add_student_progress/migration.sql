BEGIN;

-- 1. Convert old roles to STUDENT / TEACHER / ADMIN
CREATE TYPE "UserRole_new" AS ENUM ('STUDENT', 'TEACHER', 'ADMIN');

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;

ALTER TABLE "User"
ALTER COLUMN "role" TYPE "UserRole_new"
USING (
  CASE
    WHEN "role"::text = 'ADMIN' THEN 'ADMIN'
    ELSE "type"::text
  END
)::"UserRole_new";

ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";

-- 2. Generate UUIDs while preserving old user IDs
CREATE TEMP TABLE user_id_map AS
SELECT id AS old_id, gen_random_uuid() AS new_id
FROM "User";

-- 3. Preserve course ownership
ALTER TABLE "Course" DROP CONSTRAINT "Course_teacherId_fkey";

ALTER TABLE "Course" ADD COLUMN "teacherId_new" UUID;

UPDATE "Course" c
SET "teacherId_new" = m.new_id
FROM user_id_map m
WHERE c."teacherId" = m.old_id;

-- 4. Prepare new user IDs and bio
ALTER TABLE "User"
ADD COLUMN "id_new" UUID,
ADD COLUMN "bio" TEXT NOT NULL DEFAULT '';

UPDATE "User" u
SET "id_new" = m.new_id
FROM user_id_map m
WHERE u.id = m.old_id;

ALTER TABLE "User"
ALTER COLUMN "id_new" SET NOT NULL;

ALTER TABLE "Course"
ALTER COLUMN "teacherId_new" SET NOT NULL;

-- 5. Replace old integer IDs
ALTER TABLE "Course" DROP COLUMN "teacherId";

ALTER TABLE "User" DROP CONSTRAINT "User_pkey";
ALTER TABLE "User" DROP COLUMN "id";

ALTER TABLE "User" RENAME COLUMN "id_new" TO "id";
ALTER TABLE "Course" RENAME COLUMN "teacherId_new" TO "teacherId";

ALTER TABLE "User" ADD CONSTRAINT "User_pkey" PRIMARY KEY ("id");

-- 6. Remove old type and temporary bio default
ALTER TABLE "User" DROP COLUMN "type";
ALTER TABLE "User" ALTER COLUMN "bio" DROP DEFAULT;

DROP TYPE "UserType";

-- 7. Restore teacher relationship
ALTER TABLE "Course"
ADD CONSTRAINT "Course_teacherId_fkey"
FOREIGN KEY ("teacherId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- 8. Create Friend table
CREATE TABLE "Friend" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "friendId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Friend_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Friend_userId_friendId_key"
ON "Friend"("userId", "friendId");

ALTER TABLE "Friend"
ADD CONSTRAINT "Friend_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Friend"
ADD CONSTRAINT "Friend_friendId_fkey"
FOREIGN KEY ("friendId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- 9. Create LessonProgress table
CREATE TABLE "LessonProgress" (
    "id" SERIAL NOT NULL,
    "studentId" UUID NOT NULL,
    "courseId" INTEGER NOT NULL,
    "progress" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LessonProgress_studentId_courseId_key"
ON "LessonProgress"("studentId", "courseId");

ALTER TABLE "LessonProgress"
ADD CONSTRAINT "LessonProgress_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LessonProgress"
ADD CONSTRAINT "LessonProgress_courseId_fkey"
FOREIGN KEY ("courseId") REFERENCES "Course"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
