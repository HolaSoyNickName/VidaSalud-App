import {
    Injectable,
    ConflictException,
    UnauthorizedException,
    NotFoundException,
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

    async getProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
                patientProfile: {
                    select: {
                        birthDate: true,
                        gender: true,
                        address: true,
                        emergencyContactName: true,
                        emergencyContactPhone: true,
                    },
                },
            },
        });

        if (!user || !user.isActive) {
            throw new NotFoundException('Usuario no encontrado');
        }

        return user;
    }


    // RENOVACIÓN DE TOKENS
    async refresh(refreshToken: string) {
        const refreshSecret =
            this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');

        let payload: { sub: string; email: string; role: string };

        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: refreshSecret,
            });
        } catch {
            throw new UnauthorizedException('Refresh token inválido o expirado');
        }

        const tokenHash = createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        const storedToken = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
        });

        const now = new Date();

        if (
            !storedToken ||
            storedToken.userId !== payload.sub ||
            storedToken.revokedAt ||
            storedToken.expiresAt <= now
        ) {
            throw new UnauthorizedException(
                'Refresh token inválido, expirado o revocado',
            );
        }

        // Revocación atómica: impide reutilizar el mismo token.
        const revoked = await this.prisma.refreshToken.updateMany({
            where: {
                id: storedToken.id,
                revokedAt: null,
                expiresAt: { gt: now },
            },
            data: {
                revokedAt: now,
            },
        });

        if (revoked.count !== 1) {
            throw new UnauthorizedException('Refresh token ya utilizado');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException('Usuario no disponible');
        }

        const tokens = await this.generateTokens(user);

        return {
            message: 'Sesión renovada correctamente',
            ...tokens,
        };
    }


    // CIERRE DE SESIÓN
    async logout(userId: string, refreshToken: string) {
        const tokenHash = createHash('sha256')
            .update(refreshToken)
            .digest('hex');

        await this.prisma.refreshToken.updateMany({
            where: {
                userId,
                tokenHash,
                revokedAt: null,
            },
            data: {
                revokedAt: new Date(),
            },
        });

        return {
            message: 'Sesión cerrada correctamente',
        };
    }
}
