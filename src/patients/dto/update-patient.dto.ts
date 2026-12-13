
import {
    IsDateString,
    IsOptional,
    IsString,
    MaxLength,
    Matches,
} from 'class-validator';

export class UpdatePatientDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    firstName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string;

    @IsOptional()
    @Matches(/^\+?[0-9]{10,15}$/)
    phone?: string;

    @IsOptional()
    @IsDateString()
    birthDate?: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    gender?: string;

    @IsOptional()
    @IsString()
    @MaxLength(250)
    address?: string;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    emergencyContactName?: string;

    @IsOptional()
    @Matches(/^\+?[0-9]{10,15}$/)
    emergencyContactPhone?: string;
}
