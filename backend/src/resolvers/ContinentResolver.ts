import { Arg, Int, Mutation, Query, Resolver } from "type-graphql";
import { Continent } from "../entities/Continent";
import { CreateContinentDto, UpdateContinentDto } from "../dto";
import { toContinentInput, toContinentUpdateInput } from "../inputs/ContinentInput";
import { ContinentPresenter } from "../presenters";
import { validateInput } from "../utils/validateInput";

@Resolver(() => ContinentPresenter)
export class ContinentResolver {
  @Query(() => [ContinentPresenter])
  async getAllContinent(): Promise<ContinentPresenter[]> {
    const continents = await Continent.find({
      relations: ["countries"],
      order: { name: "ASC" },
    });
    return ContinentPresenter.fromEntityList(continents);
  }

  @Query(() => ContinentPresenter)
  async getContinentByName(
    @Arg("name") continentName: string
  ): Promise<ContinentPresenter> {
    const name = continentName.trim();
    const continent = await Continent.findOne({
      where: { name },
      relations: ["countries"],
    });
    if (!continent) {
      throw new Error(`Continent "${name}" introuvable.`);
    }
    return ContinentPresenter.fromEntity(continent);
  }

  @Mutation(() => ContinentPresenter)
  async createContinent(
    @Arg("data") plain: CreateContinentDto
  ): Promise<ContinentPresenter> {
    const dto = await validateInput(CreateContinentDto, plain);
    const input = toContinentInput(dto);

    const existing = await Continent.findOneBy({ name: input.name });
    if (existing) {
      throw new Error(`Le continent "${input.name}" existe déjà.`);
    }

    const continent = Continent.createFrom(input);
    const saved = await continent.save();
    saved.countries = [];
    return ContinentPresenter.fromEntity(saved);
  }

  @Mutation(() => ContinentPresenter)
  async updateContinent(
    @Arg("id", () => Int) id: number,
    @Arg("data") plain: UpdateContinentDto
  ): Promise<ContinentPresenter> {
    const dto = await validateInput(UpdateContinentDto, plain);
    const input = toContinentUpdateInput(dto);

    const continent = await Continent.findOne({
      where: { id },
      relations: ["countries"],
    });
    if (!continent) {
      throw new Error(`Continent #${id} introuvable.`);
    }

    if (input.name !== undefined) {
      const existing = await Continent.findOneBy({ name: input.name });
      if (existing && existing.id !== id) {
        throw new Error(`Le continent "${input.name}" existe déjà.`);
      }
      continent.name = input.name;
    }

    const saved = await continent.save();
    return ContinentPresenter.fromEntity(saved);
  }
}
