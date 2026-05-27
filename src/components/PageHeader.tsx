import { ReactNode } from "react";

export function PageHeader({ title, breadcrumb, actions }: { title: string; breadcrumb?: ReactNode; actions?: ReactNode; }) {
  return (
    <header className="flex items-end justify-between mb-8 pb-6 border-b border-line">
      <div>
        {breadcrumb && <div className="text-sm text-ink-dim mb-2">{breadcrumb}</div>}
        <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-white via-cyan-soft to-cyan-glow bg-clip-text text-transparent">
          {title}
        </h1>
      </div>
      {actions && <div className="flex gap-3">{actions}</div>}
    </header>
  );
}
