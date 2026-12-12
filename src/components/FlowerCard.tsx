import type { Flower } from "@/types/flower";
import Image from "next/image";
import { PixelFlower } from "./PixelFlower";

type Props = {
  flower: Flower;
  selected: boolean;
  onSelect: (flower: Flower) => void;
};

export function FlowerCard({ flower, selected, onSelect }: Props) {
  const extras = Object.entries(flower.attributes);
  const spriteUrl = flower.spriteUrl;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(flower)}
      className={`relative flex h-[82px] w-full flex-col items-center justify-center border-2 bg-[#fffaf0] text-center ${
        selected ? "border-[#4f9e50] bg-[#edf5e6]" : "border-[#5a4a35] hover:border-[#4f9e50]"
      }`}
    >
      {spriteUrl ? (
        <Image src={spriteUrl} alt="" width={42} height={42} unoptimized className="h-[42px] w-[42px] object-contain" />
      ) : (
        <PixelFlower slug={flower.name} color={flower.attributes.accentColor} className="h-[42px] w-[42px]" />
      )}
      <span className="mt-0 max-w-full truncate text-[7px] font-bold uppercase">{flower.name}</span>
      {extras.length > 0 && <span className="sr-only">{extras.map(([key, value]) => `${key}: ${value}`).join(", ")}</span>}
    </button>
  );
}
