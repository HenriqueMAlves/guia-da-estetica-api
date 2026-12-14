import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { DailyWorkoutService } from '../daily-workout.service.js';

const mockPrisma: any = {
    dailyWorkout: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const dailyWorkout = {
    id: 'uuid',
    title: 'Test',
    weekday: 'seg',
    observation: 'Test observation',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
}

const userId = 'uuid-user';

describe('DailyWorkoutService', () => {
    let service: DailyWorkoutService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new DailyWorkoutService(mockPrisma);
    });

    describe('findAll()', () => {
        it('should find all workouts filtered by weekday', async () => {
            mockPrisma.dailyWorkout.findMany.mockResolvedValue([dailyWorkout]);

            const query = { where: { weekday: dailyWorkout.weekday } };
            const result = await service.findAll(userId, query);
            expect(result?.data).toEqual([dailyWorkout]); 
        });
    });

    describe('findOne()', () => {
        it('should find a workout by id', async () => {
            mockPrisma.dailyWorkout.findUnique.mockResolvedValue(dailyWorkout);

            const result = await service.findOne(userId, dailyWorkout.id);
            expect(result?.data).toEqual(dailyWorkout); 
        });
    });

    describe('orderByWeekday()', () => {
        it('should ordenate workouts by weekday', async () => {
            const workout2 = { ...dailyWorkout, id: 'uuid2', weekday: 'ter' };
            const workout3 = { ...dailyWorkout, id: 'uuid3', weekday: 'qua' };
            mockPrisma.dailyWorkout.findMany.mockResolvedValue([workout3, dailyWorkout, workout2]);

            const result = await service.findAll(userId);
            const ids = result?.data.map((i: any) => i.id);
            expect(ids).toEqual([dailyWorkout.id, workout2.id, workout3.id]); 
        });
    });

    describe('ownership', () => {
        it('should create the record under a parent owned by the user', async () => {
            mockPrisma.dailyWorkout.create.mockResolvedValue({});

            await service.create(userId, { title: 'Test', userId: 'uuid-other' } as any);
            expect(mockPrisma.dailyWorkout.create).toHaveBeenCalledWith({
                data: { title: 'Test', user: { connect: { id: userId } } },
            });
        });

        it('should only delete a record owned by the user', async () => {
            mockPrisma.dailyWorkout.delete.mockResolvedValue({});

            await service.remove(userId, 'uuid');
            expect(mockPrisma.dailyWorkout.delete).toHaveBeenCalledWith({
                where: { id: 'uuid', AND: { userId } },
            });
        });
    });
});
