/**
 * Grand Carnival Entrance Arch SVG & Layout Component
 * Features glowing marquee bulbs, baroque filigree, fluted columns, and golden medallion.
 */

export function renderArchway() {
  // Generate 26 marquee bulbs along the curved perimeter
  const bulbs = [];
  const bulbCount = 26;
  const radiusX = 420;
  const radiusY = 220;
  const centerX = 480;
  const centerY = 240;

  for (let i = 0; i < bulbCount; i++) {
    const angle = Math.PI + (i / (bulbCount - 1)) * Math.PI;
    const bx = centerX + radiusX * Math.cos(angle);
    const by = centerY + radiusY * Math.sin(angle);
    const delayClass = `bulb-delayed-${(i % 4) + 1}`;
    bulbs.push({ x: bx, y: by, delayClass });
  }

  return `
    <div class="relative w-full max-w-5xl mx-auto flex flex-col items-center select-none">
      <svg class="w-full h-auto drop-shadow-2xl overflow-visible" viewBox="0 0 960 480" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Rich 3D Gold Gradient for Main Arch -->
          <linearGradient id="archGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF8D6" />
            <stop offset="25%" stop-color="#FFD700" />
            <stop offset="50%" stop-color="#D4AF37" />
            <stop offset="75%" stop-color="#916B17" />
            <stop offset="100%" stop-color="#FFF2B2" />
          </linearGradient>

          <!-- Deep Royal Burgundy Gradient for Arch Fascia -->
          <linearGradient id="fasciaBurgundy" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#5C0D26" />
            <stop offset="50%" stop-color="#360515" />
            <stop offset="100%" stop-color="#1A0209" />
          </linearGradient>

          <!-- Emerald Accent Jewel Gradient -->
          <radialGradient id="emeraldJewel" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#6EE7B7" />
            <stop offset="40%" stop-color="#059669" />
            <stop offset="80%" stop-color="#064E3B" />
            <stop offset="100%" stop-color="#022C22" />
          </radialGradient>

          <!-- Portal Glow Behind Arch -->
          <radialGradient id="portalGlow" cx="50%" cy="80%" r="75%">
            <stop offset="0%" stop-color="#FFEAA7" stop-opacity="0.4" />
            <stop offset="35%" stop-color="#F59E0B" stop-opacity="0.25" />
            <stop offset="70%" stop-color="#3B0764" stop-opacity="0.2" />
            <stop offset="100%" stop-color="#090306" stop-opacity="0" />
          </radialGradient>

          <!-- Golden Drop Shadow Filter -->
          <filter id="goldGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#F59E0B" flood-opacity="0.5" />
          </filter>
        </defs>

        <!-- Interior Portal Atmosphere (Soft amber & purple mystery beyond the entrance) -->
        <path d="M120 480 C120 220 840 220 840 480 Z" fill="url(#portalGlow)" />

        <!-- Twin Fluted Golden Columns / Pilasters -->
        <!-- Left Pillar Base & Shaft -->
        <g id="leftColumn">
          <!-- Pillar Base -->
          <rect x="40" y="440" width="100" height="40" rx="4" fill="url(#archGold)" stroke="#66460C" stroke-width="2" />
          <rect x="52" y="430" width="76" height="12" rx="2" fill="url(#archGold)" />
          <!-- Pillar Shaft with Fluting Lines -->
          <rect x="60" y="180" width="60" height="250" fill="url(#fasciaBurgundy)" stroke="url(#archGold)" stroke-width="3" />
          <line x1="72" y1="185" x2="72" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="84" y1="185" x2="84" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="96" y1="185" x2="96" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="108" y1="185" x2="108" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <!-- Corinthian Capital -->
          <path d="M50 180 L130 180 L120 160 L60 160 Z" fill="url(#archGold)" stroke="#66460C" stroke-width="1.5" />
          <circle cx="90" cy="170" r="7" fill="url(#emeraldJewel)" stroke="url(#archGold)" stroke-width="1.5" />
          <!-- Sconce Lantern on Left Pillar -->
          <path d="M90 280 L115 265 L115 295 Z" fill="url(#archGold)" />
          <circle cx="120" cy="280" r="12" fill="#FED766" filter="drop-shadow(0 0 12px #F59E0B)" />
          <ellipse cx="120" cy="280" rx="5" ry="8" fill="#FFFFFF" />
        </g>

        <!-- Right Pillar Base & Shaft -->
        <g id="rightColumn">
          <!-- Pillar Base -->
          <rect x="820" y="440" width="100" height="40" rx="4" fill="url(#archGold)" stroke="#66460C" stroke-width="2" />
          <rect x="832" y="430" width="76" height="12" rx="2" fill="url(#archGold)" />
          <!-- Pillar Shaft with Fluting Lines -->
          <rect x="840" y="180" width="60" height="250" fill="url(#fasciaBurgundy)" stroke="url(#archGold)" stroke-width="3" />
          <line x1="852" y1="185" x2="852" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="864" y1="185" x2="864" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="876" y1="185" x2="876" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <line x1="888" y1="185" x2="888" y2="425" stroke="url(#archGold)" stroke-width="2" stroke-opacity="0.6" />
          <!-- Corinthian Capital -->
          <path d="M830 180 L910 180 L900 160 L840 160 Z" fill="url(#archGold)" stroke="#66460C" stroke-width="1.5" />
          <circle cx="870" cy="170" r="7" fill="url(#emeraldJewel)" stroke="url(#archGold)" stroke-width="1.5" />
          <!-- Sconce Lantern on Right Pillar -->
          <path d="M870 280 L845 265 L845 295 Z" fill="url(#archGold)" />
          <circle cx="840" cy="280" r="12" fill="#FED766" filter="drop-shadow(0 0 12px #F59E0B)" />
          <ellipse cx="840" cy="280" rx="5" ry="8" fill="#FFFFFF" />
        </g>

        <!-- Outer Grand Architectural Arch Rib -->
        <path d="M60 160 C60 20 900 20 900 160 L870 175 C870 50 90 50 90 175 Z" fill="url(#archGold)" stroke="#785311" stroke-width="2" />

        <!-- Middle Fascia Band (Velvet Burgundy Inset) -->
        <path d="M85 170 C85 55 875 55 875 170 L845 180 C845 80 115 80 115 180 Z" fill="url(#fasciaBurgundy)" stroke="url(#archGold)" stroke-width="2.5" />

        <!-- Inner Gilded Arch Border -->
        <path d="M110 180 C110 85 850 85 850 180" stroke="url(#archGold)" stroke-width="4" stroke-linecap="round" fill="none" filter="url(#goldGlowFilter)" />

        <!-- Baroque Spandrel Filigree Scrollwork (Left & Right upper corners) -->
        <!-- Left Spandrel Flourish -->
        <path d="M120 70 C160 55 200 65 220 85 C190 85 160 95 140 115 C130 95 125 80 120 70 Z" fill="url(#archGold)" opacity="0.9" />
        <circle cx="170" cy="75" r="4.5" fill="url(#emeraldJewel)" />

        <!-- Right Spandrel Flourish -->
        <path d="M840 70 C800 55 760 65 740 85 C770 85 800 95 820 115 C830 95 835 80 840 70 Z" fill="url(#archGold)" opacity="0.9" />
        <circle cx="790" cy="75" r="4.5" fill="url(#emeraldJewel)" />

        <!-- Center Keystone Medallion & Crown -->
        <g id="keystoneApex" transform="translate(480, 52)">
          <!-- Keystone Shield -->
          <path d="M-45 -25 L45 -25 L35 45 L0 65 L-35 45 Z" fill="url(#archGold)" stroke="#66460C" stroke-width="3" filter="url(#goldGlowFilter)" />
          <!-- Inner Burgundy Shield -->
          <path d="M-35 -18 L35 -18 L27 38 L0 54 L-27 38 Z" fill="url(#fasciaBurgundy)" />
          <!-- Crown Motif -->
          <path d="M-20 25 L-15 5 L-5 16 L0 2 L5 16 L15 5 L20 25 Z" fill="url(#archGold)" stroke="#FED766" stroke-width="1" />
          <!-- Center Diamond Star -->
          <circle cx="0" cy="28" r="6" fill="url(#emeraldJewel)" stroke="#FED766" stroke-width="1.5" />
        </g>

        <!-- Grand Marquee Sign Banner Plate -->
        <g id="marqueeSign">
          <!-- Banner Backplate -->
          <rect x="220" y="110" width="520" height="90" rx="45" fill="url(#fasciaBurgundy)" stroke="url(#archGold)" stroke-width="4" filter="url(#goldGlowFilter)" />
          <rect x="228" y="118" width="504" height="74" rx="37" fill="#140207" stroke="url(#archGold)" stroke-width="1.5" stroke-dasharray="6,4" />

          <!-- Marquee Typography -->
          <text x="480" y="162" text-anchor="middle" font-family="'Cinzel Decorative', 'Cinzel', serif" font-size="34" font-weight="900" letter-spacing="4" fill="url(#archGold)" stroke="#1A040B" stroke-width="1.5" style="filter: drop-shadow(0 3px 8px rgba(0,0,0,0.9)) drop-shadow(0 0 14px rgba(254, 215, 102, 0.7));">
            THE BRAND CARNIVAL
          </text>
          <text x="480" y="182" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700" letter-spacing="3" fill="#FED766">
            ★ GRAND ENTRANCE OF IDENTITY ★
          </text>
        </g>

        <!-- Glowing Marquee Light Bulbs Around Arch Perimeter -->
        ${bulbs.map(b => `
          <g transform="translate(${b.x}, ${b.y})">
            <!-- Warm bulb glow -->
            <circle cx="0" cy="0" r="8" fill="#FFC107" opacity="0.35" filter="blur(3px)" />
            <!-- Bulb body with delay pulse class -->
            <circle cx="0" cy="0" r="5.5" class="marquee-bulb ${b.delayClass}" fill="#FFFDE7" stroke="#D4AF37" stroke-width="1" />
          </g>
        `).join('')}
      </svg>
    </div>
  `;
}
