import { Field, InputType } from "type-graphql";
import { Country } from "../entities/Country";

@InputType()
export class CountryInput implements Partial<Country> {
  @Field({ nullable: true })
  id?: number;

  @Field()
  name: string;

  @Field()
  code: string;

  @Field()
  emoji: string;

  @Field()
  continentName: string;
}
