const LANG_COLORS = {
  HTML: "#e34c26",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  CSS: "#563d7c",
  Python: "#3572A5",
  "C++": "#f34b7d",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  SQL: "#e38c00",
};

const PALETTES = {
  dark: {
    bg: "#0d1117",
    cardBg: "#161b22",
    border: "#30363d",
    grid: "#21262d",
    text: "#e6edf3",
    muted: "#8b949e",
    subtle: "#6e7681",
    accent: "#58a6ff",
    green: "#3fb950",
    pillBg: "#21262d",
    pillBorder: "#30363d",
    barTrack: "#21262d",
  },
  light: {
    bg: "#ffffff",
    cardBg: "#f6f8fa",
    border: "#d0d7de",
    grid: "#eaeef2",
    text: "#1f2328",
    muted: "#656d76",
    subtle: "#6e7781",
    accent: "#0969da",
    green: "#1a7f37",
    pillBg: "#eff2f5",
    pillBorder: "#d0d7de",
    barTrack: "#eaeef2",
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Render the custom hero header card SVG for dark or light mode.
 */
export function renderHeroSvg(theme) {
  const c = PALETTES[theme];
  const stackRow1 = ["TypeScript", "Node.js", "FastAPI", "React 18"];
  const stackRow2 = ["Next.js 14", "PostgreSQL", "Redis", "Docker / AWS"];

  const renderPills = (items, rightEdgeX, y) => {
    const widths = items.map((label) => label.length * 7.2 + 20);
    const totalWidth = widths.reduce((sum, w) => sum + w, 0) + (items.length - 1) * 8;
    let x = rightEdgeX - totalWidth;
    return items
      .map((label, idx) => {
        const w = widths[idx];
        const svg = `
    <rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="24" rx="6" fill="${c.pillBg}" stroke="${c.pillBorder}" stroke-width="1" />
    <text x="${(x + w / 2).toFixed(1)}" y="${y + 15.5}" text-anchor="middle" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="11.5" fill="${c.text}">${escapeXml(label)}</text>`;
        x += w + 8;
        return svg;
      })
      .join("");
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 176" width="840" height="176" role="img" aria-label="Vishnu Nishad — Full-Stack Web Developer">
  <defs>
    <pattern id="grid-${theme}" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${c.grid}" stroke-width="0.7" />
    </pattern>
    <clipPath id="clip-hero-${theme}">
      <rect x="0.5" y="0.5" width="839" height="175" rx="12" />
    </clipPath>
  </defs>

  <g clip-path="url(#clip-hero-${theme})">
    <rect width="840" height="176" fill="${c.bg}" />
    <rect width="840" height="176" fill="url(#grid-${theme})" opacity="0.55" />
    <rect x="0" y="0" width="4" height="176" fill="${c.accent}" />
  </g>
  <rect x="0.5" y="0.5" width="839" height="175" rx="12" fill="none" stroke="${c.border}" stroke-width="1" />

  <!-- Top meta line -->
  <text x="28" y="34" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="12" fill="${c.muted}">~/vishnuN7  ·  Pune, India</text>

  <!-- Availability pill -->
  <rect x="596" y="18" width="218" height="24" rx="12" fill="${c.cardBg}" stroke="${c.border}" stroke-width="1" />
  <circle cx="611" cy="30" r="4" fill="${c.green}" />
  <text x="622" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="11.5" font-weight="500" fill="${c.text}">Open to Full-Stack / SDE Roles</text>

  <!-- Name & headline -->
  <text x="28" y="76" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="31" font-weight="700" letter-spacing="-0.5" fill="${c.text}">Vishnu Nishad</text>
  <text x="28" y="102" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="15" font-weight="500" fill="${c.accent}">Full-Stack Web Developer</text>
  <text x="28" y="126" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" fill="${c.muted}">BE Information Technology '27  ·  Trinity Academy of Engineering</text>
  <text x="28" y="150" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="12" fill="${c.subtle}">APIs, relational &amp; Redis systems, cloud deployments, security audits</text>

  <!-- Right-side stack pills -->
  <g>
    ${renderPills(stackRow1, 814, 74)}
    ${renderPills(stackRow2, 814, 106)}
  </g>
</svg>
`;
}

/**
 * Render the custom GitHub Overview & Language Footprint bento SVG.
 */
export function renderStatsSvg(theme, stats) {
  const c = PALETTES[theme];
  const {
    publicRepos = 0,
    totalStars = 0,
    contributions = 0,
    followers = 0,
    activeSince = "2024",
    languages = [],
  } = stats;

  const topLangs = languages.slice(0, 6);
  const totalBytes = topLangs.reduce((sum, l) => sum + l.bytes, 0) || 1;

  // Build stacked progress bar segments (width = 362px starting at x = 450, y = 74)
  const barX = 450;
  const barY = 72;
  const barW = 362;
  const barLangs = topLangs.filter((l) => l.bytes / totalBytes >= 0.005);
  const barTotal = barLangs.reduce((sum, l) => sum + l.bytes, 0) || 1;
  let curX = barX;

  const barSegments = barLangs
    .map((lang, idx) => {
      const ratio = lang.bytes / barTotal;
      const remaining = barX + barW - curX;
      const segW = idx === barLangs.length - 1 ? Math.max(0, remaining) : Math.min(remaining, Math.max(2, ratio * barW));
      if (segW <= 0) return "";
      const color = lang.color || LANG_COLORS[lang.name] || c.accent;
      const rect = `<rect x="${curX.toFixed(1)}" y="${barY}" width="${segW.toFixed(1)}" height="10" fill="${color}" />`;
      curX += segW;
      return rect;
    })
    .filter(Boolean)
    .join("\n      ");

  // 2-column legend under bar
  const legendItems = topLangs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = 450 + col * 184;
      const ly = 112 + row * 26;
      const pct = ((lang.bytes / totalBytes) * 100).toFixed(1);
      const color = lang.color || LANG_COLORS[lang.name] || c.accent;
      return `
    <circle cx="${lx + 5}" cy="${ly - 4}" r="4.5" fill="${color}" />
    <text x="${lx + 16}" y="${ly}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12.5" font-weight="500" fill="${c.text}">${escapeXml(lang.name)}</text>
    <text x="${lx + 168}" y="${ly}" text-anchor="end" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="11.5" fill="${c.muted}">${pct}%</text>`;
    })
    .join("");

  const metrics = [
    { label: "Repositories", value: String(publicRepos), x: 28, y: 84 },
    { label: "Contributions (1y)", value: String(contributions), x: 222, y: 84 },
    { label: "Total Stars", value: String(totalStars), x: 28, y: 146 },
    { label: "Active Since", value: String(activeSince), x: 222, y: 146 },
  ];

  const metricsSvg = metrics
    .map(
      (m) => `
    <text x="${m.x}" y="${m.y}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="24" font-weight="700" fill="${c.text}">${escapeXml(m.value)}</text>
    <text x="${m.x}" y="${m.y + 19}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" fill="${c.muted}">${escapeXml(m.label)}</text>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 198" width="840" height="198" role="img" aria-label="GitHub Overview and Language Breakdown">
  <defs>
    <clipPath id="bar-clip-${theme}">
      <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" />
    </clipPath>
  </defs>

  <!-- Left panel: GitHub Overview -->
  <rect x="0.5" y="0.5" width="412" height="197" rx="12" fill="${c.bg}" stroke="${c.border}" stroke-width="1" />
  <text x="28" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" font-weight="600" fill="${c.text}">GitHub Overview</text>
  <text x="386" y="34" text-anchor="end" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="11.5" fill="${c.muted}">@${escapeXml(stats.username || "vishnuN7")} · ${followers} followers</text>
  <line x1="28" y1="48" x2="386" y2="48" stroke="${c.border}" stroke-width="1" />
  ${metricsSvg}

  <!-- Right panel: Language Breakdown -->
  <rect x="424.5" y="0.5" width="415" height="197" rx="12" fill="${c.bg}" stroke="${c.border}" stroke-width="1" />
  <text x="450" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="14" font-weight="600" fill="${c.text}">Codebase Languages</text>
  <text x="812" y="34" text-anchor="end" font-family="'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace" font-size="11.5" fill="${c.muted}">by repo bytes</text>
  <line x1="450" y1="48" x2="812" y2="48" stroke="${c.border}" stroke-width="1" />

  <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" fill="${c.barTrack}" />
  <g clip-path="url(#bar-clip-${theme})">
    ${barSegments}
  </g>
  ${legendItems}
</svg>
`;
}
