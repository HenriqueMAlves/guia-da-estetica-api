import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class DietService extends GenericService<Prisma.DietDelegate, Prisma.DietCreateInput, Prisma.DietUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).diet ?? (prisma as any).prisma?.diet);
    }

    protected override readonly writableFields = ['title', 'diet_goal', 'percent_goal', 'observation', 'active'];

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
                meals: {
                    include: {
                        foods: true,
                    },
                },
            },
        };

        return await super.findAll(userId, filter);
    }

    override async findOne(userId: string, id: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                meals: {
                    include: {
                        foods: true,
                    },
                },
            },
        };

        return await super.findOne(userId, id, filter);
    }
}