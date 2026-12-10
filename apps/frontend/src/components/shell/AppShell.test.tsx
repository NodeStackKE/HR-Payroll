import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PRIMARY_NAV_ITEMS, isNavItemActive } from "../../features/navigation/nav-items.js";
import { AppShell } from "./AppShell.js";
import { DashboardPlaceholderPage } from "../../app/dashboard/page.js";

describe("Frontend Application Shell (FE-002)", () => {
  it("defines reusable primary navigation items and active path matching", () => {
    expect(PRIMARY_NAV_ITEMS.length).toBeGreaterThanOrEqual(4);
    expect(PRIMARY_NAV_ITEMS.map((item) => item.label)).toContain("Dashboard");
    expect(isNavItemActive("/dashboard", "/dashboard")).toBe(true);
    expect(isNavItemActive("/payroll", "/dashboard")).toBe(false);
  });

  it("renders the authenticated shell with sidebar, header, and children", () => {
    const html = renderToStaticMarkup(
      <AppShell pageTitle="Dashboard" activePath="/dashboard">
        <div data-testid="custom-content">Shell Child Content</div>
      </AppShell>
    );

    expect(html).toContain('data-testid="app-shell"');
    expect(html).toContain('data-testid="app-sidebar"');
    expect(html).toContain('data-testid="app-header"');
    expect(html).toContain("Shell Child Content");
    expect(html).toContain('aria-current="page"');
  });

  it("renders loading and error states cleanly when requested", () => {
    const loadingHtml = renderToStaticMarkup(
      <AppShell isLoading>
        <div>Hidden content</div>
      </AppShell>
    );
    expect(loadingHtml).toContain('data-testid="shell-loading-state"');
    expect(loadingHtml).not.toContain("Hidden content");

    const onRetry = vi.fn();
    const errorHtml = renderToStaticMarkup(
      <AppShell errorMessage="Failed to render shell" onRetry={onRetry}>
        <div>Hidden content</div>
      </AppShell>
    );
    expect(errorHtml).toContain('data-testid="shell-error-state"');
    expect(errorHtml).toContain("Failed to render shell");
    expect(errorHtml).toContain("Retry");
  });

  it("renders the placeholder dashboard page with placeholder cards", () => {
    const html = renderToStaticMarkup(<DashboardPlaceholderPage />);
    expect(html).toContain("Welcome to the HR &amp; Payroll Portal");
    expect(html).toContain("Workforce Overview");
    expect(html).toContain("Payroll Cycle Status");
    expect(html).toContain("Recent Activity");
  });
});
