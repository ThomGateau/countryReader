interface LoadingGridProps {
  count?: number;
}

export const LoadingGrid = ({ count = 8 }: LoadingGridProps) => {
  return (
    <div className="skeleton-grid" aria-busy="true" aria-label="Chargement en cours">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card" />
      ))}
    </div>
  );
};

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState = ({
  title = "Impossible de joindre le serveur GraphQL",
  message,
  onRetry,
}: ErrorStateProps) => {
  return (
    <div className="state-card state-card-error" role="alert">
      <div className="state-icon">🧭</div>
      <h2 className="state-title">{title}</h2>
      <p className="state-desc">
        {message}
        <br />
        Vérifie que le backend tourne bien sur le port <code>8000</code> (<code>npm start</code> dans <code>backend/</code>).
      </p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Réessayer
        </button>
      )}
    </div>
  );
};

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState = ({
  icon = "🗺️",
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) => {
  return (
    <div className="state-card">
      <div className="state-icon">{icon}</div>
      <h2 className="state-title">{title}</h2>
      <p className="state-desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};
