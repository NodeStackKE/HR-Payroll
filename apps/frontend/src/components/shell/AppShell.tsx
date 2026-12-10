import { useState, type ReactNode } from "react";
import type { NavItem } from "../../features/navigation/nav-items.js";
import { ErrorState } from "./ErrorState.js";
import { Header } from "./Header.js";
import { LoadingState } from "./LoadingState.js";
import { Sidebar } from "./Sidebar.js";

export interface AppShellProps {
  children: ReactNode;
  pageTitle?: string;
  activePath?: string;
  navItems?: readonly NavItem[];
  onNavigate?: (href: string) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  userPlaceholderLabel?: string;
}

export function AppShell({
  children,
  pageTitle = "Dashboard",
  activePath = "/dashboard",
  navItems,
  onNavigate,
  isLoading = false,
  errorMessage = null,
  onRetry,
  userPlaceholderLabel,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div
      data-testid="app-shell"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexWrap: "wrap",
        backgroundColor: "#f1f5f9",
        color: "#0f172a",
      }}
    >
      <Sidebar
        items={navItems}
        activePath={activePath}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={closeMobileMenu}
        onNavigate={onNavigate}
      />

      <div
        style={{
          flex: "1 1 0%",
          minWidth: "280px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header
          title={pageTitle}
          userPlaceholderLabel={userPlaceholderLabel}
          onToggleMobileMenu={toggleMobileMenu}
        />

        <main
          data-testid="app-shell-main"
          style={{
            flex: 1,
            padding: "1.5rem",
          }}
        >
          {isLoading ? (
            <LoadingState />
          ) : errorMessage ? (
            <ErrorState message={errorMessage} onRetry={onRetry} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
