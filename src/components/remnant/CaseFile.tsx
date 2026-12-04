import type { ReactNode } from "react";

interface CaseFileProps {
  index: number;
  title: string;
  description: string;
  icon: ReactNode;
}

export function CaseFile({ index, title, description, icon }: CaseFileProps) {
  return (
    <article className="remnant-case flex h-full flex-col">
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="remnant-file-no">
          FILE {String(index + 1).padStart(2, "0")}
        </span>
        <span className="h-px w-10 bg-[var(--border)]" aria-hidden="true" />
      </div>

      <span className="remnant-file-icon mb-5" aria-hidden="true">
        {icon}
      </span>

      <h3 className="mb-2 font-title text-lg font-bold text-[var(--text)]">
        {title}
      </h3>
      <p className="font-body text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>
    </article>
  );
}
