import { Link, useLocation } from "react-router-dom";

export const Navbar = () => {
  const { pathname } = useLocation();
  const isQuizz = pathname.startsWith("/quizz");
  const isRevision = !isQuizz;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            🌍
          </span>
          <span className="brand-text">
            <span className="brand-title">AtlasGeo</span>
            <span className="brand-subtitle">Révision &amp; Quizz</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Rubriques principales">
          <Link
            to="/"
            className={`nav-link ${isRevision ? "active" : ""}`}
          >
            📚 Révision
          </Link>
          <Link
            to="/quizz"
            className={`nav-link ${isQuizz ? "active" : ""}`}
          >
            🎯 Quizz (3 vies)
          </Link>
        </nav>

        <div className="nav-actions">
          {isRevision ? (
            <Link to="/quizz" className="btn btn-primary">
              Jouer au Quizz →
            </Link>
          ) : (
            <Link to="/" className="btn btn-secondary">
              Revoir les fiches
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
