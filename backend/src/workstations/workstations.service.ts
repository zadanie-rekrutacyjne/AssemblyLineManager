import { Injectable } from '@nestjs/common';
import { handlePrismaError } from '../common/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkstationDto, UpdateWorkstationDto } from './dto/workstation.dto';

@Injectable()
export class WorkstationsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.workstation.findMany({
      orderBy: { shortName: 'asc' },
      include: { _count: { select: { assemblyLines: true } } },
    });
  }

  findOne(id: string) {
    return this.prisma.workstation.findUniqueOrThrow({ where: { id } }).catch((error) => handlePrismaError(error, 'Workstation'));
  }

  create(dto: CreateWorkstationDto) {
    return this.prisma.workstation.create({ data: dto }).catch((error) => handlePrismaError(error, 'Workstation'));
  }

  update(id: string, dto: UpdateWorkstationDto) {
    return this.prisma.workstation.update({ where: { id }, data: dto }).catch((error) => handlePrismaError(error, 'Workstation'));
  }

  remove(id: string) {
    return this.prisma.workstation.delete({ where: { id } }).catch((error) => handlePrismaError(error, 'Workstation'));
  }
}
