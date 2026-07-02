import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash },
    create: { email: 'admin@example.com', passwordHash },
  });

  const products = await Promise.all(
    ['8DAB', '8DJH', 'Simosec'].map((name) =>
      prisma.product.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );

  const workstations = await Promise.all(
    [
      ['ST-01', 'Montaz ramy', 'PC-RAMA-01'],
      ['ST-02', 'Montaz podzespolow', 'PC-POD-01'],
      ['ST-03', 'Instalacja elektryczna', 'PC-ELE-01'],
      ['ST-04', 'Test funkcjonalny', 'PC-TEST-01'],
      ['ST-05', 'Kontrola jakosci', 'PC-QA-01'],
      ['ST-06', 'Pakowanie', 'PC-PACK-01'],
      ['ST-07', 'Montaz koncowy', 'PC-END-01'],
      ['ST-08', 'Magazyn komponentow', 'PC-WH-01'],
    ].map(([shortName, name, pcName]) =>
      prisma.workstation.upsert({
        where: { shortName },
        update: { name, pcName },
        create: { shortName, name, pcName },
      }),
    ),
  );

  const lineA = await prisma.assemblyLine.upsert({
    where: { productId_name: { productId: products[0].id, name: 'Linia 1' } },
    update: { active: true },
    create: { name: 'Linia 1', active: true, productId: products[0].id },
  });

  await prisma.assemblyLine.upsert({
    where: { productId_name: { productId: products[0].id, name: 'Linia 2' } },
    update: { active: true },
    create: { name: 'Linia 2', active: true, productId: products[0].id },
  });

  await prisma.assemblyLine.upsert({
    where: { productId_name: { productId: products[1].id, name: 'Linia A' } },
    update: { active: false },
    create: { name: 'Linia A', active: false, productId: products[1].id },
  });

  await prisma.assemblyLineWorkstation.deleteMany({
    where: { assemblyLineId: lineA.id },
  });

  await prisma.assemblyLineWorkstation.createMany({
    data: workstations.slice(0, 5).map((workstation, index) => ({
      assemblyLineId: lineA.id,
      workstationId: workstation.id,
      position: index + 1,
    })),
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
