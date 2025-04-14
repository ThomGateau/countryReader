import { Arg, Mutation, Query, Resolver } from "type-graphql";
import { Country } from "../entities/Country";
import { CountryInput } from "../inputs/CountryInputs";
import { Continent } from "../entities/Continent";

@Resolver(Country)
export class CountryResolver {
  @Query(() => [Country])
  async getallCountries() {
    return await Country.find({ order: { name: "DESC" } });
  }

  @Query(() => Country)
  async getCountryByCode(@Arg("code") codeData: string) {
    return Country.findOneByOrFail({ code: codeData });
  }

  @Query(() => [Country])
  async getCountriesByContinent(@Arg("continentName") continentName: string) {
    return Country.find({
      where: {
        continent: {
          name: continentName,
        },
      },
      order: { name: "ASC" },
    });
  }

  @Mutation(() => Country)
  async createCountry(@Arg("data") newCountryData: CountryInput) {
    const continent = await Continent.findOneByOrFail({
      name: newCountryData.continentName,
    });
    if (!continent) {
      throw new Error(`Continent "${newCountryData.continentName}" not found`);
    }
    const newCountry = Country.create({
      continent: continent,
      ...newCountryData,
    });
    return await newCountry.save();
  }
}
