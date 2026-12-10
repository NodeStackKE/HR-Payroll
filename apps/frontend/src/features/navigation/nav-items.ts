export interface NavItem {
  id: string;
  label: string;
  href: string;
  section: "overview" | "people" | "payroll" | "system";
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    section: "overview",
  },
  {
    id: "employees",
    label: "Employees",
    href: "/employees",
    section: "people",
  },
  {
    id: "payroll",
    label: "Payroll",
    href: "/payroll",
    section: "payroll",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    section: "system",
  },
] as const;

export function isNavItemActive(href: string, activePath: string): boolean {
  if (href === "/") {
    return activePath === "/";
  }
  return activePath === href || activePath.startsWith(`${href}/`);
}
