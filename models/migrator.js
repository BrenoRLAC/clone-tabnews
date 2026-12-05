import { runner } from "node-pg-migrate";
import { resolve } from "node:path";
import database from "infra/database.js";
import { InternalServerError, ServiceError } from "infra/errors.js";

const defaultMigrationOptions = {
  dir: resolve("infra", "migrations"),
  direction: "up",
  verbose: true,
  migrationsTable: "pgmigrations",
};

async function listPendingMigrations() {
  let dbClient;
  try {
    dbClient = await database.getNewClient();
  } catch (error) {
    throw new ServiceError({ cause: error });
  }

  try {
    return await runner({ ...defaultMigrationOptions, dbClient, dryRun: true });
  } catch (error) {
    throw new InternalServerError({ cause: error });
  } finally {
    await dbClient?.end();
  }
}

async function runPendingMigrations() {
  let dbClient;
  try {
    dbClient = await database.getNewClient();
  } catch (error) {
    throw new ServiceError({ cause: error });
  }

  try {
    return await runner({
      ...defaultMigrationOptions,
      dbClient,
      dryRun: false,
    });
  } catch (error) {
    throw new InternalServerError({ cause: error });
  } finally {
    await dbClient?.end();
  }
}

const migrator = {
  listPendingMigrations,
  runPendingMigrations,
};

export default migrator;
