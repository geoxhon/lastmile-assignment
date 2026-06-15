export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Last-Mile Dispatch",
  description: "Warehouse scanning and driver dispatch dashboard",
  navItems: [
    { label: "Dashboard", href: "/" },
    { label: "Packages", href: "/packages" },
    { label: "Drivers", href: "/drivers" },
  ],
};