import { Transform } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { Field, InputType } from "type-graphql";

/** Filtres bruts reçus du client pour rechercher un département. */
@InputType()
export class DepartementFilterDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toUpperCase() : value
  )
  @IsString()
  @Field({ nullable: true })
  numero?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim() : value
  )
  @IsString()
  @Field({ nullable: true })
  region?: string;
}
