import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class UserService extends GenericService<Prisma.UserDelegate, Prisma.UserCreateInput, Prisma.UserUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).user ?? (prisma as any).prisma?.user);
    }

    protected override readonly writableFields = ['name', 'email', 'password', 'active'];

    protected override ownedBy(userId: string) {
        return { id: userId };
    }

    protected override connectParent() {
        return {};
    }

    override async create(userId: string, data: Prisma.UserCreateInput) {
        try {
            data.password = data.password
                ? await super.encryptData(data.password)
                : data.password;
            return super.create(userId, data);
        } catch (error) {
            super.buildErrorResponse(error);
        }
    }

    override async update(userId: string, id: string, data: Prisma.UserUpdateInput) {
        try {
            data.password = data.password
                ? await super.encryptData(data.password as string)
                : data.password;
            return super.update(userId, id, data);
        } catch (error) {
            super.buildErrorResponse(error);
        }
    }
}
