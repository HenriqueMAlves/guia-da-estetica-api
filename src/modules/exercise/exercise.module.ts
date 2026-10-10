import { Module } from "@nestjs/common";
import { ExerciseController } from "./exercise.controller.js";
import { ExerciseService } from "./exercise.service.js";

@Module({
    imports: [],
    controllers: [ExerciseController],
    providers: [ExerciseService],
    exports: [ExerciseService],
})
export class ExerciseModule {};