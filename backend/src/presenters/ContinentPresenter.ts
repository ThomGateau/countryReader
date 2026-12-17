import { plainToInstance, Type } from "class-transformer";
import { Field, Int, ObjectType } from "type-graphql";
import { Continent } from "../entities/Continent";
import { CountrySummaryPresenter } from "./CountryPresenter";

@ObjectType("Continent")
export class ContinentPresenter {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field(() => [CountrySummaryPresenter])
  @Type(() => CountrySummaryPresenter)
  countries: CountrySummaryPresenter[];

  /**
   * Transforme une entité en réponse API (pays triés par nom).
   *
   * @param continent - Continent issu du domaine.
   * @returns L'instance de présentation (via `plainToInstance`).
   */
  static fromEntity(continent: Continent): ContinentPresenter {
    const countries = (continent.countries ?? [])
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "fr"));

    return plainToInstance(ContinentPresenter, {
      id: continent.id,
      name: continent.name,
      countries: countries.map((country) => ({
        id: country.id,
        name: country.name,
        code: country.code,
        emoji: country.emoji,
        capital: country.capital,
        specialStatus: country.specialStatus ?? null,
      })),
    });
  }

  static fromEntityList(continents: Continent[]): ContinentPresenter[] {
    return continents.map((c) => ContinentPresenter.fromEntity(c));
  }
}
