import type {
  Continent,
  Country,
  CountrySummary,
  Departement,
} from "../types/geo";
import { getContinentBadgeClass } from "../utils/continentStyle";

export interface CountryCardViewModel extends CountrySummary {
  continentName: string;
  continentBadgeClass: string;
  detailPath: string;
}

export interface ContinentStatViewModel extends Pick<Continent, "id" | "name"> {
  countryCount: number;
}

export type DepartementViewModel = Departement & {
  label: string;
};

export class GeoPresenter {
  static toCountryCard(
    country: CountrySummary & Partial<Pick<Country, "continent">>,
    fallbackContinent?: string
  ): CountryCardViewModel {
    const continentName =
      country.continent?.name ?? fallbackContinent ?? "Inconnu";

    return {
      id: country.id,
      name: country.name,
      code: country.code,
      emoji: country.emoji,
      capital: country.capital || "—",
      specialStatus: country.specialStatus ?? null,
      continentName,
      continentBadgeClass: getContinentBadgeClass(continentName),
      detailPath: `/countries/${country.code}`,
    };
  }

  static toContinentStats(
    continents: Continent[],
    countries: Country[]
  ): ContinentStatViewModel[] {
    const counts = new Map<string, number>();
    for (const c of countries) {
      counts.set(c.continent.name, (counts.get(c.continent.name) ?? 0) + 1);
    }

    return continents.map((continent) => ({
      id: continent.id,
      name: continent.name,
      countryCount: counts.get(continent.name) ?? 0,
    }));
  }

  static toDepartementCard(dept: Departement): DepartementViewModel {
    return {
      ...dept,
      label: `${dept.numero} · ${dept.departement}`,
    };
  }
}
