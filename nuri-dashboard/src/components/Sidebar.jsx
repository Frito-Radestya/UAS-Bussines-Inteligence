import React from 'react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'analytics' },
  { id: 'products', label: 'Products', icon: 'inventory_2' },
  { id: 'customers', label: 'Customers', icon: 'group' },
];

export default function Sidebar({ activeTab, onSelectTab }) {
  return (
    <aside className="w-full lg:w-56 shrink-0 bg-sidebar-bg text-on-sidebar-bg lg:min-h-screen flex flex-col justify-between lg:rounded-r-xl shadow-md">
      <div>
        {/* Brand Logo & Title */}
        <div className="px-5 pt-6 pb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-light-surface flex items-center justify-center shrink-0 shadow-sm">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="12" width="4" height="9" rx="1" fill="#4B3587" />
              <rect x="10" y="7" width="4" height="14" rx="1" fill="#6650A3" />
              <rect x="17" y="3" width="4" height="18" rx="1" fill="#15803D" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-headline text-[15px] font-bold text-on-sidebar-bg leading-tight">Business Intelligence</p>
            <p className="font-label text-label-sm text-light-on-primary-container mt-0.5">Retail Analytics</p>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <nav aria-label="Menu Utama" className="flex lg:flex-col gap-1 pl-3 pr-3 lg:pr-0 pb-4 lg:pb-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg lg:rounded-r-none lg:rounded-l-lg font-label text-label-lg transition-colors duration-state-change text-left w-full ${
                  isActive
                    ? 'bg-light-surface text-light-primary shadow-sm'
                    : 'text-on-sidebar-bg hover:bg-light-primary'
                }`}
              >
                <span className={`material-symbols-outlined ${isActive ? 'icon-filled' : ''}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="hidden lg:block px-5 py-5 border-t border-light-primary">
        <p className="font-label text-label-sm text-light-on-primary-container">OLAP Data Warehouse</p>
        <p className="font-body text-body-sm text-on-sidebar-bg mt-0.5 tabular-nums">Periode 2022–2025</p>
        <p className="font-mono text-[11px] text-light-on-primary-container/80 mt-1">18,000 rows • 0 NaN</p>
      </div>
    </aside>
  );
}
