"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const TABS = [
  ["/home", "Home", "home"],
  ["/explore", "Explore", "explore"],
  ["/plan", "My plan", "plan"],
  ["/progress", "Progress", "progress"],
  ["/profile", "Profile", "profile"],
] as const;

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tab-bar" aria-label="Main">
      {TABS.map(([href, name, icon]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon name={icon} />{name}</Link>
      ))}
    </nav>
  );
}
