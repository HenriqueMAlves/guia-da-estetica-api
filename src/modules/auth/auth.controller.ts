// auth/auth.controller.ts
import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { Public } from './decorators/public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginRequest, RegisterRequest } from './types.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) { }

    @Public()
    @Post('register')
    register(@Body() dto: RegisterRequest) {
        return this.auth.register(dto);
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    login(@Body() dto: LoginRequest) {
        return this.auth.login(dto);
    }

    @Get('me')
    me(@Req() req: Express.Request & { user: unknown }) {
        return req.user;
    }
}