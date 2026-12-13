
import {
    Body,
    Controller,
    Post,
    Get,
    UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';


@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    async getProfile(@CurrentUser() user: AuthenticatedUser) {
        return this.authService.getProfile(user.sub);
    }

    @Post('refresh')
    async refresh(@Body() refreshDto: RefreshTokenDto) {
        return this.authService.refresh(refreshDto.refreshToken);
    }

    @Get('admin-check')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    adminCheck() {
        return {
            message: 'Acceso administrativo autorizado',
        };
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(
        @CurrentUser() user: AuthenticatedUser,
        @Body() refreshDto: RefreshTokenDto,
    ) {
        return this.authService.logout(
            user.sub,
            refreshDto.refreshToken,
        );
    }
}
