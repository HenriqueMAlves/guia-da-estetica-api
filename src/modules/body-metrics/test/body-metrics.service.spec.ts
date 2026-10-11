import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { BodyMetricsService } from '../body-metrics.service.js';

const mockPrisma: any = {
    bodyMetrics: {
        findFirst: jest.fn(),
        aggregate: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

const bodyMetric = {
    id: 'uuid-metric',
    age: 25,
    height: 180,
    weight: 80,
    gender: 'MALE',
    waist: 85,
    neck: 40,
    hip: 90,
    userId: 'uuid-user',
    createdAt: new Date('2026-08-15T10:00:00Z'),
    updatedAt: new Date('2026-08-15T10:00:00Z'),
};

describe('BodyMetricsService', () => {
    let service: BodyMetricsService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new BodyMetricsService(mockPrisma);
    });

    describe('findUserAverage()', () => {
        it('should return average metrics within 7 days from the last record', async () => {
            const referenceDate = bodyMetric.createdAt;
            const limitDate = new Date(referenceDate);
            limitDate.setDate(referenceDate.getDate() - 7);

            mockPrisma.bodyMetrics.findFirst.mockResolvedValue({ createdAt: referenceDate });

            const mockAvg = {
                height: 180,
                weight: 80,
                waist: 85,
                neck: 40,
                hip: 90,
            };

            mockPrisma.bodyMetrics.aggregate.mockResolvedValue({
                _avg: mockAvg
            });

            const result = await service.findUserAverage(bodyMetric.userId);

            expect(mockPrisma.bodyMetrics.findFirst).toHaveBeenCalledWith({
                where: { userId: bodyMetric.userId },
                orderBy: { createdAt: 'desc' },
                select: { createdAt: true, gender: true },
            });

            expect(mockPrisma.bodyMetrics.aggregate).toHaveBeenCalledWith({
                where: {
                    userId: bodyMetric.userId,
                    createdAt: {
                        gte: limitDate,
                        lte: referenceDate,
                    },
                },
                _avg: {
                    height: true,
                    weight: true,
                    waist: true,
                    neck: true,
                    hip: true,
                },
            });

            expect(result?.data).toEqual(expect.objectContaining({ ...mockAvg, bodyFat: expect.any(Number) }));
        });

        it('should return empty response if no records found', async () => {
            mockPrisma.bodyMetrics.findFirst.mockResolvedValue(null);

            const result = await service.findUserAverage('uuid-user');

            expect(result?.data).toEqual(
                expect.objectContaining({})
            );
            expect(mockPrisma.bodyMetrics.aggregate).not.toHaveBeenCalled();
        });
    });

    describe('calculateBodyFat()', () => {
        it('should calculate body fat for MALE correctly', () => {
            const result = service.calculateBodyFat('MALE', 85, 40, 180);
            expect(typeof result).toBe('number');
            expect(result).toBeGreaterThan(0);
            expect(result.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2);
        });

        it('should calculate body fat for FEMALE correctly', () => {
            const result = service.calculateBodyFat('FEMALE', 75, 35, 165, 95);
            expect(typeof result).toBe('number');
            expect(result).toBeGreaterThan(0);
            expect(result.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2);
        });
    });
});