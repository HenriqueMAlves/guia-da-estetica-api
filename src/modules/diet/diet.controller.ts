import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { DietService } from './diet.service.js';

@Controller('diet')
export class DietController extends GenericController<Prisma.DietCreateInput, Prisma.DietUpdateInput>{
  constructor(private readonly dietService: DietService) { 
    super(dietService);
  }

}
