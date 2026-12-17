import {
  BaseEntity,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Continent } from "./Continent";

const COUNTRY_CODE = /^[A-Z]{2,3}$/;

@Entity()
export class Country extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  code: string;

  @Column()
  emoji: string;

  @Column({ default: "" })
  capital: string;

  @Column({ type: "varchar", nullable: true })
  specialStatus?: string | null;

  @Column({ type: "text", nullable: true })
  specialNote?: string | null;

  @Column({ type: "float", nullable: true })
  latitude?: number | null;

  @Column({ type: "float", nullable: true })
  longitude?: number | null;

  @Column({ type: "simple-array", nullable: true })
  currencies?: string[];

  @Column({ type: "simple-array", nullable: true })
  officialLanguages?: string[];

  @Column({ type: "simple-array", nullable: true })
  religions?: string[];

  @Column({ type: "varchar", nullable: true })
  governmentType?: string | null;

  @Column({ type: "varchar", nullable: true })
  headOfState?: string | null;

  @Column({ type: "text", nullable: true })
  wikiSummary?: string | null;

  @Column({ type: "varchar", nullable: true })
  wikiUrl?: string | null;

  @ManyToOne(() => Continent, (continent) => continent.countries, {
    onDelete: "CASCADE",
    eager: true,
  })
  continent: Continent;

  static normalizeCode(value: string): string {
    const code = value.trim().toUpperCase();
    if (!COUNTRY_CODE.test(code)) {
      throw new Error("Le code pays doit contenir 2 ou 3 lettres (ex: FR).");
    }
    return code;
  }

  static createFrom(input: {
    name: string;
    code: string;
    emoji: string;
    capital: string;
    specialStatus: string | null;
    specialNote: string | null;
    continent: Continent;
  }): Country {
    const country = new Country();
    country.name = input.name;
    country.code = input.code;
    country.emoji = input.emoji;
    country.capital = input.capital;
    country.specialStatus = input.specialStatus;
    country.specialNote = input.specialNote;
    country.continent = input.continent;
    return country;
  }
}
