import type { Continent, Country, Departement } from "../types/geo";

export interface GetAllContinentsDto {
  getAllContinent: Continent[];
}

export interface GetAllCountriesDto {
  getallCountries: Country[];
}

export interface GetCountryByCodeDto {
  getCountryByCode: Country;
}

export interface GetCountriesByContinentDto {
  getCountriesByContinent: Country[];
}

export interface GetAllDepartementsDto {
  getAllDepartement: Departement[];
}
