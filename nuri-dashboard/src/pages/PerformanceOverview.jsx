import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import CountryFlag, { getRegionMeta } from '../components/CountryFlag';
import { OVERVIEW_DATA } from '../data/analyticsData';

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const rev = payload.find((p) => p.dataKey === 'rev');
  const prof = payload.find((p) => p.dataKey === 'prof');
  const margin = rev && prof && rev.value > 0 ? ((prof.value / rev.value) * 100).toFixed(2) : null;
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
      <div className="font-semibold mb-1">{label}</div>
      {rev && <div>Revenue: ${(rev.value * 1000).toFixed(0)}K (${rev.value.toFixed(3)}M)</div>}
      {prof && <div className="text-success-container">Profit: +${(prof.value * 1000).toFixed(0)}K (+${prof.value.toFixed(3)}M)</div>}
      {margin && <div className="text-light-on-primary-container mt-0.5">Margin: {margin}%</div>}
    </div>
  );
}

function RegionTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const r = payload[0].payload;
  const meta = getRegionMeta(r.name);
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
      <div className="font-semibold flex items-center gap-2 mb-0.5">
        <CountryFlag code={meta.code} width={18} height={12} className="shrink-0" />
        <span>
          {r.name}
          {meta.country ? ` (${meta.country})` : ''}
        </span>
      </div>
      <div>Sales: ${r.amount.toFixed(3)}M</div>
      <div className="text-success-container">Profit: +${r.profit.toFixed(3)}M</div>
      <div className="text-light-on-primary-container">Margin: {r.margin.toFixed(2)}%</div>
    </div>
  );
}

function RegionYAxisTick({ x, y, payload }) {
  const name = payload.value;
  const meta = getRegionMeta(name);
  return (
    <g transform={`translate(${x},${y})`}>
      <CountryFlag code={meta.code} width={18} height={12} x={-124} y={-6} />
      <text
        x={-100}
        y={4}
        textAnchor="start"
        fill="#1C1B20"
        fontSize={12}
        fontWeight={600}
        fontFamily="Commissioner, sans-serif"
      >
        {name}
      </text>
    </g>
  );
}

function ChannelTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const c = payload[0].payload;
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
      <div className="font-semibold">{c.name}</div>
      <div>Revenue: {c.val} ({c.pct}%)</div>
      <div className="text-success-container">Profit: +{c.profit}</div>
    </div>
  );
}

export default function PerformanceOverview({ selectedYear }) {
  const data = OVERVIEW_DATA[selectedYear] || OVERVIEW_DATA.all;
  const topRegions = data.regions.slice(0, 8);

  return (
    <div className="flex flex-col gap-5">
      {/* Komponen 1: Key Metrics Cards */}
      <section aria-label="Metrik Utama Keuangan" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <KpiCard value={data.sales} label="Total Sales Amount" />
        <KpiCard value={data.profit} label="Total Profit" tone="success" />
        <KpiCard value={data.margin} label="Average Profit Margin %" />
        <KpiCard value={data.volume} label="Total Transaction Volume" />
      </section>

      {/* Komponen 2: Tren Revenue & Profit per Kuartal (Dual-Axis Line Chart via Recharts) */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-headline text-headline-sm text-light-primary">
              Tren Revenue &amp; Profit per Kuartal
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Grafik dua sumbu (Y1 Revenue, Y2 Profit) — Arahkan kursor ke titik untuk detail absolut
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
              <span className="w-3 h-3 rounded-full bg-chart-1 inline-block" />
              <span>Revenue (Y1)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
              <span className="w-3 h-3 rounded-full bg-chart-5 inline-block" />
              <span>Profit (Y2)</span>
            </span>
          </div>
        </div>

        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.quarters} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              <CartesianGrid stroke="#E7E0EE" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="q"
                tick={{ fill: '#494551', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                axisLine={{ stroke: '#CAC4D2' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tickFormatter={(v) => `$${v.toFixed(2)}M`}
                tick={{ fill: '#494551', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                axisLine={false}
                tickLine={false}
                width={62}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tickFormatter={(v) => `$${v.toFixed(2)}M`}
                tick={{ fill: '#15803D', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                axisLine={false}
                tickLine={false}
                width={62}
              />
              <Tooltip content={<TrendTooltip />} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="rev"
                name="Revenue"
                stroke="#4B3587"
                strokeWidth={3}
                dot={{ r: 4, fill: '#FFFFFF', stroke: '#4B3587', strokeWidth: 2.5 }}
                activeDot={{ r: 6, fill: '#4B3587', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="prof"
                name="Profit"
                stroke="#15803D"
                strokeWidth={2.5}
                strokeDasharray="5 3"
                dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#15803D', strokeWidth: 2.5 }}
                activeDot={{ r: 5.5, fill: '#15803D', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Row: Komponen 3 (Regional Horizontal Bar) & Komponen 4 (Sales Channel Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Komponen 3: Kontribusi Regional (7 cols) */}
        <section className="lg:col-span-7 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between">
          <div className="mb-3">
            <h2 className="font-headline text-headline-sm text-light-primary">Kontribusi Regional</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Top 8 wilayah berdasarkan Sales Amount (OLAP Region), diurutkan dari terbesar ke terkecil
            </p>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topRegions}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 12, bottom: 4 }}
              >
                <CartesianGrid stroke="#F2ECF4" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `$${v.toFixed(1)}M`}
                  tick={{ fill: '#494551', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                  axisLine={{ stroke: '#CAC4D2' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={<RegionYAxisTick />}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<RegionTooltip />} cursor={{ fill: '#F8F2FA' }} />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={18}>
                  {topRegions.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={idx === 0 ? '#4B3587' : idx < 3 ? '#6650A3' : '#9983DA'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Komponen 4: Performa Sales Channel (5 cols) */}
        <section className="lg:col-span-5 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between">
          <div className="mb-3">
            <h2 className="font-headline text-headline-sm text-light-primary">Performa Sales Channel</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Proporsi distribusi omset berdasarkan kanal penjualan
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 justify-center">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.channels}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {data.channels.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChannelTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="font-label text-label-sm text-light-on-surface-variant">Total</span>
                <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                  {data.sales}
                </span>
              </div>
            </div>

            <ul className="flex flex-col gap-2.5 flex-1 min-w-0 w-full">
              {data.channels.map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface tabular-nums shrink-0">
                    {c.val} ({c.pct}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
