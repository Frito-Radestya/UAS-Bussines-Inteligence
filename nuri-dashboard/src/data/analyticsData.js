// Exact analytics dataset generated directly from Sales_transactions_2022_2025.csv
// via scripts/generate_dashboard_data.py using the exact Colab cleaning & K-Means pipeline.
import rawData from './analyticsData.json';

export const YEAR_OPTIONS = [
  { value: 'all', label: 'Semua Tahun (2022–2025)' },
  { value: '2025', label: 'Tahun 2025' },
  { value: '2024', label: 'Tahun 2024' },
  { value: '2023', label: 'Tahun 2023' },
  { value: '2022', label: 'Tahun 2022' },
];

export const DATA_META = rawData.meta;
export const OVERVIEW_DATA = rawData.overview;
export const PRODUCT_YEAR_DATA = rawData.products;
export const CUSTOMER_YEAR_DATA = rawData.customers;
export const KMEANS_SCATTER_DATA = rawData.kmeansScatter;

export const SEGMENT_KEYS = [
  { key: 'Consumer', color: '#4B3587' },
  { key: 'Corporate', color: '#6650A3' },
  { key: 'Returning Customer', color: '#15803D' },
  { key: 'Small Business', color: '#9983DA' },
  { key: 'Premium', color: '#EA580C' },
  { key: 'New Customer', color: '#CEBDFF' },
];
