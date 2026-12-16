import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';

@Injectable()
export class DoctorsService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    // CONSULTAS PÚBLICAS   
    // Obtener todos los médicos activos
    async findAll() {
        return this.prisma.doctor.findMany({
            where: {
                isActive: true,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                specialty: true,
                description: true,
                photoUrl: true,
                isActive: true,
            },
            orderBy: {
                lastName: 'asc',
            },
        });
    }

    // Obtener el detalle de un médico
    async findOne(id: string) {
        const doctor = await this.prisma.doctor.findFirst({
            where: {
                id,
                isActive: true,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                specialty: true,
                description: true,
                phone: true,
                email: true,
                photoUrl: true,
                isActive: true,
            },
        });

        if (!doctor) {
            throw new NotFoundException(
                'Médico no encontrado',
            );
        }

        return doctor;
    }

    // Obtener los servicios de un médico
    async findServices(id: string) {
        const doctor = await this.prisma.doctor.findFirst({
            where: {
                id,
                isActive: true,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                doctorServices: {
                    where: {
                        service: {
                            isActive: true,
                        },
                    },
                    select: {
                        service: {
                            select: {
                                id: true,
                                name: true,
                                description: true,
                                durationMinutes: true,
                                price: true,
                            },
                        },
                    },
                },
            },
        });

        if (!doctor) {
            throw new NotFoundException(
                'Médico no encontrado',
            );
        }

        return {
            doctor: {
                id: doctor.id,
                name: `${doctor.firstName} ${doctor.lastName}`,
            },
            services: doctor.doctorServices.map(
                (item) => item.service,
            ),
        };
    }

    // OPERACIONES ADMINISTRATIVAS
    // Registrar un médico
    async create(dto: CreateDoctorDto) {
        return this.prisma.doctor.create({
            data: {
                firstName: dto.firstName,
                lastName: dto.lastName,
                specialty: dto.specialty,
                description: dto.description,
                phone: dto.phone,
                email: dto.email,
                photoUrl: dto.photoUrl,
            },
        });
    }

    // Actualizar un médico
    async update(
        id: string,
        dto: UpdateDoctorDto,
    ) {
        const doctor = await this.prisma.doctor.findFirst({
            where: {
                id,
                isActive: true,
            },
        });

        if (!doctor) {
            throw new NotFoundException(
                'Médico no encontrado',
            );
        }

        return this.prisma.doctor.update({
            where: {
                id,
            },
            data: {
                ...dto,
            },
        });
    }

    // Desactivar un médico
    async remove(id: string) {
        const doctor = await this.prisma.doctor.findFirst({
            where: {
                id,
                isActive: true,
            },
        });

        if (!doctor) {
            throw new NotFoundException(
                'Médico no encontrado o ya está desactivado',
            );
        }

        return this.prisma.doctor.update({
            where: {
                id,
            },
            data: {
                isActive: false,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                isActive: true,
            },
        });
    }
}
