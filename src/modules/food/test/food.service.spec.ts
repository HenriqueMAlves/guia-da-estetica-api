import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { FoodService } from '../food.service.js';

const mockPrisma: any = {
    food: {
        create: jest.fn(),
        delete: jest.fn(),
    },
};

const userId = 'uuid-user';

describe('FoodService', () => {
    let service: FoodService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new FoodService(mockPrisma);
    });

    describe('ownership', () => {
        it('should create the record under a parent owned by the user', async () => {
            mockPrisma.food.create.mockResolvedValue({});

            await service.create(userId, { name: 'Test', mealId: 'uuid-parent' } as any);
            expect(mockPrisma.food.create).toHaveBeenCalledWith({
                data: {
                    name: 'Test',
                    meal: { connect: { id: 'uuid-parent', diet: { userId } } },
                },
            });
        });

        it('should only delete a record owned by the user', async () => {
            mockPrisma.food.delete.mockResolvedValue({});

            await service.remove(userId, 'uuid');
            expect(mockPrisma.food.delete).toHaveBeenCalledWith({
                where: { id: 'uuid', AND: { meal: { diet: { userId } } } },
            });
        });
    });
});
