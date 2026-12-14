import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { MealService } from './meal.service.js';

@Controller('meal')
export class MealController extends GenericController<Prisma.MealUncheckedCreateInput, Prisma.MealUpdateInput>{
  constructor(private readonly mealService: MealService) { 
    super(mealService);
  }

}
