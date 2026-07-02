import { Injectable } from '@nestjs/common';
import { handlePrismaError } from '../common/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssemblyLineDto, UpdateAssemblyLineDto } from './dto/assembly-line.dto';

@Injectable()
export class AssemblyLinesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(productId?: string) {
    return this.prisma.assemblyLine.findMany({
      where: productId ? { productId } : undefined,
      orderBy: [{ product: { name: 'asc' } }, { name: 'asc' }],
      include: { product: true, _count: { select: { workstations: true } } },
    });
  }

  findOne(id: string) {
    return this.prisma.assemblyLine.findUniqueOrThrow({ where: { id }, include: { product: true } }).catch((error) => handlePrismaError(error, 'Assembly line'));
  }

  create(dto: CreateAssemblyLineDto) {
    return this.prisma.assemblyLine.create({ data: { active: true, ...dto }, include: { product: true } }).catch((error) => handlePrismaError(error, 'Assembly line'));
  }

  update(id: string, dto: UpdateAssemblyLineDto) {
    return this.prisma.assemblyLine.update({ where: { id }, data: dto, include: { product: true } }).catch((error) => handlePrismaError(error, 'Assembly line'));
  }

  remove(id: string) {
    return this.prisma.assemblyLine.delete({ where: { id } }).catch((error) => handlePrismaError(error, 'Assembly line'));
  }
}
