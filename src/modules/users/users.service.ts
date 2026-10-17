import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../database/prisma.service.js";
import { GenericService } from "../generic/generic.service.js";

@Injectable()
export class UserService extends GenericService<Prisma.UserDelegate, Prisma.UserCreateInput, Prisma.UserUpdateInput> {
    constructor(private readonly prisma: PrismaService) {
        super((prisma as any).user ?? (prisma as any).prisma?.user);
    }

    override async create(data: Prisma.UserCreateInput) {
        try {
            data.password = data.password
                ? await super.encryptData(data.password)
                : data.password;
            return super.create(data);
        } catch (error) {
            super.buildErrorResponse(error);
        }
    }

    override async findAll(query?: Record<string, any>) {
        const userFilter = {
            ...query,
            omit: {
                ...(query?.omit as Record<string, any>),
                password: true,
            },
            ordeBy: {
                name: 'asc'
            },
        };

        return super.findAll(userFilter);
    }

    override async findOne(id: string) {
        const userFilter = {
            omit: {
                password: true,
            },
        };

        return super.findOne(id, userFilter);
    }

    override async update(id: string, data: Prisma.UserUpdateInput) {
        try {
            data.password = data.password
                ? await super.encryptData(data.password as string)
                : data.password;
            return super.update(id, data);
        } catch (error) {
            super.buildErrorResponse(error);
        }
    }
}