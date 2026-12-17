import { Transform } from "class-transformer";
import { IsOptional, IsString, Matches, MinLength } from "class-validator";
import { Field, InputType } from "type-graphql";

const CODE = /^[A-Za-z]{2,3}$/;

const trim = () =>
  Transform(({ value }) => (typeof value === "string" ? value.trim() : value));

@InputType()
export class CreateCountryDto {
  @trim()
  @IsString()
  @MinLength(2)
  @Field()
  name: string;

  @trim()
  @IsString()
  @Matches(CODE, { message: "Le code pays doit contenir 2 ou 3 lettres." })
  @Field()
  code: string;

  @trim()
  @IsString()
  @MinLength(2)
  @Field()
  emoji: string;

  @trim()
  @IsString()
  @MinLength(2)
  @Field()
  capital: string;

  @IsOptional()
  @trim()
  @IsString()
  @Field(() => String, { nullable: true })
  specialStatus?: string | null;

  @IsOptional()
  @trim()
  @IsString()
  @Field(() => String, { nullable: true })
  specialNote?: string | null;

  @trim()
  @IsString()
  @MinLength(2)
  @Field()
  continentName: string;
}

@InputType()
export class UpdateCountryDto implements Partial<CreateCountryDto> {
  @IsOptional()
  @trim()
  @IsString()
  @MinLength(2)
  @Field({ nullable: true })
  name?: string;

  @IsOptional()
  @trim()
  @IsString()
  @Matches(CODE, { message: "Le code pays doit contenir 2 ou 3 lettres." })
  @Field({ nullable: true })
  code?: string;

  @IsOptional()
  @trim()
  @IsString()
  @MinLength(2)
  @Field({ nullable: true })
  emoji?: string;

  @IsOptional()
  @trim()
  @IsString()
  @MinLength(2)
  @Field({ nullable: true })
  capital?: string;

  @IsOptional()
  @trim()
  @IsString()
  @Field(() => String, { nullable: true })
  specialStatus?: string | null;

  @IsOptional()
  @trim()
  @IsString()
  @Field(() => String, { nullable: true })
  specialNote?: string | null;

  @IsOptional()
  @trim()
  @IsString()
  @MinLength(2)
  @Field({ nullable: true })
  continentName?: string;
}
