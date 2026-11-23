/**
 * Ornate Crystal Chandelier SVG Component
 * Casts warm ambient glows and crystal prism reflections.
 */

export function renderChandelier(scale = 1.0, isCenter = true) {
  return `
    <div class="chandelier-unit ${isCenter ? 'chandelier-center' : ''}" style="transform: ${isCenter ? 'translateX(-50%)' : `scale(${scale})`};">
      <svg width="${180 * scale}" height="${140 * scale}" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Golden metallic gradient -->
          <linearGradient id="goldBrass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF2B2" />
            <stop offset="35%" stop-color="#D4AF37" />
            <stop offset="70%" stop-color="#916B17" />
            <stop offset="100%" stop-color="#FED766" />
          </linearGradient>

          <!-- Crystal glow radial -->
          <radialGradient id="crystalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
            <stop offset="40%" stop-color="#FED766" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#D4AF37" stop-opacity="0" />
          </radialGradient>

          <!-- Crystal body facet -->
          <linearGradient id="crystalFacet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
            <stop offset="50%" stop-color="#E2E8F0" stop-opacity="0.7" />
            <stop offset="100%" stop-color="#FED766" stop-opacity="0.4" />
          </linearGradient>
        </defs>

        <!-- Ambient chandelier light halo -->
        <circle cx="90" cy="85" r="50" fill="url(#crystalGlow)" filter="blur(8px)" opacity="0.65" />

        <!-- Top Hanging Chain & Ceiling Mount -->
        <path d="M90 0 V30" stroke="url(#goldBrass)" stroke-width="2.5" stroke-dasharray="3,3" />
        <ellipse cx="90" cy="4" rx="14" ry="4" fill="url(#goldBrass)" />
        <ellipse cx="90" cy="30" rx="8" ry="3" fill="url(#goldBrass)" />

        <!-- Tier 1: Upper Corona & Scrollwork -->
        <path d="M70 42 C80 32 100 32 110 42" stroke="url(#goldBrass)" stroke-width="2.5" fill="none" />
        <ellipse cx="90" cy="42" rx="22" ry="5" fill="url(#goldBrass)" stroke="#AA771C" stroke-width="1" />

        <!-- Tier 2: Main Chandelier Arms -->
        <!-- Center Drop Stem -->
        <path d="M90 42 V88" stroke="url(#goldBrass)" stroke-width="3" />

        <!-- Left Outer Arm -->
        <path d="M90 56 C60 56 32 68 36 88" stroke="url(#goldBrass)" stroke-width="2.5" fill="none" />
        <ellipse cx="36" cy="88" rx="8" ry="3" fill="url(#goldBrass)" />
        <path d="M36 82 L34 74 L38 74 Z" fill="#FFF2B2" />

        <!-- Left Inner Arm -->
        <path d="M90 58 C72 58 54 66 58 86" stroke="url(#goldBrass)" stroke-width="2" fill="none" />
        <ellipse cx="58" cy="86" rx="6" ry="2.5" fill="url(#goldBrass)" />
        <path d="M58 80 L56 73 L60 73 Z" fill="#FFF2B2" />

        <!-- Right Inner Arm -->
        <path d="M90 58 C108 58 126 66 122 86" stroke="url(#goldBrass)" stroke-width="2" fill="none" />
        <ellipse cx="122" cy="86" rx="6" ry="2.5" fill="url(#goldBrass)" />
        <path d="M122 80 L120 73 L124 73 Z" fill="#FFF2B2" />

        <!-- Right Outer Arm -->
        <path d="M90 56 C120 56 148 68 144 88" stroke="url(#goldBrass)" stroke-width="2.5" fill="none" />
        <ellipse cx="144" cy="88" rx="8" ry="3" fill="url(#goldBrass)" />
        <path d="M144 82 L142 74 L146 74 Z" fill="#FFF2B2" />

        <!-- Center Ring & Bowl -->
        <ellipse cx="90" cy="86" rx="36" ry="7" fill="url(#goldBrass)" stroke="#AA771C" stroke-width="1.5" />
        <ellipse cx="90" cy="86" rx="28" ry="5" fill="#3B0764" opacity="0.3" />

        <!-- Hanging Crystal Pendants (Prisms) -->
        <!-- Left outermost crystal -->
        <g transform="translate(36, 92)">
          <path d="M0 0 L-3 10 L0 18 L3 10 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Left middle crystal -->
        <g transform="translate(58, 90)">
          <path d="M0 0 L-4 14 L0 22 L4 14 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Center-left crystal -->
        <g transform="translate(74, 93)">
          <path d="M0 0 L-4 18 L0 26 L4 18 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Center Finial Grand Crystal -->
        <g transform="translate(90, 94)">
          <path d="M0 0 L-6 24 L0 34 L6 24 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.7" />
          <circle cx="0" cy="0" r="2.5" fill="#FED766" />
          <line x1="0" y1="0" x2="0" y2="34" stroke="#FFFFFF" stroke-width="0.8" opacity="0.7" />
        </g>

        <!-- Center-right crystal -->
        <g transform="translate(106, 93)">
          <path d="M0 0 L-4 18 L0 26 L4 18 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Right middle crystal -->
        <g transform="translate(122, 90)">
          <path d="M0 0 L-4 14 L0 22 L4 14 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Right outermost crystal -->
        <g transform="translate(144, 92)">
          <path d="M0 0 L-3 10 L0 18 L3 10 Z" fill="url(#crystalFacet)" stroke="#AA771C" stroke-width="0.5" />
          <circle cx="0" cy="0" r="1.5" fill="#FED766" />
        </g>

        <!-- Swag crystal garlands between arms -->
        <path d="M36 88 Q47 98 58 86" stroke="#FED766" stroke-width="1.2" stroke-dasharray="2,2" fill="none" opacity="0.85" />
        <path d="M58 86 Q74 97 90 86" stroke="#FED766" stroke-width="1.2" stroke-dasharray="2,2" fill="none" opacity="0.85" />
        <path d="M90 86 Q106 97 122 86" stroke="#FED766" stroke-width="1.2" stroke-dasharray="2,2" fill="none" opacity="0.85" />
        <path d="M122 86 Q133 98 144 88" stroke="#FED766" stroke-width="1.2" stroke-dasharray="2,2" fill="none" opacity="0.85" />
      </svg>
    </div>
  `;
}
