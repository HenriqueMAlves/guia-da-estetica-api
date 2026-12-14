import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { HttpException, HttpStatus } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { GenericService } from '../generic.service.js';

class TestService extends GenericService<any, any, any> {
  constructor(model: any) {
    super(model);
  }

  protected override readonly writableFields = ['name'];

  protected override ownedBy(userId: string) {
    return { userId };
  }

  protected override connectParent(userId: string) {
    return { user: { connect: { id: userId } } };
  }
}

const userId = 'uuid-user';
const owner = { user: { connect: { id: userId } } };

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

      const result = await service.create(userId, dto);

      expect(result?.status).toBe('success');
      expect(result?.data).toHaveProperty('id', '1');
      expect(mockModel.create).toHaveBeenCalledWith({ data: { ...dto, ...owner } });
    });

    it('should ignore the owner, relations and unknown fields sent by the client', async () => {
      mockModel.create.mockResolvedValue({ id: '1' });

      await service.create(userId, {
        name: 'test',
        id: 'chosen-id',
        userId: 'uuid-other',
        user: { connect: { id: 'uuid-other' } },
        children: { connect: [{ id: 'uuid-child' }] },
      });

      expect(mockModel.create).toHaveBeenCalledWith({ data: { name: 'test', ...owner } });
    });

    it('should throw HttpException 400 on common error', async () => {
      mockModel.create.mockRejectedValue(new Error('Invalid data'));

      await expect(service.create(userId, {})).rejects.toThrow(HttpException);
      try {
        await service.create(userId, {});
      } catch (error: any) {
        expect(error.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });
  });

  describe('findAll()', () => {
    it('should convert query params take/skip to number', async () => {
      const dto = [{ id: '1', take: '10', skip: '5' }];
      mockModel.findMany.mockResolvedValue(dto);
      const result = await service.findAll(userId, { take: dto[0].take, skip: dto[0].skip });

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
        await service.findAll(userId);
      } catch (error: any) {
        expect(error.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(error.getResponse()['message']).toBe('Internal server error');
      }
    });

    it.each([
      ['no filter', undefined, {}],
      ['another owner', { userId: 'uuid-other' }, { userId: 'uuid-other' }],
      ['an OR clause', { OR: [{}] }, { OR: [{}] }],
    ])('should always limit the search to the user with %s', async (_name, where, expected) => {
      mockModel.findMany.mockResolvedValue([]);

      await service.findAll(userId, { where });

      expect(mockModel.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { AND: [{ userId }, expected] } }),
      );
    });

    it.each([
      [{ select: { password: true } }],
      [{ include: { user: { omit: { password: false } } } }],
      [{ where: { OR: [{ user: { password: { startsWith: 'a' } } }] } }],
    ])('should reject a filter that mentions the password: %j', async (query) => {
      await expect(service.findAll(userId, query)).rejects.toMatchObject({
        status: HttpStatus.BAD_REQUEST,
      });
      expect(mockModel.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOne()', () => {
    it('should find record by id correctly', async () => {
      const dto = { id: 'uuid' };
      mockModel.findUnique.mockResolvedValue(dto);
      const result = await service.findOne(userId, dto.id);

      expect(mockModel.findUnique).toHaveBeenCalledWith({
        where: { id: dto.id, AND: { userId } },
      });
      expect(result?.data.id).toBe('uuid');
    });

    it('should throw 404 when the record is missing or belongs to another user', async () => {
      mockModel.findUnique.mockResolvedValue(null);

      await expect(service.findOne(userId, 'uuid')).rejects.toMatchObject({
        status: HttpStatus.NOT_FOUND,
      });
    });
  });

  describe('update()', () => {
    it('should execute update with where id', async () => {
      const dto = { name: 'updated' };
      mockModel.update.mockResolvedValue({ id: '1', ...dto });

      const result = await service.update(userId, '1', dto);

      expect(mockModel.update).toHaveBeenCalledWith({
        where: { id: '1', AND: { userId } },
        data: dto,
      });
      expect(result?.data.name).toBe('updated');
    });

    it('should not let the client change the owner', async () => {
      mockModel.update.mockResolvedValue({ id: '1' });

      await service.update(userId, '1', { name: 'updated', userId: 'uuid-other' });

      expect(mockModel.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { name: 'updated' } }),
      );
    });

    it('should throw 404 when Prisma finds no record', async () => {
      mockModel.update.mockRejectedValue(Object.assign(new Error('No record'), { code: 'P2025' }));

      await expect(service.update(userId, '1', {})).rejects.toMatchObject({
        status: HttpStatus.NOT_FOUND,
      });
    });
  });

  describe('remove()', () => {
    it('should delete record by id', async () => {
      const dto = { id: '1' };
      mockModel.delete.mockResolvedValue({ id: dto.id });
      await service.remove(userId, dto.id);

      expect(mockModel.delete).toHaveBeenCalledWith({
        where: { id: dto.id, AND: { userId } },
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