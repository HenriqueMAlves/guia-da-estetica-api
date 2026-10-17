import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class DietService extends GenericService<Prisma.DietDelegate, Prisma.DietCreateInput, Prisma.DietUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).diet ?? (prisma as any).prisma?.diet);
    }

    override async findAll(query?: Record<string, any>) {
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

        return await super.findAll(filter);
    }

    override async findOne(id: string, query?: Record<string, any>) {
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

        return await super.findOne(id, filter);
    }
}