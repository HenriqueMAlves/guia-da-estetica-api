import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { GenericController } from '../generic/generic.controller.js';
import { UserService } from './users.service.js';

@Controller('user')
export class UserController extends GenericController<Prisma.UserCreateInput, Prisma.UserUpdateInput>{
  constructor(private readonly userService: UserService) { 
    super(userService);
  }

}
