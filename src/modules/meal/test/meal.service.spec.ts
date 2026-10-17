import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { MealService } from '../meal.service.js';

const mockPrisma: any = {
    meal: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const meal = {
    id: 'uuid',
	name: 'Test meal',
	observation: 'Test meal observation',
	active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
}

describe('MealService', () => {
    let service: MealService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new MealService(mockPrisma);
    });

    describe('findAll()', () => {
        it('should find all meals filtered by name', async () => {
            mockPrisma.meal.findMany.mockResolvedValue([meal]);

            const query = { where: { name: meal.name } };
            const result = await service.findAll(query);
            expect(result?.data).toEqual([meal]); 
        });
    });

    describe('findOne()', () => {
        it('should find a meal by id', async () => {
            mockPrisma.meal.findUnique.mockResolvedValue(meal);

            const result = await service.findOne(meal.id);
            expect(result?.data).toEqual(meal); 
        });
    });
});