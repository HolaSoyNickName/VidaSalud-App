import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePatientDto } from './dto/update-patient.dto';

const patientProfileSelect = {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    phone: true,
    birthDate: true,
    gender: true,
    address: true,
    emergencyContactName: true,
    emergencyContactPhone: true,
    createdAt: true,
    updatedAt: true,
} as const;

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PrismaService) { }

    async getMyProfile(userId: string) {
        const patient = await this.prisma.user.findUnique({
            where: { id: userId, role: 'PATIENT', isActive: true },
            select: {
                ...patientProfileSelect,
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

        if (!patient) {
            throw new NotFoundException('Paciente no encontrado');
        }

        const { patientProfile, ...user } = patient;

        return {
            ...user,
            ...patientProfile,
        };
    }

    async updateMyProfile(userId: string, dto: UpdatePatientDto) {
        const existingPatient = await this.prisma.user.findUnique({
            where: { id: userId, role: 'PATIENT', isActive: true },
            select: { id: true },
        });

        if (!existingPatient) {
            throw new NotFoundException('Paciente no encontrado');
        }

        const userData = {
            ...(dto.firstName !== undefined && { firstName: dto.firstName.trim() }),
            ...(dto.lastName !== undefined && { lastName: dto.lastName.trim() }),
            ...(dto.phone !== undefined && { phone: dto.phone.trim() }),
        };

        const profileData = {
            ...(dto.birthDate !== undefined && { birthDate: new Date(dto.birthDate) }),
            ...(dto.gender !== undefined && { gender: dto.gender.trim() }),
            ...(dto.address !== undefined && { address: dto.address.trim() }),
            ...(dto.emergencyContactName !== undefined && {
                emergencyContactName: dto.emergencyContactName.trim(),
            }),
            ...(dto.emergencyContactPhone !== undefined && {
                emergencyContactPhone: dto.emergencyContactPhone.trim(),
            }),
        };

        const patient = await this.prisma.user.update({
            where: { id: userId },
            data: {
                ...userData,
                patientProfile: {
                    upsert: {
                        create: profileData,
                        update: profileData,
                    },
                },
            },
            select: {
                ...patientProfileSelect,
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

        const { patientProfile, ...user } = patient;

        return {
            message: 'Perfil actualizado correctamente',
            patient: {
                ...user,
                ...patientProfile,
            },
        };
    }
}
