import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class BodyMetricsService extends GenericService<Prisma.BodyMetricsDelegate, Prisma.BodyMetricsCreateInput, Prisma.BodyMetricsUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).bodyMetrics ?? (prisma as any).prisma?.bodyMetrics);
    }

    protected override readonly writableFields = ['age', 'height', 'weight', 'gender', 'waist', 'neck', 'hip'];

    protected override ownedBy(userId: string) {
        return { userId };
    }

    protected override connectParent(userId: string) {
        return { user: { connect: { id: userId } } };
    }

    async findUserAverage(userId: string) {
        try {
            const lastRecord = await this.prisma.bodyMetrics.findFirst({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                select: { createdAt: true, gender: true },
            });

            if (!lastRecord) {
                return super.buildSuccessResponse({});
            }

            const referenceDate = lastRecord.createdAt;
            const limitDate = new Date(referenceDate);
            limitDate.setDate(referenceDate.getDate() - 7);

            const aggregation = await this.prisma.bodyMetrics.aggregate({
                where: {
                    userId,
                    createdAt: {
                        gte: limitDate,
                        lte: referenceDate,
                    },
                },
                _avg: {
                    height: true,
                    weight: true,
                    waist: true,
                    neck: true,
                    hip: true,
                },
            });

            const data = {
                ...aggregation._avg,
                gender: lastRecord.gender,
                bodyFat: this.calculateBodyFat(
                    lastRecord.gender,
                    aggregation._avg.waist ?? 0,
                    aggregation._avg.neck ?? 0,
                    aggregation._avg.height ?? 0,
                    aggregation._avg.hip ?? 0
                ),
            }

            return super.buildSuccessResponse(data as unknown as Prisma.BodyMetricsDelegate);
        } catch (error) {
            super.buildErrorResponse(error);
        }
    }

    calculateBodyFat(
        gender: 'MALE' | 'FEMALE',
        waist: number,
        neck: number,
        height: number,
        hip?: number
    ): number {
        let bodyFat: number;

        if (gender === 'MALE') {
            bodyFat = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
        } else {
            const hipValue = hip ?? 0;
            bodyFat = 495 / (1.29579 - 0.35004 * Math.log10(waist + hipValue - neck) + 0.221 * Math.log10(height)) - 450;
        }

        return Number(bodyFat.toFixed(2));
    }
}