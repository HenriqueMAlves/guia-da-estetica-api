import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { IFindManyArgs, IModelDelegate, IStandardResponse } from './types.js';

@Injectable()
export abstract class GenericService<T, CreateDto, UpdateDto> {
  constructor(private readonly model: IModelDelegate) { }

  /** Fields the client may write. Anything else in the body, such as relations and owner ids, is ignored. */
  protected abstract readonly writableFields: readonly string[];

  /** Condition that limits a query to the records that belong to the user. */
  protected abstract ownedBy(userId: string): Record<string, unknown>;

  /** Links a new record to its parent. Prisma rejects it if the parent does not belong to the user. */
  protected abstract connectParent(userId: string, data: CreateDto): Record<string, unknown>;

  async create(userId: string, data: CreateDto) {
    try {
      const created = await this.model.create({
        data: {
          ...this.pickWritable(data),
          ...this.connectParent(userId, data),
        },
      });
      return this.buildSuccessResponse<T>(created as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async findAll(userId: string, query?: Record<string, any>) {
    try {
      this.rejectPasswordInFilter(query);
      const options = this.buildOptions(query);
      const data = await this.model.findMany({
        ...options,
        where: { AND: [this.ownedBy(userId), options.where ?? {}] },
      });
      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async findOne(userId: string, id: string, options?: IFindManyArgs) {
    try {
      const data = await this.model.findUnique({
        ...options,
        where: this.ownedRecord(userId, id),
      });
      if (!data) throw new NotFoundException();

      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async update(userId: string, id: string, data: UpdateDto) {
    try {
      const updated = await this.model.update({
        data: this.pickWritable(data),
        where: this.ownedRecord(userId, id),
      });
      return this.buildSuccessResponse<T>(updated as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async remove(userId: string, id: string) {
    try {
      const data = await this.model.delete({
        where: this.ownedRecord(userId, id),
      });
      return this.buildSuccessResponse<T>(data as T);
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  private ownedRecord(userId: string, id: string) {
    return { id, AND: this.ownedBy(userId) };
  }

  private pickWritable(data: CreateDto | UpdateDto): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(data ?? {}).filter(([field]) => this.writableFields.includes(field)),
    );
  }

  private rejectPasswordInFilter(value: unknown): void {
    if (!value || typeof value !== 'object') return;

    for (const [key, child] of Object.entries(value)) {
      if (key === 'password') throw new BadRequestException('Filtering by password is not allowed');
      this.rejectPasswordInFilter(child);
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
    // P2025: Prisma found no record, either because it does not exist or because it belongs to someone else
    const isNotFound = error instanceof NotFoundException || error?.code === 'P2025';
    const message = isNotFound ? 'Record not found' : error?.message || String(error);
    const isInternal = message.includes('database') || message.includes('server');
    const code = isNotFound
      ? HttpStatus.NOT_FOUND
      : isInternal
        ? HttpStatus.INTERNAL_SERVER_ERROR
        : HttpStatus.BAD_REQUEST;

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