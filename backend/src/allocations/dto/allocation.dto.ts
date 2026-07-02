import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AllocationItemDto {
  @ApiProperty()
  @IsUUID()
  workstationId!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  position!: number;
}

export class CreateAllocationDto extends AllocationItemDto {}

export class ReorderAllocationsDto {
  @ApiProperty({ type: [AllocationItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AllocationItemDto)
  items!: AllocationItemDto[];
}
