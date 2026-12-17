import { plainToInstance } from "class-transformer";
import { Field, Int, ObjectType } from "type-graphql";
import { Departement } from "../entities/Departement";

@ObjectType("Departement")
export class DepartementPresenter {
  @Field(() => Int)
  id: number;

  @Field()
  numero: string;

  @Field()
  departement: string;

  @Field()
  prefecture: string;

  @Field()
  region: string;

  /**
   * Transforme une entité en réponse API.
   *
   * @param departement - Département issu du domaine.
   * @returns L'instance de présentation (via `plainToInstance`).
   */
  static fromEntity(departement: Departement): DepartementPresenter {
    return plainToInstance(DepartementPresenter, {
      id: departement.id,
      numero: departement.numero,
      departement: departement.departement,
      prefecture: departement.prefecture,
      region: departement.region,
    });
  }

  static fromEntityList(departements: Departement[]): DepartementPresenter[] {
    return departements.map((d) => DepartementPresenter.fromEntity(d));
  }
}
