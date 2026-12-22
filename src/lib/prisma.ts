import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Un seul client pour toute l'application. En développement, le rechargement
// à chaud réexécute ce module : on garde le client sur globalThis pour ne pas
// ouvrir une nouvelle connexion à chaque modification.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const createClient = () =>
  new PrismaClient({
    adapter: new PrismaPg(process.env.DATABASE_URL!),
  });

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
