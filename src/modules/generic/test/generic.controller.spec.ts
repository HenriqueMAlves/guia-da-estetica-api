import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { GenericController } from '../generic.controller.js';

class TestController extends GenericController<any, any> {
    constructor(service: any) {
        super(service);
    }
}

const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
};

describe('GenericController', () => {
    let controller: TestController;

    beforeEach(() => {
        jest.clearAllMocks();
        controller = new TestController(mockService);
    });

    describe('create()', () => {
        it('should call the service.create with the body data', async () => {
            const dto = { name: 'test' };
            mockService.create.mockResolvedValue({ status: 'success', data: { id: '1', ...dto } });

            const result = await controller.create(dto);
            expect(mockService.create).toHaveBeenCalledWith(dto);
            expect(result).toEqual({ status: 'success', data: { id: '1', ...dto } });
        });
    });

    describe('findAll()', () => {
        it('should parse the JSON filter from the query string', async () => {
            const filter = JSON.stringify({ where: { active: true } });
            mockService.findAll.mockResolvedValue({ status: 'success', data: [] });
            
            const result = await controller.findAll(filter);
            expect(mockService.findAll).toHaveBeenCalledWith({
                where: { active: true },
            });
            expect(result).toEqual({ status: 'success', data: [] });
        });

        it('should pass an empty object if the filter is omitted', async () => {
            mockService.findAll.mockResolvedValue({ status: 'success', data: [] });
            
            const result = await controller.findAll();
            expect(mockService.findAll).toHaveBeenCalledWith({});
            expect(result).toEqual({ status: 'success', data: [] });
        });
    });

    describe('findOne()', () => {
        it('should call the service.findOne with the provided ID', async () => {
            const id = 'uuid';
            mockService.findOne.mockResolvedValue({ status: 'success', data: { id } });

            const result = await controller.findOne(id);
            expect(mockService.findOne).toHaveBeenCalledWith(id);
            expect(result).toEqual({ status: 'success', data: { id } });
        });
    });

    describe('update()', () => {
        it('should call the service.update with ID and Body', async () => {
            const id = 'uuid';
            const dto = { name: 'updated' };
            mockService.update.mockResolvedValue({ status: 'success', data: { id, ...dto } });
            
            const result = await controller.update(id, dto);
            expect(mockService.update).toHaveBeenCalledWith(id, dto);
            expect(result).toEqual({ status: 'success', data: { id, ...dto } });
        });
    });

    describe('remove()', () => {
        it('should call the service.remove with the provided ID', async () => {
            const id = 'uuid';
            mockService.remove.mockResolvedValue({ status: 'success' });
            
            const result = await controller.remove(id);
            expect(mockService.remove).toHaveBeenCalledWith(id);
            expect(result).toEqual({ status: 'success' });
        });
    });
});