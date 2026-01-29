import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { config } from "../src/lib/config";

const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });

const prisma = new PrismaClient({ adapter });

async function main() {
  const existing = await prisma.event.findFirst();
  if (!existing) {
    await prisma.event.create({ data: { name: config.eventName } });
    return;
  }

  if (existing.name !== config.eventName) {
    await prisma.event.update({
      where: { id: existing.id },
      data: { name: config.eventName },
    });
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
