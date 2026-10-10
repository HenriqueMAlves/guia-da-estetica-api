export interface IFindManyArgs {
  cursor?: unknown;
  distinct?: unknown;
  include?: unknown;
  omit?: unknown;
  orderBy?: unknown;
  select?: unknown;
  skip?: number;
  take?: number;
  where?: unknown;
}

export interface IModelDelegate<
  T = unknown,
  CreateInput = unknown,
  UpdateInput = unknown,
  WhereUnique = unknown,
  Where = unknown,
> {
  create(args: { data: CreateInput }): Promise<T>;
  findMany(args?: IFindManyArgs): Promise<T[]>;
  findUnique(args: { where: WhereUnique }): Promise<T | null>;
  findFirst(args?: { where?: Where }): Promise<T | null>;
  update(args: { where: WhereUnique; data: UpdateInput }): Promise<T>;
  delete(args: { where: WhereUnique }): Promise<T>;
  count(args?: { where?: Where }): Promise<number>;
}

export interface IStandardResponse<T = unknown> {
  status: 'success' | 'fail' | 'error';
  data?: T | null;
  message?: string;
  code?: string;
  errors?: Record<string, string[]> | string[] | null;
  meta?: Record<string, unknown>;
  timestamp: string;
  path?: string;
}