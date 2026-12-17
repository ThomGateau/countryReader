import { plainToInstance } from "class-transformer";
import { validate, ValidationError } from "class-validator";

type ClassType<T extends object> = new () => T;

type FieldErrors = Record<string, string[]>;

/**
 * Transforme une donnée brute en instance de DTO, puis valide les contraintes déclarées.
 *
 * @param Dto - Classe de DTO portant les décorateurs `class-validator`.
 * @param plain - Donnée reçue du client (type inconnu, vérifié avant usage).
 * @returns L'instance validée du DTO.
 * @throws {Error} Si la donnée n'est pas un objet ou si au moins une contrainte échoue.
 */
export async function validateInput<T extends object>(
  Dto: ClassType<T>,
  plain: unknown
): Promise<T> {
  if (plain === null || typeof plain !== "object" || Array.isArray(plain)) {
    throw new Error("Les données envoyées doivent être un objet.");
  }

  const instance = plainToInstance(Dto, plain);
  const errors = await validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    throw new Error(formatErrors(errors));
  }

  return instance;
}

function formatErrors(errors: ValidationError[]): string {
  const fields: FieldErrors = {};

  const collect = (items: ValidationError[]) => {
    for (const error of items) {
      const messages = error.constraints
        ? Object.values(error.constraints)
        : [];
      if (messages.length > 0) {
        fields[error.property] = [
          ...(fields[error.property] ?? []),
          ...messages,
        ];
      }
      if (error.children) collect(error.children);
    }
  };

  collect(errors);
  const details = Object.entries(fields)
    .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
    .join("; ");

  return `Données invalides (${details}).`;
}
