import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class ExerciseService extends GenericService<Prisma.ExerciseDelegate, Prisma.ExerciseCreateInput, Prisma.ExerciseUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).exercise ?? (prisma as any).prisma?.exercise);
    }

    override async findAll(query?: Record<string, any>) {
        const exerciseFilter = {
            ...query,
            ordeBy: {
                createdAt: 'asc'
            },
        };

        return super.findAll(exerciseFilter);
    }
}