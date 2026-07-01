"use client";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { useAuth } from "@/hooks/useAuth";
import { useTeamSync } from "@/hooks/useTeamSync";

function TeamSyncBoundary({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  useTeamSync(user?.uid);
  return <>{children}</>;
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
