export interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = "Loading workspace..." }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="shell-loading-state"
      style={{
        padding: "1.5rem",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        backgroundColor: "#f8fafc",
        color: "#334155",
      }}
    >
      <p style={{ margin: 0, fontWeight: 500 }}>{label}</p>
    </div>
  );
}
