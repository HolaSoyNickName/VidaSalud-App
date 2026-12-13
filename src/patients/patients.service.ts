import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PrismaService) {}

    // CONSULTAR PERFIL DEL PACIENTE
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
                patientProfile: true,
            },
        });

        if (!user || user.role !== 'PATIENT' || !user.isActive) {
            throw new NotFoundException('Paciente no encontrado');
        }

        return user;
    }

    // ==========================================
    // ACTUALIZAR PERFIL DEL PACIENTE
    // ==========================================
    async updateProfile(userId: string, dto: UpdatePatientDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { patientProfile: true },
        });

        if (!user || user.role !== 'PATIENT' || !user.isActive) {
            throw new NotFoundException('Paciente no encontrado');
        }

        const {
            firstName,
            lastName,
            phone,
            birthDate,
            gender,
            address,
            emergencyContactName,
            emergencyContactPhone,
        } = dto;

        const profileData = {
            ...(birthDate !== undefined && {
                birthDate: new Date(birthDate),
            }),
            ...(gender !== undefined && { gender }),
            ...(address !== undefined && { address }),
            ...(emergencyContactName !== undefined && {
                emergencyContactName,
            }),
            ...(emergencyContactPhone !== undefined && {
                emergencyContactPhone,
            }),
        };

        return this.prisma.$transaction(async (tx) => {
            const updatedUser = await tx.user.update({
                where: { id: userId },
                data: {
                    ...(firstName !== undefined && { firstName }),
                    ...(lastName !== undefined && { lastName }),
                    ...(phone !== undefined && { phone }),
                },
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    phone: true,
                    role: true,
                },
            });

            const updatedProfile = await tx.patientProfile.upsert({
                where: { userId },
                create: {
                    userId,
                    ...profileData,
                },
                update: profileData,
            });

            return {
                message: 'Perfil actualizado correctamente',
                user: updatedUser,
                patientProfile: updatedProfile,
            };
        });
    }

    // ==========================================
    // HISTORIAL COMPLETO DE CITAS
    // ==========================================
    async getAppointmentHistory(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                role: true,
                isActive: true,
            },
        });

        if (!user || user.role !== 'PATIENT' || !user.isActive) {
            throw new NotFoundException('Paciente no encontrado');
        }

        const appointments = await this.prisma.appointment.findMany({
            where: {
                patientId: userId,
            },
            include: {
                doctor: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        specialty: true,
                        photoUrl: true,
                    },
                },
                service: {
                    select: {
                        id: true,
                        name: true,
                        durationMinutes: true,
                    },
                },
            },
            orderBy: {
                startAt: 'desc',
            },
        });

        return {
            total: appointments.length,
            appointments,
        };
    }

    // ==========================================
    // PRÓXIMAS CITAS
    // ==========================================
    async getUpcomingAppointments(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                role: true,
                isActive: true,
            },
        });

        if (!user || user.role !== 'PATIENT' || !user.isActive) {
            throw new NotFoundException('Paciente no encontrado');
        }

        const appointments = await this.prisma.appointment.findMany({
            where: {
                patientId: userId,
                startAt: {
                    gte: new Date(),
                },
                status: {
                    in: ['PENDING', 'CONFIRMED'],
                },
            },
            include: {
                doctor: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        specialty: true,
                        photoUrl: true,
                    },
                },
                service: {
                    select: {
                        id: true,
                        name: true,
                        durationMinutes: true,
                    },
                },
            },
            orderBy: {
                startAt: 'asc',
            },
        });

        return {
            total: appointments.length,
            appointments,
        };
    }
}
