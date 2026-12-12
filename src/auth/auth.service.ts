import {
    Injectable,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import * as bcrypt from 'bcryptjs';

import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }

    // REGISTRO DE PACIENTES
    async register(dto: RegisterDto) {
        const email = dto.email.trim().toLowerCase();

        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new ConflictException('Este correo ya está registrado');
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const user = await this.prisma.user.create({
            data: {
                email,
                passwordHash,
                firstName: dto.firstName.trim(),
                lastName: dto.lastName.trim(),
                phone: dto.phone?.trim(),
                role: 'PATIENT',
                patientProfile: {
                    create: {},
                },
            },
        });

        const tokens = await this.generateTokens(user);

        return {
            message: 'Registro realizado correctamente',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            ...tokens,
        };
    }

    // INICIO DE SESIÓN
    async login(dto: LoginDto) {
        const email = dto.email.trim().toLowerCase();

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException('Credenciales incorrectas');
        }

        const passwordMatches = await bcrypt.compare(
            dto.password,
            user.passwordHash,
        );

        if (!passwordMatches) {
            throw new UnauthorizedException('Credenciales incorrectas');
        }

        const tokens = await this.generateTokens(user);

        return {
            message: 'Inicio de sesión correcto',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            ...tokens,
        };
    }

    // GENERACIÓN DE TOKENS
    private async generateTokens(user: {
        id: string;
        email: string;
        role: string;
    }) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const accessSecret =
            this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');

        const refreshSecret =
            this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');

        const accessToken = await this.jwtService.signAsync(payload, {
            secret: accessSecret,
            expiresIn: '15m',
        });

        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: refreshSecret,
            expiresIn: '7d',
        });

        // Guardamos únicamente el hash del refresh token
        const tokenHash = createHash('sha256').update(refreshToken).digest('hex');

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt,
            },
        });

        return {
            accessToken,
            refreshToken,
        };
    }
}
