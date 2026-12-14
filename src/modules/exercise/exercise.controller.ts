import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { ExerciseService } from './exercise.service.js';

@Controller('exercise')
export class ExerciseController extends GenericController<Prisma.ExerciseUncheckedCreateInput, Prisma.ExerciseUpdateInput>{
  constructor(private readonly exerciseService: ExerciseService) { 
    super(exerciseService);
  }

}
