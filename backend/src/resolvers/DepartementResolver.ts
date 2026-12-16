import { Arg, Query, Resolver } from "type-graphql";
import { FindOptionsWhere } from "typeorm";
import { Departement } from "../entities/Departement";
import { DepartementFilterInput } from "../inputs/DepartementInputs";

@Resolver(Departement)
export class DepartementResolver {
  @Query(() => [Departement])
  async getAllDepartement(
    @Arg("filter", () => DepartementFilterInput, { nullable: true })
    filter?: DepartementFilterInput
  ) {
    const where: FindOptionsWhere<Departement> = {};
    if (filter?.numero?.trim()) {
      where.numero = filter.numero.trim().toUpperCase();
    }
    if (filter?.region?.trim()) {
      where.region = filter.region.trim();
    }

    return await Departement.find({
      where,
      order: { numero: "ASC" },
    });
  }

  @Query(() => Departement)
  async getDepartementByNumero(@Arg("numero") numero: string) {
    const normalized = numero.trim().toUpperCase();
    return await Departement.findOneByOrFail({ numero: normalized });
  }
}
