import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { DietService } from '../diet.service.js';

const mockPrisma: any = {
    diet: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const diet = {
    id: 'uuid',
	title: 'Test diet',
	diet_goal: 'DEFICIT',
	percent_goal: 15,
	observation: 'Test diet observation',
	active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
}

const userId = 'uuid-user';

describe('DietService', () => {
    let service: DietService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new DietService(mockPrisma);
    });

    describe('findAll()', () => {
        it('should find all diets filtered by diet_goal', async () => {
            mockPrisma.diet.findMany.mockResolvedValue([diet]);

            const query = { where: { diet_goal: diet.diet_goal } };
            const result = await service.findAll(userId, query);
            expect(result?.data).toEqual([diet]); 
        });
    });

    describe('findOne()', () => {
        it('should find a diet by id', async () => {
            mockPrisma.diet.findUnique.mockResolvedValue(diet);

            const result = await service.findOne(userId, diet.id);
            expect(result?.data).toEqual(diet); 
        });
    });

    describe('ownership', () => {
        it('should create the record under a parent owned by the user', async () => {
            mockPrisma.diet.create.mockResolvedValue({});

            await service.create(userId, { title: 'Test', userId: 'uuid-other' } as any);
            expect(mockPrisma.diet.create).toHaveBeenCalledWith({
                data: { title: 'Test', user: { connect: { id: userId } } },
            });
        });

        it('should only delete a record owned by the user', async () => {
            mockPrisma.diet.delete.mockResolvedValue({});

            await service.remove(userId, 'uuid');
            expect(mockPrisma.diet.delete).toHaveBeenCalledWith({
                where: { id: 'uuid', AND: { userId } },
            });
        });
    });
});
