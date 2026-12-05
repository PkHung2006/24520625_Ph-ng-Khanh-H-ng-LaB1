function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function createEvidenceSvg({ bg, accent, badge, label, gridText }) {
  const safeBadge = escapeXml(badge);
  const safeLabel = escapeXml(label);
  const safeGridText = escapeXml(gridText);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img">
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${accent}" stroke-opacity="0.18" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="500" fill="${bg}"/>
    <rect width="800" height="500" fill="url(#grid)"/>
    <rect x="44" y="44" width="712" height="412" rx="16" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="72" y="72" width="190" height="36" rx="8" fill="${accent}"/>
    <text x="167" y="96" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#0b1020" text-anchor="middle">${safeBadge}</text>
    <text x="72" y="255" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="#f8fafc">${safeLabel}</text>
    <text x="72" y="302" font-family="ui-monospace, monospace" font-size="18" fill="#cbd5e1">${safeGridText}</text>
    <circle cx="670" cy="250" r="68" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10 8"/>
    <circle cx="670" cy="250" r="24" fill="${accent}" fill-opacity="0.35"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const CATEGORIES = [
  { id: 'all', label: 'All Items' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'field', label: 'Field Capture' },
  { id: 'archive', label: 'Archive' },
];

export const PHOTOS = [
  {
    id: 'ev-101',
    caseCode: 'CASE-2026-01',
    title: 'Server Rack Network Telemetry Snapshot',
    category: 'evidence',
    src: createEvidenceSvg({
      bg: '#0f172a',
      accent: '#38bdf8',
      badge: 'EVIDENCE // EV-101',
      label: 'Network Telemetry Log',
      gridText: 'SHA-256 VERIFIED · NODE-04 · 16:10 RATIO',
    }),
    alt: 'Verified server rack network telemetry evidence chart for Case 2026-01',
    width: 800,
    height: 500,
    capturedAt: '2026-11-12 14:22 UTC',
    location: 'Data Center Hall B — Rack 04',
    photographer: 'Forensics Unit A',
    notes: 'Captured immediately after anomalous packet burst on port 443.',
  },
  {
    id: 'ev-102',
    caseCode: 'CASE-2026-02',
    title: 'Access Badge Terminal Audit Frame',
    category: 'evidence',
    src: createEvidenceSvg({
      bg: '#111827',
      accent: '#34d399',
      badge: 'EVIDENCE // EV-102',
      label: 'Badge Terminal Audit',
      gridText: 'GATE-07 · RFID CHECKSUM OK · 800x500',
    }),
    alt: 'Access badge terminal audit frame recorded at Gate 07',
    width: 800,
    height: 500,
    capturedAt: '2026-11-14 09:05 UTC',
    location: 'North Wing Security Gate 07',
    photographer: 'Security Ops',
    notes: 'Confirms entry timestamp synchronization with central syslog.',
  },
  {
    id: 'fd-201',
    caseCode: 'CASE-2026-03',
    title: 'Rooftop Antenna Alignment Inspection',
    category: 'field',
    src: createEvidenceSvg({
      bg: '#1e1b4b',
      accent: '#a78bfa',
      badge: 'FIELD // FD-201',
      label: 'Antenna Alignment Check',
      gridText: 'AZIMUTH 142 DEG · ELEVATION 18 DEG',
    }),
    alt: 'Field inspection diagram of rooftop directional antenna alignment',
    width: 800,
    height: 500,
    capturedAt: '2026-11-18 16:40 UTC',
    location: 'Building C — Rooftop Deck',
    photographer: 'Field Team 2',
    notes: 'Line-of-sight verified clear after storm maintenance.',
  },
  {
    id: 'fd-202',
    caseCode: 'CASE-2026-04',
    title: 'Substation Thermal Profile Scan',
    category: 'field',
    src: createEvidenceSvg({
      bg: '#1f1629',
      accent: '#fb923c',
      badge: 'FIELD // FD-202',
      label: 'Thermal Profile Scan',
      gridText: 'PEAK 41.2 C · NOMINAL THRESHOLD < 60 C',
    }),
    alt: 'Thermal profile scan of electrical substation transformer bay',
    width: 800,
    height: 500,
    capturedAt: '2026-11-20 11:15 UTC',
    location: 'East Campus Substation',
    photographer: 'Field Team 1',
    notes: 'All transformer coils operating within nominal temperature limits.',
  },
  {
    id: 'ar-301',
    caseCode: 'CASE-2025-88',
    title: 'Legacy Fiber Splice Blueprint',
    category: 'archive',
    src: createEvidenceSvg({
      bg: '#0c1f24',
      accent: '#2dd4bf',
      badge: 'ARCHIVE // AR-301',
      label: 'Fiber Splice Blueprint',
      gridText: 'ARCHIVAL SCAN · REV 3.2 · PRESERVED',
    }),
    alt: 'Archived blueprint showing legacy underground fiber optic splice layout',
    width: 800,
    height: 500,
    capturedAt: '2025-08-03 08:30 UTC',
    location: 'Records Vault — Drawer 12',
    photographer: 'Archival Digitization Lab',
    notes: 'Digitized at 600 DPI for infrastructure continuity reference.',
  },
  {
    id: 'ar-302',
    caseCode: 'CASE-2025-94',
    title: 'Campus Topology Baseline Map',
    category: 'archive',
    src: createEvidenceSvg({
      bg: '#172033',
      accent: '#f472b6',
      badge: 'ARCHIVE // AR-302',
      label: 'Campus Topology Map',
      gridText: 'BASELINE 2025 · CORE RING VERIFIED',
    }),
    alt: 'Archived 2025 baseline network topology map of the campus core ring',
    width: 800,
    height: 500,
    capturedAt: '2025-09-19 13:00 UTC',
    location: 'Records Vault — Drawer 15',
    photographer: 'Network Architecture Group',
    notes: 'Baseline reference prior to Lab 4 multi-route architecture migration.',
  },
];
