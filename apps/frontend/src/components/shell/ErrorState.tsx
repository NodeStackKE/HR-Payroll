export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load view",
  message = "An unexpected display error occurred. Please try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      data-testid="shell-error-state"
      style={{
        padding: "1.5rem",
        border: "1px solid #fecaca",
        borderRadius: "8px",
        backgroundColor: "#fef2f2",
        color: "#991b1b",
      }}
    >
      <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "1rem", fontWeight: 600 }}>
        {title}
      </h2>
      <p style={{ margin: 0 }}>{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            marginTop: "0.75rem",
            border: "1px solid #fca5a5",
            backgroundColor: "#ffffff",
            color: "#991b1b",
            borderRadius: "6px",
            padding: "0.375rem 0.75rem",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
}
