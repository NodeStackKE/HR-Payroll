import { AppShell } from "../../components/shell/AppShell.js";

const PLACEHOLDER_CARDS = [
  {
    id: "workforce-overview",
    title: "Workforce Overview",
    description: "Placeholder module summary for upcoming workforce views.",
  },
  {
    id: "payroll-cycle",
    title: "Payroll Cycle Status",
    description: "Placeholder module summary for upcoming payroll workflows.",
  },
  {
    id: "recent-activity",
    title: "Recent Activity",
    description: "Placeholder activity feed container for authenticated users.",
  },
] as const;

export function DashboardPlaceholderPage() {
  return (
    <AppShell pageTitle="Dashboard" activePath="/dashboard">
      <section aria-label="Dashboard Placeholder Overview">
        <div style={{ marginBottom: "1.25rem" }}>
          <h2 style={{ margin: "0 0 0.25rem 0", fontSize: "1.25rem" }}>
            Welcome to the HR &amp; Payroll Portal
          </h2>
          <p style={{ margin: 0, color: "#475569" }}>
            Placeholder dashboard shell ready for feature modules.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
          }}
        >
          {PLACEHOLDER_CARDS.map((card) => (
            <article
              key={card.id}
              data-testid={`placeholder-card-${card.id}`}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "1rem",
              }}
            >
              <h3 style={{ margin: "0 0 0.375rem 0", fontSize: "1rem" }}>
                {card.title}
              </h3>
              <p style={{ margin: 0, color: "#64748b", fontSize: "0.875rem" }}>
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

export default DashboardPlaceholderPage;
