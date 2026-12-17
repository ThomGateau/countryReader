import { DepartementFilterDto } from "../dto";

/** Intention validée : filtres prêts à rechercher un département. */
export interface DepartementFilterInput {
  numero?: string;
  region?: string;
}

/**
 * Construit l'intention de filtrage à partir du DTO déjà validé.
 *
 * @param dto - DTO validé par `validateInput` (déjà normalisé par ses transformations).
 * @returns Les filtres prêts pour la requête.
 */
export function toDepartementFilterInput(
  dto: DepartementFilterDto
): DepartementFilterInput {
  return { ...dto };
}
