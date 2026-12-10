import type { CSSProperties } from "react";
import {
  PRIMARY_NAV_ITEMS,
  isNavItemActive,
  type NavItem,
} from "../../features/navigation/nav-items.js";

export interface SidebarProps {
  items?: readonly NavItem[];
  activePath: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate?: (href: string) => void;
  brandName?: string;
}

const sidebarStyle: CSSProperties = {
  width: "240px",
  minWidth: "240px",
  borderRight: "1px solid #e5e7eb",
  backgroundColor: "#f8fafc",
  padding: "1rem",
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
};

export function Sidebar({
  items = PRIMARY_NAV_ITEMS,
  activePath,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  brandName = "HR & Payroll",
}: SidebarProps) {
  return (
    <aside
      aria-label="Primary Sidebar Navigation"
      data-testid="app-sidebar"
      data-mobile-open={mobileOpen ? "true" : "false"}
      style={sidebarStyle}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
        }}
      >
        <span style={{ fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
          {brandName}
        </span>
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            style={{
              border: "1px solid #cbd5e1",
              backgroundColor: "#ffffff",
              borderRadius: "6px",
              padding: "0.25rem 0.5rem",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        )}
      </div>

      <nav aria-label="Main menu">
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
          }}
        >
          {items.map((item) => {
            const active = isNavItemActive(item.href, activePath);
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => {
                    if (onNavigate) {
                      event.preventDefault();
                      onNavigate(item.href);
                    }
                    onCloseMobile();
                  }}
                  style={{
                    display: "block",
                    padding: "0.5rem 0.75rem",
                    borderRadius: "6px",
                    textDecoration: "none",
                    fontWeight: active ? 600 : 400,
                    backgroundColor: active ? "#e0e7ff" : "transparent",
                    color: active ? "#1e3a8a" : "#334155",
                  }}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
