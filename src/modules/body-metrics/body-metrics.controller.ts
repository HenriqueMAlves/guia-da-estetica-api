import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { BodyMetricsService } from './body-metrics.service.js';

@Controller('body-metrics')
export class BodyMetricsController extends GenericController<Prisma.BodyMetricsCreateInput, Prisma.BodyMetricsUpdateInput> {
  constructor(private readonly bodyMetricsService: BodyMetricsService) {
    super(bodyMetricsService);
  }

  @Get('user-average/:userId')
  findUserAverage(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.bodyMetricsService.findUserAverage(userId);
  }

}
