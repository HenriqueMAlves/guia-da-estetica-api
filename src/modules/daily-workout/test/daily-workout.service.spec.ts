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
            const result = await service.findAll(query);
            expect(result?.data).toEqual([dailyWorkout]); 
        });
    });

    describe('findAll()', () => {
        it('should find a workout by id', async () => {
            mockPrisma.dailyWorkout.findMany.mockResolvedValue(dailyWorkout);

            const query = { where: { id: dailyWorkout.id } };
            const result = await service.findAll(query);
            expect(result?.data.id).toEqual(dailyWorkout.id); 
        });
    });

    describe('orderByWeekday()', () => {
        it('should ordenate workouts by weekday', async () => {
            const workout2 = { ...dailyWorkout, id: 'uuid2', weekday: 'ter' };
            const workout3 = { ...dailyWorkout, id: 'uuid3', weekday: 'qua' };
            mockPrisma.dailyWorkout.findMany.mockResolvedValue([workout3, dailyWorkout, workout2]);

            const result = await service.findAll();
            const ids = result?.data.map((i: any) => i.id);
            expect(ids).toEqual([dailyWorkout.id, workout2.id, workout3.id]); 
        });
    });
});