import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Prisma } from '../../../generated/prisma/client.js';
import { UserService } from '../users.service.js';
import { HttpException, HttpStatus } from '@nestjs/common';

const mockPrisma: any = {
    user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const createUser: Prisma.UserCreateInput = {
    name: 'Test',
    email: 'test@email.com',
    password: 'hashedPassword',
    active: true,
};

const updateUser: Prisma.UserUpdateInput = {
    name: 'Test Updated',
    email: 'test@email.com',
    password: 'hashedPassword',
    active: true,
};

const user = {
    id: 'uuid',
    ...createUser,
    createdAt: new Date(),
    updatedAt: new Date(),
}

describe('UserService', () => {
    let service: UserService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new UserService(mockPrisma);
    });

    describe('create()', () => {
        it('should call the service.create with the body data', async () => {
            mockPrisma.user.create.mockResolvedValue(user);

            const result = await service.create(user.id, createUser);
            expect(mockPrisma.user.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    ...createUser,
                    password: expect.any(String)
                })
            });
            expect(result?.data).toEqual({
                ...user,
                password: expect.any(String),
            });

        });

        it('should throw HttpException 400 on common error', async () => {
            mockPrisma.user.create.mockRejectedValue(new Error('Invalid data'));

            await expect(service.create(user.id, {} as any)).rejects.toThrow(HttpException);
            try {
                await service.create(user.id, {} as any);
            } catch (error: any) {
                expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
            }
        });
    });

    describe('findAll()', () => {
        it('should convert query params take/skip to number', async () => {
            mockPrisma.user.findMany.mockResolvedValue([user]);

            const query = { where: { id: user.id } };
            const result = await service.findAll(user.id, query);
            expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { AND: [{ id: user.id }, { id: user.id }] },
                }),
            );
            expect(result).toEqual(
                expect.objectContaining({
                    data: expect.arrayContaining([
                        expect.objectContaining({ id: user.id }),
                    ]),
                }),
            );
        });
    });

    describe('findOne()', () => {
        it('should find record by id correctly', async () => {
            mockPrisma.user.findUnique.mockResolvedValue(user);

            const result = await service.findOne(user.id, user.id);
            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: user.id, AND: { id: user.id } }
                })
            );
            expect(result?.data).toBe(user);
        });
    });

    describe('update()', () => {
        it('should execute update with where id', async () => {
            mockPrisma.user.update.mockResolvedValue(user);

            const result = await service.update(user.id, user.id, updateUser);
            expect(mockPrisma.user.update).toHaveBeenCalledWith({
                where: { id: user.id, AND: { id: user.id } },
                data: expect.objectContaining({
                    ...updateUser,
                    password: expect.any(String)
                })
            });
            expect(result?.data).toEqual({
                ...user,
                password: expect.any(String),
            });
        });
    });
});