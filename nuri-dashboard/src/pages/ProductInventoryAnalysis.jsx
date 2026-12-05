import React, { useMemo, useState } from 'react';
import { ResponsiveHeatMap } from '@nivo/heatmap';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import KpiCard from '../components/KpiCard';
import { PRODUCT_YEAR_DATA } from '../data/analyticsData';

function ReturnTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  const total = row.notRet + row.ret;
  return (
    <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
      <div className="font-semibold mb-1">{label} ({row.rate}% retur)</div>
      <div>Not Returned: {row.notRet.toLocaleString()}</div>
      <div className="text-warning-container">Returned: {row.ret.toLocaleString()} / {total.toLocaleString()}</div>
      {row.reasons && row.reasons.length > 0 && (
        <div className="mt-1 pt-1 border-t border-light-on-primary/20 text-[11px] text-light-on-primary-container">
          {row.reasons.map((r) => `${r.reason}: ${r.count}`).join(' • ')}
        </div>
      )}
    </div>
  );
}

export default function ProductInventoryAnalysis({ selectedYear }) {
  const data = PRODUCT_YEAR_DATA[selectedYear] || PRODUCT_YEAR_DATA.all;

  // TanStack Table state
  const [sorting, setSorting] = useState([{ id: 'sales', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const filteredProducts = useMemo(() => {
    const list = data.products || [];
    if (categoryFilter === 'ALL') return list;
    return list.filter((p) => p.category === categoryFilter);
  }, [data.products, categoryFilter]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'sku',
        header: 'SKU',
        cell: (info) => (
          <span className="font-mono text-mono-sm text-light-primary">{info.getValue()}</span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Nama Produk',
        cell: (info) => (
          <span className="font-body text-body-md text-light-on-surface font-medium">
            {info.getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Kategori',
        cell: (info) => (
          <span className="inline-flex px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
            {info.getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'unitPrice',
        header: 'Unit Price',
        meta: { align: 'right' },
        cell: (info) => (
          <span className="tabular-nums">${info.getValue().toLocaleString()}</span>
        ),
      },
      {
        accessorKey: 'unitsSold',
        header: 'Unit Terjual',
        meta: { align: 'right' },
        cell: (info) => (
          <span className="tabular-nums">{info.getValue().toLocaleString()}</span>
        ),
      },
      {
        accessorKey: 'sales',
        header: 'Sales Amount',
        meta: { align: 'right' },
        cell: (info) => (
          <span className="font-label text-label-md text-light-on-surface tabular-nums">
            ${info.getValue().toLocaleString()}
          </span>
        ),
      },
      {
        accessorKey: 'margin',
        header: 'Margin %',
        meta: { align: 'right' },
        cell: (info) => (
          <span className="font-label text-label-md text-success tabular-nums">
            {info.getValue().toFixed(1)}%
          </span>
        ),
      },
      {
        accessorKey: 'inventory',
        header: 'Stok Tersedia',
        meta: { align: 'right' },
        cell: (info) => {
          const val = info.getValue();
          return (
            <span className={`tabular-nums ${val < 50 ? 'text-warning font-semibold' : ''}`}>
              {val} unit
            </span>
          );
        },
      },
      {
        accessorKey: 'returnStatus',
        header: 'Status Retur',
        meta: { align: 'center' },
        cell: (info) => {
          const status = info.getValue();
          const rate = info.row.original.returnRate;
          const badgeClass =
            status === 'Tinggi'
              ? 'bg-light-error-container text-light-on-error-container'
              : status === 'Pantau'
              ? 'bg-warning-container text-on-warning-container'
              : 'bg-success-container text-on-success-container';
          return (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${badgeClass}`}>
              {status} ({rate}%)
            </span>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: filteredProducts,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Komponen 1: Metrics Cards (3 Columns) */}
      <section aria-label="Metrik Produk dan Inventaris" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <KpiCard
          value={data.topCat}
          label="Top Performing Category (Profit)"
          sublabel={data.topCatSub}
          compact
        />
        <KpiCard
          value={data.returnRate}
          label="Overall Return Rate % (Is_Returned)"
          tone="warning"
        />
        <KpiCard
          value={data.delivery}
          label="Average Delivery Days"
        />
      </section>

      {/* Middle Row: Komponen 2 (Nivo Heatmap) & Komponen 3 (Recharts Stacked Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Komponen 2: Profit Margin per Kategori & Kuartal (Nivo Heatmap) */}
        <section className="lg:col-span-6 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h2 className="font-headline text-headline-sm text-light-primary">
                Profit Margin per Kategori &amp; Kuartal
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Nivo Pivot Heatmap — Semakin gelap semakin tinggi rata-rata margin (%)
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 pt-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">22%</span>
              <div className="flex h-3 w-16 rounded-sm overflow-hidden border border-light-outline-variant">
                <span className="flex-1 bg-light-secondary-container" />
                <span className="flex-1 bg-chart-3" />
                <span className="flex-1 bg-chart-2" />
                <span className="flex-1 bg-sidebar-bg" />
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant">27%</span>
            </div>
          </div>

          <div className="w-full h-64">
            <ResponsiveHeatMap
              data={data.heatmap}
              margin={{ top: 28, right: 16, bottom: 16, left: 108 }}
              valueFormat={(v) => `${Number(v).toFixed(1)}%`}
              axisTop={{
                tickSize: 0,
                tickPadding: 8,
              }}
              axisLeft={{
                tickSize: 0,
                tickPadding: 10,
              }}
              colors={{
                type: 'sequential',
                scheme: 'purples',
                minValue: 20,
                maxValue: 28,
              }}
              borderRadius={6}
              borderWidth={3}
              borderColor="#FFFFFF"
              labelTextColor={({ value }) => (value >= 24.5 ? '#FFFFFF' : '#1C1B20')}
              theme={{
                text: {
                  fontFamily: 'Commissioner, sans-serif',
                  fontSize: 12,
                  fontWeight: 600,
                },
                axis: {
                  ticks: {
                    text: {
                      fill: '#1C1B20',
                      fontSize: 12,
                      fontWeight: 600,
                      fontFamily: 'Commissioner, sans-serif',
                    },
                  },
                },
              }}
              tooltip={({ cell }) => (
                <div className="bg-light-primary text-light-on-primary rounded-sm px-3 py-2 shadow-md font-body text-body-sm tabular-nums">
                  <div className="font-semibold">
                    {cell.serieId} — {cell.data.x}
                  </div>
                  <div>Avg Profit Margin: {Number(cell.value).toFixed(1)}%</div>
                </div>
              )}
            />
          </div>
        </section>

        {/* Komponen 3: Analisis Retur (Recharts Stacked Bar Chart) */}
        <section className="lg:col-span-6 bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="font-headline text-headline-sm text-light-primary">
                Analisis Retur per Kategori
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Perbandingan transaksi Not Returned vs Returned (hover untuk detail alasan retur)
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-3 h-3 rounded-sm bg-chart-2 inline-block" />
                <span>Not Returned</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-3 h-3 rounded-sm bg-chart-6 inline-block" />
                <span>Returned</span>
              </span>
            </div>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.returns}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid stroke="#F2ECF4" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: '#494551', fontSize: 11, fontFamily: 'Commissioner, sans-serif' }}
                  axisLine={{ stroke: '#CAC4D2' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="cat"
                  width={102}
                  tick={{ fill: '#1C1B20', fontSize: 12, fontWeight: 600, fontFamily: 'Commissioner, sans-serif' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ReturnTooltip />} cursor={{ fill: '#F8F2FA' }} />
                <Bar dataKey="notRet" stackId="a" fill="#6650A3" barSize={24} radius={[4, 0, 0, 4]} />
                <Bar dataKey="ret" stackId="a" fill="#EA580C" barSize={24} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Komponen 4: Data Table Detail Produk (TanStack Table with sorting, filtering & pagination) */}
      <section className="bg-light-surface rounded-md border border-light-outline-variant shadow-sm p-5">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-headline text-headline-sm text-light-primary">
              Data Table Detail Produk
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Klik header kolom untuk mengurutkan (TanStack Table) — filter kategori atau cari SKU/produk
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Cari produk atau SKU..."
              className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none w-48"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="Furniture">Furniture</option>
              <option value="Electronics">Electronics</option>
              <option value="Office Supplies">Office Supplies</option>
              <option value="Appliances">Appliances</option>
            </select>
          </div>
        </header>

        <div className="w-full overflow-x-auto bg-light-surface rounded-md border border-light-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const align = header.column.columnDef.meta?.align;
                    const sorted = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        scope="col"
                        onClick={header.column.getToggleSortingHandler()}
                        className={`px-4 py-2.5 font-label text-label-md text-light-primary cursor-pointer hover:bg-light-surface-container select-none whitespace-nowrap ${
                          align === 'right'
                            ? 'text-right'
                            : align === 'center'
                            ? 'text-center'
                            : 'text-left'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center gap-1 ${
                            align === 'right' ? 'justify-end' : ''
                          }`}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <span className="material-symbols-outlined text-[16px]">
                            {sorted === 'asc'
                              ? 'arrow_upward'
                              : sorted === 'desc'
                              ? 'arrow_downward'
                              : 'unfold_more'}
                          </span>
                        </span>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-6 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    Tidak ada produk yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    {row.getVisibleCells().map((cell) => {
                      const align = cell.column.columnDef.meta?.align;
                      return (
                        <td
                          key={cell.id}
                          className={`px-4 py-2.5 font-body text-body-md text-light-on-surface whitespace-nowrap ${
                            align === 'right'
                              ? 'text-right'
                              : align === 'center'
                              ? 'text-center'
                              : 'text-left'
                          }`}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-3 pt-2">
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Menampilkan {table.getRowModel().rows.length} dari {table.getFilteredRowModel().rows.length} SKU produk
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span className="font-label text-label-sm text-light-on-surface tabular-nums">
              Hal {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
            </span>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
