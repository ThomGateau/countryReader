import { NavLink } from "react-router-dom";

export const RevisionTabs = () => {
  return (
    <div className="revision-subnav" role="navigation" aria-label="Sous-rubriques de révision">
      <div className="revision-tabs">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `revision-tab ${isActive ? "active" : ""}`
          }
        >
          🌍 Pays &amp; Continents
        </NavLink>
        <NavLink
          to="/revision/departements"
          className={({ isActive }) =>
            `revision-tab ${isActive ? "active" : ""}`
          }
        >
          🇫🇷 Départements français
        </NavLink>
      </div>
      <span className="revision-badge">Mode Révision · Lecture seule</span>
    </div>
  );
};
