import React, { useMemo, useState } from 'react';
import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import {
  CUSTOMER_YEAR_DATA,
  KMEANS_SCATTER_DATA,
  SEGMENT_KEYS,
} from '../data/analyticsData';

function CrosstabTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce((acc, p) => acc + (Number(p.value) || 0), 0);
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
      <div className="font-semibold mb-1">
        {label} ({total.toLocaleString()} pelanggan)
      </div>
      {payload
        .slice()
        .reverse()
        .map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.dataKey}</span>
            </span>
            <span className="font-semibold">
              {entry.value} ({total > 0 ? ((entry.value / total) * 100).toFixed(1) : 0}%)
            </span>
          </div>
        ))}
    </div>
  );
}

function GenderTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const g = payload[0].payload;
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-2.5 py-1.5 shadow-md font-body text-body-sm tabular-nums">
      {g.name}: {g.value}%
    </div>
  );
}

export default function CustomerDemographicsBehavior({ selectedYear }) {
  const data = CUSTOMER_YEAR_DATA[selectedYear] || CUSTOMER_YEAR_DATA.all;
  const [activeCluster, setActiveCluster] = useState('ALL');

  const visibleSeries = useMemo(() => {
    if (activeCluster === 'ALL') return KMEANS_SCATTER_DATA;
    return KMEANS_SCATTER_DATA.filter((s) => s.id === activeCluster);
  }, [activeCluster]);

  const seriesColors = useMemo(
    () => visibleSeries.map((s) => s.color),
    [visibleSeries]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Komponen 1: Metrics Cards (2 Columns) */}
      <section aria-label="Metrik Pelanggan" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <KpiCard
          value={data.customers}
          label="Total Unique Customers"
          sublabel={
            data.hdbscanOutliers
              ? `HDBSCAN Validation: 3 klaster alami + ${data.hdbscanOutliers} outlier/noise`
              : `Pelanggan unik aktif pada tahun ${selectedYear}`
          }
        />
        <KpiCard
          value={data.rating}
          label="Average Customer Rating (Skala 1–5)"
          sublabel="Imputasi median pada rating kosong (0 NaN)"
        />
      </section>

      {/* Komponen 2: Distribusi Klaster K-Means (Nivo Scatter Plot, Skala Logaritmik) */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="font-headline text-headline-sm text-light-primary">
              Distribusi Klaster K-Means (RFM Model, K=4)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sumbu X: Recency (skala log, hari) • Sumbu Y: Monetary (skala log, $) — Arahkan kursor ke titik untuk detail pelanggan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCluster('ALL')}
              className={`px-2.5 py-1 rounded-full font-label text-label-sm border transition-colors ${
                activeCluster === 'ALL'
                  ? 'bg-sidebar-bg text-on-sidebar-bg border-sidebar-bg'
                  : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              Semua Klaster
            </button>
            {KMEANS_SCATTER_DATA.map((s) => {
              const isSelected = activeCluster === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveCluster(isSelected ? 'ALL' : s.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm border transition-colors ${
                    isSelected
                      ? 'bg-light-secondary-container text-light-primary border-light-primary'
                      : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: s.color }}
                  />
                  <span>{s.id}</span>
                  {s.count && (
                    <span className="text-light-on-surface-variant tabular-nums">({s.count.toLocaleString()})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full h-72">
          <ResponsiveScatterPlot
            data={visibleSeries}
            margin={{ top: 16, right: 24, bottom: 48, left: 68 }}
            xScale={{ type: 'log', base: 10, min: 1, max: 1600 }}
            yScale={{ type: 'log', base: 10, min: 50, max: 25000 }}
            colors={seriesColors}
            nodeSize={10}
            blendMode="normal"
            axisTop={null}
            axisRight={null}
            axisBottom={{
              tickValues: [1, 5, 10, 30, 100, 365, 1000],
              format: (v) => `${v}d`,
              legend: 'Recency (Hari sejak transaksi terakhir — Skala Log)',
              legendPosition: 'middle',
              legendOffset: 36,
            }}
            axisLeft={{
              tickValues: [50, 200, 1000, 5000, 20000],
              format: (v) => (v >= 1000 ? `$${v / 1000}K` : `$${v}`),
              legend: 'Monetary (Total Belanja — Skala Log)',
              legendPosition: 'middle',
              legendOffset: -54,
            }}
            theme={{
              text: {
                fontFamily: 'Commissioner, sans-serif',
                fontSize: 11,
                fill: '#494551',
              },
              grid: {
                line: {
                  stroke: '#E7E0EE',
                  strokeWidth: 1,
                },
              },
              axis: {
                legend: {
                  text: {
                    fontFamily: 'Commissioner, sans-serif',
                    fontSize: 12,
                    fontWeight: 600,
                    fill: '#494551',
                  },
                },
              },
            }}
            tooltip={({ node }) => {
              const d = node.data;
              return (
                <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums whitespace-nowrap">
                  <div className="font-mono font-semibold text-light-on-primary-container">
                    {d.id} • {d.segment}
                  </div>
                  <div className="font-semibold mt-0.5">{node.serieId}</div>
                  <div>
                    Recency: {d.x} hari • Frequency (F): {d.f}x
                  </div>
                  <div>Monetary: ${Number(d.y).toLocaleString()}</div>
                </div>
              );
            }}
          />
        </div>
      </section>

      {/* Bottom Row: Komponen 3 (pd.crosstab Stacked Column) & Komponen 4 (Demografi Usia & Gender) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Komponen 3: Komparasi Segmen (Stacked Column Chart via Recharts) */}
        <section className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between">
          <div className="flex flex-col gap-2 mb-3">
            <div>
              <h2 className="font-headline text-headline-sm text-light-primary">
                Komparasi Segmen (Crosstab Klaster vs Customer_Segment)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Distribusi 6 segmen bawaan dataset pada masing-masing klaster K-Means RFM
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {SEGMENT_KEYS.map((seg) => (
                <span
                  key={seg.key}
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm inline-block"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span>{seg.key}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="w-full h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.crosstab} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid stroke="#F2ECF4" vertical={false} />
                <XAxis
                  dataKey="cluster"
                  tick={{ fill: '#1C1B20', fontSize: 12, fontWeight: 600, fontFamily: 'Commissioner, sans-serif' }}
                  axisLine={{ stroke: '#CAC4D2' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#494551', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CrosstabTooltip />} cursor={{ fill: '#F8F2FA' }} />
                {SEGMENT_KEYS.map((seg, idx) => (
                  <Bar
                    key={seg.key}
                    dataKey={seg.key}
                    stackId="seg"
                    fill={seg.color}
                    barSize={44}
                    radius={idx === SEGMENT_KEYS.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Komponen 4: Demografi Sederhana (Usia & Gender) */}
        <section className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-sm text-light-primary">
              Demografi Pelanggan
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Distribusi kelompok usia (Customer_Age) dan proporsi gender
            </p>
          </div>

          {/* Age Distribution Bars */}
          <div className="flex flex-col gap-2.5">
            <p className="font-label text-label-md text-light-on-surface">Rentang Usia</p>
            {data.ages.map((a) => (
              <div key={a.range} className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-2 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {a.range}
                </span>
                <div className="col-span-7 bg-light-surface-container rounded-sm h-4 overflow-hidden">
                  <div
                    className="bg-chart-2 h-full rounded-sm transition-all duration-state-change"
                    style={{ width: `${Math.min(100, a.pct * 3.2)}%` }}
                  />
                </div>
                <span className="col-span-3 font-label text-label-sm text-light-on-surface text-right tabular-nums">
                  {a.pct}% ({a.count.toLocaleString()})
                </span>
              </div>
            ))}
          </div>

          {/* Gender Pie Chart + Legend */}
          <div className="pt-3 border-t border-light-outline-variant flex items-center gap-4">
            <div className="w-24 h-24 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.gender}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={24}
                    outerRadius={42}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {data.gender.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<GenderTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 flex flex-col gap-1.5">
              <p className="font-label text-label-md text-light-on-surface">Proporsi Gender</p>
              {data.gender.map((g) => (
                <div key={g.name} className="flex items-center justify-between text-body-sm">
                  <span className="inline-flex items-center gap-2 text-light-on-surface">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: g.color }}
                    />
                    <span>{g.name}</span>
                  </span>
                  <span className="font-label text-label-sm text-light-primary tabular-nums">
                    {g.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
