import { PrismaClient } from "@prisma/client";
import { getDatabaseUrl } from "@/lib/env";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let prisma: PrismaClient | undefined;

export function getPrisma() {
  if (!prisma) {
    prisma =
      globalForPrisma.prisma ??
      new PrismaClient({ datasourceUrl: getDatabaseUrl() });

    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = prisma;
    }
  }

  return prisma;
}
