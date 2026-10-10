import { Get, Post, Body, Patch, Param, Delete, Query, ParseUUIDPipe } from '@nestjs/common';
import { GenericService } from './generic.service.js';
import { Prisma } from '../../generated/prisma/client.js';

export abstract class GenericController<CreateDto, UpdateDto> {
  constructor(private readonly service: GenericService<Prisma.UserDelegate, CreateDto, UpdateDto>) { }

  @Post()
  create(@Body() data: CreateDto) {
    return this.service.create(data);
  }

  @Get()
  findAll(@Query('filter') filter?: string) {
    const query = filter ? (JSON.parse(filter) as Record<string, unknown>) : {};
    return this.service.findAll(query);
  }


  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() data: UpdateDto) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
