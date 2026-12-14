import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class ExerciseService extends GenericService<Prisma.ExerciseDelegate, Prisma.ExerciseUncheckedCreateInput, Prisma.ExerciseUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).exercise ?? (prisma as any).prisma?.exercise);
    }

    protected override readonly writableFields = ['name', 'type', 'sets', 'reps', 'rest_time', 'observation', 'active'];

    protected override ownedBy(userId: string) {
        return { workout: { userId } };
    }

    protected override connectParent(userId: string, data: Prisma.ExerciseUncheckedCreateInput) {
        return { workout: { connect: { id: data.workoutId, userId } } };
    }

    override async findAll(userId: string, query?: Record<string, any>) {
        const exerciseFilter = {
            orderBy: {
                createdAt: 'asc'
            },
            ...query,
        };

        return super.findAll(userId, exerciseFilter);
    }
}