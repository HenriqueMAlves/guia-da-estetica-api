import { Controller } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { GenericController } from '../generic/generic.controller';
import { UserService } from './users.service';

@Controller('user')
export class UserController extends GenericController<Prisma.UserCreateInput, Prisma.UserUpdateInput>{
  constructor(private readonly userService: UserService) { 
    super(userService);
  }

}
