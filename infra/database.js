import { Client } from "pg";
import { ServiceError } from "./errors.js";

async function query(queryObject) {
  let client;
  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (error) {
    const serviceErrorObject = new ServiceError({
      message: "Database connection or query error.",
      cause: error,
    });
    throw serviceErrorObject;
  } finally {
    if (client && typeof client.end === "function") {
      await client.end();
    }
  }
}

async function getNewClient() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSSLValue(),
  });
  try {
    await client.connect();
    return client;
  } catch (error) {
    const serviceErrorObject = new ServiceError({
      message: "Error connecting to the database.",
      cause: error,
    });
    throw serviceErrorObject;
  }
}

const database = {
  query,
  getNewClient,
};

export default database;

function getSSLValue() {
  return process.env.NODE_ENV === "production" ? true : false;
}
