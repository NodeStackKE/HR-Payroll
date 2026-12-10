import type { CSSProperties } from "react";

export interface HeaderProps {
  title?: string;
  userPlaceholderLabel?: string;
  onToggleMobileMenu: () => void;
}

const headerStyle: CSSProperties = {
  height: "64px",
  borderBottom: "1px solid #e5e7eb",
  backgroundColor: "#ffffff",
  padding: "0 1.25rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "1rem",
};

export function Header({
  title = "Workspace",
  userPlaceholderLabel = "Authenticated User",
  onToggleMobileMenu,
}: HeaderProps) {
  return (
    <header data-testid="app-header" style={headerStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <button
          type="button"
          aria-label="Toggle navigation menu"
          data-testid="mobile-menu-toggle"
          onClick={onToggleMobileMenu}
          style={{
            border: "1px solid #cbd5e1",
            backgroundColor: "#f8fafc",
            borderRadius: "6px",
            padding: "0.375rem 0.625rem",
            cursor: "pointer",
            fontSize: "0.875rem",
          }}
        >
          Menu
        </button>
        <h1 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>
          {title}
        </h1>
      </div>

      <div
        data-testid="header-user-placeholder"
        style={{
          fontSize: "0.875rem",
          color: "#475569",
          padding: "0.375rem 0.75rem",
          borderRadius: "9999px",
          backgroundColor: "#f1f5f9",
        }}
      >
        {userPlaceholderLabel}
      </div>
    </header>
  );
}
