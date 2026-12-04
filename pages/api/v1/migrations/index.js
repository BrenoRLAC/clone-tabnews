import { runner } from "node-pg-migrate";
import { join } from "path";
import database from "infra/database.js";
import { createNextHandler, createRouter } from "infra/controller.js";

const router = createRouter(["GET", "POST"]);

router.get("*", async (c) => {
  const dbClient = await database.getNewClient();
  try {
    const defaultMigrationOptions = {
      dbClient,
      dryRun: true,
      dir: join(process.cwd(), "infra", "migrations"),
      direction: "up",
      verbose: true,
      migrationsTable: "pgmigrations",
    };

    const pendingMigrations = await runner(defaultMigrationOptions);
    return c.json(pendingMigrations, 200);
  } finally {
    await dbClient.end();
  }
});

router.post("*", async (c) => {
  const dbClient = await database.getNewClient();
  try {
    const defaultMigrationOptions = {
      dbClient,
      dryRun: true,
      dir: join(process.cwd(), "infra", "migrations"),
      direction: "up",
      verbose: true,
      migrationsTable: "pgmigrations",
    };

    const migratedMigrations = await runner({
      ...defaultMigrationOptions,
      dryRun: false,
    });

    if (migratedMigrations.length > 0) {
      return c.json(migratedMigrations, 201);
    }
    return c.json(migratedMigrations, 200);
  } finally {
    await dbClient.end();
  }
});

export default createNextHandler(router);
