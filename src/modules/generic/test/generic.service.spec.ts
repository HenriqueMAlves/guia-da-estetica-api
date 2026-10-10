import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { HttpException, HttpStatus } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { GenericService } from '../generic.service.js';

class TestService extends GenericService<any, any, any> {
  constructor(model: any) {
    super(model);
  }
}

const mockModel: any = {
  create: jest.fn(),
  findMany: jest.fn(),
  findUnique: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe('GenericService', () => {
  let service: TestService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TestService(mockModel);
  });

  describe('create()', () => {
    it('should return success when creating record', async () => {
      const dto = { name: 'test' };
      mockModel.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.create(dto);

      expect(result?.status).toBe('success');
      expect(result?.data).toHaveProperty('id', '1');
      expect(mockModel.create).toHaveBeenCalledWith({ data: dto });
    });

    it('should throw HttpException 400 on common error', async () => {
      mockModel.create.mockRejectedValue(new Error('Invalid data'));

      await expect(service.create({})).rejects.toThrow(HttpException);
      try {
        await service.create({});
      } catch (error: any) {
        expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });
  });

  describe('findAll()', () => {
    it('should convert query params take/skip to number', async () => {
      const dto = [{ id: '1', take: '10', skip: '5' }];
      mockModel.findMany.mockResolvedValue(dto);
      const result = await service.findAll({ take: dto[0].take, skip: dto[0].skip });

      expect(mockModel.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: parseInt(dto[0].take),
          skip: parseInt(dto[0].skip),
        }),
      );
      expect(result?.data[0].id).toBe('1');
    });

    it('should throw 500 if error contains "database"', async () => {
      mockModel.findMany.mockRejectedValue(new Error('database error'));

      try {
        await service.findAll();
      } catch (error: any) {
        expect(error.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(error.getResponse()['message']).toBe('Internal server error');
      }
    });
  });

  describe('findOne()', () => {
    it('should find record by id correctly', async () => {
      const dto = { id: 'uuid' };
      mockModel.findUnique.mockResolvedValue(dto);
      const result = await service.findOne(dto.id);

      expect(mockModel.findUnique).toHaveBeenCalledWith({
        where: { id: dto.id },
      });
      expect(result?.data.id).toBe('uuid');
    });
  });

  describe('update()', () => {
    it('should execute update with where id', async () => {
      const dto = { name: 'updated' };
      mockModel.update.mockResolvedValue({ id: '1', ...dto });

      const result = await service.update('1', dto);

      expect(mockModel.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: dto,
      });
      expect(result?.data.name).toBe('updated');
    });
  });

  describe('remove()', () => {
    it('should delete record by id', async () => {
      const dto = { id: '1' };
      mockModel.delete.mockResolvedValue({ id: dto.id });
      await service.remove(dto.id);

      expect(mockModel.delete).toHaveBeenCalledWith({
        where: { id: dto.id },
      });
    });
  });

  describe('encryptData()', () => {
    it('should generate a valid bcrypt hash', async () => {
      const pass = 'secret';
      const hash = await service.encryptData(pass);

      expect(hash).not.toBe(pass);
      const isValid = await bcrypt.compare(pass, hash);
      expect(isValid).toBe(true);
    });
  });
});