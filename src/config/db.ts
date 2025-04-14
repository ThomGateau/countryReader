import { DataSource } from "typeorm";
import { Country } from "../entities/Country";
import { Continent } from "../entities/Continent";

export const appDataSource = new DataSource({
  type: "sqlite",
  database: "./db.sqlite",
  synchronize: true,
  logging: false,
  entities: [Country, Continent],
});
