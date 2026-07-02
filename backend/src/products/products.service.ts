import { Injectable } from '@nestjs/common';
import { handlePrismaError } from '../common/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { assemblyLines: true } } },
    });
  }

  findOne(id: string) {
    return this.prisma.product.findUniqueOrThrow({ where: { id } }).catch((error) => handlePrismaError(error, 'Product'));
  }

  create(dto: CreateProductDto) {
    return this.prisma.product.create({ data: dto }).catch((error) => handlePrismaError(error, 'Product'));
  }

  update(id: string, dto: UpdateProductDto) {
    return this.prisma.product.update({ where: { id }, data: dto }).catch((error) => handlePrismaError(error, 'Product'));
  }

  remove(id: string) {
    return this.prisma.product.delete({ where: { id } }).catch((error) => handlePrismaError(error, 'Product'));
  }
}
