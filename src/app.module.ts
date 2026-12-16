import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { envValidationSchema } from './config/env.validation';
import { DoctorsModule } from './doctors/doctors.module';
import { ServicesModule } from './services/services.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    PrismaModule,
    AuthModule,
    PatientsModule,
    DoctorsModule,
    ServicesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
