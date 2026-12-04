import database from "infra/database.js";
import { createNextHandler, createRouter } from "infra/controller.js";

const router = createRouter(["GET"]);

router.get("*", async (c) => {
  const updatedAt = new Date().toISOString();

  const versionRequest = await database.query("SHOW server_version;");
  const version = versionRequest.rows[0].server_version;

  const maxConnectionsRequest = await database.query("SHOW max_connections;");
  const maxConnections = parseInt(
    maxConnectionsRequest.rows[0].max_connections,
    10,
  );

  const databaseName = process.env.POSTGRES_DB;
  const result = await database.query({
    text: "SELECT count(*)::int FROM pg_stat_activity WHERE datname = $1;",
    values: [databaseName],
  });
  const openedConnections = result.rows[0].count;

  return c.json(
    {
      updated_at: updatedAt,
      dependencies: {
        version,
        maxConnections,
        openedConnections,
      },
    },
    200,
  );
});

export default createNextHandler(router);
