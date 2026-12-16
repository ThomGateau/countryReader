import { useQuery } from "@apollo/client";
import { Link, useParams } from "react-router-dom";
import {
  GET_COUNTRIES_BY_CONTINENT,
  GET_COUNTRY_BY_CODE,
} from "../graphql/queries";
import type {
  GetCountriesByContinentDto,
  GetCountryByCodeDto,
} from "../dto/geoDto";
import { getContinentBadgeClass } from "../utils/continentStyle";
import { CountryCard } from "../components/CountryCard";
import { RevisionTabs } from "../components/RevisionTabs";
import { ErrorState, LoadingGrid } from "../components/StateFeedback";

export const CountryDetailPage = () => {
  const { code = "" } = useParams<{ code: string }>();

  const { data, loading, error, refetch } = useQuery<GetCountryByCodeDto>(
    GET_COUNTRY_BY_CODE,
    {
      variables: { code },
      skip: !code,
    }
  );

  const country = data?.getCountryByCode;

  const { data: siblingData } = useQuery<GetCountriesByContinentDto>(
    GET_COUNTRIES_BY_CONTINENT,
    {
      variables: { continentName: country?.continent.name ?? "" },
      skip: !country?.continent.name,
    }
  );

  if (loading) {
    return (
      <div>
        <RevisionTabs />
        <LoadingGrid count={3} />
      </div>
    );
  }

  if (error || !country) {
    return (
      <div>
        <RevisionTabs />
        <Link to="/" className="breadcrumb">
          ← Retour à la révision des pays
        </Link>
        <ErrorState
          title={`Pays "${code.toUpperCase()}" introuvable`}
          message={
            error?.message ?? "Ce code pays ne correspond à aucune entrée."
          }
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const badgeClass = getContinentBadgeClass(country.continent.name);
  const relatedCountries = (siblingData?.getCountriesByContinent ?? []).filter(
    (c) => c.id !== country.id
  );

  return (
    <div>
      <RevisionTabs />

      <Link to="/" className="breadcrumb">
        ← Retour à la révision des pays
      </Link>

      <article className="detail-card">
        <div className="detail-header">
          <div className="detail-identity">
            <div className="detail-flag" aria-hidden="true">
              {country.emoji}
            </div>
            <div>
              <h1 className="detail-title">{country.name}</h1>
              <div className="detail-meta">
                <span className="iso-badge">{country.code}</span>
                <Link
                  to={`/?continent=${encodeURIComponent(country.continent.name)}`}
                  className={`continent-badge ${badgeClass}`}
                >
                  {country.continent.name}
                </Link>
                {country.specialStatus && (
                  <span className="special-badge">
                    ✦ {country.specialStatus}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="detail-actions">
            <Link to="/quizz" className="btn btn-primary">
              Tester au Quizz →
            </Link>
          </div>
        </div>

        <div className="detail-specs">
          <div className="spec-item">
            <div className="spec-label">Pays</div>
            <div className="spec-value">{country.name}</div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Capitale</div>
            <div className="spec-value">{country.capital || "—"}</div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Code ISO</div>
            <div className="spec-value" style={{ fontFamily: "var(--font-mono)" }}>
              {country.code}
            </div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Continent</div>
            <div className="spec-value">{country.continent.name}</div>
          </div>
        </div>

        {country.specialStatus && (
          <aside className="special-callout" aria-label="Mention spéciale">
            <div className="special-callout-header">
              <span className="special-badge">✦ Mention spéciale</span>
              <h2 className="special-callout-title">
                Statut particulier : {country.specialStatus}
              </h2>
            </div>

            {country.specialNote && (
              <p className="special-callout-note">{country.specialNote}</p>
            )}

            <div className="special-definition">
              <h3>Qu&apos;est-ce qu&apos;un État libre associé ?</h3>
              <p>
                Un <strong>État libre associé</strong> est un État doté de sa
                propre Constitution et d&apos;une pleine autonomie pour gérer ses
                affaires intérieures (et souvent sa politique étrangère), qui
                choisit volontairement de s&apos;associer par traité à un État
                partenaire plus grand. Ici, les <strong>Îles Cook</strong> et{" "}
                <strong>Niue</strong> sont en libre association avec la
                Nouvelle-Zélande, qui assure leur défense sur demande et avec
                laquelle leurs citoyens partagent la nationalité néo-zélandaise.
                Sans être membres de l&apos;ONU, ils sont reconnus comme États
                non membres ayant la capacité de conclure des traités
                internationaux (ce qui porte souvent le total à 197 États dans
                les quiz de géographie).
              </p>
            </div>
          </aside>
        )}
      </article>

      {relatedCountries.length > 0 && (
        <section>
          <h2 className="section-heading">
            Autres pays en {country.continent.name} ({relatedCountries.length})
          </h2>
          <div className="country-grid">
            {relatedCountries.map((sibling) => (
              <CountryCard key={sibling.id} country={sibling} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
