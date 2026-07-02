import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateWorkstationDto, UpdateWorkstationDto } from './dto/workstation.dto';
import { WorkstationsService } from './workstations.service';

@ApiTags('workstations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workstations')
export class WorkstationsController {
  constructor(private readonly workstationsService: WorkstationsService) {}

  @Get()
  findAll() {
    return this.workstationsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workstationsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateWorkstationDto) {
    return this.workstationsService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateWorkstationDto) {
    return this.workstationsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workstationsService.remove(id);
  }
}
