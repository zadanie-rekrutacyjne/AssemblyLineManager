import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateWorkstationDto {
  @ApiProperty({ example: 'ST-01' })
  @IsString()
  @MinLength(2)
  shortName!: string;

  @ApiProperty({ example: 'Montaz ramy' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: 'PC-RAMA-01' })
  @IsString()
  @MinLength(2)
  pcName!: string;
}

export class UpdateWorkstationDto extends PartialType(CreateWorkstationDto) {}
