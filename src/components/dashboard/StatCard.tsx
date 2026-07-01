import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: "pitch" | "gold" | "info" | "danger";
  hint?: string;
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps["accent"]>, string> = {
  pitch: "text-pitch bg-pitch/15",
  gold: "text-gold bg-gold/15",
  info: "text-info bg-info/15",
  danger: "text-danger bg-danger/15",
};

export function StatCard({ label, value, icon: Icon, accent = "pitch", hint }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-5">
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", ACCENT_CLASSES[accent])}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="truncate font-display text-xl font-semibold text-ink">{value}</p>
          {hint && <p className="text-xs text-ink-faint">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
