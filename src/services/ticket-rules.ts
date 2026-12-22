// Règles de gestion des tickets : fonctions pures, sans Prisma ni Next.js.

// Mêmes valeurs que l'enum Priority du schéma, sans importer Prisma dans le métier.
export type Priority = "LOW" | "MEDIUM" | "HIGH";

const HOUR_MS = 3_600_000;

// Délai de traitement selon la priorité (docs/regles-metier.md).
const DELAY_HOURS: Record<Priority, number> = { HIGH: 4, MEDIUM: 24, LOW: 72 };

// RM2 : échéance = date de création + délai de la priorité.
export const computeDueAt = (createdAt: Date, priority: Priority): Date =>
  new Date(createdAt.getTime() + DELAY_HOURS[priority] * HOUR_MS);
