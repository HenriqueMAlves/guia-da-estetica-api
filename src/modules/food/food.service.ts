import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class FoodService extends GenericService<Prisma.FoodDelegate, Prisma.FoodUncheckedCreateInput, Prisma.FoodUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).food ?? (prisma as any).prisma?.food);
    }

    protected override readonly writableFields = ['name', 'quantity', 'weight', 'protein', 'fat', 'carb', 'kcal', 'active'];

    protected override ownedBy(userId: string) {
        return { meal: { diet: { userId } } };
    }

    protected override connectParent(userId: string, data: Prisma.FoodUncheckedCreateInput) {
        return { meal: { connect: { id: data.mealId, diet: { userId } } } };
    }
}