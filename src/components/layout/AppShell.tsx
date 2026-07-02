"use client";

import { AlertCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { useAuth } from "@/hooks/useAuth";
import { useTeamSync } from "@/hooks/useTeamSync";
import { useAppSelector } from "@/store/hooks";

function TeamSyncBoundary({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  useTeamSync(user?.uid);
  const { status, error } = useAppSelector((s) => s.team);

  return (
    <>
      {status === "error" && (
        <div className="flex items-start gap-2 border-b border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger lg:px-8">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Couldn&apos;t load your team{error ? `: ${error}` : ""}. If you&apos;re using Firebase, confirm your
            Firestore security rules are published (Firebase Console → Firestore Database → Rules).
          </span>
        </div>
      )}
      {children}
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <TeamSyncBoundary>
        <div className="flex min-h-screen bg-background bg-pitch-lines">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Navbar />
            <main className="flex-1 p-4 lg:p-8">{children}</main>
          </div>
        </div>
      </TeamSyncBoundary>
    </ProtectedRoute>
  );
}