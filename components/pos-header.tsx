import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div><h1 className="font-heading text-2xl font-bold tracking-tight">{title}</h1><p className="text-sm text-muted-foreground">{subtitle}</p></div>
      {actions}
    </div>
  );
}
