import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { useSearchParams } from "react-router-dom";
import {
  GET_ALL_CONTINENTS,
  GET_ALL_COUNTRIES,
} from "../graphql/queries";
import type {
  GetAllContinentsDto,
  GetAllCountriesDto,
} from "../dto/geoDto";
import { GeoPresenter } from "../presenters/geoPresenter";
import { CountryCard } from "../components/CountryCard";
import { RevisionTabs } from "../components/RevisionTabs";
import {
  EmptyState,
  ErrorState,
  LoadingGrid,
} from "../components/StateFeedback";

type SortMode = "name-asc" | "name-desc" | "code-asc";

export const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedContinent = searchParams.get("continent") ?? "Tous";

  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("name-asc");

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

  const countries = useMemo(
    () => countriesData?.getallCountries ?? [],
    [countriesData]
  );
  const continents = useMemo(
    () => continentsData?.getAllContinent ?? [],
    [continentsData]
  );

  const continentStats = useMemo(
    () => GeoPresenter.toContinentStats(continents, countries),
    [continents, countries]
  );

  const activeContinentsCount = useMemo(
    () => continentStats.filter((c) => c.countryCount > 0).length,
    [continentStats]
  );

  const filteredCountries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = countries.filter((country) => {
      const matchesContinent =
        selectedContinent === "Tous" ||
        country.continent.name === selectedContinent;

      if (!matchesContinent) return false;
      if (!query) return true;

      return (
        country.name.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query) ||
        country.capital.toLowerCase().includes(query) ||
        country.continent.name.toLowerCase().includes(query) ||
        Boolean(country.specialStatus?.toLowerCase().includes(query))
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === "name-desc") {
        return b.name.localeCompare(a.name, "fr");
      }
      if (sortMode === "code-asc") {
        return a.code.localeCompare(b.code, "fr");
      }
      return a.name.localeCompare(b.name, "fr");
    });
  }, [countries, selectedContinent, searchQuery, sortMode]);

  const handleSelectContinent = (continentName: string) => {
    if (continentName === "Tous") {
      searchParams.delete("continent");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ continent: continentName }, { replace: true });
    }
  };

  const isLoading = countriesLoading || continentsLoading;
  const error = countriesError || continentsError;

  return (
    <div>
      <RevisionTabs />

      <section className="hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">Révision · Monde</span>
          <h1 className="hero-title">
            Révisez les pays, drapeaux et capitales
          </h1>
          <p className="hero-desc">
            Parcourez les fiches par continent, mémorisez chaque drapeau,
            code ISO et capitale avant de tester vos connaissances dans le Quizz.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-pill">
            <span className="stat-value">{countries.length}</span>
            <span className="stat-label">Pays à réviser</span>
          </div>
          <div className="stat-pill">
            <span className="stat-value">
              {activeContinentsCount}/{continents.length}
            </span>
            <span className="stat-label">Continents actifs</span>
          </div>
        </div>
      </section>

      <section className="toolbar" aria-label="Filtres et recherche">
        <div className="toolbar-top">
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">
              🔍
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Rechercher un pays, une capitale ou un code ISO (ex: Tokyo, FR)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Rechercher un pays"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Effacer la recherche"
              >
                ✕
              </button>
            )}
          </div>

          <div className="toolbar-controls">
            <select
              className="select-input"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Trier les pays"
            >
              <option value="name-asc">Nom (A → Z)</option>
              <option value="name-desc">Nom (Z → A)</option>
              <option value="code-asc">Code ISO (A → Z)</option>
            </select>
          </div>
        </div>

        <div className="continent-pills" role="tablist" aria-label="Filtrer par continent">
          <button
            type="button"
            role="tab"
            aria-selected={selectedContinent === "Tous"}
            className={`continent-pill ${selectedContinent === "Tous" ? "active" : ""}`}
            onClick={() => handleSelectContinent("Tous")}
          >
            <span>Tous</span>
            <span className="pill-count">{countries.length}</span>
          </button>

          {continentStats.map((continent) => {
            const isActive = selectedContinent === continent.name;
            return (
              <button
                key={continent.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`continent-pill ${isActive ? "active" : ""}`}
                onClick={() => handleSelectContinent(continent.name)}
              >
                <span>{continent.name}</span>
                <span className="pill-count">{continent.countryCount}</span>
              </button>
            );
          })}
        </div>
      </section>

      {isLoading ? (
        <LoadingGrid count={8} />
      ) : error ? (
        <ErrorState
          message={error.message}
          onRetry={() => {
            void refetchCountries();
            void refetchContinents();
          }}
        />
      ) : filteredCountries.length === 0 ? (
        <EmptyState
          title="Aucun pays trouvé"
          description={
            searchQuery
              ? `Aucun résultat pour "${searchQuery}" dans ${selectedContinent === "Tous" ? "la liste" : selectedContinent}.`
              : `Aucun pays n'est enregistré pour le continent ${selectedContinent}.`
          }
          actionLabel="Réinitialiser les filtres"
          onAction={() => {
            setSearchQuery("");
            handleSelectContinent("Tous");
          }}
        />
      ) : (
        <>
          <div className="results-bar">
            <span>
              <strong>{filteredCountries.length}</strong>{" "}
              {filteredCountries.length > 1 ? "pays affichés" : "pays affiché"}
              {selectedContinent !== "Tous" ? ` en ${selectedContinent}` : ""}
            </span>
          </div>

          <div className="country-grid">
            {filteredCountries.map((country) => (
              <CountryCard key={country.id} country={country} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
