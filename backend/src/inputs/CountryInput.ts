import { CreateCountryDto, UpdateCountryDto } from "../dto";
import { Country } from "../entities/Country";

/** Intention validée : données prêtes à créer un pays. */
export interface CountryInput {
  name: string;
  code: string;
  emoji: string;
  capital: string;
  specialStatus: string | null;
  specialNote: string | null;
  continentName: string;
}

/** Intention validée : données prêtes à modifier un pays. */
export interface CountryUpdateInput {
  name?: string;
  code?: string;
  emoji?: string;
  capital?: string;
  specialStatus?: string | null;
  specialNote?: string | null;
  continentName?: string;
}

/**
 * Construit l'intention de création à partir du DTO déjà validé.
 *
 * @param dto - DTO validé par `validateInput`.
 * @returns Les données normalisées pour le domaine.
 */
export function toCountryInput(dto: CreateCountryDto): CountryInput {
  return {
    name: dto.name,
    code: Country.normalizeCode(dto.code),
    emoji: dto.emoji,
    capital: dto.capital,
    specialStatus: dto.specialStatus || null,
    specialNote: dto.specialNote || null,
    continentName: dto.continentName,
  };
}

/**
 * Construit l'intention de modification à partir du DTO déjà validé.
 *
 * @param dto - DTO validé par `validateInput`.
 * @returns Les données normalisées pour le domaine.
 */
export function toCountryUpdateInput(dto: UpdateCountryDto): CountryUpdateInput {
  return {
    ...dto,
    code: dto.code !== undefined ? Country.normalizeCode(dto.code) : undefined,
    specialStatus:
      dto.specialStatus !== undefined ? dto.specialStatus || null : undefined,
    specialNote:
      dto.specialNote !== undefined ? dto.specialNote || null : undefined,
  };
}
