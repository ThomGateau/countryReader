import { DataSource } from "typeorm";
import { Country } from "../entities/Country";
import { Continent } from "../entities/Continent";
import { Departement } from "../entities/Departement";

export const appDataSource = new DataSource({
  type: "sqlite",
  database: "./db.sqlite",
  synchronize: true,
  logging: false,
  entities: [Country, Continent, Departement],
});
