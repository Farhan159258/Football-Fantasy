"use client";

import { Menu, Wallet, LogOut } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleSidebar } from "@/features/ui/uiSlice";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, initials } from "@/lib/utils";

export function Navbar() {
  const dispatch = useAppDispatch();
  const { user, logout, isDemoMode } = useAuth();
  const team = useAppSelector((s) => s.team.team);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/80 px-4 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <button
          className="text-ink-muted hover:text-ink lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        {isDemoMode && (
          <Badge variant="gold" className="hidden sm:inline-flex">
            Demo mode — no Firebase configured
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-4">
        {team && (
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-surface-raised px-3 py-1.5 text-sm sm:flex">
            <Wallet className="h-4 w-4 text-gold" />
            <span className="text-ink-muted">Budget</span>
            <span className="font-semibold text-ink">{formatCurrency(team.budget)}</span>
          </div>
        )}

        {user && (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName ?? "User"} />
              <AvatarFallback>{initials(user.displayName ?? user.email ?? "U")}</AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium text-ink md:inline">
              {user.displayName ?? user.email}
            </span>
            <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Log out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
