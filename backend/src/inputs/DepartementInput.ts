import { DepartementFilterDto } from "../dto";

export interface DepartementFilterInput {
  numero?: string;
  region?: string;
}

export function toDepartementFilterInput(
  dto: DepartementFilterDto
): DepartementFilterInput {
  return {
    numero: dto.numero?.trim().toUpperCase() || undefined,
    region: dto.region?.trim() || undefined,
  };
}
