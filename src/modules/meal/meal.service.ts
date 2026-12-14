import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class MealService extends GenericService<Prisma.MealDelegate, Prisma.MealUncheckedCreateInput, Prisma.MealUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).meal ?? (prisma as any).prisma?.meal);
    }

    protected override readonly writableFields = ['name', 'observation', 'active'];

    protected override ownedBy(userId: string) {
        return { diet: { userId } };
    }

    protected override connectParent(userId: string, data: Prisma.MealUncheckedCreateInput) {
        return { diet: { connect: { id: data.dietId, userId } } };
    }

    override async findAll(userId: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                foods: true,
            },
        };

        return await super.findAll(userId, filter);
    }

    override async findOne(userId: string, id: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                foods: true,
            },
        };

        return await super.findOne(userId, id, filter);
    }
}