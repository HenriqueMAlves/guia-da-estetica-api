import { Module } from "@nestjs/common";
import { MealController } from "./meal.controller.js";
import { MealService } from "./meal.service.js";

@Module({
    imports: [],
    controllers: [MealController],
    providers: [MealService],
    exports: [MealService],
})
export class MealModule {};