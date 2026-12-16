import { Field, InputType } from "type-graphql";
import { Continent } from "../entities/Continent";

@InputType()
export class ContinentInput implements Partial<Continent> {
  @Field()
  name: string;
}

@InputType()
export class UpdateContinentInput implements Partial<ContinentInput> {
  @Field({ nullable: true })
  name?: string;
}
