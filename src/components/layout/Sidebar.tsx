"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  ArrowLeftRight,
  BarChart3,
  UserCircle,
  ShieldHalf,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSidebarOpen } from "@/features/ui/uiSlice";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/team-builder", label: "Team Builder", icon: Shirt },
  { href: "/transfer-market", label: "Transfer Market", icon: ArrowLeftRight },
  { href: "/statistics", label: "Statistics", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: UserCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen);

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <ShieldHalf className="h-6 w-6 text-pitch" />
            <span className="font-display text-lg font-bold tracking-tight text-ink">
              Soccer Fantasy
            </span>
          </Link>
          <button
            className="text-ink-muted hover:text-ink lg:hidden"
            onClick={() => dispatch(setSidebarOpen(false))}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-pitch/15 text-pitch-light"
                    : "text-ink-muted hover:bg-surface-raised hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4 text-xs text-ink-faint">
          Soccer Fantasy v1.0 — built with Next.js &amp; Firebase
        </div>
      </aside>
    </>
  );
}
