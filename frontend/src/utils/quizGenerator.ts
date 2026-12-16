import type { Continent, Country, Departement } from "../types/geo";

export type QuizTheme = "mixte" | "monde" | "france";
export type QuizDifficulty = "qcm" | "libre";

export type QuizQuestionCategory =
  | "flag-to-country"
  | "country-to-capital"
  | "country-to-continent"
  | "numero-to-dept"
  | "dept-to-numero"
  | "dept-to-prefecture"
  | "dept-to-region";

export interface QuizQuestion {
  key: string;
  category: QuizQuestionCategory;
  categoryLabel: string;
  prompt: string;
  visual?: string;
  visualType?: "flag" | "numero" | "text";
  correctAnswer: string;
  acceptedAnswers: string[];
  choices: string[];
  explanation: string;
}

export interface QuizMistake {
  question: QuizQuestion;
  userAnswer: string;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildChoices(correct: string, pool: string[], total = 4): string[] {
  const distractors = shuffle(
    Array.from(new Set(pool.filter((item) => item && item !== correct)))
  ).slice(0, total - 1);

  return shuffle([correct, ...distractors]);
}

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isAnswerCorrect(
  userInput: string,
  question: QuizQuestion
): boolean {
  const normalizedUser = normalizeAnswer(userInput);
  if (!normalizedUser) return false;

  return question.acceptedAnswers.some(
    (accepted) => normalizeAnswer(accepted) === normalizedUser
  );
}

interface GenerateQuestionParams {
  theme: QuizTheme;
  difficulty: QuizDifficulty;
  countries: Country[];
  continents: Continent[];
  departements: Departement[];
  recentKeys: string[];
}

export function generateQuizQuestion({
  theme,
  difficulty,
  countries,
  continents,
  departements,
  recentKeys,
}: GenerateQuestionParams): QuizQuestion | null {
  const validCountries = countries.filter((c) => Boolean(c.capital?.trim()));
  const continentNames = continents.map((c) => c.name);

  const worldCategories: QuizQuestionCategory[] = [];
  if (validCountries.length >= 4) {
    worldCategories.push("flag-to-country", "country-to-capital");
    if (continentNames.length >= 4 && difficulty === "qcm") {
      worldCategories.push("country-to-continent");
    } else if (continentNames.length >= 4 && difficulty === "libre") {
      worldCategories.push("country-to-continent");
    }
  }

  const franceCategories: QuizQuestionCategory[] = [];
  if (departements.length >= 4) {
    franceCategories.push(
      "numero-to-dept",
      "dept-to-numero",
      "dept-to-prefecture"
    );
    // Region names often contain "/" (e.g. "Rhône-Alpes / Auvergne-Rhône-Alpes"), still valid in both modes!
    franceCategories.push("dept-to-region");
  }

  let availableCategories: QuizQuestionCategory[] = [];
  if (theme === "monde") {
    availableCategories = worldCategories;
  } else if (theme === "france") {
    availableCategories = franceCategories;
  } else {
    availableCategories = [...worldCategories, ...franceCategories];
  }

  if (availableCategories.length === 0) {
    return null;
  }

  // Try a few times to avoid repeating a recent question
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const category = pickRandom(availableCategories);
    const question = buildQuestionForCategory(
      category,
      validCountries,
      continentNames,
      departements
    );
    if (!recentKeys.includes(question.key) || attempt === 14) {
      return question;
    }
  }

  return null;
}

function buildQuestionForCategory(
  category: QuizQuestionCategory,
  countries: Country[],
  continentNames: string[],
  departements: Departement[]
): QuizQuestion {
  switch (category) {
    case "flag-to-country": {
      const target = pickRandom(countries);
      return {
        key: `flag-${target.id}`,
        category,
        categoryLabel: "Drapeau → Pays",
        prompt: "À quel pays appartient ce drapeau ?",
        visual: target.emoji,
        visualType: "flag",
        correctAnswer: target.name,
        acceptedAnswers: [target.name],
        choices: buildChoices(
          target.name,
          countries.map((c) => c.name)
        ),
        explanation: `${target.emoji} ${target.name} (${target.code}) · Capitale : ${target.capital}`,
      };
    }

    case "country-to-capital": {
      const target = pickRandom(countries);
      return {
        key: `capital-${target.id}`,
        category,
        categoryLabel: "Pays → Capitale",
        prompt: "Quelle est la capitale de ce pays ?",
        visual: `${target.emoji} ${target.name}`,
        visualType: "text",
        correctAnswer: target.capital,
        acceptedAnswers: [target.capital],
        choices: buildChoices(
          target.capital,
          countries.map((c) => c.capital)
        ),
        explanation: `La capitale de ${target.name} ${target.emoji} est ${target.capital}.`,
      };
    }

    case "country-to-continent": {
      const target = pickRandom(countries);
      return {
        key: `continent-${target.id}`,
        category,
        categoryLabel: "Pays → Continent",
        prompt: "Sur quel continent se trouve ce pays ?",
        visual: `${target.emoji} ${target.name}`,
        visualType: "text",
        correctAnswer: target.continent.name,
        acceptedAnswers: [target.continent.name],
        choices: buildChoices(target.continent.name, continentNames),
        explanation: `${target.name} ${target.emoji} se situe en ${target.continent.name}.`,
      };
    }

    case "numero-to-dept": {
      const target = pickRandom(departements);
      return {
        key: `num-dept-${target.id}`,
        category,
        categoryLabel: "Numéro → Département",
        prompt: "Quel département français porte ce numéro ?",
        visual: target.numero,
        visualType: "numero",
        correctAnswer: target.departement,
        acceptedAnswers: [target.departement],
        choices: buildChoices(
          target.departement,
          departements.map((d) => d.departement)
        ),
        explanation: `Le ${target.numero} est le département ${target.departement} (préfecture : ${target.prefecture}).`,
      };
    }

    case "dept-to-numero": {
      const target = pickRandom(departements);
      const shortNum = target.numero.replace(/^0/, "");
      return {
        key: `dept-num-${target.id}`,
        category,
        categoryLabel: "Département → Numéro",
        prompt: "Quel est le numéro de ce département ?",
        visual: target.departement,
        visualType: "text",
        correctAnswer: target.numero,
        acceptedAnswers:
          shortNum !== target.numero
            ? [target.numero, shortNum]
            : [target.numero],
        choices: buildChoices(
          target.numero,
          departements.map((d) => d.numero)
        ),
        explanation: `${target.departement} porte le numéro ${target.numero}.`,
      };
    }

    case "dept-to-prefecture": {
      const target = pickRandom(departements);
      return {
        key: `dept-pref-${target.id}`,
        category,
        categoryLabel: "Département → Préfecture",
        prompt: "Quelle est la préfecture de ce département ?",
        visual: `${target.departement} (${target.numero})`,
        visualType: "text",
        correctAnswer: target.prefecture,
        acceptedAnswers: [target.prefecture],
        choices: buildChoices(
          target.prefecture,
          departements.map((d) => d.prefecture)
        ),
        explanation: `La préfecture de ${target.departement} (${target.numero}) est ${target.prefecture}.`,
      };
    }

    case "dept-to-region": {
      const target = pickRandom(departements);
      const regionParts = target.region
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean);
      return {
        key: `dept-reg-${target.id}`,
        category,
        categoryLabel: "Département → Région",
        prompt: "Dans quelle région se situe ce département ?",
        visual: `${target.departement} (${target.numero})`,
        visualType: "text",
        correctAnswer: target.region,
        acceptedAnswers: Array.from(new Set([target.region, ...regionParts])),
        choices: buildChoices(
          target.region,
          departements.map((d) => d.region)
        ),
        explanation: `${target.departement} (${target.numero}) appartient à la région ${target.region}.`,
      };
    }
  }
}
