import React from 'react';

export const REGION_COUNTRY_MAP = {
  England: { code: 'GB', country: 'United Kingdom' },
  Northeast: { code: 'US', country: 'United States' },
  'North East': { code: 'US', country: 'United States' },
  West: { code: 'US', country: 'United States' },
  South: { code: 'US', country: 'United States' },
  Midwest: { code: 'US', country: 'United States' },
  'Île-de-France': { code: 'FR', country: 'France' },
  Ontario: { code: 'CA', country: 'Canada' },
  'British Columbia': { code: 'CA', country: 'Canada' },
  'British columbia': { code: 'CA', country: 'Canada' },
  Bavaria: { code: 'DE', country: 'Germany' },
  'North Rhine-Westphalia': { code: 'DE', country: 'Germany' },
  NRW: { code: 'DE', country: 'Germany' },
  'New South Wales': { code: 'AU', country: 'Australia' },
};

export function getRegionMeta(regionName) {
  return REGION_COUNTRY_MAP[regionName] || { code: 'UN', country: '' };
}

export default function CountryFlag({ code, width = 18, height = 12, x, y, className = '' }) {
  const clipId = `flag-clip-${code}-${x ?? 'inline'}-${y ?? 'inline'}`;

  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 24 16"
      className={className}
      aria-label={code}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="24" height="16" rx="2" ry="2" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {code === 'GB' && (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
            <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
          </>
        )}

        {code === 'US' && (
          <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect y="0" width="24" height="1.3" fill="#B22234" />
            <rect y="2.5" width="24" height="1.3" fill="#B22234" />
            <rect y="5" width="24" height="1.3" fill="#B22234" />
            <rect y="7.5" width="24" height="1.3" fill="#B22234" />
            <rect y="10" width="24" height="1.3" fill="#B22234" />
            <rect y="12.5" width="24" height="1.3" fill="#B22234" />
            <rect y="14.7" width="24" height="1.3" fill="#B22234" />
            <rect width="10.5" height="8.8" fill="#3C3B6E" />
            <circle cx="2.5" cy="2.2" r="0.6" fill="#FFFFFF" />
            <circle cx="5.2" cy="2.2" r="0.6" fill="#FFFFFF" />
            <circle cx="8" cy="2.2" r="0.6" fill="#FFFFFF" />
            <circle cx="3.8" cy="4.4" r="0.6" fill="#FFFFFF" />
            <circle cx="6.6" cy="4.4" r="0.6" fill="#FFFFFF" />
            <circle cx="2.5" cy="6.6" r="0.6" fill="#FFFFFF" />
            <circle cx="5.2" cy="6.6" r="0.6" fill="#FFFFFF" />
            <circle cx="8" cy="6.6" r="0.6" fill="#FFFFFF" />
          </>
        )}

        {code === 'FR' && (
          <>
            <rect x="0" width="8" height="16" fill="#002395" />
            <rect x="8" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" width="8" height="16" fill="#ED2939" />
          </>
        )}

        {code === 'CA' && (
          <>
            <rect x="0" width="6" height="16" fill="#D80621" />
            <rect x="6" width="12" height="16" fill="#FFFFFF" />
            <rect x="18" width="6" height="16" fill="#D80621" />
            <path
              d="M12 3.2L13.1 6.2L15.4 5.5L14.5 7.7L16.3 8.8L14.1 9.6L14.4 11.1L12.5 10.6V13H11.5V10.6L9.6 11.1L9.9 9.6L7.7 8.8L9.5 7.7L8.6 5.5L10.9 6.2Z"
              fill="#D80621"
            />
          </>
        )}

        {code === 'DE' && (
          <>
            <rect y="0" width="24" height="5.33" fill="#000000" />
            <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
            <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
          </>
        )}

        {code === 'AU' && (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#C8102E" strokeWidth="0.8" />
            <path d="M5.5 0V7.5M0 3.75H11" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M5.5 0V7.5M0 3.75H11" stroke="#C8102E" strokeWidth="1.3" />
            <circle cx="5.5" cy="11.8" r="1.4" fill="#FFFFFF" />
            <circle cx="17.5" cy="4" r="0.9" fill="#FFFFFF" />
            <circle cx="20.5" cy="7" r="0.9" fill="#FFFFFF" />
            <circle cx="17.5" cy="12" r="1" fill="#FFFFFF" />
            <circle cx="15" cy="8.5" r="0.8" fill="#FFFFFF" />
          </>
        )}

        {code === 'UN' && <rect width="24" height="16" fill="#9983DA" />}
      </g>

      <rect
        x="0.35"
        y="0.35"
        width="23.3"
        height="15.3"
        rx="1.8"
        ry="1.8"
        fill="none"
        stroke="rgba(28,27,32,0.16)"
        strokeWidth="0.7"
      />
    </svg>
  );
}
