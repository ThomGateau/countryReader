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

  static fromEntity(country: Country): CountrySummaryPresenter {
    return {
      id: country.id,
      name: country.name,
      code: country.code,
      emoji: country.emoji,
      capital: country.capital,
      specialStatus: country.specialStatus ?? null,
    };
  }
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
  continent: ContinentSummaryPresenter;

  static fromEntity(country: Country): CountryPresenter {
    return {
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
    };
  }

  static fromEntityList(countries: Country[]): CountryPresenter[] {
    return countries.map((country) => CountryPresenter.fromEntity(country));
  }
}
