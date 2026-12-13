import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Module({
    imports: [PrismaModule],
    controllers: [PatientsController],
    providers: [PatientsService, JwtAuthGuard],
    exports: [PatientsService],
})
export class PatientsModule { }
