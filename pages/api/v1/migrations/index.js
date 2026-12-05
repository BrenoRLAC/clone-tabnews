import migrator from "models/migrator.js";
import { createNextHandler, createRouter } from "infra/controller.js";

const router = createRouter(["GET", "POST"]);

router.get("*", async (c) => {
  const pendingMigrations = await migrator.listPendingMigrations();
  return c.json(pendingMigrations, 200);
});

router.post("*", async (c) => {
  const migratedMigrations = await migrator.runPendingMigrations();

  if (migratedMigrations.length > 0) {
    return c.json(migratedMigrations, 201);
  }
  return c.json(migratedMigrations, 200);
});

export default createNextHandler(router);
