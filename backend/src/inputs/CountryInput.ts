import { CreateCountryDto, UpdateCountryDto } from "../dto";
import { Country } from "../entities/Country";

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
    name: dto.name,
    code: Country.normalizeCode(dto.code),
    emoji: dto.emoji,
    capital: dto.capital,
    specialStatus: dto.specialStatus || null,
    specialNote: dto.specialNote || null,
    continentName: dto.continentName,
  };
}

export function toCountryUpdateInput(
  dto: UpdateCountryDto,
): CountryUpdateInput {
  return {
    ...dto,
    code: dto.code !== undefined ? Country.normalizeCode(dto.code) : undefined,
    specialStatus:
      dto.specialStatus !== undefined ? dto.specialStatus || null : undefined,
    specialNote:
      dto.specialNote !== undefined ? dto.specialNote || null : undefined,
  };
}
