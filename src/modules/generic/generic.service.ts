import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { IFindManyArgs, IModelDelegate, IStandardResponse } from './types.js';

@Injectable()
export abstract class GenericService<T, CreateDto, UpdateDto> {
  constructor(private readonly model: IModelDelegate) { }

  async create(data: CreateDto) {
    try {
      const created = await this.model.create({ data });
      return this.buildSuccessResponse<T>(created as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async findAll(query?: Record<string, any>) {
    try {
      const options = this.buildOptions(query);
      const data = await this.model.findMany(options);
      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async findOne(id: string, options?: IFindManyArgs) {
    try {
      const data = await this.model.findUnique({
        ...options,
        where: {
          id,
        },
      });
      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async update(id: string, data: UpdateDto) {
    try {
      const updated = await this.model.update({
        data: data,
        where: {
          id,
        },
      });
      return this.buildSuccessResponse<T>(updated as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async remove(id: string) {
    try {
      const data = await this.model.delete({
        where: {
          id,
        },
      });
      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  buildOptions(query?: Record<string, any>): IFindManyArgs {
    if (!query) return {};

    return {
      where: query.where,
      orderBy: query.orderBy,
      select: query.select,
      include: query.include,
      omit: query.omit,
      distinct: query.distinct,
      cursor: query.cursor,
      take: query.take ? Number(query.take) : undefined,
      skip: query.skip ? Number(query.skip) : undefined,
    };
  }

  async encryptData(data: string): Promise<string> {
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
    return await bcrypt.hash(data, saltRounds);
  }

  protected buildSuccessResponse<T>(
    data: T,
    message = 'Request completed successfully',
    meta?: Record<string, unknown>,
  ): IStandardResponse<T> {
    return {
      status: 'success',
      data: data ?? null,
      message,
      meta,
      timestamp: new Date().toISOString(),
    };
  }

  protected buildErrorResponse(error: any): HttpException {
    const message = error?.message || String(error);
    const isInternal = message.includes('database') || message.includes('server');
    const code = isInternal ? HttpStatus.INTERNAL_SERVER_ERROR : HttpStatus.BAD_REQUEST;

    const errorBody = {
      status: 'error',
      data: null,
      message: isInternal ? 'Internal server error' : message,
      code,
      timestamp: new Date().toISOString(),
    };

    throw new HttpException(errorBody, code);
  }
}