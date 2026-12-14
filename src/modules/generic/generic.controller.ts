import {
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CurrentUserId } from '../auth/decorators/current-user-id.decorator.js';
import { GenericService } from './generic.service.js';

export abstract class GenericController<CreateDto, UpdateDto> {
  constructor(
    private readonly service: GenericService<any, CreateDto, UpdateDto>,
  ) {}

  @Post()
  create(@CurrentUserId() userId: string, @Body() data: CreateDto) {
    return this.service.create(userId, data);
  }

  @Get()
  findAll(@CurrentUserId() userId: string, @Query('filter') filter?: string) {
    const query = filter ? (JSON.parse(filter) as Record<string, unknown>) : {};
    return this.service.findAll(userId, query);
  }

  @Get(':id')
  findOne(
    @CurrentUserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateDto,
  ) {
    return this.service.update(userId, id, data);
  }

  @Delete(':id')
  remove(
    @CurrentUserId() userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.remove(userId, id);
  }
}
