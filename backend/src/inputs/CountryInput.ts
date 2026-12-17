import { CreateCountryDto, UpdateCountryDto } from "../dto";
import { Country } from "../entities/Country";

function requiredText(value: string | undefined | null, message: string): string {
  const text = value?.trim() ?? "";
  if (!text) {
    throw new Error(message);
  }
  return text;
}

function optionalText(value: string | undefined | null): string | null {
  return value?.trim() || null;
}

export interface CountryInput {
  name: string;
  code: string;
  emoji: string;
  capital: string;
  specialStatus: string | null;
  specialNote: string | null;
  continentName: string;
}

export interface CountryUpdateInput {
  name?: string;
  code?: string;
  emoji?: string;
  capital?: string;
  specialStatus?: string | null;
  specialNote?: string | null;
  continentName?: string;
}

export function toCountryInput(dto: CreateCountryDto): CountryInput {
  return {
    name: requiredText(dto.name, "Le nom du pays est obligatoire."),
    code: Country.normalizeCode(dto.code),
    emoji: requiredText(dto.emoji, "L'emoji du drapeau est obligatoire."),
    capital: requiredText(dto.capital, "La capitale est obligatoire."),
    specialStatus: optionalText(dto.specialStatus),
    specialNote: optionalText(dto.specialNote),
    continentName: requiredText(
      dto.continentName,
      "Le continent est obligatoire."
    ),
  };
}

export function toCountryUpdateInput(dto: UpdateCountryDto): CountryUpdateInput {
  return {
    name:
      dto.name !== undefined
        ? requiredText(dto.name, "Le nom du pays ne peut pas être vide.")
        : undefined,
    code:
      dto.code !== undefined ? Country.normalizeCode(dto.code) : undefined,
    emoji:
      dto.emoji !== undefined
        ? requiredText(dto.emoji, "L'emoji du drapeau ne peut pas être vide.")
        : undefined,
    capital:
      dto.capital !== undefined
        ? requiredText(dto.capital, "La capitale ne peut pas être vide.")
        : undefined,
    specialStatus:
      dto.specialStatus !== undefined
        ? optionalText(dto.specialStatus)
        : undefined,
    specialNote:
      dto.specialNote !== undefined ? optionalText(dto.specialNote) : undefined,
    continentName:
      dto.continentName !== undefined
        ? requiredText(dto.continentName, "Le continent est obligatoire.")
        : undefined,
  };
}
