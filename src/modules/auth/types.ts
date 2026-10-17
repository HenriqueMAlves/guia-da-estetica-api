import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterRequest {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsOptional()
    @IsString()
    name?: string;
}

export class LoginRequest {
    @IsEmail()
    email: string;

    @IsString()
    password: string;
}