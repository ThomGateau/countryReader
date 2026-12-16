import { Field, InputType } from "type-graphql";
import { Departement } from "../entities/Departement";

@InputType()
export class DepartementFilterInput implements Partial<Departement> {
  @Field({ nullable: true })
  numero?: string;

  @Field({ nullable: true })
  region?: string;
}
