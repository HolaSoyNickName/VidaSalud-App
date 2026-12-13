import { Module } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

@Module({
    controllers: [PatientsController],
    providers: [PatientsService, JwtAuthGuard],
})
export class PatientsModule { }
