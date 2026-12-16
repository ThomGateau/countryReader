import { Field, ObjectType } from "type-graphql";
import {
  BaseEntity,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Continent } from "./Continent";

@ObjectType()
@Entity()
export class Country extends BaseEntity {
  @Field()
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column()
  name: string;

  @Field()
  @Column({ unique: true })
  code: string;

  @Field()
  @Column()
  emoji: string;

  @Field()
  @Column({ default: "" })
  capital: string;

  @Field(() => String, { nullable: true })
  @Column({ type: "varchar", nullable: true })
  specialStatus?: string | null;

  @Field(() => String, { nullable: true })
  @Column({ type: "text", nullable: true })
  specialNote?: string | null;

  @Field(() => Continent)
  @ManyToOne(() => Continent, (continent) => continent.countries, {
    onDelete: "CASCADE",
    eager: true,
  })
  continent: Continent;
}
