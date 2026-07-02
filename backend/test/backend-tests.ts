import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as assert from 'node:assert/strict';
import * as bcrypt from 'bcrypt';
import { AllocationsService } from '../src/allocations/allocations.service';
import { AuthService } from '../src/auth/auth.service';

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

async function testAuthLoginSuccess() {
  const passwordHash = await bcrypt.hash('admin123', 10);
  const usersService = {
    findByEmail: async () => ({ id: 'user-1', email: 'admin@example.com', passwordHash }),
    findById: async () => null,
    create: async () => {
      throw new Error('create should not be called');
    },
  };
  const jwtService = { sign: (payload: unknown) => `token:${JSON.stringify(payload)}` };
  const service = new AuthService(usersService as any, jwtService as any);

  const result = await service.login('admin@example.com', 'admin123');

  assert.equal(result.user.email, 'admin@example.com');
  assert.match(result.accessToken, /^token:/);
}

async function testAuthLoginRejectsInvalidPassword() {
  const passwordHash = await bcrypt.hash('admin123', 10);
  const usersService = {
    findByEmail: async () => ({ id: 'user-1', email: 'admin@example.com', passwordHash }),
  };
  const service = new AuthService(usersService as any, { sign: () => 'token' } as any);

  await assert.rejects(() => service.login('admin@example.com', 'wrong-password'), UnauthorizedException);
}

async function testAllocationAddInsertsAtRequestedPosition() {
  const operations: Array<{ op: string; data?: unknown }> = [];
  const current = [
    { workstationId: 'ws-1', position: 1 },
    { workstationId: 'ws-3', position: 2 },
  ];

  const prisma = {
    assemblyLine: {
      findUnique: async () => ({ id: 'line-1' }),
    },
    workstation: {
      findUnique: async () => ({ id: 'ws-2' }),
    },
    assemblyLineWorkstation: {
      findMany: async (args: any) => {
        if (args.include) {
          return [];
        }
        return current;
      },
    },
    $transaction: async (callback: (tx: any) => Promise<void>) =>
      callback({
        assemblyLineWorkstation: {
          deleteMany: async (args: unknown) => {
            operations.push({ op: 'deleteMany', data: args });
          },
          createMany: async (args: unknown) => {
            operations.push({ op: 'createMany', data: args });
          },
        },
      }),
  };
  const service = new AllocationsService(prisma as any);

  await service.add('line-1', { workstationId: 'ws-2', position: 2 });

  const createMany = operations.find((item) => item.op === 'createMany');
  assert.deepEqual((createMany?.data as any).data, [
    { assemblyLineId: 'line-1', workstationId: 'ws-1', position: 1 },
    { assemblyLineId: 'line-1', workstationId: 'ws-2', position: 2 },
    { assemblyLineId: 'line-1', workstationId: 'ws-3', position: 3 },
  ]);
}

async function testAllocationReorderRejectsDuplicates() {
  const prisma = {
    assemblyLine: {
      findUnique: async () => ({ id: 'line-1' }),
    },
    assemblyLineWorkstation: {
      findMany: async () => [
        { workstationId: 'ws-1', position: 1 },
        { workstationId: 'ws-2', position: 2 },
      ],
    },
  };
  const service = new AllocationsService(prisma as any);

  await assert.rejects(
    () =>
      service.reorder('line-1', {
        items: [
          { workstationId: 'ws-1', position: 1 },
          { workstationId: 'ws-1', position: 2 },
        ],
      }),
    BadRequestException,
  );
}

const tests: TestCase[] = [
  { name: 'AuthService accepts valid login credentials', run: testAuthLoginSuccess },
  { name: 'AuthService rejects invalid login password', run: testAuthLoginRejectsInvalidPassword },
  { name: 'AllocationsService inserts a workstation at requested position', run: testAllocationAddInsertsAtRequestedPosition },
  { name: 'AllocationsService rejects duplicate reorder payloads', run: testAllocationReorderRejectsDuplicates },
];

async function main() {
  for (const test of tests) {
    await test.run();
    console.log(`ok - ${test.name}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
