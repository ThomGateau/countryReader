import { CreateContinentDto, UpdateContinentDto } from "../dto";

/** Intention validée : données prêtes à créer un continent. */
export interface ContinentInput {
  name: string;
}

/** Intention validée : données prêtes à modifier un continent. */
export interface ContinentUpdateInput {
  name?: string;
}

/**
 * Construit l'intention de création à partir du DTO déjà validé.
 *
 * @param dto - DTO validé par `validateInput`.
 * @returns Les données normalisées pour le domaine.
 */
export function toContinentInput(dto: CreateContinentDto): ContinentInput {
  return { ...dto };
}

/**
 * Construit l'intention de modification à partir du DTO déjà validé.
 *
 * @param dto - DTO validé par `validateInput`.
 * @returns Les données normalisées pour le domaine.
 */
export function toContinentUpdateInput(
  dto: UpdateContinentDto
): ContinentUpdateInput {
  return { ...dto };
}
