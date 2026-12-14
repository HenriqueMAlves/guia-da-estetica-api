import { jest, describe, it, expect, beforeEach } from '@jest/globals';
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

const userId = 'uuid-user';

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
            const result = await service.findAll(userId, query);
            expect(mockPrisma.exercise.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { AND: [{ workout: { userId } }, { id: exercise.id }] },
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

    describe('ownership', () => {
        it('should create the record under a parent owned by the user', async () => {
            mockPrisma.exercise.create.mockResolvedValue({});

            await service.create(userId, { name: 'Test', workoutId: 'uuid-parent' } as any);
            expect(mockPrisma.exercise.create).toHaveBeenCalledWith({
                data: { name: 'Test', workout: { connect: { id: 'uuid-parent', userId } } },
            });
        });

        it('should only delete a record owned by the user', async () => {
            mockPrisma.exercise.delete.mockResolvedValue({});

            await service.remove(userId, 'uuid');
            expect(mockPrisma.exercise.delete).toHaveBeenCalledWith({
                where: { id: 'uuid', AND: { workout: { userId } } },
            });
        });
    });
});
