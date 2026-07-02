import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: '8DAB' })
  @IsString()
  @MinLength(2)
  name!: string;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
