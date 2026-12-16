import "reflect-metadata";
import { appDataSource } from "../config/db";

const ALLOWED_TABLES = new Set(["country", "continent", "departement"]);
const table = process.argv[2];

async function dropTable(tableName?: string) {
  if (!tableName || !ALLOWED_TABLES.has(tableName)) {
    console.error(
      `Nom de table invalide. Tables autorisées : ${Array.from(ALLOWED_TABLES).join(", ")}`
    );
    process.exit(1);
  }

  await appDataSource.initialize();
  const queryRunner = appDataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.query(`DROP TABLE IF EXISTS "${tableName}"`);

  console.log(`Table "${tableName}" supprimée.`);
  await queryRunner.release();
  await appDataSource.destroy();
}

dropTable(table);
