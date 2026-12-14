import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { FoodService } from './food.service.js';

@Controller('food')
export class FoodController extends GenericController<Prisma.FoodUncheckedCreateInput, Prisma.FoodUpdateInput>{
  constructor(private readonly foodService: FoodService) { 
    super(foodService);
  }

}
