import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AllocationsService } from './allocations.service';
import { CreateAllocationDto, ReorderAllocationsDto } from './dto/allocation.dto';

@ApiTags('allocations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assembly-lines/:id/workstations')
export class AllocationsController {
  constructor(private readonly allocationsService: AllocationsService) {}

  @Get()
  findForLine(@Param('id') assemblyLineId: string) {
    return this.allocationsService.findForLine(assemblyLineId);
  }

  @Post()
  add(@Param('id') assemblyLineId: string, @Body() dto: CreateAllocationDto) {
    return this.allocationsService.add(assemblyLineId, dto);
  }

  @Patch('reorder')
  reorder(@Param('id') assemblyLineId: string, @Body() dto: ReorderAllocationsDto) {
    return this.allocationsService.reorder(assemblyLineId, dto);
  }

  @Delete(':workstationId')
  remove(@Param('id') assemblyLineId: string, @Param('workstationId') workstationId: string) {
    return this.allocationsService.remove(assemblyLineId, workstationId);
  }
}
