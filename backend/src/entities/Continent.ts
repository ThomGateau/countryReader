import {
  BaseEntity,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Country } from "./Country";

@Entity()
export class Continent extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @OneToMany(() => Country, (country) => country.continent)
  countries: Country[];

  static createFrom(input: { name: string }): Continent {
    const continent = new Continent();
    continent.name = input.name;
    return continent;
  }
}
