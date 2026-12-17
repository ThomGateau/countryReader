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
  countries: CountrySummaryPresenter[];

  static fromEntity(continent: Continent): ContinentPresenter {
    const countries = (continent.countries ?? [])
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "fr"))
      .map((country) => CountrySummaryPresenter.fromEntity(country));

    return {
      id: continent.id,
      name: continent.name,
      countries,
    };
  }

  static fromEntityList(continents: Continent[]): ContinentPresenter[] {
    return continents.map((continent) => ContinentPresenter.fromEntity(continent));
  }
}
