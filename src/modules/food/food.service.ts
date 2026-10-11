import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class FoodService extends GenericService<Prisma.FoodDelegate, Prisma.FoodCreateInput, Prisma.FoodUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).food ?? (prisma as any).prisma?.food);
    }
}