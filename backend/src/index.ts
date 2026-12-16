import "reflect-metadata";
import { buildSchema } from "type-graphql";
import { appDataSource } from "./config/db";
import { ApolloServer } from "@apollo/server";
import { CountryResolver } from "./resolvers/CountryResolver";
import { startStandaloneServer } from "@apollo/server/standalone";
import { ContinentResolver } from "./resolvers/ContinentResolver";
import { DepartementResolver } from "./resolvers/DepartementResolver";
import { saveData } from "../dataSave";

const cliArg = process.argv[2];

const main = async (command?: string) => {
  await appDataSource.initialize();

  const schema = await buildSchema({
    resolvers: [CountryResolver, ContinentResolver, DepartementResolver],
  });

  const server = new ApolloServer({ schema });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 8000 },
  });

  console.log(`🚀 Server listening at: ${url}`);

  if (command === "dataSave") {
    console.log("Saving the data ...");
    await saveData();
  }
};

main(cliArg).catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
