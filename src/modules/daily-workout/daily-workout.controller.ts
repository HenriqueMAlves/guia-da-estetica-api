import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { DailyWorkoutService } from './daily-workout.service.js';

@Controller('daily-workout')
export class DailyWorkoutController extends GenericController<Prisma.DailyWorkoutCreateInput, Prisma.DailyWorkoutUpdateInput>{
  constructor(private readonly dailyWorkoutService: DailyWorkoutService) { 
    super(dailyWorkoutService);
  }

}
