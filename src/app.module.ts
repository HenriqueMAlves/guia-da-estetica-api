import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/databse.module.js';
import { UserModule } from './modules/users/users.module.js';
import { ExerciseModule } from './modules/exercise/exercise.module.js';
import { DailyWorkoutModule } from './modules/daily-workout/daily-workout.module.js';
import { DietModule } from './modules/diet/diet.module.js';
import { MealModule } from './modules/meal/meal.module.js';
import { FoodModule } from './modules/food/food.module.js';
import { BodyMetricsModule } from './modules/body-metrics/body-metrics.module.js';

@Module({
  imports: [
    DatabaseModule, 
    UserModule,
    ExerciseModule,
    DailyWorkoutModule,
    DietModule,
    MealModule,
    FoodModule,
    BodyMetricsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
