import { Arg, Int, Mutation, Query, Resolver } from "type-graphql";
import { Country } from "../entities/Country";
import { Continent } from "../entities/Continent";
import { CreateCountryDto, UpdateCountryDto } from "../dto";
import { toCountryInput, toCountryUpdateInput } from "../inputs/CountryInput";
import { CountryPresenter } from "../presenters";
import { validateInput } from "../utils/validateInput";

@Resolver(() => CountryPresenter)
export class CountryResolver {
  @Query(() => [CountryPresenter])
  async getallCountries(): Promise<CountryPresenter[]> {
    const countries = await Country.find({ order: { name: "ASC" } });
    return CountryPresenter.fromEntityList(countries);
  }

  @Query(() => CountryPresenter)
  async getCountryByCode(@Arg("code") codeData: string): Promise<CountryPresenter> {
    const code = Country.normalizeCode(codeData);
    const country = await Country.findOneBy({ code });
    if (!country) {
      throw new Error(`Aucun pays trouvé avec le code "${code}".`);
    }
    return CountryPresenter.fromEntity(country);
  }

  @Query(() => [CountryPresenter])
  async getCountriesByContinent(
    @Arg("continentName") continentName: string
  ): Promise<CountryPresenter[]> {
    const countries = await Country.find({
      where: { continent: { name: continentName.trim() } },
      order: { name: "ASC" },
    });
    return CountryPresenter.fromEntityList(countries);
  }

  @Mutation(() => CountryPresenter)
  async createCountry(@Arg("data") plain: CreateCountryDto): Promise<CountryPresenter> {
    const dto = await validateInput(CreateCountryDto, plain);
    const input = toCountryInput(dto);

    const existing = await Country.findOneBy({ code: input.code });
    if (existing) {
      throw new Error(
        `Un pays avec le code "${input.code}" existe déjà (${existing.name}).`
      );
    }

    const continent = await Continent.findOneBy({ name: input.continentName });
    if (!continent) {
      throw new Error(`Continent "${input.continentName}" introuvable.`);
    }

    const country = Country.createFrom({ ...input, continent });
    const saved = await country.save();
    return CountryPresenter.fromEntity(saved);
  }

  @Mutation(() => CountryPresenter)
  async updateCountry(
    @Arg("id", () => Int) id: number,
    @Arg("data") plain: UpdateCountryDto
  ): Promise<CountryPresenter> {
    const dto = await validateInput(UpdateCountryDto, plain);
    const input = toCountryUpdateInput(dto);

    const country = await Country.findOneBy({ id });
    if (!country) {
      throw new Error(`Pays #${id} introuvable.`);
    }

    if (input.name !== undefined) country.name = input.name;

    if (input.code !== undefined) {
      const existing = await Country.findOneBy({ code: input.code });
      if (existing && existing.id !== id) {
        throw new Error(`Un autre pays utilise déjà le code "${input.code}".`);
      }
      country.code = input.code;
    }

    if (input.emoji !== undefined) country.emoji = input.emoji;
    if (input.capital !== undefined) country.capital = input.capital;
    if (input.specialStatus !== undefined) country.specialStatus = input.specialStatus;
    if (input.specialNote !== undefined) country.specialNote = input.specialNote;

    if (input.continentName !== undefined) {
      const continent = await Continent.findOneBy({ name: input.continentName });
      if (!continent) {
        throw new Error(`Continent "${input.continentName}" introuvable.`);
      }
      country.continent = continent;
    }

    const saved = await country.save();
    return CountryPresenter.fromEntity(saved);
  }

  @Mutation(() => Boolean)
  async deleteCountry(@Arg("id", () => Int) id: number): Promise<boolean> {
    const country = await Country.findOneBy({ id });
    if (!country) {
      throw new Error(`Pays #${id} introuvable.`);
    }
    await country.remove();
    return true;
  }
}
