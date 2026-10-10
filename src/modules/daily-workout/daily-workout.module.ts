import { Module } from "@nestjs/common";
import { DailyWorkoutController } from "./daily-workout.controller.js";
import { DailyWorkoutService } from "./daily-workout.service.js";

@Module({
    imports: [],
    controllers: [DailyWorkoutController],
    providers: [DailyWorkoutService],
    exports: [DailyWorkoutService],
})
export class DailyWorkoutModule {};