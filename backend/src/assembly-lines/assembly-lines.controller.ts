import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AssemblyLinesService } from './assembly-lines.service';
import { CreateAssemblyLineDto, UpdateAssemblyLineDto } from './dto/assembly-line.dto';

@ApiTags('assembly-lines')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assembly-lines')
export class AssemblyLinesController {
  constructor(private readonly assemblyLinesService: AssemblyLinesService) {}

  @Get()
  findAll(@Query('productId') productId?: string) {
    return this.assemblyLinesService.findAll(productId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assemblyLinesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateAssemblyLineDto) {
    return this.assemblyLinesService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAssemblyLineDto) {
    return this.assemblyLinesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assemblyLinesService.remove(id);
  }
}
