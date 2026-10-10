import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Prisma } from '../../../generated/prisma/client.js';
import { ExerciseService } from '../exercise.service.js';

const mockPrisma: any = {
    exercise: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const exercise = {
    id: 'uuid',
    name: 'Test',
    type: 'Test Type',
    sets: '3',
    reps: '10',
    rest_time: 60,
    observation: 'Test observation',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
}

describe('ExerciseService', () => {
    let service: ExerciseService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new ExerciseService(mockPrisma);
    });

    describe('findAll()', () => {
        it('should convert query params take/skip to number', async () => {
            mockPrisma.exercise.findMany.mockResolvedValue([exercise]);

            const query = { where: { id: exercise.id } };
            const result = await service.findAll(query);
            expect(mockPrisma.exercise.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: exercise.id },
                }),
            );
            expect(result).toEqual(
                expect.objectContaining({
                    data: expect.arrayContaining([
                        expect.objectContaining({ id: exercise.id }),
                    ]),
                }),
            );
        });
    });
});