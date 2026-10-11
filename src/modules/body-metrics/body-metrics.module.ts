import { Module } from "@nestjs/common";
import { BodyMetricsController } from "./body-metrics.controller.js";
import { BodyMetricsService } from "./body-metrics.service.js";

@Module({
    imports: [],
    controllers: [BodyMetricsController],
    providers: [BodyMetricsService],
    exports: [BodyMetricsService],
})
export class BodyMetricsModule {};