import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function withDb<T>(operation: (db: typeof prisma) => Promise<T>): Promise<T> {
  try {
    return await operation(prisma);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new Error(`Database request failed: ${error.code}`);
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      throw new Error("Database connection failed to initialize.");
    }

    throw error;
  }
}

export { prisma };
