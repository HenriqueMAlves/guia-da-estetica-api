-- CreateEnum
CREATE TYPE "DietGoal" AS ENUM ('SURPLUS', 'DEFICIT', 'MAINTENANCE');

-- CreateTable
CREATE TABLE "Diet" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "diet_goal" "DietGoal" NOT NULL,
    "percent_goal" INTEGER NOT NULL,
    "observation" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "Diet_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Diet" ADD CONSTRAINT "Diet_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
