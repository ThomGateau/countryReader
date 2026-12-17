export interface Continent {
  id: number;
  name: string;
  countries: CountrySummary[];
}

export type ContinentSummary = Pick<Continent, "id" | "name">;

export interface Country {
  id: number;
  name: string;
  code: string;
  emoji: string;
  capital: string;
  specialStatus?: string | null;
  specialNote?: string | null;
  continent: ContinentSummary;
  latitude?: number | null;
  longitude?: number | null;
  currencies?: string[];
  officialLanguages?: string[];
  religions?: string[];
  governmentType?: string | null;
  headOfState?: string | null;
  wikiSummary?: string | null;
  wikiUrl?: string | null;
}

export type CountrySummary = Omit<Country, "continent" | "specialNote">;

export type CountryInput = Omit<Country, "id" | "continent"> & {
  continentName: string;
};

export type UpdateCountryInput = Partial<CountryInput>;

export interface Departement {
  id: number;
  numero: string;
  departement: string;
  prefecture: string;
  region: string;
}

export type DepartementFilter = Partial<Departement>;
