import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PerformanceOverview from './pages/PerformanceOverview';
import ProductInventoryAnalysis from './pages/ProductInventoryAnalysis';
import CustomerDemographicsBehavior from './pages/CustomerDemographicsBehavior';

const TAB_META = {
  overview: {
    title: 'Performance Overview',
    subtitle: 'Keuangan & Penjualan — Ringkasan metrik bisnis OLAP (2022–2025)',
  },
  products: {
    title: 'Product & Inventory Analysis',
    subtitle: 'Detail performa kategori, tingkat retur, dan persediaan produk',
  },
  customers: {
    title: 'Customer Demographics & Behavior',
    subtitle: 'Segmentasi berbasis RFM K-Means (K=4) dan profil pelanggan',
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedYear, setSelectedYear] = useState('all');

  const meta = TAB_META[activeTab];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-bg text-light-on-surface">
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-5 min-w-0">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
        />

        {activeTab === 'overview' && <PerformanceOverview selectedYear={selectedYear} />}
        {activeTab === 'products' && <ProductInventoryAnalysis selectedYear={selectedYear} />}
        {activeTab === 'customers' && <CustomerDemographicsBehavior selectedYear={selectedYear} />}
      </main>
    </div>
  );
}
