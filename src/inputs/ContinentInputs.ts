import { Field, InputType } from "type-graphql";
import { Continent } from "../entities/Continent";

@InputType()
export class ContinentInput implements Partial<Continent> {
  @Field({ nullable: true })
  id?: number;

  @Field()
  name: string;
}
