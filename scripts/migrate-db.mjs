import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

nextEnv.loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Set it in .env.local or the server environment.");
  process.exit(1);
}

try {
  const sql = neon(process.env.DATABASE_URL);
  const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
  const statements = schema.split(";").map(statement => statement.trim()).filter(Boolean);
  await sql.transaction(statements.map(statement => sql.query(statement)));
  console.log("Neon connected. RSVP table and index are ready.");
} catch (error) {
  console.error("Database setup failed. Check database access and DATABASE_URL.");
  console.error("Error code:", error?.code ?? error?.cause?.code ?? "CONNECTION_ERROR");
  process.exit(1);
}
