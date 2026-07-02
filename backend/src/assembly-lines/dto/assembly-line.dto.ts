import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateAssemblyLineDto {
  @ApiProperty({ example: 'Linia 1' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty()
  @IsUUID()
  productId!: string;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateAssemblyLineDto extends PartialType(CreateAssemblyLineDto) {}
