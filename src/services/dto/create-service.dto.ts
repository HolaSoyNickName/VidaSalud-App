import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsInt,
    IsNumber,
    Min,
    MaxLength,
} from 'class-validator';

export class CreateServiceDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsInt()
    @Min(5)
    durationMinutes: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    price: number;
}
