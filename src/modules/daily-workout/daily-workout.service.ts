import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";
import { IStandardResponse } from "../generic/types.js";

@Injectable()
export class DailyWorkoutService extends GenericService<Prisma.DailyWorkoutDelegate, Prisma.DailyWorkoutCreateInput, Prisma.DailyWorkoutUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).dailyWorkout ?? (prisma as any).prisma?.dailyWorkout);
    }

    protected override readonly writableFields = ['title', 'weekday', 'observation', 'active'];

    protected override ownedBy(userId: string) {
        return { userId };
    }

    protected override connectParent(userId: string) {
        return { user: { connect: { id: userId } } };
    }

    override async findAll(userId: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                exercises: true,
            },
        };

        return this.orderByWeekday(await super.findAll(userId, filter));
    }

    override async findOne(userId: string, id: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                exercises: true,
            },
        };

        return await super.findOne(userId, id, filter);
    }

    private orderByWeekday(response?: IStandardResponse<any>) {
        const weekdayOrder: Record<string, number> = {
            'seg': 1, 'ter': 2, 'qua': 3, 'qui': 4, 'sex': 5, 'sab': 6, 'dom': 7
        };

        if (response && Array.isArray(response.data)) {
            response.data = [...response.data].sort((a: any, b: any) => {
                const aWeekday = String(a?.weekday ?? '').toLowerCase();
                const bWeekday = String(b?.weekday ?? '').toLowerCase();

                return (weekdayOrder[aWeekday] || 99) - (weekdayOrder[bWeekday] || 99);
            });
        }

        return response;
    }
}