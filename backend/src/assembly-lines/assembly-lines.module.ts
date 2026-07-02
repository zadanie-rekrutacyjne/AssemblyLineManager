import { Module } from '@nestjs/common';
import { AssemblyLinesController } from './assembly-lines.controller';
import { AssemblyLinesService } from './assembly-lines.service';

@Module({
  controllers: [AssemblyLinesController],
  providers: [AssemblyLinesService],
})
export class AssemblyLinesModule {}
