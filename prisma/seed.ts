// Jeu de données de démonstration. Relançable : vide les tables avant de les remplir.
// Lancer avec `pnpm exec prisma db seed` (commande déclarée dans prisma.config.ts).
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  Priority,
  Role,
  Status,
} from "../src/generated/prisma/client";

const password = process.env.SEED_PASSWORD;
if (!password) {
  throw new Error("SEED_PASSWORD manquant dans .env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(process.env.DATABASE_URL!),
});

// Coût bcrypt : la connexion devra utiliser le même.
const BCRYPT_COST = 12;

// Délai de traitement selon la priorité (RM2, docs/regles-metier.md).
const DELAY_HOURS: Record<Priority, number> = { HIGH: 4, MEDIUM: 24, LOW: 72 };

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

const dueAt = (createdAt: Date, priority: Priority) =>
  new Date(createdAt.getTime() + DELAY_HOURS[priority] * 3_600_000);

const main = async () => {
  // Ordre imposé par les clés étrangères : les tables qui référencent d'abord.
  await prisma.auditLog.deleteMany();
  await prisma.statusChange.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const createUser = async (
    email: string,
    firstName: string,
    lastName: string,
    role: Role,
  ) =>
    prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        role,
        passwordHash: await bcrypt.hash(password, BCRYPT_COST),
        consentAt: new Date(),
      },
    });

  await createUser("admin@example.test", "Alice", "Martin", Role.ADMIN);
  const tech1 = await createUser(
    "tech1@example.test",
    "Thomas",
    "Bernard",
    Role.TECH,
  );
  const tech2 = await createUser(
    "tech2@example.test",
    "Sarah",
    "Petit",
    Role.TECH,
  );
  const user1 = await createUser(
    "user1@example.test",
    "Lucas",
    "Durand",
    Role.USER,
  );
  const user2 = await createUser(
    "user2@example.test",
    "Emma",
    "Leroy",
    Role.USER,
  );
  const user3 = await createUser(
    "user3@example.test",
    "Hugo",
    "Moreau",
    Role.USER,
  );

  const [hardware, software, network, access] = await Promise.all(
    ["Matériel", "Logiciel", "Réseau", "Accès et comptes"].map((name) =>
      prisma.category.create({ data: { name } }),
    ),
  );

  // Contraintes CHECK de la migration init :
  // NEW sans technicien, les autres statuts avec un technicien ;
  // resolvedAt seulement en RESOLVED et CLOSED ; dueAt après createdAt.
  // « En retard » : non résolu et dueAt dépassé (repéré par EN RETARD ci-dessous).
  const tickets = [
    // NEW
    {
      title: "Imprimante du 2e étage bloquée",
      description: "Bourrage papier impossible à retirer, voyant rouge allumé.",
      priority: Priority.MEDIUM,
      status: Status.NEW,
      category: hardware,
      requester: user1,
      assignee: null,
      createdHoursAgo: 2,
    },
    {
      title: "Installer un logiciel de retouche photo",
      description:
        "J'ai besoin d'un logiciel de retouche pour la communication.",
      priority: Priority.LOW,
      status: Status.NEW,
      category: software,
      requester: user2,
      assignee: null,
      createdHoursAgo: 5,
    },
    {
      title: "Wi-Fi coupé en salle de réunion B",
      description:
        "Plus aucun appareil ne se connecte au Wi-Fi depuis ce matin.",
      priority: Priority.HIGH,
      status: Status.NEW,
      category: network,
      requester: user3,
      assignee: null,
      createdHoursAgo: 1,
    },
    // EN RETARD : HIGH créé il y a 10 h, échéance à 4 h
    {
      title: "Compte bloqué après trois essais",
      description: "Mon compte est verrouillé, je ne peux plus travailler.",
      priority: Priority.HIGH,
      status: Status.NEW,
      category: access,
      requester: user1,
      assignee: null,
      createdHoursAgo: 10,
    },
    // ASSIGNED
    {
      title: "Écran qui clignote",
      description: "L'écran secondaire clignote toutes les quelques secondes.",
      priority: Priority.LOW,
      status: Status.ASSIGNED,
      category: hardware,
      requester: user2,
      assignee: tech1,
      createdHoursAgo: 20,
    },
    {
      title: "Accès au dossier partagé Comptabilité",
      description:
        "Je dois accéder au dossier Comptabilité pour la clôture du mois.",
      priority: Priority.MEDIUM,
      status: Status.ASSIGNED,
      category: access,
      requester: user3,
      assignee: tech2,
      createdHoursAgo: 6,
    },
    // EN RETARD : MEDIUM créé il y a 30 h, échéance à 24 h
    {
      title: "Messagerie très lente",
      description: "Les e-mails mettent plusieurs minutes à s'afficher.",
      priority: Priority.MEDIUM,
      status: Status.ASSIGNED,
      category: software,
      requester: user1,
      assignee: tech1,
      createdHoursAgo: 30,
    },
    // IN_PROGRESS
    {
      title: "VPN qui se déconnecte",
      description: "Le VPN se coupe toutes les dix minutes en télétravail.",
      priority: Priority.HIGH,
      status: Status.IN_PROGRESS,
      category: network,
      requester: user2,
      assignee: tech2,
      createdHoursAgo: 3,
    },
    {
      title: "Clavier avec des touches qui ne répondent plus",
      description: "Les touches E et R ne fonctionnent plus.",
      priority: Priority.LOW,
      status: Status.IN_PROGRESS,
      category: hardware,
      requester: user3,
      assignee: tech1,
      createdHoursAgo: 48,
    },
    // EN RETARD : HIGH créé il y a 8 h, échéance à 4 h
    {
      title: "Serveur de fichiers inaccessible",
      description:
        "Le lecteur réseau P: n'est plus accessible pour tout le service.",
      priority: Priority.HIGH,
      status: Status.IN_PROGRESS,
      category: network,
      requester: user1,
      assignee: tech2,
      createdHoursAgo: 8,
    },
    // RESOLVED
    {
      title: "Mise à jour du navigateur impossible",
      description: "La mise à jour échoue avec un message d'erreur.",
      priority: Priority.LOW,
      status: Status.RESOLVED,
      category: software,
      requester: user2,
      assignee: tech1,
      createdHoursAgo: 60,
      resolvedHoursAgo: 40,
    },
    {
      title: "Mot de passe expiré",
      description: "Je ne peux plus me connecter, le mot de passe a expiré.",
      priority: Priority.HIGH,
      status: Status.RESOLVED,
      category: access,
      requester: user3,
      assignee: tech2,
      createdHoursAgo: 26,
      resolvedHoursAgo: 24,
    },
    {
      title: "Souris sans fil qui ne fonctionne plus",
      description: "La souris ne répond plus, même avec des piles neuves.",
      priority: Priority.MEDIUM,
      status: Status.RESOLVED,
      category: hardware,
      requester: user1,
      assignee: tech1,
      createdHoursAgo: 15,
      resolvedHoursAgo: 4,
    },
    // CLOSED
    {
      title: "Créer un compte pour un nouvel arrivant",
      description: "Un nouveau collègue arrive lundi, il lui faut un compte.",
      priority: Priority.MEDIUM,
      status: Status.CLOSED,
      category: access,
      requester: user2,
      assignee: tech2,
      createdHoursAgo: 120,
      resolvedHoursAgo: 100,
    },
    {
      title: "Logiciel de comptabilité qui plante à l'export",
      description: "L'application se ferme quand j'exporte en PDF.",
      priority: Priority.HIGH,
      status: Status.CLOSED,
      category: software,
      requester: user3,
      assignee: tech1,
      createdHoursAgo: 200,
      resolvedHoursAgo: 197,
    },
  ];

  for (const ticket of tickets) {
    const createdAt = hoursAgo(ticket.createdHoursAgo);
    await prisma.ticket.create({
      data: {
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
        categoryId: ticket.category.id,
        requesterId: ticket.requester.id,
        assigneeId: ticket.assignee?.id,
        createdAt,
        dueAt: dueAt(createdAt, ticket.priority),
        resolvedAt:
          ticket.resolvedHoursAgo === undefined
            ? null
            : hoursAgo(ticket.resolvedHoursAgo),
      },
    });
  }

  console.log("Seed terminé");
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
