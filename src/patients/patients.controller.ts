import {
    Controller,
    Get,
    Patch,
    Body,
    UseGuards,
} from '@nestjs/common';

import { PatientsService } from './patients.service';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
    constructor(
        private readonly patientsService: PatientsService,
    ) {}

    // CONSULTAR MI PERFIL
    @Get('me')
    async getMyProfile(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.patientsService.getProfile(user.sub);
    }

    // ACTUALIZAR MI PERFIL
    @Patch('me')
    async updateMyProfile(
        @CurrentUser() user: AuthenticatedUser,
        @Body() updatePatientDto: UpdatePatientDto,
    ) {
        return this.patientsService.updateProfile(
            user.sub,
            updatePatientDto,
        );
    }

    // HISTORIAL COMPLETO DE CITAS
    @Get('me/appointments')
    async getMyAppointmentHistory(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.patientsService.getAppointmentHistory(
            user.sub,
        );
    }

    // PRÓXIMAS CITAS
    @Get('me/appointments/upcoming')
    async getMyUpcomingAppointments(
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.patientsService.getUpcomingAppointments(
            user.sub,
        );
    }
}
