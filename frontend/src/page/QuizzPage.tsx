import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@apollo/client";
import { Link } from "react-router-dom";
import {
  GET_ALL_CONTINENTS,
  GET_ALL_COUNTRIES,
  GET_ALL_DEPARTEMENTS,
} from "../graphql/queries";
import type {
  GetAllContinentsDto,
  GetAllCountriesDto,
  GetAllDepartementsDto,
} from "../dto/geoDto";
import { ErrorState, LoadingGrid } from "../components/StateFeedback";
import {
  generateQuizQuestion,
  isAnswerCorrect,
  type QuizDifficulty,
  type QuizMistake,
  type QuizQuestion,
  type QuizTheme,
} from "../utils/quizGenerator";

type GamePhase = "setup" | "playing" | "gameover";

const MAX_LIVES = 3;

function getRecordKey(theme: QuizTheme, difficulty: QuizDifficulty): string {
  return `atlasgeo_best_${theme}_${difficulty}`;
}

function readBestScore(theme: QuizTheme, difficulty: QuizDifficulty): number {
  try {
    const raw = localStorage.getItem(getRecordKey(theme, difficulty));
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(
  theme: QuizTheme,
  difficulty: QuizDifficulty,
  score: number
): void {
  try {
    localStorage.setItem(getRecordKey(theme, difficulty), String(score));
  } catch {
    // ignore storage errors
  }
}

const THEME_OPTIONS: Array<{
  id: QuizTheme;
  icon: string;
  title: string;
  desc: string;
}> = [
  {
    id: "mixte",
    icon: "🌐",
    title: "Tout mélangé",
    desc: "Pays, drapeaux, capitales, continents et départements français",
  },
  {
    id: "monde",
    icon: "🌍",
    title: "Monde uniquement",
    desc: "Drapeaux → pays, pays → capitales et continents",
  },
  {
    id: "france",
    icon: "🇫🇷",
    title: "France uniquement",
    desc: "Numéros, noms, préfectures et régions des 101 départements",
  },
];

export const QuizzPage = () => {
  const {
    data: countriesData,
    loading: countriesLoading,
    error: countriesError,
    refetch: refetchCountries,
  } = useQuery<GetAllCountriesDto>(GET_ALL_COUNTRIES);

  const {
    data: continentsData,
    loading: continentsLoading,
    error: continentsError,
    refetch: refetchContinents,
  } = useQuery<GetAllContinentsDto>(GET_ALL_CONTINENTS);

  const {
    data: deptData,
    loading: deptLoading,
    error: deptError,
    refetch: refetchDepts,
  } = useQuery<GetAllDepartementsDto>(GET_ALL_DEPARTEMENTS);

  const countries = useMemo(
    () => countriesData?.getallCountries ?? [],
    [countriesData]
  );
  const continents = useMemo(
    () => continentsData?.getAllContinent ?? [],
    [continentsData]
  );
  const departements = useMemo(
    () => deptData?.getAllDepartement ?? [],
    [deptData]
  );

  const [theme, setTheme] = useState<QuizTheme>("mixte");
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("qcm");
  const [phase, setPhase] = useState<GamePhase>("setup");

  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [questionsCount, setQuestionsCount] = useState(0);
  const [bestScore, setBestScore] = useState(() =>
    readBestScore("mixte", "qcm")
  );
  const [isNewRecord, setIsNewRecord] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(
    null
  );
  const [recentKeys, setRecentKeys] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(
    null
  );
  const [mistakes, setMistakes] = useState<QuizMistake[]>([]);

  const textInputRef = useRef<HTMLInputElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setBestScore(readBestScore(theme, difficulty));
  }, [theme, difficulty]);

  useEffect(() => {
    if (phase === "playing" && lastAnswerCorrect === null && difficulty === "libre") {
      textInputRef.current?.focus();
    }
    if (phase === "playing" && lastAnswerCorrect !== null) {
      nextBtnRef.current?.focus();
    }
  }, [phase, lastAnswerCorrect, difficulty, currentQuestion]);

  const loadNextQuestion = (keysHistory: string[]) => {
    const next = generateQuizQuestion({
      theme,
      difficulty,
      countries,
      continents,
      departements,
      recentKeys: keysHistory,
    });
    if (!next) return;
    setCurrentQuestion(next);
    setRecentKeys([...keysHistory, next.key].slice(-12));
    setSelectedAnswer(null);
    setTextInput("");
    setLastAnswerCorrect(null);
  };

  const startGame = () => {
    const initialBest = readBestScore(theme, difficulty);
    setBestScore(initialBest);
    setIsNewRecord(false);
    setLives(MAX_LIVES);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setQuestionsCount(0);
    setMistakes([]);
    setRecentKeys([]);
    setPhase("playing");

    const first = generateQuizQuestion({
      theme,
      difficulty,
      countries,
      continents,
      departements,
      recentKeys: [],
    });
    if (first) {
      setCurrentQuestion(first);
      setRecentKeys([first.key]);
      setSelectedAnswer(null);
      setTextInput("");
      setLastAnswerCorrect(null);
    }
  };

  const submitAnswer = (rawAnswer: string) => {
    if (!currentQuestion || lastAnswerCorrect !== null) return;

    const correct =
      difficulty === "qcm"
        ? rawAnswer === currentQuestion.correctAnswer
        : isAnswerCorrect(rawAnswer, currentQuestion);

    setSelectedAnswer(rawAnswer);
    setLastAnswerCorrect(correct);
    setQuestionsCount((prev) => prev + 1);

    if (correct) {
      const newScore = score + 1;
      const newStreak = streak + 1;
      setScore(newScore);
      setStreak(newStreak);
      setBestStreak((prev) => Math.max(prev, newStreak));

      if (newScore > bestScore) {
        setBestScore(newScore);
        setIsNewRecord(true);
        saveBestScore(theme, difficulty, newScore);
      }
    } else {
      setLives((prev) => Math.max(0, prev - 1));
      setStreak(0);
      setMistakes((prev) => [
        ...prev,
        {
          question: currentQuestion,
          userAnswer: rawAnswer.trim() || "(vide)",
        },
      ]);
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    submitAnswer(textInput);
  };

  const handleAdvance = () => {
    if (lives <= 0) {
      setPhase("gameover");
      return;
    }
    loadNextQuestion(recentKeys);
  };

  const isLoading = countriesLoading || continentsLoading || deptLoading;
  const error = countriesError || continentsError || deptError;

  if (isLoading) {
    return <LoadingGrid count={4} />;
  }

  if (error) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => {
          void refetchCountries();
          void refetchContinents();
          void refetchDepts();
        }}
      />
    );
  }

  if (phase === "setup") {
    return (
      <div className="quiz-container">
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-eyebrow">Mode Survie · 3 vies</span>
            <h1 className="hero-title">Testez vos connaissances</h1>
            <p className="hero-desc">
              Enchaînez un maximum de bonnes réponses avec 3 vies. Drapeaux,
              capitales, continents, numéros et préfectures des départements
              français : jusqu&apos;où irez-vous ?
            </p>
          </div>

          <div className="hero-stats">
            <div className="stat-pill">
              <span className="stat-value">❤️❤️❤️</span>
              <span className="stat-label">3 vies par partie</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">{bestScore}</span>
              <span className="stat-label">Record (ce mode)</span>
            </div>
          </div>
        </section>

        <section className="quiz-setup-card">
          <div className="setup-block">
            <h2 className="setup-title">1. Choisissez votre thème</h2>
            <div className="theme-grid">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-tile ${theme === opt.id ? "active" : ""}`}
                  onClick={() => setTheme(opt.id)}
                >
                  <span className="choice-tile-icon" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <span className="choice-tile-title">{opt.title}</span>
                  <span className="choice-tile-desc">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="setup-block">
            <h2 className="setup-title">2. Choisissez la difficulté</h2>
            <div className="difficulty-grid">
              <button
                type="button"
                className={`choice-tile ${difficulty === "qcm" ? "active" : ""}`}
                onClick={() => setDifficulty("qcm")}
              >
                <span className="choice-tile-icon" aria-hidden="true">
                  🎯
                </span>
                <span className="choice-tile-title">QCM · 4 propositions</span>
                <span className="choice-tile-desc">
                  Choisissez la bonne réponse parmi 4 cartes.
                </span>
              </button>

              <button
                type="button"
                className={`choice-tile ${difficulty === "libre" ? "active" : ""}`}
                onClick={() => setDifficulty("libre")}
              >
                <span className="choice-tile-icon" aria-hidden="true">
                  ✍️
                </span>
                <span className="choice-tile-title">Difficile · Saisie libre</span>
                <span className="choice-tile-desc">
                  Tapez la réponse au clavier (accents et majuscules tolérés).
                </span>
              </button>
            </div>
          </div>

          <div className="setup-footer">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={startGame}
            >
              Lancer la partie Survie →
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (phase === "gameover") {
    return (
      <div className="quiz-container">
        <section className="quiz-gameover-card">
          <div className="gameover-header">
            <span className="gameover-badge">
              {isNewRecord ? "🏆 Nouveau record !" : "Partie terminée"}
            </span>
            <h1 className="gameover-title">
              Vous avez tenu {score}{" "}
              {score > 1 ? "bonnes réponses" : "bonne réponse"} !
            </h1>
            <p className="hero-desc">
              {questionsCount} questions jouées · Meilleure série :{" "}
              <strong>{bestStreak}</strong> · Record actuel dans ce mode :{" "}
              <strong>{bestScore}</strong>
            </p>
          </div>

          <div className="gameover-stats">
            <div className="stat-pill">
              <span className="stat-value">{score}</span>
              <span className="stat-label">Score final</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">🔥 {bestStreak}</span>
              <span className="stat-label">Meilleure série</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">🏆 {bestScore}</span>
              <span className="stat-label">Record</span>
            </div>
          </div>

          {mistakes.length > 0 && (
            <div className="mistakes-section">
              <h2 className="section-heading">
                À réviser ({mistakes.length}{" "}
                {mistakes.length > 1 ? "erreurs" : "erreur"})
              </h2>
              <div className="mistakes-list">
                {mistakes.map((m, idx) => (
                  <div key={`${m.question.key}-${idx}`} className="mistake-item">
                    <div className="mistake-top">
                      <span className="mistake-cat">
                        {m.question.categoryLabel}
                      </span>
                      <span className="mistake-visual">{m.question.visual}</span>
                    </div>
                    <p className="mistake-prompt">{m.question.prompt}</p>
                    <p className="mistake-answers">
                      Votre réponse :{" "}
                      <span className="answer-wrong">{m.userAnswer}</span> ·
                      Bonne réponse :{" "}
                      <span className="answer-right">
                        {m.question.correctAnswer}
                      </span>
                    </p>
                    <p className="mistake-expl">{m.question.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="gameover-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={startGame}
            >
              Rejouer (même mode)
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPhase("setup")}
            >
              Changer de thème / difficulté
            </button>
            <Link to="/" className="btn btn-secondary">
              Retour en Révision
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="quiz-hud">
        <div className="hud-lives" aria-label={`${lives} vies restantes`}>
          {Array.from({ length: MAX_LIVES }).map((_, idx) => (
            <span
              key={idx}
              className={`heart ${idx < lives ? "alive" : "lost"}`}
              aria-hidden="true"
            >
              {idx < lives ? "❤️" : "🤍"}
            </span>
          ))}
        </div>

        <div className="hud-metrics">
          <div className="hud-chip">
            Score : <strong>{score}</strong>
          </div>
          <div className="hud-chip">
            🔥 Série : <strong>{streak}</strong>
          </div>
          <div className="hud-chip">
            🏆 Record : <strong>{bestScore}</strong>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setPhase("setup")}
        >
          Quitter
        </button>
      </div>

      {currentQuestion && (
        <article className="quiz-card">
          <div className="quiz-card-header">
            <span className="quiz-category-pill">
              {currentQuestion.categoryLabel}
            </span>
            <span className="quiz-question-num">
              Question #{questionsCount + (lastAnswerCorrect === null ? 1 : 0)}
            </span>
          </div>

          <h1 className="quiz-prompt">{currentQuestion.prompt}</h1>

          {currentQuestion.visual && (
            <div className={`quiz-visual quiz-visual-${currentQuestion.visualType ?? "text"}`}>
              {currentQuestion.visual}
            </div>
          )}

          {difficulty === "qcm" ? (
            <div className="quiz-choices">
              {currentQuestion.choices.map((choice) => {
                const isSelected = selectedAnswer === choice;
                const isCorrectChoice = choice === currentQuestion.correctAnswer;
                let stateClass = "";
                if (lastAnswerCorrect !== null) {
                  if (isCorrectChoice) {
                    stateClass = "correct";
                  } else if (isSelected && !isCorrectChoice) {
                    stateClass = "wrong";
                  } else {
                    stateClass = "dimmed";
                  }
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    className={`quiz-choice-btn ${stateClass}`}
                    disabled={lastAnswerCorrect !== null}
                    onClick={() => submitAnswer(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          ) : (
            <form className="quiz-free-form" onSubmit={handleTextSubmit}>
              <input
                ref={textInputRef}
                type="text"
                className="search-input quiz-free-input"
                placeholder="Tapez votre réponse ici..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                disabled={lastAnswerCorrect !== null}
                aria-label="Votre réponse"
              />
              {lastAnswerCorrect === null && (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!textInput.trim()}
                >
                  Valider
                </button>
              )}
            </form>
          )}

          {lastAnswerCorrect !== null && (
            <div
              className={`quiz-feedback ${lastAnswerCorrect ? "feedback-ok" : "feedback-ko"}`}
              role="status"
            >
              <div className="feedback-text">
                <strong>
                  {lastAnswerCorrect
                    ? "✅ Bonne réponse !"
                    : `❌ Raté ! Il fallait répondre : ${currentQuestion.correctAnswer}`}
                </strong>
                <p>{currentQuestion.explanation}</p>
              </div>
              <button
                ref={nextBtnRef}
                type="button"
                className="btn btn-primary"
                onClick={handleAdvance}
              >
                {lives <= 0 ? "Voir le bilan →" : "Question suivante →"}
              </button>
            </div>
          )}
        </article>
      )}
    </div>
  );
};
