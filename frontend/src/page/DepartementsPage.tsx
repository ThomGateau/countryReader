import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_DEPARTEMENTS } from "../graphql/queries";
import type { GetAllDepartementsDto } from "../dto/geoDto";
import { RevisionTabs } from "../components/RevisionTabs";
import {
  EmptyState,
  ErrorState,
  LoadingGrid,
} from "../components/StateFeedback";

export const DepartementsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("Toutes");

  const { data, loading, error, refetch } =
    useQuery<GetAllDepartementsDto>(GET_ALL_DEPARTEMENTS);

  const departements = useMemo(
    () => data?.getAllDepartement ?? [],
    [data]
  );

  const regions = useMemo(() => {
    const unique = new Set(departements.map((d) => d.region));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "fr"));
  }, [departements]);

  const filteredDepartements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departements.filter((dept) => {
      const matchesRegion =
        selectedRegion === "Toutes" || dept.region === selectedRegion;
      if (!matchesRegion) return false;
      if (!q) return true;

      return (
        dept.numero.toLowerCase().includes(q) ||
        dept.departement.toLowerCase().includes(q) ||
        dept.prefecture.toLowerCase().includes(q) ||
        dept.region.toLowerCase().includes(q)
      );
    });
  }, [departements, selectedRegion, searchQuery]);

  return (
    <div>
      <RevisionTabs />

      <section className="hero">
        <div className="hero-copy">
          <span className="hero-eyebrow">Révision · France</span>
          <h1 className="hero-title">Départements français</h1>
          <p className="hero-desc">
            Mémorisez les {departements.length || 101} départements de France
            métropolitaine et d&apos;outre-mer, leur numéro, leur préfecture et
            leur région.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-pill">
            <span className="stat-value">{departements.length}</span>
            <span className="stat-label">Départements</span>
          </div>
          <div className="stat-pill">
            <span className="stat-value">{regions.length}</span>
            <span className="stat-label">Régions</span>
          </div>
        </div>
      </section>

      <section className="toolbar" aria-label="Filtres départements">
        <div className="toolbar-top">
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">
              🔍
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Rechercher par numéro, nom ou préfecture (ex: 44, Lyon, Finistère)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Rechercher un département"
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
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              aria-label="Filtrer par région"
            >
              <option value="Toutes">Toutes les régions ({regions.length})</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingGrid count={9} />
      ) : error ? (
        <ErrorState
          message={error.message}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : filteredDepartements.length === 0 ? (
        <EmptyState
          icon="🇫🇷"
          title="Aucun département trouvé"
          description="Essaie avec un autre numéro, une autre préfecture ou réinitialise les filtres."
          actionLabel="Réinitialiser"
          onAction={() => {
            setSearchQuery("");
            setSelectedRegion("Toutes");
          }}
        />
      ) : (
        <>
          <div className="results-bar">
            <span>
              <strong>{filteredDepartements.length}</strong>{" "}
              {filteredDepartements.length > 1
                ? "départements affichés"
                : "département affiché"}
            </span>
          </div>

          <div className="dept-grid">
            {filteredDepartements.map((dept) => (
              <article key={dept.id} className="dept-card">
                <div className="dept-top">
                  <h3 className="dept-name">{dept.departement}</h3>
                  <span className="dept-numero">{dept.numero}</span>
                </div>
                <p className="dept-info">
                  Préfecture : <strong>{dept.prefecture}</strong>
                </p>
                <div className="dept-region">{dept.region}</div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
