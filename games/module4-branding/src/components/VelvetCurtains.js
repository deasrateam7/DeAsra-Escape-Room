/**
 * Theatrical Velvet Curtains Component
 * Renders rich draped fabric, gold fringe valances, and braided rope tassels.
 */

export function renderVelvetCurtains() {
  return `
    <div class="pointer-events-none select-none">
      <!-- Top Grand Valance Swags -->
      <div class="curtain-valance-top">
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
        <div class="valance-scallop"></div>
      </div>

      <!-- Left Heavy Velvet Drape -->
      <div class="curtain-drape curtain-left"></div>
      <div class="curtain-tieback-left">
        <div class="gold-rope"></div>
        <div class="gold-tassel"></div>
      </div>

      <!-- Right Heavy Velvet Drape -->
      <div class="curtain-drape curtain-right"></div>
      <div class="curtain-tieback-right">
        <div class="gold-rope"></div>
        <div class="gold-tassel"></div>
      </div>
    </div>
  `;
}
