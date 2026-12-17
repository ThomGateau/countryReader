import { CreateContinentDto, UpdateContinentDto } from "../dto";

function requiredText(value: string | undefined | null, message: string): string {
  const text = value?.trim() ?? "";
  if (!text) {
    throw new Error(message);
  }
  return text;
}

export interface ContinentInput {
  name: string;
}

export interface ContinentUpdateInput {
  name?: string;
}

export function toContinentInput(dto: CreateContinentDto): ContinentInput {
  return {
    name: requiredText(dto.name, "Le nom du continent est obligatoire."),
  };
}

export function toContinentUpdateInput(
  dto: UpdateContinentDto
): ContinentUpdateInput {
  return {
    name:
      dto.name !== undefined
        ? requiredText(dto.name, "Le nom du continent ne peut pas être vide.")
        : undefined,
  };
}
