import { Module } from "@nestjs/common";
import { FoodController } from "./food.controller.js";
import { FoodService } from "./food.service.js";

@Module({
    imports: [],
    controllers: [FoodController],
    providers: [FoodService],
    exports: [FoodService],
})
export class FoodModule {};