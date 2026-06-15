import { Link } from "@heroui/link";
import NextLink from "next/link";
import { useRouter } from "next/router";
import clsx from "clsx";

import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";

export const Sidebar = () => {
  const router = useRouter();

  return (
    <aside className="flex h-screen w-60 flex-shrink-0 flex-col gap-1 border-r border-divider bg-content1 p-4">
      <div className="px-2 pb-4 pt-2 text-lg font-semibold">
        {siteConfig.name}
      </div>

      <nav className="flex flex-col gap-1">
        {siteConfig.navItems.map((item) => {
          const isActive = router.pathname === item.href;

          return (
            <Link
              key={item.href}
              as={NextLink}
              href={item.href}
              className={clsx(
                "rounded-medium px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-default-600 hover:bg-default-100",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto">
        <Link
            as={NextLink}
            href="/settings"
            className={clsx(
            "flex items-center gap-2 rounded-medium px-3 py-2 text-sm transition-colors",
            router.pathname === "/settings"
                ? "bg-primary/10 text-primary font-medium"
                : "text-default-600 hover:bg-default-100",
            )}
        >
            Settings
        </Link>
      </div>
    </aside>
  );
};