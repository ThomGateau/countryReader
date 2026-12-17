import { DepartementFilterDto } from "../dto";

export interface DepartementFilterInput {
  numero?: string;
  region?: string;
}

export function toDepartementFilterInput(
  dto: DepartementFilterDto,
): DepartementFilterInput {
  return { ...dto };
}
