import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientsService } from './patients.service';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) { }

    @Get('me')
    getMyProfile(@CurrentUser() user: AuthenticatedUser) {
        return this.patientsService.getMyProfile(user.sub);
    }

    @Patch('me')
    updateMyProfile(
        @CurrentUser() user: AuthenticatedUser,
        @Body() updatePatientDto: UpdatePatientDto,
    ) {
        return this.patientsService.updateMyProfile(user.sub, updatePatientDto);
    }
}
