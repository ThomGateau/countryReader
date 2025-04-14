import { buildSchema } from "type-graphql";
import { appDataSource } from "./config/db";
import { ApolloServer } from "@apollo/server";
import { CountryResolver } from "./resolvers/CountryResolver";
import { startStandaloneServer } from "@apollo/server/standalone";
import { ContinentResolver } from "./resolvers/ContinentResolver";

const main = async () => {
  await appDataSource.initialize();

  const schema = await buildSchema({
    resolvers: [CountryResolver, ContinentResolver],
  });

  const server = new ApolloServer({ schema });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 8000 },
  });

  console.log(`🚀 Server listening at: ${url}`);
};

main();
