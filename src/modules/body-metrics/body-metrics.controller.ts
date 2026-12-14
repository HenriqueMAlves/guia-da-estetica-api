import { Controller, Get } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { CurrentUserId } from '../auth/decorators/current-user-id.decorator.js';
import { GenericController } from '../generic/generic.controller.js';
import { BodyMetricsService } from './body-metrics.service.js';

@Controller('body-metrics')
export class BodyMetricsController extends GenericController<Prisma.BodyMetricsCreateInput, Prisma.BodyMetricsUpdateInput> {
  constructor(private readonly bodyMetricsService: BodyMetricsService) {
    super(bodyMetricsService);
  }

  @Get('user-average')
  findUserAverage(@CurrentUserId() userId: string) {
    return this.bodyMetricsService.findUserAverage(userId);
  }

}
