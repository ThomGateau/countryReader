import { Field, InputType } from "type-graphql";
import { Country } from "../entities/Country";

@InputType()
export class CountryInput implements Partial<Country> {
  @Field()
  name: string;

  @Field()
  code: string;

  @Field()
  emoji: string;

  @Field()
  capital: string;

  @Field(() => String, { nullable: true })
  specialStatus?: string | null;

  @Field(() => String, { nullable: true })
  specialNote?: string | null;

  @Field()
  continentName: string;
}

@InputType()
export class UpdateCountryInput implements Partial<CountryInput> {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  code?: string;

  @Field({ nullable: true })
  emoji?: string;

  @Field({ nullable: true })
  capital?: string;

  @Field(() => String, { nullable: true })
  specialStatus?: string | null;

  @Field(() => String, { nullable: true })
  specialNote?: string | null;

  @Field({ nullable: true })
  continentName?: string;
}
