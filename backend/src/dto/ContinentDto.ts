import { Transform } from "class-transformer";
import { IsOptional, IsString, MinLength } from "class-validator";
import { Field, InputType } from "type-graphql";

const trim = () =>
  Transform(({ value }) =>
    typeof value === "string" ? value.trim() : value
  );

/** Données brutes reçues du client pour créer un continent. */
@InputType()
export class CreateContinentDto {
  @trim()
  @IsString()
  @MinLength(1)
  @Field()
  name: string;
}

/** Données brutes reçues du client pour modifier un continent. */
@InputType()
export class UpdateContinentDto implements Partial<CreateContinentDto> {
  @IsOptional()
  @trim()
  @IsString()
  @MinLength(1)
  @Field({ nullable: true })
  name?: string;
}
