const palettes: Record<string, { petals: string; stem: string; center: string }> = {
  girasol: { petals: "#f6b94b", stem: "#64ad68", center: "#6b3f1f" },
  rosa: { petals: "#bc3a31", stem: "#64ad68", center: "#4f3524" },
  lila: { petals: "#8e72c7", stem: "#64ad68", center: "#d8aa72" },
  lavanda: { petals: "#7970be", stem: "#64ad68", center: "#d0a575" },
  campanula: { petals: "#68aeb7", stem: "#64ad68", center: "#d6b27c" },
  dalia: { petals: "#e0a05a", stem: "#64ad68", center: "#6d4b32" },
};

export function PixelFlower({ slug, color, className = "" }: { slug?: string; color?: string; className?: string }) {
  const key = Object.keys(palettes).find((item) => slug?.toLowerCase().includes(item));
  const palette = key ? palettes[key] : palettes.girasol;
  const petals = color && /^#[0-9a-f]{6}$/i.test(color) ? color : palette.petals;

  return (
    <svg viewBox="0 0 48 64" className={className} role="img" aria-hidden="true" shapeRendering="crispEdges">
      <g>
        <rect x="20" y="30" width="8" height="24" fill={palette.stem} />
        <rect x="12" y="38" width="8" height="8" fill={palette.stem} />
        <rect x="28" y="38" width="8" height="8" fill={palette.stem} />
        <rect x="8" y="34" width="8" height="8" fill={palette.stem} />
        <rect x="32" y="34" width="8" height="8" fill={palette.stem} />
        <rect x="20" y="54" width="8" height="10" fill={palette.stem} />
        <rect x="16" y="14" width="16" height="20" fill={petals} />
        <rect x="8" y="18" width="8" height="12" fill={petals} />
        <rect x="32" y="18" width="8" height="12" fill={petals} />
        <rect x="20" y="10" width="8" height="4" fill={petals} />
        <rect x="20" y="34" width="8" height="4" fill={petals} />
        <rect x="20" y="20" width="8" height="8" fill={palette.center} />
      </g>
    </svg>
  );
}
