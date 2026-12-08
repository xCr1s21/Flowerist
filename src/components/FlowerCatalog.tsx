import type { Flower, FlowerId } from "@/types/flower";
import { Alert } from "./Alert";
import { FlowerCard } from "./FlowerCard";
import { Spinner } from "./Spinner";

type Props = {
  flowers: Flower[];
  loading: boolean;
  error: string | null;
  selectedId: FlowerId | null;
  onSelect: (flower: Flower) => void;
  onRetry: () => void;
};

export function FlowerCatalog({ flowers, loading, error, selectedId, onSelect, onRetry }: Props) {
  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-muted" role="status">
        <Spinner /> Cargando catálogo…
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        variant="error"
        title="No pudimos cargar el catálogo"
        action={
          <button type="button" onClick={onRetry} className="text-sm font-semibold underline">
            Reintentar
          </button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (flowers.length === 0) {
    return <p className="py-16 text-muted">Todavía no hay flores disponibles en el catálogo.</p>;
  }

  return (
    <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
      {flowers.map((flower) => (
        <li key={String(flower.id)}>
          <FlowerCard flower={flower} selected={selectedId === flower.id} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}
