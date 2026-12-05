"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, ListChecks, Ticket, Wallet } from "lucide-react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "", label: "Panoramica", icon: LayoutDashboard },
  { href: "/itinerario", label: "Itinerario", icon: CalendarDays },
  { href: "/budget", label: "Budget", icon: Wallet },
  { href: "/checklist", label: "Checklist", icon: ListChecks },
  { href: "/prenotazioni", label: "Prenotazioni", icon: Ticket },
];

export function TripTabs({ tripId }: { tripId: string }) {
  const pathname = usePathname();
  const base = `/trips/${tripId}`;

  return (
    <nav className="-mx-4 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-1 border-b border-slate-200">
        {TABS.map(({ href, label, icon: Icon }) => {
          const target = base + href;
          const active = pathname === target;
          return (
            <li key={href}>
              <Link
                href={target}
                className={cn(
                  "-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-slate-500 hover:text-slate-800",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
