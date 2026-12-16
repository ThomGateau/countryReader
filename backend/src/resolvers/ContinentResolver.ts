import { Arg, Int, Mutation, Query, Resolver } from "type-graphql";
import { Continent } from "../entities/Continent";
import { ContinentInput, UpdateContinentInput } from "../inputs/ContinentInputs";

@Resolver(Continent)
export class ContinentResolver {
  @Query(() => [Continent])
  async getAllContinent() {
    return await Continent.find({
      relations: ["countries"],
      order: { name: "ASC" },
    });
  }

  @Query(() => Continent)
  async getContinentByName(@Arg("name") continentName: string) {
    const name = continentName.trim();
    return await Continent.findOneOrFail({
      where: { name },
      relations: ["countries"],
    });
  }

  @Mutation(() => Continent)
  async createContinent(@Arg("data") newContinentData: ContinentInput) {
    const name = newContinentData.name.trim();
    if (!name) {
      throw new Error("Le nom du continent est obligatoire.");
    }

    const existing = await Continent.findOneBy({ name });
    if (existing) {
      throw new Error(`Le continent "${name}" existe déjà.`);
    }

    const newContinent = Continent.create({ name });
    const result = await newContinent.save();
    result.countries = [];
    return result;
  }

  @Mutation(() => Continent)
  async updateContinent(
    @Arg("id", () => Int) id: number,
    @Arg("data") data: UpdateContinentInput
  ) {
    const continent = await Continent.findOne({
      where: { id },
      relations: ["countries"],
    });
    if (!continent) {
      throw new Error(`Continent #${id} introuvable.`);
    }

    if (data.name !== undefined) {
      const name = data.name.trim();
      if (!name) {
        throw new Error("Le nom du continent ne peut pas être vide.");
      }
      const existing = await Continent.findOneBy({ name });
      if (existing && existing.id !== id) {
        throw new Error(`Le continent "${name}" existe déjà.`);
      }
      continent.name = name;
    }

    return await continent.save();
  }
}
