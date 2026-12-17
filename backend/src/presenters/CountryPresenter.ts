import { plainToInstance, Type } from "class-transformer";
import { Field, Int, ObjectType } from "type-graphql";
import { Country } from "../entities/Country";

@ObjectType("ContinentSummary")
export class ContinentSummaryPresenter {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;
}

@ObjectType("CountrySummary")
export class CountrySummaryPresenter {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  code: string;

  @Field()
  emoji: string;

  @Field()
  capital: string;

  @Field(() => String, { nullable: true })
  specialStatus?: string | null;
}

@ObjectType("Country")
export class CountryPresenter {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  code: string;

  @Field()
  emoji: string;

  @Field()
  capital: string;

  @Field(() => String, { nullable: true })
  specialStatus?: string | null;

  @Field(() => String, { nullable: true })
  specialNote?: string | null;

  @Field(() => ContinentSummaryPresenter)
  @Type(() => ContinentSummaryPresenter)
  continent: ContinentSummaryPresenter;

  /**
   * Transforme une entité en réponse API.
   *
   * @param country - Pays issu du domaine.
   * @returns L'instance de présentation (via `plainToInstance`).
   */
  static fromEntity(country: Country): CountryPresenter {
    return plainToInstance(CountryPresenter, {
      id: country.id,
      name: country.name,
      code: country.code,
      emoji: country.emoji,
      capital: country.capital,
      specialStatus: country.specialStatus ?? null,
      specialNote: country.specialNote ?? null,
      continent: {
        id: country.continent.id,
        name: country.continent.name,
      },
    });
  }

  static fromEntityList(countries: Country[]): CountryPresenter[] {
    return countries.map((country) => CountryPresenter.fromEntity(country));
  }
}
