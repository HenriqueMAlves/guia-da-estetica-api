import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class MealService extends GenericService<Prisma.MealDelegate, Prisma.MealCreateInput, Prisma.MealUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).meal ?? (prisma as any).prisma?.meal);
    }

    override async findAll(query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                // food: true,
            },
        };

        return await super.findAll(filter);
    }

    override async findOne(id: string, query?: Record<string, any>) {
        const filter = {
            ...query,
            include: { 
                // food: true,
            },
        };

        return await super.findOne(id, filter);
    }
}