import { gql } from "@apollo/client";

export const GET_ALL_CONTINENTS = gql`
  query GetAllContinents {
    getAllContinent {
      id
      name
      countries {
        id
        name
        code
        emoji
        capital
        specialStatus
      }
    }
  }
`;

export const GET_ALL_COUNTRIES = gql`
  query GetAllCountries {
    getallCountries {
      id
      name
      code
      emoji
      capital
      specialStatus
      specialNote
      continent {
        id
        name
      }
    }
  }
`;

export const GET_COUNTRY_BY_CODE = gql`
  query GetCountryByCode($code: String!) {
    getCountryByCode(code: $code) {
      id
      name
      code
      emoji
      capital
      specialStatus
      specialNote
      continent {
        id
        name
      }
      latitude
      longitude
      currencies
      officialLanguages
      religions
      governmentType
      headOfState
      wikiSummary
      wikiUrl
    }
  }
`;

export const GET_COUNTRIES_BY_CONTINENT = gql`
  query GetCountriesByContinent($continentName: String!) {
    getCountriesByContinent(continentName: $continentName) {
      id
      name
      code
      emoji
      capital
      specialStatus
      continent {
        id
        name
      }
    }
  }
`;

export const GET_ALL_DEPARTEMENTS = gql`
  query GetAllDepartements {
    getAllDepartement {
      id
      numero
      departement
      prefecture
      region
    }
  }
`;
