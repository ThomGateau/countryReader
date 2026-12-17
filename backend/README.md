# countryReader — backend

API GraphQL (TypeGraphQL + Apollo Server) sur SQLite.

## Utilisation

```bash
npm install
npm run dataSave   # peuple la base : 5 continents, 197 pays, 101 départements
npm start          # http://localhost:8000
```

Vérification des types : `npm run typecheck`.

## Organisation

`dto` (entrée) → `inputs` → `entities` → `presenters` (sortie) → `resolvers` (orchestration).

- `dto/` : données brutes GraphQL, normalisées avec `class-transformer` et validées avec `class-validator`.
- `inputs/` : données validées, prêtes pour les entités.
- `entities/` : entités TypeORM.
- `presenters/` : réponses GraphQL construites avec `plainToInstance`.
- `resolvers/` : requêtes et mutations, sans logique métier.
