import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AllocationsModule } from './allocations/allocations.module';
import { AppController } from './app.controller';
import { AssemblyLinesModule } from './assembly-lines/assembly-lines.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';
import { WorkstationsModule } from './workstations/workstations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    ProductsModule,
    AssemblyLinesModule,
    WorkstationsModule,
    AllocationsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
