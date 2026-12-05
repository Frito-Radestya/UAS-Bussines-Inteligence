import React from 'react';
import { YEAR_OPTIONS } from '../data/analyticsData';

export default function Header({ title, subtitle, selectedYear, onYearChange }) {
  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">{title}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{subtitle}</p>
      </div>

      {/* Global Filter: Rentang Waktu (2022–2025) */}
      <label className="block w-full md:w-60 rounded-md overflow-hidden border border-light-outline-variant shadow-sm bg-light-surface shrink-0">
        <span className="block bg-filter-header text-on-filter-header px-3 py-1.5 font-label text-label-md">
          Rentang Waktu (Tahun)
        </span>
        <div className="p-2 bg-light-surface">
          <select
            id="global-year-filter"
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="w-full rounded-sm border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md py-1.5 px-2 focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          >
            {YEAR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </label>
    </header>
  );
}
