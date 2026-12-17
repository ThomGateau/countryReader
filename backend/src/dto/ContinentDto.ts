import { Field, InputType } from "type-graphql";

/** DTO d'entrée (brut) : données reçues du client pour créer un continent. */
@InputType()
export class CreateContinentDto {
  @Field()
  name: string;
}

/** DTO d'entrée (brut) : données reçues du client pour modifier un continent. */
@InputType()
export class UpdateContinentDto implements Partial<CreateContinentDto> {
  @Field({ nullable: true })
  name?: string;
}
