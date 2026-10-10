/*
  Warnings:

  - Added the required column `workout_id` to the `Exercise` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN     "workout_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "DailyWorkout" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "weekday" TEXT NOT NULL,
    "observation" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "DailyWorkout_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DailyWorkout" ADD CONSTRAINT "DailyWorkout_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_workout_id_fkey" FOREIGN KEY ("workout_id") REFERENCES "DailyWorkout"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
