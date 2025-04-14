import { Arg, Mutation, Query, Resolver } from "type-graphql";
import { Continent } from "../entities/Continent";
import { ContinentInput } from "../inputs/ContinentInputs";

@Resolver(Continent)
export class ContinentResolver {
  @Query(() => [Continent])
  async getAllContinent() {
    return await Continent.find();
  }

  @Query(() => Continent)
  async getContinentByName(@Arg("name") continentName: string) {
    return await Continent.findOneByOrFail({ name: continentName });
  }

  @Mutation(() => Continent)
  async createContinent(@Arg("data") newContinentData: ContinentInput) {
    const newContinent = Continent.create({ ...newContinentData });
    const result = await newContinent.save();
    return result;
  }
}
