CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Product" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssemblyLine" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "productId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssemblyLine_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Workstation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "shortName" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pcName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Workstation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssemblyLineWorkstation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "assemblyLineId" UUID NOT NULL,
    "workstationId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssemblyLineWorkstation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Product_name_key" ON "Product"("name");
CREATE UNIQUE INDEX "AssemblyLine_productId_name_key" ON "AssemblyLine"("productId", "name");
CREATE INDEX "AssemblyLine_productId_idx" ON "AssemblyLine"("productId");
CREATE UNIQUE INDEX "Workstation_shortName_key" ON "Workstation"("shortName");
CREATE INDEX "AssemblyLineWorkstation_workstationId_idx" ON "AssemblyLineWorkstation"("workstationId");
CREATE UNIQUE INDEX "AssemblyLineWorkstation_assemblyLineId_workstationId_key" ON "AssemblyLineWorkstation"("assemblyLineId", "workstationId");
CREATE UNIQUE INDEX "AssemblyLineWorkstation_assemblyLineId_position_key" ON "AssemblyLineWorkstation"("assemblyLineId", "position");

ALTER TABLE "AssemblyLine" ADD CONSTRAINT "AssemblyLine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssemblyLineWorkstation" ADD CONSTRAINT "AssemblyLineWorkstation_assemblyLineId_fkey" FOREIGN KEY ("assemblyLineId") REFERENCES "AssemblyLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssemblyLineWorkstation" ADD CONSTRAINT "AssemblyLineWorkstation_workstationId_fkey" FOREIGN KEY ("workstationId") REFERENCES "Workstation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
