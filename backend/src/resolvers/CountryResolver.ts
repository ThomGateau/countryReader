import { Arg, Int, Mutation, Query, Resolver } from "type-graphql";
import { Country } from "../entities/Country";
import { Continent } from "../entities/Continent";
import { CountryInput, UpdateCountryInput } from "../inputs/CountryInputs";

const COUNTRY_CODE = /^[A-Z]{2,3}$/;

@Resolver(Country)
export class CountryResolver {
  @Query(() => [Country])
  async getallCountries() {
    return await Country.find({ order: { name: "ASC" } });
  }

  @Query(() => Country)
  async getCountryByCode(@Arg("code") codeData: string) {
    const code = codeData.trim().toUpperCase();
    return await Country.findOneByOrFail({ code });
  }

  @Query(() => [Country])
  async getCountriesByContinent(@Arg("continentName") continentName: string) {
    return await Country.find({
      where: {
        continent: {
          name: continentName.trim(),
        },
      },
      order: { name: "ASC" },
    });
  }

  @Mutation(() => Country)
  async createCountry(@Arg("data") newCountryData: CountryInput) {
    const name = newCountryData.name.trim();
    const code = newCountryData.code.trim().toUpperCase();
    const emoji = newCountryData.emoji.trim();
    const capital = newCountryData.capital.trim();
    const continentName = newCountryData.continentName.trim();

    if (!name || !code || !emoji || !capital || !continentName) {
      throw new Error("Tous les champs du pays sont obligatoires.");
    }
    if (!COUNTRY_CODE.test(code)) {
      throw new Error("Le code pays doit contenir 2 ou 3 lettres (ex: FR).");
    }

    const existing = await Country.findOneBy({ code });
    if (existing) {
      throw new Error(
        `Un pays avec le code "${code}" existe déjà (${existing.name}).`
      );
    }

    const continent = await Continent.findOneByOrFail({ name: continentName });
    if (!continent) {
      throw new Error(`Continent "${continentName}" introuvable.`);
    }

    const newCountry = Country.create({
      name,
      code,
      emoji,
      capital,
      specialStatus: newCountryData.specialStatus?.trim() || null,
      specialNote: newCountryData.specialNote?.trim() || null,
      continent,
    });
    return await newCountry.save();
  }

  @Mutation(() => Country)
  async updateCountry(
    @Arg("id", () => Int) id: number,
    @Arg("data") data: UpdateCountryInput
  ) {
    const country = await Country.findOneBy({ id });
    if (!country) {
      throw new Error(`Pays #${id} introuvable.`);
    }

    if (data.name !== undefined) {
      const name = data.name.trim();
      if (!name) {
        throw new Error("Le nom du pays ne peut pas être vide.");
      }
      country.name = name;
    }

    if (data.code !== undefined) {
      const code = data.code.trim().toUpperCase();
      if (!COUNTRY_CODE.test(code)) {
        throw new Error("Le code pays doit contenir 2 ou 3 lettres (ex: FR).");
      }
      const existing = await Country.findOneBy({ code });
      if (existing && existing.id !== id) {
        throw new Error(`Un autre pays utilise déjà le code "${code}".`);
      }
      country.code = code;
    }

    if (data.emoji !== undefined) {
      const emoji = data.emoji.trim();
      if (!emoji) {
        throw new Error("L'emoji du drapeau ne peut pas être vide.");
      }
      country.emoji = emoji;
    }

    if (data.capital !== undefined) {
      const capital = data.capital.trim();
      if (!capital) {
        throw new Error("La capitale ne peut pas être vide.");
      }
      country.capital = capital;
    }

    if (data.specialStatus !== undefined) {
      country.specialStatus = data.specialStatus?.trim() || null;
    }

    if (data.specialNote !== undefined) {
      country.specialNote = data.specialNote?.trim() || null;
    }

    if (data.continentName !== undefined) {
      const continent = await Continent.findOneBy({
        name: data.continentName.trim(),
      });
      if (!continent) {
        throw new Error(`Continent "${data.continentName}" introuvable.`);
      }
      country.continent = continent;
    }

    return await country.save();
  }

  @Mutation(() => Boolean)
  async deleteCountry(@Arg("id", () => Int) id: number) {
    const country = await Country.findOneBy({ id });
    if (!country) {
      throw new Error(`Pays #${id} introuvable.`);
    }
    await country.remove();
    return true;
  }
}
