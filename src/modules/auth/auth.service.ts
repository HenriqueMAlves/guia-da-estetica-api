import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../database/prisma.service.js';
import { LoginRequest, RegisterRequest } from './types.js';
import { GenericService } from '../generic/generic.service.js';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class AuthService extends GenericService<
  Prisma.UserDelegate,
  Prisma.UserCreateInput,
  Prisma.UserUpdateInput
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {
    super(prisma.user);
  }

  // Only the shared helpers are used here; accounts are edited through UserService
  protected override readonly writableFields = [];

  protected override ownedBy(userId: string) {
    return { id: userId };
  }

  protected override connectParent() {
    return {};
  }

  async register(registerData: RegisterRequest) {
    try {
      const exists = await this.prisma.user.findUnique({
        where: { email: registerData.email },
      });
      if (exists) throw new ConflictException('Email already registered');

      const user = await this.prisma.user.create({
        data: {
          email: registerData.email,
          name: registerData.name ?? '',
          password: await this.encryptData(registerData.password),
          active: true,
        },
      });
      return this.buildSuccessResponse(user, 'User registered successfully');
    } catch (error) {
      this.buildErrorResponse(error);
    }
  }

  async login(loginData: LoginRequest) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: loginData.email },
        omit: { password: false },
      });
      const valid = user
        ? await bcrypt.compare(loginData.password, user.password)
        : false;

      if (!user || !valid)
        throw new UnauthorizedException('Invalid credentials');

      const accessToken = await this.jwt.signAsync({
        sub: user.id,
        email: user.email,
      });
      return this.buildSuccessResponse({ accessToken }, 'Login successful');
    } catch (error) {
      return this.buildErrorResponse(error);
    }
  }

  me(req: any) {
    return this.buildSuccessResponse(req);
  }
}
