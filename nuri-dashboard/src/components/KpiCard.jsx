import React from 'react';

export default function KpiCard({ value, label, sublabel, tone = 'default', compact = false }) {
  const toneClass =
    tone === 'success'
      ? 'text-success'
      : tone === 'warning'
      ? 'text-warning'
      : 'text-light-on-surface';

  return (
    <article className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm overflow-hidden flex items-stretch h-full">
      <div className="w-3 bg-sidebar-bg shrink-0" />
      <div className="flex-1 p-4 flex flex-col items-center justify-center text-center gap-1">
        <p
          className={`${
            compact ? 'font-headline text-headline-md' : 'font-display text-display-lg-mobile'
          } ${toneClass} tabular-nums`}
        >
          {value}
        </p>
        <p className="font-label text-label-md text-light-on-surface-variant">{label}</p>
        {sublabel && (
          <p className="font-body text-body-sm text-light-outline mt-0.5">{sublabel}</p>
        )}
      </div>
    </article>
  );
}
