import type { Flower } from "@/types/flower";

type Props = {
  flower: Flower;
  selected: boolean;
  onSelect: (flower: Flower) => void;
};

export function FlowerCard({ flower, selected, onSelect }: Props) {
  const extras = Object.entries(flower.attributes);

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(flower)}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface text-left transition-shadow ${
        selected ? "ring-2 ring-berry shadow-lg" : "ring-1 ring-line hover:shadow-md"
      }`}
    >
      <div className="relative aspect-[4/5] w-full bg-berry-soft">
        {flower.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flower.imageUrl} alt={flower.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-berry/70">Sin imagen</div>
        )}
        {selected && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-berry px-3 py-1 text-sm font-medium text-white">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z" />
            </svg>
            Elegida
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-lg font-semibold leading-snug">{flower.name}</h3>
        {flower.description && <p className="line-clamp-3 text-sm text-muted">{flower.description}</p>}
        {extras.length > 0 && (
          <dl className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-xs text-muted">
            {extras.map(([key, value]) => (
              <div key={key} className="flex gap-1">
                <dt className="font-medium">{key}:</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </button>
  );
}
