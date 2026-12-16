import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Patch,
    Delete,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';

import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('doctors')
export class DoctorsController {
    constructor(
        private readonly doctorsService: DoctorsService,
    ) { }

    // CONSULTAS PÚBLICAS
    // GET /doctors
    @Get()
    findAll() {
        return this.doctorsService.findAll();
    }

    // GET /doctors/:id/services
    @Get(':id/services')
    findServices(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.doctorsService.findServices(id);
    }

    // GET /doctors/:id
    @Get(':id')
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.doctorsService.findOne(id);
    }

    // OPERACIONES ADMINISTRATIVAS
    // POST /doctors
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    create(@Body() dto: CreateDoctorDto) {
        return this.doctorsService.create(dto);
    }

    // PATCH /doctors/:id
    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateDoctorDto,
    ) {
        return this.doctorsService.update(id, dto);
    }

    // DELETE /doctors/:id
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    remove(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.doctorsService.remove(id);
    }
}
