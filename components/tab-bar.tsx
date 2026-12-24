"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/home", "Home"],
  ["/explore", "Explore"],
  ["/plan", "My plan"],
  ["/progress", "Progress"],
] as const;

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tab-bar" aria-label="Main">
      {TABS.map(([href, name]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{name}</Link>
      ))}
    </nav>
  );
}
