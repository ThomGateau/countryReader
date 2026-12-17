import { Field, InputType } from "type-graphql";
import { Departement } from "../entities/Departement";

/** DTO d'entrée (brut) : filtres de recherche de départements. */
@InputType()
export class DepartementFilterDto implements Partial<Departement> {
  @Field({ nullable: true })
  numero?: string;

  @Field({ nullable: true })
  region?: string;
}
