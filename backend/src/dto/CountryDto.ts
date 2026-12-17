import { Field, InputType } from "type-graphql";

/** DTO d'entrée (brut) : données reçues du client pour créer un pays. */
@InputType()
export class CreateCountryDto {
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

/** DTO d'entrée (brut) : données reçues du client pour modifier un pays. */
@InputType()
export class UpdateCountryDto implements Partial<CreateCountryDto> {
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
