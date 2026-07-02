import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAllocationDto, ReorderAllocationsDto } from './dto/allocation.dto';

type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

@Injectable()
export class AllocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForLine(assemblyLineId: string) {
    await this.ensureAssemblyLine(assemblyLineId);
    return this.prisma.assemblyLineWorkstation.findMany({
      where: { assemblyLineId },
      orderBy: { position: 'asc' },
      include: { workstation: true },
    });
  }

  async add(assemblyLineId: string, dto: CreateAllocationDto) {
    await this.ensureAssemblyLine(assemblyLineId);
    await this.ensureWorkstation(dto.workstationId);

    const current = await this.prisma.assemblyLineWorkstation.findMany({
      where: { assemblyLineId },
      orderBy: { position: 'asc' },
    });

    if (current.some((item) => item.workstationId === dto.workstationId)) {
      throw new BadRequestException('Workstation is already assigned to this assembly line');
    }

    const next = [...current.map((item) => item.workstationId)];
    const insertAt = Math.min(Math.max(dto.position, 1), next.length + 1) - 1;
    next.splice(insertAt, 0, dto.workstationId);

    await this.prisma.$transaction((tx) => this.replaceLineAllocations(tx, assemblyLineId, next));
    return this.findForLine(assemblyLineId);
  }

  async remove(assemblyLineId: string, workstationId: string) {
    await this.ensureAssemblyLine(assemblyLineId);
    const current = await this.prisma.assemblyLineWorkstation.findMany({
      where: { assemblyLineId },
      orderBy: { position: 'asc' },
    });

    if (!current.some((item) => item.workstationId === workstationId)) {
      throw new NotFoundException('Allocation not found');
    }

    const next = current.filter((item) => item.workstationId !== workstationId).map((item) => item.workstationId);
    await this.prisma.$transaction((tx) => this.replaceLineAllocations(tx, assemblyLineId, next));
    return this.findForLine(assemblyLineId);
  }

  async reorder(assemblyLineId: string, dto: ReorderAllocationsDto) {
    await this.ensureAssemblyLine(assemblyLineId);
    const current = await this.prisma.assemblyLineWorkstation.findMany({
      where: { assemblyLineId },
      orderBy: { position: 'asc' },
    });

    const currentIds = current.map((item) => item.workstationId).sort();
    const nextIds = dto.items.map((item) => item.workstationId);
    const uniqueNextIds = new Set(nextIds);

    if (uniqueNextIds.size !== nextIds.length) {
      throw new BadRequestException('Reorder payload contains duplicate workstations');
    }

    if (JSON.stringify(currentIds) !== JSON.stringify([...uniqueNextIds].sort())) {
      throw new BadRequestException('Reorder payload must contain the same workstations that are assigned to the line');
    }

    const next = [...dto.items].sort((a, b) => a.position - b.position).map((item) => item.workstationId);
    await this.prisma.$transaction((tx) => this.replaceLineAllocations(tx, assemblyLineId, next));
    return this.findForLine(assemblyLineId);
  }

  private async replaceLineAllocations(tx: Tx, assemblyLineId: string, workstationIds: string[]) {
    await tx.assemblyLineWorkstation.deleteMany({ where: { assemblyLineId } });
    if (workstationIds.length === 0) {
      return;
    }

    await tx.assemblyLineWorkstation.createMany({
      data: workstationIds.map((workstationId, index) => ({
        assemblyLineId,
        workstationId,
        position: index + 1,
      })),
    });
  }

  private async ensureAssemblyLine(id: string) {
    const line = await this.prisma.assemblyLine.findUnique({ where: { id } });
    if (!line) {
      throw new NotFoundException('Assembly line not found');
    }
  }

  private async ensureWorkstation(id: string) {
    const workstation = await this.prisma.workstation.findUnique({ where: { id } });
    if (!workstation) {
      throw new NotFoundException('Workstation not found');
    }
  }
}
