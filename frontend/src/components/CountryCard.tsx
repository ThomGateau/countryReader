import { Link } from "react-router-dom";
import type { Country, CountrySummary } from "../types/geo";
import { GeoPresenter } from "../presenters/geoPresenter";

interface CountryCardProps {
  country: CountrySummary & Partial<Pick<Country, "continent">>;
  fallbackContinent?: string;
}

export const CountryCard = ({
  country,
  fallbackContinent,
}: CountryCardProps) => {
  const vm = GeoPresenter.toCountryCard(country, fallbackContinent);

  return (
    <Link to={vm.detailPath} className="country-card">
      <div className="country-card-top">
        <div className="country-flag" aria-hidden="true">
          {vm.emoji}
        </div>
        <span className="iso-badge">{vm.code}</span>
      </div>

      <div className="country-card-body">
        <h3 className="country-name">{vm.name}</h3>
        <p className="country-capital">
          Capitale : <strong>{vm.capital}</strong>
        </p>
        <div className="country-badges-row">
          <span className={`continent-badge ${vm.continentBadgeClass}`}>
            {vm.continentName}
          </span>
          {vm.specialStatus && (
            <span className="special-badge">✦ {vm.specialStatus}</span>
          )}
        </div>
      </div>

      <div className="country-card-footer">
        <span>Consulter la fiche</span>
        <span aria-hidden="true">→</span>
      </div>
    </Link>
  );
};
