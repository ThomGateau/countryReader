import { Field, ObjectType } from "type-graphql";
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@ObjectType()
@Entity()
export class Departement extends BaseEntity {
  @Field()
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column()
  numero: string;

  @Field()
  @Column()
  departement: string;

  @Field()
  @Column()
  prefecture: string;

  @Field()
  @Column()
  region: string;
}
