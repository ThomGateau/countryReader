import { Arg, Query, Resolver } from "type-graphql";
import { FindOptionsWhere } from "typeorm";
import { Departement } from "../entities/Departement";
import { DepartementFilterDto } from "../dto";
import { toDepartementFilterInput } from "../inputs/DepartementInput";
import { DepartementPresenter } from "../presenters";
import { validateInput } from "../utils/validateInput";

@Resolver(() => DepartementPresenter)
export class DepartementResolver {
  @Query(() => [DepartementPresenter])
  async getAllDepartement(
    @Arg("filter", () => DepartementFilterDto, { nullable: true })
    plain?: DepartementFilterDto
  ): Promise<DepartementPresenter[]> {
    const filter = plain
      ? toDepartementFilterInput(await validateInput(DepartementFilterDto, plain))
      : {};

    const where: FindOptionsWhere<Departement> = {};
    if (filter.numero) where.numero = filter.numero;
    if (filter.region) where.region = filter.region;

    const departements = await Departement.find({
      where,
      order: { numero: "ASC" },
    });
    return DepartementPresenter.fromEntityList(departements);
  }

  @Query(() => DepartementPresenter)
  async getDepartementByNumero(
    @Arg("numero") numero: string
  ): Promise<DepartementPresenter> {
    const normalized = numero.trim().toUpperCase();
    const departement = await Departement.findOneBy({ numero: normalized });
    if (!departement) {
      throw new Error(`Département "${normalized}" introuvable.`);
    }
    return DepartementPresenter.fromEntity(departement);
  }
}
