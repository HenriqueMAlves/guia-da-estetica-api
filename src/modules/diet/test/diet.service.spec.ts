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

describe('DietService', () => {
    let service: DietService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new DietService(mockPrisma);
    });

    describe('findAll()', () => {
        it('should find all workouts filtered by weekday', async () => {
            mockPrisma.diet.findMany.mockResolvedValue([diet]);

            const query = { where: { diet_goal: diet.diet_goal } };
            const result = await service.findAll(query);
            expect(result?.data).toEqual([diet]); 
        });
    });

    describe('findOne()', () => {
        it('should find a workout by id', async () => {
            mockPrisma.diet.findUnique.mockResolvedValue(diet);

            const result = await service.findOne(diet.id);
            expect(result?.data).toEqual(diet); 
        });
    });
});