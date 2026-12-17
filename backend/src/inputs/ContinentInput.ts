import { CreateContinentDto, UpdateContinentDto } from "../dto";

export interface ContinentInput {
  name: string;
}

export interface ContinentUpdateInput {
  name?: string;
}

export function toContinentInput(dto: CreateContinentDto): ContinentInput {
  return { ...dto };
}

export function toContinentUpdateInput(
  dto: UpdateContinentDto,
): ContinentUpdateInput {
  return { ...dto };
}
